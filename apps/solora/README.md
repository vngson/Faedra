# Solora

Todo app trong hệ sinh thái Faedra, triển khai từ thiết kế `solora-v2.html`.

- Công việc: thêm, sửa, xóa/hoàn tác, ưu tiên, ghi chú, ngày hạn, nhãn người phụ trách và ba trạng thái.
- Dự án, tìm kiếm, lọc, danh sách, bảng kéo thả và lịch; responsive, giao diện sáng/tối chung Faedra.
- Lịch định kỳ dùng chung cho Solora và Lịch gia đình Faedra: Nghe tiếng Anh/Học ngữ pháp hằng ngày; Checkin/Checkout/Báo cáo công việc chỉ thứ Hai–thứ Sáu, trừ ngày lễ Việt Nam và ngày nghỉ bù. Theo yêu cầu, không tạo ba việc công việc vào thứ Bảy kể cả ngày làm bù. Lịch nghỉ âm/lễ hoán đổi đã đối chiếu cho 2026–2027; năm sau đó có nhắc chưa cập nhật đầy đủ, vẫn loại cuối tuần và lễ dương lịch. Không tự xóa hay đổi việc đã lưu trước khi áp dụng lịch này.
- Mở Solora ghi nhận việc hôm nay để giữ lịch sử/quá hạn. Lịch tháng tính các lần lặp tương lai (ô gọn hiển thị tối đa ba tên và số việc còn lại); xem lịch không tạo hàng loạt bản ghi. Sửa/hoàn thành/đổi hạn/bỏ việc áp dụng riêng ngày đang chọn, ngoại lệ được lưu trong JSON. Ngày quá khứ chỉ hiển thị lịch sử đã lưu.
- Nguồn lịch nghỉ: [2027](https://xaydungchinhsach.chinhphu.vn/lich-nghi-tet-nghi-le-2027-119261115134738791.htm), [2026](https://xaydungchinhsach.chinhphu.vn/lich-nghi-le-gio-to-hung-vuong-30-4-1-5-quoc-khanh-2-9-nam-2026-119260222115822151.htm), [Tết Dương lịch 2026](https://baochinhphu.vn/thu-tuong-chinh-phu-dong-y-nghi-4-ngay-tet-duong-lich-2026-102251225095413405.htm).
- Trong hệ sinh thái, Solora dùng `FaedraShell` như Perlora/Aucora: sidebar Faedra, nhận diện app và điều hướng ngang dùng chung. Mở từ thẻ ứng dụng hoặc sidebar Faedra ngay trong cùng tab. Thiết kế riêng Solora áp dụng cho nội dung công việc.
- SQLite tại `runtime/solora.sqlite`, khởi đầu không có công việc mẫu. Ghi có kiểm tra revision để tránh mất dữ liệu khi nhiều tab/thiết bị sửa cùng lúc. Khi xung đột, tải lại trang trước khi thử lưu lại.
- `pnpm dev:solora`: standalone tại http://localhost:6173, chỉ loopback. `pnpm family:dev` hoặc `family:build`/`family:start`: `/solora`, dùng đăng nhập chủ Faedra hiện có.
- Tải JSON qua Cài đặt; checkpoint `node scripts/integration-backup.mjs sqlite` tự bao gồm database Solora khi đã được tạo. Không sao chép riêng file SQLite đang WAL.

Nhãn Tôi/Bố/Mẹ chỉ dùng phân loại, chưa phải tài khoản thành viên. Trong chế độ tích hợp, mục Việc cần làm mở Solora; Tổng quan và Lịch gia đình dùng chung công việc Solora. Lần đọc đầu tiên chuyển công việc Home qua API nội bộ đã xác thực (cổng Home 14173), ghi nguyên tử và đánh dấu một lần; giữ nguyên dữ liệu Home cũ để đối chiếu/sao lưu. Nếu Home chưa kết nối được, việc chuyển sẽ thử lại ở lần đọc sau. Đánh dấu chuyển lưu trong SQLite, nên xóa việc ở Solora không làm việc cũ xuất hiện lại. Bản sao JSON Solora chứa công việc/dự án/việc định kỳ; bản sao Faedra cũ vẫn tải riêng, thao tác nhập định dạng cũ chỉ còn ở chế độ standalone. Không tự nhập dữ liệu demo từ LocalStorage.

Kiểm tra: `pnpm test:solora`, `pnpm typecheck:solora`, `pnpm --filter solora build`.
