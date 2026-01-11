package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

/**
 * Economy snapshot - player economy at start of round.
 */
@Data
public class EconomySnapshot {
    private UUID matchId;
    private int round;

    // Player info
    private long steamId;
    private String playerName;
    private String team;

    // Economy at round start
    private int money;
    private int equipmentValue;
    private int spentThisRound;

    // Equipment flags
    private boolean hasHelmet;
    private boolean hasDefuseKit;
    private boolean hasKevlar;

    // Loadout
    private String primaryWeapon;
    private String secondaryWeapon;
    private int grenadeCount;
    private boolean hasSmoke;
    private boolean hasFlash;
    private boolean hasMolotov;
    private boolean hasHE;

    // Round type classification
    private String buyType;  // full_buy, force_buy, eco, half_buy, pistol
}
