package com.collabflow.api.auth;

import com.collabflow.api.security.TokenDigests;
import com.collabflow.api.web.ApiException;
import java.time.Duration;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AuthRateLimitService {
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private final JdbcTemplate jdbc;

    public AuthRateLimitService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public void check(String remoteAddress, String action, int maximum) {
        String key = TokenDigests.sha256(action + ":" + remoteAddress);
        Instant now = Instant.now();
        Instant cutoff = now.minus(WINDOW);
        jdbc.update("""
                INSERT INTO auth_rate_limit_buckets (bucket_key, window_started_at, request_count)
                VALUES (?, ?, 1)
                ON DUPLICATE KEY UPDATE
                  request_count = IF(window_started_at < ?, 1, request_count + 1),
                  window_started_at = IF(window_started_at < ?, VALUES(window_started_at), window_started_at)
                """, key, now, cutoff, cutoff);
        Integer count = jdbc.queryForObject("SELECT request_count FROM auth_rate_limit_buckets WHERE bucket_key = ?", Integer.class, key);
        if (count != null && count > maximum) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED", "Too many requests. Try again in a few minutes.");
        }
    }
}
