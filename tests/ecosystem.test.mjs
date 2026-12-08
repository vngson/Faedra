import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const cwd = fileURLToPath(new URL('..', import.meta.url));
const envForPort = port => ({ ...process.env, FAEDRA_PORT: String(port), PERLORA_PORT: String(port), LEXORA_PORT: String(port), NODORA_PORT: String(port) });

test('launcher rejects invalid port overrides before starting any app', async () => {
  await assert.rejects(exec(process.execPath, ['scripts/ecosystem.mjs'], { cwd, env: envForPort('invalid') }), error => {
    assert.equal(error.code, 1);
    assert.equal((error.stderr.match(/Cấu hình ứng dụng không hợp lệ/g) || []).length, 4);
    assert.doesNotMatch(error.stdout, /Đang khởi động/);
    return true;
  });
});

test('launcher leaves an existing listener running on overridden ports', async t => {
  const server = createServer(socket => socket.end());
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const { stdout } = await exec(process.execPath, ['scripts/ecosystem.mjs'], { cwd, env: envForPort(server.address().port) });
  assert.equal((stdout.match(/giữ tiến trình hiện có/g) || []).length, 4);
  assert.doesNotMatch(stdout, /Đang khởi động/);
  assert.equal(server.listening, true);
});

test('a stopped Home does not stop a sibling; Ctrl+C still stops owned children', async t => {
  const { mkdtemp, mkdir, copyFile, writeFile, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawn } = await import('node:child_process');
  const { connect } = await import('node:net');
  const temporary = await mkdtemp(join(tmpdir(), 'faedra-launcher-'));
  t.after(() => rm(temporary, { recursive: true, force: true }));
  for (const directory of ['scripts', 'apps/home/node_modules/next/dist/bin', 'apps/sibling']) await mkdir(join(temporary, directory), {recursive:true});
  await copyFile(join(cwd, 'scripts/ecosystem.mjs'), join(temporary, 'scripts/ecosystem.mjs'));
  const getPort = async () => { const server=createServer(); await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;await new Promise(resolve=>server.close(resolve));return port; };
  const homePort=await getPort(), siblingPort=await getPort();
  await writeFile(join(temporary,'apps/home/node_modules/next/dist/bin/next'), 'setTimeout(()=>process.exit(0),500);');
  await writeFile(join(temporary,'apps/sibling/server.mjs'), "import {createServer} from 'node:net';createServer(s=>s.end()).listen(Number(process.env.PORT),'127.0.0.1');");
  await writeFile(join(temporary,'ecosystem.json'),JSON.stringify({apps:[{id:'sibling',name:'Sibling',directory:'apps/sibling',port:siblingPort,command:['node','server.mjs']}]}));
  const child=spawn(process.execPath,['scripts/ecosystem.mjs','--home-production'],{cwd:temporary,env:{...process.env,FAEDRA_PORT:String(homePort)},stdio:['ignore','pipe','pipe']});
  t.after(()=>{if(child.exitCode===null)child.kill('SIGTERM');});
  let output='';
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error(output)),5000);child.stdout.on('data',data=>{output+=data;if(output.includes('[Faedra] Đã dừng')){clearTimeout(timer);resolve();}});child.on('error',reject);});
  const listening=()=>new Promise(resolve=>{const socket=connect({port:siblingPort,host:'127.0.0.1'});socket.once('connect',()=>{socket.destroy();resolve(true);});socket.once('error',()=>resolve(false));});
  assert.equal(await listening(),true);
  await new Promise(resolve=>{child.once('exit',resolve);child.kill('SIGTERM');});
  assert.equal(await listening(),false);
});
