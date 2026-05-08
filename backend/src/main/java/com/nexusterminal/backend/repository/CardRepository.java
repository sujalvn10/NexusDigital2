package com.nexusterminal.backend.repository;

import com.nexusterminal.backend.entity.Card;
import com.nexusterminal.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CardRepository extends JpaRepository<Card, UUID> {
    List<Card> findByUser(User user);
}
