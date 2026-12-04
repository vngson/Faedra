# Truy cập Lexora qua mạng gia đình

LAN là chế độ mặc định: chạy `npm start`, `npm run dev` hoặc `node server.mjs` là server lắng nghe **0.0.0.0:5173**, không cần thêm `--lan`. Lệnh `npm run lan` vẫn dùng được. Server in địa chỉ `LAN: http://<IP-máy-chủ>:5173`; thiết bị khác mở địa chỉ này. Không nhập `0.0.0.0` làm địa chỉ của máy chủ trên điện thoại. Đổi Wi-Fi/DHCP không cần sửa source hoặc liệt kê lại từng subnet. Khi chủ động muốn chỉ mở trên máy chủ, dùng `npm run local` hoặc `node server.mjs --local` để nghe `127.0.0.1`.

## Mạng được chấp nhận

Theo yêu cầu ngày2026-11-30, ứng dụng cho phép các peer IPv4 thuộc mạng riêng10.0.0.0/8,172.16.0.0/12,192.168.0.0/16 vàlocalhost. Máy192.168.3.x có thể truy cập máy192.168.1.x nếu router định tuyến được; không còn buộc cả hai cùng/24. Host vẫn phải là IP private hiện tại của máy hoặc localhost, đúngport; giữ kiểm Origin/cross-site và không tin X-Forwarded-For. Không mở peerpublic/Tailscale100.x/link-local169.254.x.

`0.0.0.0` là địa chỉ lắng nghe, không tự cấu hình router. GuestWi-Fi/APisolation, NAT của router phụ hoặc router chặn đường đi vẫn có thể ngăn truy cập. Không đổi subnetmask Windows hoặc bậtDMZ để xử lý việc này.

## Firewall

Rule Lexora-Family-LAN-TCP-5173: inboundAllow, TCP5173, đúngbinaryNode, interfaceWi-Fi, profilePrivate/Public, LocalAddressAny, RemoteAddress10/8 +172.16/12 +192.168/16, edgeTraversalBlock. Đã áp dụng quaUAC và đọc lại rule xác minh. Không tắt firewall, không mở port trên routerWAN. Nếu đổiNode hoặc têninterface, chạy lại từ PowerShell Administrator trong thư mục dự án:

```powershell
.\scripts\enable-lan.ps1 -NodePath "$env:LOCALAPPDATA\Author Software\nvm\installs\v24.22.0\node.exe"
```

Dùng cápEthernet cần rule đúnginterface thay vìWi-Fi; có thể dùng tham số `-InterfaceAlias 'Ethernet'`. Không tự thay cấu hình router khi chuyển mạng.

## Đăng nhập và dữ liệu

- Account `sonvn` gắn hồ sơsonvn, mặc định tiếngAnh/Pre-A1.
- Account `aiky` gắn hồ sơái kỷ, mặc định tiếngTrung/Pinyin.
- Mật khẩu đã bàn giao riêng trong chat; không ghi vào source/tài liệu. Không còn mãgiađình dùng chung.
- Mỗiaccount chỉ thấy/sửa tiến độ hồ sơ của mình. Session12giờ, cookieHttpOnly/SameSiteStrict; Đăng xuất trong Cài đặt học tập thu hồi phiên.
- SQLite trên máy chủ giữ salt+scrypt hash, không lưu passwordrõ. BackupJSON chỉ xuất tiến độ hồ sơ đang đăng nhập, không gồm account/session.
- Các hồ sơ cũ còn nguyên trongSQLite; thao tácrestore/migration/tạohồsơ không mở cho account học. `npm run seed:accounts` chỉ tạo lần đầu, chạy lại không đổi mật khẩu hoặc tiến độ. Chưa có UI đổi/quênmậtkhẩu.

HTTP LAN chưa mã hóa đường truyền; chỉ dùng mạng gia đình tin cậy. Không cấu hình truy cậpInternet công cộng bằng mật khẩu gia đình đơn giản.

## Xác minh

Đã kiểm listener0.0.0.0:5173, firewall phạm vi trên, testpeer192.168.3.44đượcchấpnhận/HostIPcũbịloại, auth/chặnđọchéoprofile. IP đo tại lần cập nhật:192.168.34.100; đây không là cấu hình cố định. Chưa thử lại từ thiết bị thật khác subnet sau bản sửa; không tuyên bố firewall tự vượtNAT.
