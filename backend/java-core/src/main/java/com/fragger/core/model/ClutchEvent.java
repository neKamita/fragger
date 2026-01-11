package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

/**
 * Clutch event model - tracks 1vX situations.
 * Based on cs-demo-analyzer clutch detection logic.
 */
@Data
public class ClutchEvent {
    private UUID matchId;
    private int tick;
    private int frame;
    private int round;

    // Clutcher info
    private long clutcherSteamId;
    private String clutcherName;
    private String clutcherTeam;   // CT or T

    // Clutch details
    private int opponentCount;     // 1v1, 1v2, 1v3, 1v4, 1v5
    private boolean hasWon;        // Did the clutcher's team win?
    private boolean clutcherSurvived;
    private int clutcherKillCount; // Kills during clutch

    // Helper
    public String getClutchType() {
        return "1v" + opponentCount;
    }
}
