// Starts Beram on this computer.   npm start
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { app, root } from './app.js';
import { sarvam } from './sarvam.js';

if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
const { SARVAM_API_KEY: key, PORT = '4830', HOST = '127.0.0.1', DATA = join(root, 'data') } = process.env;
app({ service: key ? sarvam({ key }) : null, folder: DATA === 'memory' ? null : DATA })
  .listen(Number(PORT), HOST, () => console.log(`Beram: http://localhost:${PORT}${key ? '' : '   (no SARVAM_API_KEY yet: typing works, listening does not)'}`));
