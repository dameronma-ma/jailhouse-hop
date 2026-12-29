const { createHash } = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

function swap(text, from, to) {
  if (text.split(from).length !== 2) throw new Error(`Expected exactly one "${from}"`);
  return text.replace(from, () => to);
}

const read = name => fs.readFileSync(path.join(src, name), 'utf8');

const sources = fs
  .readdirSync(src, { recursive: true })
  .filter(name => fs.statSync(path.join(src, name)).isFile() && !path.basename(name).startsWith('.'))
  .map(name => name.replaceAll(path.sep, '/'));
const names = sources.map(source => path.basename(source));
if (new Set(names).size < names.length) throw new Error('Two files in src/ have the same name');
const flat = text =>
  sources.reduce((t, source) => t.replaceAll(`"${source}"`, `"${path.basename(source)}"`), text);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const source of sources) fs.copyFileSync(path.join(src, source), path.join(dist, path.basename(source)));
fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), flat(read('manifest.webmanifest')));

const page = read('index.html');
const register =
  "<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');</script>";
fs.writeFileSync(path.join(dist, 'index.html'), swap(flat(page), '</body>', `${register}\n</body>`));

const files = fs.readdirSync(dist).filter(name => name !== 'social.png');
const hash = createHash('sha256');
for (const name of files) hash.update(name).update(fs.readFileSync(path.join(dist, name)));
const version = hash.digest('hex').slice(0, 12);
let worker = fs.readFileSync(path.join(__dirname, 'service-worker.js'), 'utf8');
worker = swap(worker, "'{{version}}'", JSON.stringify(version));
worker = swap(worker, "['{{files}}']", JSON.stringify(['./', ...files]));
fs.writeFileSync(path.join(dist, 'sw.js'), worker);

const single = page
  .replace(/^\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/gm, '')
  .replace(/<link rel="stylesheet" href="([\w.]+)" \/>/g, (_, name) => `<style>\n${read(name)}</style>`)
  .replace(/<script src="([\w./-]+)"><\/script>/g, (_, name) => `<script>\n${read(name)}</script>`);
if (/<script src|<link /.test(single)) throw new Error('The single file still points at another file');
fs.writeFileSync(path.join(dist, 'jailhouse-hop.html'), single);

const kb = names => Math.round(names.reduce((n, f) => n + fs.statSync(path.join(dist, f)).size, 0) / 1024);
console.log(`dist/ is ready: version ${version}, ${files.length} files, ${kb(files)} KB`);
console.log(`dist/jailhouse-hop.html is the whole game in one file, ${kb(['jailhouse-hop.html'])} KB`);
