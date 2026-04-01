package com.pingpang.common.annotation;

import java.lang.annotation.*;

/**
 * API限流注解
 * 用于标注需要进行限流的接口方法
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RateLimit {

    /**
     * 限流类型
     */
    RateLimitType type() default RateLimitType.GENERAL;

    /**
     * 自定义限流key前缀
     */
    String keyPrefix() default "";

    /**
     * 基于IP限流
     */
    boolean ipBased() default true;

    /**
     * 限流提示消息
     */
    String message() default "请求过于频繁，请稍后再试";

    /**
     * 限流类型枚举
     */
    enum RateLimitType {
        /**
         * 通用限流：每分钟100个请求
         */
        GENERAL,

        /**
         * 严格限流：每分钟10个请求（用于登录等敏感操作）
         */
        STRICT,

        /**
         * 宽松限流：每分钟1000个请求（用于高频读取操作）
         */
        LENIENT
    }
}
