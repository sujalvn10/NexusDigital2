package com.nexusterminal.backend.service;

import com.nexusterminal.backend.entity.Transaction;
import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.repository.TransactionRepository;
import com.nexusterminal.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final LimitEngineService limitEngineService;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    public TransactionService(TransactionRepository transactionRepository, UserRepository userRepository, LimitEngineService limitEngineService, org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.limitEngineService = limitEngineService;
        this.passwordEncoder = passwordEncoder;
    }

    private User validateUserPin(String username, String pin) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
        if (!user.getIsPinSet()) throw new RuntimeException("Secure PIN not configured.");
        if (!passwordEncoder.matches(pin, user.getPin())) throw new RuntimeException("Invalid Secure PIN.");
        return user;
    }

    @Transactional
    public Transaction performDeposit(String username, BigDecimal amount, String pin) {
        User user = validateUserPin(username, pin);
        
        user.setBalance(user.getBalance().add(amount));
        userRepository.save(user);

        Transaction transaction = new Transaction();
        transaction.setSender(null);
        transaction.setReceiver(user);
        transaction.setAmount(amount);
        transaction.setType(Transaction.TransactionType.DEPOSIT);
        transaction.setStatus(Transaction.TransactionStatus.SUCCESS);
        transaction.setReferenceHash("DEP" + UUID.randomUUID().toString().replace("-", "").toUpperCase());

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction performWithdraw(String username, BigDecimal amount, String pin) {
        User user = validateUserPin(username, pin);
        
        if (user.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient funds");
        }

        user.setBalance(user.getBalance().subtract(amount));
        userRepository.save(user);

        Transaction transaction = new Transaction();
        transaction.setSender(user);
        transaction.setReceiver(null);
        transaction.setAmount(amount);
        transaction.setType(Transaction.TransactionType.WITHDRAW);
        transaction.setStatus(Transaction.TransactionStatus.SUCCESS);
        transaction.setReferenceHash("WTH" + UUID.randomUUID().toString().replace("-", "").toUpperCase());

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction performTransfer(String senderUsername, String receiverIdentifier, BigDecimal amount, String pin) {
        User sender = validateUserPin(senderUsername, pin);
        User receiver = userRepository.findByUsernameOrPhoneNumber(receiverIdentifier, receiverIdentifier)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        limitEngineService.validateTransferLimit(sender, amount);

        if (sender.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient funds");
        }

        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));
        
        userRepository.save(sender);
        userRepository.save(receiver);

        Transaction transaction = new Transaction();
        transaction.setSender(sender);
        transaction.setReceiver(receiver);
        transaction.setAmount(amount);
        transaction.setType(Transaction.TransactionType.TRANSFER);
        transaction.setStatus(Transaction.TransactionStatus.SUCCESS);
        transaction.setReferenceHash("TRF" + UUID.randomUUID().toString().replace("-", "").toUpperCase());

        return transactionRepository.save(transaction);
    }
    
    public User getMyProfile(String username) {
        return userRepository.findByUsername(username).orElse(null);
    }

    public List<Transaction> getTransactionHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return transactionRepository.findBySenderOrReceiverOrderByTransactionDateDesc(user, user);
    }

    @Transactional
    public Transaction performBillPayment(String username, String billerName, BigDecimal amount, String pin) {
        User user = validateUserPin(username, pin);
        
        if (user.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient funds");
        }

        user.setBalance(user.getBalance().subtract(amount));
        userRepository.save(user);

        Transaction transaction = new Transaction();
        transaction.setSender(user);
        transaction.setReceiver(null);
        transaction.setAmount(amount);
        transaction.setType(Transaction.TransactionType.BILL_PAY);
        transaction.setStatus(Transaction.TransactionStatus.SUCCESS);
        // Prefix reference hash with the biller name (truncated) for UI tracking
        String bPrefix = billerName.replaceAll("[^a-zA-Z]", "").toUpperCase();
        if(bPrefix.length() > 4) bPrefix = bPrefix.substring(0, 4);
        transaction.setReferenceHash("BLL_" + bPrefix + "_" + UUID.randomUUID().toString().replace("-", "").substring(0,8).toUpperCase());

        return transactionRepository.save(transaction);
    }
}
