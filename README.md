# Trung tâm Tiêm chủng – Frontend

Giao diện web của hệ thống quản lý tiêm chủng, gồm ba khu vực:

- **Trang công khai**: trang chủ (lịch tiêm sắp tới, tình hình dịch bệnh, hỏi đáp), danh mục vắc xin, đăng ký, đăng nhập, quên và đặt lại mật khẩu.
- **Khu vực khách hàng**: hồ sơ cá nhân, lịch hẹn tiêm, báo phản ứng sau tiêm, góp ý, câu hỏi, giao dịch và biên lai, nhắc lịch.
- **Khu vực quản trị** (`/dashboard`): lịch tiêm, đăng ký tiêm, hồ sơ bệnh án, nhắc lịch, vắc xin, kho và lô, nhà cung cấp, giao dịch khách hàng và nhà cung cấp, thống kê, khách hàng, tư vấn, phản hồi, dịch bệnh, nhân viên, tài khoản và phân quyền.

Dữ liệu lấy từ backend Spring Boot (`vaccination-management-backend`) qua REST API.

## Công nghệ

- [Next.js](https://nextjs.org) 16 (App Router, Cache Components, `proxy.ts`), React 19, TypeScript
- Tailwind CSS 4
- Vitest cho unit test, Playwright cho test giao diện từ đầu đến cuối

> Next.js 16 có nhiều thay đổi so với các bản trước. Trước khi sửa code, đọc hướng dẫn trong `node_modules/next/dist/docs/` (xem `AGENTS.md`).

## Yêu cầu

- Node.js 20.9 trở lên (khuyến nghị 22)
- Backend đang chạy và truy cập được từ máy chạy Next.js

## Chạy ở máy local

```bash
npm install
cp .env.example .env.local   # rồi sửa API_URL nếu backend không ở localhost:8080
npm run dev
```

Mở <http://localhost:3000>.

### Biến môi trường

| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `API_URL` | Có | Địa chỉ REST API của backend, kèm `/api/v1`. Ví dụ `https://api.example.com/api/v1`. Chỉ server Next.js gọi tới địa chỉ này; trình duyệt không bao giờ gọi thẳng backend. |

### Lệnh

| Lệnh | Việc làm |
| --- | --- |
| `npm run dev` | Chạy server phát triển |
| `npm run build` | Build bản production (kiểm tra kiểu TypeScript) |
| `npm run start` | Chạy bản đã build |
| `npm run lint` | ESLint |
| `npm test` | Chạy unit test một lần (`npm run test:watch` để chạy liên tục) |
| `npm run test:e2e` | Chạy test giao diện từ đầu đến cuối bằng Playwright (cần frontend và backend đang chạy) |

## Cách hoạt động

### Đăng nhập và phiên

- Trình duyệt không giữ token. Đăng nhập là một Server Action: server Next.js gọi `POST /auth/login` rồi lưu access token và refresh token vào cookie `httpOnly` (`vm_at`, `vm_rt`, `vm_remember`). JavaScript trên trang không đọc được các cookie này.
- `proxy.ts` chạy trước mỗi request: tự làm mới access token khi sắp hết hạn, chuyển người chưa đăng nhập về `/login?next=…`, và chặn trang không đúng vai trò.
- Quyền vào trang quản trị lấy từ menu ([components/dashboard/nav-items.ts](components/dashboard/nav-items.ts)): mỗi mục khai báo các vai trò được dùng, và quy tắc đó áp dụng cho cả các trang con. Thêm trang quản trị mới thì thêm mục menu tương ứng. Backend vẫn kiểm tra quyền ở từng API.
- Đăng xuất qua route `/auth/signout`, thu hồi refresh token ở backend rồi xóa cookie.

### Gọi API

- [lib/api/server.ts](lib/api/server.ts) là lớp gọi API dùng chung (chỉ chạy trên server): gắn token, đọc lỗi `ApiErrorResponse` của backend và trả về `{ ok, data }` hoặc `{ ok: false, error }`.
- Các file `lib/api/*-actions.ts` là Server Action cho thao tác ghi (form, nút bấm). Các file còn lại trong `lib/api/` là hàm đọc dữ liệu dùng trong Server Component.
- Danh sách lớn phân trang ở phía server ([lib/api/paging.ts](lib/api/paging.ts)): bộ lọc và số trang nằm trên URL, mỗi lần chỉ tải một trang (mặc định 10 dòng).

### Cấu trúc thư mục

```
app/
  (public)/      trang công khai
  (customer)/    trang của khách hàng đã đăng nhập
  (dashboard)/   trang quản trị cho nhân viên
  login, register, forgot-password, reset-password, auth/signout
components/      component theo từng chức năng, components/ui là phần dùng chung
lib/
  api/           gọi backend (đọc dữ liệu và Server Action)
  auth/          phiên đăng nhập, cookie, quyền theo đường dẫn
  validation.ts  quy tắc kiểm tra form dùng chung
proxy.ts         làm mới token và chặn route
```

## Deploy

1. **Build và chạy** trên server có Node.js:

   ```bash
   npm ci
   npm run build
   API_URL=https://api.example.com/api/v1 npm run start   # mặc định cổng 3000, đổi bằng PORT
   ```

   Hoặc deploy lên nền tảng hỗ trợ Next.js (Vercel, …), khai báo biến `API_URL` trong phần cấu hình môi trường.

2. **Bắt buộc dùng HTTPS.** Khi chạy production, cookie phiên được đặt cờ `Secure`, nên trình duyệt chỉ gửi cookie qua HTTPS. Chạy bằng HTTP thì sẽ không đăng nhập được.

3. **Cấu hình phía backend** để khớp với địa chỉ frontend:
   - `FRONTEND_URL`: địa chỉ của frontend, dùng cho link đặt lại mật khẩu trong email (`${FRONTEND_URL}/reset-password`).
   - `CORS_ALLOWED_ORIGINS`: không bắt buộc cho frontend này, vì trình duyệt không gọi thẳng backend. Chỉ cần nếu có ứng dụng khác gọi API từ trình duyệt.

4. **Mạng**: server Next.js phải gọi được `API_URL`. Backend có thể nằm trong mạng nội bộ, không cần mở ra Internet.

## Kiểm thử

### Unit test

Unit test nằm cạnh code (`*.test.ts`) và chạy bằng `npm test`. Hiện có test cho:

- quy tắc kiểm tra form ([lib/validation.ts](lib/validation.ts)),
- quyền vào trang và chuyển hướng sau đăng nhập ([lib/auth/routes.ts](lib/auth/routes.ts)),
- đọc token và ghi cookie ([lib/auth/tokens.ts](lib/auth/tokens.ts)),
- đọc tham số URL và phân trang ([lib/api/paging.ts](lib/api/paging.ts)),
- tính mũi tiêm tiếp theo ([lib/next-doses.ts](lib/next-doses.ts)),
- định dạng số, tiền và ngày giờ ([lib/format.ts](lib/format.ts)).

### Test giao diện từ đầu đến cuối (e2e)

Thư mục `e2e/` chứa các kịch bản Playwright chạy trên Chrome thật, đi qua đúng luồng người dùng:

- trang công khai, danh mục vắc xin, chuyển về đăng nhập khi mở trang cần đăng nhập;
- đăng nhập sai và đúng, quay lại đúng trang sau đăng nhập, cookie `httpOnly`, đăng xuất;
- phân quyền: nhân viên kho, nhân viên tài chính, khách hàng chỉ vào được trang của mình;
- phân trang và bộ lọc trên URL, thêm rồi xóa một giao dịch nhà cung cấp, mở và in phiếu kho;
- hồ sơ khách hàng, in biên lai, kiểm tra form báo phản ứng sau tiêm.

Cách chạy:

1. Chạy backend và frontend (`npm run dev`, hoặc `npm run build && npm run start`).
2. `npm run test:e2e`. Test dùng Chrome đã cài trên máy, không cần tải trình duyệt riêng.

Test đăng nhập bằng các tài khoản trong dữ liệu mẫu (`admin`, `nv.minh`, `nv.tuan`, `binh.tran`). Với database khác, đặt biến môi trường `E2E_PASSWORD`, `E2E_ADMIN_USER`, `E2E_WAREHOUSE_USER`, `E2E_FINANCE_USER`, `E2E_CUSTOMER_USER`; đổi địa chỉ app bằng `E2E_BASE_URL`. Test giao dịch nhà cung cấp tự tạo một hóa đơn `E2E-…` rồi xóa nó, nên chỉ chạy trên database thử nghiệm.
