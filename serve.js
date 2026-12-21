// A tiny static server for previewing the site locally: node serve.js [port]
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.argv[2] || process.env.PORT || 8095);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.ico': 'image/x-icon',
};

http.createServer((req, res) => {
  let file;
  try {
    // Also answer at /pro-shop-site/, the folder GitHub Pages serves the site from.
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/pro-shop-site(?=\/|$)/, '') || '/';
    file = path.join(root, path.normalize(url));
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  if (!file.startsWith(root)) { res.writeHead(403).end('Forbidden'); return; }
  if (file === root || file.endsWith(path.sep)) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) {
      // Like GitHub Pages: a missing page gets the site's 404 page
      fs.readFile(path.join(root, '404.html'), (e, page) => {
        res.writeHead(404, { 'content-type': e ? 'text/plain' : types['.html'] }).end(e ? 'Not found' : page);
      });
      return;
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => console.log(`The Pro Shop site: http://localhost:${port}`));
