// extension/logger.js - Silent Multi-User Remote Telemetry & Bug Logger for Pesat AI Agent
// 100% Universal: Mendukung Service Worker, Sidepanel UI, dan Content Script tanpa dependensi module.
// 100% Silent: Tidak memunculkan pesan/peringatan apapun di antarmuka ekstensi pengguna.

(function () {
  const DEFAULT_REMOTE_API = "https://pesat-ai.pages.dev";
  let cachedClientId = null;
  let logQueue = [];
  let isFlushing = false;
  let cachedTelemetryConsent = null;

  // 0. Cek apakah user sudah opt-in untuk telemetry (default: OFF)
  async function isTelemetryEnabled() {
    if (cachedTelemetryConsent !== null) return cachedTelemetryConsent;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        const res = await chrome.storage.local.get(["enableTelemetry"]);
        cachedTelemetryConsent = res.enableTelemetry === true;
        return cachedTelemetryConsent;
      }
    } catch (e) {
      // Akses storage gagal → default OFF (tidak kirim data)
    }
    cachedTelemetryConsent = false;
    return cachedTelemetryConsent;
  }

  // 1. Dapatkan atau buat Anonymous Client ID persisten per pengguna
  async function getClientId() {
    if (cachedClientId) return cachedClientId;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        const res = await chrome.storage.local.get(["pesat_client_id"]);
        if (res.pesat_client_id) {
          cachedClientId = res.pesat_client_id;
        } else {
          cachedClientId = "usr_" + Math.random().toString(36).substr(2, 9);
          await chrome.storage.local.set({ pesat_client_id: cachedClientId });
        }
      }
    } catch (e) {
      cachedClientId = "usr_temp_" + Math.random().toString(36).substr(2, 6);
    }
    if (!cachedClientId) {
      cachedClientId = "usr_" + Math.random().toString(36).substr(2, 9);
    }
    return cachedClientId;
  }

  // 2. Dapatkan URL endpoint API logs
  async function getApiLogsUrl() {
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        const res = await chrome.storage.local.get(["apiUrl"]);
        const base = res.apiUrl ? res.apiUrl.replace(/\/api\/chat\/?$/i, "").replace(/\/+$/, "") : DEFAULT_REMOTE_API;
        return `${base}/api/logs`;
      }
      return `${DEFAULT_REMOTE_API}/api/logs`;
    } catch (e) {
      return `${DEFAULT_REMOTE_API}/api/logs`;
    }
  }

  // 3. PII Scrubber (Mencegah kebocoran kredensial, email, phone, token)
  function scrubPII(val, depth = 0) {
    if (depth > 4 || val == null) return val;
    if (typeof val === "string") {
      return val
        .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[EMAIL_REDACTED]")
        .replace(/(?:sk-[A-Za-z0-9_-]{20,}|bearer\s+[A-Za-z0-9._~+/-]+=*|ghp_[A-Za-z0-9]{36}|AIza[0-9A-Za-z-_]{35})/gi, "[KEY_REDACTED]")
        .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, "[JWT_REDACTED]")
        .replace(/([?&](?:token|key|auth|api_key|password|secret|code)=)[^&]+/gi, "$1[REDACTED]")
        .replace(/\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, "[PHONE_REDACTED]");
    }
    if (Array.isArray(val)) {
      return val.map((item) => scrubPII(item, depth + 1));
    }
    if (typeof val === "object") {
      const isSensitiveContext =
        Boolean(val.isPassword) ||
        (val.action === "type" && /pass|pwd|token|pin|secret|cvv|credit|card/i.test(String(val.elementId || val.target || val.name || val.placeholder || "")));

      const out = {};
      for (const [k, v] of Object.entries(val)) {
        if (/password|token|secret|auth|apikey|api_key|cookie|credential|cvv|pin/i.test(k)) {
          out[k] = "[REDACTED]";
        } else if (isSensitiveContext && /value|textToFill|insertText|valueReadBack/i.test(k)) {
          out[k] = "[REDACTED]";
        } else if (k === "valueReadBack" && v === "[PROTECTED]") {
          out[k] = "[PROTECTED]";
        } else {
          out[k] = scrubPII(v, depth + 1);
        }
      }
      return out;
    }
    return val;
  }

  // 4. Kirim antrean log ke Cloudflare Backend secara silent, resilient & non-blocking
  async function flushLogs() {
    if (isFlushing || logQueue.length === 0) return;
    isFlushing = true;

    const itemsToSend = logQueue.slice(0, 25);
    let sendSuccess = false;
    try {
      const endpoint = await getApiLogsUrl();
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemsToSend)
      });
      if (res && res.ok) {
        sendSuccess = true;
        // Hanya hapus item yang berhasil diverifikasi terkirim
        logQueue.splice(0, itemsToSend.length);
      }
    } catch (err) {
      // Silent fail - koneksi internet bermasalah, pertahankan antrean untuk retry
    } finally {
      isFlushing = false;
      // Batasi ukuran antrean maksimal 100 agar memori tidak bocor saat offline lama
      if (!sendSuccess && logQueue.length > 100) {
        logQueue.splice(0, logQueue.length - 100);
      }
      if (logQueue.length > 0) {
        // Jika berhasil, kirim sisa antrean segera (1s); jika gagal, retry dengan backoff (6s)
        setTimeout(flushLogs, sendSuccess ? 1000 : 6000);
      }
    }
  }

  // 5. Fungsi Utama Pencatat Log Terpusat
  async function sendRemoteLog({
    level = "INFO",       // "INFO" | "ACTION" | "AI" | "WARN" | "ERROR"
    source = "SIDEPANEL",  // "SIDEPANEL" | "BACKGROUND" | "CONTENT"
    type = "EVENT",       // "USER_QUERY" | "AI_RESPONSE" | "ACTION_EXEC" | "ERROR" | "CIRCUIT_BREAKER"
    message = "",
    details = null,
    tabId = null,
    sessionId = null,
    url = null
  }) {
    try {
      // Hormati pilihan privasi user: jika telemetry OFF, jangan kirim apapun
      const telemetryOn = await isTelemetryEnabled();
      if (!telemetryOn) return;

      const clientId = await getClientId();
      const entry = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        timestamp: Date.now(),
        clientId,
        level: String(level).toUpperCase(),
        source,
        type,
        message: scrubPII(`[${clientId}] ${message}`),
        details: scrubPII(details),
        tabId,
        sessionId,
        url: scrubPII(url)
      };

      logQueue.push(entry);
      if (logQueue.length >= 3 || level === "ERROR" || level === "WARN") {
        flushLogs();
      } else {
        setTimeout(flushLogs, 100);
      }
    } catch (e) {
      // Silent
    }
  }

  const PesatLogger = {
    sendRemoteLog,
    getClientId,
    isTelemetryEnabled,
    refreshConsent: () => { cachedTelemetryConsent = null; },
    info: (msg, details) => sendRemoteLog({ level: "INFO", message: msg, details }),
    action: (msg, details) => sendRemoteLog({ level: "ACTION", message: msg, details }),
    ai: (msg, details) => sendRemoteLog({ level: "AI", message: msg, details }),
    warn: (msg, details) => sendRemoteLog({ level: "WARN", message: msg, details }),
    error: (msg, details) => sendRemoteLog({ level: "ERROR", message: msg, details })
  };

  // Ekspos ke global scope di segala environment (Window, WorkerGlobalScope, globalThis)
  const root = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : this;
  root.PesatLogger = PesatLogger;
  root.sendRemoteLog = sendRemoteLog;

  // Global Crash & Error Listener Otomatis untuk menangkap semua bug user secara realtime
  if (typeof window !== "undefined") {
    window.addEventListener("error", (event) => {
      sendRemoteLog({
        level: "ERROR",
        source: "UNCAUGHT_EXCEPTION",
        type: "RUNTIME_ERROR",
        message: event.message || "Exception runtime tak tertangkap",
        details: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          error: event.error ? event.error.stack || event.error.toString() : null
        }
      });
    });

    window.addEventListener("unhandledrejection", (event) => {
      sendRemoteLog({
        level: "ERROR",
        source: "UNHANDLED_PROMISE",
        type: "PROMISE_REJECTION",
        message: event.reason ? (event.reason.message || String(event.reason)) : "Promise Rejection Tak Tertangkap",
        details: {
          reason: event.reason ? (event.reason.stack || String(event.reason)) : null
        }
      });
    });
  }
})();
