// api-client.js - Resilient Network Fetcher with Exponential Backoff & Circuit Timeout
(() => {
  // Format API error body into a clean, human-readable message (no raw JSON dumps).
  function formatApiError(status, body, statusText) {
    let detail = "";
    const raw = String(body || "").trim();
    if (raw) {
      try {
        const j = JSON.parse(raw);
        detail = j?.error?.message || j?.message || j?.error?.code || "";
      } catch (_) {
        detail = raw.slice(0, 180);
      }
    }
    if (!detail && statusText) detail = String(statusText);
    if (status === 401 || status === 403) {
      return `Invalid API key (HTTP ${status}). ${detail || "Check your key at pesatrouter.com."}`;
    }
    if (status === 429) return `Rate limit reached (HTTP 429). ${detail || "Please try again shortly."}`;
    if (status === 404) return `Endpoint not found (HTTP 404). ${detail || "Check the Base URL ends with /v1."}`.trim();
    if (status >= 500) return `Server error (HTTP ${status}). ${detail || "Please try again later."}`.trim();
    return `API error (HTTP ${status}). ${detail}`.trim();
  }
  /**
   * Resilient Fetch with Exponential Backoff and Timeout
   * @param {string} url - API Endpoint URL
   * @param {RequestInit & { timeout?: number }} options - Fetch Options
   * @param {number} retries - Maximum retry attempts (default 3)
   * @param {number} backoff - Initial backoff delay in ms (default 800)
   * @returns {Promise<any>}
   */
  async function apiFetchWithRetry(url, options = {}, retries = 3, backoff = 800) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      let timeoutId = null;
      try {
        const controller = new AbortController();
        const timeoutMs = options.timeout || 35000;
        timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        const fetchOptions = {
          ...options,
          signal: controller.signal
        };

        const response = await fetch(url, fetchOptions);
        if (timeoutId) clearTimeout(timeoutId);

        if (!response.ok) {
          // Retry on Rate Limit (429) or Server Errors (5xx)
          if (response.status === 429 || response.status >= 500) {
            const errBody = await response.text().catch(() => "");
            throw new Error(formatApiError(response.status, errBody, response.statusText));
          }
          const errBody = await response.text().catch(() => "");
          throw new Error(formatApiError(response.status, errBody, response.statusText));
        }

        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          return await response.json();
        }
        return await response.text();
      } catch (err) {
        if (timeoutId) clearTimeout(timeoutId);

        const isLastAttempt = attempt === retries;
        const isAbort = err.name === "AbortError";
        const isNetworkErr = isAbort || err.message?.includes("Failed to fetch") || err.message?.includes("HTTP_");

        if (isLastAttempt || (!isNetworkErr && !err.message?.includes("HTTP_429"))) {
          throw err;
        }

        // Jittered exponential backoff
        const delay = backoff * Math.pow(2, attempt - 1) + Math.random() * 200;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * Resilient SSE (Server-Sent Events) Stream Reader for Real-time Token Delivery
   * @param {string} url - API Endpoint URL
   * @param {RequestInit & { signal?: AbortSignal }} options - Fetch Options
   * @param {Function} onChunk - Callback for incremental text chunks (delta, accumulatedText)
   * @returns {Promise<{ reply: string, success: boolean }>}
   */
  async function fetchStreamSSE(url, options = {}, onChunk = null) {
    const fetchOptions = {
      ...options,
      signal: options.signal
    };

    const response = await fetch(url, fetchOptions);
    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      throw new Error(formatApiError(response.status, errBody, response.statusText));
    }

    if (!response.body) {
      const text = await response.text();
      if (typeof onChunk === "function") onChunk(text, text);
      return { reply: text, success: true };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let accumulatedContent = "";
    let accumulatedReasoning = "";
    let buffer = "";
    // Usage asli dari stream (bila API mengirim baris usage terakhir sebelum [DONE])
    let streamUsage = null;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(":")) continue;
          if (trimmed === "data: [DONE]") continue;
          if (trimmed.startsWith("data: ")) {
            const jsonStr = trimmed.slice(6);
            try {
              const data = JSON.parse(jsonStr);
              // Beberapa provider mengirim usage di objek stream root atau di choice
              if (data.usage) streamUsage = data.usage;
              const choice = data.choices?.[0];
              const contentDelta = choice?.delta?.content ?? data.reply;
              const reasoningDelta = choice?.delta?.reasoning_content ?? choice?.delta?.reasoning;

              if (contentDelta !== undefined && contentDelta !== null && contentDelta !== "") {
                accumulatedContent += contentDelta;
                if (typeof onChunk === "function") {
                  onChunk(contentDelta, accumulatedContent);
                }
              } else if (reasoningDelta !== undefined && reasoningDelta !== null && reasoningDelta !== "") {
                accumulatedReasoning += reasoningDelta;
                if (!accumulatedContent && typeof onChunk === "function") {
                  onChunk(reasoningDelta, accumulatedReasoning);
                }
              }
            } catch (_) {}
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    const finalReply = accumulatedContent.trim() ? accumulatedContent : accumulatedReasoning;
    return { reply: finalReply, reasoning: accumulatedReasoning || "", success: true, usage: streamUsage || null };
  }

  const ApiClient = {
    fetchWithRetry: apiFetchWithRetry,
    fetchStreamSSE: fetchStreamSSE
  };

  if (typeof globalThis !== "undefined") {
    globalThis.apiFetchWithRetry = apiFetchWithRetry;
    globalThis.fetchStreamSSE = fetchStreamSSE;
    globalThis.PesatApiClient = ApiClient;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { apiFetchWithRetry, fetchStreamSSE, ApiClient };
  }
})();
