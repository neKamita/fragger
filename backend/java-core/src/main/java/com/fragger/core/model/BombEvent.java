package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

/**
 * Bomb event model - tracks plant and defuse events.
 */
@Data
public class BombEvent {
    private UUID matchId;
    private int tick;
    private int round;

    /**
     * Event type:
     * - plant_start: Player started planting
     * - planted: Bomb successfully planted
     * - defuse_start: Player started defusing
     * - defused: Bomb successfully defused
     * - exploded: Bomb exploded
     */
    private String eventType;

    // Player info (planter or defuser)
    private long playerSteamId;
    private String playerName;
    private String playerTeam;

    // Position
    private float posX;
    private float posY;
    private float posZ;

    // Bomb site: A or B
    private String bombSite;

    // Defuse specific
    private boolean hasDefuseKit;   // For defuse events
    private float timeRemaining;    // Seconds until explosion when defuse started
}
