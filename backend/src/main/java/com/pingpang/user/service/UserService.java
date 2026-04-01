package com.pingpang.user.service;

import com.pingpang.user.dto.AuthResponse;
import com.pingpang.user.dto.LoginRequest;
import com.pingpang.user.dto.RegisterRequest;
import com.pingpang.user.dto.UserDTO;
import com.pingpang.user.entity.User;

public interface UserService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    User getCurrentUser(Long userId);
    UserDTO getUserDTO(Long userId);
    User findByUsername(String username);
    User findByEmail(String email);
}
