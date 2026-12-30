// Runs the prototype on your own wifi. node start.mjs, then open the printed address on any device on the same network.
import os from 'node:os';import {serve} from './tests/serve.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const s=await serve(path.dirname(fileURLToPath(import.meta.url)),+process.env.PORT||8080,'0.0.0.0'),port=s.s.address().port;
for(const i of['localhost',...Object.values(os.networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal).map(i=>i.address)])console.log(`Prototype  http://${i}:${port}/\nReview     http://${i}:${port}/review.html\n`);console.log('Press Control C to stop.');
