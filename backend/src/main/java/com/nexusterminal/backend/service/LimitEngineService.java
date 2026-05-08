package com.nexusterminal.backend.service;

import com.nexusterminal.backend.entity.User;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class LimitEngineService {

    // 50 Lakhs limit for verified users
    private static final BigDecimal VERIFIED_LIMIT = new BigDecimal("5000000.00");
    // 50k limit for unverified users
    private static final BigDecimal UNVERIFIED_LIMIT = new BigDecimal("50000.00");

    public void validateTransferLimit(User user, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be greater than zero");
        }

        BigDecimal limit = user.getIsEmailVerified() ? VERIFIED_LIMIT : UNVERIFIED_LIMIT;

        if (amount.compareTo(limit) > 0) {
            throw new RuntimeException("Transaction magnitude exceeds the allowed limit for this Identity status. Limit: ₹" + limit);
        }
    }
}
