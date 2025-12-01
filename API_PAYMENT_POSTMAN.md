# API THANH TOÁN - HƯỚNG DẪN TEST POSTMAN

## Base URL
```
http://localhost:5000/api/v1/payments
```

## Headers cần thiết (Tất cả requests)
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

---

## 1. LẤY DANH SÁCH ĐƠN HÀNG
**Method:** `GET`  
**URL:** `http://localhost:5000/api/v1/payments`

### Query Parameters (Optional):
- `status`: Lọc theo trạng thái đơn hàng (pending, confirmed, processing, shipping, delivered, cancelled)
- `paymentStatus`: Lọc theo trạng thái thanh toán (pending, paid, failed, refunded)

### Examples:
```
http://localhost:5000/api/v1/payments
http://localhost:5000/api/v1/payments?status=pending
http://localhost:5000/api/v1/payments?paymentStatus=paid
http://localhost:5000/api/v1/payments?status=delivered&paymentStatus=paid
```

### Response (200 OK):
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "65f8a9b8c1234567890abcde",
      "orderNumber": "ORD1734123456789123",
      "items": [...],
      "total": 50030000,
      "orderStatus": "pending",
      "paymentStatus": "pending",
      "createdAtVN": "2024-12-15 14:30:00"
    }
  ]
}
```

---

## 2. TẠO ĐƠN HÀNG (Checkout)
**Method:** `POST`  
**URL:** `http://localhost:5000/api/v1/payments`

### Request Body:
```json
{
  "shippingAddress": {
    "fullName": "Nguyễn Văn A",
    "phone": "0123456789",
    "address": "123 Đường ABC",
    "city": "Hà Nội",
    "district": "Quận Ba Đình",
    "ward": "Phường Trúc Bạch",
    "note": "Giao hàng giờ hành chính"
  },
  "paymentMethod": "COD",
  "shippingFee": 30000,
  "discount": 0,
  "note": "Giao hàng nhanh, vui lòng gọi trước khi giao"
}
```

### Response (201 Created):
```json
{
  "success": true,
  "message": "Đặt hàng thành công!",
  "data": {
    "_id": "65f8a9b8c1234567890abcde",
    "userId": "65f8a9b8c1234567890abcdf",
    "orderNumber": "ORD1734123456789123",
    "items": [
      {
        "productId": "65f8a9b8c1234567890abce0",
        "quantity": 2,
        "productName": "iPhone 15 Pro",
        "productPrice": 25000000,
        "productImage": "https://example.com/image.jpg"
      }
    ],
    "shippingAddress": {
      "fullName": "Nguyễn Văn A",
      "phone": "0123456789",
      "address": "123 Đường ABC",
      "city": "Hà Nội",
      "district": "Quận Ba Đình",
      "ward": "Phường Trúc Bạch",
      "note": "Giao hàng giờ hành chính"
    },
    "paymentMethod": "COD",
    "paymentStatus": "pending",
    "orderStatus": "pending",
    "subtotal": 50000000,
    "shippingFee": 30000,
    "discount": 0,
    "total": 50030000,
    "note": "Giao hàng nhanh, vui lòng gọi trước khi giao",
    "createdAtVN": "2024-12-15 14:30:00",
    "updatedAtVN": "2024-12-15 14:30:00"
  }
}
```

---

## 3. LẤY DANH SÁCH ĐƠN HÀNG CỦA USER (Alias)
**Method:** `GET`  
**URL:** `http://localhost:5000/api/v1/payments/my-orders`

**Lưu ý:** Endpoint này giống với `GET /api/v1/payments`, chỉ là alias cho dễ đọc.

### Query Parameters (Optional):
- `status`: Lọc theo trạng thái đơn hàng (pending, confirmed, processing, shipping, delivered, cancelled)
- `paymentStatus`: Lọc theo trạng thái thanh toán (pending, paid, failed, refunded)

### Examples:
```
http://localhost:5000/api/v1/payments/my-orders
http://localhost:5000/api/v1/payments/my-orders?status=pending
http://localhost:5000/api/v1/payments/my-orders?paymentStatus=paid
http://localhost:5000/api/v1/payments/my-orders?status=delivered&paymentStatus=paid
```

### Response (200 OK):
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "65f8a9b8c1234567890abcde",
      "orderNumber": "ORD1734123456789123",
      "items": [...],
      "total": 50030000,
      "orderStatus": "pending",
      "paymentStatus": "pending",
      "createdAtVN": "2024-12-15 14:30:00"
    }
  ]
}
```

---

## 4. CẬP NHẬT ĐƠN HÀNG
**Method:** `PUT`  
**URL:** `http://localhost:5000/api/v1/payments/:id`

### Example:
```
http://localhost:5000/api/v1/payments/65f8a9b8c1234567890abcde
```

### Request Body (Tất cả các trường đều optional):
```json
{
  "shippingAddress": {
    "fullName": "Nguyễn Văn B",
    "phone": "0987654321",
    "address": "456 Đường XYZ",
    "city": "Hồ Chí Minh",
    "district": "Quận 1",
    "ward": "Phường Bến Nghé",
    "note": "Giao hàng buổi sáng"
  },
  "paymentMethod": "BANK_TRANSFER",
  "shippingFee": 50000,
  "discount": 100000,
  "note": "Cập nhật địa chỉ giao hàng",
  "items": [
    {
      "productId": "65f8a9b8c1234567890abce0",
      "quantity": 1
    }
  ]
}
```

### Response (200 OK):
```json
{
  "success": true,
  "message": "Cập nhật đơn hàng thành công",
  "data": {
    "_id": "65f8a9b8c1234567890abcde",
    "orderNumber": "ORD1734123456789123",
    "items": [...],
    "shippingAddress": {...},
    "total": 50030000,
    "orderStatus": "pending",
    "paymentStatus": "pending",
    ...
  }
}
```

### Lưu ý:
- Chỉ có thể cập nhật đơn hàng ở trạng thái `pending` hoặc `confirmed`
- User chỉ có thể cập nhật đơn hàng của chính mình
- Nếu cập nhật `items`, hệ thống sẽ tính lại `subtotal` và `total` tự động

---

## 5. LẤY CHI TIẾT ĐƠN HÀNG
**Method:** `GET`  
**URL:** `http://localhost:5000/api/v1/payments/:id`

### Example:
```
http://localhost:5000/api/v1/payments/65f8a9b8c1234567890abcde
```

### Response (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "65f8a9b8c1234567890abcde",
    "orderNumber": "ORD1734123456789123",
    "items": [...],
    "shippingAddress": {...},
    "total": 50030000,
    "orderStatus": "pending",
    "paymentStatus": "pending",
    "createdAtVN": "2024-12-15 14:30:00"
  }
}
```

---

## 6. HỦY ĐƠN HÀNG
**Method:** `PUT`  
**URL:** `http://localhost:5000/api/v1/payments/:id/cancel`

### Example:
```
http://localhost:5000/api/v1/payments/65f8a9b8c1234567890abcde/cancel
```

### Response (200 OK):
```json
{
  "success": true,
  "message": "Hủy đơn hàng thành công",
  "data": {
    "_id": "65f8a9b8c1234567890abcde",
    "orderStatus": "cancelled",
    "paymentStatus": "refunded",
    ...
  }
}
```

---

## 7. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG (Admin)
**Method:** `PUT`  
**URL:** `http://localhost:5000/api/v1/payments/:id/status`

### Request Body:
```json
{
  "orderStatus": "confirmed",
  "paymentStatus": "paid",
  "note": "Đơn hàng đã được xác nhận và thanh toán"
}
```

### Response (200 OK):
```json
{
  "success": true,
  "message": "Cập nhật trạng thái đơn hàng thành công",
  "data": {
    "_id": "65f8a9b8c1234567890abcde",
    "orderStatus": "confirmed",
    "paymentStatus": "paid",
    ...
  }
}
```

---

## 8. LẤY TẤT CẢ ĐƠN HÀNG (Admin)
**Method:** `GET`  
**URL:** `http://localhost:5000/api/v1/payments/all`

### Query Parameters (Optional):
- `status`: Lọc theo trạng thái đơn hàng
- `paymentStatus`: Lọc theo trạng thái thanh toán
- `userId`: Lọc theo user ID

### Examples:
```
http://localhost:5000/api/v1/payments/all
http://localhost:5000/api/v1/payments/all?status=pending
http://localhost:5000/api/v1/payments/all?userId=65f8a9b8c1234567890abcdf
```

### Response (200 OK):
```json
{
  "success": true,
  "count": 10,
  "data": [...]
}
```

---

## QUY TRÌNH TEST ĐẦY ĐỦ:

### Bước 1: Đăng nhập để lấy token:
**POST** `http://localhost:5000/api/v1/auth/login`

```json
{
  "email": "thinh5@gmail.com",
  "password": "121212"
}
```

Response sẽ có token:
```json
{
  "message": "Đăng nhập thành công.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {...}
}
```

### Bước 2: Thêm sản phẩm vào giỏ hàng (nếu chưa có):
**POST** `http://localhost:5000/api/v1/cart`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

**Body:**
```json
{
  "productId": "65f8a9b8c1234567890abce0",
  "quantity": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product added to cart",
  "data": {
    "_id": "...",
    "userId": "...",
    "items": [
      {
        "productId": "65f8a9b8c1234567890abce0",
        "quantity": 2,
        "productName": "iPhone 15 Pro",
        "productPrice": 25000000,
        "productImage": "..."
      }
    ],
    "total": 50000000
  }
}
```

### Bước 3: Copy token và dùng trong Header cho tất cả API:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Bước 4: Tạo đơn hàng (sử dụng API ở trên)

---

## LƯU Ý:

1. **Tất cả API đều cần Authentication** (Bearer token)
2. **Tạo đơn hàng yêu cầu có sản phẩm trong giỏ hàng** (cart phải có items)
3. **paymentMethod** có thể là: `COD`, `BANK_TRANSFER`, `CREDIT_CARD`, `E_WALLET`
4. **orderStatus** có thể là: `pending`, `confirmed`, `processing`, `shipping`, `delivered`, `cancelled`
5. **paymentStatus** có thể là: `pending`, `paid`, `failed`, `refunded`

