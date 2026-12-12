import {randomBytes,createHash,scryptSync,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt),digest=value=>createHash('sha256').update(value).digest('hex');
const normalize=value=>String(value||'').trim().normalize('NFC').toLocaleLowerCase('vi');
export function accountAuth(db,now=()=>Date.now()){
  db.exec(`CREATE TABLE IF NOT EXISTS accounts(username TEXT PRIMARY KEY,profile_id TEXT NOT NULL UNIQUE REFERENCES profiles(id),salt TEXT NOT NULL,password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS account_sessions(token_hash TEXT PRIMARY KEY,username TEXT NOT NULL REFERENCES accounts(username),expires_at INTEGER NOT NULL);`);
  const failures=new Map(),dummySalt=randomBytes(16).toString('hex');
  const cookie=(token,age)=>`aucora-session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}`;
  const token=req=>/^[a-f0-9]{64}$/.test(String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('aucora-session='))?.slice(15)||'')?String(req.headers.cookie).split(';').map(x=>x.trim()).find(x=>x.startsWith('aucora-session=')).slice(15):null;
  return {
    enabled:()=>!!db.prepare('SELECT 1 FROM accounts LIMIT 1').get(),
    seed(username,profileId){
      username=normalize(username);
      if(db.prepare('SELECT 1 FROM accounts WHERE username=?').get(username))return {username,existing:true};
      const password=randomBytes(12).toString('base64url'),salt=randomBytes(16).toString('hex');
      db.prepare('INSERT INTO accounts VALUES(?,?,?,?)').run(username,profileId,salt,scryptSync(password,salt,64).toString('hex'));
      return {username,password};
    },
    current(req){
      const value=token(req);if(!value)return null;
      return db.prepare('SELECT a.username,a.profile_id AS profileId FROM account_sessions s JOIN accounts a ON a.username=s.username WHERE s.token_hash=? AND s.expires_at>?').get(digest(value),now())||null;
    },
    async login(ip,username,password){
      const time=now();for(const [key,value] of failures)if(time-value.start>=600000)failures.delete(key);
      if(failures.get(ip)?.count>=10||(!failures.has(ip)&&failures.size>=1000))return {status:429};
      // Count before awaiting scrypt so concurrent attempts cannot bypass the limit.
      const previous=failures.get(ip);failures.set(ip,{start:previous?.start??time,count:(previous?.count||0)+1});
      if(typeof username!=='string'||username.length>60||typeof password!=='string'||password.length>128)return {status:401};
      const account=db.prepare('SELECT * FROM accounts WHERE username=?').get(normalize(username));
      const key=await derive(password,account?.salt||dummySalt,64) as Buffer;
      if(!account||!timingSafeEqual(key,Buffer.from(account.password_hash,'hex')))return {status:401};
      failures.delete(ip);db.prepare('DELETE FROM account_sessions WHERE expires_at<=?').run(time);
      const value=randomBytes(32).toString('hex');
      db.prepare('INSERT INTO account_sessions VALUES(?,?,?)').run(digest(value),account.username,time+43200000);
      return {status:200,cookie:cookie(value,43200)};
    },
    logout(req){const value=token(req);if(value)db.prepare('DELETE FROM account_sessions WHERE token_hash=?').run(digest(value));return cookie('',0);}
  };
}
