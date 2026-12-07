// skills/web-search.js - Live Web Search Skill (no API key)
// Mencari info terkini via Bing (utama) / DuckDuckGo (fallback) dengan
// mengekstrak hasil dari halaman pencarian (judul, URL, cuplikan).
(() => {
  const clean = (url) => {
    try {
      return globalThis.PesatSourceResolver?.cleanUrl?.(url) || String(url || "");
    } catch (_) {
      return String(url || "");
    }
  };

  const MAX_SUMMARY_SOURCES = 3;

  const WebSearchSkill = {
    name: "web-search",
    description: "Live web search for up-to-date information (news, prices, official data) without an API key. Returns clean result links.",
    tools: [
      {
        type: "function",
        function: {
          name: "web_search",
          description: "Search the live web for current information and return results with titles, URLs, and snippets. Use for real-time/terkini queries.",
          parameters: {
            type: "object",
            properties: {
              query: { type: "string", minLength: 2, maxLength: 400, description: "Search query / topic." },
              maxResults: { type: "number", minimum: 1, maximum: 10, description: "Maximum results to return (default 8)." }
            },
            required: ["query"],
            additionalProperties: false
          }
        }
      }
    ],

    systemPromptRules: "- Use the `web_search` tool when the user asks for up-to-date/real-time info (today's news, latest prices/rates, updated official data). Present a **Sources** section with clean clickable links. Never fabricate data you could not retrieve. Provide a concise summary in English based on the retrieved sources. Use at most 3 sources for the summary; list remaining sources under **Official Sources** with their URLs.",

    async execute(toolName, params, ctx = {}) {
      if (toolName !== "web_search") {
        return { success: false, error: `Unknown web-search tool: ${toolName}` };
      }

      const query = String(params?.query || "").trim();
      const maxResults = Math.min(Math.max(Number(params?.maxResults) || 8, 1), 10);
      if (query.length < 2) {
        return { success: false, error: "Query too short." };
      }

      const runEngine = async (engine) => {
        const url = engine === "bing"
          ? `https://www.bing.com/search?q=${encodeURIComponent(query)}`
          : `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
        ctx.showStatusIndicator?.(`Searching the web (${engine})...`);
        await ctx.sendToBackground?.({ action: "NAVIGATE_TAB", url });
        await new Promise(r => setTimeout(r, 800));
        await ctx.sendToContentScript?.({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 2000, stableWindowMs: 300 }).catch?.(() => {});
        const res = await ctx.sendToContentScript?.({ type: "EXTRACT_WEB_RESULTS", maxResults });
        const items = Array.isArray(res?.results) ? res.results : [];
        return items
          .map(it => ({ title: String(it.title || "").trim(), url: clean(it.url), snippet: String(it.snippet || "").trim() }))
          .filter(it => it.title && /^https?:\/\//i.test(it.url))
          .slice(0, maxResults);
      };

      let results = [];
      let engine = "bing";
      try {
        results = await runEngine("bing");
        if (!results.length) { engine = "duckduckgo"; results = await runEngine("duckduckgo"); }
      } catch (err) {
        return { success: false, error: `Web search failed: ${err.message}` };
      }

      if (!results.length) {
        return { success: false, error: `No results for "${query}".`, results: [], engine };
      }

      // Pisahkan sumber untuk ringkasan (maks 3) dan sumber tambahan (daftar resmi)
      const summarySources = results.slice(0, MAX_SUMMARY_SOURCES);
      const officialSources = results.slice(MAX_SUMMARY_SOURCES).map(r => ({
        title: r.title,
        url: r.url
      }));

      return {
        success: true,
        engine,
        query,
        results: summarySources,
        officialSources,
        totalResults: results.length,
        message: `Found ${results.length} result(s) for "${query}".`
      };
    }
  };

  if (typeof globalThis !== "undefined") {
    globalThis.PesatWebSearchSkill = WebSearchSkill;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = WebSearchSkill;
  }
})();
