// Browser identity and routes are registered here for every first-party app.
export const applications = [
  {id:'home',prefix:'',href:'/',label:'Faedra',purpose:'Hệ sinh thái gia đình',shortPurpose:'Faedra',image:'/assets/reference-12e5fe163e82.webp',standaloneIcon:'/assets/favicon.svg',port:14173,legacyPort:4173,defaultScreen:'home',localized:false,
    screens:{home:'Tổng quan',calendar:'Lịch gia đình',tasks:'Việc cần làm',health:'Sức khỏe',kitchen:'Bếp & mua sắm',house:'Nhà cửa',family:'Thành viên',memories:'Kỷ niệm',documents:'Giấy tờ',vehicle:'Phương tiện',goals:'Mục tiêu',apps:'Ứng dụng',settings:'Cài đặt',more:'Tiện ích'},details:[]},
  {id:'perlora',prefix:'/perlora',href:'/perlora/vi/dashboard',label:'Perlora',purpose:'Tài chính cá nhân',shortPurpose:'Tài chính',image:'/assets/perlora-emblem.webp',standaloneIcon:'/favicon.svg',port:13456,legacyPort:3456,defaultScreen:'dashboard',localized:true,
    screens:{dashboard:'Tổng quan',transactions:'Giao dịch',accounts:'Tài khoản',budgets:'Ngân sách',categories:'Danh mục',recurring:'Định kỳ',settings:'Cài đặt',login:'Đăng nhập',signup:'Đăng ký','forgot-password':'Quên mật khẩu','verify-otp':'Xác minh','check-email':'Kiểm tra email','account-deleted':'Tài khoản đã xóa',privacy:'Quyền riêng tư',terms:'Điều khoản',error:'Có lỗi xảy ra'},details:['accounts']},
  {id:'lexora',prefix:'/lexora',href:'/lexora',label:'Lexora',purpose:'Học ngoại ngữ',shortPurpose:'Ngoại ngữ',image:'/assets/lexora-emblem.webp',standaloneIcon:'/assets/favicon.svg',port:15173,legacyPort:5173,defaultScreen:'home',localized:false,
    screens:{home:'Học mỗi ngày',practice:'Luyện tập',resources:'Bài học',notebook:'Sổ tay của tôi',progress:'Tiến bộ',study4:'Học cùng Study4',path:'Lộ trình học',review:'Ôn tập hôm nay',library:'Tra cứu và ôn bài','open-courses':'Sách và bài nghe',lesson:'Bài luyện',login:'Đăng nhập'},details:['resources']},
  {id:'nodora',prefix:'/nodora',href:'/nodora',label:'Nodora',purpose:'Quản lý công việc',shortPurpose:'Công việc',image:'/assets/nodora-emblem.webp',standaloneIcon:'/assets/favicon.svg',port:16173,legacyPort:6173,defaultScreen:'today',localized:false,
    screens:{today:'Hôm nay',inbox:'Tất cả công việc',upcoming:'Sắp tới',overdue:'Quá hạn',done:'Hoàn thành',projects:'Dự án'},details:['projects']},
] as const;
export type ApplicationId=typeof applications[number]['id'];
export const childApplications=applications.filter(app=>app.id!=='home');
export function application(id:string){const app=applications.find(app=>app.id===id);if(!app)throw Error('Unknown application: '+id);return app;}
