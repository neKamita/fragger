package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

/**
 * Damage event model - tracks all damage dealt.
 */
@Data
public class DamageEvent {
    private UUID matchId;
    private int tick;
    private int round;

    // Attacker info
    private long attackerSteamId;
    private String attackerName;
    private String attackerTeam;
    private float attackerX;
    private float attackerY;
    private float attackerZ;

    // Victim info
    private long victimSteamId;
    private String victimName;
    private String victimTeam;
    private float victimX;
    private float victimY;
    private float victimZ;

    // Damage details
    private String weapon;
    private int damage;
    private int armorDamage;
    private int healthRemaining;
    private int armorRemaining;
    private String hitgroup;       // head, chest, stomach, left_arm, right_arm, left_leg, right_leg

    // Flags
    private boolean isFriendlyFire;
}
