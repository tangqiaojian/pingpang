package com.pingpang.user.dto;

import java.time.LocalDateTime;

public record AuthResponse(
    String token,
    String type,
    UserDTO user,
    LocalDateTime expiresAt
) {}
