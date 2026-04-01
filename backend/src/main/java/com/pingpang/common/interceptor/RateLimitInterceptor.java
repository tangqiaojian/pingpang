package com.pingpang.common.interceptor;

import com.pingpang.common.annotation.RateLimit;
import com.pingpang.common.config.RateLimitConfig;
import com.pingpang.common.exception.BizException;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Duration;

/**
 * API限流拦截器
 * 基于Bucket4j实现接口级别的限流控制
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class RateLimitInterceptor implements HandlerInterceptor {

    private final RateLimitConfig rateLimitConfig;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        RateLimit rateLimit = handlerMethod.getMethodAnnotation(RateLimit.class);
        if (rateLimit == null) {
            return true;
        }

        String clientKey = buildClientKey(request, rateLimit);
        Bucket bucket = resolveBucket(rateLimit, clientKey);

        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
        if (!probe.isConsumed()) {
            long waitForRefill = probe.getNanosToWaitForRefill() / 1_000_000_000;
            log.warn("Rate limit exceeded for key: {}, wait time: {}s", clientKey, waitForRefill);
            throw new BizException(429, rateLimit.message());
        }

        // 设置剩余令牌数响应头
        response.setHeader("X-Rate-Limit-Remaining", String.valueOf(probe.getRemainingTokens()));
        return true;
    }

    /**
     * 构建客户端唯一标识key
     */
    private String buildClientKey(HttpServletRequest request, RateLimit rateLimit) {
        StringBuilder key = new StringBuilder();

        if (!rateLimit.keyPrefix().isEmpty()) {
            key.append(rateLimit.keyPrefix()).append(":");
        }

        if (rateLimit.ipBased()) {
            String clientIp = getClientIp(request);
            key.append(clientIp);
        } else {
            key.append("global");
        }

        // 添加接口路径作为key的一部分
        key.append(":").append(request.getRequestURI());

        return key.toString();
    }

    /**
     * 获取客户端真实IP
     */
    private String getClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }

        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp;
        }

        return request.getRemoteAddr();
    }

    /**
     * 根据限流类型解析Bucket
     */
    private Bucket resolveBucket(RateLimit rateLimit, String key) {
        return switch (rateLimit.type()) {
            case STRICT -> rateLimitConfig.resolveBucket(
                    key,
                    RateLimitConfig.STRICT_CAPACITY,
                    RateLimitConfig.STRICT_REFILL,
                    Duration.ofMinutes(1)
            );
            case LENIENT -> rateLimitConfig.resolveBucket(
                    key,
                    RateLimitConfig.LENIENT_CAPACITY,
                    RateLimitConfig.LENIENT_REFILL,
                    Duration.ofMinutes(1)
            );
            default -> rateLimitConfig.resolveBucket(
                    key,
                    RateLimitConfig.GENERAL_CAPACITY,
                    RateLimitConfig.GENERAL_REFILL,
                    Duration.ofMinutes(1)
            );
        };
    }
}
