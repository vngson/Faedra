# Nodora

Todo app trong hệ sinh thái Faedra, triển khai từ thiết kế `nodora-v2.html`.

- Công việc: thêm, sửa, xóa/hoàn tác, ưu tiên, ghi chú, ngày hạn, nhãn người phụ trách và ba trạng thái.
- Dự án, tìm kiếm, lọc, danh sách, bảng kéo thả và lịch; responsive, giao diện sáng/tối chung Faedra.
- Trong hệ sinh thái, Nodora dùng `FaedraShell` như Perlora/Lexora: sidebar Faedra, nhận diện app và điều hướng ngang dùng chung. Mở từ thẻ ứng dụng hoặc sidebar Faedra ngay trong cùng tab. Thiết kế riêng Nodora áp dụng cho nội dung công việc.
- SQLite tại `runtime/nodora.sqlite`, khởi đầu không có công việc mẫu. Ghi có kiểm tra revision để tránh mất dữ liệu khi nhiều tab/thiết bị sửa cùng lúc. Khi xung đột, tải lại trang trước khi thử lưu lại.
- `pnpm dev:nodora`: standalone tại http://localhost:6173, chỉ loopback. `pnpm family:dev` hoặc `family:build`/`family:start`: `/nodora`, dùng đăng nhập chủ Faedra hiện có.
- Tải JSON qua Cài đặt; checkpoint `node scripts/integration-backup.mjs sqlite` tự bao gồm database Nodora khi đã được tạo. Không sao chép riêng file SQLite đang WAL.

Nhãn Tôi/Bố/Mẹ chỉ dùng phân loại, chưa phải tài khoản thành viên. Công việc Home hiện có giữ dữ liệu riêng; chưa tự chuyển/gộp vào Nodora. Không tự nhập dữ liệu demo từ LocalStorage.

Kiểm tra: `pnpm test:nodora`, `pnpm typecheck:nodora`, `pnpm --filter nodora build`.
