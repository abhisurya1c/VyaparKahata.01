# VyaparKhata | Professional Inventory Management System

A production-ready, mobile-first inventory system built for reliability and speed.

## 🚀 Key Features

* **Real-time Stocks**: Instant updates on inventory levels and value.
* **Smart Dashboard**: Visual summaries of sales and products.
* **POS Interface**: Simplified sales recording with automatic stock deduction.
* **Audit Trail**: Every action logged with timestamped transactions.
* **Deep Analytics**: Bar & Pie charts for product performance using Recharts.
* **CSV Exports**: Single-click CSV export for reports.

## 🛠️ Tech Stack

* **Backend**: Go (Gin, GORM, JWT)
* **Frontend**: React (Vite, Tailwind CSS, TanStack Query)
* **Database**: PostgreSQL
* **Architecture**: Clean Transaction-based Inventory Updates

## 📦 Getting Started

### Prerequisites

* Docker & Docker Compose
* Go 1.21+ (for local development)
* Node.js 20+ (for local development)

### One-Click Setup (Docker)

1. Clone the repository.
2. Run:
   ```bash
   docker-compose up --build
   ```
3. Visit `http://localhost`.

### Local Development Setup

**Backend:**
1. Navigate to `backend/`.
2. Install dependencies: `go mod tidy`.
3. Create a PostgreSQL DB named `vyaparkahata`.
4. Run: `go run main.go`.
5. Seed data: `go run cmd/seed/main.go`.

**Frontend:**
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`.
3. Run: `npm run dev`.

## 🔐 Credentials (Default)

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Staff | staff | staff123 |

## 📊 API Documentation

* `POST /api/login` - Authenticate
* `GET /api/dashboard` - Get stats
* `GET /api/products` - List products (Search/Filter support)
* `POST /api/products` - Add product (Admin)
* `POST /api/sales` - Record sales (with transactional safety)
* `GET /api/reports/sales` - Get analytics data
* `GET /api/reports/export` - Export CSV
* `GET /api/history` - Timeline of all actions

## 🛡️ Security & Performance

* JWT-based secure authentication.
* Atomic transactions for all stock-altering operations.
* Optimized React Query caching for analytics.
* Responsive, mobile-first UI with Tailwind CSS.
