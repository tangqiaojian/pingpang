package com.pingpang.user.controller;

import com.pingpang.common.annotation.RateLimit;
import com.pingpang.common.config.UserPrincipal;
import com.pingpang.common.exception.BizException;
import com.pingpang.common.result.R;
import com.pingpang.user.dto.AuthResponse;
import com.pingpang.user.dto.LoginRequest;
import com.pingpang.user.dto.RegisterRequest;
import com.pingpang.user.dto.UserDTO;
import com.pingpang.user.service.LoginRateLimiter;
import com.pingpang.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "用户认证", description = "用户登录注册相关接口")
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final LoginRateLimiter loginRateLimiter;

    @Operation(
            summary = "用户登录",
            description = "使用用户名和密码登录，返回JWT令牌"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "登录成功",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            ),
            @ApiResponse(responseCode = "401", description = "用户名或密码错误"),
            @ApiResponse(responseCode = "429", description = "请求过于频繁，请稍后再试")
    })
    @RateLimit(type = RateLimit.RateLimitType.STRICT, message = "登录请求过于频繁，请稍后再试")
    @PostMapping("/login")
    public R<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        String ipKey = buildIpKey(httpRequest);
        String rateLimitKey = buildRateLimitKey(ipKey, request.username());
        loginRateLimiter.checkAllowed(ipKey);
        loginRateLimiter.checkAllowed(rateLimitKey);
        try {
            AuthResponse response = userService.login(request);
            loginRateLimiter.recordSuccess(ipKey);
            loginRateLimiter.recordSuccess(rateLimitKey);
            return R.success(response);
        } catch (BizException e) {
            if (e.getCode() == 401) {
                loginRateLimiter.recordFailureAndCheck(ipKey);
                loginRateLimiter.recordFailureAndCheck(rateLimitKey);
            }
            throw e;
        }
    }

    @Operation(
            summary = "用户注册",
            description = "注册新用户账号"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "注册成功",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            ),
            @ApiResponse(responseCode = "400", description = "请求参数错误或用户名已存在")
    })
    @RateLimit(type = RateLimit.RateLimitType.STRICT, message = "注册请求过于频繁，请稍后再试")
    @PostMapping("/register")
    public R<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return R.success(userService.register(request));
    }

    @Operation(
            summary = "获取当前用户信息",
            description = "获取当前登录用户的详细信息"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "成功获取用户信息",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = R.class)
                    )
            ),
            @ApiResponse(responseCode = "401", description = "未登录或认证已过期")
    })
    @GetMapping("/profile")
    public R<UserDTO> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails instanceof UserPrincipal userPrincipal) {
            return R.success(userService.getUserDTO(userPrincipal.getId()));
        }
        throw new BizException(401, "Authentication required");
    }

    private String buildIpKey(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        return forwardedFor != null && !forwardedFor.isBlank()
                ? forwardedFor.split(",")[0].trim()
                : request.getRemoteAddr();
    }

    private String buildRateLimitKey(String clientIp, String username) {
        return clientIp + ":" + (username == null ? "" : username.trim().toLowerCase());
    }
}
