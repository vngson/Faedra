import {request} from 'node:http';
import {application} from '@faedra/navigation/apps';

export function readHomeTasks(source:Headers,port:number=application('home').port):Promise<unknown>{
  const headers:Record<string,string>={};
  for(const name of ['host','origin','cookie','x-faedra-gateway','x-faedra-peer','x-forwarded-host','x-forwarded-proto']){
    const value=source.get(name);if(value)headers[name]=value;
  }
  // fetch replaces Host with the loopback destination, breaking gateway validation.
  return new Promise((resolve,reject)=>{
    const req=request({hostname:'127.0.0.1',port,path:'/api/state',headers,signal:AbortSignal.timeout(10000)},res=>{
      if(res.statusCode!==200){res.resume();reject(Error(`Faedra returned ${res.statusCode}`));return;}
      const chunks:Buffer[]=[];let size=0;
      res.on('data',(chunk:Buffer)=>{
        size+=chunk.length;
        if(size>2_000_000){res.destroy(Error('Faedra state exceeds 2 MB'));return;}
        chunks.push(chunk);
      });
      res.on('error',reject);
      res.on('aborted',()=>reject(Error('Faedra response interrupted')));
      res.on('end',()=>{
        try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')).tasks);}
        catch(error){reject(error);}
      });
    });
    req.on('error',reject);req.end();
  });
}
