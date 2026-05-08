package com.nexusterminal.backend.service;

import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.repository.UserRepository;
import com.nexusterminal.backend.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public User registerUser(String name, String email, String username, String password, String phoneNumber) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already exists.");
        }
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("User ID already exists.");
        }
        if (phoneNumber != null && userRepository.existsByPhoneNumber(phoneNumber)) {
            throw new RuntimeException("Phone number already registered.");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhoneNumber(phoneNumber);
        user.setBalance(new BigDecimal("10000.00")); // Initial airdrop for testing
        user.setIsEmailVerified(false);
        
        // Generate 6 digit OTP
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setOtp(otp);
        
        System.out.println("\n=========================================");
        System.out.println("🚨 NEXUS SECURE SYSTEM NOTIFICATION 🚨");
        System.out.println("Generated OTP for " + email + ": " + otp);
        System.out.println("=========================================\n");

        return userRepository.save(user);
    }

    public boolean verifyOtp(String username, String otp) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found."));
        
        if (user.getOtp() != null && user.getOtp().equals(otp)) {
            user.setIsEmailVerified(true);
            user.setOtp(null); // Clear OTP after use
            userRepository.save(user);
            return true;
        }
        return false;
    }

    public String login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Invalid credentials."));
        
        if (!user.getIsEmailVerified()) {
            throw new RuntimeException("Please verify your OTP first.");
        }

        if (passwordEncoder.matches(password, user.getPassword())) {
            return jwtUtil.generateToken(user.getUsername(), user.getId().toString());
        } else {
            throw new RuntimeException("Invalid credentials.");
        }
    }
}
