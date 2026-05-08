package com.nexusterminal.backend.repository;

import com.nexusterminal.backend.entity.Autopayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AutopaymentRepository extends JpaRepository<Autopayment, UUID> {
    List<Autopayment> findByUserId(UUID userId);
    List<Autopayment> findByStatus(Autopayment.AutopaymentStatus status);
}
