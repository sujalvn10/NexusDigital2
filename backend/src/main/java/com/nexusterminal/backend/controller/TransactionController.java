package com.nexusterminal.backend.controller;

import com.nexusterminal.backend.entity.Transaction;
import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.service.TransactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(Principal principal) {
        User user = transactionService.getMyProfile(principal.getName());
        return ResponseEntity.ok(user);
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(Principal principal) {
        return ResponseEntity.ok(transactionService.getTransactionHistory(principal.getName()));
    }

    public record AmountRequest(BigDecimal amount, String pin) {}
    public record TransferRequest(String receiverUsername, BigDecimal amount, String pin) {}

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@RequestBody AmountRequest request, Principal principal) {
        try {
            Transaction tx = transactionService.performDeposit(principal.getName(), request.amount(), request.pin());
            return ResponseEntity.ok(tx);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(@RequestBody AmountRequest request, Principal principal) {
        try {
            Transaction tx = transactionService.performWithdraw(principal.getName(), request.amount(), request.pin());
            return ResponseEntity.ok(tx);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@RequestBody TransferRequest request, Principal principal) {
        try {
            Transaction tx = transactionService.performTransfer(principal.getName(), request.receiverUsername(), request.amount(), request.pin());
            return ResponseEntity.ok(tx);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public record BillPayRequest(String provider, String accountId, BigDecimal amount, String pin) {}

    @PostMapping("/bill-pay")
    public ResponseEntity<?> payBill(@RequestBody BillPayRequest request, Principal principal) {
        try {
            Transaction tx = transactionService.performBillPayment(principal.getName(), request.provider(), request.amount(), request.pin());
            return ResponseEntity.ok(tx);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
