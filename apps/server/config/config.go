// Package config provides environment configuration for the server.
package config

import (
	"fmt"
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

// Config holds all configuration values for the server.
type Config struct {
	// Server configuration
	Port int

	// Database configuration
	DatabaseURL string

	// JWT configuration
	JWTSecret string

	// OAuth client IDs
	GoogleClientIDiOS     string
	GoogleClientIDAndroid string
	AppleClientID         string
}

// Load reads configuration from environment variables.
// Returns an error if required variables are missing.
func Load() (*Config, error) {
	// Load .env file if it exists (ignore error if not found)
	_ = godotenv.Load()

	cfg := &Config{}

	// Server port (defaults to 8080)
	portStr := os.Getenv("PORT")
	if portStr == "" {
		cfg.Port = 8080
	} else {
		port, err := strconv.Atoi(portStr)
		if err != nil {
			return nil, fmt.Errorf("invalid PORT value: %w", err)
		}
		cfg.Port = port
	}

	// Database URL (required)
	cfg.DatabaseURL = os.Getenv("DATABASE_URL")
	if cfg.DatabaseURL == "" {
		return nil, fmt.Errorf("DATABASE_URL is required")
	}

	// JWT secret (required)
	cfg.JWTSecret = os.Getenv("JWT_SECRET")
	if cfg.JWTSecret == "" {
		return nil, fmt.Errorf("JWT_SECRET is required")
	}

	// Google OAuth client IDs (at least one required for Google sign-in)
	cfg.GoogleClientIDiOS = os.Getenv("GOOGLE_CLIENT_ID_IOS")
	cfg.GoogleClientIDAndroid = os.Getenv("GOOGLE_CLIENT_ID_ANDROID")
	if cfg.GoogleClientIDiOS == "" && cfg.GoogleClientIDAndroid == "" {
		return nil, fmt.Errorf("at least one of GOOGLE_CLIENT_ID_IOS or GOOGLE_CLIENT_ID_ANDROID is required")
	}

	// Apple OAuth client ID (required for Apple sign-in)
	cfg.AppleClientID = os.Getenv("APPLE_CLIENT_ID")
	if cfg.AppleClientID == "" {
		return nil, fmt.Errorf("APPLE_CLIENT_ID is required")
	}

	return cfg, nil
}

// Address returns the server address in host:port format.
func (c *Config) Address() string {
	return fmt.Sprintf(":%d", c.Port)
}

// GoogleClientIDs returns all configured Google client IDs for token validation.
func (c *Config) GoogleClientIDs() []string {
	var ids []string
	if c.GoogleClientIDiOS != "" {
		ids = append(ids, c.GoogleClientIDiOS)
	}
	if c.GoogleClientIDAndroid != "" {
		ids = append(ids, c.GoogleClientIDAndroid)
	}
	return ids
}
