package stats

// AimStats contains aim and mechanics metrics
type AimStats struct {
	// Time to Damage (TTD) - average ms from visibility to first damage
	TimeToFirstDamage float32 `json:"timeToFirstDamage"` // in ms
	TimeToKill        float32 `json:"timeToKill"`        // in ms

	// Reaction Time
	AverageReactionTime float32 `json:"averageReactionTime"` // in ms
	BestReactionTime    float32 `json:"bestReactionTime"`    // in ms

	// Pre-fire stats
	PreFireAttempts int     `json:"preFireAttempts"`
	PreFireHits     int     `json:"preFireHits"`
	PreFireRate     float32 `json:"preFireRate"` // percentage

	// Accuracy
	TotalShots       int     `json:"totalShots"`
	TotalHits        int     `json:"totalHits"`
	AccuracyPercent  float32 `json:"accuracyPercent"`
	HeadshotAccuracy float32 `json:"headshotAccuracy"`

	// First Bullet Accuracy
	FirstBulletShots int     `json:"firstBulletShots"`
	FirstBulletHits  int     `json:"firstBulletHits"`
	FirstBulletAcc   float32 `json:"firstBulletAccuracy"`

	// Spray Control
	SprayKills       int     `json:"sprayKills"`       // Kills with 5+ bullets
	TapKills         int     `json:"tapKills"`         // Kills with 1-2 bullets
	BurstKills       int     `json:"burstKills"`       // Kills with 3-4 bullets
	SprayControlScore float32 `json:"sprayControlScore"` // 0-100

	// Movement Accuracy
	MovingShots     int     `json:"movingShots"`
	MovingHits      int     `json:"movingHits"`
	MovingAccuracy  float32 `json:"movingAccuracy"`
	CounterStrafes  int     `json:"counterStrafes"` // successful counter-strafes

	// Scope Time (AWP/Scout)
	ScopeTimeTotal  float32 `json:"scopeTimeTotal"`  // seconds
	ScopeTimeAvg    float32 `json:"scopeTimeAvg"`    // per kill
	QuickScopeKills int     `json:"quickScopeKills"` // < 500ms
	HardScopeKills  int     `json:"hardScopeKills"`  // > 2000ms

	// Per-weapon accuracy
	WeaponAccuracy map[string]float32 `json:"weaponAccuracy"`
}

// TacticalStats contains tactical awareness metrics
type TacticalStats struct {
	// Trade Success
	TradeOpportunities  int     `json:"tradeOpportunities"`
	SuccessfulTrades    int     `json:"successfulTrades"`
	TradeSuccessRate    float32 `json:"tradeSuccessRate"`
	AvgTradeTime        float32 `json:"avgTradeTime"` // ms to trade

	// Bait Rating
	TeammatesUsedAsBait int     `json:"teammatesUsedAsBait"`
	BaitRating          float32 `json:"baitRating"` // -1 to 1, negative = baiter

	// Support Score
	FlashAssists     int     `json:"flashAssists"`
	TradesForTeam    int     `json:"tradesForTeam"`
	DropsGiven       int     `json:"dropsGiven"`
	RefragCount      int     `json:"refragCount"`
	SupportScore     float32 `json:"supportScore"` // 0-100

	// Info Gathering
	EnemiesSpotted    int     `json:"enemiesSpotted"`     // spotted but not killed
	SpottingAssists   int     `json:"spottingAssists"`    // teammate killed spotted enemy
	InfoGatherScore   float32 `json:"infoGatherScore"`

	// Rotation Timing
	CorrectRotations  int     `json:"correctRotations"`
	RotationAttempts  int     `json:"rotationAttempts"`
	RotationTiming    float32 `json:"rotationTimingScore"` // 0-100

	// Fake Detection
	FakesIgnored      int     `json:"fakesIgnored"`     // Didn't rotate on fake
	FakesFeltFor      int     `json:"fakesFeltFor"`     // Rotated on fake
	FakeDetectionRate float32 `json:"fakeDetectionRate"`
}

// CalculateAimStats computes aim stats from raw data
func CalculateAimStats(shots []ShotEvent, kills []KillWithTiming) *AimStats {
	stats := &AimStats{
		WeaponAccuracy: make(map[string]float32),
	}

	if len(shots) == 0 {
		return stats
	}

	stats.TotalShots = len(shots)

	// Count hits and categorize
	weaponShots := make(map[string]int)
	weaponHits := make(map[string]int)

	for _, shot := range shots {
		if shot.Hit {
			stats.TotalHits++
			weaponHits[shot.Weapon]++
		}
		weaponShots[shot.Weapon]++

		if shot.IsFirstBullet {
			stats.FirstBulletShots++
			if shot.Hit {
				stats.FirstBulletHits++
			}
		}

		if shot.IsMoving {
			stats.MovingShots++
			if shot.Hit {
				stats.MovingHits++
			}
		}
	}

	// Calculate percentages
	stats.AccuracyPercent = float32(stats.TotalHits) / float32(stats.TotalShots) * 100

	if stats.FirstBulletShots > 0 {
		stats.FirstBulletAcc = float32(stats.FirstBulletHits) / float32(stats.FirstBulletShots) * 100
	}

	if stats.MovingShots > 0 {
		stats.MovingAccuracy = float32(stats.MovingHits) / float32(stats.MovingShots) * 100
	}

	// Per-weapon accuracy
	for weapon, total := range weaponShots {
		if total > 0 {
			stats.WeaponAccuracy[weapon] = float32(weaponHits[weapon]) / float32(total) * 100
		}
	}

	// Analyze kills for TTK, reaction time, spray patterns
	if len(kills) > 0 {
		var totalReaction, totalTTK float32
		for _, kill := range kills {
			totalReaction += kill.ReactionTime
			totalTTK += kill.TimeToKill

			if stats.BestReactionTime == 0 || kill.ReactionTime < stats.BestReactionTime {
				stats.BestReactionTime = kill.ReactionTime
			}

			// Categorize kill type
			if kill.BulletsUsed <= 2 {
				stats.TapKills++
			} else if kill.BulletsUsed <= 4 {
				stats.BurstKills++
			} else {
				stats.SprayKills++
			}

			// AWP specific
			if kill.IsScoped {
				if kill.ScopeTime < 500 {
					stats.QuickScopeKills++
				} else if kill.ScopeTime > 2000 {
					stats.HardScopeKills++
				}
				stats.ScopeTimeTotal += kill.ScopeTime
			}
		}

		stats.AverageReactionTime = totalReaction / float32(len(kills))
		stats.TimeToKill = totalTTK / float32(len(kills))

		if stats.QuickScopeKills+stats.HardScopeKills > 0 {
			stats.ScopeTimeAvg = stats.ScopeTimeTotal / float32(stats.QuickScopeKills+stats.HardScopeKills)
		}
	}

	// Spray control score (higher tap/burst ratio = better control)
	totalKills := stats.TapKills + stats.BurstKills + stats.SprayKills
	if totalKills > 0 {
		// Weights: tap=100, burst=70, spray=40 (averaged)
		stats.SprayControlScore = float32(stats.TapKills*100+stats.BurstKills*70+stats.SprayKills*40) / float32(totalKills)
	}

	return stats
}

// CalculateTacticalStats computes tactical awareness stats
func CalculateTacticalStats(events []TacticalEvent, rounds int) *TacticalStats {
	stats := &TacticalStats{}

	for _, event := range events {
		switch event.Type {
		case "trade_opportunity":
			stats.TradeOpportunities++
			if event.Success {
				stats.SuccessfulTrades++
				stats.AvgTradeTime += event.TimeTaken
			}
		case "flash_assist":
			stats.FlashAssists++
		case "drop":
			stats.DropsGiven++
		case "refrag":
			stats.RefragCount++
		case "teammate_bait":
			if event.Success { // Player survived, teammate died first
				stats.TeammatesUsedAsBait++
			}
		case "enemy_spotted":
			stats.EnemiesSpotted++
			if event.Success { // Teammate killed spotted enemy
				stats.SpottingAssists++
			}
		case "rotation":
			stats.RotationAttempts++
			if event.Success { // Correct rotation decision
				stats.CorrectRotations++
			}
		case "fake":
			if event.Success { // Didn't fall for fake
				stats.FakesIgnored++
			} else {
				stats.FakesFeltFor++
			}
		}
	}

	// Calculate rates
	if stats.TradeOpportunities > 0 {
		stats.TradeSuccessRate = float32(stats.SuccessfulTrades) / float32(stats.TradeOpportunities) * 100
		stats.AvgTradeTime /= float32(stats.SuccessfulTrades)
	}

	// Bait Rating: -1 (heavy baiter) to +1 (team player)
	baitFactor := float32(stats.TeammatesUsedAsBait) / float32(max(rounds, 1))
	supportFactor := float32(stats.FlashAssists+stats.TradesForTeam+stats.RefragCount) / float32(max(rounds, 1))
	stats.BaitRating = (supportFactor - baitFactor) / (supportFactor + baitFactor + 0.1)

	// Support Score: 0-100
	stats.SupportScore = float32(stats.FlashAssists*10+stats.TradesForTeam*15+stats.DropsGiven*5+stats.RefragCount*20) / float32(max(rounds, 1)) * 2
	if stats.SupportScore > 100 {
		stats.SupportScore = 100
	}

	// Info Gather Score
	if stats.EnemiesSpotted > 0 {
		stats.InfoGatherScore = float32(stats.SpottingAssists) / float32(stats.EnemiesSpotted) * 100
	}

	// Rotation Timing
	if stats.RotationAttempts > 0 {
		stats.RotationTiming = float32(stats.CorrectRotations) / float32(stats.RotationAttempts) * 100
	}

	// Fake Detection
	totalFakes := stats.FakesIgnored + stats.FakesFeltFor
	if totalFakes > 0 {
		stats.FakeDetectionRate = float32(stats.FakesIgnored) / float32(totalFakes) * 100
	}

	return stats
}

// ShotEvent represents a single shot for accuracy tracking
type ShotEvent struct {
	Tick          int     `json:"tick"`
	Weapon        string  `json:"weapon"`
	Hit           bool    `json:"hit"`
	Headshot      bool    `json:"headshot"`
	Damage        int     `json:"damage"`
	IsFirstBullet bool    `json:"isFirstBullet"`
	IsMoving      bool    `json:"isMoving"`
	Distance      float32 `json:"distance"`
}

// KillWithTiming represents a kill with timing data
type KillWithTiming struct {
	ReactionTime float32 `json:"reactionTime"` // ms from visibility
	TimeToKill   float32 `json:"timeToKill"`   // ms from first shot
	BulletsUsed  int     `json:"bulletsUsed"`
	IsScoped     bool    `json:"isScoped"`
	ScopeTime    float32 `json:"scopeTime"` // ms in scope before kill
}

// TacticalEvent represents a tactical event for awareness tracking
type TacticalEvent struct {
	Type      string  `json:"type"`
	Tick      int     `json:"tick"`
	Success   bool    `json:"success"`
	TimeTaken float32 `json:"timeTaken"` // ms
}
