package config

import "os"

type Config struct {
	ServerPort  string
	PostgresURL string
}

func Load() *Config {
	return &Config{
		ServerPort:  getEnv("SERVER_PORT", "8083"),
		PostgresURL: getEnv("POSTGRES_URL", "postgres://fragger:password@localhost:5432/fragger_core?sslmode=disable"),
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
