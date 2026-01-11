package com.fragger.core.service;

import com.fragger.core.entity.Match;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Service interface for match management.
 */
public interface MatchService {

    Optional<Match> findById(UUID id);

    List<Match> findByUserId(UUID userId, int page, int size);

    Match save(Match match);

    long countByMapName(String mapName);
}
