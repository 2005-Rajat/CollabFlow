package com.collabflow.api.auth;

import com.collabflow.api.auth.AuthDtos.AuthSession;
import com.collabflow.api.auth.AuthDtos.LoginRequest;
import com.collabflow.api.auth.AuthDtos.RegisterBrandRequest;
import com.collabflow.api.auth.AuthDtos.RegisterInfluencerRequest;
import com.collabflow.api.auth.AuthDtos.TokenRequest;
import com.collabflow.api.auth.AuthDtos.UserView;
import com.collabflow.api.auth.AuthDtos.ResetPasswordRequest;
import com.collabflow.api.auth.AuthDtos.RecoveryRequest;
import com.collabflow.api.auth.AuthDtos.AuthResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final AuthRateLimitService rateLimit;
    private final boolean secureCookie;
    private final String cookieName;
    private final Duration refreshTtl;

    public AuthController(AuthService auth, AuthRateLimitService rateLimit,
            @Value("${collabflow.auth.refresh-cookie-secure}") boolean secureCookie,
            @Value("${collabflow.auth.refresh-cookie-name:collabflow_refresh}") String cookieName,
            @Value("${collabflow.jwt.refresh-token-ttl}") Duration refreshTtl,
            @Value("${collabflow.auth.refresh-cookie-same-site:Lax}") String sameSite) {
        this.auth = auth; this.rateLimit = rateLimit; this.secureCookie = secureCookie;
        this.cookieName = cookieName; this.refreshTtl = refreshTtl; this.sameSite = sameSite;
    }

    private final String sameSite;

    @GetMapping("/csrf") public AuthDtos.CsrfResponse csrf(CsrfToken token) { return new AuthDtos.CsrfResponse(token.getToken()); }

    @PostMapping("/register/brand") public ResponseEntity<Void> registerBrand(@Valid @RequestBody RegisterBrandRequest body, HttpServletRequest request) {
        rateLimit.check(request.getRemoteAddr(), "register", 5);
        auth.registerBrand(body.name(), body.email(), body.password(), body.companyName());
        return ResponseEntity.accepted().build();
    }
    @PostMapping("/register/influencer") public ResponseEntity<Void> registerInfluencer(@Valid @RequestBody RegisterInfluencerRequest body, HttpServletRequest request) {
        rateLimit.check(request.getRemoteAddr(), "register", 5);
        auth.registerInfluencer(body.name(), body.email(), body.password(), body.handle());
        return ResponseEntity.accepted().build();
    }
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest body, HttpServletRequest request, HttpServletResponse response) {
        rateLimit.check(request.getRemoteAddr(), "login", 10);
        AuthSession session = auth.login(body.email(), body.password());
        setRefreshCookie(response, session.rawRefreshToken(), session.refreshMaxAgeSeconds());
        return session.response();
    }
    @PostMapping("/refresh") public ResponseEntity<AuthResponse> refresh(HttpServletRequest request, HttpServletResponse response) {
        rateLimit.check(request.getRemoteAddr(), "refresh", 30);
        var outcome = auth.refresh(cookieValue(request));
        if (outcome.session() == null) { clearRefreshCookie(response); return ResponseEntity.status(401).build(); }
        setRefreshCookie(response, outcome.session().rawRefreshToken(), outcome.session().refreshMaxAgeSeconds());
        return ResponseEntity.ok(outcome.session().response());
    }
    @PostMapping("/logout") public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        auth.logout(cookieValue(request)); clearRefreshCookie(response); return ResponseEntity.noContent().build();
    }
    @PostMapping("/verify-email") public ResponseEntity<Void> verifyEmail(@Valid @RequestBody TokenRequest body) { auth.verifyEmail(body.token()); return ResponseEntity.noContent().build(); }
    @PostMapping("/password/forgot") public ResponseEntity<Void> forgot(@Valid @RequestBody RecoveryRequest body, HttpServletRequest request) {
        rateLimit.check(request.getRemoteAddr(), "password-reset", 5); auth.requestPasswordReset(body.email()); return ResponseEntity.accepted().build();
    }
    @PostMapping("/password/reset") public ResponseEntity<Void> reset(@Valid @RequestBody ResetPasswordRequest body) { auth.resetPassword(body.token(), body.newPassword()); return ResponseEntity.noContent().build(); }
    @GetMapping("/me") public UserView me(@AuthenticationPrincipal Jwt jwt) { return auth.currentUser(jwt.getSubject()); }

    private String cookieValue(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        for (var cookie : request.getCookies()) if (cookieName.equals(cookie.getName())) return cookie.getValue();
        return null;
    }
    private void setRefreshCookie(HttpServletResponse response, String token, long seconds) {
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(cookieName, token).httpOnly(true).secure(secureCookie).sameSite(sameSite).path("/api/auth").maxAge(Duration.ofSeconds(seconds)).build().toString());
    }
    private void clearRefreshCookie(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(cookieName, "").httpOnly(true).secure(secureCookie).sameSite(sameSite).path("/api/auth").maxAge(Duration.ZERO).build().toString());
    }
}
