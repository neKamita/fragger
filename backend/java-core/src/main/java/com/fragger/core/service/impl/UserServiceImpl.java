package com.fragger.core.service.impl;

import com.fragger.core.entity.User;
import com.fragger.core.repository.UserRepository;
import com.fragger.core.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

/**
 * Implementation of UserService for Steam/FACEIT authentication.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public Optional<User> findBySteamId(Long steamId) {
        return userRepository.findBySteamId(steamId);
    }

    @Override
    public Optional<User> findById(UUID id) {
        return userRepository.findById(id);
    }

    @Override
    @Transactional
    public User loginWithSteam(Long steamId, String username, String avatarUrl) {
        return userRepository.findBySteamId(steamId)
                .map(user -> {
                    // Update existing user
                    user.setUsername(username);
                    user.setAvatarUrl(avatarUrl);
                    user.setLastLogin(OffsetDateTime.now());
                    log.info("User logged in: steamId={}", steamId);
                    return userRepository.save(user);
                })
                .orElseGet(() -> {
                    // Create new user
                    User newUser = User.builder()
                            .steamId(steamId)
                            .username(username)
                            .avatarUrl(avatarUrl)
                            .subscriptionTier("free")
                            .lastLogin(OffsetDateTime.now())
                            .build();
                    log.info("New user registered: steamId={}", steamId);
                    return userRepository.save(newUser);
                });
    }

    @Override
    @Transactional
    public User linkFaceit(UUID userId, String faceitAccount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        user.setFaceitAccount(faceitAccount);
        log.info("FACEIT linked: userId={}, faceit={}", userId, faceitAccount);
        return userRepository.save(user);
    }

    @Override
    @Transactional
    public User updateSubscription(UUID userId, String tier) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        user.setSubscriptionTier(tier);
        log.info("Subscription updated: userId={}, tier={}", userId, tier);
        return userRepository.save(user);
    }

    @Override
    @Transactional
    public void recordLogin(UUID userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setLastLogin(OffsetDateTime.now());
            userRepository.save(user);
        });
    }
}
