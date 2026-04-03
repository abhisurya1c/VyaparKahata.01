package main

import (
	"fmt"
	"log"

	"github.com/abhisurya1c/vyaparkahata/internal/config"
	"github.com/abhisurya1c/vyaparkahata/internal/models"
	"github.com/abhisurya1c/vyaparkahata/pkg/db"
	"golang.org/x/crypto/bcrypt"
)

func main() {
	config.LoadConfig()
	database := db.InitDB()
	
	// 1. Create Admin
	hashedAdmin, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	admin := models.User{
		Username: "admin",
		Password: string(hashedAdmin),
		Role:     models.RoleAdmin,
	}
	database.Where("username = ?", "admin").FirstOrCreate(&admin)

	fmt.Println("Seed fresh: Admin user ready.")
	log.Println("Admin login: admin / admin123")
}
