package com.pingpang.common.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * API限流配置类
 * 使用Bucket4j实现基于令牌桶算法的限流
 */
@Configuration
public class RateLimitConfig {

    /**
     * 通用API限流：每分钟100个请求
     */
    public static final int GENERAL_CAPACITY = 100;
    public static final int GENERAL_REFILL = 100;

    /**
     * 严格限流：每分钟10个请求（用于登录等敏感操作）
     */
    public static final int STRICT_CAPACITY = 10;
    public static final int STRICT_REFILL = 10;

    /**
     * 宽松限流：每分钟1000个请求（用于高频读取操作）
     */
    public static final int LENIENT_CAPACITY = 1000;
    public static final int LENIENT_REFILL = 1000;

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    /**
     * 创建通用限流Bucket
     */
    @Bean
    public Bucket generalBucket() {
        return createBucket(GENERAL_CAPACITY, GENERAL_REFILL, Duration.ofMinutes(1));
    }

    /**
     * 创建严格限流Bucket
     */
    @Bean
    public Bucket strictBucket() {
        return createBucket(STRICT_CAPACITY, STRICT_REFILL, Duration.ofMinutes(1));
    }

    /**
     * 创建宽松限流Bucket
     */
    @Bean
    public Bucket lenientBucket() {
        return createBucket(LENIENT_CAPACITY, LENIENT_REFILL, Duration.ofMinutes(1));
    }

    /**
     * 根据客户端IP获取或创建限流Bucket
     */
    public Bucket resolveBucket(String key, int capacity, int refillTokens, Duration refillPeriod) {
        return buckets.computeIfAbsent(key, k -> createBucket(capacity, refillTokens, refillPeriod));
    }

    /**
     * 创建限流Bucket
     *
     * @param capacity      桶容量
     * @param refillTokens  每次补充令牌数
     * @param refillPeriod  补充周期
     * @return Bucket实例
     */
    public Bucket createBucket(int capacity, int refillTokens, Duration refillPeriod) {
        Bandwidth limit = Bandwidth.classic(capacity, Refill.intervally(refillTokens, refillPeriod));
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }

    /**
     * 移除指定key的Bucket
     */
    public void removeBucket(String key) {
        buckets.remove(key);
    }

    /**
     * 清空所有Bucket
     */
    public void clearAllBuckets() {
        buckets.clear();
    }
}
