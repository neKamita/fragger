package com.fragger.core.repository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for saving parsed demo data to ClickHouse.
 * Handles batch inserts for high-volume event data.
 */
@Slf4j
@Repository
@RequiredArgsConstructor
public class ClickHouseRepository {

    @Qualifier("clickhouseJdbcTemplate")
    private final JdbcTemplate clickhouse;

    // ========== MATCH TICKS ==========

    public void saveMatchTicks(UUID matchId, List<MatchTickDTO> ticks) {
        if (ticks.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.match_ticks
            (match_id, tick, round, steam_id, team, pos_x, pos_y, pos_z,
             view_yaw, view_pitch, hp, armor, weapon_id, is_alive, is_flashed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, ticks, 10000, (ps, tick) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, tick.tick());
            ps.setInt(3, tick.round());
            ps.setLong(4, tick.steamId());
            ps.setString(5, tick.team());
            ps.setFloat(6, tick.posX());
            ps.setFloat(7, tick.posY());
            ps.setFloat(8, tick.posZ());
            ps.setFloat(9, tick.viewYaw());
            ps.setFloat(10, tick.viewPitch());
            ps.setInt(11, tick.hp());
            ps.setInt(12, tick.armor());
            ps.setInt(13, tick.weaponId());
            ps.setBoolean(14, tick.isAlive());
            ps.setBoolean(15, tick.isFlashed());
        });

        log.info("Saved {} ticks for match {}", ticks.size(), matchId);
    }

    // ========== KILL EVENTS (Extended) ==========

    public void saveKillEvents(UUID matchId, List<KillEventDTO> kills) {
        if (kills.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.kill_events
            (match_id, tick, frame, round,
             killer_steam_id, killer_name, killer_team, killer_x, killer_y, killer_z,
             is_killer_airborne, is_killer_blinded,
             victim_steam_id, victim_name, victim_team, victim_x, victim_y, victim_z,
             is_victim_airborne, is_victim_blinded,
             assister_steam_id, assister_name,
             weapon, weapon_type,
             is_headshot, is_trade_kill, is_trade_death, is_wallbang, is_flash_assist,
             is_no_scope, is_through_smoke, penetrated_objects, distance)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, kills, 1000, (ps, k) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, k.tick());
            ps.setInt(3, k.frame());
            ps.setInt(4, k.round());
            ps.setLong(5, k.killerSteamId());
            ps.setString(6, k.killerName());
            ps.setString(7, k.killerTeam());
            ps.setFloat(8, k.killerX());
            ps.setFloat(9, k.killerY());
            ps.setFloat(10, k.killerZ());
            ps.setBoolean(11, k.isKillerAirborne());
            ps.setBoolean(12, k.isKillerBlinded());
            ps.setLong(13, k.victimSteamId());
            ps.setString(14, k.victimName());
            ps.setString(15, k.victimTeam());
            ps.setFloat(16, k.victimX());
            ps.setFloat(17, k.victimY());
            ps.setFloat(18, k.victimZ());
            ps.setBoolean(19, k.isVictimAirborne());
            ps.setBoolean(20, k.isVictimBlinded());
            ps.setLong(21, k.assisterSteamId());
            ps.setString(22, k.assisterName());
            ps.setString(23, k.weapon());
            ps.setString(24, k.weaponType());
            ps.setBoolean(25, k.isHeadshot());
            ps.setBoolean(26, k.isTradeKill());
            ps.setBoolean(27, k.isTradeDeath());
            ps.setBoolean(28, k.isWallbang());
            ps.setBoolean(29, k.isFlashAssist());
            ps.setBoolean(30, k.isNoScope());
            ps.setBoolean(31, k.isThroughSmoke());
            ps.setInt(32, k.penetratedObjects());
            ps.setFloat(33, k.distance());
        });

        log.info("Saved {} kills for match {}", kills.size(), matchId);
    }

    // ========== CLUTCH EVENTS ==========

    public void saveClutchEvents(UUID matchId, List<ClutchEventDTO> clutches) {
        if (clutches.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.clutch_events
            (match_id, tick, frame, round, clutcher_steam_id, clutcher_name, clutcher_team,
             opponent_count, has_won, clutcher_survived, clutcher_kill_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, clutches, 100, (ps, c) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, c.tick());
            ps.setInt(3, c.frame());
            ps.setInt(4, c.round());
            ps.setLong(5, c.clutcherSteamId());
            ps.setString(6, c.clutcherName());
            ps.setString(7, c.clutcherTeam());
            ps.setInt(8, c.opponentCount());
            ps.setBoolean(9, c.hasWon());
            ps.setBoolean(10, c.clutcherSurvived());
            ps.setInt(11, c.clutcherKillCount());
        });

        log.info("Saved {} clutches for match {}", clutches.size(), matchId);
    }

    // ========== BOMB EVENTS ==========

    public void saveBombEvents(UUID matchId, List<BombEventDTO> bombs) {
        if (bombs.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.bomb_events
            (match_id, tick, round, event_type, player_steam_id, player_name, player_team,
             pos_x, pos_y, pos_z, bomb_site, has_defuse_kit, time_remaining)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, bombs, 100, (ps, b) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, b.tick());
            ps.setInt(3, b.round());
            ps.setString(4, b.eventType());
            ps.setLong(5, b.playerSteamId());
            ps.setString(6, b.playerName());
            ps.setString(7, b.playerTeam());
            ps.setFloat(8, b.posX());
            ps.setFloat(9, b.posY());
            ps.setFloat(10, b.posZ());
            ps.setString(11, b.bombSite());
            ps.setBoolean(12, b.hasDefuseKit());
            ps.setFloat(13, b.timeRemaining());
        });

        log.info("Saved {} bomb events for match {}", bombs.size(), matchId);
    }

    // ========== DAMAGE EVENTS ==========

    public void saveDamageEvents(UUID matchId, List<DamageEventDTO> damages) {
        if (damages.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.damage_events
            (match_id, tick, round, attacker_steam_id, attacker_name, attacker_team,
             victim_steam_id, victim_name, victim_team,
             damage_amount, damage_armor, health_remaining, armor_remaining,
             weapon, hitgroup,
             attacker_x, attacker_y, attacker_z, victim_x, victim_y, victim_z,
             is_friendly_fire)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, damages, 5000, (ps, d) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, d.tick());
            ps.setInt(3, d.round());
            ps.setLong(4, d.attackerSteamId());
            ps.setString(5, d.attackerName());
            ps.setString(6, d.attackerTeam());
            ps.setLong(7, d.victimSteamId());
            ps.setString(8, d.victimName());
            ps.setString(9, d.victimTeam());
            ps.setInt(10, d.damageAmount());
            ps.setInt(11, d.damageArmor());
            ps.setInt(12, d.healthRemaining());
            ps.setInt(13, d.armorRemaining());
            ps.setString(14, d.weapon());
            ps.setString(15, d.hitgroup());
            ps.setFloat(16, d.attackerX());
            ps.setFloat(17, d.attackerY());
            ps.setFloat(18, d.attackerZ());
            ps.setFloat(19, d.victimX());
            ps.setFloat(20, d.victimY());
            ps.setFloat(21, d.victimZ());
            ps.setBoolean(22, d.isFriendlyFire());
        });

        log.info("Saved {} damage events for match {}", damages.size(), matchId);
    }

    // ========== UTILITY EVENTS ==========

    public void saveUtilityEvents(UUID matchId, List<UtilityEventDTO> utilities) {
        if (utilities.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.utility_events
            (match_id, tick, round, thrower_steam_id, thrower_name, thrower_team,
             utility_type, throw_x, throw_y, throw_z, land_x, land_y, land_z,
             players_flashed, enemies_flashed, total_blind_time, damage_dealt, players_damaged)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, utilities, 1000, (ps, u) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, u.tick());
            ps.setInt(3, u.round());
            ps.setLong(4, u.throwerSteamId());
            ps.setString(5, u.throwerName());
            ps.setString(6, u.throwerTeam());
            ps.setString(7, u.utilityType());
            ps.setFloat(8, u.throwX());
            ps.setFloat(9, u.throwY());
            ps.setFloat(10, u.throwZ());
            ps.setFloat(11, u.landX());
            ps.setFloat(12, u.landY());
            ps.setFloat(13, u.landZ());
            ps.setInt(14, u.playersFlashed());
            ps.setInt(15, u.enemiesFlashed());
            ps.setFloat(16, u.totalBlindTime());
            ps.setInt(17, u.damageDealt());
            ps.setInt(18, u.playersDamaged());
        });

        log.info("Saved {} utility events for match {}", utilities.size(), matchId);
    }

    // ========== ECONOMY EVENTS ==========

    public void saveEconomyEvents(UUID matchId, List<EconomyEventDTO> economies) {
        if (economies.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.economy_events
            (match_id, round, steam_id, player_name, team,
             money_start, money_spent, money_end, equipment_value,
             has_helmet, has_defuse_kit, has_kevlar,
             primary_weapon, secondary_weapon, grenade_count,
             kills_reward, objectives_reward, buy_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, economies, 500, (ps, e) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, e.round());
            ps.setLong(3, e.steamId());
            ps.setString(4, e.playerName());
            ps.setString(5, e.team());
            ps.setInt(6, e.moneyStart());
            ps.setInt(7, e.moneySpent());
            ps.setInt(8, e.moneyEnd());
            ps.setInt(9, e.equipmentValue());
            ps.setBoolean(10, e.hasHelmet());
            ps.setBoolean(11, e.hasDefuseKit());
            ps.setBoolean(12, e.hasKevlar());
            ps.setString(13, e.primaryWeapon());
            ps.setString(14, e.secondaryWeapon());
            ps.setInt(15, e.grenadeCount());
            ps.setInt(16, e.killsReward());
            ps.setInt(17, e.objectivesReward());
            ps.setString(18, e.buyType());
        });

        log.info("Saved {} economy events for match {}", economies.size(), matchId);
    }

    // ========== ROUND DATA ==========

    public void saveRoundData(UUID matchId, List<RoundDataDTO> rounds) {
        if (rounds.isEmpty()) return;

        String sql = """
            INSERT INTO fragger.round_data
            (match_id, round, winning_team, winning_team_name, reason,
             start_tick, end_tick, freeze_time_end_tick,
             duration_ticks, duration_seconds,
             t_money_start, ct_money_start, t_equipment_value, ct_equipment_value,
             t_alive_end, ct_alive_end, is_pistol_round, is_eco_round, is_force_buy)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;

        clickhouse.batchUpdate(sql, rounds, 100, (ps, r) -> {
            ps.setObject(1, matchId);
            ps.setInt(2, r.round());
            ps.setString(3, r.winningTeam());
            ps.setString(4, r.winningTeamName());
            ps.setString(5, r.reason());
            ps.setInt(6, r.startTick());
            ps.setInt(7, r.endTick());
            ps.setInt(8, r.freezeTimeEndTick());
            ps.setInt(9, r.durationTicks());
            ps.setFloat(10, r.durationSeconds());
            ps.setInt(11, r.tMoneyStart());
            ps.setInt(12, r.ctMoneyStart());
            ps.setInt(13, r.tEquipmentValue());
            ps.setInt(14, r.ctEquipmentValue());
            ps.setInt(15, r.tAliveEnd());
            ps.setInt(16, r.ctAliveEnd());
            ps.setBoolean(17, r.isPistolRound());
            ps.setBoolean(18, r.isEcoRound());
            ps.setBoolean(19, r.isForceBuy());
        });

        log.info("Saved {} rounds for match {}", rounds.size(), matchId);
    }

    // ========== DTO RECORDS ==========

    public record MatchTickDTO(
        int tick, int round, long steamId, String team,
        float posX, float posY, float posZ,
        float viewYaw, float viewPitch,
        int hp, int armor, int weaponId,
        boolean isAlive, boolean isFlashed
    ) {}

    public record KillEventDTO(
        int tick, int frame, int round,
        long killerSteamId, String killerName, String killerTeam,
        float killerX, float killerY, float killerZ,
        boolean isKillerAirborne, boolean isKillerBlinded,
        long victimSteamId, String victimName, String victimTeam,
        float victimX, float victimY, float victimZ,
        boolean isVictimAirborne, boolean isVictimBlinded,
        long assisterSteamId, String assisterName,
        String weapon, String weaponType,
        boolean isHeadshot, boolean isTradeKill, boolean isTradeDeath,
        boolean isWallbang, boolean isFlashAssist,
        boolean isNoScope, boolean isThroughSmoke,
        int penetratedObjects, float distance
    ) {}

    public record ClutchEventDTO(
        int tick, int frame, int round,
        long clutcherSteamId, String clutcherName, String clutcherTeam,
        int opponentCount, boolean hasWon,
        boolean clutcherSurvived, int clutcherKillCount
    ) {}

    public record BombEventDTO(
        int tick, int round, String eventType,
        long playerSteamId, String playerName, String playerTeam,
        float posX, float posY, float posZ,
        String bombSite, boolean hasDefuseKit, float timeRemaining
    ) {}

    public record DamageEventDTO(
        int tick, int round,
        long attackerSteamId, String attackerName, String attackerTeam,
        long victimSteamId, String victimName, String victimTeam,
        int damageAmount, int damageArmor,
        int healthRemaining, int armorRemaining,
        String weapon, String hitgroup,
        float attackerX, float attackerY, float attackerZ,
        float victimX, float victimY, float victimZ,
        boolean isFriendlyFire
    ) {}

    public record UtilityEventDTO(
        int tick, int round,
        long throwerSteamId, String throwerName, String throwerTeam,
        String utilityType,
        float throwX, float throwY, float throwZ,
        float landX, float landY, float landZ,
        int playersFlashed, int enemiesFlashed,
        float totalBlindTime, int damageDealt, int playersDamaged
    ) {}

    public record EconomyEventDTO(
        int round, long steamId, String playerName, String team,
        int moneyStart, int moneySpent, int moneyEnd, int equipmentValue,
        boolean hasHelmet, boolean hasDefuseKit, boolean hasKevlar,
        String primaryWeapon, String secondaryWeapon, int grenadeCount,
        int killsReward, int objectivesReward, String buyType
    ) {}

    public record RoundDataDTO(
        int round, String winningTeam, String winningTeamName, String reason,
        int startTick, int endTick, int freezeTimeEndTick,
        int durationTicks, float durationSeconds,
        int tMoneyStart, int ctMoneyStart,
        int tEquipmentValue, int ctEquipmentValue,
        int tAliveEnd, int ctAliveEnd,
        boolean isPistolRound, boolean isEcoRound, boolean isForceBuy
    ) {}
}
