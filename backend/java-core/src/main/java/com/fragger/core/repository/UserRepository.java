package com.fragger.core.repository;

import com.fragger.core.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * JPA Repository for User entity.
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findBySteamId(Long steamId);

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsBySteamId(Long steamId);

    boolean existsByEmail(String email);
}
