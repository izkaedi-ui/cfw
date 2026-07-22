var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.toLowerCase();
    if (path === "/api/zkaedi/ping") {
      return jsonResponse({ status: "ONLINE", version: "ZKAEDI-BOUNTY-v1.3", timestamp: (/* @__PURE__ */ new Date()).toISOString(), colo: request.cf.colo });
    }
    if (path === "/777") {
      const luck = Math.floor(Math.random() * 777);
      return jsonResponse({ jackpot: luck === 777, number: luck });
    }
    if (path === "/bounty/waf-test") {
      const payload = url.searchParams.get("p") || request.headers.get("X-Payload") || "none";
      if (env.ZKAEDI_KV) {
        const safeHeaders = {
          "user-agent": request.headers.get("User-Agent"),
          "cf-ray": request.headers.get("CF-Ray"),
          "cf-connecting-ip": request.headers.get("CF-Connecting-IP"),
          "content-type": request.headers.get("Content-Type"),
          "x-test-marker": request.headers.get("X-Test-Marker")
        };

        await env.ZKAEDI_KV.put(
          `waf-${Date.now()}`,
          JSON.stringify({ payload, headers: safeHeaders }),
          { expirationTtl: 86400 }
        );
      }
      return jsonResponse({ status: "WAF_TEST_LOGGED", payload });
    }
    if (path === "/bounty/cache-test") {
      const forwardedHost = request.headers.get("X-Forwarded-Host");
      const cacheKey = request.headers.get("X-Cache-Key");

      const unsafeForwardedHost =
        forwardedHost !== null &&
        forwardedHost !== "" &&
        forwardedHost !== new URL(request.url).hostname;

      return jsonResponse({
        status: unsafeForwardedHost ? "REVIEW" : "PASS",
        test: "forwarded-host-trust",
        request_host: new URL(request.url).hostname,
        forwarded_host: forwardedHost,
        cache_key: cacheKey,
        finding: unsafeForwardedHost
          ? "Untrusted X-Forwarded-Host supplied; verify it is never used in cache keys, redirects, links, or origin selection."
          : "No untrusted forwarded host supplied."
      });
    }
    if (path === "/bounty/smuggle-test") {
      const host = request.headers.get("Host");
      const xHost = request.headers.get("X-Forwarded-Host");
      const xFor = request.headers.get("X-Forwarded-For");
      const referer = request.headers.get("Referer");
      if (env.ZKAEDI_KV) await env.ZKAEDI_KV.put(`smuggle-${Date.now()}`, JSON.stringify({ host, xHost, xFor, referer }));
      return jsonResponse({
        status: "SMUGGLE_TEST_LOGGED",
        host,
        x_forwarded_host: xHost,
        x_forwarded_for: xFor,
        referer,
        message: "Header normalization test logged. Protocol desynchronization testing must remain in a controlled local lab."
      });
    }
    return jsonResponse({ status: "READY", endpoints: ["/bounty/waf-test", "/bounty/cache-test", "/bounty/smuggle-test"] });
  }
};
function jsonResponse(data) {
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "X-ZKAEDI-Worker": "v1.3"
    }
  });
}
__name(jsonResponse, "jsonResponse");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
