package com.pingpang.user.service;

import com.pingpang.common.exception.BizException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class LoginRateLimiter {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration WINDOW = Duration.ofMinutes(10);
    private static final Duration BLOCK_DURATION = Duration.ofMinutes(15);

    private final Map<String, AttemptWindow> attempts = new ConcurrentHashMap<>();

    public void checkAllowed(String key) {
        key = normalizeKey(key);
        AttemptWindow state = attempts.get(key);
        if (state == null) {
            return;
        }
        Instant now = Instant.now();
        if (state.blockedUntil != null && state.blockedUntil.isAfter(now)) {
            throw new BizException(429, "Too many login attempts. Please try again later.");
        }
        if (state.windowStarted.plus(WINDOW).isBefore(now)) {
            attempts.remove(key);
        }
    }

    public void recordFailure(String key) {
        registerFailure(normalizeKey(key));
    }

    public void recordFailureAndCheck(String key) {
        AttemptWindow state = registerFailure(normalizeKey(key));
        Instant now = Instant.now();
        if (state.blockedUntil != null && !state.blockedUntil.isBefore(now)) {
            throw new BizException(429, "Too many login attempts. Please try again later.");
        }
    }

    private AttemptWindow registerFailure(String key) {
        key = normalizeKey(key);
        Instant now = Instant.now();
        return attempts.compute(key, (ignored, current) -> {
            if (current == null || current.windowStarted.plus(WINDOW).isBefore(now)) {
                current = new AttemptWindow(now, 0, null);
            }
            int nextAttempts = current.attempts + 1;
            Instant blockedUntil = nextAttempts >= MAX_ATTEMPTS ? now.plus(BLOCK_DURATION) : current.blockedUntil;
            return new AttemptWindow(current.windowStarted, nextAttempts, blockedUntil);
        });
    }

    public void recordSuccess(String key) {
        attempts.remove(normalizeKey(key));
    }

    private String normalizeKey(String key) {
        return key == null ? "" : key.trim().toLowerCase();
    }

    private record AttemptWindow(Instant windowStarted, int attempts, Instant blockedUntil) {}
}
