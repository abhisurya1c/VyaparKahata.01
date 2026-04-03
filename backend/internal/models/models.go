package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type UserRole string

const (
	RoleAdmin UserRole = "Admin"
	RoleStaff UserRole = "Staff"
)

type User struct {
	ID        uuid.UUID      `gorm:"type:uuid;primaryKey" json:"id"`
	Username  string         `gorm:"unique;not null" json:"username"`
	Password  string         `gorm:"not null" json:"-"`
	Role      UserRole       `gorm:"type:string;default:'Staff'" json:"role"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (u *User) BeforeCreate(tx *gorm.DB) (err error) {
	u.ID = uuid.New()
	return
}

type Product struct {
	ID                uuid.UUID      `gorm:"type:uuid;primaryKey" json:"id"`
	Name              string         `gorm:"not null" json:"name"`
	SKU               string         `gorm:"unique;not null" json:"sku"`
	Category          string         `json:"category"`
	CostPrice         float64        `gorm:"not null" json:"cost_price"`
	SellingPrice      float64        `gorm:"not null" json:"selling_price"`
	Weight            float64        `json:"weight"`
	WeightUnit        string         `json:"weight_unit"` // e.g. "kg", "lbs"
	StockQuantity     int            `gorm:"not null;default:0" json:"stock_quantity"`
	MinimumStockLevel int            `gorm:"not null;default:5" json:"minimum_stock_level"`
	CreatedAt         time.Time      `json:"created_at"`
	UpdatedAt         time.Time      `json:"updated_at"`
	DeletedAt         gorm.DeletedAt `gorm:"index" json:"-"`
}

func (p *Product) BeforeCreate(tx *gorm.DB) (err error) {
	p.ID = uuid.New()
	return
}

type Sale struct {
	ID         uuid.UUID      `gorm:"type:uuid;primaryKey" json:"id"`
	ProductID  uuid.UUID      `gorm:"type:uuid;not null" json:"product_id"`
	Product    Product        `gorm:"foreignKey:ProductID" json:"product,omitempty"`
	Quantity   int            `gorm:"not null" json:"quantity"`
	TotalPrice float64        `gorm:"not null" json:"total_price"`
	Timestamp  time.Time      `gorm:"autoCreateTime" json:"timestamp"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}

func (s *Sale) BeforeCreate(tx *gorm.DB) (err error) {
	s.ID = uuid.New()
	return
}

type TransactionType string

const (
	TxProductAdded   TransactionType = "PRODUCT_ADDED"
	TxStockUpdated   TransactionType = "STOCK_UPDATED"
	TxSaleCompleted  TransactionType = "SALE_COMPLETED"
	TxProductDeleted TransactionType = "PRODUCT_DELETED"
)

type Transaction struct {
	ID          uuid.UUID       `gorm:"type:uuid;primaryKey" json:"id"`
	Type        TransactionType `json:"type"`
	ProductID   uuid.UUID       `gorm:"type:uuid" json:"product_id"`
	ProductName string          `json:"product_name"`
	Quantity    int             `json:"quantity"`
	Change      int             `json:"change"` // positive for add, negative for sell
	Description string          `json:"description"`
	Timestamp   time.Time       `gorm:"autoCreateTime" json:"timestamp"`
}

func (t *Transaction) BeforeCreate(tx *gorm.DB) (err error) {
	t.ID = uuid.New()
	return
}
