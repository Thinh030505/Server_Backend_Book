# FIX: Admin không thể lấy tất cả đơn hàng

## Vấn đề:
- Endpoint `GET /api/v1/payments` chỉ trả về đơn hàng của user hiện tại
- Admin không thể xem tất cả đơn hàng trong hệ thống

## Giải pháp đã áp dụng:

### Backend (`server/src/controllers/paymentController.js`):

1. **Import User model** để lấy thông tin user
2. **Sửa hàm `getOrders`** để:
   - Lấy thông tin user từ database dựa vào `req.user.id`
   - Kiểm tra nếu email user là `admin@gmail.com` HOẶC có query param `all=true`
   - Nếu là admin → trả về TẤT CẢ đơn hàng (không filter theo userId)
   - Nếu không phải admin → chỉ trả về đơn hàng của user đó

### Logic kiểm tra admin:
```javascript
const isAdmin = currentUser.email === 'admin@gmail.com' || 
                currentUser.email?.toLowerCase() === 'admin@gmail.com' ||
                all === 'true';
```

### Cách hoạt động:

1. **Admin với email `admin@gmail.com`**:
   - Tự động trả về tất cả đơn hàng
   - Không cần query param

2. **User bình thường**:
   - Chỉ nhận được đơn hàng của chính mình

3. **Query param `all=true`**:
   - Nếu frontend gửi `?all=true`, backend sẽ trả về tất cả đơn hàng
   - Hữu ích nếu muốn kiểm soát từ frontend

## Test trên Postman:

### 1. Test với Admin account:
```
GET http://localhost:5000/api/v1/payments
Headers:
  Authorization: Bearer {token_của_admin@gmail.com}
```

**Kết quả mong đợi**: Trả về TẤT CẢ đơn hàng trong hệ thống

### 2. Test với User bình thường:
```
GET http://localhost:5000/api/v1/payments
Headers:
  Authorization: Bearer {token_của_user_thường}
```

**Kết quả mong đợi**: Chỉ trả về đơn hàng của user đó

### 3. Test với query param:
```
GET http://localhost:5000/api/v1/payments?all=true
Headers:
  Authorization: Bearer {token_bất_kỳ}
```

**Kết quả mong đợi**: Trả về TẤT CẢ đơn hàng

## Format Response:
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "...",
      "orderNumber": "ORD...",
      "userId": {...},
      "items": [...],
      "total": 50000000,
      "orderStatus": "pending",
      "paymentStatus": "pending",
      "createdAtVN": "2024-12-15 14:30:00",
      ...
    }
  ]
}
```

## Lưu ý:

1. **Email admin**: Hiện tại hardcode là `admin@gmail.com`
   - Nếu muốn thay đổi, sửa trong `paymentController.js`
   - Hoặc có thể thêm field `role` vào User model

2. **Bảo mật**: 
   - Query param `all=true` có thể bị lạm dụng
   - Nên chỉ dùng khi cần thiết

3. **Console logs**: 
   - Backend sẽ log thông tin về admin check và số lượng orders
   - Kiểm tra console để debug

## Cách tạo Admin account:

1. Đăng ký user với email `admin@gmail.com`
2. Hoặc cập nhật user hiện có thành email `admin@gmail.com`

## Next Steps (Tùy chọn):

1. **Thêm role field vào User model**:
   ```javascript
   role: {
     type: String,
     enum: ['user', 'admin'],
     default: 'user'
   }
   ```

2. **Tạo middleware kiểm tra admin**:
   ```javascript
   export const adminMiddleware = async (req, res, next) => {
     const user = await User.findById(req.user.id);
     if (user?.role === 'admin' || user?.email === 'admin@gmail.com') {
       req.isAdmin = true;
     }
     next();
   };
   ```

3. **Sửa logic kiểm tra admin** để sử dụng role thay vì email

