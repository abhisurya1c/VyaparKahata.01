package main

import (
	"flag"
	"fmt"
	"log"
	"os"

	"github.com/abhisurya1c/vyaparkahata/internal/config"
	"github.com/abhisurya1c/vyaparkahata/internal/handlers"
	"github.com/abhisurya1c/vyaparkahata/internal/middleware"
	"github.com/abhisurya1c/vyaparkahata/internal/models"
	"github.com/abhisurya1c/vyaparkahata/pkg/db"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func main() {
	seed := flag.Bool("seed", false, "seed the database with sample data")
	flag.Parse()

	config.LoadConfig()
	database := db.InitDB()

	if *seed {
		runSeed(database)
		return
	}

	r := gin.Default()

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	r.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "pong"})
	})

	// Public Routes
	api := r.Group("/api")
	{
		api.POST("/register", handlers.Register)
		api.POST("/login", handlers.Login)

		// Protected Routes
		protected := api.Group("/")
		protected.Use(middleware.AuthMiddleware())
		{
			// Dashboard
			protected.GET("/dashboard", handlers.GetDashboardStats)

			// Products
			protected.GET("/products", handlers.GetProducts)
			protected.GET("/products/:id", handlers.GetProduct)
			protected.POST("/products", middleware.RequireAdmin(), handlers.CreateProduct)
			protected.PUT("/products/:id", middleware.RequireAdmin(), handlers.UpdateProduct)
			protected.PATCH("/products/:id/stock", handlers.UpdateStock)
			protected.DELETE("/products/:id", middleware.RequireAdmin(), handlers.DeleteProduct)

			// Sales
			protected.POST("/sales", handlers.CreateSale)
			protected.GET("/sales", handlers.GetSales)

			// Reports
			protected.GET("/reports/sales", handlers.GetSalesReport)
			protected.GET("/reports/export", handlers.ExportCSV)

			// History
			protected.GET("/history", handlers.GetHistory)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	r.Run(":" + port)
}

func runSeed(database *gorm.DB) {
	fmt.Println("FRESH_WIPE_IN_PROGRESS_VER_2")
	
	// Delete data in correct order to avoid FK issues
	database.Unscoped().Exec("DELETE FROM transactions")
	database.Unscoped().Exec("DELETE FROM sales")
	database.Unscoped().Exec("DELETE FROM products")
	database.Unscoped().Exec("DELETE FROM users WHERE role = 'Staff'")

	// 1. Create Admin (The only login remaining)
	hashedAdmin, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	admin := models.User{
		Username: "admin",
		Password: string(hashedAdmin),
		Role:     models.RoleAdmin,
	}
	database.Where("username = ?", "admin").FirstOrCreate(&admin)

	fmt.Println("Fresh start: Database cleared. Admin user maintained.")
	log.Println("Admin login: admin / admin123")
}
