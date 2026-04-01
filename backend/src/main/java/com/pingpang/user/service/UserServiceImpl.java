package com.pingpang.user.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.pingpang.common.config.JwtConfig;
import com.pingpang.common.exception.BizException;
import com.pingpang.user.dto.AuthResponse;
import com.pingpang.user.dto.LoginRequest;
import com.pingpang.user.dto.RegisterRequest;
import com.pingpang.user.dto.UserDTO;
import com.pingpang.user.entity.User;
import com.pingpang.user.mapper.UserMapper;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final JwtConfig jwtConfig;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = findByUsername(request.username());
        if (user == null || user.getPasswordHash() == null) {
            throw new BizException(401, "Invalid username or password");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BizException(401, "Invalid username or password");
        }

        user.setLastLoginAt(OffsetDateTime.now());
        userMapper.updateById(user);

        String token = jwtConfig.generateToken(user);
        return new AuthResponse(
                token,
                "Bearer",
                toUserDTO(user),
                LocalDateTime.now().plusSeconds(jwtConfig.getExpiration() / 1000)
        );
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (findByUsername(request.username()) != null) {
            throw new BizException(409, "Username already exists");
        }

        if (findByEmail(request.email()) != null) {
            throw new BizException(409, "Email is already in use");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setNickname(request.nickname());
        user.setAvatar("");
        user.setRole("user");
        user.setLevel(1);
        user.setPoints(0);
        user.setStatus(1);
        user.setCreatedAt(OffsetDateTime.now());
        user.setUpdatedAt(OffsetDateTime.now());

        userMapper.insert(user);

        String token = jwtConfig.generateToken(user);
        return new AuthResponse(
                token,
                "Bearer",
                toUserDTO(user),
                LocalDateTime.now().plusSeconds(jwtConfig.getExpiration() / 1000)
        );
    }

    @Override
    public User getCurrentUser(Long userId) {
        return userMapper.selectById(userId);
    }

    @Override
    public UserDTO getUserDTO(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BizException(404, "User not found");
        }
        return toUserDTO(user);
    }

    @Override
    public User findByUsername(String username) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, username);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public User findByEmail(String email) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getEmail, email);
        return userMapper.selectOne(wrapper);
    }

    private UserDTO toUserDTO(User user) {
        return new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getNickname(),
                user.getAvatar(),
                user.getRole(),
                user.getCreatedAt() != null ? user.getCreatedAt().toLocalDateTime() : LocalDateTime.now()
        );
    }
}
