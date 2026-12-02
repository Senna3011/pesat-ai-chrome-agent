// agent-engine.js - Typed, dependency-free core for planning, tool safety, receipts, and verification
(() => {
  const SCHEMA_VERSION = 1;
  const MODES = new Set(["answer", "research", "execute", "hybrid"]);
  const TASK_STATUSES = new Set(["CLASSIFY", "PLAN", "OBSERVE", "RETRIEVE", "ACT", "VERIFY", "RECOVER", "FINALIZE", "DONE", "FAILED", "CANCELLED", "WAITING_USER", "EXECUTING", "PLANNING"]);
  const STEP_KINDS = new Set(["retrieve", "observe", "analyze", "act", "verify", "compose"]);
  const STEP_STATUSES = new Set(["pending", "in_progress", "done", "failed", "skipped"]);
  const SIDE_EFFECTS = new Set(["none", "local", "external"]);
  const RISKS = new Set(["low", "medium", "high"]);
  const ERROR_TYPES = new Set([
    "TARGET_NOT_FOUND", "PAGE_CHANGED", "AUTH_REQUIRED", "PERMISSION_DENIED",
    "RATE_LIMITED", "NETWORK_ERROR", "INVALID_INPUT", "VERIFICATION_FAILED",
    "USER_PRESENCE_REQUIRED", "UNSUPPORTED", "TIMEOUT", "PARSE_ERROR", "EXECUTION_FAILED"
  ]);

  const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const nowIso = () => new Date().toISOString();
  const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  function classifyTask(goal = "", contextRefs = []) {
    const text = String(goal).trim();
    const isNavigationOrSearch = /(?:(?:ke|buka|kunjungi|akses|open|go\s*to)\s+[a-zA-Z0-9.-]+|cari\s+.+\s+(?:di|pada|ke)|cari\s+berita\s+(?:di|ke)|(?:di|ke)\s+(?:cnn|detik|kompas|tribun|kumparan|tempo|liputan6|antara|cnbc|viva|tirto|google|bing|wikipedia))/i.test(text) ||
      /(?:(?:ke|buka|kunjungi)\s+(?:cnn|detik|kompas|tribun|kumparan|tempo|liputan6|antara|cnbc|viva|tirto))/i.test(text) ||
      /(?:cari\s+(?:berita|informasi|artikel|data)\s+(?:tentang|mengenai)?\s+)/i.test(text);

    const isSearchOnCurrentPage = /^(?:tolong\s+|mohon\s+)?(?:cari|carikan|search)\s+[^,.?]{2,}/i.test(text) &&
      !/(?:cari\s+(?:tahu|tau|kenapa|mengapa|apa|siapa|dimana|kapan|bagaimana|detail|jelaskan|penjelasan|artinya|maksud))/i.test(text);

    const isContentDrafting = !isNavigationOrSearch && /(?:draft|draf|berita|artikel|konten|surat|paragraf|naskah|tweet|thread|postingan|ulasan|ringkasan|makalah|esai)/i.test(text) &&
      !/(?:posting\s+ke|post\s+ke|kirim\s+ke|upload|unggah\s+ke|buka\s+komposer|isi\s+form|autofill|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos)|tempel.*(?:threads|x|twitter))/i.test(text);

    const isSerpCheck = /(?:(?:cek|cari|temukan|lihat|lacak)\s+(?:posisi|ranking|peringkat|urutan|halaman|website|situs)|(?:posisi|ranking|peringkat|urutan|halaman)\s+berapa|(?:serp|ranking\s+google|posisi\s+google))/i.test(text) &&
      /(?:keyword|kata\s+kunci|kw\b|di\s+google|serp)/i.test(text);

    const isMultiStep = /(?:lalu|kemudian|setelah\s+itu|\bthen\b|setelahnya|dan\s+(?:buka|paste|tempel|masukkan|kirim)|(?:buka|kunjungi).*(?:lalu|kemudian|setelah|paste|tempel))/i.test(text);

    const mutating = !isContentDrafting && /(?:\b(?:kirim|send|publish|post|hapus|delete|checkout|bayar|transfer|beli|submit|ubah|update|append|login)\b|\btulis\s+ke\b|\bisi\s+form\b)/i.test(text);
    const browserAction = !isContentDrafting && (/\b(buka|open|kunjungi|akses|klik|click|ketik|isi\s+form|pilih|scroll|navigate|unduh|download)\b/i.test(text) || mutating || isSerpCheck || isMultiStep || isSearchOnCurrentPage || /(?:isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos))/i.test(text));
    const research = /\b(riset|research|bandingkan|compare|sumber|referensi|knowledge|dokumen tersimpan|multi[- ]?site)\b/i.test(text);
    const analysis = isContentDrafting || /\b(rangkum|ringkas|analisis|audit|review|tinjau|bedah|evaluasi|periksa|cek|jelaskan|apa|mengapa|bagaimana|rekomendasi|tulis|buatkan|ganti|ubah|persingkat|susun)\b/i.test(text) || text.includes("?");
    const ambiguity = text.length < 3 || /\b(itu|ini|yang tadi)\b/i.test(text) && !contextRefs.length;
    let mode = "answer";
    if (browserAction && (analysis || research)) mode = "hybrid";
    else if (browserAction) mode = "execute";
    else if (research) mode = "research";
    return {
      mode,
      capabilities: [
        ...(browserAction ? ["browser"] : []),
        ...(research ? ["knowledge"] : []),
        ...(analysis ? ["analysis"] : [])
      ],
      risk: mutating ? "high" : (browserAction ? "medium" : "low"),
      ambiguity,
      confidence: text ? (ambiguity ? 0.55 : 0.9) : 0
    };
  }

  function isSimpleDirectTask(goal = "") {
    const text = String(goal).trim();
    if (/(?:serp|ranking|posisi.*berapa|cek.*keyword)/i.test(text)) return false;
    if (/(?:lalu|kemudian|setelah\s+itu|\bthen\b|setelahnya|dan\s+(?:buka|paste|tempel|masukkan|kirim)|(?:buka|kunjungi).*(?:lalu|kemudian|setelah|paste|tempel))/i.test(text)) return false;
    if (/^(?:tolong\s+|mohon\s+)?(?:buka|open|kunjungi|akses|go\s*to)\s+(?:website\s+|situs\s+|url\s+)?(?:https?:\/\/)?[^\s]+\.[a-z]{2,}(?:\/[^\s]*)?\s*$/i.test(text)) return true;
    if (/^(?:tolong\s+|mohon\s+)?(?:klik|click|tekan|pilih)\s+[^,;]+$/i.test(text)) return true;
    const classified = classifyTask(text);
    return classified.mode === "answer" && !classified.ambiguity;
  }

  function shouldUsePlanner(goal = "", contextRefs = []) {
    const classified = classifyTask(goal, contextRefs);
    if (isSimpleDirectTask(goal)) return false;
    return classified.mode === "research" || classified.mode === "hybrid" ||
      /\b(lalu|kemudian|setelah itu|dan kemudian|multi[- ]?site|beberapa|semua tab|laporan|workflow)\b/i.test(String(goal));
  }

  function createTaskSpec({ id, goal, mode, capabilities, risk, contextRefs = [], status = "CLASSIFY", budget = {}, createdAt } = {}) {
    const classified = classifyTask(goal, contextRefs);
    const task = {
      id: id || makeId("task"),
      goal: String(goal || "").trim(),
      mode: mode || classified.mode,
      capabilities: Array.isArray(capabilities) ? [...new Set(capabilities.map(String))] : classified.capabilities,
      risk: risk || classified.risk,
      contextRefs: Array.isArray(contextRefs) ? contextRefs.map((ref) => typeof ref === "string" ? ref : String(ref?.sourceId || ref?.id || "")).filter(Boolean) : [],
      status,
      budget: {
        maxSteps: Math.max(1, Number(budget.maxSteps) || 30),
        maxRetriesPerStep: Math.max(0, Number(budget.maxRetriesPerStep) || 3),
        maxReplans: Math.max(0, Number(budget.maxReplans) || 2)
      },
      createdAt: createdAt || nowIso(),
      schemaVersion: SCHEMA_VERSION
    };
    const errors = [];
    if (!task.goal) errors.push("goal is required");
    if (!MODES.has(task.mode)) errors.push(`invalid mode: ${task.mode}`);
    if (!RISKS.has(task.risk)) errors.push(`invalid risk: ${task.risk}`);
    if (!TASK_STATUSES.has(task.status)) errors.push(`invalid status: ${task.status}`);
    if (errors.length) throw Object.assign(new Error(errors.join("; ")), { code: "INVALID_INPUT", errors });
    return task;
  }

  function normalizePlanStep(step, index = 0) {
    const raw = typeof step === "string" ? { objective: step } : (step || {});
    return {
      id: String(raw.id ?? `step-${index + 1}`),
      objective: String(raw.objective || raw.description || "").trim().slice(0, 500),
      kind: raw.kind || (raw.tool ? "act" : "analyze"),
      dependencies: Array.isArray(raw.dependencies) ? raw.dependencies.map(String) : [],
      tool: raw.tool ? String(raw.tool) : null,
      inputs: isObject(raw.inputs) ? raw.inputs : {},
      successCriteria: Array.isArray(raw.successCriteria) ? raw.successCriteria.slice(0, 10) : [],
      sideEffect: raw.sideEffect || "none",
      risk: raw.risk || "low",
      maxAttempts: Math.min(5, Math.max(1, Number(raw.maxAttempts) || 2)),
      status: raw.status || "pending",
      description: String(raw.objective || raw.description || "").trim().slice(0, 500)
    };
  }

  function validatePlan(plan, { availableTools = [], maxSteps = 10, taskRisk = "high" } = {}) {
    const rawSteps = Array.isArray(plan) ? plan : plan?.plan;
    const errors = [];
    if (!Array.isArray(rawSteps) || rawSteps.length === 0) return { valid: false, errors: ["plan must contain at least one step"], plan: [] };
    if (rawSteps.length > maxSteps) errors.push(`plan exceeds the limit of ${maxSteps} steps`);
    const steps = rawSteps.slice(0, maxSteps).map(normalizePlanStep);
    const ids = new Set();
    const toolNames = new Set(availableTools.map((tool) => typeof tool === "string" ? tool : tool?.function?.name || tool?.name).filter(Boolean));
    const riskRank = { low: 0, medium: 1, high: 2 };

    for (const step of steps) {
      if (!step.id || ids.has(step.id)) errors.push(`duplicate/invalid step id: ${step.id}`);
      ids.add(step.id);
      if (!step.objective) errors.push(`objective is empty at ${step.id}`);
      if (!STEP_KINDS.has(step.kind)) errors.push(`invalid kind at ${step.id}`);
      if (!SIDE_EFFECTS.has(step.sideEffect)) errors.push(`invalid sideEffect at ${step.id}`);
      if (!RISKS.has(step.risk)) errors.push(`invalid risk at ${step.id}`);
      if (!STEP_STATUSES.has(step.status)) errors.push(`invalid status at ${step.id}`);
      if (step.kind === "act" && !step.tool) errors.push(`tool is required for act step ${step.id}`);
      if (step.tool && !toolNames.has(step.tool)) errors.push(`tool not available: ${step.tool}`);
      if ((riskRank[step.risk] ?? 99) > (riskRank[taskRisk] ?? 0)) errors.push(`step ${step.id} risk exceeds the task risk`);
      if ((step.kind === "act" || step.kind === "verify") && step.successCriteria.length === 0) errors.push(`successCriteria is required at ${step.id}`);
    }

    const byId = new Map(steps.map((step, index) => [step.id, index]));
    for (const [index, step] of steps.entries()) {
      for (const dependency of step.dependencies) {
        if (!byId.has(dependency)) errors.push(`dependency not found at ${step.id}: ${dependency}`);
        else if (byId.get(dependency) >= index) errors.push(`dependency must precede ${step.id}: ${dependency}`);
      }
    }
    return { valid: errors.length === 0, errors, plan: steps };
  }

  function parseStrictJSON(raw, label = "response") {
    if (isObject(raw) || Array.isArray(raw)) return raw;
    if (typeof raw !== "string") throw Object.assign(new Error(`${label} is not JSON`), { code: "PARSE_ERROR" });
    let text = raw.trim();
    const fenced = text.match(/^```json\s*([\s\S]*?)\s*```$/i);
    if (fenced) text = fenced[1].trim();
    if (!text || (!text.startsWith("{") && !text.startsWith("["))) {
      throw Object.assign(new Error(`${label} does not contain pure JSON`), { code: "PARSE_ERROR" });
    }
    try {
      return JSON.parse(text);
    } catch (error) {
      throw Object.assign(new Error(`${label} invalid JSON: ${error.message}`), { code: "PARSE_ERROR" });
    }
  }

  function validateSchema(value, schema = {}, path = "$") {
    const errors = [];
    if (!schema || Object.keys(schema).length === 0) return errors;
    if (schema.enum && !schema.enum.some((candidate) => Object.is(candidate, value))) errors.push(`${path} must be one of the enum values`);
    const type = Array.isArray(value) ? "array" : value === null ? "null" : (Number.isInteger(value) ? "integer" : typeof value);
    const accepted = Array.isArray(schema.type) ? schema.type : (schema.type ? [schema.type] : []);
    if (accepted.length && !accepted.includes(type) && !(type === "integer" && accepted.includes("number"))) {
      errors.push(`${path} must be of type ${accepted.join("|")}`);
      return errors;
    }
    if (typeof value === "string") {
      if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path} is too short`);
      if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${path} is too long`);
      if (schema.pattern) {
        try { if (!new RegExp(schema.pattern).test(value)) errors.push(`${path} does not match the pattern`); }
        catch (_) { errors.push(`${path} has an invalid schema pattern`); }
      }
    }
    if (typeof value === "number") {
      if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path} is below the minimum`);
      if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path} is above the maximum`);
    }
    if (Array.isArray(value)) {
      if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path} has too few items`);
      if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path} has too many items`);
      value.forEach((item, index) => errors.push(...validateSchema(item, schema.items || {}, `${path}[${index}]`)));
    }
    if (isObject(value)) {
      const properties = schema.properties || {};
      for (const required of schema.required || []) if (!hasOwn(value, required)) errors.push(`${path}.${required} is required`);
      for (const [key, item] of Object.entries(value)) {
        if (properties[key]) errors.push(...validateSchema(item, properties[key], `${path}.${key}`));
        else if (schema.additionalProperties === false) errors.push(`${path}.${key} is not allowed`);
      }
    }
    return errors;
  }

  function validateToolArguments(args, schema) {
    const errors = validateSchema(args, schema || { type: "object" });
    return { valid: errors.length === 0, errors, value: errors.length ? null : args };
  }

  function redact(value, redactFields = []) {
    const sensitive = new Set(["password", "passwd", "token", "authorization", "apiKey", "secret", "cookie", ...redactFields].map((key) => String(key).toLowerCase()));
    const walk = (item) => {
      if (Array.isArray(item)) return item.map(walk);
      if (!isObject(item)) return item;
      return Object.fromEntries(Object.entries(item).map(([key, child]) => [key, sensitive.has(key.toLowerCase()) ? "[REDACTED]" : walk(child)]));
    };
    return walk(value);
  }

  function createActionReceipt({ id, stepId, tool, validatedInput = {}, startedAt, finishedAt, success = false, errorType = null, observationRef = null, beforeState = null, afterState = null, verification = [] } = {}) {
    const normalizedError = errorType && ERROR_TYPES.has(errorType) ? errorType : (errorType ? "EXECUTION_FAILED" : null);
    return {
      id: id || makeId("receipt"),
      stepId: String(stepId || ""),
      tool: String(tool || "unknown"),
      validatedInput,
      startedAt: startedAt || nowIso(),
      finishedAt: finishedAt || nowIso(),
      success: Boolean(success),
      errorType: normalizedError,
      observationRef,
      beforeState,
      afterState,
      verification: Array.isArray(verification) ? verification : [],
      schemaVersion: SCHEMA_VERSION
    };
  }

  function verifyDeterministically({ action = {}, result = {}, beforeState = {}, afterState = {}, successCriteria = [] } = {}) {
    const checks = [];
    if (!result || result.success !== true) {
      checks.push({ type: "execution", passed: false, detail: result?.message || result?.error || "Eksekusi gagal" });
      return { status: "failed", passed: false, conclusive: true, checks, errorType: result?.errorType || "EXECUTION_FAILED" };
    }
    const actionType = action.actionType || action.action || action.type || "";
    if (["navigate", "navigate_to"].includes(actionType)) {
      const expected = String(action.url || action.value || "");
      const actual = String(afterState.url || result.url || result.raw?.url || "");
      let passed = Boolean(actual && actual !== String(beforeState.url || ""));
      if (expected && actual) {
        try { passed = new URL(actual).hostname === new URL(expected).hostname; }
        catch (_) { passed = actual.startsWith(expected); }
      }
      checks.push({ type: "url", passed, expected, actual });
    }
    if (["type", "type_text", "fill"].includes(actionType) && hasOwn(result, "valueReadBack")) {
      const expected = String(action.text ?? action.value ?? "");
      const actual = String(result.valueReadBack ?? "");
      checks.push({ type: "value", passed: actual === expected, expectedLength: expected.length, actualLength: actual.length });
    }
    if (actionType === "click" || actionType === "click_element") {
      const changed = result.stateChanged === true || (beforeState.url && afterState.url && beforeState.url !== afterState.url);
      if (changed) checks.push({ type: "state-change", passed: true });
    }
    if (Number.isFinite(result.rows?.length)) checks.push({ type: "row-count", passed: result.rows.length > 0, actual: result.rows.length });
    if (result.checksum) checks.push({ type: "checksum", passed: typeof result.checksum === "string" && result.checksum.length > 0 });

    for (const criterion of successCriteria) {
      if (!isObject(criterion)) continue;
      if (criterion.type === "url_matches") {
        let passed = false;
        try { passed = new RegExp(criterion.pattern).test(String(afterState.url || "")); } catch (_) {}
        checks.push({ type: criterion.type, passed, pattern: criterion.pattern });
      } else if (criterion.type === "min_rows") {
        checks.push({ type: criterion.type, passed: Number(result.rows?.length || 0) >= Number(criterion.value || 1) });
      } else if (criterion.type === "result_field_equals") {
        checks.push({ type: criterion.type, passed: result[criterion.field] === criterion.value, field: criterion.field });
      }
    }
    if (!checks.length) return { status: "inconclusive", passed: false, conclusive: false, checks: [] };
    const passed = checks.every((check) => check.passed);
    return { status: passed ? "passed" : "failed", passed, conclusive: true, checks, errorType: passed ? null : "VERIFICATION_FAILED" };
  }

  // Fast lookup intent: "cek apakah ada <channel/akun> bernama X di <platform>".
  // Returns { platform, query, searchUrl } so the sidepanel can answer with a
  // single navigate + scan + chat call instead of the slow planner/loop/validator.
  function parseLookupIntent(goal = "") {
    const text = String(goal).trim();
    const hasCheckVerb = /(?:cek|check|pastikan|memastikan|verify|lihat|periksa)/i.test(text);
    const hasExistence = /(?:apakah|whether)\s+(?:ada|terdapat|exists|available)/i.test(text) ||
      /(?:ada|terdapat|exists|there\s+(?:is|are))\s+/i.test(text);
    if (!hasCheckVerb || !hasExistence) return null;

    const platforms = [
      { key: "youtube", re: /youtube|\byt\b/i, build: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
      { key: "twitter", re: /twitter|x\.com/i, build: (q) => `https://twitter.com/search?q=${encodeURIComponent(q)}&f=user` },
      { key: "instagram", re: /instagram|\big\b/i, build: (q) => `https://www.instagram.com/web/search/topsearch/?query=${encodeURIComponent(q)}` },
      { key: "tiktok", re: /tiktok/i, build: (q) => `https://www.tiktok.com/search?q=${encodeURIComponent(q)}` },
      { key: "facebook", re: /facebook|\bfb\b/i, build: (q) => `https://www.facebook.com/search/top?q=${encodeURIComponent(q)}` },
      { key: "linkedin", re: /linkedin/i, build: (q) => `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}` },
      { key: "github", re: /github/i, build: (q) => `https://github.com/search?q=${encodeURIComponent(q)}&type=users` },
      { key: "reddit", re: /reddit/i, build: (q) => `https://www.reddit.com/search/?q=${encodeURIComponent(q)}` }
    ];
    const platform = platforms.find((p) => p.re.test(text) && p.re.test(text));
    if (!platform) return null;

    const platformWords = "youtube|yt|twitter|x\\.com|instagram|ig|tiktok|facebook|fb|linkedin|github|reddit";
    const trailingPlatformRe = new RegExp(`\\s*(?:di|on|in|pada|dlm)?\\s*(?:${platformWords})\\s*$`, "i");

    let name = "";
    const namedM = text.match(/(?:bernama|namanya|called|named|with\s+the\s+name)\s+["'“]?(.+)$/i);
    const adaM = text.match(/(?:ada|terdapat|exists|there\s+(?:is|are))\s+["'“]?(.+)$/i);
    const raw = namedM ? namedM[1] : (adaM ? adaM[1] : "");
    if (raw) {
      name = raw
        .replace(new RegExp(`\\s+(?:di|on|in|pada|dlm)\\s+(?:${platformWords})\\b.*$`, "i"), "")
        .replace(trailingPlatformRe, "")
        .replace(/["'”]+$/g, "")
        .replace(/^(?:channel|akun|account|user|profil|profile|kreator|creator)\s+/i, "")
        .trim();
    }
    if (!name) return null;

    return { platform: platform.key, query: name, searchUrl: platform.build(name) };
  }

  // Pure routing resolver yang mencerminkan urutan prioritas startTask (tanpa DOM):
  // lookup (fast path) > analysis/summary gate > agent loop. Dipakai untuk test integrasi
  // agar frasa lookup tidak lagi ter-shadow oleh gate analisis.
  function resolveStartTaskRoute(goal = "") {
    const text = String(goal);
    if (parseLookupIntent(text)) return "lookup";

    const isBrowseAndSearchGoal = /(?:buka|kunjungi|open|go\s*to|akses|ke)\s+.+\s+(?:dan|lalu|kemudian|setelah\s+itu)\s+(?:cari|search|temukan|carikan|riset)/i.test(text) ||
      /(?:cari|search|temukan|carikan|riset)\s+.+\s+(?:di|pada|ke)\s+[a-zA-Z0-9.-]+/i.test(text) ||
      /(?:cari|search|temukan|carikan|riset)\s+(?:berita|info|informasi|artikel|tentang)\s+.+/i.test(text);
    const isSocialActionInGoal = /(?:posting|post|tweet|unggah|publikasikan|komposer|tempelkan.*(?:twitter|x|threads|medsos)|buka\s+komposer|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos))/i.test(text);
    const isFormFillingActionInGoal = /(?:isi\s+(?:seluruh\s+|semua\s+)?(?:form|formulir|field|kolom|data)|autofill)/i.test(text);
    const isDraftingOrRewritingGoal = /(?:draft|draf|berita|artikel|konten|surat|paragraf|naskah|tweet|thread|postingan)\b/i.test(text) &&
      !/(?:posting\s+ke|post\s+ke|kirim\s+ke|upload|unggah\s+ke|buka\s+komposer|isi\s+form|autofill|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos))/i.test(text) &&
      !((/(?:cari|search|riset)/i.test(text)) && /[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(text)) &&
      !isBrowseAndSearchGoal;
    const isAnalysisOrSummaryGoal = (isDraftingOrRewritingGoal && !isBrowseAndSearchGoal) || (!isSocialActionInGoal && !isFormFillingActionInGoal && !isBrowseAndSearchGoal && (
      /(?:rangkum|ringkas|summarize|ringkasan|rangkuman|intisari|poin\s+penting)\b/i.test(text) ||
      /(?:^|\b)(?:analisa|analisis|analyze|analysis|audit|review|tinjau|bedah|evaluasi|periksa|cek|riset)\b/i.test(text) ||
      /(?:^|\b)(?:gimana|gmn|bagaimana|bgm|apa|apakah|kenapa|mengapa|siapa|dimana|kapan|berapa|how|what|why|where|when|which|fix|cara|solusi|perbaiki|remediasi|mengatasi|jelaskan|terangkan|bahas|ulas|kode|contoh|panduan|langkah|rekomendasi)\b/i.test(text) ||
      /\?/.test(text)
    ) && !/(?:klik|click|isi\s+form|login|register|checkout|pesan|scroll|ketik\s+di|input\s+ke|centang|select|tekan)/i.test(text));

    if (isAnalysisOrSummaryGoal) return "analysis";
    return "agent";
  }

  const AgentEngine = {
    SCHEMA_VERSION,
    ERROR_TYPES: [...ERROR_TYPES],
    classifyTask,
    isSimpleDirectTask,
    shouldUsePlanner,
    createTaskSpec,
    normalizePlanStep,
    validatePlan,
    parseStrictJSON,
    validateSchema,
    validateToolArguments,
    redact,
    createActionReceipt,
    verifyDeterministically,
    parseLookupIntent,
    resolveStartTaskRoute
  };

  if (typeof globalThis !== "undefined") globalThis.PesatAgentEngine = AgentEngine;
  if (typeof module !== "undefined" && module.exports) module.exports = AgentEngine;
})();
