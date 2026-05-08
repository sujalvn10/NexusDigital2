package com.nexusterminal.backend.config;

import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

@Component
public class AdminSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        User admin = userRepository.findByUsername("admin").orElse(new User());
        admin.setName("System Administrator");
        admin.setUsername("admin");
        admin.setEmail("admin@nexus.sys");
        admin.setPassword(passwordEncoder.encode("238909"));
        admin.setIsEmailVerified(true);
        admin.setIsPinSet(true);
        admin.setPin(passwordEncoder.encode("238909"));
        admin.setBalance(BigDecimal.ZERO);
        userRepository.save(admin);
        System.out.println("=========================================");
        System.out.println("✅ ADMIN USER SEEDED. ID: admin | PASS: 238909");
        System.out.println("=========================================");
    }
}
