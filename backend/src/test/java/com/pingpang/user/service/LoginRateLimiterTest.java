package com.pingpang.user.service;

import com.pingpang.common.exception.BizException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class LoginRateLimiterTest {

    @Test
    void blocksAfterFiveFailuresForSameKey() {
        LoginRateLimiter limiter = new LoginRateLimiter();

        for (int i = 0; i < 4; i++) {
            limiter.recordFailureAndCheck("127.0.0.1:tester");
        }

        BizException exception = assertThrows(
                BizException.class,
                () -> limiter.recordFailureAndCheck("127.0.0.1:tester")
        );

        assertEquals(429, exception.getCode());
    }
}
