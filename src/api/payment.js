import api from '../services/api';

const API_URL = '/v1/payments';

// ======================================
// CREATE ORDER / CHECKOUT
// ======================================
export async function createOrderApi({
  shippingAddress,
  paymentMethod = 'COD',
  shippingFee = 0,
  discount = 0,
  note = ''
}) {
  console.log('🚀 Calling create order API:', `${API_URL}`);
  console.log('📦 Order data:', {
    hasShippingAddress: !!shippingAddress,
    paymentMethod,
    shippingFee,
    discount
  });

  try {
    const res = await api.post(API_URL, {
      shippingAddress,
      paymentMethod,
      shippingFee,
      discount,
      note
    });

    console.log('✅ Order created successfully:', res.data);
    return res.data; // { success, message, data: order }
  } catch (error) {
    console.error('❌ Create order error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

// ======================================
// GET MY ORDERS
// ======================================
export async function getMyOrdersApi({ status, paymentStatus } = {}) {
  console.log('🚀 Calling get my orders API:', `${API_URL}/my-orders`);

  try {
    const params = {};
    if (status) params.status = status;
    if (paymentStatus) params.paymentStatus = paymentStatus;

    const res = await api.get(`${API_URL}/my-orders`, { params });

    console.log('✅ Get my orders successful:', {
      count: res.data.count,
      ordersCount: res.data.data?.length || 0
    });

    return res.data; // { success, count, data: orders[] }
  } catch (error) {
    console.error('❌ Get my orders error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

// ======================================
// GET ORDER BY ID
// ======================================
export async function getOrderByIdApi(orderId) {
  console.log('🚀 Calling get order by ID API:', `${API_URL}/${orderId}`);

  try {
    const res = await api.get(`${API_URL}/${orderId}`);

    console.log('✅ Get order by ID successful:', {
      orderNumber: res.data.data?.orderNumber,
      total: res.data.data?.total
    });

    return res.data; // { success, data: order }
  } catch (error) {
    console.error('❌ Get order by ID error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

// ======================================
// UPDATE ORDER STATUS (Admin)
// ======================================
export async function updateOrderStatusApi(orderId, { orderStatus, paymentStatus, note }) {
  console.log('🚀 Calling update order status API:', `${API_URL}/${orderId}/status`);

  try {
    const res = await api.put(`${API_URL}/${orderId}/status`, {
      orderStatus,
      paymentStatus,
      note
    });

    console.log('✅ Update order status successful:', res.data);
    return res.data; // { success, message, data: order }
  } catch (error) {
    console.error('❌ Update order status error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

// ======================================
// CANCEL ORDER
// ======================================
export async function cancelOrderApi(orderId) {
  console.log('🚀 Calling cancel order API:', `${API_URL}/${orderId}/cancel`);

  try {
    const res = await api.put(`${API_URL}/${orderId}/cancel`);

    console.log('✅ Cancel order successful:', res.data);
    return res.data; // { success, message, data: order }
  } catch (error) {
    console.error('❌ Cancel order error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

// ======================================
// GET ALL ORDERS (Admin)
// ======================================
export async function getAllOrdersApi({ status, paymentStatus, userId } = {}) {
  console.log('🚀 Calling get all orders API:', `${API_URL}/all`);

  try {
    const params = {};
    if (status) params.status = status;
    if (paymentStatus) params.paymentStatus = paymentStatus;
    if (userId) params.userId = userId;

    const res = await api.get(`${API_URL}/all`, { params });

    console.log('✅ Get all orders successful:', {
      count: res.data.count,
      ordersCount: res.data.data?.length || 0
    });

    return res.data; // { success, count, data: orders[] }
  } catch (error) {
    console.error('❌ Get all orders error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

