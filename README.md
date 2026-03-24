# 🍱 HomeFeast – Full-Stack Homemade Tiffin & Food Service Platform

A complete production-ready full-stack web application built with React + Node.js + MongoDB.

---

## 📁 Project Structure

```
homefeast-fullstack/
├── backend/
│   ├── server.js                  # Express entry point
│   ├── config/db.js               # MongoDB connection
│   ├── config/cloudinary.js       # Image upload config
│   ├── middleware/auth.js          # JWT middleware
│   ├── models/
│   │   ├── User.js                # User schema (customer/cook/admin)
│   │   ├── CookProfile.js         # Cook profile schema
│   │   ├── MenuItem.js            # Menu item schema
│   │   └── index.js               # Order, Subscription, Review, Complaint
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Profile
│   │   ├── cookController.js      # Cook CRUD + Dashboard
│   │   ├── menuController.js      # Menu CRUD
│   │   ├── orderController.js     # Order lifecycle
│   │   ├── extraControllers.js    # Subscription, Review, Admin
│   │   └── aiController.js        # AI endpoints (secure)
│   ├── routes/                    # All API routes
│   ├── utils/seed.js              # Database seeder
│   ├── .env.example               # Environment template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.jsx                # React Router setup
    │   ├── index.css              # Tailwind + global styles
    │   ├── main.jsx               # Entry point
    │   ├── context/
    │   │   ├── AuthContext.jsx    # Auth state + JWT
    │   │   └── CartContext.jsx    # Cart state
    │   ├── services/api.js        # All Axios API calls
    │   ├── components/
    │   │   ├── common/            # CookCard, MenuCard, CartDrawer, etc.
    │   │   └── layout/            # PublicLayout, CustomerLayout, CookLayout, AdminLayout
    │   └── pages/
    │       ├── public/            # Home, BrowseCooks, CookDetail, Login, Register
    │       ├── customer/          # Dashboard, Orders, Subscriptions, AI, Profile
    │       ├── cook/              # Dashboard, ManageMenu, Orders, Subscribers, AI, Profile
    │       └── admin/             # Dashboard, Users, Cooks, Orders, Complaints
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)

### 1. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
# Open .env and set your MONGO_URI (and optional OPENAI_API_KEY)
npm run seed        # Seeds 6 cooks, 8 customers, menu items, reviews
npm run dev         # Starts API at http://localhost:5000
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev         # Starts app at http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🔐 Demo Login Credentials

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Customer | rahul@test.com         | password123 |
| Cook     | priya@homefeast.in     | password123 |
| Admin    | admin@homefeast.in     | password123 |

---

## 🌐 API Reference

### Auth
```
POST /api/auth/register      Register new user
POST /api/auth/login         Login & get JWT token
GET  /api/auth/me            Get current user (auth required)
PUT  /api/auth/profile       Update user profile
PUT  /api/auth/change-password Change password
```

### Cooks
```
GET  /api/cooks              Browse cooks (?city=&cuisine=&isVeg=&search=)
GET  /api/cooks/:id          Cook detail + menu + reviews
POST /api/cooks/register     Register cook profile (role:cook)
GET  /api/cooks/dashboard    Dashboard stats (role:cook)
PUT  /api/cooks/profile      Update kitchen profile
PUT  /api/cooks/availability Toggle availability
```

### Menu
```
GET  /api/menu/cook/:cookId  Get cook's menu
GET  /api/menu/my            My menu items (role:cook)
POST /api/menu               Add menu item (role:cook)
PUT  /api/menu/:id           Edit menu item (role:cook)
DEL  /api/menu/:id           Delete menu item (role:cook)
```

### Orders
```
POST /api/orders             Place order (role:customer)
GET  /api/orders/my          My orders (role:customer)
GET  /api/orders/cook        Cook's orders (role:cook)
PUT  /api/orders/:id/status  Update order status (role:cook)
PUT  /api/orders/:id/cancel  Cancel order
GET  /api/orders/admin       All orders (role:admin)
```

### Subscriptions
```
POST /api/subscriptions/plans          Create plan (role:cook)
GET  /api/subscriptions/plans/:cookId  Get cook's plans
POST /api/subscriptions                Subscribe (role:customer)
GET  /api/subscriptions/my             My subscriptions
PUT  /api/subscriptions/:id/pause      Pause subscription
PUT  /api/subscriptions/:id/cancel     Cancel subscription
```

### AI (Keys secured in backend only)
```
POST /api/ai/recommend-meals       AI meal recommendations
POST /api/ai/smart-search          Natural language search
POST /api/ai/generate-description  Auto-generate dish description
POST /api/ai/summarize-complaint   Summarize complaint for admin
```

### Admin
```
GET /api/admin/dashboard          Platform analytics
GET /api/admin/cooks/pending      Pending cook approvals
PUT /api/admin/cooks/:id/approve  Approve cook
PUT /api/admin/cooks/:id/reject   Reject cook
GET /api/admin/users              All users
PUT /api/admin/users/:id/toggle   Suspend/activate user
GET /api/admin/complaints         All complaints
PUT /api/admin/complaints/:id/resolve  Resolve complaint
```

---

## 🎨 Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18, Vite, Tailwind CSS, React Router v6 |
| State     | Context API (Auth + Cart) |
| HTTP      | Axios with interceptors |
| Charts    | Recharts |
| Toasts    | React Hot Toast |
| Backend   | Node.js, Express.js |
| Database  | MongoDB + Mongoose |
| Auth      | JWT + bcryptjs |
| Images    | Cloudinary |
| Email     | Nodemailer |
| AI        | OpenAI GPT (backend only) |
| Security  | Helmet, CORS, Rate Limiting |

---

## 🔒 Security Architecture

- JWT tokens stored in localStorage, sent as `Authorization: Bearer <token>`
- All AI API keys stored ONLY in backend `.env` — NEVER in frontend code
- Password hashing with bcryptjs (12 salt rounds)
- Role-based route protection (customer / cook / admin)
- Rate limiting: 100 requests per 15 minutes per IP
- Helmet.js HTTP security headers

---

## 🚢 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy dist/ to Vercel
# Set VITE_API_URL if using custom backend domain
```

### Backend → Render / Railway / AWS
```bash
cd backend
# Set these environment variables in your hosting dashboard:
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/homefeast
JWT_SECRET=<your-256-bit-secret>
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
OPENAI_API_KEY=sk-...
CLIENT_URL=https://your-app.vercel.app
NODE_ENV=production
PORT=5000
```

---

## 🌱 Seed Data Included

After running `npm run seed`:
- **6 verified home cooks** (South Indian, North Indian, Punjabi, Gujarati, Tamil, Kerala)
- **5 customers** + 1 admin
- **16 menu items** with real descriptions and Unsplash food images  
- **12 subscription plans** (Weekly + Monthly per cook)
- **7 sample reviews**

---

## 📱 Pages & Features

### Public Pages
- **Home** — Hero, search, how-it-works, cook grid, meal plans, menu, AI chat, reviews, CTA
- **Browse Cooks** — Search + filter by city, cuisine, veg/non-veg
- **Cook Detail** — Full profile, menu, reviews, subscription modal
- **Meal Plans** — Pricing comparison table
- **Login / Register** — Role-based (customer / cook)

### Customer Dashboard
- Dashboard with order + subscription stats
- My Orders — List with cancel option
- My Subscriptions — Pause / cancel
- AI Assistant — Full chat interface
- Profile — Edit personal info

### Cook Dashboard
- Dashboard with earnings chart (Recharts), recent orders
- Manage Menu — Full CRUD + AI description generator
- Orders — Status workflow (Pending → Confirmed → Preparing → Delivered)
- Subscribers — Table of active subscribers
- AI Menu Helper — Dedicated AI description tool with history
- Profile — Kitchen info, delivery timings, cuisines, bank details

### Admin Panel
- Dashboard — Platform KPIs + weekly revenue chart
- Cook Approvals — Approve / reject with full application info
- Manage Users — Table with activate / suspend
- All Orders — Full order log
- Complaints — AI summary + resolve workflow

---

Made with ❤️ in India 🇮🇳 | HomeFeast Technologies Pvt. Ltd.
#   H o m e F o o d  
 