package com.fragger.core.controller;

import com.fragger.core.entity.User;
import com.fragger.core.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

/**
 * REST controller for user management and authentication.
 */
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * Get current user profile
     */
    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@RequestHeader("X-User-Id") UUID userId) {
        return userService.findById(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Get user by Steam ID
     */
    @GetMapping("/steam/{steamId}")
    public ResponseEntity<User> getBySteamId(@PathVariable Long steamId) {
        return userService.findBySteamId(steamId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Steam login callback (simplified - real impl would verify Steam ticket)
     */
    @PostMapping("/auth/steam")
    public ResponseEntity<User> steamLogin(@RequestBody SteamLoginRequest request) {
        User user = userService.loginWithSteam(
                request.steamId(),
                request.username(),
                request.avatarUrl()
        );
        return ResponseEntity.ok(user);
    }

    /**
     * Link FACEIT account
     */
    @PostMapping("/{userId}/faceit")
    public ResponseEntity<User> linkFaceit(
            @PathVariable UUID userId,
            @RequestBody Map<String, String> body) {
        String faceitAccount = body.get("faceitAccount");
        User user = userService.linkFaceit(userId, faceitAccount);
        return ResponseEntity.ok(user);
    }

    /**
     * Update subscription (admin endpoint)
     */
    @PutMapping("/{userId}/subscription")
    public ResponseEntity<User> updateSubscription(
            @PathVariable UUID userId,
            @RequestBody Map<String, String> body) {
        String tier = body.get("tier");
        User user = userService.updateSubscription(userId, tier);
        return ResponseEntity.ok(user);
    }

    record SteamLoginRequest(Long steamId, String username, String avatarUrl) {}
}
