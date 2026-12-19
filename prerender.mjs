// Build step: render the app to static HTML and put it inside #root of dist/index.html.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
const { render } = await import('./dist-ssr/entry-server.js');
const file = 'dist/index.html';
const html = readFileSync(file, 'utf8');
if (!html.includes('<div id="root"></div>')) throw new Error('root placeholder not found');
writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root">${render()}</div>`));
rmSync('dist-ssr', { recursive: true, force: true });
console.log('prerendered', file);
