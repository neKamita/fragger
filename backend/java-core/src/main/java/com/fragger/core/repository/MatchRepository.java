package com.fragger.core.repository;

import com.fragger.core.entity.Demo;
import com.fragger.core.entity.Match;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * JPA Repository for Match entity.
 */
@Repository
public interface MatchRepository extends JpaRepository<Match, UUID> {

    Optional<Match> findByDemo(Demo demo);

    Page<Match> findByMapName(String mapName, Pageable pageable);

    @Query("SELECT m FROM Match m WHERE m.demo.user.id = :userId ORDER BY m.matchDate DESC")
    Page<Match> findByUserId(UUID userId, Pageable pageable);

    @Query("SELECT m.mapName, COUNT(m) FROM Match m GROUP BY m.mapName ORDER BY COUNT(m) DESC")
    List<Object[]> getMapStatistics();

    @Query("SELECT AVG(m.durationSeconds) FROM Match m WHERE m.mapName = :mapName")
    Double getAverageMatchDuration(String mapName);

    long countByMapName(String mapName);
}
