package com.collabflow.api.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "brands")
public class Brand {
    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 180, nullable = false)
    private String name;

    @Column(length = 500)
    private String website;

    @Column(length = 100)
    private String industry;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Brand() { }

    public Brand(User user, String name) {
        this.id = UUID.randomUUID().toString();
        this.user = user;
        this.name = name;
    }

    @jakarta.persistence.PrePersist
    void onCreate() { Instant now = Instant.now(); createdAt = now; updatedAt = now; }
    @jakarta.persistence.PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }
}
