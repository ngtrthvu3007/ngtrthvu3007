# Thiết kế hệ thống thevudev.site

Trạng thái: **nháp, chờ Vũ duyệt.** Chưa có code. Giao diện nằm ở [DESIGN.md](../DESIGN.md) và cũng chưa chốt.

## Mục tiêu

- Một kênh: bài viết mới, dự án đang làm, thông báo, cách liên hệ.
- Chỉ một người quản lý, đăng bài từ trình duyệt, kể cả trên điện thoại, không cần đụng code.
- Gần như không tốn tiền, ít thứ phải trông coi.
- Link của 29 bài cũ, RSS và CV không được gãy.

## Tổng quan

```
Người xem ──► CDN, trang dựng sẵn
Vũ ─────────► /admin, đăng nhập GitHub ──► S3 ──► dựng lại đúng trang vừa sửa
Form ───────► kiểm tra, chống spam ──────► email vào hộp thư của Vũ
```

| Phần | Chọn |
|---|---|
| Web | Next.js 16.2 trở lên, TypeScript, một app duy nhất |
| Chạy ở | Amplify Hosting, gói Basic 0$, vùng Tokyo |
| Nội dung và ảnh | Một bucket S3 riêng tư, bật lưu phiên bản cũ |
| Đăng nhập | GitHub, chỉ nhận đúng một tài khoản |
| Giao diện admin | antd, chỉ tải trong `/admin` |
| Email từ form | Amazon SES |

## Vì sao không dùng database

Kế hoạch trước dùng Postgres của Amplify. Tài liệu AWS cho thấy gói 0$ không hợp với site này:

- Backend không dùng 7 ngày sẽ bị dừng và **không tự chạy lại**, phải gõ lệnh rồi chờ vài phút. Bài viết ra cách nhau 1 đến 2 tuần, nên gần như lần nào đăng cũng gặp.
- Gói 0$ **không khôi phục được dữ liệu** khi lỡ xoá. Muốn có phải trả 20$/tháng.
- Đăng nhập của Amplify nằm trong chính database đó, nên cũng dừng theo.

Nội dung ở đây chỉ là vài chục bài do một người sửa. S3 không bị dừng, giữ lại bản cũ mỗi lần lưu, và giá vài cent mỗi tháng.

Khi nào cần database: bình luận, tài khoản người đọc, thống kê riêng, hoặc tới vài trăm bài. Phần đọc ghi nội dung gom vào một file để lúc đó chỉ thay một chỗ.

## Nội dung trong S3

```
content/notes/<slug>.json       một bài một file
content/projects.json           danh sách, theo thứ tự hiển thị
content/announcements.json
media/<năm>/<tên>.webp
```

- **Bài viết:** `title`, `summary`, `topics`, `body`, `format` (`md` hoặc `html`), `status` (`draft` hoặc `published`), `publishedAt`, `updatedAt`.
- **Dự án:** `slug`, `name`, `summary`, `body`, `logo`, `cover`, `status`, `version`, `links`.
- **Thông báo:** `title`, `body`, `publishedAt`.

Bản thử (preview) và bản thật dùng hai bucket khác nhau.

## Trang

| Đường dẫn | Ghi chú |
|---|---|
| `/` | Homepage |
| `/writing/`, `/writing/?tag=…` | Danh sách, lọc theo chủ đề |
| `/writing/<slug>.html` | Giữ đúng dạng link cũ, bài mới cũng vậy |
| `/projects/<slug>` | Một trang mỗi dự án |
| `/announcements` | |
| `/feed.xml`, `/sitemap.xml` | Giữ địa chỉ và mã từng bài để máy đọc RSS không báo lại bài cũ |
| `/media/…` | Ảnh từ S3, CDN giữ lại |
| `/admin/…` | Không cho Google lập chỉ mục |

Trang công khai dựng sẵn. Bấm Publish thì chỉ dựng lại bài đó, homepage, danh sách, RSS và sitemap.

## Admin

- Bài viết: soạn Markdown, xem trước đúng giao diện thật, kéo ảnh vào, lưu nháp, đăng, gỡ.
- Dự án: sửa, đổi thứ tự. Thông báo: viết, gỡ.
- Không làm: nhiều người dùng, phân quyền, hẹn giờ đăng.

## Bảo mật

- Đăng nhập GitHub, so **mã số** tài khoản chứ không so tên. Người khác đăng nhập đều bị từ chối. Bật xác thực hai lớp trên GitHub.
- Mỗi thao tác ghi đều tự kiểm tra đăng nhập ở server. Đường dẫn ẩn không được tính là bảo vệ.
- Bucket không công khai. Khoá bí mật nằm trong biến môi trường của Amplify.
- Chỉ nhận file ảnh, có giới hạn dung lượng, đặt lại tên khi lưu.

## Form liên hệ

Tin nhắn gửi thẳng vào email, bấm trả lời là tới người gửi. Không có hộp thư trong admin, để khỏi phải giữ dữ liệu cá nhân của người khác.

- Bỏ khoảng trắng thừa, kiểm tra độ dài và email ở cả trình duyệt lẫn server.
- Chống spam: ô bẫy ẩn và giới hạn số lần gửi theo IP. Nếu spam vẫn lọt mới thêm captcha.
- Gửi lỗi thì giữ nguyên chữ đã gõ và hiện địa chỉ email.

## Chuyển 29 bài cũ

- Giữ nguyên HTML của từng bài (`format: html`). Trong bài có sơ đồ SVG, bảng và khối riêng, đổi sang Markdown dễ hỏng.
- Bài mới viết bằng Markdown.
- Site cũ nền tối, site mới nền sáng: phải xem lại màu từng sơ đồ và khối code.
- Chép theo: ảnh chia sẻ `/img/og/`, CV và các file PDF chứng chỉ.

## Chi phí

Amplify 0$, S3 và SES vài cent, DNS khoảng 0,5$ nếu dùng Route 53. Vượt 1 triệu request hoặc 100 GB trong tháng thì site ngừng hiển thị đến kỳ sau, không tự tính thêm tiền.

## Thứ tự làm

1. **Thử trên Amplify** với một trang trống. Phải đạt cả bốn:
   - Đăng nhập GitHub chạy mà không cần database, tài khoản lạ bị từ chối.
   - Lưu vào S3 rồi trang công khai đổi theo.
   - Link kết thúc bằng `.html` mở đúng.
   - SES gửi được từ Amplify.
2. Phần đọc ghi nội dung và nhập 29 bài cũ.
3. Admin.
4. Trang công khai, sau khi chốt layout.
5. Form.
6. Chuyển tên miền. Site cũ giữ nguyên để quay lại được. Dự kiến gián đoạn vài phút.

## Kiểm tra trước khi chuyển tên miền

- Cả 29 link cũ, RSS, sitemap và CV mở được.
- Tài khoản GitHub khác không vào được admin, và không gọi được thao tác ghi.
- Đăng, sửa, gỡ một bài từ điện thoại.
- Khôi phục được một bài từ phiên bản cũ trong S3.

## Nguồn

- [Giá và giới hạn](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html), [khi backend bị dừng](https://docs.aws.amazon.com/amplify/latest/userguide/backend-capacity.html), [sao lưu](https://docs.aws.amazon.com/amplify/latest/userguide/backend-backups.html)
- [Next.js trên Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-supported-features.html), [S3](https://docs.aws.amazon.com/amplify/latest/userguide/integrations-amazon-s3.html), [quyền và SES](https://docs.aws.amazon.com/amplify/latest/userguide/add-IAM-roles.html)
