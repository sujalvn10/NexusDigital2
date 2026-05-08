package com.nexusterminal.backend.controller;

import com.nexusterminal.backend.entity.CardApplication;
import com.nexusterminal.backend.service.CardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/cards")
@CrossOrigin(origins = "*")
public class CardController {
    private final CardService cardService;

    public CardController(CardService cardService) {
        this.cardService = cardService;
    }

    @PostMapping("/apply")
    public ResponseEntity<?> applyForCard(@RequestBody CardApplication request, Principal principal) {
        try {
            return ResponseEntity.ok(cardService.applyForCard(principal.getName(), request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my-cards")
    public ResponseEntity<?> getMyCards(Principal principal) {
        return ResponseEntity.ok(cardService.getMyCards(principal.getName()));
    }

    @PostMapping("/{cardId}/toggle")
    public ResponseEntity<?> toggleCard(@PathVariable UUID cardId, Principal principal) {
        try {
            return ResponseEntity.ok(cardService.toggleCardStatus(principal.getName(), cardId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }
}
