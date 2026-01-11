package stats

// SideStats contains T-side and CT-side specific statistics
// Based on cs-demo-analyzer round.go TeamASide/TeamBSide
type SideStats struct {
	// T-side stats
	TSide TSideStats `json:"tSide"`

	// CT-side stats
	CTSide CTSideStats `json:"ctSide"`

	// Side preference
	PreferredSide      string  `json:"preferredSide"`      // "T" or "CT"
	SideRatingDiff     float32 `json:"sideRatingDiff"`     // T rating - CT rating
}

// TSideStats contains Terrorist-specific metrics
type TSideStats struct {
	RoundsPlayed    int     `json:"roundsPlayed"`
	RoundsWon       int     `json:"roundsWon"`
	WinRate         float32 `json:"winRate"`
	Rating          float32 `json:"rating"`
	Kills           int     `json:"kills"`
	Deaths          int     `json:"deaths"`
	ADR             float32 `json:"adr"`

	// Entry fragging
	EntryAttempts      int     `json:"entryAttempts"`
	EntrySuccesses     int     `json:"entrySuccesses"`
	EntrySuccessRate   float32 `json:"entrySuccessRate"`

	// Bomb
	BombPlants         int     `json:"bombPlants"`
	BombPlantParticipation float32 `json:"bombPlantParticipation"`
	PostPlantKills     int     `json:"postPlantKills"`
	PostPlantWinRate   float32 `json:"postPlantWinRate"`

	// Site preference
	SiteAExecutions    int     `json:"siteAExecutions"`
	SiteBExecutions    int     `json:"siteBExecutions"`
	PreferredSite      string  `json:"preferredSite"` // "A" or "B"
}

// CTSideStats contains Counter-Terrorist specific metrics
type CTSideStats struct {
	RoundsPlayed    int     `json:"roundsPlayed"`
	RoundsWon       int     `json:"roundsWon"`
	WinRate         float32 `json:"winRate"`
	Rating          float32 `json:"rating"`
	Kills           int     `json:"kills"`
	Deaths          int     `json:"deaths"`
	ADR             float32 `json:"adr"`

	// Retake
	RetakeAttempts     int     `json:"retakeAttempts"`
	RetakeSuccesses    int     `json:"retakeSuccesses"`
	RetakeSuccessRate  float32 `json:"retakeSuccessRate"`

	// Anchor
	AnchorRounds       int     `json:"anchorRounds"`
	AnchorHolds        int     `json:"anchorHolds"`
	AnchorEffectiveness float32 `json:"anchorEffectiveness"`

	// Rotation
	RotationAttempts   int     `json:"rotationAttempts"`
	CorrectRotations   int     `json:"correctRotations"`
	RotationEfficiency float32 `json:"rotationEfficiency"`

	// Save
	SaveAttempts       int     `json:"saveAttempts"`
	SuccessfulSaves    int     `json:"successfulSaves"`
	SaveRate           float32 `json:"saveRate"`

	// Defuse
	DefuseAttempts     int     `json:"defuseAttempts"`
	SuccessfulDefuses  int     `json:"successfulDefuses"`
}

// MapStats contains per-map statistics
// Based on cs-demo-manager map-stats.ts
type MapStats struct {
	Map           string  `json:"map"`
	MatchCount    int     `json:"matchCount"`
	RoundsPlayed  int     `json:"roundsPlayed"`
	RoundsWon     int     `json:"roundsWon"`
	WinRate       float32 `json:"winRate"`
	Rating        float32 `json:"rating"`
	Kills         int     `json:"kills"`
	Deaths        int     `json:"deaths"`
	KDRatio       float32 `json:"kdRatio"`
	ADR           float32 `json:"adr"`
	KAST          float32 `json:"kast"`
	HSPercent     float32 `json:"hsPercent"`
}

// RoundTypeStats contains statistics by round economy type
// Based on cs-demo-analyzer EconomyType
type RoundTypeStats struct {
	// Pistol rounds
	PistolRounds      int     `json:"pistolRounds"`
	PistolWins        int     `json:"pistolWins"`
	PistolWinRate     float32 `json:"pistolWinRate"`
	PistolKills       int     `json:"pistolKills"`
	PistolRating      float32 `json:"pistolRating"`

	// Eco rounds (team equip < $2000)
	EcoRounds         int     `json:"ecoRounds"`
	EcoWins           int     `json:"ecoWins"`
	EcoWinRate        float32 `json:"ecoWinRate"`
	EcoKills          int     `json:"ecoKills"`

	// Force buy rounds ($2000-$4000)
	ForceRounds       int     `json:"forceRounds"`
	ForceWins         int     `json:"forceWins"`
	ForceWinRate      float32 `json:"forceWinRate"`
	ForceKills        int     `json:"forceKills"`

	// Full buy rounds (> $4000)
	FullBuyRounds     int     `json:"fullBuyRounds"`
	FullBuyWins       int     `json:"fullBuyWins"`
	FullBuyWinRate    float32 `json:"fullBuyWinRate"`
	FullBuyKills      int     `json:"fullBuyKills"`
	FullBuyRating     float32 `json:"fullBuyRating"` // True skill

	// Anti-eco (opponent < $2000)
	AntiEcoRounds     int     `json:"antiEcoRounds"`
	AntiEcoKills      int     `json:"antiEcoKills"`
	AntiEcoDeaths     int     `json:"antiEcoDeaths"` // Discipline check

	// Overtime
	OvertimeRounds    int     `json:"overtimeRounds"`
	OvertimeWins      int     `json:"overtimeWins"`
	OvertimeWinRate   float32 `json:"overtimeWinRate"`
	OvertimeRating    float32 `json:"overtimeRating"`

	// Comeback (team losing by 3+ rounds)
	ComebackRounds    int     `json:"comebackRounds"`
	ComebackKills     int     `json:"comebackKills"`
	ComebackRating    float32 `json:"comebackRating"`
}

// WeaponStats contains per-weapon statistics
// Based on cs-demo-analyzer WeaponName/WeaponType
type WeaponStats struct {
	Weapon      string  `json:"weapon"`
	WeaponType  string  `json:"weaponType"` // Rifle, SMG, Pistol, Sniper, etc.
	Kills       int     `json:"kills"`
	Deaths      int     `json:"deaths"` // Deaths while holding this weapon
	KDRatio     float32 `json:"kdRatio"`
	Headshots   int     `json:"headshots"`
	HSPercent   float32 `json:"hsPercent"`
	Damage      int     `json:"damage"`
	Shots       int     `json:"shots"`
	Hits        int     `json:"hits"`
	Accuracy    float32 `json:"accuracy"`
	DamagePerHit float32 `json:"damagePerHit"`
}

// TeamPlayStats contains team coordination metrics
type TeamPlayStats struct {
	// Team damage
	TeamDamage        int     `json:"teamDamage"`
	TeamKills         int     `json:"teamKills"`

	// Trade participation
	TradesGiven       int     `json:"tradesGiven"`       // Times traded teammate
	TradesReceived    int     `json:"tradesReceived"`    // Times teammate traded you
	TradeParticipation float32 `json:"tradeParticipation"`

	// Flash assist
	FlashAssists      int     `json:"flashAssists"`
	FlashAssistRating float32 `json:"flashAssistRating"`
	EnemiesFlashed    int     `json:"enemiesFlashed"`
	TeammatesFlashed  int     `json:"teammatesFlashed"` // Negative indicator

	// Entry support
	EntrySupportKills int     `json:"entrySupportKills"` // Follow-up kills
	EntrySupportRate  float32 `json:"entrySupportRate"`

	// Bomb participation
	BombPlantCoverage int     `json:"bombPlantCoverage"` // Near planter
	BombDefuseCoverage int    `json:"bombDefuseCoverage"` // Near defuser

	// Proximity
	AvgTeammateDistance float32 `json:"avgTeammateDistance"`
	ProximityScore      float32 `json:"proximityScore"` // Not too close, not too far
}

// CalculateSideStats computes T/CT side statistics
func CalculateSideStats(tStats TSideStats, ctStats CTSideStats) *SideStats {
	stats := &SideStats{
		TSide:  tStats,
		CTSide: ctStats,
	}

	// Calculate win rates
	if tStats.RoundsPlayed > 0 {
		stats.TSide.WinRate = float32(tStats.RoundsWon) / float32(tStats.RoundsPlayed) * 100
	}
	if ctStats.RoundsPlayed > 0 {
		stats.CTSide.WinRate = float32(ctStats.RoundsWon) / float32(ctStats.RoundsPlayed) * 100
	}

	// Determine side preference
	stats.SideRatingDiff = tStats.Rating - ctStats.Rating
	if stats.SideRatingDiff > 0.1 {
		stats.PreferredSide = "T"
	} else if stats.SideRatingDiff < -0.1 {
		stats.PreferredSide = "CT"
	} else {
		stats.PreferredSide = "Balanced"
	}

	return stats
}
