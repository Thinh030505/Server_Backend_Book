import mongoose from 'mongoose';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

// Schema cho item trong đơn hàng
const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  productName: { type: String, required: true },
  productPrice: { type: Number, required: true },
  productImage: { type: String }
}, { _id: false });

// Schema cho địa chỉ giao hàng
const shippingAddressSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String },
  ward: { type: String },
  note: { type: String }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  items: [orderItemSchema],
  shippingAddress: {
    type: shippingAddressSchema,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['COD', 'BANK_TRANSFER', 'CREDIT_CARD', 'E_WALLET'],
    default: 'COD'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled'],
    default: 'pending'
  },
  subtotal: {
    type: Number,
    required: true,
    default: 0
  },
  shippingFee: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true,
    default: 0
  },
  note: {
    type: String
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

// Tự động tạo order number trước khi save
orderSchema.pre('save', async function (next) {
  const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
  if (!this.createdAtVN) this.createdAtVN = nowVN;
  this.updatedAtVN = nowVN;
  
  // Tự động tạo order number nếu chưa có
  if (!this.orderNumber) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.orderNumber = `ORD${timestamp}${random}`;
  }
  
  // Tính lại tổng tiền
  this.subtotal = this.items.reduce((sum, item) => {
    return sum + (item.productPrice * item.quantity);
  }, 0);
  
  this.total = this.subtotal + this.shippingFee - this.discount;
  
  next();
});

orderSchema.pre('findOneAndUpdate', function (next) {
  const nowVN = dayjs().utc().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD HH:mm:ss');
  this.set({ updatedAtVN: nowVN });
  next();
});

export default mongoose.model('Order', orderSchema);

