import { getChatGPTUser } from "../../../chatgpt-auth";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: RouteContext) {
  const authenticated = await getChatGPTUser();
  const user = authenticated ?? (process.env.NODE_ENV !== "production"
    ? { displayName: "本地管理员", email: "local-admin@yuejia.cn", fullName: "本地管理员" }
    : null);
  if (!user) return Response.json({ error: { code: "UNAUTHORIZED", message: "请先登录" } }, { status: 401 });

  const baseUrl = process.env.ADMIN_BACKEND_URL ?? (process.env.NODE_ENV !== "production" ? "http://127.0.0.1:3000" : "");
  const apiKey = process.env.ADMIN_API_KEY ?? (process.env.NODE_ENV !== "production" ? "development-admin-key-change-me" : "");
  if (!baseUrl || !apiKey) return Response.json({ error: { code: "ADMIN_BACKEND_NOT_CONFIGURED", message: "管理后端尚未配置" } }, { status: 503 });

  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const target = new URL(`/api/v1/admin/${path.map(encodeURIComponent).join("/")}`, baseUrl);
  target.search = incomingUrl.search;
  const headers = new Headers({ "x-admin-key": apiKey, "x-admin-email": user.email, accept: "application/json" });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const response = await fetch(target, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
  });
  return new Response(response.body, { status: response.status, headers: { "content-type": response.headers.get("content-type") ?? "application/json" } });
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
