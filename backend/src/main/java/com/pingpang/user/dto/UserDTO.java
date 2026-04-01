package com.pingpang.user.dto;

import java.time.LocalDateTime;

public record UserDTO(
    Long id,
    String username,
    String email,
    String nickname,
    String avatar,
    String role,
    LocalDateTime createdAt
) {}
