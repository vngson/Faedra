import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {applications} from '../packages/navigation/src/apps.ts';
import {framedFavicon} from '../packages/navigation/src/favicon.ts';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
for(const app of applications){
  if(!app.standaloneIcon.endsWith('/favicon.svg'))throw Error('Standalone favicon must use favicon.svg: '+app.id);
  const logo=await readFile(resolve(root,'apps/home/public',app.image.slice(1)));
  const output=resolve(root,'apps',app.id,app.id==='lexora'?'.':'public',app.standaloneIcon.slice(1));
  await mkdir(dirname(output),{recursive:true});await writeFile(output,framedFavicon(logo.toString('base64')));
  console.log('Updated '+app.id+' favicon');
}
