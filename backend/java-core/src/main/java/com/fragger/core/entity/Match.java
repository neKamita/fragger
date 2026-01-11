package com.fragger.core.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Match entity representing a parsed CS2 demo match.
 */
@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "matches", schema = "fragger")
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demo_id")
    private Demo demo;

    @Column(name = "map_name", nullable = false)
    private String mapName;

    @Column(name = "match_date")
    private OffsetDateTime matchDate;

    @Column(name = "score_t")
    private Integer scoreT;

    @Column(name = "score_ct")
    private Integer scoreCT;

    @Column(name = "winner_team")
    private String winnerTeam;

    @Column(name = "duration_seconds")
    private Integer durationSeconds;

    @Column(name = "server_name")
    private String serverName;

    @Column(name = "tick_rate")
    @Builder.Default
    private Integer tickRate = 64;

    @Column(name = "rounds_played")
    private Integer roundsPlayed;

    @Column(name = "total_kills")
    private Integer totalKills;

    @Column(name = "game_mode")
    private String gameMode;

    @Column(name = "parsed_at")
    private OffsetDateTime parsedAt;
}
