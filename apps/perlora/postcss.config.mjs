import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
export default {plugins:{'@tailwindcss/postcss':{base:join(dirname(fileURLToPath(import.meta.url)),'src')}}};
