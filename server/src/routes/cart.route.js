import express from "express";
import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
} from "../controllers/cartController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Tất cả routes đều cần authentication
router.use(authMiddleware);

// ROUTES GIỎ HÀNG
router.get("/", getCart);                              // GET /api/v1/cart - Lấy giỏ hàng
router.post("/", addToCart);                           // POST /api/v1/cart - Thêm sản phẩm vào giỏ
router.put("/:productId", updateCartItem);            // PUT /api/v1/cart/:productId - Cập nhật số lượng
router.delete("/:productId", removeFromCart);         // DELETE /api/v1/cart/:productId - Xóa sản phẩm khỏi giỏ
router.delete("/", clearCart);                         // DELETE /api/v1/cart - Xóa toàn bộ giỏ hàng

export default router;

