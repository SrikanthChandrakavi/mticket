package com.mticket.backend.service;

import io.awspring.cloud.sns.core.SnsTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final SnsTemplate snsTemplate;

    @Value("${spring.cloud.aws.sns.topic.arn:arn:aws:sns:us-east-1:000000000000:mticket-bookings}")
    private String topicArn;

    public NotificationService(SnsTemplate snsTemplate) {
        this.snsTemplate = snsTemplate;
    }

    public void sendBookingConfirmation(String phoneNumber, String message) {
        try {
            snsTemplate.convertAndSend(topicArn, message);
            System.out.println("Notification sent via SNS: " + message);
        } catch (Exception e) {
            System.err.println("Failed to send SNS notification: " + e.getMessage());
        }
    }

    public void sendEmailNotification(String email, String subject, String body) {
        try {
            String fullMessage = "To: " + email + "\nSubject: " + subject + "\n\n" + body;
            snsTemplate.convertAndSend(topicArn, fullMessage);
            System.out.println("Email Notification sent via SNS to topic: " + fullMessage);
        } catch (Exception e) {
            System.err.println("Failed to send SNS Email notification: " + e.getMessage());
        }
    }

    // Direct SMS publishing if needed (requires specific permissions and config)
    // public void sendSMS(String phoneNumber, String message) { ... }
}
