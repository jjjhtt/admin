import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: {
    accept: "text/html",
    "oai-authenticated-user-email": "admin@yuejia.cn",
    "oai-authenticated-user-full-name": "Yuejia%20Admin",
    "oai-authenticated-user-full-name-encoding": "percent-encoded-utf-8",
  } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("renders the Yuejia operations dashboard", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>悦家到家 · 运营管理中心<\/title>/);
  assert.match(html, /经营概览/);
  assert.match(html, /订单管理/);
  assert.match(html, /今日成交额/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|react-loading-skeleton/);
});
