package com.collabflow.api.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;
import java.util.UUID;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "influencer_profiles")
public class InfluencerProfile {
    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 120)
    private String handle;

    @Column(columnDefinition = "text")
    private String bio;

    @Column(name = "country_code", length = 2)
    private String countryCode;

    @Column(length = 120)
    private String city;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json", nullable = false)
    private List<String> niches = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "portfolio_links", columnDefinition = "json", nullable = false)
    private List<String> portfolioLinks = new ArrayList<>();

    @Column(name = "provider_key", length = 80)
    private String providerKey;

    @Column(name = "provider_profile_id", length = 180)
    private String providerProfileId;

    @Column(name = "metrics_updated_at")
    private Instant metricsUpdatedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected InfluencerProfile() { }

    public InfluencerProfile(User user, String handle) {
        this.id = UUID.randomUUID().toString();
        this.user = user;
        this.handle = handle;
    }

    @jakarta.persistence.PrePersist
    void onCreate() { Instant now = Instant.now(); createdAt = now; updatedAt = now; }
    @jakarta.persistence.PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }
}
