package main

import (
	"fmt"
	"log"

	"github.com/abhisurya1c/vyaparkahata/internal/config"
	"github.com/abhisurya1c/vyaparkahata/internal/models"
	"github.com/abhisurya1c/vyaparkahata/pkg/db"
	"github.com/google/uuid"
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

	// 2. Create Staff
	hashedStaff, _ := bcrypt.GenerateFromPassword([]byte("staff123"), bcrypt.DefaultCost)
	staff := models.User{
		Username: "staff",
		Password: string(hashedStaff),
		Role:     models.RoleStaff,
	}
	database.Where("username = ?", "staff").FirstOrCreate(&staff)

	// 3. Create Sample Products
	products := []models.Product{
		{
			ID:                uuid.New(),
			Name:              "Laptop Pro 14",
			SKU:               "LAP-001",
			Category:          "Electronics",
			CostPrice:         80000,
			SellingPrice:      120000,
			StockQuantity:     10,
			MinimumStockLevel: 2,
		},
		{
			ID:                uuid.New(),
			Name:              "Wireless Mouse",
			SKU:               "ACC-001",
			Category:          "Accessories",
			CostPrice:         500,
			SellingPrice:      1200,
			StockQuantity:     50,
			MinimumStockLevel: 5,
		},
		{
			ID:                uuid.New(),
			Name:              "Mechanical Keyboard",
			SKU:               "ACC-002",
			Category:          "Accessories",
			CostPrice:         3000,
			SellingPrice:      5500,
			StockQuantity:     2,
			MinimumStockLevel: 5,
		},
	}

	for _, p := range products {
		database.Where("sku = ?", p.SKU).FirstOrCreate(&p)
	}

	fmt.Println("Seed data created successfully")
	log.Println("Admin login: admin / admin123")
	log.Println("Staff login: staff / staff123")
}
