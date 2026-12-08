# URL, tên tab và favicon của Faedra

Nguồn cấu hình chung: `packages/navigation/src/apps.ts`. Mọi app nội bộ khai báo ID, prefix, trang vào, tên thương hiệu, mục đích, logo, cổng upstream, màn hình hợp lệ và màn hình có trang chi tiết ở đây. Không khai báo URL/tiêu đề/favicon riêng trong từng app hoặc dùng cổng upstream làm link điều hướng.

## Quy ước

- Giữ cổng công khai `http://localhost:4173` (hoặc IP LAN cùng cổng).
- Faedra ở `/`, các màn hình như `/tasks`, `/family`, `/settings`.
- App con ở `/{app}`; ví dụ `/lexora/practice`, `/lexora/notebook`, `/lexora/resources/en-found-01`.
- App có nhiều ngôn ngữ dùng `/{app}/{locale}/{screen}`. Perlora giữ `/perlora/vi/dashboard`, `/perlora/en/transactions` và route chi tiết hiện có.
- Tên tab: `Màn hình · App | Faedra`. Riêng Faedra: `Màn hình · Faedra`. Lexora dùng tên bài đang mở khi có bài cụ thể; Perlora cập nhật theo route khi điều hướng client.
- Favicon của app tích hợp: `/branding/{app}/icon.svg?v={brandVersion}`. Route công khai chỉ trả logo đã đăng ký, không nhận đường dẫn file từ người dùng. SVG bọc logo WebP local bằng cùng nền trắng bo góc và khoảng đệm; giữ nguyên logo, không tải font/icon hay dịch vụ bên ngoài. Tăng `brandVersion` trong `browser.ts` khi đổi logo để làm mới cache trình duyệt.
- Standalone dùng logo local của chính app; metadata tự thêm base path phù hợp cho bản tích hợp. Không duy trì thêm file metadata `app/icon.png`/`app/favicon.ico` cạnh cấu hình chung vì Next ưu tiên chúng hơn cấu hình.

## Hợp đồng tích hợp app mới

1. Tạo workspace app và khai báo một entry trong `applications`; ID/prefix/cổng phải duy nhất. Prefix không được trùng các màn hình gốc của Faedra, `/auth`, `/api`, `/_next` hoặc `/branding`.
2. Đặt logo ở `apps/home/public/assets/` và chỉ định `image`; app standalone cung cấp `standaloneIcon`. `href` phải đúng URL do `screenUrl()` tạo cho màn hình mặc định.
3. Root layout dùng `browserMetadata()` và `titleForPath()` từ `@faedra/navigation/browser`. App có client routing phải cập nhật tên tab khi route đổi. Next app cấu hình `basePath` theo prefix trong bản tích hợp và `.next-faedra` làm thư mục build riêng.
4. App có router riêng dùng `screenUrl()` cho href, `installScreenNavigation()` và `navigateScreen()` cho History API; server phải nhận được đường dẫn sâu khi tải lại. Không dùng hash làm route mới, không biến các anchor nội dung như `#main` thành màn hình.
5. Gateway và launcher Next đọc app/cổng từ registry. Runtime đặc biệt như Lexora cần adapter server tương ứng; xác thực và kiểm tra gateway/cùng nguồn vẫn bắt buộc. Đăng ký app không cấp quyền truy cập dữ liệu và không tự tạo tài khoản.
6. Chạy test navigation, favicon, gateway, quyền truy cập và kiểm thử production của app. Kiểm URL trực tiếp, Back/Forward, reload, favicon và tên tab trên desktop/mobile trước khi phát hành.

Link `/#tasks` và `/lexora#practice` cũ vẫn đọc được và được thay bằng URL sạch khi ứng dụng mở. Các hash là anchor nội dung được giữ nguyên. API, tài nguyên audio/PDF, quyền đăng nhập và tiến độ SQLite không đổi.

Kiểm chứng trình duyệt thực tế trong chat hiện bị chặn bởi kết nối browser không khả dụng. Test route/metadata/HTTP không thay thế kiểm tra favicon và Back/Forward trực quan trên trình duyệt thật.

## Kiểm chứng ngày 08/12/2026

- Build tích hợp Home, Perlora, Lexora và standalone Perlora/Lexora đạt; typecheck cả ba app và hai package chung đạt.
- Test danh mục URL/title, lịch sử Back/Forward và link hash cũ đạt; 36 test hệ thống, 4 test Home (gồm favicon), 64 test Lexora, 30 test Perlora liên quan navigation/locale/auth và 3 test Next production đạt.
- HTTP thật trên cổng 4173 xác nhận ba favicon đúng logo/MIME, app không đăng ký trả 404, URL màn hình mới đi đúng app và redirect đăng nhập giữ đường dẫn. HTML trang đăng nhập Faedra/Perlora standalone có đúng title/favicon. Next fixture xác nhận tải trực tiếp năm đường dẫn Lexora, title/icon và href không dùng hash.
- Không chỉnh hồ sơ hoặc dữ liệu học/tài chính thật. Chưa xác minh trực quan thanh địa chỉ, Back/Forward và favicon trên trình duyệt thật do browser của chat không khả dụng.


Sidebar hệ sinh thái dùng chung `FaedraSidebar` ở Home và mọi app con. Cùng nhóm mục, typography, logo, chiều rộng theo breakpoint, hover/active và vị trí Cài đặt; chỉ đích đang chọn thay đổi. Danh sách liên kết lấy từ Home hiện có (app con đọc API cùng nguồn, có xác thực), giữ liên kết tùy chỉnh và trạng thái đã gỡ app. Khi chưa tải được danh sách, dùng các app mặc định đã đăng ký. Trang Home vẫn giữ nội dung, điều hướng và tác vụ riêng bên phải.

Tạo lại favicon standalone bằng `node scripts/browser-icons.mjs` sau khi đổi logo. App Next mới mặc định đặt file trong `public/`; runtime assets riêng như Lexora cần adapter đường dẫn tương ứng trong script. Route favicon chung dùng trực tiếp cùng hàm `framedFavicon()` nên không lệch khung với standalone.

Kiểm chứng đồng bộ sidebar/favicon: 9 test sidebar Perlora (gồm so markup ba app sau khi bỏ duy nhất aria-current), test giữ liên kết tùy chỉnh/active Home, test registry/favicon/history và 4 test Home đạt. Năm build production đạt. HTTP trên 4173, 5173 và 3456 xác nhận metadata trỏ favicon SVG phiên bản mới, cùng khung trắng bo góc và nguyên logo nguồn; không phát sinh request tài nguyên ngoài. Bộ Next production đạt sau khi cập nhật kỳ vọng SVG. Trình duyệt chat vẫn không khả dụng, nên chưa có ảnh đối chiếu trực quan bản chạy cuối.

## Giao diện sáng/tối dùng chung

Mọi root layout dùng `ThemeProvider` từ `@faedra/navigation/theme`, import `@faedra/navigation/theme.css`, đặt `data-faedra-theme-app` trên `<html>` và `suppressHydrationWarning`. Provider dùng `next-themes` đã có, gắn lớp `light`/`dark`, hỗ trợ Sáng / Tối / Theo hệ thống và giữ key `localStorage.theme` của Perlora. Script chạy trước hydration để tránh nháy màu; thay đổi hệ điều hành và tab khác được next-themes đồng bộ. Không tạo provider lồng nhau hoặc key riêng cho app mới.

`FaedraShell` cung cấp nút `ThemeToggle` trong topbar; Home dùng cùng component. App con tích hợp bỏ nút riêng để chỉ có một nút điều khiển. Perlora giữ bảng màu tối hiện có; shell, Home và Lexora dùng bảng màu tối chung, giữ hoa văn và màu thương hiệu sidebar. App mới bổ sung ánh xạ bề mặt theo cùng palette, giữ trạng thái đúng/sai, hover và focus.

Lựa chọn lưu trên trình duyệt, dùng chung cho các app cùng origin `localhost:4173`; không lưu vào SQLite hay hồ sơ tài khoản. Máy hoặc trình duyệt khác và các cổng standalone có vùng lưu riêng theo cơ chế của trình duyệt.
