package com.pingpang.common.config;

import com.pingpang.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private final JwtConfig jwtConfig;

    public String generateToken(Authentication authentication) {
        var userDetails = (UserPrincipal) authentication.getPrincipal();
        User user = new User();
        user.setId(userDetails.getId());
        user.setUsername(userDetails.getUsername());
        user.setEmail(userDetails.getEmail());
        user.setNickname(userDetails.getNickname());
        user.setAvatar(userDetails.getAvatar());
        user.setRole(userDetails.getRole());
        return jwtConfig.generateToken(user);
    }

    public Long getUserIdFromToken(String token) {
        return jwtConfig.getUserIdFromToken(token);
    }

    public String getUsernameFromToken(String token) {
        return jwtConfig.getUsernameFromToken(token);
    }

    public String getRoleFromToken(String token) {
        return jwtConfig.getRoleFromToken(token);
    }

    public String getEmailFromToken(String token) {
        return jwtConfig.getEmailFromToken(token);
    }

    public String getNicknameFromToken(String token) {
        return jwtConfig.getNicknameFromToken(token);
    }

    public String getAvatarFromToken(String token) {
        return jwtConfig.getAvatarFromToken(token);
    }

    public boolean validateToken(String token) {
        return jwtConfig.validateToken(token);
    }
}
