import{readFileSync}from'node:fs';
import{resolve}from'node:path';
const load=process.getBuiltinModule('module').createRequire(process.cwd()+'/package.json');
const root=resolve(process.env.FAEDRA_TRIAL_DATA_ROOT!,'../../../..');
const pg=load(resolve(root,'.test-artifacts/phase5e/driver/node_modules/pg'));
pg.types.setTypeParser(20,Number);
export class DatabaseUnavailable extends Error{}
export function dialect(source:string){
 let query=source.replace(/\browid\b/g,'_order').replace(/\binstr\(/g,'strpos(').replace(/\bfold_text\(/g,'lexora_data.fold_text(');
 query=query.replace(/json_extract\(([^,]+),'\$\.([A-Za-z]+)'\)/g,(_,column,key)=>`(${column}::jsonb->>'${key}')`);
 query=query.replace(/json_array_length\((.+?)\) AS total/g,'jsonb_array_length(($1)::jsonb) AS total').replace(/(->>'finished'\))=1/g,"$1='true'");
 query=query.replace(/AS (recommendedLessonId|createdAt)/g,'AS "$1"');
 query=query.replace(/\(data::jsonb->>'score'\)/g,"((data::jsonb->>'score')::integer)");
 if(/^INSERT OR IGNORE/i.test(query))query=query.replace(/^INSERT OR IGNORE/i,'INSERT')+' ON CONFLICT DO NOTHING';
 if(/^INSERT OR REPLACE/i.test(query)){
  const table=query.match(/INTO (\w+)/i)?.[1];
  const conflict=table==='review_cards'?'(profile_id,question_id) DO UPDATE SET due=excluded.due,interval_days=excluded.interval_days,repetitions=excluded.repetitions':table==='reference_imports'?'(source) DO UPDATE SET checksum=excluded.checksum,entry_count=excluded.entry_count,metadata=excluded.metadata':null;
  if(!conflict)throw Error('Unsupported PostgreSQL upsert');query=query.replace(/^INSERT OR REPLACE/i,'INSERT')+' ON CONFLICT '+conflict;
 }
 // Only placeholders outside SQL string literals are parameters.
 if(/^SELECT\b/i.test(query)&&!/(ORDER BY|GROUP BY|COUNT\(|JOIN|LIMIT|\bMAX\()/i.test(query)&&/ FROM (?:\w+)(?: WHERE .*)?$/i.test(query))query+=' ORDER BY _order';
 let index=0;query=query.replace(/'(?:''|[^'])*'|\?/g,part=>part==='?'?'$'+(++index):part);
 return query;
}
export async function connect(userId:string|null,write=false,operator=false,profileId?:string){
 const config=JSON.parse(readFileSync(resolve(root,operator?'.test-artifacts/phase5e/operator.json':'.test-artifacts/phase5e/database.json'),'utf8'));
 if(config.host!=='127.0.0.1'||config.port!==55432||config.database!=='postgres'||config.user!==(operator?'faedra_lexora_operator':'faedra_lexora_app'))throw new DatabaseUnavailable('Invalid isolated Lexora database target');
 const client=new pg.Client({...config,connectionTimeoutMillis:5000,statement_timeout:15000,idle_in_transaction_session_timeout:20000,application_name:'faedra-lexora-5e'});await client.connect();
 try{
  await client.query('BEGIN');await client.query("SET LOCAL search_path=lexora_data,pg_catalog");await client.query("select set_config('request.jwt.claim.sub',$1,true)",[userId??'']);
  await client.query("select lexora_data.assert_backend($1)",[process.env.FAEDRA_LEXORA_BACKEND??'sqlite']);
  if(!operator){if(!userId||!/^[-a-f0-9]{36}$/.test(userId))throw new DatabaseUnavailable('Missing verified trial identity');const check=await client.query("select core.has_app_access('lexora') allowed");if(!check.rows[0]?.allowed)throw Object.assign(Error('Không có quyền truy cập.'),{code:'42501'});}
  if(write&&profileId&&!operator)await client.query('select id from profiles where id=$1 for update',[profileId]);
  return{
   prepare(source:string){const query=dialect(source);const execute=async(values:any[])=>{const r=await client.query(query,values);return{rows:r.rows?.map(row=>{const{_order,...rest}=row;return rest;}),changes:r.rowCount};};return{all:async(...values:any[])=>(await execute(values)).rows,get:async(...values:any[])=>(await execute(values)).rows[0],run:async(...values:any[])=>execute(values)};},
   async exec(command:string){if(command==='BEGIN IMMEDIATE')await client.query('SAVEPOINT store_tx');else if(command==='COMMIT')await client.query('RELEASE SAVEPOINT store_tx');else if(command==='ROLLBACK')await client.query('ROLLBACK TO SAVEPOINT store_tx;RELEASE SAVEPOINT store_tx');else throw Error('Runtime schema changes are operator-only');},
   async close(){await client.query('COMMIT');await client.end();},async abort(){await client.query('ROLLBACK').catch(()=>{});await client.end();},client,
  };
 }catch(error){await client.end();throw error;}
}
