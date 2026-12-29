import { exchangeGoogleSession, exchangeGoogleAuthCode, verifySession } from "./auth.mjs";
import { chat } from "./chat.mjs";
import { HttpError, corsHeaders, json, readJson } from "./helpers.mjs";
import { createDocument, deleteDocument, listDocuments, readDocument, reindexDocument, searchKnowledge } from "./knowledge.mjs";
import { handleTelemetryLogs, handleTelemetryReports } from "./telemetry.mjs";
import { checkQuota, incrementQuota, getQuotaStatus, CHAT_DAILY_LIMIT, RAG_DAILY_LIMIT } from "./quota.mjs";

async function health(env) {
  const bindings = { d1: Boolean(env.DB), vectorize: Boolean(env.VECTORIZE), ai: Boolean(env.AI || (env.EMBEDDING_BASE_URL && env.EMBEDDING_API_KEY)) };
  let d1Ok = false;
  let vectorizeOk = false;
  if (env.DB) {
    try { await env.DB.prepare("SELECT 1").first(); d1Ok = true; } catch (_) {}
  }
  if (env.VECTORIZE) {
    try { await env.VECTORIZE.query(new Array(1024).fill(0), { topK: 1 }); vectorizeOk = true; } catch (_) {}
  }
  const allOk = Object.values(bindings).every(Boolean) && (bindings.d1 ? d1Ok : true) && (bindings.vectorize ? vectorizeOk : true);
  return { status: allOk ? "ok" : "degraded", service: "pesat-rag-worker", bindings, checks: { d1: d1Ok, vectorize: vectorizeOk } };
}

async function getJob(env, session, id) {
  if (!env.DB) throw new HttpError(503, "D1_NOT_CONFIGURED");
  const job = await env.DB.prepare("SELECT id, type, status, progress, result_json, error_code, created_at, updated_at, completed_at FROM tasks WHERE id = ? AND tenant_id = ? AND owner_user_id = ?")
    .bind(id, session.tenantId, session.userId).first();
  if (!job) throw new HttpError(404, "JOB_NOT_FOUND");
  job.result = job.result_json ? JSON.parse(job.result_json) : null;
  delete job.result_json;
  return { job };
}

async function route(request, env) {
  const url = new URL(request.url);
  // Health check publik tanpa sesi: dipakai dev/debug & uptime monitor.
  if (request.method === "GET" && url.pathname === "/api/health") return health(env);
  if (request.method === "POST" && url.pathname === "/api/auth/google") {
    if (env.AUTH_RATE_LIMITER) {
      const rate = await env.AUTH_RATE_LIMITER.limit({ key: request.headers.get("cf-connecting-ip") || "unknown" });
      if (!rate.success) throw new HttpError(429, "RATE_LIMITED");
    }
    return exchangeGoogleSession(request, env);
  }

  if (request.method === "POST" && url.pathname === "/api/auth/google/exchange") {
    const body = await readJson(request, 16_384);
    if (typeof body.code !== "string" || body.code.length < 10) throw new HttpError(400, "INVALID_INPUT");
    if (typeof body.codeVerifier !== "string" || body.codeVerifier.length < 10) throw new HttpError(400, "INVALID_INPUT");
    if (typeof body.clientId !== "string" || body.clientId.length < 10) throw new HttpError(400, "INVALID_INPUT");
    if (typeof body.redirectUri !== "string" || !body.redirectUri.startsWith("https://")) throw new HttpError(400, "INVALID_INPUT");

    const result = await exchangeGoogleAuthCode({ code: body.code, codeVerifier: body.codeVerifier, clientId: body.clientId, redirectUri: body.redirectUri, env });
    return {
      success: true,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      user: result.user,
      tenantId: result.tenantId
    };
  }

  // Telemetry logs and bug reports routes
  if (url.pathname === "/api/logs") return handleTelemetryLogs(request, env);
  if (url.pathname === "/api/reports") return handleTelemetryReports(request, env);

  const session = await verifySession(request, env);
  if (env.API_RATE_LIMITER) {
    const rate = await env.API_RATE_LIMITER.limit({ key: `${session.tenantId}:${session.userId}` });
    if (!rate.success) throw new HttpError(429, "RATE_LIMITED");
  }

  if (request.method === "POST" && url.pathname === "/api/knowledge/search") {
    const quotaOk = await incrementQuota(env, session.userId, "rag");
    if (!quotaOk) throw new HttpError(429, "QUOTA_EXCEEDED", `Daily RAG search limit reached (${RAG_DAILY_LIMIT}/day). Use your own API key for unlimited access.`);
    const result = await searchKnowledge(request, env, session);
    return result;
  }
  if (request.method === "POST" && url.pathname === "/api/chat") {
    const quotaOk = await incrementQuota(env, session.userId, "chat");
    if (!quotaOk) throw new HttpError(429, "QUOTA_EXCEEDED", `Daily chat limit reached (${CHAT_DAILY_LIMIT}/day). Use your own API key for unlimited access.`);
    const result = await chat(request, env, session);
    return result;
  }

  if (request.method === "GET" && url.pathname === "/api/quota") return getQuotaStatus(env, session.userId);

  if (request.method === "POST" && url.pathname === "/api/knowledge/documents") return createDocument(request, env, session);
  if (request.method === "GET" && url.pathname === "/api/knowledge/documents") return listDocuments(url, env, session);

  let match = url.pathname.match(/^\/api\/knowledge\/documents\/([^/]+)$/);
  if (match && request.method === "GET") return readDocument(env, session, decodeURIComponent(match[1]), url);
  if (match && request.method === "DELETE") return deleteDocument(env, session, decodeURIComponent(match[1]));
  match = url.pathname.match(/^\/api\/knowledge\/reindex\/([^/]+)$/);
  if (match && request.method === "POST") return reindexDocument(env, session, decodeURIComponent(match[1]));
  match = url.pathname.match(/^\/api\/jobs\/([^/]+)$/);
  if (match && request.method === "GET") return getJob(env, session, decodeURIComponent(match[1]));

  throw new HttpError(404, "NOT_FOUND");
}

export default {
  async fetch(request, env) {
    let cors = {};
    try {
      cors = corsHeaders(request, env);
      if (request.method === "OPTIONS") {
        if (!request.headers.get("origin")) throw new HttpError(400, "ORIGIN_REQUIRED");
        return new Response(null, { status: 204, headers: cors });
      }
      const data = await route(request, env);
      return json(data, 200, cors);
    } catch (error) {
      if (error instanceof HttpError) return json({ success: false, error: error.code, message: error.message }, error.status, cors);
      console.error("Unhandled worker error", error?.stack || error);
      return json({ success: false, error: "INTERNAL_ERROR" }, 500, cors);
    }
  }
};
