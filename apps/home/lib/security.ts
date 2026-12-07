import { requireLocalGateway } from '@faedra/auth/local';
export function requestError(headers: Headers): string | null {
  if(process.env.FAEDRA_INTEGRATED==='1'){
    try { requireLocalGateway(headers); return null; }
    catch { return 'Chỉ chấp nhận yêu cầu từ cổng Faedra.'; }
  }
  const host = headers.get('host');
  if (!host || !/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return 'Host không được phép.';
  if (headers.get('sec-fetch-site') === 'cross-site' || (headers.get('origin') && headers.get('origin') !== `http://${host}`)) return 'Yêu cầu phải đến từ Faedra.';
  return null;
}
