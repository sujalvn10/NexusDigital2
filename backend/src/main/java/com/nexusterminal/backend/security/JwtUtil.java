package com.nexusterminal.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtil {

    private final SecretKey key;
    private final long expiration;

    public JwtUtil(@Value("${jwt.secret:defaultSecretKeyWithAtLeast32CharactersForHmacSha256}") String secret,
                   @Value("${jwt.expiration:86400000}") long expiration) {
        String paddedSecret = secret;
        while(paddedSecret.length() < 32) {
            paddedSecret += paddedSecret;
        }
        this.key = Keys.hmacShaKeyFor(paddedSecret.getBytes());
        this.expiration = expiration;
    }

    public String generateToken(String username, String userId) {
        return Jwts.builder()
                .setSubject(username)
                .claim("userId", userId)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(key)
                .compact();
    }

    public Claims validateTokenAndGetClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
