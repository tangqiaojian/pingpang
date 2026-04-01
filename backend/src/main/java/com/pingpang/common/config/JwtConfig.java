package com.pingpang.common.config;

import com.pingpang.common.exception.BizException;
import com.pingpang.user.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class JwtConfig {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration:86400000}")
    @Getter
    private Long expiration;

    private static final String CLAIM_USER_ID = "userId";
    private static final String CLAIM_USERNAME = "username";
    private static final String CLAIM_ROLE = "role";
    private static final String CLAIM_EMAIL = "email";
    private static final String CLAIM_NICKNAME = "nickname";
    private static final String CLAIM_AVATAR = "avatar";

    @PostConstruct
    void validateSecret() {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("jwt.secret must be configured");
        }
        if (secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("jwt.secret must be at least 32 bytes");
        }
    }

    private Key getSigningKey() {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put(CLAIM_USER_ID, user.getId());
        claims.put(CLAIM_USERNAME, user.getUsername());
        claims.put(CLAIM_ROLE, user.getRole());
        claims.put(CLAIM_EMAIL, user.getEmail());
        claims.put(CLAIM_NICKNAME, user.getNickname());
        claims.put(CLAIM_AVATAR, user.getAvatar());
        return createToken(claims);
    }

    public String generateToken(Long userId, String username) {
        User user = new User();
        user.setId(userId);
        user.setUsername(username);
        user.setNickname(username);
        user.setAvatar("");
        user.setRole("user");
        return generateToken(user);
    }

    public String generateToken(Long userId, String username, String role) {
        User user = new User();
        user.setId(userId);
        user.setUsername(username);
        user.setNickname(username);
        user.setAvatar("");
        user.setRole(role);
        return generateToken(user);
    }

    private String createToken(Map<String, Object> claims) {
        return Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey())
                .compact();
    }

    public Long getUserIdFromToken(String token) {
        return extractAllClaims(token).get(CLAIM_USER_ID, Long.class);
    }

    public String getUsernameFromToken(String token) {
        return extractAllClaims(token).get(CLAIM_USERNAME, String.class);
    }

    public String getRoleFromToken(String token) {
        return extractAllClaims(token).get(CLAIM_ROLE, String.class);
    }

    public String getEmailFromToken(String token) {
        return extractAllClaims(token).get(CLAIM_EMAIL, String.class);
    }

    public String getNicknameFromToken(String token) {
        return extractAllClaims(token).get(CLAIM_NICKNAME, String.class);
    }

    public String getAvatarFromToken(String token) {
        return extractAllClaims(token).get(CLAIM_AVATAR, String.class);
    }

    public Date getExpirationFromToken(String token) {
        return extractAllClaims(token).getExpiration();
    }

    public boolean isTokenExpired(String token) {
        return getExpirationFromToken(token).before(new Date());
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith((javax.crypto.SecretKey) getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return !isTokenExpired(token);
        } catch (Exception e) {
            log.warn("Token validation failed: {}", e.getMessage());
            return false;
        }
    }

    private Claims extractAllClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith((javax.crypto.SecretKey) getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (Exception e) {
            throw new BizException(401, "Invalid token");
        }
    }
}
