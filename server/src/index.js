import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { connectDB } from './utils/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/product.route.js';
import cartRoutes from './routes/cart.route.js';
import userRoutes from './routes/userRoutes.js';
import paymentRoutes from './routes/payment.route.js';   // 👈 THÊM ROUTE PAYMENT

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175'
  ],
  credentials: true
}));

// Tăng giới hạn body size để hỗ trợ upload ảnh base64 lớn (50MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Error handling middleware cho Payload Too Large (phải đặt trước routes)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ 
      message: 'Request body không hợp lệ',
      error: err.message 
    });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ 
      message: 'File quá lớn. Vui lòng chọn ảnh nhỏ hơn 50MB',
      error: 'Payload Too Large'
    });
  }
  next(err);
});

// ROUTE AUTH
app.use('/api/v1/auth', authRoutes);

// ROUTE PRODUCT
app.use('/api/v1/products', productRoutes);   // 👈 THÊM DÒNG NÀY

// ROUTE CART
app.use('/api/v1/cart', cartRoutes);         // 👈 THÊM DÒNG NÀY

// ROUTE USER
app.use('/api/v1/users', userRoutes);

// ROUTE PAYMENT / ORDER
app.use('/api/v1/payments', paymentRoutes);   // 👈 THÊM ROUTE PAYMENT

// TEST API
app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

const PORT = process.env.PORT || 5000;

// START SERVER
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to DB, not starting server:', err.message);
  });
