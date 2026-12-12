'use client';
import type {ReactNode} from 'react';
import {initials} from './initials';

export {initials};

// Wrapper chuẩn cho cụm nút của app trong header Faedra (#faedra-app-tools).
// Thứ tự khuyến nghị: [nút riêng app] · search · language · bell · avatar.
export function WorkspaceTools({children}:{children:ReactNode}) {
  return <div className="faedra-tools">{children}</div>;
}

// Avatar tài khoản dùng chung: hình tròn cùng kích thước ở mọi app, mở Cài đặt Faedra.
// Perlora có menu giàu tính năng hơn (UserAvatar) nhưng kế thừa .faedra-avatar để đồng kích thước.
export function WorkspaceAvatar({email,name,settingsHref='/settings',label}:{email?:string|null;name?:string|null;settingsHref?:string;label?:string}) {
  const text = initials(email);
  const title = name || email || 'Tài khoản';
  return <a className="faedra-avatar" href={settingsHref} title={title} aria-label={label ?? `Tài khoản ${title}`}>
    <span>{text}</span>
  </a>;
}
