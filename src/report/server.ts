import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { once } from "node:events";

export async function serve(html: string, port = 0) {
  const path = "/" + randomUUID();
  const server = createServer((req, res) => {
    if (req.url !== path || req.method !== "GET") {
      res.writeHead(404).end();
      return;
    }
    res
      .writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Frame-Options": "DENY",
        "Content-Security-Policy":
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      })
      .end(html);
  });
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("No local port assigned");
  return { url: "http://127.0.0.1:" + address.port + path, server };
}
