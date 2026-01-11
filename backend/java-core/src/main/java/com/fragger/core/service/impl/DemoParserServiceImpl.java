package com.fragger.core.service.impl;

import com.fragger.core.model.*;
import com.fragger.core.repository.ClickHouseRepository;
import com.fragger.core.service.DemoParserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import skadistats.clarity.model.Entity;
import skadistats.clarity.processor.entities.Entities;
import skadistats.clarity.processor.entities.UsesEntities;
import skadistats.clarity.processor.gameevents.OnGameEvent;
import skadistats.clarity.processor.runner.Context;
import skadistats.clarity.processor.runner.SimpleRunner;
import skadistats.clarity.source.MappedFileSource;

import java.io.IOException;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Demo Parser Service with full event extraction.
 * Implements logic from cs-demo-analyzer reference.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DemoParserServiceImpl implements DemoParserService {

    private final ClickHouseRepository clickHouseRepository;

    // Constants from cs-demo-analyzer
    private static final int TRADE_KILL_DELAY_SECONDS = 5;
    private static final float FLASH_ASSIST_MIN_DURATION = 2.0f;
    private static final int TICK_RATE = 64; // CS2 default

    @Override
    public CompletableFuture<Void> parseDemo(Path filePath, UUID matchId) {
        return CompletableFuture.runAsync(() -> {
            log.info("Starting parsing (Clarity 3) for match: {}", matchId);
            try {
                var source = new MappedFileSource(filePath.toString());
                var runner = new SimpleRunner(source);
                var context = new MatchParsingContext(matchId);
                var processor = new FraggerProcessor(context);

                runner.runWith(processor);

                log.info("Parsing complete. Kills: {}, Clutches: {}, Damages: {}, Bombs: {}",
                        context.getKills().size(),
                        context.getClutches().size(),
                        context.getDamages().size(),
                        context.getBombEvents().size());

                // Save all events to ClickHouse
                saveAllEvents(matchId, context);

            } catch (IOException e) {
                log.error("Error parsing demo: {}", filePath, e);
                throw new RuntimeException("Demo parsing failed", e);
            }
        });
    }

    private void saveAllEvents(UUID matchId, MatchParsingContext ctx) {
        // Save kills
        if (!ctx.getKills().isEmpty()) {
            var killDtos = ctx.getKills().stream()
                    .map(this::toKillDTO)
                    .toList();
            clickHouseRepository.saveKillEvents(matchId, killDtos);
            log.info("Saved {} kills", killDtos.size());
        }

        // Save clutches
        if (!ctx.getClutches().isEmpty()) {
            var clutchDtos = ctx.getClutches().stream()
                    .map(this::toClutchDTO)
                    .toList();
            clickHouseRepository.saveClutchEvents(matchId, clutchDtos);
            log.info("Saved {} clutches", clutchDtos.size());
        }

        // Save damage events
        if (!ctx.getDamages().isEmpty()) {
            var damageDtos = ctx.getDamages().stream()
                    .map(this::toDamageDTO)
                    .toList();
            clickHouseRepository.saveDamageEvents(matchId, damageDtos);
            log.info("Saved {} damage events", damageDtos.size());
        }

        // Save bomb events
        if (!ctx.getBombEvents().isEmpty()) {
            var bombDtos = ctx.getBombEvents().stream()
                    .map(this::toBombDTO)
                    .toList();
            clickHouseRepository.saveBombEvents(matchId, bombDtos);
            log.info("Saved {} bomb events", bombDtos.size());
        }

        // Save utility events
        if (!ctx.getGrenades().isEmpty()) {
            var utilityDtos = ctx.getGrenades().stream()
                    .map(this::toUtilityDTO)
                    .toList();
            clickHouseRepository.saveUtilityEvents(matchId, utilityDtos);
            log.info("Saved {} utility events", utilityDtos.size());
        }
    }

    // DTO Mappers
    private ClickHouseRepository.KillEventDTO toKillDTO(KillEvent k) {
        return new ClickHouseRepository.KillEventDTO(
                k.getTick(), k.getFrame(), k.getRound(),
                k.getKillerSteamId(), k.getKillerName(), k.getKillerTeam(),
                k.getKillerX(), k.getKillerY(), k.getKillerZ(),
                k.isKillerAirborne(), k.isKillerBlinded(),
                k.getVictimSteamId(), k.getVictimName(), k.getVictimTeam(),
                k.getVictimX(), k.getVictimY(), k.getVictimZ(),
                k.isVictimAirborne(), k.isVictimBlinded(),
                k.getAssisterSteamId(), k.getAssisterName(),
                k.getWeapon(), k.getWeaponType(),
                k.isHeadshot(), k.isTradeKill(), k.isTradeDeath(),
                k.isWallbang(), k.isAssistedFlash(),
                k.isNoScope(), k.isThroughSmoke(),
                k.getPenetratedObjects(), k.getDistance()
        );
    }

    private ClickHouseRepository.ClutchEventDTO toClutchDTO(ClutchEvent c) {
        return new ClickHouseRepository.ClutchEventDTO(
                c.getTick(), c.getFrame(), c.getRound(),
                c.getClutcherSteamId(), c.getClutcherName(), c.getClutcherTeam(),
                c.getOpponentCount(), c.isHasWon(),
                c.isClutcherSurvived(), c.getClutcherKillCount()
        );
    }

    private ClickHouseRepository.DamageEventDTO toDamageDTO(DamageEvent d) {
        return new ClickHouseRepository.DamageEventDTO(
                d.getTick(), d.getRound(),
                d.getAttackerSteamId(), d.getAttackerName(), d.getAttackerTeam(),
                d.getVictimSteamId(), d.getVictimName(), d.getVictimTeam(),
                d.getDamage(), d.getArmorDamage(),
                d.getHealthRemaining(), d.getArmorRemaining(),
                d.getWeapon(), d.getHitgroup(),
                d.getAttackerX(), d.getAttackerY(), d.getAttackerZ(),
                d.getVictimX(), d.getVictimY(), d.getVictimZ(),
                d.isFriendlyFire()
        );
    }

    private ClickHouseRepository.BombEventDTO toBombDTO(BombEvent b) {
        return new ClickHouseRepository.BombEventDTO(
                b.getTick(), b.getRound(), b.getEventType(),
                b.getPlayerSteamId(), b.getPlayerName(), b.getPlayerTeam(),
                b.getPosX(), b.getPosY(), b.getPosZ(),
                b.getBombSite(), b.isHasDefuseKit(), b.getTimeRemaining()
        );
    }

    private ClickHouseRepository.UtilityEventDTO toUtilityDTO(GrenadeEvent g) {
        return new ClickHouseRepository.UtilityEventDTO(
                g.getTick(), g.getRound(),
                g.getThrowerSteamId(), g.getThrowerName(), g.getThrowerTeam(),
                g.getGrenadeType(),
                g.getThrowX(), g.getThrowY(), g.getThrowZ(),
                g.getLandX(), g.getLandY(), g.getLandZ(),
                g.getPlayersFlashed(), g.getEnemiesFlashed(),
                g.getTotalBlindTime(), g.getDamageDealt(), g.getPlayersDamaged()
        );
    }

    // ========== PARSING CONTEXT ==========

    @lombok.Data
    public static class MatchParsingContext {
        private final UUID matchId;
        private int currentRound = 1;
        private int tickRate = TICK_RATE;

        // Event collections
        private final List<KillEvent> kills = new ArrayList<>();
        private final List<ClutchEvent> clutches = new ArrayList<>();
        private final List<DamageEvent> damages = new ArrayList<>();
        private final List<BombEvent> bombEvents = new ArrayList<>();
        private final List<GrenadeEvent> grenades = new ArrayList<>();

        // Tracking state
        private final Map<Long, Integer> recentDeaths = new ConcurrentHashMap<>(); // SteamID -> Tick
        private final Map<Long, Integer> blindedUntilTick = new ConcurrentHashMap<>();
        private final Map<Long, PlayerState> playerStates = new ConcurrentHashMap<>();

        // Clutch tracking
        private ClutchEvent activeClutch1 = null;
        private ClutchEvent activeClutch2 = null;

        public MatchParsingContext(UUID matchId) {
            this.matchId = matchId;
        }
    }

    @lombok.Data
    public static class PlayerState {
        private long steamId;
        private String name;
        private String team; // "T" or "CT"
        private boolean alive = true;
        private float x, y, z;
        private int health = 100;
        private int armor = 0;
    }

    // ========== PROCESSOR WITH FULL EVENTS ==========

    @UsesEntities
    public static class FraggerProcessor {
        private final MatchParsingContext ctx;
        private int currentTick = 0;
        private int currentFrame = 0;

        public FraggerProcessor(MatchParsingContext ctx) {
            this.ctx = ctx;
        }

        // ===== KILL EVENT =====
        @OnGameEvent("player_death")
        public void onPlayerDeath(Context context, skadistats.clarity.model.GameEvent event) {
            currentTick = context.getTick();
            currentFrame++;

            long killerSteamId = extractSteamId(context, event, "attacker");
            long victimSteamId = extractSteamId(context, event, "userid");
            long assisterSteamId = extractSteamId(context, event, "assister");

            String weapon = getStringProperty(event, "weapon");
            boolean isHeadshot = getBoolProperty(event, "headshot");
            boolean isNoScope = getBoolProperty(event, "noscope");
            boolean isThroughSmoke = getBoolProperty(event, "thrusmoke");
            int penetratedObjects = getIntProperty(event, "penetrated");

            // Trade Kill Detection (5 second window)
            boolean isTradeKill = checkTradeKill(killerSteamId, victimSteamId);

            // Flash Assist
            boolean isFlashAssist = isPlayerBlinded(victimSteamId);

            // Get positions
            PlayerState killer = ctx.getPlayerStates().get(killerSteamId);
            PlayerState victim = ctx.getPlayerStates().get(victimSteamId);

            KillEvent kill = new KillEvent();
            kill.setMatchId(ctx.getMatchId());
            kill.setTick(currentTick);
            kill.setFrame(currentFrame);
            kill.setRound(ctx.getCurrentRound());
            kill.setKillerSteamId(killerSteamId);
            kill.setKillerName(killer != null ? killer.getName() : "");
            kill.setKillerTeam(killer != null ? killer.getTeam() : "");
            kill.setVictimSteamId(victimSteamId);
            kill.setVictimName(victim != null ? victim.getName() : "");
            kill.setVictimTeam(victim != null ? victim.getTeam() : "");
            kill.setAssisterSteamId(assisterSteamId);
            kill.setWeapon(weapon != null ? weapon : "");
            kill.setHeadshot(isHeadshot);
            kill.setTradeKill(isTradeKill);
            kill.setAssistedFlash(isFlashAssist);
            kill.setNoScope(isNoScope);
            kill.setThroughSmoke(isThroughSmoke);
            kill.setPenetratedObjects(penetratedObjects);
            kill.setWallbang(penetratedObjects > 0);
            kill.setVictimBlinded(isFlashAssist);

            if (killer != null) {
                kill.setKillerX(killer.getX());
                kill.setKillerY(killer.getY());
                kill.setKillerZ(killer.getZ());
            }
            if (victim != null) {
                kill.setVictimX(victim.getX());
                kill.setVictimY(victim.getY());
                kill.setVictimZ(victim.getZ());
                // Calculate distance
                if (killer != null) {
                    kill.setDistance(calculateDistance(killer, victim));
                }
            }

            ctx.getKills().add(kill);
            ctx.getRecentDeaths().put(victimSteamId, currentTick);

            // Update player state
            if (victim != null) {
                victim.setAlive(false);
            }

            // Clutch detection
            detectClutch(context);
            updateClutchKills(killerSteamId);
        }

        // ===== DAMAGE EVENT =====
        @OnGameEvent("player_hurt")
        public void onPlayerHurt(Context context, skadistats.clarity.model.GameEvent event) {
            currentTick = context.getTick();

            long attackerSteamId = extractSteamId(context, event, "attacker");
            long victimSteamId = extractSteamId(context, event, "userid");

            int damage = getIntProperty(event, "dmg_health");
            int armorDamage = getIntProperty(event, "dmg_armor");
            int healthRemaining = getIntProperty(event, "health");
            int armorRemaining = getIntProperty(event, "armor");
            String weapon = getStringProperty(event, "weapon");
            int hitgroup = getIntProperty(event, "hitgroup");

            PlayerState attacker = ctx.getPlayerStates().get(attackerSteamId);
            PlayerState victim = ctx.getPlayerStates().get(victimSteamId);

            DamageEvent dmg = new DamageEvent();
            dmg.setMatchId(ctx.getMatchId());
            dmg.setTick(currentTick);
            dmg.setRound(ctx.getCurrentRound());
            dmg.setAttackerSteamId(attackerSteamId);
            dmg.setAttackerName(attacker != null ? attacker.getName() : "");
            dmg.setAttackerTeam(attacker != null ? attacker.getTeam() : "");
            dmg.setVictimSteamId(victimSteamId);
            dmg.setVictimName(victim != null ? victim.getName() : "");
            dmg.setVictimTeam(victim != null ? victim.getTeam() : "");
            dmg.setDamage(damage);
            dmg.setArmorDamage(armorDamage);
            dmg.setHealthRemaining(healthRemaining);
            dmg.setArmorRemaining(armorRemaining);
            dmg.setWeapon(weapon != null ? weapon : "");
            dmg.setHitgroup(hitgroupToString(hitgroup));
            dmg.setFriendlyFire(attacker != null && victim != null &&
                    attacker.getTeam().equals(victim.getTeam()));

            if (attacker != null) {
                dmg.setAttackerX(attacker.getX());
                dmg.setAttackerY(attacker.getY());
                dmg.setAttackerZ(attacker.getZ());
            }
            if (victim != null) {
                dmg.setVictimX(victim.getX());
                dmg.setVictimY(victim.getY());
                dmg.setVictimZ(victim.getZ());
            }

            ctx.getDamages().add(dmg);
        }

        // ===== BOMB EVENTS =====
        @OnGameEvent("bomb_planted")
        public void onBombPlanted(Context context, skadistats.clarity.model.GameEvent event) {
            addBombEvent(context, event, "planted");
        }

        @OnGameEvent("bomb_defused")
        public void onBombDefused(Context context, skadistats.clarity.model.GameEvent event) {
            addBombEvent(context, event, "defused");
        }

        @OnGameEvent("bomb_exploded")
        public void onBombExploded(Context context, skadistats.clarity.model.GameEvent event) {
            addBombEvent(context, event, "exploded");
        }

        @OnGameEvent("bomb_beginplant")
        public void onBombBeginPlant(Context context, skadistats.clarity.model.GameEvent event) {
            addBombEvent(context, event, "plant_start");
        }

        @OnGameEvent("bomb_begindefuse")
        public void onBombBeginDefuse(Context context, skadistats.clarity.model.GameEvent event) {
            addBombEvent(context, event, "defuse_start");
        }

        private void addBombEvent(Context context, skadistats.clarity.model.GameEvent event, String eventType) {
            currentTick = context.getTick();
            long playerSteamId = extractSteamId(context, event, "userid");
            PlayerState player = ctx.getPlayerStates().get(playerSteamId);

            BombEvent bomb = new BombEvent();
            bomb.setMatchId(ctx.getMatchId());
            bomb.setTick(currentTick);
            bomb.setRound(ctx.getCurrentRound());
            bomb.setEventType(eventType);
            bomb.setPlayerSteamId(playerSteamId);
            bomb.setPlayerName(player != null ? player.getName() : "");
            bomb.setPlayerTeam(player != null ? player.getTeam() : "");
            bomb.setBombSite(getStringProperty(event, "site") != null ?
                    (getIntProperty(event, "site") == 0 ? "A" : "B") : "A");

            if (player != null) {
                bomb.setPosX(player.getX());
                bomb.setPosY(player.getY());
                bomb.setPosZ(player.getZ());
            }

            ctx.getBombEvents().add(bomb);
        }

        // ===== FLASH EVENT =====
        @OnGameEvent("player_blind")
        public void onPlayerBlind(Context context, skadistats.clarity.model.GameEvent event) {
            currentTick = context.getTick();
            long victimSteamId = extractSteamId(context, event, "userid");
            float duration = getFloatProperty(event, "blind_duration");

            if (duration >= FLASH_ASSIST_MIN_DURATION) {
                int blindEndTick = currentTick + (int)(duration * ctx.getTickRate());
                ctx.getBlindedUntilTick().put(victimSteamId, blindEndTick);
            }
        }

        // ===== GRENADE EVENTS =====
        @OnGameEvent("flashbang_detonate")
        public void onFlashbangDetonate(Context context, skadistats.clarity.model.GameEvent event) {
            addGrenadeEvent(context, event, "flashbang");
        }

        @OnGameEvent("hegrenade_detonate")
        public void onHEDetonate(Context context, skadistats.clarity.model.GameEvent event) {
            addGrenadeEvent(context, event, "hegrenade");
        }

        @OnGameEvent("smokegrenade_detonate")
        public void onSmokeDetonate(Context context, skadistats.clarity.model.GameEvent event) {
            addGrenadeEvent(context, event, "smoke");
        }

        @OnGameEvent("molotov_detonate")
        public void onMolotovDetonate(Context context, skadistats.clarity.model.GameEvent event) {
            addGrenadeEvent(context, event, "molotov");
        }

        private void addGrenadeEvent(Context context, skadistats.clarity.model.GameEvent event, String type) {
            currentTick = context.getTick();
            long throwerSteamId = extractSteamId(context, event, "userid");
            PlayerState thrower = ctx.getPlayerStates().get(throwerSteamId);

            float x = getFloatProperty(event, "x");
            float y = getFloatProperty(event, "y");
            float z = getFloatProperty(event, "z");

            GrenadeEvent grenade = new GrenadeEvent();
            grenade.setMatchId(ctx.getMatchId());
            grenade.setTick(currentTick);
            grenade.setRound(ctx.getCurrentRound());
            grenade.setThrowerSteamId(throwerSteamId);
            grenade.setThrowerName(thrower != null ? thrower.getName() : "");
            grenade.setThrowerTeam(thrower != null ? thrower.getTeam() : "");
            grenade.setGrenadeType(type);
            grenade.setLandX(x);
            grenade.setLandY(y);
            grenade.setLandZ(z);

            ctx.getGrenades().add(grenade);
        }

        // ===== ROUND EVENTS =====
        @OnGameEvent("round_start")
        public void onRoundStart(Context context, skadistats.clarity.model.GameEvent event) {
            ctx.setCurrentRound(ctx.getCurrentRound() + 1);
            ctx.getRecentDeaths().clear();
            ctx.setActiveClutch1(null);
            ctx.setActiveClutch2(null);

            // Reset player states
            for (PlayerState ps : ctx.getPlayerStates().values()) {
                ps.setAlive(true);
                ps.setHealth(100);
            }
        }

        @OnGameEvent("round_end")
        public void onRoundEnd(Context context, skadistats.clarity.model.GameEvent event) {
            // Finalize clutches
            int winner = getIntProperty(event, "winner");
            String winnerTeam = winner == 2 ? "T" : "CT";

            if (ctx.getActiveClutch1() != null) {
                ctx.getActiveClutch1().setHasWon(
                        ctx.getActiveClutch1().getClutcherTeam().equals(winnerTeam));
            }
            if (ctx.getActiveClutch2() != null) {
                ctx.getActiveClutch2().setHasWon(
                        ctx.getActiveClutch2().getClutcherTeam().equals(winnerTeam));
            }
        }

        // ===== HELPER METHODS =====

        private boolean checkTradeKill(long killerSteamId, long victimSteamId) {
            int tradeWindowTicks = TRADE_KILL_DELAY_SECONDS * ctx.getTickRate();

            // Check if victim recently killed someone on killer's team
            for (KillEvent recentKill : ctx.getKills()) {
                if (recentKill.getRound() == ctx.getCurrentRound() &&
                        recentKill.getKillerSteamId() == victimSteamId &&
                        (currentTick - recentKill.getTick()) <= tradeWindowTicks) {
                    // Mark the original kill as traded
                    recentKill.setTradeDeath(true);
                    return true;
                }
            }
            return false;
        }

        private boolean isPlayerBlinded(long steamId) {
            Integer endTick = ctx.getBlindedUntilTick().get(steamId);
            return endTick != null && endTick >= currentTick;
        }

        private void detectClutch(Context context) {
            int ctAlive = 0, tAlive = 0;
            PlayerState lastCT = null, lastT = null;

            for (PlayerState ps : ctx.getPlayerStates().values()) {
                if (ps.isAlive()) {
                    if ("CT".equals(ps.getTeam())) {
                        ctAlive++;
                        lastCT = ps;
                    } else if ("T".equals(ps.getTeam())) {
                        tAlive++;
                        lastT = ps;
                    }
                }
            }

            // 1vX detection
            if (ctx.getActiveClutch1() == null) {
                if (ctAlive == 1 && tAlive > 0) {
                    ctx.setActiveClutch1(createClutch(lastCT, "CT", tAlive));
                    ctx.getClutches().add(ctx.getActiveClutch1());
                } else if (tAlive == 1 && ctAlive > 0) {
                    ctx.setActiveClutch1(createClutch(lastT, "T", ctAlive));
                    ctx.getClutches().add(ctx.getActiveClutch1());
                }
            }

            // 1v1 detection
            if (ctx.getActiveClutch1() != null && ctAlive == 1 && tAlive == 1) {
                if ("CT".equals(ctx.getActiveClutch1().getClutcherTeam()) && lastT != null) {
                    ctx.setActiveClutch2(createClutch(lastT, "T", 1));
                    ctx.getClutches().add(ctx.getActiveClutch2());
                } else if ("T".equals(ctx.getActiveClutch1().getClutcherTeam()) && lastCT != null) {
                    ctx.setActiveClutch2(createClutch(lastCT, "CT", 1));
                    ctx.getClutches().add(ctx.getActiveClutch2());
                }
            }
        }

        private ClutchEvent createClutch(PlayerState player, String team, int opponents) {
            ClutchEvent clutch = new ClutchEvent();
            clutch.setMatchId(ctx.getMatchId());
            clutch.setTick(currentTick);
            clutch.setFrame(currentFrame);
            clutch.setRound(ctx.getCurrentRound());
            clutch.setClutcherSteamId(player.getSteamId());
            clutch.setClutcherName(player.getName());
            clutch.setClutcherTeam(team);
            clutch.setOpponentCount(opponents);
            clutch.setClutcherSurvived(true);
            clutch.setClutcherKillCount(0);
            return clutch;
        }

        private void updateClutchKills(long killerSteamId) {
            if (ctx.getActiveClutch1() != null &&
                    ctx.getActiveClutch1().getClutcherSteamId() == killerSteamId) {
                ctx.getActiveClutch1().setClutcherKillCount(
                        ctx.getActiveClutch1().getClutcherKillCount() + 1);
            }
            if (ctx.getActiveClutch2() != null &&
                    ctx.getActiveClutch2().getClutcherSteamId() == killerSteamId) {
                ctx.getActiveClutch2().setClutcherKillCount(
                        ctx.getActiveClutch2().getClutcherKillCount() + 1);
            }
        }

        private float calculateDistance(PlayerState a, PlayerState b) {
            float dx = a.getX() - b.getX();
            float dy = a.getY() - b.getY();
            float dz = a.getZ() - b.getZ();
            return (float) Math.sqrt(dx * dx + dy * dy + dz * dz);
        }

        private String hitgroupToString(int hitgroup) {
            return switch (hitgroup) {
                case 1 -> "head";
                case 2 -> "chest";
                case 3 -> "stomach";
                case 4 -> "left_arm";
                case 5 -> "right_arm";
                case 6 -> "left_leg";
                case 7 -> "right_leg";
                default -> "generic";
            };
        }

        // Property extraction helpers
        private long extractSteamId(Context context, skadistats.clarity.model.GameEvent event, String key) {
            try {
                Object prop = event.getProperty(key);
                if (prop instanceof Integer) {
                    int controllerIndex = (Integer) prop;
                    Entity controller = context.getProcessor(Entities.class)
                            .getByIndex(controllerIndex);
                    if (controller != null) {
                        Object steamId = controller.getProperty("m_steamID");
                        if (steamId instanceof Long) {
                            return (Long) steamId;
                        }
                    }
                }
            } catch (Exception e) {
                // Ignore extraction errors
            }
            return 0L;
        }

        private String getStringProperty(skadistats.clarity.model.GameEvent event, String key) {
            try {
                Object prop = event.getProperty(key);
                return prop != null ? prop.toString() : "";
            } catch (Exception e) {
                return "";
            }
        }

        private boolean getBoolProperty(skadistats.clarity.model.GameEvent event, String key) {
            try {
                Object prop = event.getProperty(key);
                if (prop instanceof Boolean) return (Boolean) prop;
                if (prop instanceof Integer) return ((Integer) prop) != 0;
            } catch (Exception e) {
                // Ignore
            }
            return false;
        }

        private int getIntProperty(skadistats.clarity.model.GameEvent event, String key) {
            try {
                Object prop = event.getProperty(key);
                if (prop instanceof Integer) return (Integer) prop;
                if (prop instanceof Long) return ((Long) prop).intValue();
            } catch (Exception e) {
                // Ignore
            }
            return 0;
        }

        private float getFloatProperty(skadistats.clarity.model.GameEvent event, String key) {
            try {
                Object prop = event.getProperty(key);
                if (prop instanceof Float) return (Float) prop;
                if (prop instanceof Double) return ((Double) prop).floatValue();
                if (prop instanceof Integer) return ((Integer) prop).floatValue();
            } catch (Exception e) {
                // Ignore
            }
            return 0f;
        }
    }
}
