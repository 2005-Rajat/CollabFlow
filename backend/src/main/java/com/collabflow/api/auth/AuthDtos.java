package com.collabflow.api.auth;

import com.collabflow.api.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() { }

    public record RegisterBrandRequest(
            @NotBlank @Size(max = 120) String name,
            @Email @NotBlank @Size(max = 254) String email,
            @NotBlank @Pattern(regexp = "[A-Za-z]{5,8}") String password,
            @NotBlank @Size(max = 180) String companyName) { }

    public record RegisterInfluencerRequest(
            @NotBlank @Size(max = 120) String name,
            @Email @NotBlank @Size(max = 254) String email,
            @NotBlank @Pattern(regexp = "[A-Za-z]{5,8}") String password,
            @Size(max = 120) String handle) { }

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) { }
    public record TokenRequest(@NotBlank String token) { }
    public record ResetPasswordRequest(@NotBlank String token, @NotBlank @Pattern(regexp = "[A-Za-z]{5,8}") String newPassword) { }
    public record RecoveryRequest(@Email @NotBlank String email) { }
    public record CsrfResponse(String token) { }
    public record MessageResponse(String message) { }
    public record UserView(String id, String email, String name, Role role) { }
    public record AuthResponse(String accessToken, String tokenType, long expiresInSeconds, UserView user) { }

    public record AuthSession(AuthResponse response, String rawRefreshToken, long refreshMaxAgeSeconds) { }
    public record RefreshOutcome(AuthSession session, boolean rejected) { }
}
