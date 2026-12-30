# ReviDone Samples

Ứng dụng mẫu "Đặt lịch khám" (mã dự án `BOOK`), dùng để thử và đo tính năng AI review Pull Request của [ReviDone](https://github.com/lionelmahn/revidone-be).

> **Lưu ý:** các Pull Request trong repo này là dữ liệu mẫu. Một số PR **cố ý có lỗi**. Không merge, không dùng cho sản phẩm thật.

## Có gì trong ứng dụng

- Đăng nhập, đăng xuất, phân quyền Bệnh nhân, Bác sĩ, Admin
- Danh sách bác sĩ
- Đặt lịch khám và xem lịch của mình

Dữ liệu nằm trong bộ nhớ nên chạy được ngay, không cần cài database. Tắt ứng dụng là mất dữ liệu.

## Cách chạy

Cần Node.js 24.

```powershell
git clone https://github.com/lionelmahn/revidone-samples.git
cd revidone-samples
npm ci
npm test
npm run start:dev
```

API chạy ở http://localhost:4100. Tài khoản mẫu: `benhnhan@book.test`, `bacsi@book.test`, `admin@book.test`, mật khẩu chung `matkhau123`.

## Quy ước code

- Kiểm tra dữ liệu gửi lên bằng `validate()` và schema của Zod.
- API cần đăng nhập thì dùng `AuthGuard`; cần đúng vai trò thì thêm `RolesGuard` và `@Roles()`.
- Trả thông tin người dùng ra ngoài thì đi qua `toPublicUser()`.
- Lấy giờ hiện tại từ `Clock`, không gọi `new Date()` trực tiếp.
- Thông báo lỗi viết bằng tiếng Việt.
