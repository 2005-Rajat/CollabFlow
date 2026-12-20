package com.collabflow.api.auth;

import com.collabflow.api.auth.AuthDtos.AuthResponse;
import com.collabflow.api.auth.AuthDtos.AuthSession;
import com.collabflow.api.auth.AuthDtos.RefreshOutcome;
import com.collabflow.api.auth.AuthDtos.UserView;
import com.collabflow.api.domain.AccountStatus;
import com.collabflow.api.domain.Brand;
import com.collabflow.api.domain.InfluencerProfile;
import com.collabflow.api.domain.OneTimePurpose;
import com.collabflow.api.domain.OneTimeToken;
import com.collabflow.api.domain.RefreshToken;
import com.collabflow.api.domain.Role;
import com.collabflow.api.domain.User;
import com.collabflow.api.repository.BrandRepository;
import com.collabflow.api.repository.InfluencerProfileRepository;
import com.collabflow.api.repository.OneTimeTokenRepository;
import com.collabflow.api.repository.RefreshTokenRepository;
import com.collabflow.api.repository.UserRepository;
import com.collabflow.api.security.TokenDigests;
import com.collabflow.api.web.ApiException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final UserRepository users;
    private final BrandRepository brands;
    private final InfluencerProfileRepository profiles;
    private final RefreshTokenRepository refreshTokens;
    private final OneTimeTokenRepository oneTimeTokens;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final AccessTokenService accessTokens;
    private final AuthEmailService emailService;
    private final Duration refreshTtl;
    private final Duration verificationTtl;
    private final Duration resetTtl;

    public AuthService(UserRepository users, BrandRepository brands, InfluencerProfileRepository profiles,
                       RefreshTokenRepository refreshTokens, OneTimeTokenRepository oneTimeTokens,
                       PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
                       AccessTokenService accessTokens, AuthEmailService emailService,
                       @Value("${collabflow.jwt.refresh-token-ttl}") Duration refreshTtl,
                       @Value("${collabflow.auth.verification-ttl}") Duration verificationTtl,
                       @Value("${collabflow.auth.password-reset-ttl}") Duration resetTtl) {
        this.users = users;
        this.brands = brands;
        this.profiles = profiles;
        this.refreshTokens = refreshTokens;
        this.oneTimeTokens = oneTimeTokens;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.accessTokens = accessTokens;
        this.emailService = emailService;
        this.refreshTtl = refreshTtl;
        this.verificationTtl = verificationTtl;
        this.resetTtl = resetTtl;
    }

    @Transactional
    public void registerBrand(String name, String email, String password, String companyName) {
        emailService.assertReady();
        User user = registerUser(name, email, password, Role.BRAND);
        brands.save(new Brand(user, companyName.trim()));
        issueOneTimeToken(user, OneTimePurpose.EMAIL_VERIFICATION, verificationTtl, true);
    }

    @Transactional
    public void registerInfluencer(String name, String email, String password, String handle) {
        emailService.assertReady();
        User user = registerUser(name, email, password, Role.INFLUENCER);
        profiles.save(new InfluencerProfile(user, normalizeHandle(handle)));
        issueOneTimeToken(user, OneTimePurpose.EMAIL_VERIFICATION, verificationTtl, true);
    }

    private User registerUser(String name, String email, String password, Role role) {
        validatePassword(password);
        String normalizedEmail = normalizeEmail(email);
        if (users.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_IN_USE", "An account with this email already exists.");
        }
        User user = new User(normalizedEmail, passwordEncoder.encode(password), name.trim(), role);
        return users.save(user);
    }

    @Transactional
    public AuthSession login(String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(normalizedEmail, password));
        } catch (AuthenticationException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Email or password is incorrect, or the account is not active.");
        }
        User user = users.findByEmailIgnoreCase(normalizedEmail)
                .filter(item -> item.getStatus() == AccountStatus.ACTIVE && item.getEmailVerifiedAt() != null)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Email or password is incorrect, or the account is not active."));
        return createSession(user, UUID.randomUUID().toString());
    }

    @Transactional
    public RefreshOutcome refresh(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return new RefreshOutcome(null, true);
        Optional<RefreshToken> optional = refreshTokens.findByTokenHash(TokenDigests.sha256(rawToken));
        if (optional.isEmpty()) return new RefreshOutcome(null, true);
        RefreshToken current = optional.get();
        Instant now = Instant.now();
        if (current.getRevokedAt() != null) {
            refreshTokens.revokeFamily(current.getFamilyId(), now);
            return new RefreshOutcome(null, true);
        }
        if (!current.getExpiresAt().isAfter(now)
                || current.getUser().getStatus() != AccountStatus.ACTIVE
                || current.getUser().getEmailVerifiedAt() == null) {
            current.setRevokedAt(now);
            return new RefreshOutcome(null, true);
        }
        String newRaw = randomToken();
        String newHash = TokenDigests.sha256(newRaw);
        current.revoke(now, newHash);
        refreshTokens.save(new RefreshToken(current.getUser(), current.getFamilyId(), newHash, now.plus(refreshTtl)));
        return new RefreshOutcome(sessionResponse(current.getUser(), newRaw), false);
    }

    @Transactional
    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        refreshTokens.findByTokenHash(TokenDigests.sha256(rawToken)).ifPresent(token ->
                refreshTokens.revokeFamily(token.getFamilyId(), Instant.now()));
    }

    @Transactional
    public void verifyEmail(String rawToken) {
        OneTimeToken token = consumeOneTimeToken(rawToken, OneTimePurpose.EMAIL_VERIFICATION);
        User user = token.getUser();
        if (user.getEmailVerifiedAt() == null) user.setEmailVerifiedAt(Instant.now());
    }

    @Transactional
    public void requestPasswordReset(String email) {
        emailService.assertReady();
        users.findByEmailIgnoreCase(normalizeEmail(email))
                .filter(user -> user.getStatus() == AccountStatus.ACTIVE && user.getEmailVerifiedAt() != null)
                .ifPresent(user -> issueOneTimeToken(user, OneTimePurpose.PASSWORD_RESET, resetTtl, false));
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        validatePassword(newPassword);
        OneTimeToken token = consumeOneTimeToken(rawToken, OneTimePurpose.PASSWORD_RESET);
        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        refreshTokens.revokeAllForUser(user.getId(), Instant.now());
    }

    @Transactional(readOnly = true)
    public UserView currentUser(String userId) {
        User user = users.findById(userId).filter(item -> item.getStatus() == AccountStatus.ACTIVE)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "SESSION_INVALID", "Your session is no longer valid."));
        return toView(user);
    }

    private AuthSession createSession(User user, String familyId) {
        String rawRefreshToken = randomToken();
        refreshTokens.save(new RefreshToken(user, familyId, TokenDigests.sha256(rawRefreshToken), Instant.now().plus(refreshTtl)));
        return sessionResponse(user, rawRefreshToken);
    }

    private AuthSession sessionResponse(User user, String rawRefreshToken) {
        AccessTokenService.IssuedToken access = accessTokens.issue(user);
        AuthResponse response = new AuthResponse(access.value(), "Bearer", access.expiresInSeconds(), toView(user));
        return new AuthSession(response, rawRefreshToken, refreshTtl.toSeconds());
    }

    private UserView toView(User user) { return new UserView(user.getId(), user.getEmail(), user.getDisplayName(), user.getRole()); }

    private void issueOneTimeToken(User user, OneTimePurpose purpose, Duration ttl, boolean verifyEmail) {
        oneTimeTokens.deleteForUserAndPurpose(user.getId(), purpose);
        String raw = randomToken();
        oneTimeTokens.save(new OneTimeToken(user, purpose, TokenDigests.sha256(raw), Instant.now().plus(ttl)));
        if (verifyEmail) emailService.sendVerification(user.getEmail(), raw);
        else emailService.sendPasswordReset(user.getEmail(), raw);
    }

    private OneTimeToken consumeOneTimeToken(String raw, OneTimePurpose purpose) {
        if (raw == null || raw.isBlank()) throw new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_INVALID", "This link is invalid or has expired.");
        OneTimeToken token = oneTimeTokens.findByTokenHashAndPurpose(TokenDigests.sha256(raw), purpose)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_INVALID", "This link is invalid or has expired."));
        if (token.getConsumedAt() != null || !token.getExpiresAt().isAfter(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_INVALID", "This link is invalid or has expired.");
        }
        token.consume(Instant.now());
        return token;
    }

    private static void validatePassword(String password) {
        if (password == null || !password.matches("[A-Za-z]{5,8}")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "PASSWORD_POLICY", "Use 5–8 letters (uppercase or lowercase only).");
        }
    }

    private static String normalizeEmail(String email) { return email.trim().toLowerCase(Locale.ROOT); }
    private static String normalizeHandle(String handle) { return handle == null || handle.isBlank() ? null : handle.trim().replaceFirst("^@", ""); }

    private static String randomToken() {
        byte[] bytes = new byte[48];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
