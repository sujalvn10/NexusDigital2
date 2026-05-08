package com.nexusterminal.backend.controller;

import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchUsers(@RequestParam String query) {
        List<User> users = userRepository.findByUsernameContainingIgnoreCase(query);
        // Only return necessary public info
        List<SearchResponse> response = users.stream()
                .map(u -> new SearchResponse(u.getName(), u.getUsername()))
                .toList();
        return ResponseEntity.ok(response);
    }

    public record SearchResponse(String name, String username) {}

    public record ProfileUpdateRequest(String name, String email, Boolean notificationsEnabled) {}
    public record PinUpdateRequest(String oldPin, String newPin) {}

    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        return ResponseEntity.ok(user);
    }

    public record ProfileVerifyRequest(String name, String email, Boolean notificationsEnabled, String otp) {}

    @PostMapping("/profile/request-otp")
    public ResponseEntity<?> requestProfileOtp(java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        userRepository.save(user);
        System.out.println("OTP for Profile Update [" + user.getUsername() + "]: " + otp);
        return ResponseEntity.ok(java.util.Map.of("message", "OTP sent"));
    }

    @PostMapping("/profile/verify")
    public ResponseEntity<?> verifyProfileOtp(@RequestBody ProfileVerifyRequest request, java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        if (user.getOtp() == null || !user.getOtp().equals(request.otp())) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid OTP"));
        }
        user.setName(request.name());
        user.setEmail(request.email());
        if (request.notificationsEnabled() != null) {
            user.setNotificationsEnabled(request.notificationsEnabled());
        }
        user.setOtp(null);
        userRepository.save(user);
        return ResponseEntity.ok(java.util.Map.of("message", "Profile updated successfully"));
    }

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @PostMapping("/setup-pin")
    public ResponseEntity<?> setupPin(@RequestBody java.util.Map<String, String> request, java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        if (user.getIsPinSet()) return ResponseEntity.badRequest().body(java.util.Map.of("error", "PIN already configured"));
        if (!passwordEncoder.matches(request.get("password"), user.getPassword())) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid password"));
        }
        user.setPin(passwordEncoder.encode(request.get("pin")));
        user.setIsPinSet(true);
        userRepository.save(user);
        return ResponseEntity.ok(java.util.Map.of("message", "Secure PIN established successfully"));
    }

    @PostMapping("/change-password/request-otp")
    public ResponseEntity<?> requestPasswordOtp(@RequestBody java.util.Map<String, String> request, java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        if (!passwordEncoder.matches(request.get("oldPassword"), user.getPassword())) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid old password"));
        }
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        userRepository.save(user);
        System.out.println("OTP for Password Change [" + user.getUsername() + "]: " + otp);
        return ResponseEntity.ok(java.util.Map.of("message", "OTP sent"));
    }

    @PostMapping("/change-password/verify")
    public ResponseEntity<?> verifyPasswordOtp(@RequestBody java.util.Map<String, String> request, java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        if (user.getOtp() == null || !user.getOtp().equals(request.get("otp"))) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid OTP"));
        }
        user.setPassword(passwordEncoder.encode(request.get("newPassword")));
        user.setOtp(null);
        userRepository.save(user);
        return ResponseEntity.ok(java.util.Map.of("message", "Password changed successfully"));
    }

    @PostMapping("/change-pin/request-otp")
    public ResponseEntity<?> requestPinOtp(@RequestBody java.util.Map<String, String> request, java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        if (!passwordEncoder.matches(request.get("oldPin"), user.getPin())) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid old PIN"));
        }
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        userRepository.save(user);
        System.out.println("OTP for PIN Change [" + user.getUsername() + "]: " + otp);
        return ResponseEntity.ok(java.util.Map.of("message", "OTP sent"));
    }

    @PostMapping("/change-pin/verify")
    public ResponseEntity<?> verifyPinOtp(@RequestBody java.util.Map<String, String> request, java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        if (user.getOtp() == null || !user.getOtp().equals(request.get("otp"))) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid OTP"));
        }
        user.setPin(passwordEncoder.encode(request.get("newPin")));
        user.setOtp(null);
        userRepository.save(user);
        return ResponseEntity.ok(java.util.Map.of("message", "PIN changed successfully"));
    }

    @DeleteMapping("/account")
    public ResponseEntity<?> deleteAccount(java.security.Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        // Soft delete or hard delete. Hard delete requires cascade. Let's just disable for now or actually delete if JPA cascade is set.
        // Actually, we'll just delete and if it fails due to transactions, catch it.
        try {
            userRepository.delete(user);
            return ResponseEntity.ok(java.util.Map.of("message", "Account deleted successfully"));
        } catch(Exception e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Cannot delete account with existing transactions."));
        }
    }
}
