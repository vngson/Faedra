import { spawn, spawnSync } from 'node:child_process';
import { readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect } from 'node:net';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(resolve(root, 'ecosystem.json'), 'utf8'));
const children = new Set();
const listening = port => new Promise(resolve => {
  const socket = connect({ host: '127.0.0.1', port });
  const finish = result => { socket.destroy(); resolve(result); };
  socket.setTimeout(800);
  socket.once('connect', () => finish(true)); socket.once('error', () => finish(false)); socket.once('timeout', () => finish(false));
});
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (process.platform === 'win32' && child.pid) spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
    else child.kill('SIGTERM');
  }
}
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, stop);
const homeCommand = ['node', 'node_modules/next/dist/bin/next', ...(process.argv.includes('--home-production') ? ['start'] : ['dev', '--webpack']), '--hostname', '127.0.0.1'];
const faedraPort = Number(process.env.PORT || 4173);
for (const entry of [{ id: 'faedra', name: 'Faedra', directory: 'apps/home', port: faedraPort, command: homeCommand }, ...config.apps]) {
  const app = { ...entry, port: Number(process.env[`${entry.id.toUpperCase()}_PORT`] || entry.port) };
  if (!Number.isInteger(app.port) || app.port < 1024 || app.port > 65535 || !Array.isArray(app.command) || app.command.length < 2 || app.command.some(arg => typeof arg !== 'string')) { console.error('Cấu hình ứng dụng không hợp lệ:', app.id); process.exitCode = 1; continue; }
  if (await listening(app.port)) { console.log(`[${app.name}] Cổng ${app.port} đang được dùng; giữ tiến trình hiện có. Kiểm tra đúng ứng dụng tại http://localhost:${app.port}`); continue; }
  const cwd = resolve(root, app.directory);
  try { await access(cwd); } catch { console.error(`[${app.name}] Chưa tìm thấy thư mục: ${cwd}`); process.exitCode = 1; continue; }
  if (stopping) break;
  const [program, ...args] = app.command;
  const child = spawn(program === 'node' ? process.execPath : program, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PORT: String(app.port) } });
  children.add(child);
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => process.stdout.write(`[${app.name}] ${data}`));
  child.on('error', error => { console.error(`[${app.name}] ${error.message}`); process.exitCode = 1; });
  child.on('exit', code => { children.delete(child); console.log(`[${app.name}] Đã dừng (${code ?? 'signal'}).`); if (code && !stopping) process.exitCode = 1; });
  console.log(`[${app.name}] Đang khởi động · http://localhost:${app.port}`);
}
console.log('Ctrl+C dừng những ứng dụng do lệnh này khởi chạy.');
