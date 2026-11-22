package com.complaint.system.service;

import com.complaint.system.dto.AuthResponse;
import com.complaint.system.dto.LoginRequest;
import com.complaint.system.dto.RegisterRequest;
import com.complaint.system.exception.BadRequestException;
import com.complaint.system.model.Role;
import com.complaint.system.model.User;
import com.complaint.system.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with email " + email + " already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);
        user.setRoomOrFlatNumber(request.getRoomOrFlatNumber().trim());

        User savedUser = userRepository.save(user);
        String mockToken = "token_" + UUID.randomUUID().toString().replace("-", "");

        return new AuthResponse(
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getRoomOrFlatNumber(),
                "Registration successful.",
                mockToken
        );
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or password credentials."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password credentials.");
        }

        String mockToken = "token_" + UUID.randomUUID().toString().replace("-", "");

        return new AuthResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getRoomOrFlatNumber(),
                "Authentication successful.",
                mockToken
        );
    }
}

