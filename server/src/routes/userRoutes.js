import express from "express";
import {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} from "../controllers/userController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Tất cả routes đều cần authentication
router.use(authMiddleware);

// ROUTES USER
router.get("/", getAllUsers);                    // GET /api/v1/users - Lấy tất cả users
router.get("/:id", getUserById);                 // GET /api/v1/users/:id - Lấy user theo ID
router.put("/:id", updateUser);                  // PUT /api/v1/users/:id - Cập nhật user
router.delete("/:id", deleteUser);               // DELETE /api/v1/users/:id - Xóa user

export default router;

