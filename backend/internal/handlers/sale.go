package handlers

import (
	"fmt"
	"net/http"

	"github.com/abhisurya1c/vyaparkahata/internal/models"
	"github.com/abhisurya1c/vyaparkahata/pkg/db"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type SaleRequest struct {
	ProductID uuid.UUID `json:"product_id" binding:"required"`
	Quantity  int       `json:"quantity" binding:"required,gt=0"`
}

func CreateSale(c *gin.Context) {
	var req SaleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := db.DB.Transaction(func(tx *gorm.DB) error {
		var product models.Product
		if err := tx.First(&product, "id = ?", req.ProductID).Error; err != nil {
			return err
		}

		if product.StockQuantity < req.Quantity {
			return fmt.Errorf("insufficient stock: available %d, requested %d", product.StockQuantity, req.Quantity)
		}

		totalPrice := float64(req.Quantity) * product.SellingPrice
		sale := models.Sale{
			ProductID:  req.ProductID,
			Quantity:   req.Quantity,
			TotalPrice: totalPrice,
		}

		if err := tx.Create(&sale).Error; err != nil {
			return err
		}

		// Update product stock
		product.StockQuantity -= req.Quantity
		if err := tx.Save(&product).Error; err != nil {
			return err
		}

		// Log transaction
		log := models.Transaction{
			Type:        models.TxSaleCompleted,
			ProductID:   req.ProductID,
			ProductName: product.Name,
			Quantity:    req.Quantity,
			Change:      -req.Quantity,
			Description: fmt.Sprintf("Sold %d units at %.2f each. Total: %.2f", req.Quantity, product.SellingPrice, totalPrice),
		}
		if err := tx.Save(&log).Error; err != nil {
			return err
		}

		return nil
	})

	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Sale completed successfully"})
}

func GetSales(c *gin.Context) {
	var sales []models.Sale
	db.DB.Preload("Product").Order("timestamp desc").Find(&sales)
	c.JSON(http.StatusOK, sales)
}
