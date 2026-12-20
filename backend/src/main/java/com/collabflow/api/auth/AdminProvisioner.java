package com.collabflow.api.auth;

import com.collabflow.api.domain.Role;
import com.collabflow.api.domain.User;
import com.collabflow.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminProvisioner implements ApplicationRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String email;
    private final String password;
    private final String name;
    public AdminProvisioner(UserRepository users, PasswordEncoder encoder,
            @Value("${collabflow.admin.email:}") String email,
            @Value("${collabflow.admin.password:}") String password,
            @Value("${collabflow.admin.name:Platform administrator}") String name) {
        this.users = users; this.encoder = encoder; this.email = email; this.password = password; this.name = name;
    }
    @Override public void run(ApplicationArguments args) {
        if (email.isBlank() && password.isBlank()) return;
        if (email.isBlank() || password.isBlank() || password.length() < 12) throw new IllegalStateException("Configure both COLLABFLOW_ADMIN_EMAIL and a 12+ character COLLABFLOW_ADMIN_PASSWORD.");
        users.findByEmailIgnoreCase(email.trim()).ifPresentOrElse(user -> {
            if (user.getRole() != Role.ADMIN) throw new IllegalStateException("Configured admin email belongs to a non-admin account.");
        }, () -> users.save(User.createAdmin(email.trim(), encoder.encode(password), name)));
    }
}
