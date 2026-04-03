package handlers

import (
	"encoding/csv"
	"fmt"
	"net/http"
	"time"

	"github.com/abhisurya1c/vyaparkahata/internal/models"
	"github.com/abhisurya1c/vyaparkahata/pkg/db"
	"github.com/gin-gonic/gin"
)

type QuickStockItem struct {
	Name          string `json:"name"`
	SKU           string `json:"sku"`
	StockQuantity int    `json:"stock_quantity"`
	TotalSold     int    `json:"total_sold"`
}

type DashboardStats struct {
	TotalProducts    int64            `json:"total_products"`
	TotalStock       int64            `json:"total_stock"`
	TodaySalesAmount float64          `json:"today_sales_amount"`
	TodaySalesCount  int64            `json:"today_sales_count"`
	LowStockItems    int64            `json:"low_stock_items"`
	QuickStocks      []QuickStockItem `json:"quick_stocks"`
}

func GetDashboardStats(c *gin.Context) {
	var stats DashboardStats

	db.DB.Model(&models.Product{}).Count(&stats.TotalProducts)
	db.DB.Model(&models.Product{}).Select("COALESCE(SUM(stock_quantity), 0)").Scan(&stats.TotalStock)
	db.DB.Model(&models.Product{}).Where("stock_quantity <= minimum_stock_level").Count(&stats.LowStockItems)

	today := time.Now().Truncate(24 * time.Hour)
	db.DB.Model(&models.Sale{}).Where("timestamp >= ?", today).Count(&stats.TodaySalesCount)
	db.DB.Model(&models.Sale{}).Where("timestamp >= ?", today).Select("COALESCE(SUM(total_price), 0)").Scan(&stats.TodaySalesAmount)

	// Quick Stocks: Top 5 products by name/stock, with total sold
	db.DB.Raw(`
		SELECT p.name, p.sku, p.stock_quantity, COALESCE(SUM(s.quantity), 0) as total_sold 
		FROM products p 
		LEFT JOIN sales s ON p.id = s.product_id 
		WHERE p.deleted_at IS NULL 
		GROUP BY p.id, p.name, p.sku, p.stock_quantity
		ORDER BY p.name ASC
		LIMIT 10
	`).Scan(&stats.QuickStocks)

	c.JSON(http.StatusOK, stats)
}

func GetSalesReport(c *gin.Context) {
	startStr := c.Query("start")
	endStr := c.Query("end")

	var query = db.DB.Model(&models.Sale{}).Preload("Product")

	if startStr != "" {
		start, _ := time.Parse("2006-01-02", startStr)
		query = query.Where("timestamp >= ?", start)
	}
	if endStr != "" {
		end, _ := time.Parse("2006-01-02", endStr)
		query = query.Where("timestamp <= ?", end.Add(24*time.Hour))
	}

	var sales []models.Sale
	query.Find(&sales)

	// Summary stats
	var totalAmount float64
	var totalItems int
	productSold := make(map[string]int)
	productRevenue := make(map[string]float64)

	for _, s := range sales {
		totalAmount += s.TotalPrice
		totalItems += s.Quantity
		productSold[s.Product.Name] += s.Quantity
		productRevenue[s.Product.Name] += s.TotalPrice
	}

	c.JSON(http.StatusOK, gin.H{
		"sales":           sales,
		"total_amount":    totalAmount,
		"total_items":     totalItems,
		"product_sold":    productSold,
		"product_revenue": productRevenue,
	})
}

func GetHistory(c *gin.Context) {
	var history []models.Transaction
	db.DB.Order("timestamp desc").Find(&history)
	c.JSON(http.StatusOK, history)
}

func ExportCSV(c *gin.Context) {
	var products []models.Product
	db.DB.Find(&products)

	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", "attachment;filename=inventory_report.csv")

	writer := csv.NewWriter(c.Writer)
	writer.Write([]string{"Name", "SKU", "Category", "Cost Price", "Selling Price", "Stock Quantity", "Minimum Stock"})

	for _, p := range products {
		writer.Write([]string{
			p.Name,
			p.SKU,
			p.Category,
			fmt.Sprintf("%.2f", p.CostPrice),
			fmt.Sprintf("%.2f", p.SellingPrice),
			fmt.Sprintf("%d", p.StockQuantity),
			fmt.Sprintf("%d", p.MinimumStockLevel),
		})
	}
	writer.Flush()
}
