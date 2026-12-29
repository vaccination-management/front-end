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

## Deploy lên Vercel + Render + Neon

```
Trình duyệt ──HTTPS──> Vercel (Next.js, sin1) ──API_URL──> Render (Spring Boot, Singapore) ──JDBC──> Neon (PostgreSQL, Singapore)
```

Cả ba đều dùng gói miễn phí. Các giới hạn cần biết:

- **Render free chỉ có 0,1 CPU và ngủ sau 15 phút không có request.** Chạy thử image backend với giới hạn tương đương (512 MB, 0,1 CPU): RAM dùng khoảng 280 MB, nhưng khởi động mất khoảng 9 phút, các request đầu tiên sau đó 7–13 giây. Vì vậy mỗi lần backend ngủ dậy, trang sẽ báo lỗi hoặc tải rất lâu trong vài phút. Trong lúc ngủ, job gửi nhắc lịch (15 phút/lần) và job đánh dấu vắng mặt không chạy.
  - Cách miễn phí: dùng [UptimeRobot](https://uptimerobot.com) hoặc [cron-job.org](https://cron-job.org) gọi `https://<tên-service>.onrender.com/api/v1/health` mỗi 10 phút để backend không ngủ (750 giờ free mỗi tháng của Render đủ cho 1 service chạy cả tháng). Chỉ còn lúc deploy là phải chờ khởi động. `/health` không truy vấn database, nên ping không làm Neon thức (xem mục dưới); **đừng ping các API khác**.
  - Cách ổn định: nâng service lên gói Starter của Render (0,5 CPU, không ngủ).
- **Render free chặn cổng SMTP 465 và 587**, nên không gửi được mail qua Gmail SMTP. Backend gửi mail qua API HTTPS của Brevo khi có biến `BREVO_API_KEY` (xem bước 4).
- **Không dùng Render Postgres bản free**: database bị khóa sau 30 ngày và bị xóa sau đó 14 ngày. Neon free không hết hạn.
- **Neon free có 100 CU-giờ mỗi tháng** (database 0,25 CU chạy liên tục được khoảng 400 giờ, tức khoảng 16 ngày). Hết quota thì database bị khóa đến tháng sau (dữ liệu không mất). Neon tự tắt database sau 5 phút không có truy cập và không tính giờ lúc tắt, nên backend được cấu hình để không giữ database thức vô ích: `render.yaml` cho pool đóng kết nối rảnh sau 60 giây (`DB_MIN_IDLE=0`, `DB_IDLE_TIMEOUT=60000`) và gửi nhắc lịch mỗi giờ thay vì 15 phút (`REMINDER_SEND_CRON`). Theo dõi mức dùng ở mục **Usage** của project Neon; ở trang branch `production`, bấm vào **Default compute** (mặc định `0.25 ↔ 2 CU`) để hạ mức tối đa xuống 0,25 CU cho đỡ tốn giờ.

### 1. Database trên Neon

1. Tạo project ở <https://neon.tech>, region **AWS Asia Pacific (Singapore)**.
2. Mở **Connect**, tắt **Connection pooling**, chép chuỗi kết nối dạng `postgresql://<user>:<password>@<host>/<database>?sslmode=require`.
3. Từ chuỗi đó, các biến cho backend là:
   - `DB_URL` = `jdbc:postgresql://<host>/<database>?sslmode=require`
   - `DB_USER` = `<user>`
   - `DB_PASSWORD` = `<password>`

### 2. Backend trên Render

1. Repo backend có [render.yaml](https://render.com/docs/blueprint-spec) ở thư mục gốc (Docker, gói free, Singapore, deploy nhánh `main`).
2. Render Dashboard → **New → Blueprint** → chọn repo backend. Render tự sinh `JWT_SECRET` và hỏi các biến còn lại:

   | Biến | Giá trị |
   | --- | --- |
   | `DB_URL`, `DB_USER`, `DB_PASSWORD` | Lấy từ Neon (bước 1) |
   | `FRONTEND_URL` | Địa chỉ Vercel, ví dụ `https://vaccination.vercel.app` (chưa có thì tạm để trống, điền sau bước 3) |
   | `CORS_ALLOWED_ORIGINS` | Giống `FRONTEND_URL` |
   | `BREVO_API_KEY`, `MAIL_FROM` | Xem bước 4 (để trống thì backend vẫn chạy, chỉ không gửi được mail) |

3. Chờ deploy xong (log có dòng `Started ...Application`; trên gói free mất khoảng 10 phút). Lần đầu Hibernate tự tạo bảng trên Neon. Kiểm tra `https://<tên-service>.onrender.com/api/v1/health` trả về `{"status":"UP"}`.
4. **Dữ liệu mẫu** (chỉ trên database rỗng, sau khi backend đã khởi động một lần): mở **SQL Editor** của Neon, dán toàn bộ file `src/main/resources/db/seed_data_postgres.sql` của repo backend rồi chạy. Tài khoản `admin`… mật khẩu `123456`, nhớ đổi mật khẩu ngay.

### 3. Frontend trên Vercel

1. Vercel → **Add New → Project** → import repo frontend. Vercel tự nhận Next.js, không cần đổi lệnh build.
2. **Environment Variables**: `API_URL` = `https://<tên-service>.onrender.com/api/v1`.
3. Deploy. [vercel.json](vercel.json) đặt server Next.js ở region `sin1` (Singapore) cho gần backend và database.
4. Quay lại Render, điền `FRONTEND_URL` và `CORS_ALLOWED_ORIGINS` bằng địa chỉ Vercel. Render tự deploy lại.

### 4. Gửi email bằng Brevo

1. Đăng ký <https://www.brevo.com> (free 300 email/ngày). Vào **Senders, Domains & Dedicated IPs → Senders**, thêm và xác thực địa chỉ email dùng để gửi.
2. **SMTP & API → API Keys** → tạo key.
3. Trên Render đặt `BREVO_API_KEY` = key vừa tạo, `MAIL_FROM` = email đã xác thực ở bước 1.

Khi `BREVO_API_KEY` trống, backend gửi qua SMTP (`MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`) như khi chạy ở máy local.

### Cập nhật phiên bản mới

Merge vào `main` của từng repo: Vercel và Render tự build và deploy lại. Hibernate tự thêm bảng và cột mới. Các script `migration_*.sql` của backend viết cho SQL Server, chỉ dùng cho database cũ; database mới trên Neon đã có đúng cấu trúc nên không cần chạy.

## Deploy bằng Docker

Thư mục [deploy/](deploy/) chạy toàn bộ hệ thống trên một máy bằng Docker Compose:

| Service | Việc làm |
| --- | --- |
| `db` | SQL Server 2022 (bản Express), dữ liệu lưu trong volume `db-data` |
| `db-init` | Tạo database `QuanLyTiemChung` nếu chưa có, chạy xong thì dừng |
| `backend` | Spring Boot, build từ repo backend; tự tạo bảng khi khởi động |
| `frontend` | Next.js (bản `standalone`), gọi backend qua mạng nội bộ |
| `caddy` | Reverse proxy, tự lấy và gia hạn chứng chỉ HTTPS |

Chỉ Caddy mở cổng ra ngoài (80, 443). Database và backend không truy cập được từ Internet.

### Yêu cầu

- Server Linux có Docker và Docker Compose, RAM tối thiểu 2 GB (SQL Server cần khoảng 1,5 GB).
- Một tên miền có bản ghi A trỏ về IP của server, cổng 80 và 443 đang mở.
- Hai repo đặt cạnh nhau:

  ```
  vaccination-management-frontend/
  vaccination-management-backend/
  ```

### Lần chạy đầu

```bash
cd vaccination-management-frontend/deploy
cp .env.example .env      # rồi điền DOMAIN, DB_PASSWORD, JWT_SECRET, MAIL_*
docker compose up -d --build
docker compose logs -f backend   # chờ dòng "Started ...Application", rồi Ctrl+C
```

Database lúc này chưa có dữ liệu. Có hai cách để có dữ liệu:

- **Dữ liệu mẫu** (tài khoản `admin`… mật khẩu `123456`, nhớ đổi mật khẩu ngay):

  ```bash
  docker compose --profile seed run --rm seed
  ```

- **Chuyển dữ liệu từ máy local**: sao lưu database ở máy local thành file `.bak`, copy lên server, rồi khôi phục:

  ```bash
  docker compose stop backend
  docker compose cp QuanLyTiemChung.bak db:/var/opt/mssql/backup.bak
  docker compose exec db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -Q \
    "RESTORE DATABASE QuanLyTiemChung FROM DISK='/var/opt/mssql/backup.bak' WITH REPLACE,
     MOVE 'QuanLyTiemChung' TO '/var/opt/mssql/data/QuanLyTiemChung.mdf',
     MOVE 'QuanLyTiemChung_log' TO '/var/opt/mssql/data/QuanLyTiemChung_log.ldf'"
  docker compose start backend
  ```

Mở `https://<DOMAIN>`.

### Cập nhật phiên bản mới

```bash
git -C ../../vaccination-management-backend pull
git pull
docker compose up -d --build
```

Dữ liệu nằm trong volume nên không mất khi build lại. Hibernate tự thêm bảng và cột mới. Các thay đổi Hibernate không tự làm được (đổi tên, xóa cột) có script riêng trong `src/main/resources/db/` của backend, chạy bằng `docker compose exec db /opt/mssql-tools18/bin/sqlcmd ...`.

### Lệnh hay dùng

| Lệnh | Việc làm |
| --- | --- |
| `docker compose ps` | Xem trạng thái các service |
| `docker compose logs -f backend` | Xem log backend (tương tự với `frontend`, `caddy`, `db`) |
| `docker compose down` | Dừng hệ thống, giữ dữ liệu. Thêm `-v` thì **xóa luôn database** |
| `docker compose exec db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -Q "BACKUP DATABASE QuanLyTiemChung TO DISK='/var/opt/mssql/backup.bak' WITH INIT"` | Sao lưu database (rồi `docker compose cp db:/var/opt/mssql/backup.bak .` để lấy file ra) |

### Chạy thử trên máy local

Đặt `DOMAIN=localhost` trong `deploy/.env`. Caddy tự cấp chứng chỉ nội bộ cho `https://localhost`, và trình duyệt sẽ cảnh báo chứng chỉ ở lần đầu. Cổng 80 và 443 trên máy phải trống.

Chạy bộ test e2e trên bản Docker này: `npx playwright test --config playwright.docker.config.ts`.

## Deploy thủ công (không dùng Docker)

1. **Build và chạy** trên server có Node.js:

   ```bash
   npm ci
   npm run build
   API_URL=https://api.example.com/api/v1 npm run start   # mặc định cổng 3000, đổi bằng PORT
   ```

   Hoặc deploy lên nền tảng hỗ trợ Next.js, khai báo biến `API_URL` trong phần cấu hình môi trường (Vercel: xem [Deploy lên Vercel + Render + Neon](#deploy-lên-vercel--render--neon)).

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
