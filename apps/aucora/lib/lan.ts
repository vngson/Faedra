import {networkInterfaces} from 'node:os';
import {isIP} from 'node:net';

const ipv4=ip=>ip?.replace(/^::ffff:/,'');
export const loopback=ip=>['127.0.0.1','::1'].includes(ipv4(ip));
// Tailscale assigns 100.64.0.0/10 (RFC 6598 CGNAT); treat it as part of the private family network.
const tailscaleIp=ip=>{const p=ip.split('.').map(Number);return p.length===4&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&p[0]===100&&p[1]>=64&&p[1]<=127;};
const privateIp=ip=>/^10\./.test(ip)||/^192\.168\./.test(ip)||/^172\.(1[6-9]|2\d|3[01])\./.test(ip)||tailscaleIp(ip);
export function lanInterfaces(interfaces=networkInterfaces()){
 return Object.entries(interfaces).flatMap(([name,rows])=>rows.filter(r=>r.family==='IPv4'&&!r.internal&&isIP(r.address)===4&&privateIp(r.address)&&r.cidr).map(r=>({...r,name})));
}
export function sameSubnet(ip,cidr){
 const [address,bits]=cidr.split('/'),prefix=Number(bits);ip=ipv4(ip);
 if(isIP(ip)!==4||isIP(address)!==4||!Number.isInteger(prefix)||prefix<8||prefix>32)return false;
 const number=s=>s.split('.').reduce((v,n)=>(v*256+Number(n))>>>0,0),mask=prefix===32?0xffffffff:(0xffffffff<<(32-prefix))>>>0;
 return (number(ip)&mask)===(number(address)&mask);
}
export function lanAccess(config:{interfaces?:typeof lanInterfaces}={}){
 const interfaces=config.interfaces||lanInterfaces;
 return {
  allowedPeer:ip=>loopback(ip)||(isIP(ipv4(ip))===4&&privateIp(ipv4(ip))),
  allowedHost:(host,port)=>['localhost','127.0.0.1',...interfaces().map(row=>row.address)].some(ip=>host===ip+(port===80?'':':'+port))
 };
}
