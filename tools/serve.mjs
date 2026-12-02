// Zero-dependency static preview server for the built site.
// Usage: node tools/serve.mjs [dir] [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "dist");
const port = Number(process.argv[3] || 4000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8"
};

http
  .createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    let file = path.join(root, pathname);

    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      file = path.join(file, "index.html");
    }

    if (!fs.existsSync(file)) {
      const notFound = path.join(root, "404.html");
      response.writeHead(404, { "content-type": types[".html"] });
      if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(response);
      else response.end("Not found");
      return;
    }

    response.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(response);
  })
  .listen(port, "127.0.0.1", () => {
    console.log(`Dhozie.js preview: http://127.0.0.1:${port}`);
    console.log(`Serving ${root}`);
  });
