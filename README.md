# PennyPilot — V1: Core Expense Tracker

[![Backend CI](https://github.com/your-org/PennyPilot/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/your-org/PennyPilot/actions/workflows/backend-ci.yml)
[![Frontend CI](https://github.com/your-org/PennyPilot/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/your-org/PennyPilot/actions/workflows/frontend-ci.yml)

PennyPilot is a personal financial management and expense tracking dashboard built with **Spring Boot 3 (Java 21)**, **PostgreSQL 16**, and **React 18 + Vite + Tailwind CSS**.

---

## 🚀 Quick Start with Docker Compose

To start the entire stack (PostgreSQL, Backend API, and Frontend SPA):

```bash
# 1. Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Start all services
docker compose up --build
```

- **Frontend Application:** [http://localhost](http://localhost) (or [http://localhost:5173](http://localhost:5173) in dev)
- **Backend REST API:** [http://localhost:8080/api/v1](http://localhost:8080/api/v1)
- **Health Check:** [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

---

## 📁 Project Structure (Per SRS V1)

```
PennyPilot/
├── backend/                         # Spring Boot 3 + Java 21 REST API
│   ├── src/main/java/com/pennypilot/
│   │   ├── config/                  # CORS, OpenAPI, Jackson
│   │   ├── controller/              # REST Controllers (CategoryController, ExpenseController)
│   │   ├── dto/
│   │   │   ├── request/             # Incoming validated Request DTOs
│   │   │   └── response/            # Standard ApiResponse, ErrorResponse, DTOs
│   │   ├── entity/                  # JPA Entities (Category, Expense)
│   │   ├── exception/               # Custom Exceptions & GlobalExceptionHandler
│   │   ├── mapper/                  # MapStruct Mappers
│   │   ├── repository/              # Spring Data JPA Repositories
│   │   └── service/                 # Service Interfaces & Implementations (service/impl)
│   ├── src/main/resources/
│   │   ├── application.yml          # Base Spring Config
│   │   ├── application-dev.yml      # Local dev profile
│   │   ├── application-prod.yml     # Production profile
│   │   └── db/migration/            # Flyway database migrations
│   ├── Dockerfile
│   ├── .env.example
│   └── pom.xml
├── frontend/                        # React 18 + Vite + Tailwind CSS SPA
│   ├── src/
│   │   ├── api/                     # Axios client & interceptors
│   │   ├── components/              # Design System components (ui/, layout/, expenses/, categories/)
│   │   ├── context/                 # ThemeContext (Dark/Light) & ToastContext
│   │   ├── hooks/                   # useExpenses, useCategories
│   │   ├── pages/                   # Dashboard, Expenses, Categories, Reports
│   │   ├── services/                # Expense and Category API services
│   │   ├── styles/                  # design-tokens.css & index.css
│   │   └── types/                   # TypeScript interfaces
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   └── package.json
├── docs/                            # Specifications, Architecture, Design System
├── postman/                         # PennyPilot_V1.postman_collection.json
├── .github/workflows/               # backend-ci.yml & frontend-ci.yml
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🛠️ API Specification

### Expenses
- `GET /api/v1/expenses` – List expenses with optional `categoryId`, `fromDate`, `toDate` filters
- `GET /api/v1/expenses/summary` – Aggregate total spent and transaction count
- `GET /api/v1/expenses/{id}` – Get expense by ID
- `POST /api/v1/expenses` – Log new expense
- `PUT /api/v1/expenses/{id}` – Update expense
- `DELETE /api/v1/expenses/{id}` – Remove expense

### Categories
- `GET /api/v1/categories` – List categories (supports `?activeOnly=true`)
- `GET /api/v1/categories/{id}` – Get category by ID
- `POST /api/v1/categories` – Create custom category
- `PUT /api/v1/categories/{id}` – Update category
- `DELETE /api/v1/categories/{id}?force=false` – Soft-delete/deactivate or hard delete
