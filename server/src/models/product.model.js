import mongoose from "mongoose";
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String },
    category: { type: String },
    image: { type: String, required: true },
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

productSchema.pre('save', function (next) {
    const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
    if (!this.createdAtVN) this.createdAtVN = nowVN;
    this.updatedAtVN = nowVN;
    next();
});

productSchema.pre('findOneAndUpdate', function (next) {
    const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
    this.set({ updatedAtVN: nowVN });
    next();
});

export default mongoose.model("Product", productSchema);
