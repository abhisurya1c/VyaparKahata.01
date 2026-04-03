package handlers

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/abhisurya1c/vyaparkahata/internal/models"
	"github.com/abhisurya1c/vyaparkahata/pkg/db"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

func GetProducts(c *gin.Context) {
	var products []models.Product
	query := db.DB.Model(&models.Product{})

	// Search
	search := c.Query("search")
	if search != "" {
		query = query.Where("name ILIKE ? OR sku ILIKE ?", "%"+search+"%", "%"+search+"%")
	}

	// Filter Category
	category := c.Query("category")
	if category != "" {
		query = query.Where("category = ?", category)
	}

	// Filter Stock Status
	filterStock := c.Query("stock_status")
	if filterStock == "low" {
		query = query.Where("stock_quantity <= minimum_stock_level")
	} else if filterStock == "out" {
		query = query.Where("stock_quantity = 0")
	}

	// Pagination
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "100"))
	offset := (page - 1) * pageSize

	var total int64
	query.Count(&total)
	query.Order("name asc").Offset(offset).Limit(pageSize).Find(&products)

	c.JSON(http.StatusOK, gin.H{
		"items": products,
		"total": total,
		"page":  page,
		"page_size": pageSize,
	})
}

func GetProduct(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid product ID"})
		return
	}

	var product models.Product
	if err := db.DB.First(&product, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
		return
	}

	c.JSON(http.StatusOK, product)
}

func CreateProduct(c *gin.Context) {
	var product models.Product
	if err := c.ShouldBindJSON(&product); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := db.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&product).Error; err != nil {
			return err
		}

		// Log transaction
		log := models.Transaction{
			Type:        models.TxProductAdded,
			ProductID:   product.ID,
			ProductName: product.Name,
			Quantity:    product.StockQuantity,
			Change:      product.StockQuantity,
			Description: fmt.Sprintf("Added initial stock: %d", product.StockQuantity),
		}
		return tx.Create(&log).Error
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create product"})
		return
	}

	c.JSON(http.StatusCreated, product)
}

func UpdateProduct(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var product models.Product
	if err := db.DB.First(&product, "id = ?", id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Not found"})
		return
	}

	if err := c.ShouldBindJSON(&product); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db.DB.Save(&product)
	c.JSON(http.StatusOK, product)
}

func DeleteProduct(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	err = db.DB.Transaction(func(tx *gorm.DB) error {
		var product models.Product
		if err := tx.First(&product, "id = ?", id).Error; err != nil {
			return err
		}

		if err := tx.Delete(&models.Product{}, "id = ?", id).Error; err != nil {
			return err
		}

		// Log transaction
		log := models.Transaction{
			Type:        models.TxProductDeleted,
			ProductID:   id,
			ProductName: product.Name,
			Description: "Product and stock records deleted",
		}
		return tx.Create(&log).Error
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete product"})
		return
	}

	c.Status(http.StatusNoContent)
}

func UpdateStock(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var req struct {
		Quantity int    `json:"quantity" binding:"required"`
		Type     string `json:"type" binding:"required"` // "add" or "set"
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err = db.DB.Transaction(func(tx *gorm.DB) error {
		var product models.Product
		if err := tx.First(&product, "id = ?", id).Error; err != nil {
			return err
		}

		oldStock := product.StockQuantity
		if req.Type == "add" {
			product.StockQuantity += req.Quantity
		} else {
			product.StockQuantity = req.Quantity
		}

		if err := tx.Save(&product).Error; err != nil {
			return err
		}

		// Log transaction
		log := models.Transaction{
			Type:        models.TxStockUpdated,
			ProductID:   id,
			ProductName: product.Name,
			Quantity:    product.StockQuantity,
			Change:      product.StockQuantity - oldStock,
			Description: fmt.Sprintf("Stock updated from %d to %d", oldStock, product.StockQuantity),
		}
		return tx.Create(&log).Error
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update stock"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Stock updated successfully"})
}
