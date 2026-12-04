export function requestError(headers: Headers): string | null {
  const host = headers.get('host');
  if (!host || !/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return 'Host không được phép.';
  if (headers.get('sec-fetch-site') === 'cross-site' || (headers.get('origin') && headers.get('origin') !== `http://${host}`)) return 'Yêu cầu phải đến từ Faedra.';
  return null;
}
