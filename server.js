const http = require("node:http"),
  fs = require("node:fs"),
  { assess, dims } = require("./docs/model");
const types = {
  "index.html": "text/html",
  "app.js": "text/javascript",
  "model.js": "text/javascript",
  "fflate.js": "text/javascript",
  "style.css": "text/css",
  "fflate-LICENSE.txt": "text/plain",
};
const server = http.createServer(async (req, res) => {
  const json = (status, value) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(value));
  };
  const path = req.url.split("?")[0].slice(1) || "index.html";
  if (req.method === "GET" && Object.hasOwn(types, path)) {
    res.writeHead(200, { "Content-Type": types[path] + "; charset=utf-8" });
    return res.end(fs.readFileSync(__dirname + "/docs/" + path));
  }
  if (path === "api/v1/dimensions" && req.method === "GET")
    return json(200, dims);
  if (path === "api/v1/assess" && req.method === "POST") {
    try {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 2048) return json(413, { error: "Limite excedido" });
      }
      return json(200, assess(JSON.parse(body).values));
    } catch {
      return json(400, { error: "Use values com seis inteiros de 0 a 2." });
    }
  }
  json(404, { error: "Rota inexistente" });
});
if (require.main === module)
  server.listen(8080, process.env.HOST || "127.0.0.1");
module.exports = server;
