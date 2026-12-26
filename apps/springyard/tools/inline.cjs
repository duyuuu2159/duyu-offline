#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

function bundle() {
  const license = read('LICENSE').trim();
  if (!license.startsWith('MIT License') || license.includes('-->')) throw Error('Unexpected license');
  let html = read('index.html').replace('<!doctype html>', () => `<!doctype html>\n<!--\n${license}\n-->`);
  const sources = ['studio.css', 'core.js', 'art.js', 'export.js', 'ui.js', 'app.js'];
  for (const source of sources) {
    const file = 'src/' + source;
    const css = source.endsWith('.css');
    const original = css ? `<link rel="stylesheet" href="${file}">` : `<script src="${file}"></script>`;
    const tag = css ? 'style' : 'script';
    const content = read(file);
    if (!html.includes(original) || new RegExp('</' + tag, 'i').test(content))
      throw Error('Unsafe or missing inline source: ' + file);
    html = html.replace(original, () => `<${tag}>\n${content}\n</${tag}>`);
  }
  if (/<script\s+src=|<link\s+rel="stylesheet"/i.test(html)) throw Error('Unbundled source');
  return html;
}

function inline(target) {
  if (typeof target !== 'string' || !path.isAbsolute(target) || !/\.html$/i.test(target))
    throw Error('Usage: node tools/inline.cjs <new-absolute-target.html>');
  const html = bundle();
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, { flag:'wx', encoding:'utf8' });
  if (fs.readFileSync(target,'utf8') !== html) throw Error('Bundle verification failed');
  return Buffer.byteLength(html);
}

if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw Error('Pass one new absolute .html path');
    console.log(`Springyard: wrote ${inline(process.argv[2])} bytes (MIT, standalone).`);
  } catch (error) {
    console.error(error.code === 'EEXIST' ? 'Destination exists; nothing overwritten.' : error.message);
    process.exitCode = 1;
  }
}
module.exports = { bundle, inline };
