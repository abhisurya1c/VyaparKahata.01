package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

var (
	JwtSecret []byte
)

func LoadConfig() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "your-very-secure-secret-key-12345"
	}
	JwtSecret = []byte(secret)
}
