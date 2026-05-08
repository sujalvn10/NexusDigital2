package com.nexusterminal.backend.controller;

import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.repository.UserRepository;
import com.nexusterminal.backend.service.CardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {
    private final UserRepository userRepository;
    private final CardService cardService;

    public AdminController(UserRepository userRepository, CardService cardService) {
        this.userRepository = userRepository;
        this.cardService = cardService;
    }

    private void checkAdmin(Principal principal) {
        if (!"admin".equals(principal.getName())) {
            throw new RuntimeException("UNAUTHORIZED: Admin access only.");
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(Principal principal) {
        checkAdmin(principal);
        List<User> users = userRepository.findAll();
        users.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(users);
    }

    @DeleteMapping("/users/{username}")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> deleteUser(@PathVariable String username, Principal principal) {
        try {
            checkAdmin(principal);
            if ("admin".equals(username)) throw new RuntimeException("Cannot delete root admin.");
            User user = userRepository.findByUsername(username).orElseThrow();
            
            // In a real production app, we would handle cascading deletes of all relationships
            userRepository.delete(user);
            return ResponseEntity.ok(java.util.Map.of("message", "User " + username + " permanently deleted."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/card-applications")
    public ResponseEntity<?> getPendingApplications(Principal principal) {
        checkAdmin(principal);
        return ResponseEntity.ok(cardService.getPendingApplications());
    }

    @PostMapping("/card-applications/{id}/approve")
    public ResponseEntity<?> approveApplication(@PathVariable UUID id, Principal principal) {
        try {
            checkAdmin(principal);
            return ResponseEntity.ok(cardService.approveApplication(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }
}
