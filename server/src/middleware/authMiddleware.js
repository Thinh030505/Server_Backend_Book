import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

export const authMiddleware = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({ message: "No token provided" });
    }

    const token = header.split(" ")[1]; // Format: Bearer TOKEN

    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // gắn user vào req để dùng sau
        next();
    } catch (err) {
        return res.status(403).json({ message: "Invalid token" });
    }
};
