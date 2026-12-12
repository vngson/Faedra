import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
// Compatibility adapter for tests/offline mockups; CLI starts the Next app.
export {createApp} from './src/server-core.ts';
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await import('./server.ts');
