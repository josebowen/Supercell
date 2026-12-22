// Build: bundle src/main.js with Three.js into one self-contained index.html.
//   npm install && node build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const f = (p) => `url(data:font/woff2;base64,${readFileSync('node_modules/' + p).toString('base64')}) format("woff2")`;
const css = `@font-face{font-family:Overpass;font-weight:100 900;src:${f('@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2')}}\n` + readFileSync('src/style.css', 'utf8');
const html = readFileSync('src/template.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
