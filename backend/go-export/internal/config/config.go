package config

import "os"

type Config struct {
	ServerPort    string
	MinioEndpoint string
	MinioAccess   string
	MinioSecret   string
	MinioBucket   string
	FFmpegPath    string
	TempDir       string
}

func Load() *Config {
	return &Config{
		ServerPort:    getEnv("SERVER_PORT", "8084"),
		MinioEndpoint: getEnv("MINIO_ENDPOINT", "localhost:9001"),
		MinioAccess:   getEnv("MINIO_ACCESS", "fragger"),
		MinioSecret:   getEnv("MINIO_SECRET", "password"),
		MinioBucket:   getEnv("MINIO_BUCKET", "exports"),
		FFmpegPath:    getEnv("FFMPEG_PATH", "ffmpeg"),
		TempDir:       getEnv("TEMP_DIR", "/tmp/exports"),
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
