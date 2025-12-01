import mongoose from "mongoose";
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const cartItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    // Lưu thông tin sản phẩm để tránh populate mỗi lần query
    productName: { type: String },
    productPrice: { type: Number },
    productImage: { type: String }
}, { _id: false });

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    items: [cartItemSchema],
    total: {
        type: Number,
        default: 0
    },
    createdAtVN: {
        type: String,
        default: function () {
            return dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
        }
    },
    updatedAtVN: {
        type: String,
        default: function () {
            return dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
        }
    }
}, { timestamps: true });

// Tính tổng giá và cập nhật thời gian trước khi save
cartSchema.pre('save', function (next) {
    const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
    if (!this.createdAtVN) this.createdAtVN = nowVN;
    this.updatedAtVN = nowVN;
    
    this.total = this.items.reduce((sum, item) => {
        return sum + (item.productPrice * item.quantity);
    }, 0);
    next();
});

cartSchema.pre('findOneAndUpdate', function (next) {
    const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
    this.set({ updatedAtVN: nowVN });
    next();
});

export default mongoose.model("Cart", cartSchema);

