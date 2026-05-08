package com.nexusterminal.backend.service;

import com.nexusterminal.backend.entity.Card;
import com.nexusterminal.backend.entity.CardApplication;
import com.nexusterminal.backend.entity.User;
import com.nexusterminal.backend.repository.CardApplicationRepository;
import com.nexusterminal.backend.repository.CardRepository;
import com.nexusterminal.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
public class CardService {

    private final CardApplicationRepository cardApplicationRepository;
    private final CardRepository cardRepository;
    private final UserRepository userRepository;

    public CardService(CardApplicationRepository cardApplicationRepository, CardRepository cardRepository, UserRepository userRepository) {
        this.cardApplicationRepository = cardApplicationRepository;
        this.cardRepository = cardRepository;
        this.userRepository = userRepository;
    }

    public CardApplication applyForCard(String username, CardApplication application) {
        User user = userRepository.findByUsername(username).orElseThrow();
        application.setUser(user);
        application.setStatus(CardApplication.AppStatus.PENDING);
        return cardApplicationRepository.save(application);
    }

    public List<Card> getMyCards(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return cardRepository.findByUser(user);
    }

    public Card toggleCardStatus(String username, UUID cardId) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Card card = cardRepository.findById(cardId).orElseThrow();
        if (!card.getUser().getId().equals(user.getId())) throw new RuntimeException("Unauthorized");
        
        card.setStatus(card.getStatus() == Card.CardStatus.ACTIVE ? Card.CardStatus.FROZEN : Card.CardStatus.ACTIVE);
        return cardRepository.save(card);
    }

    public List<CardApplication> getPendingApplications() {
        return cardApplicationRepository.findByStatus(CardApplication.AppStatus.PENDING);
    }

    public Card approveApplication(UUID appId) {
        CardApplication app = cardApplicationRepository.findById(appId).orElseThrow();
        app.setStatus(CardApplication.AppStatus.APPROVED);
        cardApplicationRepository.save(app);

        Card card = new Card();
        card.setUser(app.getUser());
        card.setCardClass(app.getCardType().equalsIgnoreCase("CREDIT") ? Card.CardClass.CREDIT : Card.CardClass.DEBIT);
        card.setStatus(Card.CardStatus.ACTIVE);
        
        Random r = new Random();
        card.setCardNumber("4" + String.format("%015d", Math.abs(r.nextLong() % 1000000000000000L))); // Simple 16-digit fake VISA
        card.setCvv(String.format("%03d", r.nextInt(1000)));
        card.setExpiry("12/30");
        
        if (card.getCardClass() == Card.CardClass.CREDIT) {
            card.setCardLimit(new BigDecimal("50000.00"));
            card.setBalance(new BigDecimal("50000.00")); // Available limit
        } else {
            // Debit card shares user balance, so we can leave card balance 0 or sync it
            card.setCardLimit(BigDecimal.ZERO);
        }

        return cardRepository.save(card);
    }
}
