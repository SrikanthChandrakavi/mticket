package com.mticket.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/payments")

public class PaymentController {

    private static final Map<String, PaymentSession> sessions = new ConcurrentHashMap<>();

    @PostMapping("/init")
    public ResponseEntity<Map<String, String>> initPayment(@RequestBody Map<String, Object> payload) {
        String sessionId = UUID.randomUUID().toString();
        double amount = Double.parseDouble(payload.get("amount").toString());

        PaymentSession session = new PaymentSession();
        session.setSessionId(sessionId);
        session.setAmount(amount);
        session.setStatus("PENDING");

        sessions.put(sessionId, session);

        return ResponseEntity.ok(Map.of("sessionId", sessionId));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<PaymentSession> getSession(@PathVariable String sessionId) {
        PaymentSession session = sessions.get(sessionId);
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(session);
    }

    @PostMapping("/{sessionId}/confirm")
    public ResponseEntity<?> confirmPayment(@PathVariable String sessionId) {
        PaymentSession session = sessions.get(sessionId);
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        session.setStatus("COMPLETED");
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{sessionId}/status")
    public ResponseEntity<Map<String, String>> getStatus(@PathVariable String sessionId) {
        PaymentSession session = sessions.get(sessionId);
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("status", session.getStatus()));
    }

    // Inner class for Session Data
    public static class PaymentSession {
        private String sessionId;
        private double amount;
        private String status;

        public String getSessionId() {
            return sessionId;
        }

        public void setSessionId(String sessionId) {
            this.sessionId = sessionId;
        }

        public double getAmount() {
            return amount;
        }

        public void setAmount(double amount) {
            this.amount = amount;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}
