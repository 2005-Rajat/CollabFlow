package com.collabflow.api.discovery;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Server-side influData adapter. Provider credentials are never returned to clients. */
@RestController
@RequestMapping("/api/discovery")
public class DiscoveryController {
    private final String apiKey;
    private volatile HttpClient client;
    private volatile Instant lastSuccess;

    public DiscoveryController(@Value("${INFLUDATA_API_KEY:}") String apiKey) { this.apiKey = apiKey.trim(); }

    private HttpClient getClient() {
        if (client == null) {
            synchronized (this) {
                if (client == null) {
                    client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
                }
            }
        }
        return client;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("connected", !apiKey.isBlank()); result.put("provider", "influData Social API");
        result.put("plan", apiKey.isBlank() ? "not_configured" : "configured");
        result.put("lastSuccessfulSync", lastSuccess); result.put("message", apiKey.isBlank() ? "Creator discovery is unavailable until INFLUDATA_API_KEY is configured on the backend." : "Provider key configured; search uses provider snapshots.");
        return result;
    }

    @GetMapping("/influencers")
    public Map<?, ?> search(@RequestParam(defaultValue="instagram") String platform,
            @RequestParam(required=false) String keyword, @RequestParam(required=false) String niche,
            @RequestParam(required=false) String country, @RequestParam(required=false) String city,
            @RequestParam(required=false) Long followerMin, @RequestParam(required=false) Long followerMax,
            @RequestParam(required=false) Double engagementMin, @RequestParam(defaultValue="1") int page) {
        if (apiKey.isBlank()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Creator data provider is not configured.");
        if (!java.util.Set.of("instagram","tiktok","youtube","twitch","facebook","snapchat").contains(platform.toLowerCase())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported provider platform.");
        Map<String,String> q = new LinkedHashMap<>(); q.put("platform", platform.toLowerCase()); q.put("mediaUrls", "stable");
        if (keyword != null && !keyword.isBlank()) q.put("keywords", keyword); if (niche != null && !niche.isBlank() && !niche.equalsIgnoreCase("All")) q.put("categories", niche);
        if (country != null && !country.isBlank()) q.put("country", country); if (city != null && !city.isBlank()) q.put("city", city);
        if (followerMin != null) q.put("followers_min", String.valueOf(followerMin)); if (followerMax != null) q.put("followers_max", String.valueOf(followerMax));
        if (engagementMin != null) q.put("engagement_min", String.valueOf(engagementMin));
        q.put("limit", "20"); q.put("offset", String.valueOf(Math.max(0, (page - 1) * 20)));
        StringBuilder qs = new StringBuilder();
        for (var e : q.entrySet()) {
            if (!qs.isEmpty()) qs.append("&");
            qs.append(URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8)).append("=").append(URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8));
        }
        try {
            HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.infludata.com/v1/search/influencers?" + qs))
                    .header("Authorization", "Bearer " + apiKey).header("Accept", "application/json").GET().build();
            HttpResponse<String> resp = getClient().send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (resp.statusCode() == 401 || resp.statusCode() == 403) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Provider rejected credentials.");
            if (resp.statusCode() != 200) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Provider request failed with HTTP " + resp.statusCode());
            lastSuccess = Instant.now();
            return new org.springframework.boot.json.BasicJsonParser().parseMap(resp.body());
        } catch (ResponseStatusException rse) { throw rse; }
        catch (Exception ex) { throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not reach discovery provider: " + ex.getMessage()); }
    }
}
