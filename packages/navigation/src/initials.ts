// Chữ cái đầu của email làm avatar (uppercase, fallback '?'). Tách khỏi tools.tsx (JSX)
// để test thuần Node không cần cấu hình TSX.
export function initials(email?: string | null): string {
  const local = (email ?? '').split('@')[0] ?? '';
  return (local[0] ?? '?').toUpperCase();
}
