package config

import (
	"os"
)

// Config holds application configuration
type Config struct {
	ServerPort     string
	ClickHouseAddr string
	PostgresURL    string
	RabbitMQURL    string
	RedisAddr      string
}

// Load returns configuration from environment variables with defaults
func Load() *Config {
	return &Config{
		ServerPort:     getEnv("SERVER_PORT", "8081"),
		ClickHouseAddr: getEnv("CLICKHOUSE_ADDR", "localhost:9000"),
		PostgresURL:    getEnv("POSTGRES_URL", "postgres://fragger:password@localhost:5432/fragger_core?sslmode=disable"),
		RabbitMQURL:    getEnv("RABBITMQ_URL", "amqp://fragger:password@localhost:5672/"),
		RedisAddr:      getEnv("REDIS_ADDR", "localhost:6379"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
