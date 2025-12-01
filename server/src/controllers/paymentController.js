import Order from '../models/order.model.js';
import Cart from '../models/cart.model.js';
import Product from '../models/product.model.js';
import User from '../models/User.js';

// ======================================
// CREATE ORDER / CHECKOUT
// ======================================
export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      shippingAddress,
      paymentMethod = 'COD',
      shippingFee = 0,
      discount = 0,
      note
    } = req.body;

    console.log('📥 ========== CREATE ORDER REQUEST ==========');
    console.log('📝 Order data received:', {
      userId,
      hasShippingAddress: !!shippingAddress,
      paymentMethod,
      shippingFee,
      discount
    });

    // Validation: Kiểm tra thông tin giao hàng
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.address || !shippingAddress.city) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin giao hàng (họ tên, số điện thoại, địa chỉ, thành phố)'
      });
    }

    // Lấy giỏ hàng của user
    const cart = await Cart.findOne({ userId }).populate('items.productId');

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.'
      });
    }

    // Kiểm tra sản phẩm còn tồn tại và đủ số lượng
    for (const item of cart.items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${item.productName} không còn tồn tại.`
        });
      }
    }

    // Tính subtotal từ giỏ hàng
    const subtotal = cart.items.reduce((sum, item) => {
      const price = item.productPrice || item.productId.price;
      return sum + (price * item.quantity);
    }, 0);

    // Tạo order number tự động
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const orderNumber = `ORD${timestamp}${random}`;

    // Tạo đơn hàng
    const orderData = {
      userId,
      orderNumber, // Thêm orderNumber vào orderData
      items: cart.items.map(item => ({
        productId: item.productId._id || item.productId,
        quantity: item.quantity,
        productName: item.productName || item.productId.name,
        productPrice: item.productPrice || item.productId.price,
        productImage: item.productImage || item.productId.image
      })),
      shippingAddress,
      paymentMethod,
      subtotal, // Thêm subtotal
      shippingFee: shippingFee || 0,
      discount: discount || 0,
      total: subtotal + (shippingFee || 0) - (discount || 0), // Tính total
      note: note || ''
    };

    const order = await Order.create(orderData);

    console.log('✅ Order created successfully:', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      total: order.total,
      itemCount: order.items.length
    });

    // Xóa giỏ hàng sau khi tạo đơn hàng thành công
    await Cart.findOneAndDelete({ userId });

    console.log('✅ Cart cleared after order creation');

    // Populate để trả về đầy đủ thông tin
    await order.populate('userId', 'name email phone');
    await order.populate('items.productId', 'name price image');

    console.log('📥 ======================================');

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công!',
      data: order
    });

  } catch (error) {
    console.error('❌ Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// GET ALL ORDERS (của user hiện tại)
// ======================================
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, paymentStatus } = req.query;

    let query = { userId };

    // Filter theo status nếu có
    if (status) {
      query.orderStatus = status;
    }

    // Filter theo payment status nếu có
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    const orders = await Order.find(query)
      .populate('items.productId', 'name price image')
      .sort({ createdAtVN: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('❌ Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// GET ORDER BY ID
// ======================================
export const getOrderById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name price image description category');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Kiểm tra user chỉ có thể xem đơn hàng của mình (trừ admin)
    if (order.userId._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem đơn hàng này'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('❌ Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// UPDATE ORDER STATUS (Admin)
// ======================================
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus, note } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    const updateData = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (note !== undefined) updateData.note = note;

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name price image');

    console.log('✅ Order status updated:', {
      orderId: updatedOrder._id,
      orderStatus: updatedOrder.orderStatus,
      paymentStatus: updatedOrder.paymentStatus
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
      data: updatedOrder
    });

  } catch (error) {
    console.error('❌ Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật trạng thái đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// CANCEL ORDER
// ======================================
export const cancelOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Kiểm tra user chỉ có thể hủy đơn hàng của mình
    if (order.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy đơn hàng này'
      });
    }

    // Chỉ cho phép hủy nếu đơn hàng chưa được xác nhận hoặc đang xử lý
    if (!['pending', 'confirmed', 'processing'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy đơn hàng ở trạng thái này'
      });
    }

    order.orderStatus = 'cancelled';
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }

    await order.save();

    console.log('✅ Order cancelled:', {
      orderId: order._id,
      orderNumber: order.orderNumber
    });

    res.status(200).json({
      success: true,
      message: 'Hủy đơn hàng thành công',
      data: order
    });

  } catch (error) {
    console.error('❌ Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi hủy đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// GET ALL ORDERS (Admin only - lấy tất cả đơn hàng)
// ======================================
export const getAllOrders = async (req, res) => {
  try {
    const { status, paymentStatus, userId } = req.query;

    let query = {};

    if (status) query.orderStatus = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (userId) query.userId = userId;

    const orders = await Order.find(query)
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name price image')
      .sort({ createdAtVN: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('❌ Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// GET ORDERS - Lấy danh sách đơn hàng
// Nếu là admin hoặc có query param all=true, trả về tất cả đơn hàng
// Nếu không, chỉ trả về đơn hàng của user hiện tại
// ======================================
export const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, paymentStatus, all } = req.query;

    // Lấy thông tin user để kiểm tra admin
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    // Kiểm tra nếu là admin (dựa vào email) hoặc có query param all=true
    const isAdmin = currentUser.email === 'admin@gmail.com' ||
      currentUser.email?.toLowerCase() === 'admin@gmail.com' ||
      all === 'true';

    // Nếu là admin, lấy tất cả đơn hàng (không filter theo userId)
    // Nếu không phải admin, chỉ lấy đơn hàng của user hiện tại
    let query = isAdmin ? {} : { userId };

    // Filter theo status nếu có
    if (status) {
      query.orderStatus = status;
    }

    // Filter theo payment status nếu có
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    console.log('📥 Getting orders:', {
      userId,
      isAdmin,
      query,
      userEmail: currentUser.email
    });

    const orders = await Order.find(query)
      .populate('items.productId', 'name price image')
      .populate('userId', 'name email phone')
      .sort({ createdAtVN: -1 });

    console.log('✅ Orders found:', orders.length);

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('❌ Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách đơn hàng',
      error: error.message
    });
  }
};

// ======================================
// UPDATE ORDER - Cập nhật đơn hàng
// ======================================
export const updateOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const {
      shippingAddress,
      paymentMethod,
      shippingFee,
      discount,
      note,
      items
    } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Kiểm tra user chỉ có thể cập nhật đơn hàng của mình
    if (order.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật đơn hàng này'
      });
    }

    // Chỉ cho phép cập nhật nếu đơn hàng ở trạng thái pending hoặc confirmed
    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể cập nhật đơn hàng ở trạng thái pending hoặc confirmed'
      });
    }

    const updateData = {};

    // Cập nhật địa chỉ giao hàng
    if (shippingAddress) {
      updateData.shippingAddress = shippingAddress;
    }

    // Cập nhật phương thức thanh toán
    if (paymentMethod) {
      updateData.paymentMethod = paymentMethod;
    }

    // Cập nhật phí vận chuyển
    if (shippingFee !== undefined) {
      updateData.shippingFee = shippingFee;
    }

    // Cập nhật giảm giá
    if (discount !== undefined) {
      updateData.discount = discount;
    }

    // Cập nhật ghi chú
    if (note !== undefined) {
      updateData.note = note;
    }

    // Cập nhật items nếu có
    if (items && Array.isArray(items) && items.length > 0) {
      // Validate items
      for (const item of items) {
        if (!item.productId || !item.quantity || item.quantity < 1) {
          return res.status(400).json({
            success: false,
            message: 'Dữ liệu sản phẩm không hợp lệ'
          });
        }
      }

      // Kiểm tra sản phẩm có tồn tại không
      for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          return res.status(400).json({
            success: false,
            message: `Sản phẩm với ID ${item.productId} không tồn tại`
          });
        }
      }

      // Map items với đầy đủ thông tin
      const mappedItems = await Promise.all(
        items.map(async (item) => {
          const product = await Product.findById(item.productId);
          return {
            productId: item.productId,
            quantity: item.quantity,
            productName: product.name,
            productPrice: product.price,
            productImage: product.image
          };
        })
      );

      updateData.items = mappedItems;
    }

    // Tính lại subtotal và total nếu có thay đổi items, shippingFee hoặc discount
    if (updateData.items || updateData.shippingFee !== undefined || updateData.discount !== undefined) {
      const finalItems = updateData.items || order.items;
      const finalShippingFee = updateData.shippingFee !== undefined ? updateData.shippingFee : order.shippingFee;
      const finalDiscount = updateData.discount !== undefined ? updateData.discount : order.discount;

      updateData.subtotal = finalItems.reduce((sum, item) => {
        return sum + (item.productPrice * item.quantity);
      }, 0);

      updateData.total = updateData.subtotal + finalShippingFee - finalDiscount;
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name price image');

    console.log('✅ Order updated:', {
      orderId: updatedOrder._id,
      orderNumber: updatedOrder.orderNumber
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật đơn hàng thành công',
      data: updatedOrder
    });

  } catch (error) {
    console.error('❌ Update order error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật đơn hàng',
      error: error.message
    });
  }
};

