package integrations

// SteamProfile represents Steam user data
// Fetched via Steam API
type SteamProfile struct {
	SteamID64     uint64 `json:"steamId64"`
	SteamID       string `json:"steamId"`
	PersonaName   string `json:"personaName"`
	ProfileURL    string `json:"profileUrl"`
	AvatarURL     string `json:"avatarUrl"`
	AvatarMedium  string `json:"avatarMedium"`
	AvatarFull    string `json:"avatarFull"`
	CountryCode   string `json:"countryCode"`
	TimeCreated   int64  `json:"timeCreated"`
	LastLogoff    int64  `json:"lastLogoff"`
	ProfileState  int    `json:"profileState"` // 1 = public
	GameBans      int    `json:"gameBans"`
	VACBans       int    `json:"vacBans"`
	CS2Inventory  *CS2Inventory `json:"cs2Inventory,omitempty"`
}

// CS2Inventory represents player's CS2 items
type CS2Inventory struct {
	TotalValue  float64 `json:"totalValue"`
	ItemCount   int     `json:"itemCount"`
	TopItems    []Item  `json:"topItems"`
}

// Item represents a CS2 inventory item
type Item struct {
	Name     string  `json:"name"`
	Type     string  `json:"type"` // Knife, Gloves, Rifle, etc.
	Wear     string  `json:"wear"` // FN, MW, FT, WW, BS
	Price    float64 `json:"price"`
	ImageURL string  `json:"imageUrl"`
}

// FaceitProfile represents FACEIT user data
// Fetched via FACEIT API
type FaceitProfile struct {
	PlayerID     string `json:"playerId"`
	Nickname     string `json:"nickname"`
	Country      string `json:"country"`
	AvatarURL    string `json:"avatarUrl"`
	CoverURL     string `json:"coverUrl"`
	MemberSince  string `json:"memberSince"`

	// CS2/CSGO specific
	FaceitLevel  int     `json:"faceitLevel"` // 1-10
	FaceitELO    int     `json:"faceitElo"`
	SkillLevel   int     `json:"skillLevel"` // 1-10

	// Stats
	Matches      int     `json:"matches"`
	WinRate      float32 `json:"winRate"`
	RecentForm   string  `json:"recentForm"` // e.g. "WWLWL"

	// Ranking
	RegionRank   int     `json:"regionRank"`
	CountryRank  int     `json:"countryRank"`
}

// FaceitMatch represents a FACEIT match
type FaceitMatch struct {
	MatchID      string    `json:"matchId"`
	Map          string    `json:"map"`
	Score        string    `json:"score"` // "16-12"
	Result       string    `json:"result"` // "win", "loss"
	Date         int64     `json:"date"`
	ELOChange    int       `json:"eloChange"`
	PlayerStats  FaceitPlayerStats `json:"playerStats"`
}

// FaceitPlayerStats represents player stats in a FACEIT match
type FaceitPlayerStats struct {
	Kills      int     `json:"kills"`
	Deaths     int     `json:"deaths"`
	Assists    int     `json:"assists"`
	KDRatio    float32 `json:"kdRatio"`
	Headshots  int     `json:"headshots"`
	HSPercent  float32 `json:"hsPercent"`
	MVPs       int     `json:"mvps"`
	TripleKills int    `json:"tripleKills"`
	QuadKills   int    `json:"quadKills"`
	Aces        int    `json:"aces"`
}

// UserSubscription represents user subscription tier
type UserSubscription struct {
	Tier           string `json:"tier"` // free, premium, pro
	ExpiresAt      int64  `json:"expiresAt"`
	Features       []string `json:"features"`
	DemoLimit      int    `json:"demoLimit"`
	ExportQuality  string `json:"exportQuality"` // sd, hd, 4k
	HasWatermark   bool   `json:"hasWatermark"`
}

// IntegrationStatus represents linked account status
type IntegrationStatus struct {
	Steam       *SteamProfile  `json:"steam,omitempty"`
	Faceit      *FaceitProfile `json:"faceit,omitempty"`
	HasSteam    bool           `json:"hasSteam"`
	HasFaceit   bool           `json:"hasFaceit"`
	LastSync    int64          `json:"lastSync"`
}
