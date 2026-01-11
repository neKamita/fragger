package stats

// KASTCalculator tracks KAST events per round
type KASTCalculator struct {
	roundKAST map[int]bool // round number -> has KAST event
}

// NewKASTCalculator creates a new KAST calculator
func NewKASTCalculator(roundCount int) *KASTCalculator {
	kast := make(map[int]bool)
	for i := 1; i <= roundCount; i++ {
		kast[i] = false
	}
	return &KASTCalculator{roundKAST: kast}
}

// MarkKill marks a round with a kill event
func (k *KASTCalculator) MarkKill(round int) {
	k.roundKAST[round] = true
}

// MarkAssist marks a round with an assist event
func (k *KASTCalculator) MarkAssist(round int) {
	k.roundKAST[round] = true
}

// MarkSurvived marks a round where player survived
func (k *KASTCalculator) MarkSurvived(round int) {
	k.roundKAST[round] = true
}

// MarkTraded marks a round where player was traded (died but teammate avenged)
func (k *KASTCalculator) MarkTraded(round int) {
	k.roundKAST[round] = true
}

// Calculate returns KAST percentage (0-100)
func (k *KASTCalculator) Calculate() float32 {
	if len(k.roundKAST) == 0 {
		return 0
	}

	kastCount := 0
	for _, hasKAST := range k.roundKAST {
		if hasKAST {
			kastCount++
		}
	}

	return float32(kastCount) / float32(len(k.roundKAST)) * 100
}

// TradeKillDetector detects trade kills based on timing
type TradeKillDetector struct {
	TradeWindowTicks int // Default: 320 (5 seconds at 64 tick)
}

// NewTradeKillDetector creates a new trade kill detector
func NewTradeKillDetector() *TradeKillDetector {
	return &TradeKillDetector{
		TradeWindowTicks: 320, // 5 seconds at 64 tick rate
	}
}

// IsTradeKill checks if a kill is a trade kill
// A trade kill is when player A kills player B within X seconds of B killing a teammate of A
func (t *TradeKillDetector) IsTradeKill(killTick int, victimTeam string, previousKills []KillEvent) bool {
	for i := len(previousKills) - 1; i >= 0; i-- {
		prevKill := previousKills[i]

		// Only look at recent kills
		if killTick-prevKill.Tick > t.TradeWindowTicks {
			break
		}

		// Check if victim killed someone on our team recently
		if prevKill.KillerTeam == victimTeam {
			return true
		}
	}
	return false
}

// KillEvent represents a kill for trade detection
type KillEvent struct {
	Tick        int
	KillerTeam  string
	VictimTeam  string
	KillerSteam uint64
	VictimSteam uint64
}

// ClutchDetector detects 1vX clutch situations
type ClutchDetector struct {
	clutches map[int]*ClutchSituation // round -> clutch
}

// ClutchSituation represents a 1vX situation
type ClutchSituation struct {
	Round        int    `json:"round"`
	ClutcherID   uint64 `json:"clutcherId"`
	OpponentCount int    `json:"opponentCount"`
	Won          bool   `json:"won"`
	KillsInClutch int   `json:"killsInClutch"`
}

// NewClutchDetector creates a new clutch detector
func NewClutchDetector() *ClutchDetector {
	return &ClutchDetector{
		clutches: make(map[int]*ClutchSituation),
	}
}

// CheckClutchStart checks if a clutch situation has started (1 player alive vs X enemies)
func (c *ClutchDetector) CheckClutchStart(round int, aliveTeammates int, aliveEnemies int, playerID uint64) {
	if aliveTeammates == 1 && aliveEnemies > 0 {
		c.clutches[round] = &ClutchSituation{
			Round:         round,
			ClutcherID:    playerID,
			OpponentCount: aliveEnemies,
			Won:           false,
			KillsInClutch: 0,
		}
	}
}

// RecordClutchKill records a kill during a clutch
func (c *ClutchDetector) RecordClutchKill(round int, killerID uint64) {
	if clutch, ok := c.clutches[round]; ok && clutch.ClutcherID == killerID {
		clutch.KillsInClutch++
	}
}

// MarkClutchWon marks a clutch as won
func (c *ClutchDetector) MarkClutchWon(round int) {
	if clutch, ok := c.clutches[round]; ok {
		clutch.Won = true
	}
}

// GetClutches returns all detected clutches
func (c *ClutchDetector) GetClutches() []*ClutchSituation {
	result := make([]*ClutchSituation, 0, len(c.clutches))
	for _, clutch := range c.clutches {
		result = append(result, clutch)
	}
	return result
}
