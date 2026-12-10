export const dynamic = "force-dynamic";

const BACKEND = process.env.BACKEND_URL || "http://backend:4000";
const TIMEOUT_MS = parseInt(process.env.PROXY_TIMEOUT_MS || "8000", 10);

// Simple reverse proxy: browser -> frontend (Next.js) -> backend (Express).
async function proxy(request, { params }) {
  const { path } = await params;
  const url = new URL(request.url);
  const target = `${BACKEND}/api/${path.join("/")}${url.search}`;
  try {
    const headers = { "content-type": request.headers.get("content-type") || "application/json" };
    const auth = request.headers.get("authorization");
    if (auth) headers.authorization = auth; // keep the login token
    const init = { method: request.method, headers, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) };
    if (request.method !== "GET" && request.method !== "HEAD") init.body = await request.text();
    const res = await fetch(target, init);
    const out = new Headers();
    out.set("content-type", res.headers.get("content-type") || "application/json");
    const served = res.headers.get("x-served-from");
    if (served) out.set("x-served-from", served);
    return new Response(await res.arrayBuffer(), { status: res.status, headers: out });
  } catch (e) {
    return Response.json({ error: "backend unreachable", detail: String(e.message || e) }, { status: 502 });
  }
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE };
