# 🛍️ ShopEase - E-Commerce Web Application

A full-stack e-commerce web application built with **Node.js**, **Express**, **PostgreSQL** (raw SQL), and vanilla **HTML/CSS/JavaScript**. Features user authentication, role-based access (admin/user), product management, shopping cart, and order processing.

## ✨ Features

### User Authentication
- User registration and login with JWT tokens
- Password hashing with bcrypt
- Role-based access: **Admin** and **User**
- Protected API routes

### Product Management
- **Admin**: Add, edit, delete products with image URLs, stock tracking
- **User**: Browse products, search by name/description, filter by category
- Stock availability indicators (low stock / out of stock warnings)

### Shopping Cart
- Add products to cart with quantity controls
- Update quantities or remove items
- Real-time cart total calculation
- Cart badge count in navbar

### Checkout & Orders
- Place orders with automatic stock deduction
- Order summary with itemized list
- Order status tracking (pending → processing → shipped → delivered)
- Complete order history

### Responsive UI
- Modern, clean design with purple gradient accent
- Fully responsive for mobile, tablet, and desktop
- Product card grid layout
- Admin dashboard with stats and product management
- Search and filter functionality

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (SPA) |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL via `pg` (raw SQL, no ORM) |
| **Auth** | JWT (jsonwebtoken) + bcrypt |
| **Architecture** | REST API |

## 📁 Project Structure

```
project/
├── public/                        # Static frontend files
│   ├── index.html                 # Home page / SPA shell
│   ├── login.html                 # Login page
│   ├── register.html              # Registration page
│   ├── style.css                  # Complete stylesheet
│   └── app.js                     # Frontend application logic
│
├── routes/                        # Express API routes
│   ├── auth.js                    # POST /api/register, POST /api/login
│   ├── products.js                # CRUD for products
│   ├── cart.js                    # Cart management
│   └── orders.js                  # Order placement & history
│
├── middleware/                     # Express middleware
│   ├── authMiddleware.js          # JWT verification
│   └── roleMiddleware.js          # Role-based access control
│
├── db.js                          # PostgreSQL connection pool
├── server.js                      # Express entry point
├── schema.sql                     # Database schema (auto-applied)
├── seed.sql                       # Sample product data
├── package.json
├── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** (comes with Node.js)

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd ecommerce-app
npm install
```

### 2. Set Up PostgreSQL

```bash
# Connect to PostgreSQL and create the database
psql -U postgres
CREATE DATABASE ecommerce;
\q
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/ecommerce
JWT_SECRET=generate-a-random-secret-key-here
PORT=3000
```

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Start the Server

```bash
npm start
```

The server will:
- Automatically create database tables (from `schema.sql`)
- Insert sample products (from `seed.sql`)
- Create a default admin account
- Start on `http://localhost:3000`

### 5. Open the App

Visit **http://localhost:3000** in your browser.

## 🔑 Default Admin Account

| Credential | Value |
|------------|-------|
| **Email** | `admin@example.com` |
| **Password** | `admin123` |

Login with this account to access the **Admin Dashboard**.

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/register` | Register new user | No |
| POST | `/api/login` | User login | No |

### Products

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products` | List products (supports `?search=` & `?category=`) | Yes |
| GET | `/api/products/categories` | Get unique product categories | Yes |
| POST | `/api/products` | Create product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |

### Cart

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/cart` | Get user's cart | Yes |
| POST | `/api/cart` | Add item to cart | Yes |
| PUT | `/api/cart/:id` | Update cart item quantity | Yes |
| DELETE | `/api/cart/:id` | Remove cart item | Yes |

### Orders

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/orders` | Place order (from cart) | Yes |
| GET | `/api/orders` | Get user's order history | Yes |
| GET | `/api/orders/admin` | Get all orders | Admin |
| PUT | `/api/orders/:id/status` | Update order status | Admin |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

## 🗄️ Database Schema

**users** — User accounts with roles
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary Key |
| username | VARCHAR(50) | Unique |
| email | VARCHAR(100) | Unique |
| password_hash | VARCHAR(255) | bcrypt hash |
| role | VARCHAR(20) | 'user' or 'admin' |
| created_at | TIMESTAMP | Auto |

**products** — Product catalog
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary Key |
| name | VARCHAR(200) | Product name |
| description | TEXT | Product description |
| price | DECIMAL(10,2) | Price in USD |
| image_url | VARCHAR(500) | Product image URL |
| category | VARCHAR(100) | Product category |
| stock | INTEGER | Available quantity |
| created_at | TIMESTAMP | Auto |

**cart** — Shopping cart items
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary Key |
| user_id | INTEGER | FK → users.id |
| product_id | INTEGER | FK → products.id |
| quantity | INTEGER | Quantity ordered |
| | | UNIQUE(user_id, product_id) |

**orders** — Customer orders
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary Key |
| user_id | INTEGER | FK → users.id |
| total_amount | DECIMAL(10,2) | Order total |
| status | VARCHAR(50) | pending/processing/shipped/delivered/cancelled |
| created_at | TIMESTAMP | Auto |

**order_items** — Individual items in an order
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary Key |
| order_id | INTEGER | FK → orders.id |
| product_id | INTEGER | FK → products.id |
| quantity | INTEGER | Quantity ordered |
| price | DECIMAL(10,2) | Price at time of order |

## 🌐 Deployment

### Deploy to Render

1. Push code to GitHub
2. Go to [Render.com](https://render.com) → New Web Service
3. Connect repository
4. Set environment variables:
   - `DATABASE_URL` — from Render PostgreSQL
   - `JWT_SECRET` — secure random string
5. Deploy!

### Deploy to Railway

1. Push code to GitHub
2. Go to [Railway.app](https://railway.app) → New Project
3. Add PostgreSQL plugin
4. Connect GitHub repo
5. Set `JWT_SECRET` in variables
6. Deploy!

## 🧪 API Testing Examples

```bash
# Register
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"jane","email":"jane@example.com","password":"secret123"}'

# Login
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'

# Get products (use token from login)
curl http://localhost:3000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN"

# Add to cart
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"product_id":1,"quantity":2}'

# Place order
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📝 Notes

- The database schema is **auto-applied** on server startup — no manual migration needed
- **10 sample products** are seeded automatically with real images from Unsplash
- An **admin account** is created automatically (`admin@example.com` / `admin123`)
- All passwords are hashed with **bcrypt** (10 rounds)
- JWT tokens expire after **7 days**
- Orders use **database transactions** for data integrity
- Stock is **automatically deducted** when an order is placed
- The app uses **raw SQL** — no ORM dependencies

## 🤝 Learning Outcomes

This project demonstrates:
- Full-stack web development with Node.js and vanilla JS
- REST API design and implementation
- Database design and raw SQL queries
- JWT authentication with role-based authorization
- Shopping cart and order processing logic
- Responsive frontend design without frameworks
- PostgreSQL transactions for data consistency
- Clean project structure and separation of concerns
