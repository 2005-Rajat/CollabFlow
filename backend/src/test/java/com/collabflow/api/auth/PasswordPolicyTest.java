package com.collabflow.api.auth;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.collabflow.api.auth.AuthDtos.RegisterBrandRequest;
import com.collabflow.api.auth.AuthDtos.RegisterInfluencerRequest;
import com.collabflow.api.auth.AuthDtos.ResetPasswordRequest;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

class PasswordPolicyTest {
    @Test
    void registrationAcceptsFiveToEightLettersInEitherCase() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertTrue(validator.validate(new RegisterBrandRequest("Brand", "brand@example.com", "abcde", "Company")).isEmpty());
            assertTrue(validator.validate(new RegisterBrandRequest("Brand", "brand@example.com", "ABCDEFGH", "Company")).isEmpty());
            assertTrue(validator.validate(new RegisterInfluencerRequest("Creator", "creator@example.com", "AbCdE", null)).isEmpty());
        }
    }

    @Test
    void registrationRejectsPasswordsOutsideTheLettersOnlyRange() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertFalse(validator.validate(new RegisterBrandRequest("Brand", "brand@example.com", "abcd", "Company")).isEmpty());
            assertFalse(validator.validate(new RegisterBrandRequest("Brand", "brand@example.com", "abcdefghi", "Company")).isEmpty());
            assertFalse(validator.validate(new RegisterBrandRequest("Brand", "brand@example.com", "abcde1", "Company")).isEmpty());
            assertFalse(validator.validate(new RegisterBrandRequest("Brand", "brand@example.com", "abcde!", "Company")).isEmpty());
        }
    }

    @Test
    void passwordResetUsesTheSamePasswordPolicy() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertTrue(validator.validate(new ResetPasswordRequest("token", "abcde")).isEmpty());
            assertFalse(validator.validate(new ResetPasswordRequest("token", "abcd123")).isEmpty());
        }
    }
}
