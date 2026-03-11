const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const linksRouter = require('./routes/links');
const analyticsRouter = require('./routes/analytics');
const qrRouter = require('./routes/qr');
const adminRouter = require('./routes/admin');
const redirectRouter = require('./routes/redirect');
const paymentRouter = require('./routes/payment');
const { initDatabase } = require('./models/database');
const { initPaymentTable } = require('./models/payment');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize database
initDatabase();
initPaymentTable();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Trust proxy for real IP
app.set('trust proxy', true);

// API Routes
app.use('/api/links', linksRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/qr', qrRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payment', paymentRouter);

// Redirect route (must be after API routes)
app.use('/', redirectRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ShortLink Pro backend running on port ${PORT}`);
});
