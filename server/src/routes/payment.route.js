import express from 'express';
import {
  createOrder,
  getOrders,
  getMyOrders,
  getOrderById,
  updateOrder,
  updateOrderStatus,
  cancelOrder,
  getAllOrders
} from '../controllers/paymentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Tất cả routes đều cần authentication
router.use(authMiddleware);

// ROUTES THANH TOÁN / ĐƠN HÀNG
// Lưu ý: Thứ tự routes quan trọng - specific routes phải đặt trước dynamic routes
router.post('/', createOrder);                    // POST /api/v1/payments - Tạo đơn hàng/Checkout
router.get('/', getOrders);                       // GET /api/v1/payments - Lấy danh sách đơn hàng của user
router.get('/my-orders', getMyOrders);           // GET /api/v1/payments/my-orders - Lấy đơn hàng của user (alias)
router.get('/all', getAllOrders);                // GET /api/v1/payments/all - Lấy tất cả đơn hàng (Admin)
router.put('/:id', updateOrder);                 // PUT /api/v1/payments/:id - Cập nhật đơn hàng
router.put('/:id/status', updateOrderStatus);    // PUT /api/v1/payments/:id/status - Cập nhật trạng thái (Admin)
router.put('/:id/cancel', cancelOrder);          // PUT /api/v1/payments/:id/cancel - Hủy đơn hàng
router.get('/:id', getOrderById);                // GET /api/v1/payments/:id - Lấy chi tiết đơn hàng

export default router;

