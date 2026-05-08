package com.nexusterminal.backend.controller;

import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // For development only
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record RegisterRequest(String name, String email, String username, String password, String phoneNumber) {}
    public record OtpRequest(String username, String otp) {}
    public record LoginRequest(String username, String password) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            User user = authService.registerUser(request.name(), request.email(), request.username(), request.password(), request.phoneNumber());
            return ResponseEntity.ok(Map.of("message", "Registration successful. Please check server console for OTP."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody OtpRequest request) {
        try {
            boolean success = authService.verifyOtp(request.username(), request.otp());
            if (success) {
                return ResponseEntity.ok(Map.of("message", "Identity verified successfully."));
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid OTP."));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            String token = authService.login(request.username(), request.password());
            return ResponseEntity.ok(Map.of("token", token, "message", "Login successful"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
