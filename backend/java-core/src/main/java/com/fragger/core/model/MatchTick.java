package com.fragger.core.model;

import lombok.Data;
import java.util.UUID;

@Data
public class MatchTick {
    private UUID matchId;
    private long tick;
    private int round;
    private long steamId;
    private float posX;
    private float posY;
    private float posZ;
    private float viewYaw;
    private int weaponId;
    private int ammo;
    private int hp;
    private int armor;
    private boolean isFlashed;
    private float flashDuration;
}
