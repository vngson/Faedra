// Bind only the configured, verified Faedra owner and their already-linked Lexora profile.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { Store } from '../lib/store.ts';
import { enrollStudy4, startPronounsAfterReportedNouns } from '../lib/study4-tutor.ts';
import { accountAuth } from '../lib/auth.ts';
import { createSharedLinks } from '../src/shared-auth.ts';
const root = resolve(import.meta.dirname, '../../..');
const config = JSON.parse(readFileSync(resolve(root, '.test-artifacts/integration/config.json'), 'utf8'));
const links = new DatabaseSync(resolve(root, 'apps/lexora/runtime/faedra-links.sqlite'), { readOnly: true });
const linked = links.prepare('SELECT profile_id,username FROM identity_links WHERE user_id=?').get(config.ownerId);
links.close();
assert.ok(linked || process.argv.includes('--create-profile'), 'Chưa có hồ sơ Lexora liên kết. Hoàn tất liên kết hoặc dùng --create-profile để tạo riêng hồ sơ mới sau khi xác minh email; chưa thay đổi dữ liệu.');
const env = parseEnv(readFileSync(resolve(root, 'apps/perlora/.env'), 'utf8'));
const response = await fetch(env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/admin/users/' + encodeURIComponent(config.ownerId), {
  headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY }, signal: AbortSignal.timeout(20000),
});
assert.ok(response.ok, 'Không xác minh được tài khoản chủ; chưa gắn khóa học.');
const user = await response.json();
assert.equal(user.id, config.ownerId);
assert.equal(user.email?.toLowerCase(), 'sonvo1611@gmail.com', 'Tài khoản chủ khác email đã yêu cầu; chưa gắn khóa học.');
const store = new Store(resolve(root, 'apps/lexora/runtime/lexora.sqlite'), resolve(root, 'apps/lexora'));
try {
  if (linked) {
    assert.ok(store.db.prepare('SELECT 1 FROM accounts WHERE username=? AND profile_id=?').get(linked.username, linked.profile_id), 'Mapping không khớp tài khoản Lexora hiện có.');
    enrollStudy4(store, linked.profile_id, user.email.toLowerCase());
    if (process.argv.includes('--start-pronouns')) startPronounsAfterReportedNouns(store, linked.profile_id);
  } else {
    const username = user.email.toLowerCase();
    assert.ok(!store.db.prepare('SELECT 1 FROM accounts WHERE username=?').get(username), 'Tài khoản Lexora đã tồn tại; liên kết qua đăng nhập, không tự chuyển quyền.');
    const profile = store.transaction(() => {
      const profile = store.createProfile('Sơn · TOEIC cùng Study4', { language: 'en', level: 'pre-a1', goal: 'exam' });
      // Shared Faedra login is the entry point; discard the random legacy password.
      accountAuth(store.db).seed(username, profile.id);
      enrollStudy4(store, profile.id, username);
      if (process.argv.includes('--start-pronouns')) startPronounsAfterReportedNouns(store, profile.id);
      return profile;
    });
    Object.assign(process.env, { FAEDRA_INTEGRATED: '1', FAEDRA_OWNER_ID: config.ownerId, FAEDRA_GATEWAY_KEY: config.gatewayKey, NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY: env.NEXT_PUBLIC_SUPABASE_ANON_KEY });
    const mappings = createSharedLinks(resolve(root, 'apps/lexora/runtime/faedra-links.sqlite'));
    try { mappings.link(config.ownerId, { username, profileId: profile.id }); } finally { mappings.close(); }
  }
  console.log('Đã cập nhật khóa Study4 cho tài khoản đã xác minh. Giữ nguyên tiến độ cũ.');
} finally { store.close(); }
