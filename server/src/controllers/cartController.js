import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";

// ======================================
// GET CART
// ======================================
export const getCart = async (req, res) => {
    try {
        const userId = req.user.id;

        let cart = await Cart.findOne({ userId }).populate('items.productId', 'name price image description category');

        if (!cart) {
            // Tạo giỏ hàng mới nếu chưa có
            cart = await Cart.create({
                userId,
                items: [],
                total: 0
            });
        }

        res.status(200).json({
            success: true,
            data: cart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to get cart",
            error: error.message
        });
    }
};

// ======================================
// ADD TO CART
// ======================================
export const addToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, quantity = 1 } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required"
            });
        }

        // Kiểm tra sản phẩm có tồn tại không
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Tìm hoặc tạo giỏ hàng
        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = await Cart.create({
                userId,
                items: [],
                total: 0
            });
        }

        // Kiểm tra sản phẩm đã có trong giỏ chưa
        const existingItemIndex = cart.items.findIndex(
            item => item.productId.toString() === productId
        );

        if (existingItemIndex > -1) {
            // Nếu đã có, tăng số lượng
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Nếu chưa có, thêm mới
            cart.items.push({
                productId,
                quantity,
                productName: product.name,
                productPrice: product.price,
                productImage: product.image
            });
        }

        await cart.save();

        // Populate để trả về đầy đủ thông tin
        await cart.populate('items.productId', 'name price image description category');

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            data: cart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add product to cart",
            error: error.message
        });
    }
};

// ======================================
// UPDATE CART ITEM
// ======================================
export const updateCartItem = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const itemIndex = cart.items.findIndex(
            item => item.productId.toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        cart.items[itemIndex].quantity = quantity;
        await cart.save();

        await cart.populate('items.productId', 'name price image description category');

        res.status(200).json({
            success: true,
            message: "Cart item updated",
            data: cart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update cart item",
            error: error.message
        });
    }
};

// ======================================
// REMOVE FROM CART
// ======================================
export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const itemIndex = cart.items.findIndex(
            item => item.productId.toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        cart.items.splice(itemIndex, 1);
        await cart.save();

        await cart.populate('items.productId', 'name price image description category');

        res.status(200).json({
            success: true,
            message: "Product removed from cart",
            data: cart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to remove product from cart",
            error: error.message
        });
    }
};

// ======================================
// CLEAR CART
// ======================================
export const clearCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = [];
        cart.total = 0;
        await cart.save();

        res.status(200).json({
            success: true,
            message: "Cart cleared",
            data: cart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to clear cart",
            error: error.message
        });
    }
};

