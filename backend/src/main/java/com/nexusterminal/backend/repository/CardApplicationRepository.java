package com.nexusterminal.backend.repository;

import com.nexusterminal.backend.entity.CardApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CardApplicationRepository extends JpaRepository<CardApplication, UUID> {
    List<CardApplication> findByStatus(CardApplication.AppStatus status);
}
