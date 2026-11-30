# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Hà Thị Minh Trang
- **Lớp:** K24-CNTT2
- **Link repository:** https://github.com/mtrangcp/K24-CNTT2_Frontend_DanhGiaNangLuc.git
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 8827c9d
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

> Bản ôn luyện Đề 04 có hỗ trợ AI. Kết quả dưới đây ghi theo các ca kiểm thử trên máy.

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Dùng hook mẫu trên bảng thử nghiệm và chạy mock API ở chế độ `cham`.
2. Nhập `noi`, đợi thấy request đã gửi.
3. Trước khi `noi` trả về, đổi từ khoá thành `dao`.

```

Kết quả hiển thị:

```text
Bảng hiện kết quả Dao trước. Khi request `noi` trả về, dòng đầu đổi thành Bộ nồi 3 chiếc Pro (NOC00106), dù ô tìm kiếm vẫn là `dao`.

```

Kết quả đúng:

```text
Bảng tiếp tục hiển thị các kết quả khớp với `dao`.

```

#### b) Vì sao hook hiển thị sai

Hook mẫu giữ cả hai request hoạt động. Phản hồi `noi` đến sau nên gọi `setData` và `setTotal` sau phản hồi `dao`, ghi đè danh sách mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI                                                 | Đoạn mã hoặc ý AI đưa ra (file)                                      | Quyết định (giữ/sửa/loại bỏ) | Lý do                                                                                | Bằng chứng kiểm chứng (chạy thử gì, kết quả)                                             |
| --- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| 1   | Đọc `de4.md`, hoàn thiện các mục còn thiếu, kiểm thử và cập nhật báo cáo. | `ProductListPage.jsx`, `useSearchDebounce.js`, `useProductSearch.js` | Giữ                          | Dùng URL cho bộ lọc và trang, debounce 450 ms, huỷ request cũ qua `AbortController`. | 5 ca tích hợp đạt. Sau khi đổi `noi` sang `dao`, log mock xác nhận request `noi` bị huỷ. |

## Ghi chú (không tính điểm)

- Từ khoá được cắt khoảng trắng đầu và cuối. Chuỗi chỉ có khoảng trắng được coi là từ khoá rỗng.
- `page=-3` được đưa về 1. `page=999` được đưa về trang cuối sau khi API trả `total`.
