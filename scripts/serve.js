// npm start            Plays the game from game/, so an edit shows up when you reload the page.
// npm run preview      Plays the finished website from dist/, offline copy included.
const fs = require('fs');
const http = require('http');
const path = require('path');

const folder = path.resolve(__dirname, '..', process.argv[2] || 'game');
const port = Number(process.env.PORT || 8080);
const TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

http
  .createServer((request, response) => {
    let name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (name.endsWith('/')) name += 'index.html';
    const file = path.join(folder, name);
    const allowed = file.startsWith(folder + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile();
    if (!allowed) return response.writeHead(404).end('Not found');
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(response);
  })
  .listen(port, '127.0.0.1', () => console.log(`Jailhouse Hop is at http://localhost:${port}`));
