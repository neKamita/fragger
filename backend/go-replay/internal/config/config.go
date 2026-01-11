package config

import "os"

type Config struct {
	ServerPort string
	RedisAddr  string
	ValkeyAddr string
}

func Load() *Config {
	return &Config{
		ServerPort: getEnv("SERVER_PORT", "8082"),
		RedisAddr:  getEnv("REDIS_ADDR", "localhost:6379"),
		ValkeyAddr: getEnv("VALKEY_ADDR", "localhost:6379"),
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
