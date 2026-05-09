# Deadline Tracker DemoC

Ứng dụng quản lý deadline xây dựng bằng **Node.js, Express, EJS, Tailwind CSS**.

## Tính năng chính
- Đăng ký tài khoản
- Đăng nhập, đăng xuất bằng session
- Xem dashboard deadline
- Thêm, sửa, xóa deadline
- API CRUD để test bằng Postman
- Hỗ trợ MongoDB, và tự động fallback sang file JSON khi máy chưa bật MongoDB

## Công nghệ sử dụng
- Express
- EJS
- Tailwind CSS
- MongoDB Node Driver
- express-session
- Joi

## Cách chạy project
### 1. Cài thư viện
```bash
npm install
```

### 2. Chạy ứng dụng
```bash
npm start
```

Ứng dụng mặc định chạy tại:
```bash
http://localhost:3000
```

## Luồng sử dụng
1. Mở `http://localhost:3000`
2. Đăng ký tài khoản mới
3. Hệ thống tự đăng nhập và chuyển tới trang chủ
4. Thêm / sửa / xóa deadline
5. Có thể đăng xuất và đăng nhập lại để demo chức năng xác thực

## API chính
- `GET /api/deadlines`
- `GET /api/deadlines/:id`
- `POST /api/deadlines`
- `PUT /api/deadlines/:id`
- `DELETE /api/deadlines/:id`

## Ghi chú dữ liệu
- Nếu MongoDB khả dụng, hệ thống lưu dữ liệu trong MongoDB.
- Nếu MongoDB không khả dụng, hệ thống tự chuyển sang lưu file local:
  - `src/model/database.json`
  - `src/model/users.json`
