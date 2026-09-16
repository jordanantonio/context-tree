import { expect, it } from "vitest";
import { serve } from "../src/report/server.js";
it("only serves the report with a non-cacheable GET", async () => {
  const { server, url } = await serve("<html>report</html>");
  try {
    expect(url).toMatch(/^http:\/\/127\.0\.0\.1:/);
    expect((await fetch(new URL("/", url))).status).toBe(404);
    expect((await fetch(url, { method: "POST" })).status).toBe(404);
    const response = await fetch(url);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe("<html>report</html>");
  } finally {
    server.close();
  }
});
