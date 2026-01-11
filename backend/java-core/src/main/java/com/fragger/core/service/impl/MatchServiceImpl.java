package com.fragger.core.service.impl;

import com.fragger.core.entity.Match;
import com.fragger.core.repository.MatchRepository;
import com.fragger.core.service.MatchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Implementation of MatchService.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MatchServiceImpl implements MatchService {

    private final MatchRepository matchRepository;

    @Override
    public Optional<Match> findById(UUID id) {
        return matchRepository.findById(id);
    }

    @Override
    public List<Match> findByUserId(UUID userId, int page, int size) {
        return matchRepository.findByUserId(userId, PageRequest.of(page, size)).getContent();
    }

    @Override
    public Match save(Match match) {
        log.info("Saving match: mapName={}", match.getMapName());
        return matchRepository.save(match);
    }

    @Override
    public long countByMapName(String mapName) {
        return matchRepository.countByMapName(mapName);
    }
}
