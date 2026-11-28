// Serves the thesis site from files bundled into the Worker (see gen_manifest.mjs).
import files from "../../build/worker/manifest.js";

const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};

// Every domain attached to the Worker other than the canonical one permanently redirects to it.
const CANONICAL = "thesis.sejin.kim";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname !== CANONICAL && !url.hostname.endsWith(".workers.dev") && url.hostname !== "localhost") {
      // Browsers keep any #anchor across the redirect, so deep links survive.
      return Response.redirect(`https://${CANONICAL}${url.pathname}${url.search}`, 301);
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD", ...SECURITY } });
    }
    let path;
    try {
      path = decodeURIComponent(new URL(request.url).pathname);
    } catch {
      return new Response("Bad request", { status: 400, headers: SECURITY });
    }
    if (path === "/index.html") return Response.redirect(new URL("/", request.url).toString(), 301);
    const file = files[path === "/" ? "/index.html" : path];
    if (!file) {
      return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", ...SECURITY } });
    }
    const [body, type] = file;
    const headers = {
      "content-type": type,
      "cache-control": path.startsWith("/figures/") ? "public, max-age=86400" : "public, max-age=300, must-revalidate",
      ...SECURITY,
    };
    return new Response(request.method === "HEAD" ? null : body, { headers });
  },
};
