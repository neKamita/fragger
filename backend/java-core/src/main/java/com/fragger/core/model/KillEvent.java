package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

/**
 * Kill event model with full reference fields from cs-demo-analyzer.
 * Stores all kill-related data for analytics and replay.
 */
@Data
public class KillEvent {
    // Core identifiers
    private UUID matchId;
    private int tick;
    private int frame;
    private int round;

    // Killer info
    private long killerSteamId;
    private String killerName;
    private String killerTeam;
    private float killerX;
    private float killerY;
    private float killerZ;
    private boolean isKillerAirborne;
    private boolean isKillerBlinded;
    private boolean isKillerControllingBot;

    // Victim info
    private long victimSteamId;
    private String victimName;
    private String victimTeam;
    private float victimX;
    private float victimY;
    private float victimZ;
    private boolean isVictimAirborne;
    private boolean isVictimBlinded;
    private boolean isVictimControllingBot;
    private boolean isVictimInspectingWeapon;

    // Assister info
    private long assisterSteamId;
    private String assisterName;
    private String assisterTeam;
    private float assisterX;
    private float assisterY;
    private float assisterZ;
    private boolean isAssisterControllingBot;

    // Weapon info
    private int weaponId;
    private String weapon;
    private String weaponType;

    // Kill flags
    private boolean isHeadshot;
    private boolean isTradeKill;      // Killer avenged teammate
    private boolean isTradeDeath;     // Victim was traded
    private boolean isAssistedFlash;  // Victim was flashed
    private boolean isWallbang;
    private boolean isThroughSmoke;
    private boolean isNoScope;
    private int penetratedObjects;    // Wallbang count

    // Positioning
    private float distance;

    // Helper methods
    public boolean isSuicide() {
        return killerSteamId == victimSteamId;
    }

    public boolean isTeamKill() {
        return killerTeam != null && killerTeam.equals(victimTeam);
    }
}
