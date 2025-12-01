import Product from "../models/product.model.js";

// ======================================
// CREATE PRODUCT
// ======================================
export const createProduct = async (req, res) => {
    try {
        const { name, price, description, category, image } = req.body;

        // Validate required fields
        if (!name || !price || !image) {
            return res.status(400).json({
                success: false,
                message: "Name, price and image are required"
            });
        }

        const product = await Product.create({
            name,
            price,
            description,
            category,
            image
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create product",
            error: error.message
        });
    }
};

// ======================================
// GET ALL PRODUCTS
// ======================================
export const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 }); // newest first

        res.status(200).json({
            success: true,
            data: products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to get products",
            error: error.message
        });
    }
};

// ======================================
// GET PRODUCT BY ID
// ======================================
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            data: product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to get product",
            error: error.message
        });
    }
};

// ======================================
// UPDATE PRODUCT
// ======================================
export const updateProduct = async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: updated
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update product",
            error: error.message
        });
    }
};

// ======================================
// DELETE PRODUCT
// ======================================
export const deleteProduct = async (req, res) => {
    try {
        const deleted = await Product.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete product",
            error: error.message
        });
    }
};
