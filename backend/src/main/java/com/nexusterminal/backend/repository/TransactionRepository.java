package com.nexusterminal.backend.repository;

import com.nexusterminal.backend.entity.Transaction;
import com.nexusterminal.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TransactionRepository extends JpaRepository<Transaction, UUID> {
    List<Transaction> findBySenderOrReceiverOrderByTransactionDateDesc(User sender, User receiver);
}
