require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

const app = express();

// ─── Connect Database ────────────────────────────────
connectDB();

// ─── Security Middleware ─────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// ─── Rate Limiting ───────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);

// ─── Body Parsing ────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ─────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Routes ──────────────────────────────────────────
app.use('/api/auth',          require('./routes/authRoutes'));
app.use('/api/users',         require('./routes/userRoutes'));
app.use('/api/cooks',         require('./routes/cookRoutes'));
app.use('/api/menu',          require('./routes/menuRoutes'));
app.use('/api/orders',        require('./routes/orderRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));
app.use('/api/reviews',       require('./routes/reviewRoutes'));
app.use('/api/ai',            require('./routes/aiRoutes'));
app.use('/api/admin',         require('./routes/adminRoutes'));
app.use('/api/upload',        require('./routes/uploadRoutes'));

// ─── Health Check ────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'HomeFeast API is running 🍱', env: process.env.NODE_ENV });
});

// ─── 404 Handler ─────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ────────────────────────────
app.use((err, req, res, next) => {
  console.error('ERROR:', err.message);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ─── Start Server ────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🍱 HomeFeast API running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📡 http://localhost:${PORT}/api/health\n`);
});
