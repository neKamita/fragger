package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

/**
 * Grenade event model - tracks utility usage.
 */
@Data
public class GrenadeEvent {
    private UUID matchId;
    private int tick;
    private int round;

    // Thrower info
    private long throwerSteamId;
    private String throwerName;
    private String throwerTeam;

    // Grenade type: smoke, flashbang, hegrenade, molotov, incendiary, decoy
    private String grenadeType;

    // Throw position
    private float throwX;
    private float throwY;
    private float throwZ;

    // Land/detonate position
    private float landX;
    private float landY;
    private float landZ;

    // Effect data (varies by type)
    private int playersFlashed;     // For flashbang
    private int enemiesFlashed;     // For flashbang
    private float totalBlindTime;   // For flashbang
    private int damageDealt;        // For HE/molotov
    private int playersDamaged;     // For HE/molotov

    // Trajectory data (optional, for visualization)
    private String trajectoryJson;  // JSON array of [x,y,z] points
}
