package com.collabflow.api.discovery;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class DiscoveryControllerTest {
    @Test void statusDoesNotExposeSecretAndClearlyReportsMissingProvider() {
        var status = new DiscoveryController(" ").status();
        assertEquals(false, status.get("connected"));
        assertEquals("influData Social API", status.get("provider"));
        assertTrue(status.get("message").toString().contains("INFLUDATA_API_KEY"));
        assertFalse(status.containsKey("apiKey"));
    }

    @Test void searchFailsClosedWhenProviderIsNotConfigured() {
        var controller = new DiscoveryController("");
        assertEquals(503, assertThrows(ResponseStatusException.class,
                () -> controller.search("instagram", "", "", "", "", null, null, null, 1)).getStatusCode().value());
    }

    @Test void invalidProviderPlatformIsRejected() {
        var controller = new DiscoveryController("configured-key");
        assertEquals(400, assertThrows(ResponseStatusException.class,
                () -> controller.search("unknown", "", "", "", "", null, null, null, 1)).getStatusCode().value());
    }
}
