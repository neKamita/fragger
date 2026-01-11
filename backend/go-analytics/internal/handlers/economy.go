package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"fragger-analytics/internal/db"
)

// EconomyHandler handles economy-related API requests
type EconomyHandler struct {
	clickhouse *db.ClickHouseClient
}

// NewEconomyHandler creates a new economy handler
func NewEconomyHandler(ch *db.ClickHouseClient) *EconomyHandler {
	return &EconomyHandler{clickhouse: ch}
}

// PlayerEconomy represents player economy for a round
type PlayerEconomy struct {
	Round           int    `json:"round"`
	SteamID         uint64 `json:"steam_id"`
	PlayerName      string `json:"player_name"`
	Team            string `json:"team"`
	MoneyStart      int    `json:"money_start"`
	MoneySpent      int    `json:"money_spent"`
	MoneyEnd        int    `json:"money_end"`
	EquipmentValue  int    `json:"equipment_value"`
	HasHelmet       bool   `json:"has_helmet"`
	HasDefuseKit    bool   `json:"has_defuse_kit"`
	PrimaryWeapon   string `json:"primary_weapon"`
	SecondaryWeapon string `json:"secondary_weapon"`
	GrenadeCount    int    `json:"grenade_count"`
	BuyType         string `json:"buy_type"`
}

// TeamEconomy represents team economy for a round
type TeamEconomy struct {
	Round          int `json:"round"`
	TMoneyTotal    int `json:"t_money_total"`
	CTMoneyTotal   int `json:"ct_money_total"`
	TEquipValue    int `json:"t_equip_value"`
	CTEquipValue   int `json:"ct_equip_value"`
	TBuyType       string `json:"t_buy_type"`
	CTBuyType      string `json:"ct_buy_type"`
}

// GetMatchEconomy returns economy data for all rounds in a match
func (h *EconomyHandler) GetMatchEconomy(c *gin.Context) {
	matchID := c.Param("matchId")
	if matchID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "matchId required"})
		return
	}

	query := `
		SELECT round, steam_id, player_name, team,
		       money_start, money_spent, money_end, equipment_value,
		       has_helmet, has_defuse_kit, primary_weapon, secondary_weapon,
		       grenade_count, buy_type
		FROM fragger.economy_events
		WHERE match_id = ?
		ORDER BY round, team, steam_id
	`

	rows, err := h.clickhouse.Conn().Query(c, query, matchID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var economies []PlayerEconomy
	for rows.Next() {
		var eco PlayerEconomy
		var hasHelmet, hasKit uint8
		err := rows.Scan(&eco.Round, &eco.SteamID, &eco.PlayerName, &eco.Team,
			&eco.MoneyStart, &eco.MoneySpent, &eco.MoneyEnd, &eco.EquipmentValue,
			&hasHelmet, &hasKit, &eco.PrimaryWeapon, &eco.SecondaryWeapon,
			&eco.GrenadeCount, &eco.BuyType)
		if err != nil {
			continue
		}
		eco.HasHelmet = hasHelmet == 1
		eco.HasDefuseKit = hasKit == 1
		economies = append(economies, eco)
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id":  matchID,
		"economies": economies,
	})
}

// GetTeamEconomyByRound returns team economy aggregated per round
func (h *EconomyHandler) GetTeamEconomyByRound(c *gin.Context) {
	matchID := c.Param("matchId")
	if matchID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "matchId required"})
		return
	}

	query := `
		SELECT
			round,
			t_money_start, ct_money_start,
			t_equipment_value, ct_equipment_value
		FROM fragger.round_data
		WHERE match_id = ?
		ORDER BY round
	`

	rows, err := h.clickhouse.Conn().Query(c, query, matchID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var teamEconomies []TeamEconomy
	for rows.Next() {
		var te TeamEconomy
		err := rows.Scan(&te.Round, &te.TMoneyTotal, &te.CTMoneyTotal,
			&te.TEquipValue, &te.CTEquipValue)
		if err != nil {
			continue
		}
		// Classify buy type based on equipment value
		te.TBuyType = classifyBuyType(te.TEquipValue, te.Round)
		te.CTBuyType = classifyBuyType(te.CTEquipValue, te.Round)
		teamEconomies = append(teamEconomies, te)
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id": matchID,
		"rounds":   teamEconomies,
	})
}

// classifyBuyType determines buy type based on equipment value
func classifyBuyType(equipValue int, round int) string {
	if round == 1 || round == 13 {
		return "pistol"
	}
	if equipValue < 5000 {
		return "eco"
	}
	if equipValue < 15000 {
		return "force_buy"
	}
	if equipValue < 20000 {
		return "half_buy"
	}
	return "full_buy"
}
