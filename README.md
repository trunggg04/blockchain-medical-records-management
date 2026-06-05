# Blockchain Medical Records Management System 🏥⛓️

Hệ thống quản lý hồ sơ bệnh án số hóa ứng dụng nguyên lý Blockchain nội bộ, bảo mật, minh bạch và có khả năng phát hiện sửa đổi dữ liệu trái phép tức thì. Dự án được phát triển theo mô hình full-stack tích hợp cao giữa **React (Vite)** ở mặt tiền và **Express.js (Node.js)** ở hậu viện.

---

## 🌟 ĐẶC ĐIỂM NỔI BẬT KHÁC BIỆT

*   **Không phụ thuộc bên thứ ba**: Zero API Keys, không cần ví MetaMask, không tốn tài nguyên trên các dịch vụ rườm rà như Infura hay Alchemy.
*   **Sổ cái phân mạch cục bộ**: Hệ thống tự vận hành một Blockchain riêng bọc quanh dữ liệu lâm sàng thô, liên kết cơ học các bản ghi qua hàm băm `SHA255`.
*   **Cơ giới bảo mật tối ưu**: Tích hợp xác thực phân quyền dựa trên vai trò (**Role-based Access Control**) bằng chữ ký số JSON Web Tokens (JWT) kết hợp hashing mật khẩu bằng `bcryptjs`.
*   **Trình giả lập tấn công (Tamper Deck)**: Cho phép quản trị viên "hack" trực tiếp vào cơ sở dữ liệu vật lý và quan sát ngay lập tức cách bộ kiểm duyệt logic phá án và hô lớn cảnh báo "INVALID".

---

## 🏗️ CẤU TRÚC THƯ MỤC DỰ ÁN

Hệ thống được tổ chức thống nhất, gọn gàng, tránh các file cồng kềnh:

```bash
root/
├── data/                    # Thư mục lưu trữ database file-backed bền vững
│   └── db.json              # Cơ sở dữ liệu mẫu & trạng thái chuỗi Blockchain
├── src/
│   ├── blockchain/          # Logics lõi xử lý khối băm SHA256
│   │   └── blockchain.ts
│   ├── db/                  # Driver kết nối và thao tác dữ liệu
│   │   └── db.ts
│   ├── components/          # Giao diện UI tuần hoàn (Sidebar, Header)
│   ├── pages/               # Bộ điều khiển các phân trang màn hình chính
│   │   ├── Dashboard.tsx    # Telemetry biểu thị trạng thái
│   │   ├── Patients.tsx     # CRUD danh mục người bệnh
│   │   ├── MedicalRecords.tsx # Biên soạn, đóng gói hồ sơ bệnh án
│   │   ├── VerifyRecord.tsx # Trung tâm Audit & Giả lập Hack
│   │   ├── BlockchainExplorer.tsx # Explorer giải mã metadata khối
│   │   ├── Login.tsx        # Cổng đăng nhập nhanh
│   │   └── Register.tsx     # Cổng đăng ký phân vai
│   ├── App.tsx              # Bản đồ định tuyến React Router
│   ├── index.css            # Custom theme Tailwind CSS
│   ├── types.ts             # Đồng bộ hóa định nghĩa TypeScript
│   └── main.tsx
├── server.ts                # Server API chính Express + Vite Middleware
├── package.json             # Scripts chạy dev và biên dịch production
├── tsconfig.json
└── vite.config.ts
```

---

## 📂 KIẾN TRÚC BLOCKCHAIN

Mỗi khối bệnh án đóng gói chứa đựng các thông số cơ quản:
```json
{
  "index": 1,
  "timestamp": "2026-06-05T17:00:00.000Z",
  "data": {
    "recordId": "rec-01",
    "patientId": "p-01",
    "patientName": "Nguyễn Văn An",
    "diagnosis": "Trào ngược dạ dày...",
    "prescription": "Esomeprazole 40mg...",
    "testResult": "HP Âm tính...",
    "notes": "Tránh ăn cay...",
    "timestamp": "2026-06-05T17:00:00.000Z"
  },
  "previousHash": "0000000abc...",
  "hash": "0af812423bb0..."
}
```

Hàm băm SHA256 liên kết được tính toán như sau:
`SHA256(index + timestamp + JSON.stringify(data) + previousHash)`

Nếu bất cứ trường thuộc tính nào như `diagnosis` hay `notes` trong cơ sở dữ liệu bị hacker chỉnh sửa trực tiếp (vượt mặt Blockchain Server), trình chạy đối soát `validateChain` sẽ lập tức phát hiện mã băm ròng của khối không trùng khớp với dữ liệu gốc, đánh sập trạng thái chuỗi thành **INVALID**.

---

## 💻 HƯỚNG DẪN CHẠY LOCAL (LOCAL SETUP)

Hệ thống đã có sẵn dữ liệu mẫu đầy đủ để chạy thử nghiệm cực nhanh:

### Bước 1: Clone và Cài đặt thư viện
```bash
# Cài đặt toàn bộ các thư viện Node.js và React
npm install
```

### Bước 2: Chạy ở chế độ phát triển (Development)
```bash
# Chạy Express backend cùng Vite phía Client đồng thời
npm run dev
```
Sau khi khởi chạy thành công, truy cập vào: [http://localhost:3000](http://localhost:3000).

---

## 🧪 GIÀY TÀI KHOẢN ĐĂNG NHẬP NHANH (QUICK ACCESS SESSIONS)

Để việc kiểm tra chấm bài hoặc trải nghiệm suôn sẻ, sảnh đăng nhập cung cấp các bảng bấm Đăng Nhập Nhanh:
1.  **Quản trị viên (Admin)**: `admin@blockchainmedical.vn` / `admin123`
2.  **Bác sĩ chuyên khoa**: `doctor_hung@blockchainmedical.vn` / `doctor123`
3.  **Bệnh nhân mẫu**: `patient_an@blockchainmedical.vn` / `patient123`

---

## 🚀 HƯỚNG DẪN DEPLOY TRÊN RENDER (RENDER DEPLOYMENT GUIDE)

Render hỗ trợ triển khai hệ thống fullstack Express + Vite cực kỳ dễ dàng qua các thiết lập cấu hình sau:

1.  **Tạo Web Service mới**: Kết nối GitHub chứa source code dự án vào Render.
2.  **Cấu hình Build Command**:
    ```bash
    npm run build
    ```
    *(Script build này đã được thiết kế sẵn để chạy song song: `vite build` dịch frontend ra thư mục tĩnh tĩnh tĩnh `dist`, và `esbuild server.ts --bundle` đóng gói toàn bộ backend thành `dist/server.cjs` cực gọn).*
3.  **Cấu hình Start Command**:
    ```bash
    npm run start
    ```
    *(Chạy trực tiếp bundle CommonJS của Node bằng lệnh `node dist/server.cjs` siêu tốc).*
4.  **Cấu hình Environment Variables (Biến Môi Trường)**:
    *   `NODE_ENV`: `production`
    *   `JWT_SECRET`: `dat-mat-khau-bi-mat-cua-ban` (Tùy chọn)

Vì Render miễn phí có đặc tính ổ đĩa transient (xóa trắng file khi khởi động lại), dữ liệu lưu trong dự án `data/db.json` sẽ tự phục hồi về dữ liệu mẫu ban đầu sau mỗi lần ứng dụng khởi động lại, đây là tính năng tuyệt vời giúp ứng dụng demo của bạn luôn luôn sạch sẽ!

---

## 🔒 BẢO MẬT & PHÂN QUYỀN (RBAC)

*   **Bác sĩ (Doctor)**: Được phép thêm bệnh nhân cơ bản, soạn và đóng gói hồ sơ bệnh lý mới, kiểm tra audit.
*   **Bệnh nhân (Patient)**: Chỉ được phép đăng ký và đăng nhập để đọc hồ sơ của chính bản thân mình (bảo mật quyền riêng tư cá nhân).
*   **Quản trị viên (Admin)**: Được toàn quyền can thiệp hệ thống, duyệt mọi chỉ mục, xóa bệnh nhân trái luật, khôi phục DB về mẫu thô ban đầu.
