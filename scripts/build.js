// npm run build   Makes dist/, everything the website serves:
//   the game, exactly as it is in game/
//   sw.js, which keeps a copy on the device so it plays with no internet
//   jailhouse-hop.html, the whole game in one file that opens with a double click
const { createHash } = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const game = path.join(root, 'game');
const dist = path.join(root, 'dist');

function swap(text, from, to) {
  if (text.split(from).length !== 2) throw new Error(`Expected exactly one "${from}"`);
  return text.replace(from, () => to);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(game, dist, { recursive: true });

const page = fs.readFileSync(path.join(game, 'index.html'), 'utf8');
const register =
  "<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');</script>";
fs.writeFileSync(path.join(dist, 'index.html'), swap(page, '</body>', `${register}\n</body>`));

// The picture for link previews is only ever read by other websites, so nobody has to keep a copy of it.
const files = fs.readdirSync(dist).filter(name => name !== 'social.png');
const hash = createHash('sha256');
for (const name of files) hash.update(name).update(fs.readFileSync(path.join(dist, name)));
const version = hash.digest('hex').slice(0, 12);
let worker = fs.readFileSync(path.join(__dirname, 'service-worker.js'), 'utf8');
worker = swap(worker, "'{{version}}'", JSON.stringify(version));
worker = swap(worker, "['{{files}}']", JSON.stringify(['./', ...files]));
fs.writeFileSync(path.join(dist, 'sw.js'), worker);

const read = name => fs.readFileSync(path.join(game, name), 'utf8');
const single = page
  .replace(/^\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/gm, '')
  .replace(/<link rel="stylesheet" href="([\w.]+)" \/>/g, (_, name) => `<style>\n${read(name)}</style>`)
  .replace(/<script src="([\w.]+)"><\/script>/g, (_, name) => `<script>\n${read(name)}</script>`);
if (/<script src|<link /.test(single)) throw new Error('The single file still points at another file');
fs.writeFileSync(path.join(dist, 'jailhouse-hop.html'), single);

const kb = names => Math.round(names.reduce((n, f) => n + fs.statSync(path.join(dist, f)).size, 0) / 1024);
console.log(`dist/ is ready: version ${version}, ${files.length} files, ${kb(files)} KB`);
console.log(`dist/jailhouse-hop.html is the whole game in one file, ${kb(['jailhouse-hop.html'])} KB`);
