// functions/api/auth/google/exchange.js - Cloudflare Pages Function
// Exchanges an OAuth authorization code for a Google access token using the
// server-side client secret (client_secret never touches the extension).

function getCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowedExtId = env?.ALLOWED_EXTENSION_ID || "";
  let isAllowed = false;
  if (!origin) isAllowed = true;
  else if (allowedExtId && origin === `chrome-extension://${allowedExtId}`) isAllowed = true;
  else if (
    origin.startsWith("chrome-extension://") ||
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1") ||
    origin.endsWith(".workers.dev") ||
    origin.endsWith(".pages.dev")
  ) isAllowed = true;
  return {
    isAllowed,
    headers: {
      "Access-Control-Allow-Origin": isAllowed ? (origin || "*") : "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "X-Content-Type-Options": "nosniff"
    }
  };
}

function jsonResponse(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

export async function onRequestOptions(context) {
  const { request, env } = context;
  const { isAllowed, headers } = getCorsHeaders(request, env);
  if (!isAllowed) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const { isAllowed, headers } = getCorsHeaders(request, env);
  if (!isAllowed) return jsonResponse({ success: false, error: "ORIGIN_DENIED" }, 403, headers);

  try {
    const body = await request.json();

    const code = typeof body.code === "string" ? body.code : "";
    const codeVerifier = typeof body.codeVerifier === "string" ? body.codeVerifier : "";
    const clientId = typeof body.clientId === "string" ? body.clientId : "";
    const redirectUri = typeof body.redirectUri === "string" ? body.redirectUri : "";

    if (!code || code.length < 10) return jsonResponse({ success: false, error: "INVALID_INPUT", message: "Missing authorization code." }, 400, headers);
    if (!codeVerifier || codeVerifier.length < 10) return jsonResponse({ success: false, error: "INVALID_INPUT", message: "Missing code verifier." }, 400, headers);
    if (!clientId || clientId.length < 10) return jsonResponse({ success: false, error: "INVALID_INPUT", message: "Missing client ID." }, 400, headers);
    if (!redirectUri.startsWith("https://")) return jsonResponse({ success: false, error: "INVALID_INPUT", message: "Invalid redirect URI." }, 400, headers);

    const allowedClients = String(env.GOOGLE_OAUTH_CLIENT_IDS || env.GOOGLE_OAUTH_CLIENT_ID || "").split(",").map((item) => item.trim()).filter(Boolean);
    if (!allowedClients.length) return jsonResponse({ success: false, error: "GOOGLE_AUTH_NOT_CONFIGURED", message: "No Google OAuth client ID allowlist configured." }, 503, headers);
    if (!allowedClients.includes(clientId)) return jsonResponse({ success: false, error: "INVALID_GOOGLE_CLIENT_ID", message: "Client ID is not allowed." }, 401, headers);
    if (!env.GOOGLE_OAUTH_CLIENT_SECRET) return jsonResponse({ success: false, error: "GOOGLE_OAUTH_CLIENT_SECRET_NOT_CONFIGURED", message: "Server-side client secret is not configured." }, 503, headers);

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
        code,
        code_verifier: codeVerifier,
        redirect_uri: redirectUri,
        grant_type: "authorization_code"
      })
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      return jsonResponse(
        { success: false, error: tokenData.error || "GOOGLE_TOKEN_EXCHANGE_FAILED", message: tokenData.error_description || "Google token exchange failed." },
        tokenRes.ok ? 502 : 401,
        headers
      );
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", { headers: { Authorization: `Bearer ${tokenData.access_token}` } });
    if (!userRes.ok) return jsonResponse({ success: false, error: "INVALID_GOOGLE_TOKEN", message: "Failed to fetch user profile." }, 401, headers);
    const profile = await userRes.json();
    const googleUserId = profile.sub || profile.user_id;
    const verifiedEmail = profile.email_verified === "true" || profile.verified_email === true;
    if (!googleUserId || !profile.email || !verifiedEmail) return jsonResponse({ success: false, error: "UNVERIFIED_GOOGLE_ACCOUNT", message: "Google account email is not verified." }, 401, headers);

    return jsonResponse({
      success: true,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || null,
      expiresIn: Number(tokenData.expires_in) || 3600,
      user: { id: `google:${googleUserId}`, email: profile.email },
      tenantId: `personal:${googleUserId}`
    }, 200, headers);
  } catch (error) {
    return jsonResponse({ success: false, error: "INTERNAL_ERROR", message: String(error?.message || error) }, 500, headers);
  }
}
