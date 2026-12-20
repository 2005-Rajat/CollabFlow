package com.collabflow.api.auth;

import com.collabflow.api.web.ApiException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class AuthEmailService {
    private final ObjectProvider<JavaMailSender> senders;
    private final String frontendUrl;
    private final String from;
    private final String mailHost;

    public AuthEmailService(ObjectProvider<JavaMailSender> senders,
                            @Value("${collabflow.frontend-url}") String frontendUrl,
                            @Value("${MAIL_FROM:CollabFlow <no-reply@localhost>}") String from,
                            @Value("${spring.mail.host:}") String mailHost) {
        this.senders = senders;
        this.frontendUrl = frontendUrl.replaceAll("/$", "");
        this.from = from;
        this.mailHost = mailHost;
    }

    public void assertReady() {
        if (mailHost.isBlank() || senders.getIfAvailable() == null) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "EMAIL_NOT_CONFIGURED", "Email delivery is not configured. Set MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD, and MAIL_FROM on the server.");
        }
    }

    public void sendVerification(String email, String token) {
        send(email, "Verify your CollabFlow email", "Verify your email to activate your account:\n\n"
                + frontendUrl + "/login?verify=" + encode(token) + "\n\nThis link expires in 24 hours.");
    }

    public void sendPasswordReset(String email, String token) {
        send(email, "Reset your CollabFlow password", "Use this one-time link to choose a new password:\n\n"
                + frontendUrl + "/login?reset=" + encode(token) + "\n\nThis link expires in 30 minutes. If you did not request it, ignore this message.");
    }

    private void send(String recipient, String subject, String body) {
        JavaMailSender sender = senders.getIfAvailable();
        if (sender == null) assertReady();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject(subject);
        message.setText(body);
        try {
            sender.send(message);
        } catch (MailException exception) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "EMAIL_DELIVERY_FAILED", "Email delivery is temporarily unavailable. Please try again later.");
        }
    }

    private String encode(String token) { return URLEncoder.encode(token, StandardCharsets.UTF_8); }
}
