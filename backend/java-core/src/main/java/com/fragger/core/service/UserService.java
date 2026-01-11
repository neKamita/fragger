package com.fragger.core.service;

import com.fragger.core.entity.User;

import java.util.Optional;
import java.util.UUID;

/**
 * Service interface for user management.
 */
public interface UserService {

    /**
     * Find user by Steam ID
     */
    Optional<User> findBySteamId(Long steamId);

    /**
     * Find user by ID
     */
    Optional<User> findById(UUID id);

    /**
     * Create or update user from Steam login
     */
    User loginWithSteam(Long steamId, String username, String avatarUrl);

    /**
     * Link FACEIT account to user
     */
    User linkFaceit(UUID userId, String faceitAccount);

    /**
     * Update subscription tier
     */
    User updateSubscription(UUID userId, String tier);

    /**
     * Record login timestamp
     */
    void recordLogin(UUID userId);
}
