import { build } from 'esbuild';
import { rm, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
await rm('dist', { recursive: true, force: true });
await build({ entryPoints: ['src/main.jsx'], outdir: 'dist', entryNames: 'app', bundle: true, minify: true, format: 'iife', target: ['chrome120', 'firefox121', 'safari17'], jsx: 'automatic', jsxImportSource: 'preact', loader: { '.woff2': 'dataurl', '.png': 'dataurl', '.svg': 'dataurl' }, legalComments: 'linked' });
await writeFile('dist/index.html', `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin"><title>Kreator przygód</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z' fill='%23ff6b3d'/%3E%3C/svg%3E"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#2b2458"><link rel="stylesheet" href="app.css"></head><body><div id="root"></div><script src="app.js"></script></body></html>\n`);

const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#2b2458"/><path d="M256 86L307 205L426 256L307 307L256 426L205 307L86 256L205 205Z" fill="#ff6b3d"/><circle cx="256" cy="256" r="34" fill="#ffc93c"/></svg>';
await writeFile('dist/icon.svg', ICON);
await writeFile('dist/manifest.webmanifest', JSON.stringify({ name: 'Kreator przygód', short_name: 'Przygody', lang: 'pl', start_url: './', scope: './', display: 'standalone', background_color: '#2b2458', theme_color: '#2b2458', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }] }));
// Pamięć podręczna aplikacji. Najpierw sieć, żeby aktualizacja była widoczna od razu, a bez sieci ostatnia kopia.
const stamp = createHash('sha256').update(await readFile('dist/app.js')).update(await readFile('dist/app.css')).digest('hex').slice(0, 12);
await writeFile('dist/sw.js', `const NAME='kreator-${stamp}',FILES=['./','app.js','app.css','icon.svg','manifest.webmanifest'];
addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kreator-')&&x!==NAME).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/'))return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))));});
`);
