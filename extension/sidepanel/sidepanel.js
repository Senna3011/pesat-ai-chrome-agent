// sidepanel.js - Pesat AI Browser Agent v5.0 (Computer-Use Grade)
// Task State Machine: Planner → Navigator → Validator dengan scratchpad persisten,
// confirmation gate, artifacts, vision grounding, tab management, dan Google Skills.
// (PLAN-COMPUTER-USE.md Phase 1, 3, 6, 7)

document.addEventListener("DOMContentLoaded", async () => {
  // ═══════════════════════════════════════════════════
  // DOM ELEMENTS
  // ═══════════════════════════════════════════════════
  const chatArea = document.getElementById("chatArea");
  const promptInput = document.getElementById("promptInput");
  const btnSend = document.getElementById("btnSend");
  const agentStatus = document.getElementById("agentStatus");
  const logToggle = document.getElementById("logToggle");
  const logContent = document.getElementById("logContent");
  const logIcon = document.getElementById("logIcon");
  const stopBar = document.getElementById("stopBar");
  const btnStopAgent = document.getElementById("btnStopAgent");

  const agentStatusIndicator = document.getElementById("agentStatusIndicator");
  const statusIndicatorText = document.getElementById("statusIndicatorText");

  const btnClearCurrentChat = document.getElementById("btnClearCurrentChat");
  const clearChatModal = document.getElementById("clearChatModal");
  const btnCancelClearChat = document.getElementById("btnCancelClearChat");
  const btnConfirmClearChat = document.getElementById("btnConfirmClearChat");
  const btnNewChat = document.getElementById("btnNewChat");
  const btnHistory = document.getElementById("btnHistory");
  const btnMemory = document.getElementById("btnMemory");
  const btnSettings = document.getElementById("btnSettings");
  const btnMoreMenu = document.getElementById("btnMoreMenu");
  const moreDropdown = document.getElementById("moreDropdown");
  const welcomeView = document.getElementById("welcomeView");

  // Generic modal dialog (menggantikan alert/confirm/prompt bawaan)
  const genericModal = document.getElementById("genericModal");
  const genericModalIcon = document.getElementById("genericModalIcon");
  const genericModalTitle = document.getElementById("genericModalTitle");
  const genericModalDesc = document.getElementById("genericModalDesc");
  const genericModalInput = document.getElementById("genericModalInput");
  const genericModalInputValue = document.getElementById("genericModalInputValue");
  const genericModalCancel = document.getElementById("genericModalCancel");
  const genericModalOk = document.getElementById("genericModalOk");

  const historyDrawer = document.getElementById("historyDrawer");
  const btnCloseHistory = document.getElementById("btnCloseHistory");
  const btnDrawerNewChat = document.getElementById("btnDrawerNewChat");
  const sessionList = document.getElementById("sessionList");
  const btnClearHistory = document.getElementById("btnClearHistory");

  const memoryDrawer = document.getElementById("memoryDrawer");
  const btnCloseMemory = document.getElementById("btnCloseMemory");
  const memoryList = document.getElementById("memoryList");
  const memoryCategorySelect = document.getElementById("memoryCategorySelect");
  const memoryInputText = document.getElementById("memoryInputText");
  const btnAddMemory = document.getElementById("btnAddMemory");
  const btnClearMemory = document.getElementById("btnClearMemory");

  const settingsPanel = document.getElementById("settingsPanel");
  const btnCloseSettings = document.getElementById("btnCloseSettings");
  const btnCancelSettings = document.getElementById("btnCancelSettings");
  const btnSaveSettings = document.getElementById("btnSaveSettings");
  const apiUrlInput = document.getElementById("apiUrlInput");
  const settingsProviderSelect = document.getElementById("settingsProviderSelect");
  const apiFormatSelect = document.getElementById("apiFormatSelect");
  const apiKeyInput = document.getElementById("apiKeyInput");
  const modelNameInput = document.getElementById("modelNameInput");
  const settingsSessionOnly = document.getElementById("settingsSessionOnly");
  const settingsAutoPasteDocs = document.getElementById("settingsAutoPasteDocs");
  const settingsEnableInPageToolbar = document.getElementById("settingsEnableInPageToolbar");
  const settingsAutoSwitchModel = document.getElementById("settingsAutoSwitchModel");
  const settingsEnableWebSearch = document.getElementById("settingsEnableWebSearch");
  const settingsEnableTelemetry = document.getElementById("settingsEnableTelemetry");
  const btnSettingsTest = document.getElementById("btnSettingsTest");
  const settingsTestResult = document.getElementById("settingsTestResult");
  const btnToggleSettingsKey = document.getElementById("btnToggleSettingsKey");
  const statTodayRequests = document.getElementById("statTodayRequests");
  const statTodayTokens = document.getElementById("statTodayTokens");
  const googleClientIdInput = document.getElementById("googleClientIdInput");
  const btnGoogleConnect = document.getElementById("btnGoogleConnect");
  const googleStatusEl = document.getElementById("googleStatus");
  const googleAlertBox = document.getElementById("googleAlertBox");
  const btnToggleGoogleGuide = document.getElementById("btnToggleGoogleGuide");
  const googleGuideBox = document.getElementById("googleGuideBox");
  const displayRedirectUri = document.getElementById("displayRedirectUri");
  const btnCopyRedirectUri = document.getElementById("btnCopyRedirectUri");

  // Onboarding Wizard Elements (BYOK First-Run)
  const onboardingModal = document.getElementById("onboardingModal");
  const wizardBaseUrl = document.getElementById("wizardBaseUrl");
  const wizardProvider = document.getElementById("wizardProvider");
  const wizardApiFormat = document.getElementById("wizardApiFormat");
  const wizardApiKey = document.getElementById("wizardApiKey");
  const wizardSessionOnly = document.getElementById("wizardSessionOnly");
  const btnWizardTest = document.getElementById("btnWizardTest");
  const wizardTestResult = document.getElementById("wizardTestResult");
  const btnWizardSave = document.getElementById("btnWizardSave");
  const btnToggleWizardKey = document.getElementById("btnToggleWizardKey");
  const wizardModelItemsList = document.getElementById("wizardModelItemsList");
  const settingsModelItemsList = document.getElementById("settingsModelItemsList");
  const btnWizardAddModel = document.getElementById("btnWizardAddModel");
  const btnSettingsAddModel = document.getElementById("btnSettingsAddModel");
  const wizardProviderToggle = document.getElementById("wizardProviderToggle");
  const settingsProviderToggle = document.getElementById("settingsProviderToggle");
  const btnWizardMore = document.getElementById("btnWizardMore");
  const btnWizardClose = document.getElementById("btnWizardClose");

  // Composer Context & File Attachment Elements (§ 5, 6, 11, 79, 80 PRD)
  const composerChipsTray = document.getElementById("composerChipsTray");
  const mentionPicker = document.getElementById("mentionPicker");
  const mentionPickerList = document.getElementById("mentionPickerList");
  const btnAttachFile = document.getElementById("btnAttachFile");
  const btnToggleActiveTabContext = document.getElementById("btnToggleActiveTabContext");
  const contextIndicatorDot = document.getElementById("contextIndicatorDot");
  const activeTabContextStatus = document.getElementById("activeTabContextStatus");
  const btnTriggerMention = document.getElementById("btnTriggerMention");
  const fileInput = document.getElementById("fileInput");
  const dropOverlay = document.getElementById("dropOverlay");

  const quickChipsContainer = document.getElementById("quickChipsContainer");
  const btnSlideChipsLeft = document.getElementById("btnSlideChipsLeft");
  const btnSlideChipsRight = document.getElementById("btnSlideChipsRight");
  const chipSummarize = document.getElementById("chipSummarize");
  const chipExtract = document.getElementById("chipExtract");
  const chipAutoFill = document.getElementById("chipAutoFill");
  const chipAuditSecurity = document.getElementById("chipAuditSecurity");
  const chipSeoAnalysis = document.getElementById("chipSeoAnalysis");
  const chipCopyText = document.getElementById("chipCopyText");
  const chipToggleMarkers = document.getElementById("chipToggleMarkers");
  const btnComposerModel = document.getElementById("btnComposerModel");
  const composerModelName = document.getElementById("composerModelName");

  // Bug Report & Token Tracker Elements
  const btnBugReport = document.getElementById("btnBugReport");
  const bugReportModal = document.getElementById("bugReportModal");
  const btnCloseBugReport = document.getElementById("btnCloseBugReport");
  const btnCancelBugReport = document.getElementById("btnCancelBugReport");
  const btnSubmitBugReport = document.getElementById("btnSubmitBugReport");
  const bugDescriptionInput = document.getElementById("bugDescriptionInput");
  const bugIncludeLogs = document.getElementById("bugIncludeLogs");
  const bugIncludeDom = document.getElementById("bugIncludeDom");
  const bugReportAlert = document.getElementById("bugReportAlert");
  const tokenTrackerBar = document.getElementById("tokenTrackerBar");
  const tokenTrackerText = document.getElementById("tokenTrackerText");
  const tokenTrackerContext = document.getElementById("tokenTrackerContext");

  // ═══════════════════════════════════════════════════
  // KONFIGURASI TERPUSAT & BYOK STATE
  // ═══════════════════════════════════════════════════
  const CFG = globalThis.PESAT_CONFIG || {
    DEFAULT_API_BASE_URL: "https://api.pesatrouter.com/v1",
    DEFAULT_MODEL: "pesat-flash",
    DEFAULT_API_FORMAT: "openai-chat",
    MAX_STEPS: 30,
    MAX_RETRIES_PER_SUBTASK: 3,
    MAX_REPLANS: 2,
    SCRATCHPAD_TAIL: 8
  };

  // ═══════════════════════════════════════════════════
  // STATE
  // ═══════════════════════════════════════════════════
  let currentSessionId = null;
  let sessions = [];
  let isAgentRunning = false;
  let shouldStopAgent = false;
  let markersVisible = false;
  let activeAbortController = null;
  let visionEnabled = true;
  let googleConnected = false;
  let isActiveTabContextEnabled = true;
  try {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(["pesat_active_tab_context"]).then((res) => {
        if (res && res.pesat_active_tab_context !== undefined) {
          isActiveTabContextEnabled = res.pesat_active_tab_context === true;
          if (typeof updateActiveTabContextUI === "function") {
            try { updateActiveTabContextUI(); } catch (_) {}
          }
        }
      }).catch(() => {});
    }
  } catch (_) {}
  let storedSettings = {
    apiBaseUrl: CFG.DEFAULT_API_BASE_URL,
    apiFormat: CFG.DEFAULT_API_FORMAT,
    apiKey: "",
    modelName: CFG.DEFAULT_MODEL,
    sessionOnly: false,
    googleClientId: "",
    autoPasteDocs: false,
    autoSwitchModel: false,
    enableWebSearch: true,
    enableTelemetry: false
  };

  // Context & File Ingestion State (§ 6, 10, 11 PRD)
  let attachedContextSources = []; // Array of ContextSource
  let mentionQuery = "";
  let mentionActiveIndex = 0;
  let currentFilteredMentionSources = [];

  // Task State Machine (Phase 1)
  let activeTask = null;
  let taskCardMsgIndex = -1;
  const TASK_STORAGE_KEY = "pesat_active_task";

  // Resolver interaktif (ask_user / confirmation)
  let askUserResolver = null;
  let confirmResolver = null;

  // Model List State matching Screenshot_17.jpg
  let modelsList = [
    { id: "pesat-lite", name: "pesat-lite", context: "1M", enabled: true },
    { id: "pesat-pro", name: "pesat-pro", context: "1M", hasInfo: true, enabled: true },
    { id: "pesat-flash", name: "pesat-flash", context: "1M", enabled: true }
  ];
  let activeModelId = "pesat-flash";

  // Execution Mode State: "full" (auto-run) | "planning" (waits for user approval after planning)
  let currentAgentMode = "full";
  let planApprovalResolver = null;
  const btnAgentMode = document.getElementById("btnAgentMode");
  const agentModeIcon = document.getElementById("agentModeIcon");
  const agentModeText = document.getElementById("agentModeText");

  function updateAgentModeUI() {
    if (!btnAgentMode) return;
    if (currentAgentMode === "planning") {
      btnAgentMode.className = "composer-mode-pill mode-planning";
      if (agentModeIcon) agentModeIcon.textContent = "📋";
      if (agentModeText) agentModeText.textContent = "Plan";
      btnAgentMode.title = "Mode: Planning (Requires user approval after plan is created). Click to switch to Full Mode.";
    } else {
      btnAgentMode.className = "composer-mode-pill";
      if (agentModeIcon) agentModeIcon.textContent = "⚡";
      if (agentModeText) agentModeText.textContent = "Full";
      btnAgentMode.title = "Mode: Full (Auto-execute until done). Click to switch to Planning Mode.";
    }
  }

  if (btnAgentMode) {
    btnAgentMode.addEventListener("click", async () => {
      currentAgentMode = currentAgentMode === "full" ? "planning" : "full";
      updateAgentModeUI();
      await chrome.storage.local.set({ pesat_agent_mode: currentAgentMode });
      appendLog(`⚙️ Execution mode switched to: ${currentAgentMode === 'planning' ? 'Planning Mode (Plan Approval Required)' : 'Full Mode (Auto-complete)'}`);
    });
  }

  // ═══════════════════════════════════════════════════
  // MARKDOWN & HTML RENDERER (Clean Semantic Parser + Responsive Tables)
  // ═══════════════════════════════════════════════════
  function parseMarkdown(text) {
    if (!text) return "";

    let rawString = text;
    if (typeof text === "object" && text !== null) {
      rawString = text.text || text.message || text.content || text.reply || JSON.stringify(text);
    } else {
      rawString = String(text);
    }

    // 1. Preserve and protect fenced code blocks
    const codeBlocks = [];
    let s = rawString.replace(/```([a-z0-9_-]*)\n([\s\S]*?)```/gi, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push(`<pre><code class="language-${lang}">${escapeHtml(code)}</code></pre>`);
      return `__CODE_BLOCK_${idx}__`;
    });

    // 2. Protect inline code
    const inlineCodes = [];
    s = s.replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = inlineCodes.length;
      inlineCodes.push(`<code>${escapeHtml(code)}</code>`);
      return `__INLINE_CODE_${idx}__`;
    });

    // 2.5 Sanitize raw text to prevent DOM-based XSS injection
    s = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // 2.7 Ensure headings preceded by text have proper double newlines
    s = s.replace(/([^\n\r])\s*(#{1,6}\s*)/g, "$1\n\n$2");

    // 3. Headers (h6 to h1, with optional leading whitespace)
    s = s.replace(/^\s*######\s+(.*$)/gim, "<h6>$1</h6>");
    s = s.replace(/^\s*#####\s+(.*$)/gim, "<h5>$1</h5>");
    s = s.replace(/^\s*####\s+(.*$)/gim, "<h4>$1</h4>");
    s = s.replace(/^\s*###\s+(.*$)/gim, "<h3>$1</h3>");
    s = s.replace(/^\s*##\s+(.*$)/gim, "<h2>$1</h2>");
    s = s.replace(/^\s*#\s+(.*$)/gim, "<h1>$1</h1>");
    s = s.replace(/(?:^|\s)#{1,6}\s+/g, " ");

    // 3.8 Blockquotes
    s = s.replace(/^\s*>\s*(.*$)/gim, "<blockquote>$1</blockquote>");
    s = s.replace(/<\/blockquote>\s*<blockquote>/g, "<br>");

    // 4. Unordered & Ordered lists — parser berbasis baris (robust untuk list campur & loose list)
    s = (function parseLists(src) {
      const lines = src.split("\n");
      const out = [];
      let listType = null; // "ul" | "ol"
      const closeList = () => {
        if (listType) {
          out.push(listType === "ul" ? "</ul>" : "</ol>");
          listType = null;
        }
      };
      const isUlLine = (l) => /^\s*[-*]\s+/.test(l);
      const isOlLine = (l) => /^\s*\d+[.)]\s+/.test(l);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const ulMatch = line.match(/^\s*[-*]\s+(.*)$/);
        const olMatch = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
        if (ulMatch) {
          if (listType !== "ul") { closeList(); out.push("<ul>"); listType = "ul"; }
          out.push(`<li>${ulMatch[1]}</li>`);
        } else if (olMatch) {
          if (listType !== "ol") {
            closeList();
            const startNum = parseInt(olMatch[1], 10) || 1;
            out.push(`<ol start="${startNum}">`);
            listType = "ol";
          }
          out.push(`<li>${olMatch[2]}</li>`);
        } else if (line.trim() === "") {
          // Loose list: pertahankan list bila baris kosong diikuti item sejenis.
          let j = i + 1;
          while (j < lines.length && lines[j].trim() === "") j++;
          const next = lines[j] || "";
          if ((listType === "ul" && isUlLine(next)) || (listType === "ol" && isOlLine(next))) {
            continue;
          }
          closeList();
          out.push(line);
        } else {
          closeList();
          out.push(line);
        }
      }
      closeList();
      return out.join("\n");
    })(s);

    // 5. Bold & Italic
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    // 5.5 Markdown Links [text](https://...)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s\)"'\x27]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-markdown-link">$1</a>');

    // 6. Markdown Tables
    if (s.includes("|")) {
      const lines = s.split("\n");
      let inTable = false;
      let isFirstRow = true;
      let res = "";
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.startsWith("|") && line.endsWith("|")) {
          if (!inTable) { inTable = true; isFirstRow = true; res += '<div class="table-container"><table>'; }
          if (/^\|[-:\s|]+\|$/.test(line)) { isFirstRow = false; continue; }
          const cells = line.split("|").filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
          const tag = isFirstRow ? "th" : "td";
          res += "<tr>" + cells.map(c => {
            let clean = c.trim();
            clean = clean.replace(/\[([^\]]+)\]\((https?:\/\/[^\s\)"'\x27]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-markdown-link">$1</a>');
            clean = clean.replace(/\*\*\*(.*?)\*\*\*/g, "<strong><em>$1</em></strong>");
            clean = clean.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
            clean = clean.replace(/\*(.*?)\*/g, "<em>$1</em>");
            clean = clean.replace(/___(.*?)___/g, "<strong><em>$1</em></strong>");
            clean = clean.replace(/__(.*?)__/g, "<strong>$1</strong>");
            clean = clean.replace(/_(.*?)_/g, "<em>$1</em>");
            clean = clean.replace(/(?:^\*+|\*+$)/g, "").trim();
            return `<${tag}>${clean}</${tag}>`;
          }).join("") + "</tr>";
          if (isFirstRow) isFirstRow = false;
        } else {
          if (inTable) { inTable = false; res += "</table></div>\n"; }
          res += line + "\n";
        }
      }
      if (inTable) res += "</table></div>\n";
      s = res;
    }

    // 7. Paragraphs / linebreaks (preserving block HTML)
    //    Newline tunggal antar-baris non-kosong = soft wrap (spasi), bukan <br>.
    //    Hanya baris kosong yang memisahkan paragraf. Mencegah teks "menjalar kebawah"
    //    dan titik/koma yatim di awal baris.
    const blockTags = /<\/?(h[1-6]|ul|ol|li|table|thead|tbody|tr|th|td|div|p|pre|blockquote|hr|button|span|img)/i;
    s = (function buildParagraphs(src) {
      const out = [];
      let para = [];
      const flush = () => {
        if (para.length) {
          let joined = para.join(" ");
          // Rapikan tanda baca yatim di awal paragraf (mis. ". Siklus" -> "Siklus")
          joined = joined.replace(/^[\s.,;:]+/, "");
          out.push(joined + "<br>");
          para = [];
        }
      };
      for (const line of src.split("\n")) {
        const t = line.trim();
        if (!t) { flush(); continue; }
        if (blockTags.test(t)) { flush(); out.push(t); continue; }
        para.push(t);
      }
      flush();
      return out.join("\n");
    })(s);

    // 8. Restore code blocks & inline code
    inlineCodes.forEach((c, idx) => { s = s.replace(`__INLINE_CODE_${idx}__`, c); });
    codeBlocks.forEach((c, idx) => { s = s.replace(`__CODE_BLOCK_${idx}__`, c); });

    // 8.5 Convert <code>https://...</code> (inline code containing a URL) into clickable links
    s = s.replace(/<code>(https?:\/\/[^\s<>`]+)<\/code>/g, (_, url) => {
      const displayUrl = url.length > 45 ? url.substring(0, 42) + "..." : url;
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="chat-markdown-link">${escapeHtml(displayUrl)}</a><button class="btn-copy-url" data-url="${escapeHtml(url)}" title="Copy URL"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="8" y="3" width="8" height="12" rx="1"/><rect x="10.5" y="6.5" width="5" height="1.2" rx="0.6"/><rect x="10.5" y="9.5" width="5" height="1.2" rx="0.6"/><rect x="10.5" y="12.5" width="3.4" height="1.2" rx="0.6"/></svg></button>`;
    });

    // 8.6 Auto-link remaining bare URLs not already inside <a> tags
    s = s.replace(/(?<!href=")(?<!<a\s[^>]*>)(https?:\/\/[^\s<>"'`]+)/gi, (url) => {
      const displayUrl = url.length > 45 ? url.substring(0, 42) + "..." : url;
      const hasCopy = url.length > 40;
      const copyBtn = hasCopy ? `<button class="btn-copy-url" data-url="${escapeHtml(url)}" title="Copy URL"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="8" y="3" width="8" height="12" rx="1"/><rect x="10.5" y="6.5" width="5" height="1.2" rx="0.6"/><rect x="10.5" y="9.5" width="5" height="1.2" rx="0.6"/><rect x="10.5" y="12.5" width="3.4" height="1.2" rx="0.6"/></svg></button>` : "";
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="chat-markdown-link">${escapeHtml(displayUrl)}</a>${copyBtn}`;
    });

    // 9. Strip dangerous scripts & event attributes
    s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
    s = s.replace(/<iframe[\s\S]*?<\/iframe>/gi, "");
    s = s.replace(/\son\w+\s*=\s*(["\x27]).*?\1/gi, "");

    // 10. Wrap tables in responsive containers (jika belum dibungkus)
    if (!s.includes('<div class="table-container">')) {
      s = s.replace(/(<table[\s\S]*?<\/table>)/gi, `<div class="table-container">$1</div>`);
    }

    return s;
  }
  window.parseMarkdown = parseMarkdown;

  // Tool yang tersedia untuk planner/validator/agent, menghormati toggle Web Research.
  // Saat enableWebSearch OFF, tool `web_search` disembunyikan agar tidak direncanakan/dieksekusi.
  function getAvailableAgentTools() {
    const all = globalThis.PesatSkillRegistry?.getAllTools?.() || [];
    if (globalThis.__PESAT_ENABLE_WEB_SEARCH__ === false) {
      return all.filter(t => t?.function?.name !== "web_search");
    }
    return all;
  }

  function parseIncrementalMarkdown(text) {
    if (!text) return "";
    let s = String(text);
    const fenceMatches = s.match(/```/g);
    if (fenceMatches && fenceMatches.length % 2 === 1) {
      s += "\n```";
    }
    const backticks = s.match(/`/g);
    if (backticks && backticks.length % 2 === 1) {
      s += "`";
    }
    const bolds = s.match(/\*\*/g);
    if (bolds && bolds.length % 2 === 1) {
      s += "**";
    }
    return parseMarkdown(s);
  }
  window.parseIncrementalMarkdown = parseIncrementalMarkdown;

  // ═══════════════════════════════════════════════════
  // STATUS INDICATOR
  // ═══════════════════════════════════════════════════
  function showStatusIndicator(text = "Working on it...") {
    if (agentStatusIndicator && statusIndicatorText) {
      const raw = String(text || "").toLowerCase();
      const generic = /cari|sumber|baca|ekstrak|ambil data/.test(raw) ? "Finding sources..."
        : /analisis|susun|hasil|respon|materi|dokumen|tabel/.test(raw) ? "Analyzing..."
          : /verifikasi|validasi|periksa|cek/.test(raw) ? "Verifying..."
            : /buka|isi|tulis|tempel|klik|jalan|eksekusi|posting|kirim/.test(raw) ? "Running actions..."
              : "Working on it...";
      statusIndicatorText.textContent = generic;
      agentStatusIndicator.classList.remove("hidden");
    }
  }

  function hideStatusIndicator() {
    if (agentStatusIndicator) {
      agentStatusIndicator.classList.add("hidden");
    }
  }

  // ═══════════════════════════════════════════════════
  // SESSION & HISTORY MANAGEMENT
  // ═══════════════════════════════════════════════════
  async function loadSessions() {
    const data = await chrome.storage.local.get(["agent_sessions", "current_session_id"]);
    sessions = data.agent_sessions || [];
    currentSessionId = data.current_session_id || null;

    if (!currentSessionId || !sessions.find(s => s.id === currentSessionId)) {
      createNewSession(true);
    } else {
      renderCurrentSession();
    }
    renderSessionList();
  }

  async function saveSessions() {
    if (sessions.length > 30) {
      sessions = sessions.slice(0, 30);
    }
    await chrome.storage.local.set({
      agent_sessions: sessions,
      current_session_id: currentSessionId
    });
    renderSessionList();
  }

  function createNewSession(silent = false) {
    if (activeAbortController) {
      try { activeAbortController.abort(); } catch (e) {}
      activeAbortController = null;
    }
    setAgentRunning(false);
    hideStatusIndicator();
    shouldStopAgent = true;
    cancelActiveTask("Pengguna memulai obrolan baru.");

    // Tuntas bersihkan chip konteks lampiran & task state
    attachedContextSources = [];
    renderComposerChips();
    activeTask = null;
    clearPersistedTask();

    currentSessionId = "sess_" + Date.now();
    const newSession = {
      id: currentSessionId,
      title: "Obrolan Baru",
      timestamp: Date.now(),
      messages: []
    };
    sessions.unshift(newSession);
    saveSessions();
    renderCurrentSession();
    historyDrawer.classList.add("hidden");
    if (memoryDrawer) memoryDrawer.classList.add("hidden");
    if (settingsPanel) settingsPanel.classList.add("hidden");

    // Reset prompt input UX
    if (promptInput) {
      promptInput.value = "";
      promptInput.style.height = "auto";
    }

    // Reset Token Tracker UI & background loop tracker
    try {
      chrome.runtime.sendMessage({ action: "RESET_LOOP_TRACKER" });
      updateTokenTrackerUI({ prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 });
    } catch (_) {}

    if (!silent) appendLog("Konteks obrolan baru dimulai.");
  }

  function clearCurrentSessionChat() {
    const s = getCurrentSession();
    if (!s) return;
    if (activeAbortController) {
      try { activeAbortController.abort(); } catch (e) {}
      activeAbortController = null;
    }
    setAgentRunning(false);
    hideStatusIndicator();
    shouldStopAgent = true;
    cancelActiveTask("Pengguna membersihkan obrolan sesi ini.");

    s.messages = [];
    saveSessions();
    renderCurrentSession();

    attachedContextSources = [];
    renderComposerChips();
    activeTask = null;
    clearPersistedTask();

    if (promptInput) {
      promptInput.value = "";
      promptInput.style.height = "auto";
    }

    try {
      chrome.runtime.sendMessage({ action: "RESET_LOOP_TRACKER" });
      updateTokenTrackerUI({ prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 });
    } catch (_) {}

    appendLog("🧹 This session's conversation has been cleared.");
  }

  function getCurrentSession() {
    return sessions.find(s => s.id === currentSessionId) || null;
  }

  function renderCurrentSession() {
    chatArea.querySelectorAll(".message, .message-row, .task-card, .agent-status-card").forEach(el => el.remove());
    const session = getCurrentSession();
    if (!session || session.messages.length === 0) {
      renderWelcomeMessage();
      return;
    }

    if (welcomeView) welcomeView.classList.add("hidden");
    session.messages.forEach((msg, idx) => {
      if (!msg.taskCard && !msg.multiAgent) renderMessageBubble(msg, idx);
    });
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  function renderWelcomeMessage() {
    // Welcome view statis sudah ada di HTML (#welcomeView); cukup tampilkan.
    if (welcomeView) welcomeView.classList.remove("hidden");
    // Listener starter-card dipasang sekali saat init; jangan pasang ulang.
  }

  function attachSuggestionListeners() {
    document.querySelectorAll(".suggestion-item, .suggestion-tag, .action-card, .starter-card").forEach(tag => {
      tag.addEventListener("click", () => {
        const prompt = tag.getAttribute("data-prompt");
        if (prompt) {
          applyPromptToInput(prompt);
          handleSend();
        }
      });
    });
  }

  function renderSessionList() {
    sessionList.innerHTML = "";
    if (sessions.length === 0) {
      sessionList.innerHTML = '<div class="history-empty">No session history yet.</div>';
      return;
    }

    sessions.forEach(sess => {
      const item = document.createElement("div");
      item.className = `session-item ${sess.id === currentSessionId ? 'active' : ''}`;

      const timeStr = new Date(sess.timestamp).toLocaleDateString("id-ID", {
        hour: "2-digit",
        minute: "2-digit"
      });

      item.innerHTML = `
        <div class="session-info">
          <div class="session-title">${escapeHtml(sess.title)}</div>
          <div class="session-time">${timeStr} · ${sess.messages.length} messages</div>
        </div>
        <button class="session-delete" title="Delete Session">🗑️</button>
      `;

      item.querySelector(".session-info")?.addEventListener("click", () => {
        if (isAgentRunning) {
          if (typeof showToast === "function") showToast("A task is still running. Stop it before switching sessions.", "error", 3000);
          return;
        }
        currentSessionId = sess.id;
        saveSessions();
        renderCurrentSession();
        historyDrawer.classList.add("hidden");
      });

      item.querySelector(".session-delete")?.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteSession(sess.id);
      });

      sessionList.appendChild(item);
    });
  }

  async function deleteSession(id) {
    sessions = sessions.filter(s => s.id !== id);
    if (currentSessionId === id) {
      currentSessionId = sessions.length > 0 ? sessions[0].id : null;
      if (!currentSessionId) createNewSession();
    }
    await saveSessions();
    renderCurrentSession();
    if (typeof showToast === "function") showToast("Chat session deleted.", "success", 2000);
  }

  // ═══════════════════════════════════════════════════
  // MESSAGE RENDERING (user / askUser / taskCard / confirmation / artifact / multiAgent / normal)
  // ═══════════════════════════════════════════════════
  function generateCsvFromMarkdownTable(md) {
    const raw = String(md || "");
    const lines = raw.split(/\r?\n/);
    const tableRows = [];

    // 1. Ekstrak baris tabel markdown yang diawali/diakhiri pipe (|)
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.includes("|")) continue;

      // Bersihkan pipe di awal dan akhir jika ada
      const inner = trimmed.replace(/^\|/, "").replace(/\|$/, "");
      if (/^[-:\s|]+$/.test(inner)) continue; // skip garis pembatas header (---|---|---)

      const cells = inner.split("|").map(cell => {
        let clean = cell.trim();
        // Bersihkan markdown link [Text](url) -> Text
        clean = clean.replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1");
        // Bersihkan markdown bold/italic
        clean = clean.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/_(.*?)_/g, "$1");
        // Bersihkan karakter backtick code
        clean = clean.replace(/`([^`]+)`/g, "$1");
        return clean;
      });

      if (cells.length > 1 && cells.some(c => c.length > 0)) {
        tableRows.push(cells);
      }
    }

    // 2. Fallback: Jika tidak ada format tabel pipe, ekstrak dari list / data berulang
    if (tableRows.length === 0) {
      tableRows.push(["No", "Nama Produk / Keterangan", "Detail / Spesifikasi"]);
      let itemIdx = 1;
      for (const line of lines) {
        const trimmed = line.trim();
        if (/^[\*\-•\d\.]+\s+/.test(trimmed)) {
          const cleanLine = trimmed.replace(/^[\*\-•\d\.]+\s+/, "")
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/\*(.*?)\*/g, "$1");
          const parts = cleanLine.split(/[:–—\-]\s+/);
          if (parts.length >= 2) {
            tableRows.push([String(itemIdx++), parts[0].trim(), parts.slice(1).join(" - ").trim()]);
          } else if (cleanLine.length > 5) {
            tableRows.push([String(itemIdx++), cleanLine, "-"]);
          }
        }
      }
    }

    // 3. Jika tetap kosong, kembalikan tabel default
    if (tableRows.length === 0) {
      tableRows.push(["Keterangan", "Isi Data"]);
      lines.forEach(l => {
        const t = l.trim().replace(/^#+\s*/, "");
        if (t) tableRows.push(["Info", t]);
      });
    }

    // 4. Standarisasi jumlah kolom per baris
    const maxCols = Math.max(...tableRows.map(r => r.length));
    const normalizedRows = tableRows.map(r => {
      while (r.length < maxCols) r.push("");
      return r;
    });

    // 5. Format ke string CSV RFC 4180
    return normalizedRows.map(row => {
      return row.map(cell => {
        let val = String(cell ?? "");
        if (val.includes('"') || val.includes(',') || val.includes('\n') || val.includes('\r')) {
          val = '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
      }).join(",");
    }).join("\r\n");
  }

  function generateExcelSpreadsheetHtml(markdownContent, title = "Tabel Riset Produk Pesat AI") {
    const raw = String(markdownContent || "");
    const lines = raw.split(/\r?\n/);
    const tableRows = [];

    // 1. Ekstrak baris tabel markdown
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.includes("|")) continue;
      const inner = trimmed.replace(/^\|/, "").replace(/\|$/, "");
      if (/^[-:\s|]+$/.test(inner)) continue;

      const cells = inner.split("|").map(cell => {
        let clean = cell.trim();
        clean = clean.replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1");
        clean = clean.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/_(.*?)_/g, "$1");
        clean = clean.replace(/`([^`]+)`/g, "$1");
        return clean;
      });

      if (cells.length > 1 && cells.some(c => c.length > 0)) {
        tableRows.push(cells);
      }
    }

    let tableHtml = "";
    if (tableRows.length > 0) {
      const headers = tableRows[0];
      const rows = tableRows.slice(1);

      tableHtml += '<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse; width:100%; font-family:Calibri,Arial,sans-serif; font-size:10.5pt;">';
      tableHtml += '<thead><tr style="background-color:#1e3a8a; color:#ffffff; font-weight:bold; height:32pt;">';
      headers.forEach(h => {
        tableHtml += `<th style="background-color:#1e3a8a; color:#ffffff; font-weight:bold; padding:8pt 10pt; border:1pt solid #64748b; text-align:left;">${escapeHtml(h)}</th>`;
      });
      tableHtml += '</tr></thead><tbody>';

      rows.forEach((r, rIdx) => {
        const rowBg = rIdx % 2 === 1 ? '#f8fafc' : '#ffffff';
        tableHtml += `<tr style="background-color:${rowBg};">`;
        r.forEach((c, cIdx) => {
          let cellStyle = 'padding:7pt 9pt; border:1pt solid #cbd5e1; font-size:10pt; vertical-align:middle;';
          if (c.includes("Rp") || c.includes("IDR") || c.includes("$")) {
            cellStyle += ' font-weight:bold; color:#047857; text-align:right;';
          } else if (c.includes("★") || c.includes("Rating")) {
            cellStyle += ' font-weight:bold; color:#d97706; text-align:center;';
          } else if (cIdx === 0 && /^\d+$/.test(c.trim())) {
            cellStyle += ' text-align:center; font-weight:bold;';
          }
          tableHtml += `<td style="${cellStyle}">${escapeHtml(c)}</td>`;
        });
        tableHtml += '</tr>';
      });
      tableHtml += '</tbody></table>';
    } else {
      tableHtml = parseMarkdown(markdownContent);
    }

    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <!--[if gte mso 9]>
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>Data Komparasi</x:Name>
          <x:WorksheetOptions>
            <x:DisplayGridlines/>
          </x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>
    body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; margin: 15pt; }
    h1 { font-family: 'Sora', 'Calibri', sans-serif; font-size: 15pt; color: #1e3a8a; margin-bottom: 10pt; }
  </style>
</head>
<body>
  <h1>📊 ${escapeHtml(title)}</h1>
  ${tableHtml}
</body>
</html>`;
  }

  function crc32(buf) {
    let crc = -1;
    const table = new Int32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c;
    }
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
    }
    return (crc ^ -1) >>> 0;
  }

  function createZipBuffer(files) {
    const fileEntries = [];
    let offset = 0;
    const chunks = [];

    for (const { name, data } of files) {
      const nameBytes = new TextEncoder().encode(name);
      const dataBytes = data instanceof Uint8Array ? data : new TextEncoder().encode(String(data || ""));
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const header = new Uint8Array(30 + nameBytes.length);
      const view = new DataView(header.buffer);
      view.setUint32(0, 0x04034b50, true);
      view.setUint16(4, 10, true);
      view.setUint16(6, 0, true);
      view.setUint16(8, 0, true);
      view.setUint16(10, 0, true);
      view.setUint16(12, 0, true);
      view.setUint32(14, crc, true);
      view.setUint32(18, size, true);
      view.setUint32(22, size, true);
      view.setUint16(26, nameBytes.length, true);
      view.setUint16(28, 0, true);
      header.set(nameBytes, 30);

      fileEntries.push({ nameBytes, crc, size, offset });
      offset += header.length + size;
      chunks.push(header, dataBytes);
    }

    const cdStart = offset;
    for (const { nameBytes, crc, size, offset: localOffset } of fileEntries) {
      const cd = new Uint8Array(46 + nameBytes.length);
      const view = new DataView(cd.buffer);
      view.setUint32(0, 0x02014b50, true);
      view.setUint16(4, 20, true);
      view.setUint16(6, 10, true);
      view.setUint16(8, 0, true);
      view.setUint16(10, 0, true);
      view.setUint16(12, 0, true);
      view.setUint16(14, 0, true);
      view.setUint32(16, crc, true);
      view.setUint32(20, size, true);
      view.setUint32(24, size, true);
      view.setUint16(28, nameBytes.length, true);
      view.setUint16(30, 0, true);
      view.setUint16(32, 0, true);
      view.setUint16(34, 0, true);
      view.setUint16(36, 0, true);
      view.setUint32(38, 0, true);
      view.setUint32(42, localOffset, true);
      cd.set(nameBytes, 46);

      chunks.push(cd);
      offset += cd.length;
    }

    const cdSize = offset - cdStart;
    const eocd = new Uint8Array(22);
    const view = new DataView(eocd.buffer);
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(4, 0, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, fileEntries.length, true);
    view.setUint16(10, fileEntries.length, true);
    view.setUint32(12, cdSize, true);
    view.setUint32(16, cdStart, true);
    view.setUint16(20, 0, true);
    chunks.push(eocd);

    const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
    const out = new Uint8Array(totalLength);
    let pos = 0;
    for (const c of chunks) {
      out.set(c, pos);
      pos += c.length;
    }
    return out;
  }

  function escapeXml(unsafe) {
    return String(unsafe || "").replace(/[<>&"\x27]/g, (c) => {
      switch (c) {
        case "<": return "&lt;";
        case ">": return "&gt;";
        case "&": return "&amp;";
        case '"': return "&quot;";
        case "'": return "&apos;";
        default: return c;
      }
    });
  }

  function parseInlineDocxFormatting(text, opts = {}) {
    const parts = String(text || "").split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    let xml = "";

    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
        const boldText = part.slice(2, -2);
        xml += `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="0F172A"/><w:sz w:val="23"/></w:rPr><w:t xml:space="preserve">${escapeXml(boldText)}</w:t></w:r>`;
      } else if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
        const itText = part.slice(1, -1);
        xml += `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:i/><w:color w:val="${opts.color || "334155"}"/><w:sz w:val="23"/></w:rPr><w:t xml:space="preserve">${escapeXml(itText)}</w:t></w:r>`;
      } else if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
        const codeText = part.slice(1, -1);
        xml += `<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:color w:val="B45309"/><w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/><w:sz w:val="21"/></w:rPr><w:t xml:space="preserve">${escapeXml(codeText)}</w:t></w:r>`;
      } else {
        xml += `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>${opts.italic ? "<w:i/>" : ""}<w:color w:val="${opts.color || "1E293B"}"/><w:sz w:val="23"/></w:rPr><w:t xml:space="preserve">${escapeXml(part)}</w:t></w:r>`;
      }
    }
    return xml;
  }

  function generateWordDocx(markdownContent, title = "Dokumen Pesat AI") {
    const rawLines = String(markdownContent || "").split(/\r?\n/);
    let bodyXml = "";

    // 1. Temukan judul dokumen yang sesungguhnya dari baris heading pertama
    let docHeadline = "";
    let firstHeadingIdx = -1;
    for (let i = 0; i < rawLines.length; i++) {
      const t = rawLines[i].trim();
      if (t.startsWith("# ")) {
        docHeadline = t.slice(2).trim();
        firstHeadingIdx = i;
        break;
      } else if (!docHeadline && t.startsWith("## ")) {
        docHeadline = t.slice(3).trim();
        firstHeadingIdx = i;
        break;
      }
    }

    if (!docHeadline) {
      docHeadline = String(title || "Rangkuman Eksekutif").replace(/^Draf[-_]/i, "").replace(/[_-]/g, " ").trim();
    }

    // 2. Banner Kategori & Header Dokumen Elegan ala Copywriter Expert
    bodyXml += `
      <w:p>
        <w:pPr>
          <w:spacing w:before="60" w:after="80"/>
        </w:pPr>
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
            <w:b/>
            <w:color w:val="2563EB"/>
            <w:sz w:val="18"/>
          </w:rPr>
          <w:t xml:space="preserve">LAPORAN ANALISIS &amp; RANGKUMAN EKSEKUTIF • PESAT AI</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr>
          <w:spacing w:before="60" w:after="160"/>
          <w:pBdr>
            <w:bottom w:val="single" w:sz="18" w:space="10" w:color="2563EB"/>
          </w:pBdr>
        </w:pPr>
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
            <w:b/>
            <w:color w:val="0F172A"/>
            <w:sz w:val="42"/>
          </w:rPr>
          <w:t>${escapeXml(docHeadline)}</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr>
          <w:spacing w:before="40" w:after="240"/>
        </w:pPr>
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
            <w:i/>
            <w:color w:val="64748B"/>
            <w:sz w:val="19"/>
          </w:rPr>
          <w:t xml:space="preserve">Dihasilkan secara otomatis oleh Pesat AI Agent • Format Terstruktur Siap Baca</w:t>
        </w:r>
      </w:p>
    `;

    // 3. Iterasi baris demi baris markdown
    let inTable = false;
    let tableLines = [];

    function flushTable() {
      if (!tableLines.length) return;
      const rows = [];
      for (const line of tableLines) {
        if (line.includes("---") || line.includes("===")) continue;
        const cells = line.split("|").slice(1, -1).map(c => c.trim());
        if (cells.length) rows.push(cells);
      }
      if (rows.length) {
        bodyXml += `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single" w:sz="8" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="12" w:color="94A3B8"/><w:insideH w:val="single" w:sz="4" w:color="E2E8F0"/><w:insideV w:val="none"/><w:left w:val="none"/><w:right w:val="none"/></w:tblBorders><w:tblCellMar><w:top w:w="140" w:type="dxa"/><w:bottom w:w="140" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr>`;
        rows.forEach((row, rIdx) => {
          const isHeader = rIdx === 0;
          bodyXml += `<w:tr>`;
          row.forEach(cell => {
            bodyXml += `<w:tc><w:tcPr>${isHeader ? `<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>` : ""}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>${isHeader ? `<w:b/><w:color w:val="1E3A8A"/>` : `<w:color w:val="334155"/>`}<w:sz w:val="21"/></w:rPr><w:t>${escapeXml(cell)}</w:t></w:r></w:p></w:tc>`;
          });
          bodyXml += `</w:tr>`;
        });
        bodyXml += `</w:tbl><w:p><w:pPr><w:spacing w:after="160"/></w:pPr></w:p>`;
      }
      tableLines = [];
      inTable = false;
    }

    for (let i = 0; i < rawLines.length; i++) {
      if (i === firstHeadingIdx) continue; // Heading utama sudah dibuat di header

      const line = rawLines[i];
      const trimmed = line.trim();

      // Penanganan tabel
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        inTable = true;
        tableLines.push(trimmed);
        continue;
      } else if (inTable) {
        flushTable();
      }

      if (!trimmed) {
        bodyXml += `<w:p><w:pPr><w:spacing w:after="100"/></w:pPr></w:p>`;
        continue;
      }

      // Divider garis horizontal
      if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
        bodyXml += `<w:p><w:pPr><w:spacing w:before="180" w:after="180"/><w:pBdr><w:bottom w:val="single" w:sz="10" w:space="8" w:color="E2E8F0"/></w:pBdr></w:pPr></w:p>`;
        continue;
      }

      // Headings
      if (trimmed.startsWith("# ")) {
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:spacing w:before="360" w:after="140"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
                <w:b/>
                <w:color w:val="1E3A8A"/>
                <w:sz w:val="34"/>
              </w:rPr>
              <w:t>${escapeXml(trimmed.slice(2))}</w:t>
            </w:r>
          </w:p>
        `;
      } else if (trimmed.startsWith("## ")) {
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:spacing w:before="300" w:after="100"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
                <w:b/>
                <w:color w:val="1E40AF"/>
                <w:sz w:val="28"/>
              </w:rPr>
              <w:t>${escapeXml(trimmed.slice(3))}</w:t>
            </w:r>
          </w:p>
        `;
      } else if (trimmed.startsWith("### ")) {
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:spacing w:before="220" w:after="80"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
                <w:b/>
                <w:color w:val="334155"/>
                <w:sz w:val="24"/>
              </w:rPr>
              <w:t>${escapeXml(trimmed.slice(4))}</w:t>
            </w:r>
          </w:p>
        `;
      } else if (trimmed.startsWith("> ") || trimmed.startsWith("&gt; ")) {
        // Callout box / Quote highlight elegan
        const quoteText = trimmed.replace(/^(?:>|&gt;)\s*/, "");
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:pBdr>
                <w:left w:val="single" w:sz="24" w:space="14" w:color="2563EB"/>
              </w:pBdr>
              <w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>
              <w:ind w:left="280" w:right="200"/>
              <w:spacing w:before="120" w:after="160" w:line="280" w:lineRule="auto"/>
            </w:pPr>
            ${parseInlineDocxFormatting(quoteText, { italic: true, color: "334155" })}
          </w:p>
        `;
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const itemText = trimmed.replace(/^[-*]\s+/, "");
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:ind w:left="440" w:hanging="220"/>
              <w:spacing w:before="30" w:after="80" w:line="270" w:lineRule="auto"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
                <w:b/>
                <w:color w:val="2563EB"/>
                <w:sz w:val="22"/>
              </w:rPr>
              <w:t xml:space="preserve">• </w:t>
            </w:r>
            ${parseInlineDocxFormatting(itemText)}
          </w:p>
        `;
      } else if (/^\d+\.\s+/.test(trimmed)) {
        const numMatch = trimmed.match(/^(\d+\.)\s*(.*)$/);
        const numPrefix = numMatch ? numMatch[1] : "";
        const itemText = numMatch ? numMatch[2] : trimmed;
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:ind w:left="440" w:hanging="220"/>
              <w:spacing w:before="30" w:after="80" w:line="270" w:lineRule="auto"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
                <w:b/>
                <w:color w:val="2563EB"/>
                <w:sz w:val="22"/>
              </w:rPr>
              <w:t xml:space="preserve">${numPrefix} </w:t>
            </w:r>
            ${parseInlineDocxFormatting(itemText)}
          </w:p>
        `;
      } else {
        // Paragraf biasa dengan line height dan margin nyaman
        bodyXml += `
          <w:p>
            <w:pPr>
              <w:spacing w:before="0" w:after="160" w:line="280" w:lineRule="auto"/>
              <w:jc w:val="left"/>
            </w:pPr>
            ${parseInlineDocxFormatting(trimmed)}
          </w:p>
        `;
      }
    }

    if (inTable) flushTable();

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1584" w:bottom="1440" w:left="1584" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const files = [
      {
        name: "[Content_Types].xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
      },
      {
        name: "_rels/.rels",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
      },
      {
        name: "word/document.xml",
        data: documentXml
      }
    ];

    return createZipBuffer(files);
  }

  function generateWordDocHtml(markdownContent, title = "Dokumen Pesat AI") {
    const htmlBody = parseMarkdown(markdownContent);
    return `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset='utf-8'>
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: 'Plus Jakarta Sans', 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.65; color: #1e293b; margin: 1in; }
    h1 { font-size: 20pt; color: #1e3a8a; margin-top: 18pt; margin-bottom: 8pt; font-family: 'Sora', 'Calibri Light', sans-serif; font-weight: 700; border-bottom: 1.5pt solid #e2e8f0; padding-bottom: 6pt; }
    h2 { font-size: 14pt; color: #1e40af; margin-top: 14pt; margin-bottom: 6pt; font-family: 'Sora', 'Calibri Light', sans-serif; font-weight: 600; }
    h3 { font-size: 12pt; color: #374151; margin-top: 10pt; margin-bottom: 4pt; }
    p { margin-bottom: 8pt; text-align: justify; }
    ul, ol { margin-top: 4pt; margin-bottom: 8pt; padding-left: 24pt; }
    li { margin-bottom: 4pt; }
    blockquote { border-left: 3.5pt solid #3b82f6; background: #f8fafc; padding: 8pt 12pt; margin: 10pt 0; color: #475569; font-style: italic; }
    table { border-collapse: collapse; width: 100%; margin-top: 10pt; margin-bottom: 10pt; }
    th, td { border: 1px solid #cbd5e1; padding: 6pt 8pt; font-size: 10pt; }
    th { background-color: #f1f5f9; font-weight: bold; }
  </style>
</head>
<body>
  ${htmlBody}
</body>
</html>`;
  }

  function stringToBase64(str) {
    try {
      const bytes = new TextEncoder().encode(str);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    } catch (_) {
      return btoa(unescape(encodeURIComponent(str)));
    }
  }

  async function downloadArtifactFile(filename, content, mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    let cleanFilename = String(filename || "Dokumen-Pesat-AI.docx").trim().replace(/[/\\?%*:|"<>]/g, "_");
    if (!cleanFilename.includes(".")) cleanFilename += ".docx";

    let blob;
    if (content instanceof Blob) {
      blob = content;
    } else if (content instanceof Uint8Array || ArrayBuffer.isView(content)) {
      blob = new Blob([content], { type: mimeType });
    } else {
      blob = new Blob([content], { type: mimeType });
    }

    let blobUrl = "";
    try {
      blobUrl = URL.createObjectURL(blob);
    } catch (_) {}

    // 1. Prioritas Utama: Unduh via chrome.downloads menggunakan Blob URL tepercaya sidepanel
    if (blobUrl && typeof chrome !== "undefined" && chrome.downloads?.download) {
      try {
        const downloadId = await new Promise((resolve, reject) => {
          chrome.downloads.download({
            url: blobUrl,
            filename: cleanFilename,
            saveAs: false,
            conflictAction: "uniquify"
          }, (id) => {
            if (chrome.runtime.lastError || !id) {
              chrome.downloads.download({
                url: blobUrl,
                filename: cleanFilename,
                saveAs: true,
                conflictAction: "uniquify"
              }, (retryId) => {
                if (chrome.runtime.lastError || !retryId) reject(new Error(chrome.runtime.lastError?.message || "Download gagal"));
                else resolve(retryId);
              });
            } else {
              resolve(id);
            }
          });
        });

        if (downloadId) {
          appendLog(`⬇️ Berhasil mengunduh "${cleanFilename}" (id: ${downloadId}).`);
          setTimeout(() => {
            try { URL.revokeObjectURL(blobUrl); } catch (_) {}
          }, 30000);
          return true;
        }
      } catch (dlErr) {
        console.warn("[Sidepanel] Direct blob chrome.downloads error:", dlErr);
      }
    }

    // 2. Fallback: Tag <a> download langsung (tanpa target="_blank" agar tidak diblokir MV3)
    if (blobUrl) {
      try {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = cleanFilename;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          link.remove();
          try { URL.revokeObjectURL(blobUrl); } catch (_) {}
        }, 30000);
        appendLog(`⬇️ Document "${cleanFilename}" downloaded via browser.`);
        return true;
      } catch (anchorErr) {
        console.warn("[Sidepanel] Anchor download fallback error:", anchorErr);
      }
    }

    // 3. Fallback Terakhir: Background Service Worker
    try {
      const res = await sendToBackground({
        action: "DOWNLOAD_FILE",
        filename: cleanFilename,
        content: typeof content === "string" ? content : "",
        mimeType
      });
      if (res && res.success) {
        appendLog(`⬇️ Document "${cleanFilename}" downloaded via background worker.`);
        return true;
      }
    } catch (_) {}

    return false;
  }

  function buildMessageNode(msg, index) {
    const isUser = msg.role === "user";
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${isUser ? "user-message" : "assistant-message"}`;
    msgDiv.setAttribute("data-index", index);

    let msgText = msg.content;
    if (typeof msgText === "object" && msgText !== null) {
      msgText = msgText.text || msgText.message || msgText.content || msgText.reply || JSON.stringify(msgText);
    }

    let contentHtml = "";

    if (isUser) {
      let attachmentsList = Array.isArray(msg.attachments) ? [...msg.attachments] : [];
      let promptBody = msg.cleanPrompt || msgText || "";

      // Backward compatibility jika attachments belum tersimpan sebagai array tapi berupa prefix di msgText
      if (attachmentsList.length === 0 && typeof promptBody === "string") {
        const lines = promptBody.split("\n");
        const remainingLines = [];
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith("📎 ")) {
            const fileName = trimmedLine.replace(/^📎\s*/, "").trim();
            if (fileName) {
              attachmentsList.push({ name: fileName, title: fileName, type: "File" });
            }
          } else if (trimmedLine.startsWith("[Tab: ") && trimmedLine.endsWith("]")) {
            const tabTitle = trimmedLine.slice(6, -1).trim();
            if (tabTitle) {
              attachmentsList.push({ name: tabTitle, title: tabTitle, type: "BrowserTab" });
            }
          } else {
            remainingLines.push(line);
          }
        }
        if (attachmentsList.length > 0) {
          promptBody = remainingLines.join("\n").trim();
        }
      }

      let attachmentsHtml = "";
      if (attachmentsList.length > 0) {
        attachmentsHtml = `
          <div class="user-attachments-container">
            ${attachmentsList.map(att => {
              const icon = att.type === "Image" ? "🖼️" : ((att.type === "BrowserTab" || att.type === "tab") ? "📑" : "📄");
              const name = (typeof att.name === "string" && att.name && att.name !== "[object Object]")
                ? att.name
                : ((typeof att.title === "string" && att.title && att.title !== "[object Object]")
                  ? att.title
                  : (att.metadata?.fileName || "File Lampiran"));
              const size = att.metadata?.sizeFormatted || "";
              return `
                <div class="user-attachment-chip" title="${escapeHtml(name)}">
                  <span class="attachment-icon">${icon}</span>
                  <span class="attachment-name">${escapeHtml(name)}</span>
                  ${size ? `<span class="attachment-size">${escapeHtml(size)}</span>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        `;
      }

      contentHtml = `
        <div class="message-bubble">
          ${attachmentsHtml}
          <div class="user-prompt-text">${escapeHtml(promptBody)}</div>
        </div>
      `;
    } else if (msg.askUser) {
      const { question, options } = msg.askUser;
      let askHtml = `
        <div class="message-bubble">
          <div class="ask-user-container">
            <div class="ask-user-question">🤔 ${escapeHtml(question || msgText)}</div>
      `;
      if (Array.isArray(options) && options.length > 0 && !msg.answered) {
        askHtml += `<div class="ask-user-options">`;
        options.forEach((opt) => {
          askHtml += `<button class="ask-user-option-btn" data-answer="${escapeHtml(opt)}">⚡ ${escapeHtml(opt)}</button>`;
        });
        askHtml += `</div>`;
      } else if (msg.answered) {
        askHtml += `<div style="font-size:14px;color:var(--text-accent);margin-top:8px;">✔️ Answered: ${escapeHtml(msg.answered)}</div>`;
      }
      askHtml += `
          </div>
        </div>
      `;
      contentHtml = askHtml;
    } else if (msg.confirmation) {
      const c = msg.confirmation;
      let confHtml = `
        <div class="confirm-card">
          <div class="confirm-header-row">
            <div class="confirm-icon-badge">🛡️</div>
            <div class="confirm-title-wrap">
              <div class="confirm-title">Izin Akses — Konfirmasi Tindakan</div>
              <div class="confirm-subtitle">${escapeHtml(c.description || "Agent requires approval to proceed with this action:")}</div>
            </div>
          </div>

          <div class="confirm-action-box">
            <div class="confirm-meta-row">
              <span class="confirm-meta-label">Aksi</span>
              <span class="confirm-action-badge">${escapeHtml(c.action || "Eksekusi")}</span>
            </div>
            ${c.target ? `
            <div class="confirm-meta-row">
              <span class="confirm-meta-label">Deskripsi</span>
              <span class="confirm-meta-val">${escapeHtml(c.target)}</span>
            </div>` : ''}
            ${c.preview ? `
            <div class="confirm-meta-row" style="flex-direction:column;gap:4px;align-items:flex-start;">
              <span class="confirm-meta-label">Pratinjau Data</span>
              <div class="confirm-preview-box">${escapeHtml(c.preview)}</div>
            </div>` : (!c.target && c.detail ? `
            <div class="confirm-meta-row" style="flex-direction:column;gap:4px;align-items:flex-start;">
              <span class="confirm-meta-label">Detail</span>
              <div class="confirm-preview-box">${escapeHtml(c.detail)}</div>
            </div>` : '')}
          </div>
      `;
      if (!c.resolved) {
        confHtml += `
          <div class="confirm-actions">
            <button class="confirm-btn confirm-btn-allow" data-conf="once">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Izinkan Sekali</span>
            </button>
            <button class="confirm-btn confirm-btn-allow-all" data-conf="all">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>
              <span>Izinkan Semua di Task Ini</span>
            </button>
            <button class="confirm-btn confirm-btn-cancel" data-conf="cancel">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              <span>Batalkan</span>
            </button>
          </div>
        `;
      } else {
        confHtml += `
          <div class="confirm-status-resolved ${c.approved ? 'resolved-approved' : 'resolved-rejected'}">
            ${c.approved ? '✔️ Tindakan telah disetujui pengguna' : '⛔ Tindakan dibatalkan pengguna'}
          </div>
        `;
      }
      confHtml += `</div>`;
      contentHtml = confHtml;
    } else if (msg.resumeTask) {
      const rt = msg.resumeTask;
      contentHtml = `
        <div class="resume-banner">
          <span>⏸️ Unfinished task: <strong>${escapeHtml((rt.goal || "").substring(0, 80))}</strong></span>
          <button class="confirm-btn confirm-btn-allow" data-resume-task="1">▶ Resume Task</button>
        </div>
      `;
    } else if (msg.taskCard) {
      contentHtml = renderTaskCardHtml(msg.taskCard);
    } else if (msg.artifact) {
      const a = msg.artifact;
      const contentStr = String(a.content || "");
      const wordCount = contentStr.trim() ? contentStr.trim().split(/\s+/).length : 0;
      const isSocial = a.artifactType === "social" || (a.name && (a.name.startsWith("Thread") || a.name.includes("Sosmed") || a.name.includes("Tweet")));
      const isTable = a.artifactType === "table" || a.artifactType === "csv" || (a.name && (a.name.endsWith(".csv") || a.name.startsWith("Riset")));

      if (isSocial) {
        const postTitle = (a.name || "Draf_Thread_X").replace(/\.txt$/, "").replace(/\.md$/, "");
        contentHtml = `
          <div class="doc-card-container social-card-theme">
            <div class="doc-card-header">
              <div class="doc-card-title-group">
                <span class="doc-badge-icon social-badge">📱</span>
                <div class="doc-card-meta">
                  <div class="doc-card-title">${escapeHtml(postTitle)}</div>
                  <div class="doc-card-subtitle">Twitter/X & Social Thread Format • ${wordCount} words</div>
                </div>
              </div>
              <div class="doc-card-actions">
                <button class="doc-action-btn" data-artifact-act="copy" title="Copy the entire thread"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="12" rx="1.6" fill="#0F172A"/><rect x="10.5" y="6.5" width="5.2" height="1.1" rx="0.55" fill="#fff"/><rect x="10.5" y="9" width="5.2" height="1.1" rx="0.55" fill="#fff"/><rect x="10.5" y="11.5" width="3.4" height="1.1" rx="0.55" fill="#fff"/></svg>Copy Thread</button>
                <button class="doc-action-btn btn-doc-paste" data-artifact-act="paste" title="Insert directly into the active X / social post box"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#0F172A"/><path d="M7.2 7.2l9.6 9.6M16.8 7.2l-9.6 9.6" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/></svg>Insert to X / Social</button>
              </div>
            </div>
            <div class="doc-card-preview-sheet markdown-body">
              ${parseMarkdown(contentStr)}
            </div>
          </div>
        `;
      } else if (isTable) {
        const tableTitle = (a.name || "Tabel_Riset_Produk").replace(/\.csv$/, "").replace(/\.xls$/, "");
        contentHtml = `
          <div class="doc-card-container table-card-theme">
            <div class="doc-card-header">
              <div class="doc-card-title-group">
                <span class="doc-badge-icon table-badge" title="Google Sheets">
                  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/>
                    <path fill="#FFFFFF" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/>
                    <path fill="#A8DAB5" d="M14 2v4a2 2 0 0 0 2 2h4z"/>
                  </svg>
                </span>
                <div class="doc-card-meta">
                  <div class="doc-card-title">${escapeHtml(tableTitle)}</div>
                  <div class="doc-card-subtitle">Excel Spreadsheet (.XLS) & Data Table (.CSV) Format</div>
                </div>
              </div>
              <div class="doc-card-actions">
                <button class="doc-action-btn" data-artifact-act="copy" title="Copy the full explanation and answer text"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A8DAB5" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/></svg>Copy Text</button>
                <button class="doc-action-btn" data-artifact-act="copy_tsv" title="Copy table data in row & column format for Spreadsheet / Excel"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A8DAB5" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/></svg>Copy Sheet Data</button>
                <button class="doc-action-btn btn-doc-download" data-artifact-act="download_excel" title="Download Excel spreadsheet with clean visual table format"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#217346" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#33C481" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/></svg>Download Excel (.xls)</button>
                <button class="doc-action-btn btn-doc-download" data-artifact-act="download_csv" title="Download table file in raw data .CSV format"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A8DAB5" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/></svg>.CSV</button>
                <button class="doc-action-btn btn-doc-paste" data-artifact-act="paste" title="Open a new Google Sheets in a separate tab and paste neatly"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A8DAB5" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/></svg>Insert to Sheet (New Tab)</button>
                <button class="doc-action-btn btn-doc-paste-current" data-artifact-act="paste_current" title="Fill directly into the current active spreadsheet"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A8DAB5" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8.5 10.5h7v1.6h-7zm0 3.2h7v1.6h-7zm0 3.2h4.5v1.6H8.5z"/></svg>In This Sheet</button>
              </div>
            </div>
            <div class="doc-card-preview-sheet markdown-body">
              ${parseMarkdown(contentStr)}
            </div>
          </div>
        `;
      } else {
        const docTitle = (a.name || "Draf_Dokumen").replace(/\.md$/, "").replace(/\.doc$/, ".docx");
        contentHtml = `
          <div class="doc-card-container">
            <div class="doc-card-header">
              <div class="doc-card-title-group">
                <span class="doc-badge-icon docs-badge" title="Google Docs">
                  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/>
                    <path fill="#A1C2FA" d="M14 2v4a2 2 0 0 0 2 2h4z"/>
                    <path fill="#FFFFFF" d="M8 11.5h8v1.6H8zm0 3.2h8v1.6H8zm0 3.2h5v1.6H8z"/>
                  </svg>
                </span>
                <div class="doc-card-meta">
                  <div class="doc-card-title">${escapeHtml(docTitle)}</div>
                  <div class="doc-card-subtitle">Word Document (.docx) & Docs Format • ${wordCount} words</div>
                </div>
              </div>
              <div class="doc-card-actions">
                <button class="doc-action-btn" data-artifact-act="copy" title="Copy the entire article content"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A1C2FA" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8 11.5h8v1.6H8zm0 3.2h8v1.6H8zm0 3.2h5v1.6H8z"/></svg>Copy Text</button>
                <button class="doc-action-btn btn-doc-download" data-artifact-act="download_doc" title="Download the official Microsoft Word .docx file"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#2B579A" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#41A5EE" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8 11.5h8v1.6H8zm0 3.2h8v1.6H8zm0 3.2h5v1.6H8z"/></svg>Download Word (.docx)</button>
                <button class="doc-action-btn btn-doc-paste" data-artifact-act="paste" title="Open a new Google Docs in a separate tab and paste neatly"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A1C2FA" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8 11.5h8v1.6H8zm0 3.2h8v1.6H8zm0 3.2h5v1.6H8z"/></svg>Insert to Docs (New Tab)</button>
                <button class="doc-action-btn btn-doc-paste-current" data-artifact-act="paste_current" title="Insert directly at the cursor position of the current active document"><svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path fill="#A1C2FA" d="M14 2v4a2 2 0 0 0 2 2h4z"/><path fill="#fff" d="M8 11.5h8v1.6H8zm0 3.2h8v1.6H8zm0 3.2h5v1.6H8z"/></svg>At This Cursor</button>
              </div>
            </div>
            <div class="doc-card-preview-sheet markdown-body">
              ${parseMarkdown(contentStr)}
            </div>
          </div>
        `;
      }
    } else if (msg.multiAgent) {
      const { navigator, validator, finalAnswer } = msg.multiAgent;
      const progress = validator ? (validator.success ? "Verifying complete" : "Verifying") : (navigator ? "Executing action" : "Analyzing");
      contentHtml = `<div class="agent-pipeline-container"><div class="agent-card"><div class="agent-card-header">Progress</div><div class="agent-card-body">${escapeHtml(progress)}</div></div></div>`;
      if (finalAnswer) contentHtml += `<div class="message-bubble markdown-body" style="margin-top:8px;">${parseMarkdown(finalAnswer)}</div>`;
    } else {
      contentHtml = `<div class="message-bubble markdown-body">${parseMarkdown(msgText)}</div>`;
    }

    msgDiv.innerHTML = `
      ${contentHtml}
      ${isUser ? `
        <div class="message-actions">
          <button class="action-icon-btn btn-edit-prompt" title="Edit prompt & jalankan ulang">✏️ Edit</button>
        </div>
      ` : (!msg.artifact && !msg.askUser && !msg.confirmation && msgText.trim() ? `
        <div class="assistant-msg-actions">
          <button class="assistant-action-btn btn-copy-response" title="Copy the entire AI answer">
            <svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="12" rx="1.6" fill="#0F172A"/><rect x="10.5" y="6.5" width="5.2" height="1.1" rx="0.55" fill="#fff"/><rect x="10.5" y="9" width="5.2" height="1.1" rx="0.55" fill="#fff"/><rect x="10.5" y="11.5" width="3.4" height="1.1" rx="0.55" fill="#fff"/><rect x="4" y="7" width="8" height="14" rx="1.8" fill="#475569" opacity="0.35"/></svg>
            <span class="btn-copy-text">Copy</span>
          </button>
          <button class="assistant-action-btn btn-paste-response" title="Insert directly into the input/editor field of the active tab">
            <svg class="btn-ico" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5" fill="#0F172A"/><path d="M12 8.5v7M8.5 12h7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>
            <span class="btn-paste-text">Insert to Tab</span>
          </button>
        </div>
      ` : '')}
    `;

    // Event listener untuk tombol Salin & Tempel respons AI
    const btnCopy = msgDiv.querySelector(".btn-copy-response");
    if (btnCopy) {
      btnCopy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(msgText);
          const textEl = btnCopy.querySelector(".btn-copy-text") || btnCopy;
          const orig = textEl.textContent;
          textEl.textContent = "✓ Copied!";
          setTimeout(() => { textEl.textContent = orig; }, 1800);
        } catch (e) {
          appendLog(`Failed to copy text: ${e.message}`, "WARN");
        }
      });
    }

    // Event delegation untuk tombol salin URL individual (btn-copy-url)
    msgDiv.addEventListener("click", async (e) => {
      const btn = e.target.closest(".btn-copy-url");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const url = btn.getAttribute("data-url");
      if (!url) return;
      try {
        await navigator.clipboard.writeText(url);
        const origHtml = btn.innerHTML;
        btn.innerHTML = "✓";
        btn.style.background = "var(--status-green)";
        btn.style.color = "#fff";
        setTimeout(() => { btn.innerHTML = origHtml; btn.style.background = ""; btn.style.color = ""; }, 1800);
      } catch (err) {
        appendLog(`Failed to copy URL: ${err.message}`, "WARN");
      }
    });

    const btnPaste = msgDiv.querySelector(".btn-paste-response");
    if (btnPaste) {
      btnPaste.addEventListener("click", async () => {
        try {
          const textEl = btnPaste.querySelector(".btn-paste-text") || btnPaste;
          textEl.textContent = "⏳ Inserting...";
          const res = await sendToContentScript({
            type: "EXECUTE_ACTION",
            actionData: { action: "paste_text", value: msgText }
          }, 15000);
          if (res && res.success === false) {
            throw new Error(res.error || "Failed to insert text into the active tab");
          }
          textEl.textContent = "✓ Inserted!";
          appendLog("⤴️ AI answer text inserted into the active tab.");
          setTimeout(() => { textEl.textContent = "Insert to Tab"; }, 1800);
        } catch (err) {
          appendLog(`Failed to insert text: ${err.message}`, "WARN");
          const textEl = btnPaste.querySelector(".btn-paste-text") || btnPaste;
          textEl.textContent = "⚠️ Failed";
          setTimeout(() => { textEl.textContent = "Insert to Tab"; }, 1800);
        }
      });
    }

    if (isUser) {
      const btnEdit = msgDiv.querySelector(".btn-edit-prompt");
      if (btnEdit) {
        btnEdit.addEventListener("click", () => editPromptAt(index));
      }
    } else if (msg.askUser) {
      const optionBtns = msgDiv.querySelectorAll(".ask-user-option-btn");
      optionBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const selectedAnswer = btn.getAttribute("data-answer");
          if (selectedAnswer && !isAgentRunning) {
            promptInput.value = selectedAnswer;
            handleSend();
          } else if (selectedAnswer && askUserResolver) {
            msg.answered = selectedAnswer;
            updateMessageInSession(index, { answered: selectedAnswer });
            askUserResolver(selectedAnswer);
            askUserResolver = null;
          }
        });
      });
    } else if (msg.confirmation) {
      const confBtns = msgDiv.querySelectorAll(".confirm-btn");
      confBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const choice = btn.getAttribute("data-conf");
          const approved = choice === "once" || choice === "all";
          const patch = { resolved: true, approved, choice };
          Object.assign(msg.confirmation, patch);
          updateMessageInSession(index, { confirmation: msg.confirmation });
          if (confirmResolver) {
            confirmResolver({ approved, allowAll: choice === "all" });
            confirmResolver = null;
          }
        });
      });
    } else if (msg.artifact) {
      const actBtns = msgDiv.querySelectorAll(".doc-action-btn, .artifact-btn");
      // Flash label tombol tanpa merusak ikon SVG anaknya: simpan node asli,
      // tampilkan teks sementara, lalu pulihkan node yang sama persis.
      function flashBtnLabel(btn, text) {
        if (!btn) return;
        if (!btn._pesatOrig) btn._pesatOrig = Array.from(btn.childNodes);
        btn.textContent = text;
        // Selalu jadwalkan pemulihan agar tombol tidak macet pada label sementara.
        clearTimeout(btn._pesatTimer);
        btn._pesatTimer = setTimeout(() => {
          const orig = btn._pesatOrig;
          btn.textContent = "";
          if (orig) orig.forEach(n => btn.appendChild(n));
          btn._pesatOrig = null;
        }, 4000);
      }
      function flashBtnSuccess(btn, text, ms = 1800) {
        if (!btn) return;
        if (!btn._pesatOrig) btn._pesatOrig = Array.from(btn.childNodes);
        const orig = btn._pesatOrig;
        btn.textContent = text;
        clearTimeout(btn._pesatTimer);
        btn._pesatTimer = setTimeout(() => {
          btn.textContent = "";
          orig.forEach(n => btn.appendChild(n));
          btn._pesatOrig = null;
        }, ms);
      }
      actBtns.forEach((btn) => {
        btn.addEventListener("click", async () => {
          const act = btn.getAttribute("data-artifact-act");
          const a = msg.artifact;
          const contentStr = a.content || "";
          try {
            if (act === "copy") {
              await navigator.clipboard.writeText(contentStr);
              appendLog(`📋 Text "${a.name}" copied to clipboard.`);
              flashBtnSuccess(btn, "✓ Text Copied!", 1800);
            } else if (act === "copy_tsv") {
              let copyPayload = contentStr;
              const tableRows = typeof parseMarkdownTable === "function" ? parseMarkdownTable(contentStr) : null;
              if (tableRows && tableRows.length > 0) {
                copyPayload = tableRows.map(r => r.join("\t")).join("\r\n");
              }
              await navigator.clipboard.writeText(copyPayload);
              appendLog(`📊 Sheet data "${a.name}" copied to clipboard (TSV/Excel format).`);
              flashBtnSuccess(btn, "✓ Sheet Data Copied!", 1800);
            } else if (act === "download_excel") {
              const xlsName = (a.name || "Tabel-Riset-Pesat-AI").replace(/\.md$/, "").replace(/\.doc$/, "").replace(/\.csv$/, "") + ".xls";
              const xlsContent = generateExcelSpreadsheetHtml(contentStr, xlsName.replace(/\.xls$/, ""));
              await downloadArtifactFile(xlsName, xlsContent, "application/vnd.ms-excel;charset=utf-8");
              flashBtnSuccess(btn, "✓ Downloaded (.xls)!", 1800);
            } else if (act === "download_csv") {
              const csvName = (a.name || "Tabel-Riset-Pesat-AI").replace(/\.md$/, "").replace(/\.doc$/, "").replace(/\.xls$/, "") + ".csv";
              const csvContent = generateCsvFromMarkdownTable(contentStr);
              await downloadArtifactFile(csvName, "\uFEFF" + csvContent, "text/csv;charset=utf-8");
              flashBtnSuccess(btn, "✓ Downloaded (.csv)!", 1800);
            } else if (act === "download_doc" || act === "download") {
              flashBtnLabel(btn, "⏳ Downloading...");
              const docxName = (a.name || "Dokumen-Pesat-AI").replace(/\.md$/, "").replace(/\.doc$/, "").replace(/\.docx$/, "") + ".docx";
              const docxBytes = generateWordDocx(contentStr, docxName.replace(/\.docx$/, ""));
              const ok = await downloadArtifactFile(docxName, docxBytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
              flashBtnSuccess(btn, ok ? "✓ Downloaded (.docx)!" : "✓ Downloaded!", 2000);
            } else if (act === "paste" || act === "paste_current") {
              const isSocialArt = a.artifactType === "social" || (a.name && (a.name.startsWith("Thread") || a.name.includes("Sosmed") || a.name.includes("Tweet")));
              setAgentRunning(true);
              try {
                if (isSocialArt) {
                  showStatusIndicator("Opening Twitter/X & pasting thread...");
                  appendLog("📱 Preparing navigation to Twitter/X to paste the post...");

                  let currentTab = null;
                  try {
                    const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
                    if (tabs && tabs[0]) currentTab = tabs[0];
                  } catch (e) {}

		                  const isAlreadySocial = currentTab && /x\.com|twitter\.com|threads\.net|threads\.com|linkedin\.com/i.test(currentTab.url || "");
		                  if (!isAlreadySocial) {
		                    const isThreads = /threads/i.test(a.name || "") || /threads/i.test(contentStr);
		                    const destUrl = isThreads ? "https://www.threads.net" : "https://x.com/compose/post";
		                    await sendToBackground({ action: "NAVIGATE_TAB", url: destUrl, newTab: true });
		                    await new Promise(r => setTimeout(r, 4000));
		                    await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 4000, stableWindowMs: 800 }, 6000).catch(() => {});
		                  }

	                  const r = await sendToContentScript({
	                    type: "EXECUTE_ACTION",
                    actionData: { action: "post_social", text: contentStr }
	                  }, 15000, 2, await getActiveTabId());

	                  appendLog(`⤴️ Thread "${a.name}" inserted into the post box.`);
			                } else if (a.artifactType === "table" || a.name?.endsWith(".csv") || a.name?.endsWith(".xls") || a.name?.includes("Spreadsheet") || a.name?.includes("Tabel")) {
			                  showStatusIndicator("Filling table data into Google Sheets...");
			                  appendLog(`📊 Preparing to fill table data "${a.name}" into Google Sheets...`);

			                  const tableData = typeof parseMarkdownTable === "function" ? parseMarkdownTable(contentStr) : null;
			                  const rows = tableData || [];
			                  const tsvText = rows.length > 0
			                    ? rows.map(r => r.join("\t")).join("\r\n")
			                    : contentStr;

			                  try {
			                    await navigator.clipboard.writeText(tsvText);
			                    appendLog("📋 Table data copied to the system clipboard.");
			                  } catch (_) {}

			                  let currentTab = null;
			                  try {
			                    const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
			                    if (tabs && tabs[0]) currentTab = tabs[0];
			                  } catch (e) {}

					                  const isAlreadySheets = currentTab && (/docs\.google\.com\/spreadsheets/i.test(currentTab.url || "") || /excel\.office\.com/i.test(currentTab.url || ""));
					                  if (act === "paste" || !isAlreadySheets) {
					                    appendLog("Opening new Google Sheets in a new tab (sheets.new)...");
					                    await sendToBackground({ action: "NAVIGATE_TAB", url: "https://sheets.new", newTab: true });
					                    await new Promise(r => setTimeout(r, 4500));
					                    await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 4000, stableWindowMs: 800 }, 6000).catch(() => {});
					                  }

					                  let apiPasted = false;
					                  const sMatch = (currentTab?.url || "").match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
					                  if (sMatch && sMatch[1] && tableData && typeof globalThis.PesatGWorkspaceMCPSkill !== "undefined") {
					                    try {
					                      const token = await globalThis.PesatGWorkspaceMCPSkill.getAuthToken();
					                      if (token) {
					                        const apiRes = await globalThis.PesatGWorkspaceMCPSkill.execute("gworkspace_update_sheet_data", {
					                          spreadsheetId: sMatch[1],
					                          rows: tableData,
					                          replace: true
					                        });
					                        if (apiRes && apiRes.success) {
					                          apiPasted = true;
					                          appendLog(`⤴️ Table data "${a.name}" injected into spreadsheet via Google Sheets API!`);
					                        }
					                      }
					                    } catch (_) {}
					                  }

					                  if (!apiPasted) {
					                    await sendToContentScript({
					                      type: "EXECUTE_ACTION",
					                      actionData: { action: "fill_spreadsheet_grid", value: contentStr, tableData: tableData, tsvText: tsvText, replace: true }
					                    }, 25000, 2, await getActiveTabId());
					                    appendLog(`⤴️ Table data "${a.name}" filled into spreadsheet.`);
					                  }
		                } else {
		                  showStatusIndicator("Preparing Google Docs sheet...");
		                  appendLog(`📄 Preparing to paste document "${a.name}" into Google Docs...`);

		                  let currentTab = null;
		                  try {
		                    const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
		                    if (tabs && tabs[0]) currentTab = tabs[0];
		                  } catch (e) {}

				                  const isAlreadyDocs = currentTab && (/docs\.google\.com\/document/i.test(currentTab.url || "") || /word\.office\.com/i.test(currentTab.url || ""));
				                  if (act === "paste" || !isAlreadyDocs) {
				                    appendLog("Opening new Google Docs in a new tab (docs.new)...");
			                    showStatusIndicator("Opening Google Docs...");
			                    await sendToBackground({ action: "NAVIGATE_TAB", url: "https://docs.new", newTab: true });

		                    let docsReady = false;
		                    for (let i = 0; i < 20; i++) {
		                      await new Promise(r => setTimeout(r, 1000));
		                      try {
		                        const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
		                        if (tabs && tabs[0]?.url && tabs[0].url.includes("docs.google.com/document")) {
		                          docsReady = true;
		                          appendLog(`✓ Google Docs loaded: ${tabs[0].title || "Document"}`);
		                          break;
		                        }
		                      } catch (_) {}
		                    }

		                    if (!docsReady) {
		                      throw new Error("Google Docs tidak dapat dimuat dalam 20 detik. Periksa koneksi internet Anda.");
		                    }

		                    await new Promise(r => setTimeout(r, 2500));
		                  }

		                  showStatusIndicator("Writing text directly to Google Docs...");
		                  appendLog(`📄 Writing document "${a.name}" to Google Docs...`);
		                  const r = await sendToContentScript({
		                    type: "EXECUTE_ACTION",
		                    actionData: { action: "paste_text", value: contentStr }
		                  }, 25000, 2, await getActiveTabId());
		                  if (r && r.success === false) {
		                    throw new Error(r.error || "Gagal menempelkan ke Google Docs");
		                  }
		                  appendLog(`⤴️ Document "${a.name}" pasted into Google Docs.`);
		                }

                flashBtnSuccess(btn, "✓ Inserted!", 2000);
              } catch (pasteErr) {
                appendLog(`Failed to paste text: ${pasteErr.message}`, "WARN");
              } finally {
                setAgentRunning(false);
                hideStatusIndicator();
              }
            }
          } catch (err) {
            appendLog(`Document action error: ${err.message}`, "WARN");
            setAgentRunning(false);
            hideStatusIndicator();
          }
        });
      });
    }

    return msgDiv;
  }

  function renderMessageBubble(msg, index) {
    chatArea.appendChild(buildMessageNode(msg, index));
  }

  function renderTaskCardHtml(taskCard) {
    const label = taskCard.status === "PLANNING" ? "Analyzing"
      : taskCard.status === "VALIDATING" ? "Verifying"
        : taskCard.status === "WAITING_USER" ? "Awaiting confirmation"
          : taskCard.status === "DONE" ? "Completed"
            : taskCard.status === "FAILED" ? "Not completed"
              : "Running action";
    return `<div class="task-card"><div class="task-card-header">Task Progress</div><div class="task-card-goal">${escapeHtml(label)}</div></div>`;
  }

  function editPromptAt(index) {
    const session = getCurrentSession();
    if (!session || !session.messages[index]) return;

    const originalText = session.messages[index].content;
    applyPromptToInput(originalText);

    session.messages = session.messages.slice(0, index);
    saveSessions();
    renderCurrentSession();
    appendLog(`Prompt #${index + 1} reloaded for editing.`);
  }

  function cleanAssistantReply(text) {
    if (typeof text === "object" && text !== null) {
      text = text.text || text.message || text.content || text.reply || JSON.stringify(text);
    }
    if (!text || typeof text !== "string") return text || "";
    const trimmed = text.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.message) return parsed.message;
        if (parsed.answer) return parsed.answer;
        if (parsed.text) return parsed.text;
      } catch (e) {}
    }
    const jsonBlock = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
    if (jsonBlock) {
      try {
        const parsed = JSON.parse(jsonBlock[1]);
        if (parsed.message) return parsed.message;
        if (parsed.answer) return parsed.answer;
        if (parsed.text) return parsed.text;
      } catch (e) {}
    }
    return text;
  }

  function addMessageToCurrentSession(role, content, extras = {}) {
    const session = getCurrentSession();
    if (!session) return -1;
    if (extras.taskCard || extras.multiAgent) return -1;

    let textContent = content;
    if (typeof content === "object" && content !== null) {
      textContent = content.text || content.message || content.content || content.reply || JSON.stringify(content);
    }

    let cleanContent = role === "assistant" && !extras.skipClean ? cleanAssistantReply(textContent) : textContent;
    if (role === "assistant" && globalThis.__PESAT_ENABLE_WEB_SEARCH__ === false && typeof cleanContent === "string") {
      cleanContent = globalThis.PesatSourceResolver?.stripSourcesSection?.(cleanContent) ?? cleanContent;
    }
    const msgObj = { role, content: cleanContent, timestamp: Date.now(), ...extras };
    session.messages.push(msgObj);

    if (session.messages.length === 1 && role === "user") {
      const titleStr = typeof cleanContent === "string" ? cleanContent : "Percakapan Baru";
      session.title = titleStr.substring(0, 32) + (titleStr.length > 32 ? "..." : "");
    }

    session.timestamp = Date.now();
    saveSessions();
    renderMessageBubble(msgObj, session.messages.length - 1);
    chatArea.scrollTop = chatArea.scrollHeight;
    return session.messages.length - 1;
  }

  function appendMessage(role, content, extras = {}) {
    return addMessageToCurrentSession(role, content, extras);
  }

  function updateMessageInSession(index, patch) {
    const session = getCurrentSession();
    if (!session || !session.messages[index]) return;
    Object.assign(session.messages[index], patch);
    saveSessions();

    // Re-render bubble targeted secara in-place
    const oldNode = chatArea.querySelector(`.message[data-index="${index}"]`);
    if (oldNode) {
      oldNode.replaceWith(buildMessageNode(session.messages[index], index));
      chatArea.scrollTop = chatArea.scrollHeight;
    }
  }

  // ═══════════════════════════════════════════════════
  // SETTINGS & BYOK ONBOARDING (Direct pesatrouter.com)
  // ═══════════════════════════════════════════════════
  function renderModelItems(containerEl, isWizard = false) {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    modelsList.forEach((m) => {
      const row = document.createElement("div");
      row.className = `model-item-row ${m.id === activeModelId && m.enabled !== false ? "selected" : ""} ${m.enabled === false ? "disabled" : ""}`;
      row.setAttribute("data-model-id", m.id);

      const infoHtml = m.hasInfo ? '<span class="model-info-icon" title="Direkomendasikan untuk penalaran kompleks">ℹ</span>' : '';
      row.innerHTML = `
        <div class="model-item-left">
          <span class="model-item-name">${escapeHtml(m.name)}</span>
          <span class="model-context-badge">${escapeHtml(m.context || "1M")}</span>
          ${infoHtml}
        </div>
        <div class="model-item-actions">
          <button type="button" class="btn-model-action btn-edit-model" title="Ubah Nama Model">✏️</button>
          <button type="button" class="btn-model-action btn-del-model" title="Hapus Model">🗑️</button>
          <label class="toggle-switch small" title="Status Model">
            <input type="checkbox" class="model-item-toggle" ${m.enabled !== false ? "checked" : ""} />
            <span class="toggle-slider"></span>
          </label>
        </div>
      `;

      // Klik row untuk memilih model aktif
      row.addEventListener("click", (e) => {
        if (e.target.closest(".model-item-actions")) return;
        if (m.enabled === false) {
          m.enabled = true;
        }
        activeModelId = m.id;
        saveModelsConfig();
        renderAllModelLists();
        if (typeof updateTokenTrackerUI === "function") updateTokenTrackerUI();
        if (typeof showToast === "function") showToast(`Active model: ${m.name || m.id}`, "success", 1800);
      });

      // Edit model
      row.querySelector(".btn-edit-model")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        const newName = await showPrompt("Change the PesatRouter model name:", "Edit Model", m.name);
        if (newName && newName.trim()) {
          m.name = newName.trim();
          m.id = newName.trim();
          saveModelsConfig();
    renderAllModelLists();
    refreshQuotaStatus();
  }
      });

      // Hapus model
      row.querySelector(".btn-del-model")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (modelsList.length <= 1) {
          await showAlert("At least 1 model must remain in the list.");
          return;
        }
        if (!await showConfirm(`Delete model "${m.name}"?`)) return;
        modelsList = modelsList.filter(x => x.id !== m.id);
        if (activeModelId === m.id) {
          const firstEnabled = modelsList.find(x => x.enabled !== false);
          activeModelId = firstEnabled?.id || modelsList[0]?.id || "pesat-flash";
        }
        saveModelsConfig();
        renderAllModelLists();
      });

      // Toggle status model
      row.querySelector(".model-item-toggle")?.addEventListener("change", (e) => {
        e.stopPropagation();
        m.enabled = e.target.checked;
        if (!m.enabled && activeModelId === m.id) {
          const firstEnabled = modelsList.find(x => x.enabled !== false);
          activeModelId = firstEnabled?.id || modelsList[0]?.id || "pesat-flash";
        } else if (m.enabled) {
          activeModelId = m.id;
        }
        saveModelsConfig();
        renderAllModelLists();
      });

      containerEl.appendChild(row);
    });
  }

  function renderAllModelLists() {
    renderModelItems(wizardModelItemsList, true);
    renderModelItems(settingsModelItemsList, false);
    if (typeof renderComposerModelDropdown === "function") renderComposerModelDropdown();
  }

  async function handleAddModel() {
    const name = await showPrompt("Add a PesatRouter model (e.g. pesat-lite, pesat-pro, pesat-flash, pesat-vision):", "Add Model");
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    if (modelsList.some(m => m.id.toLowerCase() === trimmed.toLowerCase())) {
      await showAlert(`Model "${trimmed}" already exists in the list.`);
      return;
    }
    modelsList.push({
      id: trimmed,
      name: trimmed,
      context: "1M",
      enabled: true
    });
    activeModelId = trimmed;
    saveModelsConfig();
    renderAllModelLists();
  }

  async function saveModelsConfig() {
    storedSettings.modelName = activeModelId;
    if (composerModelName) composerModelName.textContent = activeModelId;
    await chrome.storage.local.set({
      pesat_models: modelsList,
      modelName: activeModelId
    });
  }

  if (btnWizardAddModel) {
    btnWizardAddModel.addEventListener("click", handleAddModel);
  }
  if (btnSettingsAddModel) {
    btnSettingsAddModel.addEventListener("click", handleAddModel);
  }

  async function loadSettings() {
    let sessionKey = null;
    try {
      const sess = await chrome.storage.session.get(["apiKey"]);
      if (sess && sess.apiKey) sessionKey = sess.apiKey;
    } catch (e) {}

    const local = await chrome.storage.local.get([
      "apiBaseUrl",
      "apiFormat",
      "apiKey",
      "modelName",
      "sessionOnly",
      "googleClientId",
      "pesat_models",
      "enableWebSearch",
      "enableTelemetry"
    ]);

    if (Array.isArray(local.pesat_models) && local.pesat_models.length > 0) {
      modelsList = local.pesat_models;
      // Migrasi: paksa context pesat-flash ke "1M" bila masih tersimpan "32K" lama.
      let migrated = false;
      modelsList = modelsList.map(m => {
        if (m && m.id === "pesat-flash" && m.context && String(m.context).toUpperCase() === "32K") {
          migrated = true;
          return { ...m, context: "1M" };
        }
        return m;
      });
      if (migrated) {
        try { chrome.storage.local.set({ pesat_models: modelsList }); } catch (_) {}
      }
    } else if (Array.isArray(CFG.DEFAULT_MODELS)) {
      modelsList = [...CFG.DEFAULT_MODELS];
    }

    const enabledModels = modelsList.filter(m => m.enabled !== false);
    if (local.modelName && modelsList.some(m => m.id === local.modelName && m.enabled !== false)) {
      activeModelId = local.modelName;
    } else {
      activeModelId = enabledModels[0]?.id || modelsList[0]?.id || CFG.DEFAULT_MODEL;
    }

    storedSettings = {
      apiBaseUrl: local.apiBaseUrl || CFG.DEFAULT_API_BASE_URL,
      apiFormat: local.apiFormat || CFG.DEFAULT_API_FORMAT,
      apiKey: sessionKey || local.apiKey || "",
      modelName: activeModelId,
      sessionOnly: !!(sessionKey || local.sessionOnly),
      googleClientId: local.googleClientId || "",
      autoPasteDocs: !!local.autoPasteDocs,
      autoSwitchModel: !!local.autoSwitchModel,
      enableInPageToolbar: local.enableInPageToolbar !== false,
      enableWebSearch: local.enableWebSearch !== false,
      enableTelemetry: local.enableTelemetry === true,
      maxTokens: local.maxTokens || undefined
    };
    globalThis.__PESAT_ENABLE_WEB_SEARCH__ = storedSettings.enableWebSearch !== false;
    globalThis.__PESAT_ENABLE_TELEMETRY__ = storedSettings.enableTelemetry === true;

    // Sinkronisasi ke form Settings
    if (apiUrlInput) apiUrlInput.value = storedSettings.apiBaseUrl;
    if (apiFormatSelect) apiFormatSelect.value = storedSettings.apiFormat;
    if (apiKeyInput) apiKeyInput.value = storedSettings.apiKey;
    if (settingsSessionOnly) settingsSessionOnly.checked = storedSettings.sessionOnly;
    if (settingsAutoPasteDocs) settingsAutoPasteDocs.checked = storedSettings.autoPasteDocs;
    if (settingsEnableInPageToolbar) settingsEnableInPageToolbar.checked = storedSettings.enableInPageToolbar;
    if (settingsAutoSwitchModel) settingsAutoSwitchModel.checked = storedSettings.autoSwitchModel;
    if (settingsEnableWebSearch) settingsEnableWebSearch.checked = storedSettings.enableWebSearch !== false;
    if (settingsEnableTelemetry) settingsEnableTelemetry.checked = storedSettings.enableTelemetry === true;
    if (googleClientIdInput) googleClientIdInput.value = storedSettings.googleClientId;

    // Sinkronisasi ke form Wizard
    if (wizardBaseUrl) wizardBaseUrl.value = storedSettings.apiBaseUrl;
    if (wizardApiFormat) wizardApiFormat.value = storedSettings.apiFormat;
    if (wizardApiKey) wizardApiKey.value = storedSettings.apiKey;
    if (wizardSessionOnly) wizardSessionOnly.checked = storedSettings.sessionOnly;

    // Sinkronisasi ke model indicator pill di composer
    if (composerModelName) composerModelName.textContent = activeModelId;

    try {
      currentAgentMode = "full";
      await chrome.storage.local.set({ pesat_agent_mode: "full" });
      updateAgentModeUI();
    } catch (e) {}

    renderAllModelLists();
  }

  // ── Fetch & display backend daily quota (free tier) ──
  async function refreshQuotaStatus() {
    const group = document.getElementById("quotaStatusGroup");
    const text = document.getElementById("quotaStatusText");
    if (!group || !text) return;
    // Hanya tampil jika pakai backend Pesat (tanpa API key)
    const hasKey = !!(storedSettings.apiKey && storedSettings.apiKey.trim());
    if (hasKey) { group.style.display = "none"; return; }
    group.style.display = "";
    try {
      const backendUrl = (globalThis.PESAT_CONFIG?.CANONICAL_BACKEND_URL || "https://pesat-ai.pages.dev").replace(/\/+$/, "");
      const token = await (typeof getBackendSessionToken === "function" ? getBackendSessionToken() : Promise.resolve(null));
      if (!token) { text.textContent = "Connect Google account to view quota."; return; }
      const res = await fetch(`${backendUrl}/api/quota`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { text.textContent = "Quota info unavailable."; return; }
      const data = await res.json();
      const q = data || {};
      text.textContent = `Chat: ${q.chat?.used || 0}/${q.chat?.limit || 10}  |  RAG: ${q.rag?.used || 0}/${q.rag?.limit || 5} (resets daily)`;
    } catch (e) {
      text.textContent = "Quota info unavailable.";
    }
  }

  function getApiBaseUrl() {
    return (storedSettings.apiBaseUrl && storedSettings.apiBaseUrl.trim()) || CFG.DEFAULT_API_BASE_URL;
  }

  function getApiKey() {
    return (storedSettings.apiKey && storedSettings.apiKey.trim()) || "";
  }

  function getModelName() {
    const enabledModels = modelsList.filter(m => m.enabled !== false);
    if (activeModelId && modelsList.some(m => m.id === activeModelId && m.enabled !== false)) {
      return activeModelId;
    }
    return enabledModels[0]?.id || (storedSettings.modelName && storedSettings.modelName.trim()) || CFG.DEFAULT_MODEL;
  }

  // Pilih model aktif (enabled) berikutnya untuk auto-switch saat kuota/token habis.
  // Hanya mempertimbangkan model yang di-enable di Settings; mengecualikan model saat ini.
  function pickNextEnabledModel(currentId) {
    const enabled = modelsList.filter(m => m.enabled !== false && m.id && m.id !== currentId);
    if (!enabled.length) return null;
    return enabled[0].id;
  }

  // Deteksi error kuota/rate-limit yang memicu auto-switch.
  function isRateLimitError(err) {
    if (!err) return false;
    if (err.httpStatus === 429) return true;
    const msg = String(err.message || "");
    return /rate limit/i.test(msg) || /HTTP_429/.test(msg) || /\bquota\b/i.test(msg) || /insufficient/i.test(msg) || /too many requests/i.test(msg);
  }

  function isConfigured() {
    return Boolean(getApiKey() || googleConnected);
  }

  function checkOnboarding() {
    if (!isConfigured() && onboardingModal) {
      // Close any other open modals/panels first
      const settingsPanel = document.getElementById("settingsPanel");
      if (settingsPanel) settingsPanel.classList.add("hidden");
      const menuDrawer = document.getElementById("menuDrawer");
      if (menuDrawer) menuDrawer.setAttribute("hidden", "");
      document.body.classList.add("wizard-active");
      onboardingModal.classList.remove("hidden");
      onboardingModal.style.display = "flex";
      onboardingModal.style.pointerEvents = "";
      showWizardStep(1);
    }
  }

  // ── Onboarding Wizard State & Navigation ──
  let wizardCurrentStep = 1;
  let wizardConnectionPassed = false;

  function showWizardStep(step) {
    wizardCurrentStep = step;

    // Update progress indicators
    [1, 2, 3].forEach(n => {
      const indicator = document.getElementById(`wizardStep${n}`);
      const panel = document.getElementById(`wizardStep${n}Panel`);
      const connector = document.getElementById(`wizardStep${n}`)?.nextElementSibling;

      if (indicator) {
        indicator.classList.remove("active", "completed");
        if (n < step) indicator.classList.add("completed");
        if (n === step) indicator.classList.add("active");
      }
      if (panel) {
        panel.classList.remove("wizard-step-active", "hidden");
        if (n === step) {
          panel.classList.add("wizard-step-active");
          panel.classList.remove("hidden");
        } else {
          panel.classList.add("hidden");
          panel.classList.remove("wizard-step-active");
        }
      }
      if (connector && connector.classList.contains("wizard-step-connector")) {
        connector.classList.remove("completed");
        if (n < step) connector.classList.add("completed");
      }
    });

    // Update button states
    const btnNext1 = document.getElementById("btnWizardNext1");
    const btnNext2 = document.getElementById("btnWizardNext2");
    const btnBack2 = document.getElementById("btnWizardBack2");
    const btnFinish = document.getElementById("btnWizardFinish");

    if (btnNext1) btnNext1.style.display = step === 1 ? "inline-flex" : "none";
    if (btnNext2) {
      btnNext2.style.display = step === 2 ? "inline-flex" : "none";
      btnNext2.disabled = !wizardConnectionPassed;
    }
    if (btnBack2) btnBack2.style.display = step === 2 ? "inline-flex" : "none";
    if (btnFinish) btnFinish.style.display = step === 3 ? "inline-flex" : "none";

    // Focus first input in step
    if (step === 1 && wizardApiKey) setTimeout(() => wizardApiKey.focus(), 50);
    if (step === 2 && btnWizardTest) setTimeout(() => btnWizardTest.focus(), 50);
  }

  function validateWizardApiKey() {
    const rawKey = (wizardApiKey?.value || "").trim();
    const baseUrl = (wizardBaseUrl?.value || "").trim();
    if (!rawKey) return false;
    if (!baseUrl) return false;
    try { new URL(baseUrl); } catch (_) { return false; }
    return true;
  }

  async function runWizardTestConnection() {
    if (!wizardTestResult || !btnWizardTest) return;

    const btnText = document.getElementById("wizardTestBtnText");
    const originalText = btnText ? btnText.textContent : "Test Connection";

    // Cek API key kosong sebelum tes
    const rawKey = (wizardApiKey?.value || "").trim();
    if (!rawKey) {
      wizardTestResult.classList.remove("hidden", "success");
      wizardTestResult.classList.add("error");
      wizardTestResult.textContent = "❌ API Key is required. Please enter your API key before testing.";
      wizardConnectionPassed = false;
      const btnNext2 = document.getElementById("btnWizardNext2");
      if (btnNext2) btnNext2.disabled = true;
      return;
    }

    // Loading state
    wizardTestResult.classList.remove("hidden", "success", "error");
    wizardTestResult.textContent = "⏳ Testing connection to pesatrouter.com...";
    btnWizardTest.disabled = true;
    if (btnText) btnText.textContent = "Testing...";
    btnWizardTest.classList.add("loading");

    try {
      const res = await PesatAIEngine.testConnection({
        apiBaseUrl: wizardBaseUrl?.value,
        apiFormat: wizardApiFormat?.value,
        apiKey: wizardApiKey?.value,
        modelName: (document.getElementById("wizardModelName")?.value || "").trim() || getModelName()
      });
      if (res.success) {
        wizardTestResult.classList.add("success");
        wizardTestResult.classList.remove("error", "hidden");
        let msg = `✅ ${res.message}`;
        if (Array.isArray(res.availableModels) && res.availableModels.length > 1) {
          msg += `\n\nAvailable models: ${res.availableModels.slice(0, 10).join(", ")}${res.availableModels.length > 10 ? "..." : ""}`;
        }
        wizardTestResult.textContent = msg;
        wizardConnectionPassed = true;
        // Import provider models into the shared list + auto-select the first one
        if (Array.isArray(res.availableModels) && res.availableModels.length > 0) {
          try {
            await mergeAvailableModels(res.availableModels);
            setActiveModel(res.availableModels[0]);
          } catch (_) {}
        }
        appendLog(`⚡ Wizard test connection success: model ${res.model}`);
      } else {
        wizardTestResult.classList.add("error");
        wizardTestResult.classList.remove("success", "hidden");
        wizardTestResult.textContent = `❌ ${res.error}`;
        wizardConnectionPassed = false;
        appendLog(`⚠️ Wizard test connection failed: ${res.error}`, "WARN");
      }
    } catch (err) {
      wizardTestResult.classList.add("error");
      wizardTestResult.classList.remove("success", "hidden");
      const friendly = globalThis.PesatAIEngine?.describeConnectionFailure?.(err) || "Failed to connect. Check internet, VPN/proxy, and Base URL.";
      wizardTestResult.textContent = `❌ ${friendly}`;
      wizardConnectionPassed = false;
      appendLog(`⚠️ Wizard test connection failed: ${friendly}`, "WARN");
    } finally {
      btnWizardTest.disabled = false;
      if (btnText) btnText.textContent = originalText;
      btnWizardTest.classList.remove("loading");
      // Enable Next button if connection passed
      const btnNext2 = document.getElementById("btnWizardNext2");
      if (btnNext2) btnNext2.disabled = !wizardConnectionPassed;
    }
  }

  async function completeWizardSetup() {
    const rawKey = (wizardApiKey?.value || "").trim();
    // Empty key is allowed: falls back to Built-in AI (no key required).
    if (!wizardConnectionPassed) {
      await showAlert("Please test connection first before saving.");
      showWizardStep(2);
      return;
    }

    const sessionOnly = !!wizardSessionOnly?.checked;
    const base = (wizardBaseUrl?.value || "").trim() || CFG.DEFAULT_API_BASE_URL;
    const fmt = wizardApiFormat?.value || CFG.DEFAULT_API_FORMAT;

    storedSettings = {
      apiBaseUrl: base,
      apiFormat: fmt,
      apiKey: rawKey,
      modelName: activeModelId,
      sessionOnly,
      googleClientId: storedSettings.googleClientId || "",
      autoSwitchModel: !!storedSettings.autoSwitchModel
    };

    if (sessionOnly) {
      try { await chrome.storage.session.set({ apiKey: rawKey }); } catch (e) {}
      await chrome.storage.local.set({
        apiBaseUrl: base,
        apiFormat: fmt,
        modelName: activeModelId,
        pesat_models: modelsList,
        sessionOnly: true
      });
      await chrome.storage.local.remove(["apiKey"]);
    } else {
      await chrome.storage.local.set({
        apiBaseUrl: base,
        apiFormat: fmt,
        apiKey: rawKey,
        modelName: activeModelId,
        pesat_models: modelsList,
        sessionOnly: false
      });
      try { await chrome.storage.session.remove(["apiKey"]); } catch (e) {}
    }

    await loadSettings();
    document.body.classList.remove("wizard-active");
    if (onboardingModal) {
      onboardingModal.classList.add("hidden");
      onboardingModal.style.display = "none";
      onboardingModal.style.pointerEvents = "none";
    }
    wizardConnectionPassed = false;
    showWizardStep(1);
    appendLog("🎉 PesatRouter API key successfully configured.");
    addMessageToCurrentSession(
      "assistant",
      "✅ **Configuration Successful!** The extension is connected directly to your **pesatrouter.com** account. Type an automation command or choose a quick button below.",
      { skipClean: true }
    );
  }

  function togglePasswordEye(inputEl, btnEl) {
    if (!inputEl) return;
    const isPass = inputEl.type === "password";
    inputEl.type = isPass ? "text" : "password";
    if (btnEl) btnEl.textContent = isPass ? "🙈" : "👁️";
  }

  if (btnToggleWizardKey && wizardApiKey) {
    btnToggleWizardKey.addEventListener("click", () => togglePasswordEye(wizardApiKey, btnToggleWizardKey));
  }
  if (btnToggleSettingsKey && apiKeyInput) {
    btnToggleSettingsKey.addEventListener("click", () => togglePasswordEye(apiKeyInput, btnToggleSettingsKey));
  }

  // ── Usage Tracker (Informasional Pengganti Kuota & Realtime Task Token Tracker) ──
  // Ubah string konteks model (mis. "32K", "128K", "1M", "200K") menjadi jumlah token numerik.
  function parseContextWindow(context) {
    if (typeof context === "number" && Number.isFinite(context)) return context;
    const s = String(context || "").trim().toUpperCase();
    const m = s.match(/([\d.]+)\s*([KM])?/);
    if (!m) return 4096;
    const val = parseFloat(m[1]);
    if (!Number.isFinite(val)) return 4096;
    const unit = m[2];
    if (unit === "M") return Math.round(val * 1024 * 1024);
    if (unit === "K") return Math.round(val * 1024);
    return Math.round(val);
  }

  // Ubah jumlah token numerik menjadi label singkat ramah (mis. 1048576 → "1M", 131072 → "128K").
  function formatContextShort(num) {
    const n = Number(num) || 0;
    if (n >= 1024 * 1024) {
      const m = n / (1024 * 1024);
      return (Number.isInteger(m) ? m : m.toFixed(1)) + "M";
    }
    if (n >= 1024) {
      const k = Math.round(n / 1024);
      return k + "K";
    }
    return String(n);
  }

  function updateTokenTrackerUI(usage = {}) {
    const promptToks = Number(usage.prompt_tokens) || 0;
    const compToks = Number(usage.completion_tokens) || 0;
    const totalToks = Number(usage.total_tokens) || (promptToks + compToks);
    const activeModel = modelsList.find(m => m.id === activeModelId);
    // Tampilkan label konteks ramah: pakai string model jika ada ("1M", "128K"), else format dari angka.
    const rawContext = activeModel?.context;
    const maxToks = Number(storedSettings.maxTokens) || parseContextWindow(rawContext) || 4096;
    const contextLabel = (rawContext && /^[\d.]+\s*[KMkm]?$/.test(String(rawContext).trim()))
      ? String(rawContext).trim().toUpperCase().replace(/\s+/g, "")
      : formatContextShort(maxToks);

    if (tokenTrackerText) {
      tokenTrackerText.innerHTML = `Tokens: <strong>${totalToks.toLocaleString("id-ID")}</strong> (Prompt: ${promptToks.toLocaleString("id-ID")}, Output: ${compToks.toLocaleString("id-ID")})`;
    }
    // Context selalu ditampilkan & diposisikan tetap (tidak terpotong) agar user tahu batas limit.
    if (tokenTrackerContext) {
      tokenTrackerContext.textContent = `Context: ${contextLabel}`;
      tokenTrackerBar?.setAttribute("title", `Penggunaan Token Sesi Ini | Context Window: ${contextLabel}`);
    }
  }

  async function refreshUsageDisplay() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const data = await chrome.storage.local.get(["usageDate", "usageRequests", "usageTokens"]);
      const reqs = data.usageDate === today ? (data.usageRequests || 0) : 0;
      const toks = data.usageDate === today ? (data.usageTokens || 0) : 0;
      if (statTodayRequests) statTodayRequests.textContent = `${reqs} req`;
      if (statTodayTokens) statTodayTokens.textContent = `${toks.toLocaleString("id-ID")}`;

      // Ambil token usage akumulatif task dari background
      chrome.runtime.sendMessage({ action: "GET_TOKEN_USAGE" }, (res) => {
        if (res && res.taskTokenUsage) {
          updateTokenTrackerUI(res.taskTokenUsage);
        }
      });
    } catch (e) {}
  }

  async function recordUsage(usage) {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const data = await chrome.storage.local.get(["usageDate", "usageRequests", "usageTokens"]);
      let reqs = data.usageDate === today ? (data.usageRequests || 0) : 0;
      let toks = data.usageDate === today ? (data.usageTokens || 0) : 0;

      reqs += 1;
      const addToks = usage?.total_tokens || 0;
      toks += addToks;

      await chrome.storage.local.set({
        usageDate: today,
        usageRequests: reqs,
        usageTokens: toks
      });
      refreshUsageDisplay();

      // Rekam juga ke background tracker
      chrome.runtime.sendMessage({ action: "RECORD_TOKEN_USAGE", usage });
    } catch (e) {}
  }

  // ── Bug Report Modal Logic ──
  function openBugReportModal() {
    if (!bugReportModal) return;
    if (bugDescriptionInput) bugDescriptionInput.value = "";
    if (bugReportAlert) {
      bugReportAlert.className = "hidden";
      bugReportAlert.textContent = "";
    }
    bugReportModal.classList.remove("hidden");
    setTimeout(() => bugDescriptionInput?.focus(), 80);
  }

  function closeBugReportModal() {
    if (!bugReportModal) return;
    bugReportModal.classList.add("hidden");
  }

  async function submitBugReport() {
    const desc = (bugDescriptionInput?.value || "").trim();
    if (!desc) {
      if (bugReportAlert) {
        bugReportAlert.className = "";
        bugReportAlert.style.background = "rgba(239, 68, 68, 0.2)";
        bugReportAlert.style.border = "1px solid rgba(239, 68, 68, 0.4)";
        bugReportAlert.style.color = "#fca5a5";
        bugReportAlert.textContent = "Please write a description of the issue first.";
      }
      return;
    }

    if (btnSubmitBugReport) {
      btnSubmitBugReport.disabled = true;
      btnSubmitBugReport.innerHTML = `<span>⏳ Mengirim...</span>`;
    }

    let domSnap = null;
    if (bugIncludeDom?.checked) {
      try {
        const scanRes = await sendToContentScript({ type: "SCAN_DOM", showOverlay: false });
        domSnap = scanRes?.data?.reducedDOM || null;
      } catch (_) {}
    }

    const actionLogs = activeTask?.scratchpad || [];
    const lastErr = activeTask?.scratchpad?.slice(-1)?.[0]?.observation || null;

    chrome.runtime.sendMessage({
      action: "SUBMIT_BUG_REPORT",
      userDescription: desc,
      includeLogs: !!bugIncludeLogs?.checked,
      includeDom: !!bugIncludeDom?.checked,
      domSnapshot: domSnap,
      actionLogs: bugIncludeLogs?.checked ? actionLogs : [],
      lastError: lastErr
    }, (response) => {
      if (btnSubmitBugReport) {
        btnSubmitBugReport.disabled = false;
        btnSubmitBugReport.innerHTML = `<span>🚀 Kirim Laporan</span>`;
      }

      if (response && response.success) {
        if (bugReportAlert) {
          bugReportAlert.className = "";
          bugReportAlert.style.background = "rgba(16, 185, 129, 0.2)";
          bugReportAlert.style.border = "1px solid rgba(16, 185, 129, 0.4)";
          bugReportAlert.style.color = "#86efac";
          bugReportAlert.textContent = "✅ Bug report sent successfully! Thank you for your feedback.";
        }
        setTimeout(() => {
          closeBugReportModal();
        }, 1400);
      } else {
        if (bugReportAlert) {
          bugReportAlert.className = "";
          bugReportAlert.style.background = "rgba(239, 68, 68, 0.2)";
          bugReportAlert.style.border = "1px solid rgba(239, 68, 68, 0.4)";
          bugReportAlert.style.color = "#fca5a5";
          bugReportAlert.textContent = response?.error || "Failed to send report. Please try again.";
        }
      }
    });
  }

  if (btnBugReport) btnBugReport.addEventListener("click", openBugReportModal);
  if (btnCloseBugReport) btnCloseBugReport.addEventListener("click", closeBugReportModal);
  if (btnCancelBugReport) btnCancelBugReport.addEventListener("click", closeBugReportModal);
  if (btnSubmitBugReport) btnSubmitBugReport.addEventListener("click", submitBugReport);
  if (bugReportModal) {
    bugReportModal.addEventListener("click", (e) => {
      if (e.target === bugReportModal) closeBugReportModal();
    });
  }

  // ── Test Connection Helper ──
  async function runTestConnectionUI(cfg, resultEl, btnEl) {
    if (!resultEl) return;
    resultEl.classList.remove("hidden", "success", "error");
    resultEl.textContent = "⏳ Testing connection to pesatrouter.com...";
    if (btnEl) btnEl.disabled = true;

    const rawKey = (cfg?.apiKey || "").trim();
    if (!rawKey) {
      resultEl.classList.add("error");
      resultEl.classList.remove("success", "hidden");
      resultEl.textContent = "❌ No API key entered. Enter an API key, or connect your Google account to use the Pesat backend.";
      if (btnEl) btnEl.disabled = false;
      return;
    }

    try {
      const res = await PesatAIEngine.testConnection(cfg);
      if (res.success) {
        resultEl.classList.add("success");
        resultEl.textContent = `✅ ${res.message} (Model: ${res.model})`;
        appendLog(`⚡ Test Connection success: model ${res.model}`);
        if (Array.isArray(res.availableModels) && res.availableModels.length > 0) {
          try { await mergeAvailableModels(res.availableModels); } catch (_) {}
        }
      } else {
        resultEl.classList.add("error");
        resultEl.textContent = `❌ ${res.error}`;
        appendLog(`⚠️ Test connection failed: ${res.error}`, "WARN");
      }
    } catch (err) {
      resultEl.classList.add("error");
      const friendly = globalThis.PesatAIEngine?.describeConnectionFailure?.(err) || "Connection failed. Check your internet, VPN/proxy, and Base URL, then try again.";
      resultEl.textContent = `❌ ${friendly}`;
      appendLog(`⚠️ Test Connection failed: ${friendly}`, "WARN");
    } finally {
      if (btnEl) btnEl.disabled = false;
    }
  }

  if (btnWizardTest) {
    btnWizardTest.addEventListener("click", runWizardTestConnection);
  }

  const btnWizardNext1 = document.getElementById("btnWizardNext1");
  if (btnWizardNext1) {
    btnWizardNext1.addEventListener("click", () => {
      if (!validateWizardApiKey()) {
        wizardApiKey?.focus();
        return;
      }
      showWizardStep(2);
    });
  }

  const btnWizardBack2 = document.getElementById("btnWizardBack2");
  if (btnWizardBack2) {
    btnWizardBack2.addEventListener("click", () => showWizardStep(1));
  }

  const btnWizardNext2 = document.getElementById("btnWizardNext2");
  if (btnWizardNext2) {
    btnWizardNext2.addEventListener("click", () => {
      showWizardStep(3);
    });
  }

  const btnWizardFinish = document.getElementById("btnWizardFinish");
  if (btnWizardFinish) {
    btnWizardFinish.addEventListener("click", completeWizardSetup);
  }

  const btnWizardClose2 = document.getElementById("btnWizardClose2");
  if (btnWizardClose2) {
    btnWizardClose2.addEventListener("click", () => {
      document.body.classList.remove("wizard-active");
      onboardingModal?.classList.add("hidden");
      if (onboardingModal) { onboardingModal.style.display = "none"; onboardingModal.style.pointerEvents = "none"; }
      wizardConnectionPassed = false;
      showWizardStep(1);
    });
  }

  const btnWizardClose3 = document.getElementById("btnWizardClose3");
  if (btnWizardClose3) {
    btnWizardClose3.addEventListener("click", () => {
      document.body.classList.remove("wizard-active");
      onboardingModal?.classList.add("hidden");
      if (onboardingModal) { onboardingModal.style.display = "none"; onboardingModal.style.pointerEvents = "none"; }
      wizardConnectionPassed = false;
      showWizardStep(1);
    });
  }

  if (btnSettingsTest) {
    btnSettingsTest.addEventListener("click", () => {
      runTestConnectionUI(
        {
          apiBaseUrl: apiUrlInput?.value,
          apiFormat: apiFormatSelect?.value,
          apiKey: apiKeyInput?.value,
          modelName: getModelName()
        },
        settingsTestResult,
        btnSettingsTest
      );
    });
  }

  async function persistSettings({ close = true, log = true } = {}) {
    const rawKey = (apiKeyInput?.value || "").trim();
    const sessionOnly = !!settingsSessionOnly?.checked;
    const autoPasteDocs = !!settingsAutoPasteDocs?.checked;
    const enableInPageToolbar = settingsEnableInPageToolbar ? !!settingsEnableInPageToolbar.checked : true;
    const autoSwitchModel = settingsAutoSwitchModel ? !!settingsAutoSwitchModel.checked : false;
    const enableWebSearch = settingsEnableWebSearch ? !!settingsEnableWebSearch.checked : (storedSettings.enableWebSearch !== false);
    const enableTelemetry = settingsEnableTelemetry ? !!settingsEnableTelemetry.checked : (storedSettings.enableTelemetry === true);
    const base = (apiUrlInput?.value || "").trim() || CFG.DEFAULT_API_BASE_URL;
    const fmt = apiFormatSelect?.value || CFG.DEFAULT_API_FORMAT;
    const googleId = (googleClientIdInput?.value || "").trim();

    storedSettings = {
      apiBaseUrl: base,
      apiFormat: fmt,
      apiKey: rawKey,
      modelName: activeModelId,
      sessionOnly,
      googleClientId: googleId,
      autoPasteDocs,
      enableInPageToolbar,
      autoSwitchModel,
      enableWebSearch,
      enableTelemetry
    };
    globalThis.__PESAT_ENABLE_WEB_SEARCH__ = enableWebSearch !== false;
    globalThis.__PESAT_ENABLE_TELEMETRY__ = enableTelemetry === true;

    if (sessionOnly) {
      try { await chrome.storage.session.set({ apiKey: rawKey }); } catch (e) {}
      await chrome.storage.local.set({
        apiBaseUrl: base,
        apiFormat: fmt,
        modelName: activeModelId,
        pesat_models: modelsList,
        sessionOnly: true,
        googleClientId: googleId,
        autoPasteDocs,
        enableInPageToolbar,
        autoSwitchModel,
        enableWebSearch,
        enableTelemetry
      });
      await chrome.storage.local.remove(["apiKey"]);
    } else {
      await chrome.storage.local.set({
        apiBaseUrl: base,
        apiFormat: fmt,
        apiKey: rawKey,
        modelName: activeModelId,
        pesat_models: modelsList,
        sessionOnly: false,
        googleClientId: googleId,
        autoPasteDocs,
        enableInPageToolbar,
        autoSwitchModel,
        enableWebSearch,
        enableTelemetry
      });
      try { await chrome.storage.session.remove(["apiKey"]); } catch (e) {}
    }

    if (typeof globalThis !== "undefined" && globalThis.PesatLogger && typeof globalThis.PesatLogger.refreshConsent === "function") {
      globalThis.PesatLogger.refreshConsent();
    }

    if (log) appendLog("✅ PesatRouter API settings saved.");
    if (close) {
      await loadSettings();
      settingsPanel.classList.add("hidden");
    }
  }

  btnSaveSettings.addEventListener("click", () => persistSettings({ close: true, log: true }));

  // Auto-save: perubahan tersimpan otomatis (debounce) tanpa perlu klik Save.
  let autoSaveTimer = null;
  const scheduleAutoSave = () => {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => { persistSettings({ close: false, log: false }); }, 600);
  };
  if (settingsPanel) {
    settingsPanel.addEventListener("input", scheduleAutoSave);
    settingsPanel.addEventListener("change", scheduleAutoSave);
    settingsPanel.addEventListener("click", (e) => {
      if (e.target === settingsPanel) { clearTimeout(autoSaveTimer); persistSettings({ close: true, log: false }); }
    });
  }

  // Web Search toggle: simpan status boolean seketika ke chrome.storage.local (tanpa menunggu Save).
  if (settingsEnableWebSearch) {
    settingsEnableWebSearch.addEventListener("change", async (e) => {
      const val = !!e.target.checked;
      const previousValue = storedSettings.enableWebSearch !== false;
      storedSettings.enableWebSearch = val;
      globalThis.__PESAT_ENABLE_WEB_SEARCH__ = val;
      try {
        await chrome.storage.local.set({ enableWebSearch: val });
      } catch (error) {
        storedSettings.enableWebSearch = previousValue;
        globalThis.__PESAT_ENABLE_WEB_SEARCH__ = previousValue;
        settingsEnableWebSearch.checked = previousValue;
        appendLog(`Failed to save Live Web Search setting: ${error.message}`, "ERROR");
        if (typeof showToast === "function") showToast("Gagal menyimpan pengaturan Live Web Search.", "error", 3000);
        return;
      }
      appendLog(val ? "🌐 Live Web Search enabled." : "🌐 Live Web Search disabled.");
    });
  }

  // Telemetry opt-in toggle: simpan seketika, hormati privasi user (default OFF).
  if (settingsEnableTelemetry) {
    settingsEnableTelemetry.addEventListener("change", async (e) => {
      const val = !!e.target.checked;
      const previousValue = storedSettings.enableTelemetry === true;
      storedSettings.enableTelemetry = val;
      globalThis.__PESAT_ENABLE_TELEMETRY__ = val;
      try {
        await chrome.storage.local.set({ enableTelemetry: val });
        if (typeof globalThis !== "undefined" && globalThis.PesatLogger && typeof globalThis.PesatLogger.refreshConsent === "function") {
          globalThis.PesatLogger.refreshConsent();
        }
      } catch (error) {
        storedSettings.enableTelemetry = previousValue;
        globalThis.__PESAT_ENABLE_TELEMETRY__ = previousValue;
        settingsEnableTelemetry.checked = previousValue;
        appendLog(`Failed to save Telemetry setting: ${error.message}`, "ERROR");
        if (typeof showToast === "function") showToast("Gagal menyimpan pengaturan Telemetry.", "error", 3000);
        return;
      }
      appendLog(val ? "🔒 Anonymous telemetry enabled." : "🔒 Anonymous telemetry disabled.");
    });
  }

  const btnOpenShortcuts = document.getElementById("btnOpenShortcuts");
  if (btnOpenShortcuts) {
    btnOpenShortcuts.addEventListener("click", () => {
      if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.create) {
        chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
      }
    });
  }

  // ── BYOK Gate Helper (pesan panduan jika mencoba chat tanpa key) ──
  function showByokGateMessage() {
    addMessageToCurrentSession(
      "assistant",
      "⚠️ **pesatrouter.com API Key Not Configured**\n\nTo run automation instructions, you need an API Key from [pesatrouter.com](https://pesatrouter.com).\n\nPlease click the **⚙️ Settings** button in the top right to enter your Base URL and API Key.",
      { skipClean: true }
    );
    if (onboardingModal) onboardingModal.classList.remove("hidden");
  }

  // ── Google Connection (Phase 5) ──
  const googleConnectText = document.getElementById("googleConnectText");

  function showGoogleAlert(type, message) {
    if (!googleAlertBox) return;
    googleAlertBox.className = `google-alert-box ${type}`;
    googleAlertBox.innerHTML = message;
    googleAlertBox.classList.remove("hidden");
  }

  function hideGoogleAlert() {
    if (googleAlertBox) googleAlertBox.classList.add("hidden");
  }

  async function refreshGoogleStatus() {
    hideGoogleAlert();
    try {
      const res = await sendToBackground({ action: "GOOGLE_STATUS" });
      googleConnected = !!(res && res.connected);
      if (googleConnected) {
        if (googleStatusEl) {
          googleStatusEl.textContent = `🟢 Connected (${res.email || "Google Workspace"})`;
          googleStatusEl.className = "google-status connected";
        }
        if (googleConnectText) googleConnectText.textContent = "Disconnect Google Account";
        btnGoogleConnect?.classList.add("connected");
      } else {
        if (googleStatusEl) {
          googleStatusEl.textContent = "⚪ Not connected";
          googleStatusEl.className = "google-status disconnected";
        }
        if (googleConnectText) googleConnectText.textContent = "Connect Google (Background API)";
        btnGoogleConnect?.classList.remove("connected");
      }
    } catch (e) {
      if (googleStatusEl) googleStatusEl.textContent = "⚪ Not connected";
    }
  }

  btnGoogleConnect?.addEventListener("click", async () => {
    btnGoogleConnect.disabled = true;
    hideGoogleAlert();
    try {
      // Auto-save client ID dari input jika diisi oleh pengguna
      let customId = (googleClientIdInput?.value || "").trim();
      if (!customId) {
        const localData = await chrome.storage.local.get(["googleClientId"]);
        customId = localData.googleClientId || "";
      } else {
        await chrome.storage.local.set({ googleClientId: customId });
      }

      if (googleConnected) {
        const res = await sendToBackground({ action: "GOOGLE_DISCONNECT" });
        if (res && res.success) {
          appendLog("Koneksi Google diputuskan.");
          showGoogleAlert("info", "Google connection disconnected. Google Sheets/Docs tab automation still works normally.");
        }
      } else {
        if (!customId) {
          // Buka details section agar user tahu kolom pengisian Client ID
          const detailsEl = document.querySelector(".advanced-google-details");
          if (detailsEl) detailsEl.open = true;
          googleClientIdInput?.focus();
          showGoogleAlert("info", "💡 <strong>Cara Menghubungkan Google Workspace:</strong><br><br>1. <strong>Otomatisasi Tab (Rekomendasi - Tanpa Login):</strong> Anda bisa langsung meminta AI Agent membuka dan mengedit Google Sheets/Docs/Gmail di browser Chrome tanpa setup!<br><br>2. <strong>API Latar Belakang:</strong> Buat OAuth Client ID di Google Cloud Console, masukkan ke kolom <em>ID Klien OAuth Kustom</em> di bawah, lalu klik tombol ini lagi.");
          btnGoogleConnect.disabled = false;
          return;
        }

        appendLog("Opening Google sign-in window... please do not close it until finished.");
        const res = await sendToBackground({
          action: "GOOGLE_CONNECT",
          clientId: customId || undefined
        }, 300000);
        if (res && res.success) {
          appendLog(`✅ ${res.message || "Google connected successfully."}`);
          showGoogleAlert("success", `✅ ${res.message || "Google account connected!"}`);
        } else {
          appendLog(`⚠️ Google: ${res?.error || "failed"}`, "WARN");
          const errText = res?.error || "Google operation failed.";
          if (errText.toLowerCase().includes("not set") || errText.toLowerCase().includes("not installed")) {
            const detailsEl = document.querySelector(".advanced-google-details");
            if (detailsEl) detailsEl.open = true;
            showGoogleAlert("info", "💡 <strong>Tab automation is active (no login needed):</strong><br>You can ask the AI Agent to open and edit Google Sheets or Docs directly in your Chrome browser tab without signing in here.<br><br><small class='text-secondary'>If you want to connect the background API, enter a Client ID in the Client ID settings below.</small>");
          } else {
            showGoogleAlert("error", `❌ ${errText}`);
          }
        }
      }
    } catch (err) {
      appendLog(`Google connection error: ${err.message}`, "ERROR");
      showGoogleAlert("error", `❌ Failed to contact Google service: ${err.message}`);
    } finally {
      btnGoogleConnect.disabled = false;
      await refreshGoogleStatus();
    }
  });

  // ── Google Guide Toggle & Redirect URI Helper ──
  const currentRedirectUri = (typeof chrome !== "undefined" && chrome.identity?.getRedirectURL)
    ? chrome.identity.getRedirectURL("goog")
    : "https://<extension-id>.chromiumapp.org/goog";

  if (displayRedirectUri) {
    displayRedirectUri.textContent = currentRedirectUri;
  }

  if (btnCopyRedirectUri) {
    btnCopyRedirectUri.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(currentRedirectUri);
        btnCopyRedirectUri.textContent = "✓ Copied!";
        setTimeout(() => { btnCopyRedirectUri.textContent = "📋 Copy"; }, 2000);
      } catch (e) {}
    });
  }

  if (btnToggleGoogleGuide && googleGuideBox) {
    btnToggleGoogleGuide.addEventListener("click", () => {
      const isHidden = googleGuideBox.classList.toggle("hidden");
      btnToggleGoogleGuide.textContent = isHidden ? "📖 How to Create" : "✕ Close Guide";
    });
  }

  function sendToContentScript(payload, timeoutMs = 15000, maxRetries = 2, tabId = null) {
    // Target tab eksplisit: argumen > tab kerja task aktif. Mencegah background
    // memilih tab/window yang salah (mis. Gmail) saat task berjalan.
    const resolvedTabId = tabId != null ? tabId : (activeTask?.workTabId != null ? activeTask.workTabId : null);
    return new Promise((resolve) => {
      let resolved = false;
      let retryCount = 0;

      const attemptSend = () => {
        const timer = setTimeout(() => {
          if (!resolved) {
            if (retryCount < maxRetries) {
              retryCount++;
              appendLog(`[Retry ${retryCount}/${maxRetries}] Content script timeout, mencoba ulang...`, "WARN");
              attemptSend();
            } else {
              resolved = true;
              resolve({
                success: false,
                error: "Content script did not respond after several attempts. The page may still be loading or protected."
              });
            }
          }
        }, timeoutMs);

        chrome.runtime.sendMessage(
          { action: "EXECUTE_IN_CONTENT", payload, targetTabId: resolvedTabId },
          (response) => {
            if (!resolved) {
              clearTimeout(timer);
              if (chrome.runtime.lastError) {
                if (retryCount < maxRetries) {
                  retryCount++;
                  appendLog(`[Retry ${retryCount}/${maxRetries}] Communication channel not ready, retrying...`, "WARN");
                  setTimeout(attemptSend, 800);
                  return;
                }
                resolved = true;
                resolve({ success: false, error: chrome.runtime.lastError.message });
              } else {
                resolved = true;
                resolve(response?.data || response || { success: false, error: "No response" });
              }
            }
          }
        );
      };

      attemptSend();
    });
  }

  // Ambil id tab aktif (jendela fokus terakhir) untuk menargetkan aksi konten
  // secara eksplisit — dipakai alur paste yang membuka tab baru.
  async function getActiveTabId() {
    try {
      const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, lastFocusedWindow: true }, resolve));
      return tabs && tabs[0]?.id != null ? tabs[0].id : null;
    } catch (_) {
      return null;
    }
  }

  function sendToBackground(message, timeoutMs = 15000) {
    return new Promise((resolve) => {
      let resolved = false;
      const timer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve({ success: false, error: "Timed out waiting for background response" });
        }
      }, timeoutMs);

      chrome.runtime.sendMessage(message, (response) => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timer);
          if (chrome.runtime.lastError) {
            resolve({ success: false, error: chrome.runtime.lastError.message });
          } else {
            resolve(response || { success: false, error: "No response" });
          }
        }
      });
    });
  }

  // Navigasi URL tab browser secara andal (langsung via chrome.tabs API atau background)
  // Menunggu tab selesai memuat (status "complete") via chrome.tabs.onUpdated,
  // menggantikan delay tetap yang tidak andal pada halaman SPA/lambat.
  function waitForTabComplete(tabId, timeoutMs = 6000) {
    return new Promise((resolve) => {
      if (typeof chrome === "undefined" || !chrome.tabs?.onUpdated) {
        resolve({ complete: true, skipped: true });
        return;
      }
      let done = false;
      const finish = (complete) => {
        if (done) return;
        done = true;
        try { chrome.tabs.onUpdated.removeListener(listener); } catch (_) {}
        resolve({ complete });
      };
      const listener = (tid, changeInfo) => {
        if (tid === tabId && changeInfo && changeInfo.status === "complete") finish(true);
      };
      chrome.tabs.onUpdated.addListener(listener);
      setTimeout(() => finish(false), timeoutMs);
    });
  }

  async function navigateToUrl(destUrl) {
    if (!destUrl) return { success: false, error: "Invalid URL" };
    let dest = String(destUrl).trim();
    if (!/^https?:\/\//i.test(dest)) {
      dest = "https://" + dest;
    }

    // 1. Prioritas Utama: Navigasi langsung via chrome.tabs API di Tab Aktif
    try {
      if (typeof chrome !== "undefined" && chrome.tabs?.query && chrome.tabs?.update) {
        const tabs = await new Promise((resolve) => {
          chrome.tabs.query({ active: true, currentWindow: true }, (t) => resolve(t || []));
        });
        if (tabs && tabs.length > 0 && tabs[0].id) {
          const tabId = tabs[0].id;
          await chrome.tabs.update(tabId, { url: dest });
          const nav = await waitForTabComplete(tabId, 6000);
          appendLog(`🌐 chrome.tabs.update successfully opened tab ${tabId}: ${dest} (complete=${nav.complete})`);
          return { success: true, url: dest, complete: nav.complete, message: `Membuka URL: ${dest}` };
        }
      }
    } catch (tabErr) {
      appendLog(`⚠️ Failed direct chrome.tabs.update (${tabErr.message}), trying background fallback...`, "WARN");
    }

    // 2. Fallback via background script NAVIGATE_TAB
    const bgRes = await sendToBackground({ action: "NAVIGATE_TAB", url: dest });
    if (bgRes && bgRes.success) {
      return bgRes;
    }

    // 3. Fallback terakhir via content script jika memungkinkan
    try {
      const csRes = await sendToContentScript({
        type: "EXECUTE_ACTION",
        actionData: { action: "navigate", value: dest, url: dest }
      }, 5000);
      if (csRes && csRes.success) return csRes;
    } catch (_) {}

    return bgRes || { success: false, error: "Gagal menavigasi ke URL tujuan" };
  }

  // ═══════════════════════════════════════════════════
  // TASK STATE MACHINE (Phase 1)
  // ═══════════════════════════════════════════════════
  function newTask(goal, contextSources = []) {
    const refs = (contextSources || []).map((src) => src.sourceId || src.id).filter(Boolean);
    const spec = globalThis.PesatAgentEngine?.createTaskSpec?.({
      goal,
      contextRefs: refs,
      status: "PLANNING",
      budget: { maxSteps: CFG.MAX_STEPS, maxRetriesPerStep: CFG.MAX_RETRIES_PER_SUBTASK, maxReplans: CFG.MAX_REPLANS }
    });
    return {
      ...(spec || { id: "task_" + Date.now(), goal, status: "PLANNING", schemaVersion: 1 }),
      plan: [],
      receipts: [],
      currentSubtask: null,
      scratchpad: [],
      stepsUsed: 0,
      stepBudget: spec?.budget?.maxSteps || CFG.MAX_STEPS,
      replansUsed: 0,
      retries: {},
      clarifications: [],
      artifacts: [],
      contextSources: contextSources || [],
      confirmAllGranted: false,
      stuckCounter: 0,
      lastPageHash: "",
      createdAt: spec?.createdAt || new Date().toISOString()
    };
  }

  async function persistTask() {
    if (!activeTask) return;
    try {
      // Jangan persist screenshot base64 (besar) — hanya runtime in-memory
      const { _pendingScreenshot, ...persistable } = activeTask;
      await chrome.storage.session.set({ [TASK_STORAGE_KEY]: persistable });
    } catch (e) { /* storage.session tidak tersedia — abaikan */ }
  }

  async function clearPersistedTask() {
    try {
      await chrome.storage.session.remove(TASK_STORAGE_KEY);
    } catch (e) {}
  }

  async function loadResumableTask() {
    try {
      const data = await chrome.storage.session.get([TASK_STORAGE_KEY]);
      const task = data?.[TASK_STORAGE_KEY];
      if (task && ["PLANNING", "EXECUTING", "WAITING_USER", "PAUSED"].includes(task.status)) {
        appendResumeBanner(task);
      }
    } catch (e) {}
  }

  function appendResumeBanner(task) {
    const session = getCurrentSession();
    if (!session) return;
    const msgObj = {
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      resumeTask: { goal: task.goal, stepsUsed: task.stepsUsed, status: task.status }
    };
    session.messages.push(msgObj);
    saveSessions();
    renderMessageBubble(msgObj, session.messages.length - 1);
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  function taskSummaryForLLM() {
    if (!activeTask) return null;
    return {
      goal: activeTask.goal,
      plan: activeTask.plan,
      currentSubtask: activeTask.currentSubtask,
      scratchpad: activeTask.scratchpad.slice(-CFG.SCRATCHPAD_TAIL),
      clarifications: activeTask.clarifications,
      contextSources: activeTask.contextSources || [],
      currentUrl: activeTask.currentUrl || ""
    };
  }

  function currentSubtaskObj() {
    if (!activeTask) return null;
    return activeTask.plan.find(s => s.status !== "done" && s.status !== "skipped") || null;
  }

  function markSubtask(id, status) {
    if (!activeTask) return;
    const s = activeTask.plan.find(x => x.id === id);
    if (s) s.status = status;
  }

  // Multi-task guard: returns subtasks that are still pending after `subId`.
  // Used to prevent premature task completion when a plan has 2+ subtasks
  // (fixes "only one task gets done" bug caused by false-positive DONE).
  function pendingSubtasksAfter(subId) {
    if (!activeTask) return [];
    return (activeTask.plan || []).filter(
      s => s.id !== subId && s.status !== "done" && s.status !== "skipped"
    );
  }

  // A pending subtask is "trivial" when it only waits/verifies/confirms.
  function isTrivialSubtask(s) {
    return /tunggu|verifikasi|konfirmasi|selesai|cek|wait|verify|confirm|check/i.test(s?.description || "");
  }

  function refreshTaskCard() {
    if (!activeTask || taskCardMsgIndex < 0) return;
    updateMessageInSession(taskCardMsgIndex, {
      taskCard: {
        goal: activeTask.goal,
        status: activeTask.status,
        plan: activeTask.plan,
        currentSubtask: activeTask.currentSubtask,
        stepsUsed: activeTask.stepsUsed,
        stepBudget: activeTask.stepBudget,
        replansUsed: activeTask.replansUsed
      }
    });
  }

  function cancelActiveTask(reason) {
    if (activeTask) {
      activeTask.status = "CANCELLED";
      refreshTaskCard();
      appendLog(`⛔ Task cancelled: ${reason}`, "WARN");
      activeTask = null;
      taskCardMsgIndex = -1;
      clearPersistedTask();
    }
    if (askUserResolver) { askUserResolver(null); askUserResolver = null; }
    if (confirmResolver) { confirmResolver({ approved: false, cancelled: true }); confirmResolver = null; }
  }

  // ═══════════════════════════════════════════════════
  // LLM BRIDGE (Direct pesatrouter.com BYOK via ai-engine.js)
  // ═══════════════════════════════════════════════════
  async function callLLM(phase, promptText, { image = null, isSummarize = false, onChunk = null } = {}) {
    if (!isConfigured()) {
      showByokGateMessage();
      throw new Error("pesatrouter API Key is not set.");
    }

    const session = getCurrentSession();
    const history = (session?.messages || []).slice(-6).map(m => ({
      role: m.role,
      content: String(m.content || "").substring(0, 2000)
    }));

    activeAbortController = new AbortController();

    // Per-iteration LLM timeout to prevent hangs/freeze (abort after ~30s)
    const llmTimeoutMs = 30000;
    const llmTimeoutTimer = setTimeout(() => {
      try { activeAbortController.abort(); } catch (e) {}
    }, llmTimeoutMs);

    const doCall = (modelName) => PesatAIEngine.callLLMDirect({
      phase,
      prompt: promptText,
      messages: history,
      taskState: taskSummaryForLLM(),
      image: image && visionEnabled ? image : null,
      capabilities: { google: googleConnected, vision: visionEnabled },
      config: {
        apiBaseUrl: getApiBaseUrl(),
        apiKey: getApiKey(),
        modelName,
        maxTokens: storedSettings.maxTokens || undefined
      },
      signal: activeAbortController.signal,
      isSummarize: isSummarize,
      onChunk: onChunk
    });

    const handleFinalError = (err) => {
      if (err && (err instanceof TypeError || /failed to fetch/i.test(err.message || ""))) {
        const friendly = globalThis.PesatAIEngine?.describeConnectionFailure?.(err) || "Connection to the server failed. Check your internet/VPN/proxy and try again.";
        appendLog(`AI Error (${phase}): ${friendly}`, "ERROR");
        return new Error(friendly);
      }
      appendLog(`AI Error (${phase}): ${err.message}`, "ERROR");
      return err;
    };

    let res;
    const usedModel = getModelName();
    try {
      res = await doCall(usedModel);
    } catch (err) {
      if (err.name === "AbortError") throw err;
      // Auto-switch ke model enabled berikutnya saat kuota/rate-limit habis (opsional di Settings).
      const nextModel = (isRateLimitError(err) && storedSettings.autoSwitchModel) ? pickNextEnabledModel(usedModel) : null;
      if (nextModel) {
        const prevModel = usedModel;
        appendLog(`🔁 Rate limit/quota on "${prevModel}". Auto-switching to enabled model "${nextModel}".`, "WARN");
        activeModelId = nextModel;
        storedSettings.modelName = nextModel;
        try { await chrome.storage.local.set({ modelName: nextModel }); } catch (_) {}
        if (composerModelName) composerModelName.textContent = nextModel;
        if (typeof updateTokenTrackerUI === "function") updateTokenTrackerUI();
        if (typeof renderAllModelLists === "function") renderAllModelLists();
        if (typeof showToast === "function") showToast(`Auto-switched to ${nextModel} (quota/rate limit).`, "info", 3500);
        try {
          res = await doCall(nextModel);
        } catch (err2) {
          if (err2.name === "AbortError") throw err2;
          throw handleFinalError(err2);
        }
      } else {
        throw handleFinalError(err);
      }
    }

    clearTimeout(llmTimeoutTimer);

    if (res.visionFallback) {
      visionEnabled = false;
      appendLog("👁️ Image payload rejected by engine — vision mode disabled for this session.", "WARN");
    }

    if (res.usage) {
      recordUsage(res.usage);
    }

    const replyStr = res.reply || "";
    const resultWrapper = new String(replyStr);
    resultWrapper.tool_calls = res.tool_calls || null;
    resultWrapper.message = res.message || null;
    resultWrapper.reply = replyStr;
    return resultWrapper;
  }

  // ═══════════════════════════════════════════════════
  // ACTION PARSING
  // ═══════════════════════════════════════════════════
  function parseActionJSON(rawReply) {
    if (!rawReply) return null;
    try {
      return globalThis.PesatAgentEngine?.parseStrictJSON
        ? globalThis.PesatAgentEngine.parseStrictJSON(String(rawReply), "respons agent")
        : JSON.parse(String(rawReply).trim());
    } catch (error) {
      appendLog(`Respons terstruktur ditolak: ${error.message}`, "WARN");
      return null;
    }
  }

  // Helper ekstraksi parameter email (To, Subject, Body) yang presisi
  function extractEmailParameters(text = "") {
    if (!text) return { to: "", subject: "Pesan Baru", body: "" };

    let to = "";
    let subject = "";
    let body = "";

    // 1. Ekstrak Email Penerima
    const toMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    if (toMatch) {
      to = toMatch[1].trim();
    }

    // 2. Ekstrak Subjek (Mendukung tanda kutip atau unquoted dengan toleransi kata sambung/nya)
    const quotedSubMatch = text.match(/(?:subjek|subject|judul)(?:\s+isi)?(?:\s+pesan)?(?:\s+email)?(?:\s+nya)?\s*[:=]?\s*["'“`]([^"'”`\n]+)["'”`]/i);
    if (quotedSubMatch) {
      subject = quotedSubMatch[1].trim();
    } else {
      const unquotedSubMatch = text.match(/(?:subjek|subject|judul)(?:\s+isi)?(?:\s+pesan)?(?:\s+email)?(?:\s+nya)?\s*[:=]?\s*([^,\n.]+?)(?=\s+(?:lalu|dan|kemudian|isi|pesan|body|dengan isi)|[.,\n]|$)/i);
      if (unquotedSubMatch) {
        subject = unquotedSubMatch[1].trim();
      }
    }

    // 3. Ekstrak Isi Pesan / Body (Mendukung tanda kutip atau unquoted)
    const quotedBodyMatch = text.match(/(?:isi\s+pesan(?:\s+email)?|pesan(?:\s+email)?|isi(?:\s+email)?|body)(?:\s+nya)?\s*[:=]?\s*["'“`]([^"'”`\n]+)["'”`]/i);
    if (quotedBodyMatch) {
      body = quotedBodyMatch[1].trim();
    } else {
      const unquotedBodyMatch = text.match(/(?:isi\s+pesan(?:\s+email)?|pesan(?:\s+email)?|isi(?:\s+email)?|body)(?:\s+nya)?\s*[:=]?\s*([^\n]+)$/i);
      if (unquotedBodyMatch) {
        body = unquotedBodyMatch[1].trim();
      }
    }

    if (!subject) subject = "Pesan Baru";
    if (!body) {
      if (/formal|resmi|profesional/i.test(text)) {
        body = `Halo,\n\nMelalui pesan ini kami sampaikan informasi terkait ${subject}.\n\nDemikian kami sampaikan. Terima kasih.\n\nSalam hormat.`;
      } else {
        body = text;
      }
    }

    // Selaraskan dengan spec tests/email-intent.test.js:
    // - Ada kata kunci draf/larangan kirim → draf (false).
    // - Selain itu, jika ada kata kirim/send/submit → kirim langsung (true).
    // - Default tanpa kata kirim → draf (false).
    const isExplicitDraft = /(?:draf|draft|simpan\s+(?:di|ke)\s+draf|tulis\s+saja|hanya\s+buat|tuliskan\s+draf|buatkan\s+draf|tulis\s+draf|buat\s+draf|jangan\s+kirim|tanpa\s+kirim|belum\s+kirim)/i.test(text);
    const sendNow = !isExplicitDraft && /(?:kirim|kirimkan|send|submit|langsung|sekarang|auto\s*send)/i.test(text);

    return { to, subject, body, sendNow };
  }

  // Deteksi niat email yang kuat (untuk routing dini sebelum cek analisis/draf/form).
  function detectEmailIntent(text = "") {
    if (!text) return false;
    const hasEmailWord = /(?:e-?mail|gmail|surat elektronik)/i.test(text);
    if (!hasEmailWord) return false;
    const hasRecipient = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(text);
    const hasEmailVerb = /(?:kirim|kirimkan|tulis|buat|buatkan|compose|send|balas|reply|isi|siapkan|susun|draft|draf|resume|lanjutkan)\b/i.test(text);
    const hasComposeTarget = /(?:email|gmail)\s+(?:ke|pada|kepada|untuk)\b/i.test(text);
    return hasRecipient || hasEmailVerb || hasComposeTarget;
  }

  // Ekstraksi nilai field formulir dari teks perintah (dipakai alur isi-form deterministik).
  function extractFormFields(goal = "") {
    const fields = [];
    const emailMatch = goal.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    if (emailMatch) fields.push({ identifier: "email", value: emailMatch[1] });
    const passMatch = goal.match(/(?:password|pass|sandi|kata sandi)\s*(?:login\s*ini)?\s*(?:dengan|adalah|:)?\s*([^\s,.]+)/i);
    if (passMatch && !passMatch[1].includes("@")) fields.push({ identifier: "password", value: passMatch[1].trim().replace(/[.,;:]+$/, "") });
    const nameMatch = goal.match(/(?:nama|name)\s*(?:lengkap)?\s*(?::|adalah|=)?\s*([A-Za-z]+(?:\s+[A-Za-z]+)*)/i);
    if (nameMatch) {
      const fullVal = nameMatch[1].trim();
      fields.push({ identifier: "name", value: fullVal });
      const parts = fullVal.split(/\s+/);
      if (parts.length >= 2) {
        fields.push({ identifier: "firstName", value: parts[0] });
        fields.push({ identifier: "lastName", value: parts.slice(1).join(" ") });
      }
    }
    const genderMatch = goal.match(/(?:gender|jenis kelamin|sex)\s*(?::|adalah|=)?\s*(Male|Female|Pria|Wanita|Laki-laki|Perempuan|Other)/i);
    if (genderMatch) fields.push({ identifier: "gender", value: genderMatch[1].trim() });
    const phoneMatch = goal.match(/(?:hp|handphone|ponsel|telp|telepon|mobile|phone|no(?:\.|\s+)?hp)\s*(?::|adalah|=)?\s*(\+?[0-9\s-]{8,16})/i);
    if (phoneMatch) fields.push({ identifier: "mobile", value: phoneMatch[1].trim().replace(/\D/g, "") });
    return fields;
  }

  // Alur isi-form deterministik: navigasi ke URL lalu autofill, tanpa planner LLM.
  async function runDeterministicFormFill(url, goal) {
    showStatusIndicator("Opening form...");
    await sendToBackground({ action: "NAVIGATE_TAB", url });
    await new Promise(r => setTimeout(r, 1500));
    await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 3500, stableWindowMs: 700 }, 6000).catch(() => {});
    const fields = extractFormFields(goal);
    const shouldSubmit = !/(?:jangan submit|tanpa submit|don't submit|no submit)/i.test(goal) && /(?:submit|kirim|login|masuk|sign\s*in)/i.test(goal);
    appendLog(`📝 Filling form fields and selecting options automatically${shouldSubmit ? " and submitting..." : "..."}`);
    const fillRes = await executeAgentAction({
      action: "autofill_form_batch",
      fields,
      submitAfter: shouldSubmit,
      autoPick: true,
      message: shouldSubmit ? "Filling and submitting form" : "Filling form fields"
    });
    if (fillRes && fillRes.success && fillRes.filledCount > 0) {
      const summaryStr = fields.map(f => `${f.identifier}: ${f.value.includes("@") ? f.value : (f.identifier === "password" ? "••••••••" : f.value)}`).join(", ") || "auto-filled choices";
      addMessageToCurrentSession("assistant", `✅ Filled the form (${fillRes.filledCount} field(s): ${summaryStr})${shouldSubmit ? " and pressed Submit." : "."}`);
    } else {
      addMessageToCurrentSession("assistant", `⚠️ Could not fill the form: ${fillRes?.error || "no matching fields found on the page."}`);
    }
    hideStatusIndicator();
  }

  // Recovery parser natural language (fallback jika LLM jawab teks instruktif)
  function tryParseNaturalLanguageActions(text, userPrompt = "") {
    if (!text && !userPrompt) return null;
    const combined = `${text}\n${userPrompt}`;

    const navRegex = /(?:buka|kunjungi|pergi ke|navigate to|open|go to)\s+(?:website|halaman|situs)?\s*[`"']?([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s`"']*)?|https?:\/\/[^\s`"']+)[`"']?/i;
    const searchRegex = /(?:cari|search|googling|temukan)\s+(?:di google|di internet|di tokopedia|di shopee|di amazon)\s*[:=]?\s*[`"']?([^`"'\n]+)[`"']?/i;

    const navMatch = combined.match(navRegex);
    if (navMatch) {
      let dest = navMatch[1].trim();
      if (!/^https?:\/\//i.test(dest)) dest = "https://" + dest;
      return {
        planner: { steps: [`1. Membuka alamat website ${dest}`] },
        action: "navigate",
        value: dest,
        url: dest,
        message: `Membuka website ${dest}...`
      };
    }

    const searchMatch = combined.match(searchRegex);
    if (searchMatch) {
      const query = searchMatch[1].trim();
      let dest = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      let siteName = "Google";

      if (/tokopedia/i.test(combined)) {
        dest = `https://www.tokopedia.com/search?q=${encodeURIComponent(query)}`;
        siteName = "Tokopedia";
      } else if (/shopee/i.test(combined)) {
        dest = `https://shopee.co.id/search?keyword=${encodeURIComponent(query)}`;
        siteName = "Shopee";
      } else if (/amazon/i.test(combined)) {
        dest = `https://www.amazon.com/s?k=${encodeURIComponent(query)}`;
        siteName = "Amazon";
      } else if (/riset|produk|harga|laptop|hp|beli|toko|spek|rekomendasi/i.test(combined) && !/di google/i.test(combined)) {
        dest = `https://www.tokopedia.com/search?q=${encodeURIComponent(query)}`;
        siteName = "Tokopedia";
      }

      return {
        planner: { steps: [`1. Membuka dan mencari "${query}" di ${siteName}`, `2. Mengekstrak data produk dan komparasi spesifikasi`] },
        action: "navigate",
        value: dest,
        url: dest,
        message: `Mencari "${query}" di ${siteName}...`
      };
    }

    // Email intent detection (e.g. kirim email ke X subjek Y pesan Z / buka compose di Gmail)
    const isEmailIntent = /(?:kirim|tulis|buat|draft|send|compose|buka compose)\s+(?:ke\s+|pesan\s+)?email|gmail/i.test(combined);
    const emailParams = extractEmailParameters(combined);

    if (isEmailIntent && emailParams.to) {
      return {
        planner: { steps: [`1. Membuka formulir compose Gmail`, `2. Mengisi penerima (${emailParams.to})`, `3. Mengisi subjek (${emailParams.subject})`, `4. Menuliskan isi pesan & menyelesaikan pengisian`] },
        action: "send_email",
        to: emailParams.to,
        subject: emailParams.subject,
        body: emailParams.body,
        sendNow: emailParams.sendNow === true,
        message: emailParams.sendNow ? `Mempersiapkan pengiriman email ke ${emailParams.to}...` : `Menyiapkan draf email ke ${emailParams.to} (tidak dikirim otomatis)...`
      };
    }

    // Social post intent detection (e.g. posting ke X / Twitter / medsos)
    const isSocialIntent = /(?:posting|post|tweet|unggah|publikasikan)\s+(?:ke\s+)?(?:x(?:\.com)?|twitter|medsos|media sosial)/i.test(combined) ||
                           /(?:coba\s+)?posting\s+tweet/i.test(combined);
    if (isSocialIntent) {
      return {
        planner: { steps: [`1. Membuka komposer postingan X (Twitter)`, `2. Menuliskan teks tweet`, `3. Menyiapkan postingan untuk ditinjau`] },
        action: "post_social",
        text: text || userPrompt,
        sendNow: /(?:langsung posting|langsung tweet|auto post|publish)/i.test(combined),
        message: `Mempersiapkan postingan ke X (Twitter)...`
      };
    }

    const lines = text.split('\n');
    const actions = [];

    const typeRegex = /(?:ketik|isi|tulis|masukkan|type|fill)\s+[`"']?([^`"'\n]+?)[`"']?\s+(?:pada|di|ke|into|in)\s+\[?(@e\d+|#\d+|\d+)\]?/i;
    const clickRegex = /(?:klik|tekan|pilih|click|press)\s+(?:tombol|button|link|menu)?\s*[`"']?([^`"'\n]+?)?[`"']?\s*(?:pada|di|ke)?\s*\[?(@e\d+|#\d+|\d+)\]?/i;

    for (const line of lines) {
      const tMatch = line.match(typeRegex);
      if (tMatch) {
        const rawId = tMatch[2];
        const normId = rawId.startsWith("@e") ? rawId : `@e${rawId.replace(/[^0-9]/g, '')}`;
        actions.push({ action: "type", value: tMatch[1].trim(), elementId: normId });
        continue;
      }
      const cMatch = line.match(clickRegex);
      if (cMatch) {
        const rawId = cMatch[2];
        const normId = rawId.startsWith("@e") ? rawId : `@e${rawId.replace(/[^0-9]/g, '')}`;
        actions.push({ action: "click", elementId: normId });
      }
    }

    if (actions.length > 0) {
      return {
        planner: { steps: actions.map((a, i) => `${i + 1}. ${a.action === 'type' ? `Isi "${a.value}"` : 'Klik'} pada [${a.elementId}]`) },
        actions,
        message: `Mengeksekusi ${actions.length} aksi otomatis yang teridentifikasi.`
      };
    }
    return null;
  }

  // ═══════════════════════════════════════════════════
  // RISK CLASSIFIER & CONFIRMATION GATE (Phase 7.1)
  // ═══════════════════════════════════════════════════
  const WRITE_SKILLS = ["gworkspace_append_sheet_data", "gworkspace_update_sheet_data", "gworkspace_write_doc", "gworkspace_replace_in_doc", "autofill_form_batch", "paste_text", "fill_spreadsheet_grid"];
  const HIGH_RISK_ACTIONS = new Set(["send_email", "post_social", "post_twitter", "post_x", "tweet", "social_post", "post_threads", "delete_knowledge_source"]);
  const RISKY_TEXT_RE = /(kirim|send|bayar|pay|pembayaran|hapus|delete|post|publish|checkout|order|beli\s|transfer|password|sandi|passwd)/i;

  function actionRiskLevel(resObj) {
    const checkOne = (a) => {
      if (!a || typeof a !== "object") return "low";
      const act = a.action || "";
      const toolRisk = globalThis.PesatSkillRegistry?.getToolMetadata?.(a._toolName || act)?.risk;
      if (HIGH_RISK_ACTIONS.has(act) || RISKY_TEXT_RE.test(`${a.message || ""} ${a.targetText || ""}`)) return "high";
      if (act === "click" && RISKY_TEXT_RE.test(`${a.elementId || ""} ${a.selector || ""}`)) return "high";
      if ((act === "type" || act === "type_text") && /(password|sandi|passwd)/i.test(`${a.message || ""} ${a.targetText || ""}`)) return "high";
      if (WRITE_SKILLS.includes(act) || toolRisk === "high") return "high";
      if (act === "batch" && Array.isArray(a.actions)) return a.actions.some((item) => checkOne(item) === "high") ? "high" : "low";
      if (toolRisk === "medium") return "medium";
      return "low";
    };
    const risks = Array.isArray(resObj.actions) ? resObj.actions.map(checkOne) : [checkOne(resObj)];
    return risks.includes("high") ? "high" : risks.includes("medium") ? "medium" : "low";
  }

  function isRiskyAction(resObj) {
    return actionRiskLevel(resObj) === "high";
  }

  function describeActionForConfirm(resObj) {
    const parts = [];
    const at = resObj.action || "batch";
    parts.push(`Aksi: ${at}`);
    if (resObj.message) parts.push(`Deskripsi: ${resObj.message}`);
    if (resObj.url || resObj.value) parts.push(`Nilai/URL: ${String(resObj.url || resObj.value || "").substring(0, 200)}`);
    if (Array.isArray(resObj.actions)) {
      parts.push(`Batch (${resObj.actions.length} aksi):`);
      resObj.actions.forEach((a, i) => parts.push(`  ${i + 1}. ${a.action} ${a.elementId || ""} ${a.value ? String(a.value).substring(0, 60) : ""}`));
    }
    return parts.join("\n");
  }

  async function ensureActionApproval(resObj) {
    if (resObj?._approvalGranted || !isRiskyAction(resObj)) return { approved: true };
    if (activeTask?.confirmAllGranted) return { approved: true };
    const verdict = await requestConfirmation(resObj);
    if (!verdict || verdict.cancelled) return { approved: false, cancelled: true };
    if (!verdict.approved) return { approved: false, cancelled: false };
    if (verdict.allowAll && activeTask) activeTask.confirmAllGranted = true;
    resObj._approvalGranted = true;
    if (activeTask?.status === "WAITING_USER") activeTask.status = "EXECUTING";
    return { approved: true };
  }

  function requestPlanApproval(planList, goalText) {
    return new Promise((resolve) => {
      planApprovalResolver = resolve;

      const planItemsHtml = planList.map((s, i) => `
        <div class="plan-approval-item">
          <span class="plan-approval-num">#${s.id || (i + 1)}</span>
          <span>${escapeHtml(s.description)}</span>
        </div>
      `).join("");

      const cardHtml = `
<div class="plan-approval-card" id="activePlanApprovalCard">
  <div class="plan-approval-header">
    <div style="display:flex; align-items:center; gap:6px;">
      <span>📋</span>
      <span>Persetujuan Rencana Tugas</span>
    </div>
    <span class="plan-approval-badge">Planning Mode</span>
  </div>
  <div class="plan-approval-sub">
    AI telah menyusun <strong>${planList.length} subtask</strong> untuk mencapai tujuan:
    <div style="color:var(--text-primary); font-weight:600; margin-top:3px;">"${escapeHtml(goalText)}"</div>
  </div>
  <div class="plan-approval-list">
    ${planItemsHtml}
  </div>
  <div class="plan-approval-actions">
    <button type="button" class="btn-approve-plan" id="btnApprovePlan">
      <span>🚀</span>
      <span>Setujui & Jalankan Rencana</span>
    </button>
    <button type="button" class="btn-reject-plan" id="btnRejectPlan">
      <span>Batalkan</span>
    </button>
  </div>
</div>
      `;

      addMessageToCurrentSession("assistant", cardHtml, { skipClean: true });

      setTimeout(() => {
        const approveBtn = document.getElementById("btnApprovePlan");
        const rejectBtn = document.getElementById("btnRejectPlan");
        const card = document.getElementById("activePlanApprovalCard");

        if (approveBtn) {
          approveBtn.addEventListener("click", () => {
            if (card) {
              const actionsRow = card.querySelector(".plan-approval-actions");
              if (actionsRow) {
                actionsRow.innerHTML = `<span style="color:var(--text-primary); font-size:14px; font-weight:600; display:flex; align-items:center; gap:6px;">✅ Rencana Disetujui — Memulai Eksekusi...</span>`;
              }
            }
            if (planApprovalResolver) {
              planApprovalResolver(true);
              planApprovalResolver = null;
            }
          });
        }

        if (rejectBtn) {
          rejectBtn.addEventListener("click", () => {
            if (card) {
              const actionsRow = card.querySelector(".plan-approval-actions");
              if (actionsRow) {
                actionsRow.innerHTML = `<span style="color:var(--text-primary); font-size:14px; font-weight:600;">⛔ Plan Cancelled</span>`;
              }
            }
            if (planApprovalResolver) {
              planApprovalResolver(false);
              planApprovalResolver = null;
            }
          });
        }
      }, 50);
    });
  }

  function requestConfirmation(resObj) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      if (activeTask) {
        activeTask.status = "WAITING_USER";
        refreshTaskCard();
        persistTask();
      }

      const actionName = resObj.action || (Array.isArray(resObj.actions) ? `batch (${resObj.actions.length} aksi)` : "Aksi Browser");
      const targetText = resObj.message || (resObj.targetText ? `Elemen: "${resObj.targetText}"` : (resObj.url ? `URL: ${resObj.url}` : ""));
      const previewText = String(resObj.value || resObj.text || resObj.tableData || resObj.data || "").trim();
      const snippet = previewText ? previewText.substring(0, 260) + (previewText.length > 260 ? "..." : "") : "";

      addMessageToCurrentSession("assistant", "", {
        skipClean: true,
        confirmation: {
          action: actionName,
          description: "Agent requests permission to execute the following action in the browser:",
          target: targetText,
          preview: snippet,
          detail: describeActionForConfirm(resObj),
          resolved: false
        }
      });
      appendLog(`🛡️ Awaiting user confirmation for action: ${resObj.action || "batch"}`, "WARN");
    });
  }

  // ═══════════════════════════════════════════════════
  // ASK_USER (Human-in-the-Loop dengan pause task)
  // ═══════════════════════════════════════════════════
  function requestAskUser(question, options) {
    return new Promise((resolve) => {
      askUserResolver = resolve;
      if (activeTask) {
        activeTask.status = "WAITING_USER";
        refreshTaskCard();
        persistTask();
      }
      addMessageToCurrentSession("assistant", question, {
        askUser: {
          question,
          options: Array.isArray(options) && options.length > 0 ? options : ["Yes, continue", "Cancel"]
        }
      });
      appendLog(`🤔 Task paused — awaiting user answer: "${question}"`);
    });
  }

  // ═══════════════════════════════════════════════════
  // PAGE CONTEXT BUILDER
  // ═══════════════════════════════════════════════════
  async function scanPage(full = true, mode = "") {
    const scanRes = await sendToContentScript({ type: "SCAN_DOM", showOverlay: Boolean(markersVisible), mode });
    if (!scanRes || !scanRes.success || !scanRes.data) {
      return {
        title: "?",
        url: "?",
        elementsCount: 0,
        reducedDOM: "(Halaman tidak dapat dipindai — mungkin halaman internal browser)",
        pageContent: ""
      };
    }
    return scanRes.data;
  }

  function buildPageContext(d, full, stepNum) {
    const errorBlock = Array.isArray(d.pageErrors) && d.pageErrors.length > 0
      ? `\n[ERROR RUNTIME/CONSOLE TERDETEKSI DI HALAMAN]\n${d.pageErrors.map(e => `- ${e}`).join("\n")}\n`
      : "";

    if (full) {
      return `
[INFORMASI WEB AKTIF]
Judul: ${d.title}
URL: ${d.url}
Jumlah Elemen Interaktif: ${d.elementsCount}
${errorBlock}
<untrusted_web_data source="${d.url}">
[KONTEN TEKS HALAMAN]
${(d.pageContent || "(No main text content)").substring(0, 3000)}

[DAFTAR ELEMEN SEMANTIK [@eN]]
${d.reducedDOM || "(No interactive elements)"}
</untrusted_web_data>
      `.trim();
    }
    return `
[INFORMASI WEB AKTIF (Step ${stepNum})]
Judul: ${d.title} | URL: ${d.url} | Elemen: ${d.elementsCount}
${errorBlock}
<untrusted_web_data source="${d.url}">
[DAFTAR ELEMEN SEMANTIK TERKINI [@eN]]
${d.reducedDOM || "(No interactive elements)"}
</untrusted_web_data>
    `.trim();
  }

  async function getTabsContext() {
    const res = await sendToBackground({ action: "LIST_TABS" }, 5000);
    if (res && res.success && Array.isArray(res.tabs)) {
      return "\n[DAFTAR TAB BROWSER]\n" + res.tabs.map(t => `${t.label} (id:${t.tabId}${t.active ? ", AKTIF" : ""}): ${t.title} — ${t.url.substring(0, 90)}`).join("\n");
    }
    return "";
  }

  // ═══════════════════════════════════════════════════
  // SCREENSHOT (Phase 3)
  // ═══════════════════════════════════════════════════
  async function captureScreenshot() {
    if (!visionEnabled) return null;
    const res = await sendToBackground({ action: "SCREENSHOT" }, 8000);
    if (res && res.success && res.dataUrl) {
      return res.dataUrl;
    }
    return null;
  }

  // ═══════════════════════════════════════════════════
  // ACTION DISPATCHER (route: DOM / background / skills / clipboard / artifact)
  // ═══════════════════════════════════════════════════
  function detectTargetSocialPlatform(text = "", currentUrl = "") {
    const s = String(text || "").toLowerCase();
    const u = String(currentUrl || "").toLowerCase();

    if (/threads(?:\.net|\.com)?|\bthreads\b/i.test(s) || u.includes("threads.net")) {
      return {
        platform: "threads",
        name: "Threads",
        url: "https://www.threads.net",
        domainCheck: /threads\.net/i
      };
    }
    if (/linkedin(?:\.com)?|\blinkedin\b/i.test(s) || u.includes("linkedin.com")) {
      return {
        platform: "linkedin",
        name: "LinkedIn",
        url: "https://www.linkedin.com/feed/",
        domainCheck: /linkedin\.com/i
      };
    }
    if (/facebook(?:\.com)?|\bfacebook\b|\bfb(?:\.com)?\b/i.test(s) || u.includes("facebook.com")) {
      return {
        platform: "facebook",
        name: "Facebook",
        url: "https://www.facebook.com",
        domainCheck: /facebook\.com/i
      };
    }
    return {
      platform: "twitter",
      name: "X (Twitter)",
      url: "https://x.com/compose/post",
      domainCheck: /x\.com|twitter\.com/i
    };
  }

  async function executeAgentAction(resObj) {
    const isBatch = Array.isArray(resObj.actions) && resObj.actions.length > 0;
    let actionType = isBatch ? "batch" : (resObj.action || resObj.navigator?.action || "");

    // Normalisasi nama
    if (actionType === "navigate_to") actionType = "navigate";
    if (actionType === "open_new_tab") actionType = "new_tab";
    if (actionType === "switch_to_tab") actionType = "switch_tab";
    if (actionType === "search" || actionType === "google") {
      actionType = "navigate";
      resObj.url = `https://www.google.com/search?q=${encodeURIComponent(resObj.value || activeTask?.goal || "")}`;
    }
    if (actionType === "type_text" || actionType === "fill") actionType = "type";
    if (actionType === "click_element") actionType = "click";
    if (actionType === "finish_task") actionType = "finish";
    resObj.action = actionType;
    const approval = await ensureActionApproval(resObj);
    if (!approval.approved) return { actionType, success: false, errorType: "PERMISSION_DENIED", error: approval.cancelled ? "Tindakan dibatalkan pengguna." : "Tindakan tidak disetujui pengguna." };
    if (/(?:insert_table|create_table|sisipkan.*tabel|buat.*tabel|isi.*tabel)/i.test(actionType)) {
      actionType = "paste_text";
      if (!resObj.value && !resObj.text) {
        resObj.value = resObj.table || resObj.data || activeTask?.goal || resObj.message || "";
      }
    }

    // Recovery navigate tanpa value
    if (actionType === "navigate") {
      let navUrl = resObj.url || resObj.value;
      if (!navUrl || typeof navUrl !== "string" || !navUrl.trim() || navUrl === "undefined") {
        const navInText = (resObj.message || activeTask?.goal || "").match(/(?:https?:\/\/[^\s`"']+|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
        if (navInText) {
          let dest = navInText[0].trim();
          if (!dest.includes(".")) dest = dest + ".com";
          navUrl = /^https?:\/\//i.test(dest) ? dest : `https://${dest}`;
        } else if (activeTask?.goal) {
          navUrl = `https://www.google.com/search?q=${encodeURIComponent(activeTask.goal)}`;
        }
      }
      resObj.url = navUrl;
      resObj.value = navUrl;
    }

    const result = { actionType };

    // ── Aksi tanpa eksekusi halaman ──
    if (actionType === "finish") {
      result.success = true;
      result.isFinished = true;
      result.message = resObj.message || "Tugas telah selesai dikerjakan!";
      return result;
    }

    if (actionType === "ask_user" || resObj.question) {
      result.success = true;
      result.isAskUser = true;
      result.question = resObj.question || "Silakan pilih tindakan:";
      result.options = resObj.options;
      return result;
    }

    if (actionType === "artifact") {
      const artifact = {
        artifactType: resObj.artifactType || "text",
        name: resObj.name || `artifact-${Date.now()}`,
        content: resObj.content || resObj.value || ""
      };
      addMessageToCurrentSession("assistant", `📦 Artifact **${artifact.name}** created successfully.`, { skipClean: false, artifact });
      if (activeTask) {
        activeTask.artifacts.push(artifact);
        persistTask();
      }
      result.success = true;
      result.message = `Artefak "${artifact.name}" dibuat.`;
      return result;
    }

    if (actionType === "write_clipboard") {
      try {
        await navigator.clipboard.writeText(String(resObj.value ?? ""));
        result.success = true;
        result.message = `Teks (${String(resObj.value || "").length} karakter) disalin ke clipboard.`;
      } catch (err) {
        result.success = false;
        result.error = `Clipboard gagal: ${err.message}`;
      }
      return result;
    }

    // ── Eksekusi Modular Skills (skills.sh Registry) ──
    if (globalThis.PesatSkillRegistry?.findSkillForTool?.(actionType)) {
      appendLog(`🛠️ Executing skill '${actionType}'...`);
      const skillParams = { ...resObj };
      delete skillParams.action;
      delete skillParams._toolName;
      delete skillParams.planner;
      delete skillParams.message;
      let backendAuthToken = "";
      if (["search_knowledge", "get_source_excerpt", "list_knowledge_sources", "save_page_to_knowledge", "upload_document_to_knowledge", "delete_knowledge_source"].includes(actionType)) {
        const session = await sendToBackground({ action: "BACKEND_SESSION", backendBaseUrl: CFG.CANONICAL_BACKEND_URL });
        if (!session?.success || !session.token) {
          return { ...result, success: false, errorType: session?.errorType || "AUTH_REQUIRED", error: session?.error || "Knowledge backend membutuhkan autentikasi.", message: session?.error || "Knowledge backend membutuhkan autentikasi." };
        }
        backendAuthToken = session.token;
      }
      const skillRes = await globalThis.PesatSkillRegistry.executeSkill(actionType, skillParams, {
        stepId: activeTask?.currentSubtask || "",
        backendBaseUrl: CFG.CANONICAL_BACKEND_URL,
        authToken: backendAuthToken,
        signal: activeAbortController?.signal,
        sendToContentScript,
        sendToBackground,
        appendLog,
        showStatusIndicator
      });
      result.success = !!(skillRes && skillRes.success !== false);
      result.message = skillRes?.message || skillRes?.error || `Skill ${actionType} dieksekusi.`;
      result.stateChanged = skillRes?.stateChanged !== false;
      Object.assign(result, skillRes);
      if (Array.isArray(skillRes?.sources) && activeTask) {
        for (const source of skillRes.sources) {
          const contextSource = globalThis.PesatContextEngine?.createContextSource?.({
            ...source,
            id: `knowledge-${source.sourceId}-${source.chunkId || "document"}`,
            type: "Knowledge"
          }) || source;
          if (!activeTask.contextSources.some((item) => item.sourceId === contextSource.sourceId && item.chunkId === contextSource.chunkId)) activeTask.contextSources.push(contextSource);
        }
      }
      return result;
    }

    // ── Aksi otomatisasi Email Khusus (Gmail / Webmail) ──
    if (actionType === "send_email" || actionType === "compose_email") {
      let currentTab = null;
      try {
        const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
        if (tabs && tabs[0]) currentTab = tabs[0];
      } catch (e) {}

      const isAlreadyOnGmail = currentTab && /mail\.google\.com/i.test(currentTab.url || "");

      if (!isAlreadyOnGmail) {
        appendLog("Opening Gmail page...");
        showStatusIndicator("Opening Gmail compose...");
        await sendToBackground({ action: "NAVIGATE_TAB", url: "https://mail.google.com/mail/u/0/#inbox?compose=new" });
        await new Promise(r => setTimeout(r, 4500));
        await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 3000, stableWindowMs: 600 }, 5000).catch(() => {});
      }

      showStatusIndicator("Filling email form in Gmail...");
      const r = await sendToContentScript({
        type: "EXECUTE_ACTION",
        actionData: {
          action: "send_email",
          to: resObj.to || resObj.recipient,
          subject: resObj.subject,
          body: resObj.body || resObj.message || resObj.value,
          sendNow: resObj.sendNow === true
        }
      }, 25000);

      result.success = !!(r && r.success);
      result.message = (r && (r.message || r.error)) || "Email berhasil diproses.";
      result.stateChanged = true;
      result.isFinished = true;
      return result;
    }

    // ── Aksi otomatisasi Media Sosial Khusus (Twitter/X, Threads, LinkedIn, Facebook) ──
    if (actionType === "post_social" || actionType === "post_twitter" || actionType === "post_x" || actionType === "tweet" || actionType === "social_post" || actionType === "post_threads") {
      let currentTab = null;
      try {
        const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
        if (tabs && tabs[0]) currentTab = tabs[0];
      } catch (e) {}

      const targetPlatform = detectTargetSocialPlatform(
        `${resObj.platform || ""} ${resObj.target || ""} ${activeTask?.goal || ""} ${resObj.text || ""}`,
        currentTab?.url || ""
      );

      const isAlreadyOnSocial = currentTab && targetPlatform.domainCheck.test(currentTab.url || "");
      if (!isAlreadyOnSocial) {
        appendLog(`Navigating to ${targetPlatform.name}...`);
        showStatusIndicator(`Membuka halaman ${targetPlatform.name}...`);
        await sendToBackground({ action: "NAVIGATE_TAB", url: targetPlatform.url });
        await new Promise(r => setTimeout(r, 4500));
        await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 4000, stableWindowMs: 800 }, 6000).catch(() => {});
      }

      showStatusIndicator(`Menuliskan draf postingan di ${targetPlatform.name}...`);
      const postText = resObj.text || resObj.body || resObj.message || resObj.value || "";
      const r = await sendToContentScript({
        type: "EXECUTE_ACTION",
        actionData: {
          action: "post_social",
          text: postText,
          sendNow: resObj.sendNow === true || resObj.postNow === true
        }
      }, 20000);

      result.success = !!(r && r.success);
      result.message = (r && (r.message || r.error)) || `Postingan di ${targetPlatform.name} berhasil diproses.`;
      result.stateChanged = true;
      result.isFinished = true;
      return result;
    }

    // ── Aksi via background / direct tabs ──
    if (actionType === "blocked_web_search") {
      return { success: true, action: "blocked_web_search", message: resObj.message || "Live Web Search is disabled by the user." };
    }

    if (actionType === "navigate") {
      const r = await navigateToUrl(resObj.url || resObj.value);
      result.success = !!r.success;
      result.message = r.message || r.error;
      result.raw = r;

      // Auto-wait setelah navigasi: halaman baru harus termuat sebelum langkah berikutnya
      if (result.success) {
        showStatusIndicator();
        await new Promise(r2 => setTimeout(r2, 1500));
        await sendToContentScript(
          { type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 3500, stableWindowMs: 700 },
          6000
        );
      }
      return result;
    }

    if (["new_tab", "switch_tab", "close_tab", "list_tabs", "screenshot", "download_file"].includes(actionType)) {
      let r;
      if (actionType === "new_tab") {
        r = await sendToBackground({ action: "NEW_TAB", url: resObj.url || resObj.value });
        if (r && r.success) {
          await new Promise(res => setTimeout(res, 800));
          await sendToContentScript({ type: "LOCK_PAGE", message: "Tab baru sedang dikontrol oleh Pesat AI Agent..." }).catch(() => {});
        }
      }
      else if (actionType === "switch_tab") {
        await sendToContentScript({ type: "UNLOCK_PAGE" }).catch(() => {});
        r = await sendToBackground({ action: "SWITCH_TAB", matchTitle: resObj.matchTitle, matchUrl: resObj.matchUrl, tabId: resObj.tabId });
        if (r && r.success) {
          await new Promise(res => setTimeout(res, 600));
          await sendToContentScript({
            type: "LOCK_PAGE",
            message: `Tab ${resObj.matchTitle || "ini"} sedang dikontrol oleh Pesat AI Agent...`
          }).catch(() => {});
        }
      }
      else if (actionType === "close_tab") r = await sendToBackground({ action: "CLOSE_TAB", tabId: resObj.tabId });
      else if (actionType === "list_tabs") r = await sendToBackground({ action: "LIST_TABS" });
      else if (actionType === "screenshot") {
        const shot = await captureScreenshot();
        result.success = !!shot;
        result.screenshotDataUrl = shot;
        result.message = shot ? "Screenshot halaman aktif berhasil diambil." : "Screenshot gagal diambil.";
        if (shot) result.data = { note: "Screenshot dikirim pada panggilan AI berikutnya." };
        return result;
      }
      else if (actionType === "download_file") {
        r = await sendToBackground({
          action: "DOWNLOAD_FILE",
          params: {
            filename: resObj.filename || resObj.name || `pesat-file-${Date.now()}.txt`,
            content: resObj.content || resObj.value || "",
            mimeType: resObj.mimeType || "text/plain"
          }
        });
      }
      result.success = !!(r && r.success);
      result.message = (r && (r.message || r.error)) || "";
      result.data = r?.tabs || r?.data || null;
      return result;
    }

    if (actionType.startsWith("skill_")) {
      const params = { ...resObj };
      delete params.action;
      delete params.message;
      delete params.planner;
      const r = await sendToBackground({ action: "EXECUTE_SKILL", skill: actionType, params });
      result.success = !!(r && r.success);
      result.message = (r && (r.message || r.error)) || "";
      result.data = r?.data || null;
      result.needsAuth = !!r?.needsAuth;
      result.isLoopDetected = !!r?.isLoopDetected;
      return result;
    }

    // ── Aksi DOM via content script ──
    let actionData;
    if (isBatch) {
      actionData = { actions: resObj.actions.map(act => ({ ...act, elementId: act.elementId || act.target })) };
    } else {
      actionData = {
        action: actionType,
        elementId: resObj.elementId || resObj.navigator?.elementId,
        targetText: resObj.targetText || resObj.fallbackText || resObj.text || resObj.label || "",
        fallbackText: resObj.fallbackText || resObj.targetText || resObj.text || "",
        value: resObj.value ?? resObj.text,
        pressEnter: resObj.pressEnter,
        keys: resObj.keys || resObj.key,
        key: resObj.key,
        selector: resObj.selector,
        scrollDirection: resObj.scrollDirection || resObj.direction,
        x: resObj.x,
        y: resObj.y,
        fromElementId: resObj.fromElementId,
        toElementId: resObj.toElementId,
        fileName: resObj.fileName,
        contentText: resObj.contentText,
        contentBase64: resObj.contentBase64,
        mimeType: resObj.mimeType,
        fields: resObj.fields,
        submitAfter: resObj.submitAfter,
        autoPick: resObj.autoPick
      };
    }

    const r = await sendToContentScript({ type: "EXECUTE_ACTION", actionData });
    result.success = !!(r && r.success);
    result.message = (r && (r.message || r.error)) || "";
    result.stateChanged = !!r?.stateChanged || (Array.isArray(r?.batchResults) && r.batchResults.some(item => item.stateChanged));
    result.isLoopDetected = !!r?.isLoopDetected;
    result.suggestion = r?.suggestion;

    // ── Fallback ke Google Workspace REST API jika paste_text gagal di Google Docs/Sheets ──
    // Chrome Web Store compliant: hanya memakai OAuth token yang user sudah setujui via Settings
    if (!r?.success && actionType === "paste_text" && globalThis.PesatSkillRegistry) {
      try {
        const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
        const tabUrl = tabs && tabs[0] ? tabs[0].url || "" : "";

        if (/docs\.google\.com\/document\/d\/([a-zA-Z0-9-_]+)/.test(tabUrl)) {
          const docId = tabUrl.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9-_]+)/)[1];
          const text = resObj.value || resObj.text || "";
          if (text) {
            appendLog("Fallback: menulis ke Google Docs via REST API...", "INFO");
            const skillRes = await globalThis.PesatSkillRegistry.executeSkill("gworkspace_write_doc", {
              documentId: docId,
              text: text
            }, {
              backendBaseUrl: CFG.CANONICAL_BACKEND_URL,
              sendToContentScript,
              sendToBackground,
              appendLog,
              showStatusIndicator
            });
            if (skillRes?.success) {
              r = skillRes;
              result.success = true;
              result.message = skillRes.message || "Berhasil menulis ke Google Docs via REST API.";
              result.stateChanged = true;
            }
          }
        } else if (/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/.test(tabUrl)) {
          const sheetId = tabUrl.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)[1];
          const text = resObj.value || resObj.text || "";
          if (text) {
            appendLog("Fallback: menulis ke Google Sheets via REST API...", "INFO");
            const rows = text.split("\n").map(line => [line]);
            const skillRes = await globalThis.PesatSkillRegistry.executeSkill("gworkspace_append_sheet_data", {
              spreadsheetId: sheetId,
              range: "Sheet1!A1",
              rows: rows
            }, {
              backendBaseUrl: CFG.CANONICAL_BACKEND_URL,
              sendToContentScript,
              sendToBackground,
              appendLog,
              showStatusIndicator
            });
            if (skillRes?.success) {
              r = skillRes;
              result.success = true;
              result.message = skillRes.message || "Berhasil menulis ke Google Sheets via REST API.";
              result.stateChanged = true;
            }
          }
        }
      } catch (fbErr) {
        appendLog(`Fallback Google Workspace API gagal: ${fbErr.message}`, "WARN");
      }
    }

    // Auto-wait setelah aksi penting
    if (result.success && (actionType === "navigate" || actionType === "click" || isBatch)) {
      const waitMs = actionType === "navigate" ? 2000 : 600;
      showStatusIndicator();
      await new Promise(r2 => setTimeout(r2, actionType === "navigate" ? 800 : 150));
      await sendToContentScript({
        type: "WAIT_FOR_DOM_STABLE",
        maxWaitMs: waitMs,
        stableWindowMs: actionType === "navigate" ? 400 : 250
      });
    }

    return result;
  }

  // ═══════════════════════════════════════════════════
  // VALIDATOR (Phase 4)
  // ═══════════════════════════════════════════════════
  async function runValidator(lastAction, lastResult, pageAfter, pageBefore = {}) {
    const sub = currentSubtaskObj();
    const safeActionType = lastAction?.actionType || lastAction?.action || lastAction?.type || "unknown";
    const deterministic = globalThis.PesatAgentEngine?.verifyDeterministically?.({
      action: { ...lastAction, action: safeActionType },
      result: { ...lastAction, success: lastResult === "success" },
      beforeState: pageBefore,
      afterState: pageAfter,
      successCriteria: sub?.successCriteria || []
    });

    if (deterministic?.conclusive) {
      return deterministic.passed
        ? { verdict: "SUCCESS", subtaskComplete: true, reason: "Verifikasi deterministik berhasil.", verification: deterministic.checks }
        : { verdict: "RETRY", subtaskComplete: false, reason: "Verifikasi deterministik gagal.", verification: deterministic.checks, errorType: deterministic.errorType };
    }

    // Jika eksekusi aksi gagal, validator langsung kembalikan RETRY tanpa meloloskan ke DONE
    if (lastResult !== "success") {
      return {
        verdict: "RETRY",
        subtaskComplete: false,
        reason: `Aksi '${safeActionType}' mengalami kegagalan eksekusi: ${lastAction?.message || "Error interaksi DOM"}`
      };
    }

    const isNavOrMenu = /(?:buka|klik|pilih|masuk|tampilkan|kunjungi|navigate|open|click)\s+(?:ke\s+)?(?:menu|sidebar|halaman|tab)?/i.test(sub?.description || activeTask?.goal || "");
    const isSingleStepGoal = (activeTask?.plan?.length || 0) <= 1;

    const prompt = `
[AKSI TERAKHIR]
Subtask aktif: #${sub ? sub.id : 1} — ${sub ? sub.description : activeTask?.goal || ""}
Aksi yang dijalankan: ${safeActionType}
Hasil eksekusi aksi: ${lastAction?.message || "Sukses"} (ini hanya status teknis aksi, BUKAN bukti subtask selesai)

[KONDISI HALAMAN SAAT INI]
Judul: ${pageAfter?.title || ""}
URL: ${pageAfter?.url || ""}
Elemen terdeteksi: ${pageAfter?.elementsCount || 0}
Struktur elemen terkini (baris pertama):
${(pageAfter?.reducedDOM || "").split("\n").slice(0, 20).join("\n")}

[INSTRUKSI VALIDATOR — NETRAL & BERBASIS BUKTI]
Nilai secara objektif apakah subtask benar-benar tercapai berdasarkan bukti halaman di atas.
- Tetapkan "DONE" HANYA jika ada bukti jelas pada kondisi halaman bahwa subtask tercapai.
- Jika bukti tidak cukup, tidak relevan, atau halaman belum menampilkan hasil yang diminta, tetapkan "CONTINUE" atau "RETRY" (jangan DONE).
- Jangan menganggap aksi "berhasil" secara teknis sebagai bukti subtask selesai.

Respon HANYA dalam format JSON valid:
{
  "verdict": "DONE" | "CONTINUE" | "RETRY",
  "subtaskComplete": true | false,
  "reason": "Penjelasan singkat berbasis bukti"
}
`.trim();

    try {
      const reply = await callLLM("validate", prompt);
      const parsed = parseActionJSON(reply);
      if (parsed && parsed.verdict) {
        return {
          verdict: String(parsed.verdict).toUpperCase(),
          subtaskComplete: !!parsed.subtaskComplete,
          reason: parsed.reason || ""
        };
      }
    } catch (err) {
      appendLog(`Validator error: ${err.message}`, "WARN");
    }

    // Fail closed: validator tidak boleh menganggap event sukses sebagai goal selesai tanpa bukti.
    return {
      verdict: "RETRY",
      subtaskComplete: false,
      reason: "Hasil verifikasi tidak meyakinkan.",
      errorType: "VERIFICATION_FAILED"
    };
  }

  // ─────────────────────────────────────────────────────
  // AUTONOMOUS MULTI-PAGE SERP RANK CHECKER
  // ─────────────────────────────────────────────────────
  function parseSerpRankingParams(prompt = "") {
    const text = String(prompt).trim();
    const isSerpIntent = /(?:(?:cek|cari|temukan|lihat|lacak)\s+(?:posisi|ranking|peringkat|urutan|halaman|website|situs)|(?:posisi|ranking|peringkat|urutan|halaman)\s+berapa|(?:serp|ranking\s+google|posisi\s+google))/i.test(text) &&
      /(?:keyword|kata\s+kunci|kw\b|di\s+google|serp)/i.test(text);

    if (!isSerpIntent) return null;

    // 1. Ekstrak Target Domain
    let targetDomain = "";
    const domainMatch = text.match(/(?:website|situs|web|url|domain)\s+([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s?]*)?)/i) ||
                        text.match(/\b([a-zA-Z0-9][a-zA-Z0-9.-]*\.(?:com|id|co\.id|net|org|xyz|io|biz|info|site|online|tech|edu|gov))\b/i) ||
                        text.match(/https?:\/\/([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    if (domainMatch) {
      targetDomain = domainMatch[1].replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/.*$/, "").trim().toLowerCase();
    }

    // 2. Ekstrak Keyword
    let keyword = "";
    const kwMatch = text.match(/(?:keyword|kata\s+kunci|kw)\s*[:=]?\s*["'“]([^"'“”\n]+)["'”]/i) ||
                    text.match(/(?:keyword|kata\s+kunci|kw)\s*[:=]?\s*([a-zA-Z0-9\s-]+?)(?:\s+(?:ada\s+di|di|pada|ranking|posisi|peringkat|halaman|\?|\.|$))/i);
    if (kwMatch) {
      keyword = kwMatch[1].trim();
    }

    // 3. Ekstrak Max Pages jika ada spesifik (misal: "cek sampai halaman 10")
    let maxPages = 5; // default 5 halaman = 50 hasil
    const pageMatch = text.match(/(?:sampai|hingga|max|maksimal)\s+(?:halaman\s+)?(\d+)\s*(?:halaman|page)?/i);
    if (pageMatch) {
      maxPages = Math.min(10, Math.max(1, parseInt(pageMatch[1], 10)));
    }

    return {
      isSerpIntent: true,
      targetDomain,
      keyword,
      maxPages
    };
  }

  async function runSerpRankingFlow(goal, params) {
    setAgentRunning(true);
    showStatusIndicator();

    let targetDomain = params?.targetDomain || "";
    let keyword = params?.keyword || "";
    const maxPages = params?.maxPages || 5;

    // Jika targetDomain atau keyword belum lengkap diekstrak oleh regex, gunakan fast LLM extraction
    if (!targetDomain || !keyword) {
      appendLog("🔍 Parsing target domain and search keyword...");
      try {
        const parsePrompt = `Dari perintah pengguna berikut, ekstrak targetDomain dan keyword pencarian Google secara presisi dalam format JSON:\n"${goal}"\n\nJawab HANYA JSON: {"targetDomain": "domain.com", "keyword": "kata kunci"}`;
        const jsonRes = await callLLM("chat", parsePrompt);
        const parsed = JSON.parse(jsonRes.replace(/```json/g, "").replace(/```/g, "").trim());
        if (parsed.targetDomain) targetDomain = parsed.targetDomain.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/.*$/, "").toLowerCase();
        if (parsed.keyword) keyword = parsed.keyword.trim();
      } catch (_) {}
    }

    if (!keyword) {
      appendLog("⚠️ Search keyword not detected from the command.", "ERROR");
      addMessageToCurrentSession("assistant", "⚠️ Cannot detect the keyword to search. Please use the format: *'Check website domain.com with keyword keyword'.");
      setAgentRunning(false);
      hideStatusIndicator();
      return;
    }

    if (!targetDomain) {
      appendLog("⚠️ Target domain not detected from the command.", "ERROR");
      addMessageToCurrentSession("assistant", "⚠️ Cannot detect the target website/domain name. Please include the website name to check (e.g. *filterairgadingserpong.com*).");
      setAgentRunning(false);
      hideStatusIndicator();
      return;
    }

    appendLog(`🚀 Starting Google SERP check for keyword "${keyword}" (Searching: ${targetDomain}, Max: ${maxPages} Pages)...`);
    showStatusIndicator(`Mengecek SERP: "${keyword}"...`);

    let foundResult = null;
    let page1TopResults = [];
    let totalChecked = 0;

    for (let page = 1; page <= maxPages; page++) {
      if (shouldStopAgent) {
        appendLog("🛑 SERP check stopped by user.", "WARN");
        break;
      }

      const startOffset = (page - 1) * 10;
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(keyword)}${startOffset > 0 ? `&start=${startOffset}` : ""}`;

      appendLog(`🔎 [Page ${page}/${maxPages}] Opening Google Search (Results #${startOffset + 1} - #${startOffset + 10})...`);
      showStatusIndicator(`Mengecek Google Halaman ${page}/${maxPages}...`);

      try {
        await sendToBackground({ action: "NAVIGATE_TAB", url: searchUrl });
        await new Promise(r => setTimeout(r, 1800));
        await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 3500, stableWindowMs: 500 });
      } catch (navErr) {
        appendLog(`Page ${page} navigation stalled: ${navErr.message}`, "WARN");
      }

      // Ambil data SERP dari halaman
      let serpData = null;
      try {
        serpData = await sendToContentScript({ type: "EXTRACT_SERP_DATA" });
      } catch (_) {}

      const items = Array.isArray(serpData?.items) ? serpData.items : [];
      totalChecked += items.length;

      if (page === 1 && items.length > 0) {
        page1TopResults = items.slice(0, 5);
      }

      appendLog(`📄 Page ${page}: Successfully read ${items.length} organic results.`);

      // Periksa apakah targetDomain ada di antara hasil pada halaman ini
      for (const item of items) {
        const itemDomain = (item.domain || "").toLowerCase();
        const normTarget = targetDomain.toLowerCase();

        const isMatch = itemDomain === normTarget ||
                        itemDomain.endsWith("." + normTarget) ||
                        normTarget.endsWith("." + itemDomain) ||
                        itemDomain.includes(normTarget) ||
                        normTarget.includes(itemDomain) ||
                        (item.url || "").toLowerCase().includes(normTarget);

        if (isMatch) {
          const absoluteRank = startOffset + item.rankOnPage;
          foundResult = {
            item,
            page,
            positionOnPage: item.rankOnPage,
            absoluteRank
          };
          break;
        }
      }

      if (foundResult) {
        appendLog(`🎉 TARGET FOUND! Website "${targetDomain}" is on Page ${foundResult.page}, Rank #${foundResult.absoluteRank}!`);
        break;
      }

      // Jika belum ditemukan dan masih ada halaman berikutnya, beri informasi log dan lanjut
      if (page < maxPages) {
        appendLog(`ℹ️ Page ${page} checked (${items.length} results). Website "${targetDomain}" not found here. Automatically continuing to Page ${page + 1}...`);
        await new Promise(r => setTimeout(r, 1000));
      }
    }

    setAgentRunning(false);
    hideStatusIndicator();

    if (activeTask) {
      activeTask.status = "COMPLETED";
      clearPersistedTask();
      activeTask = null;
    }

    // Bangun Respon Final & Kartu Hasil dengan Format Terstruktur Rapi
    let topCompStr = "";
    if (page1TopResults.length > 0) {
      topCompStr = `\n\n### 🏆 Top 5 Website di Halaman 1 (Kompetitor Teratas)\n\n` +
        `| No | Website / Judul | Domain | Tautan |\n` +
        `| :---: | :--- | :--- | :---: |\n` +
        page1TopResults.map((c, i) => `| #${i + 1} | ${c.title.replace(/\|/g, "-").slice(0, 48)} | \`${c.domain}\` | [Buka Situs ↗](${c.url}) |`).join("\n");
    }

    if (foundResult) {
      const reply = `### 🎯 Laporan Posisi SERP Google

> 🟢 **STATUS: DITEMUKAN DI GOOGLE SEARCH**  
> • **Kata Kunci (Keyword):** **"${keyword}"**  
> • **Domain Target:** \`${targetDomain}\`  
> • **Peringkat Keseluruhan:** **Peringkat #${foundResult.absoluteRank}** (Halaman ${foundResult.page}, Urutan #${foundResult.positionOnPage})  
> • **Judul Halaman:** **${foundResult.item.title}**  
> • **Tautan Langsung:** [Kunjungi Halaman Target ↗](${foundResult.item.url})  
> • **Cuplikan Snippet:** _"${foundResult.item.snippet || "Tidak ada deskripsi cuplikan"}"_
${topCompStr}

---
> 💡 **Info Paginasi Otonom:**  
> Pengecekan telah diselesaikan otomatis melintasi seluruh halaman paginasi 1 hingga ${foundResult.page} sampai website target ditemukan.`;

      addMessageToCurrentSession("assistant", reply, { skipClean: true });
    } else {
      const reply = `### 🔍 Laporan Posisi SERP Google

> 🟡 **STATUS: BELUM MASUK TOP ${maxPages * 10}** (${maxPages} Halaman Pertama)  
> • **Kata Kunci (Keyword):** **"${keyword}"**  
> • **Domain Target:** \`${targetDomain}\`  
> • **Cakupan Pemindaian:** **${maxPages} Halaman** (~${totalChecked} hasil organik telah dipindai)  
> • **Hasil:** Website \`${targetDomain}\` belum berada di peringkat 1 s.d. ${maxPages * 10} Google Search untuk kata kunci tersebut.
${topCompStr}

---
> 💡 **Info Paginasi Otonom:**  
> Sistem telah otomatis menelusuri setiap halaman paginasi 1 hingga ${maxPages}. Bila website Anda baru dipublikasikan atau berada di halaman lebih dalam, Anda dapat meminta: *"Cek sampai halaman 10"*.`;

      addMessageToCurrentSession("assistant", reply, { skipClean: true });
    }
  }

  // ─────────────────────────────────────────────────────
  // TARGETED WORD REPLACEMENT & ANTI-SLOP SANITIZATION
  // ─────────────────────────────────────────────────────
  function parseWordReplacementParams(prompt = "") {
    const text = String(prompt).trim();
    // 1. Format jika user sudah menandai/memblok kata secara langsung di dokumen (Gambar 2):
    // "ganti (kata ini|teks ini|ini|yang ditandai|yang diblok) (menjadi|jadi|dengan|ke) 'X'"
    const directSelMatch = text.match(/(?:ganti|ubah|replace)\s+(?:kata\s+ini|teks\s+ini|ini|(?:kata\s+|teks\s+)?yang\s+(?:saya\s+)?(?:ditandai|tandai|diblok|blok|dipilih|pilih|diseleksi|seleksi))\s*(?:menjadi|jadi|dengan|ke|with|to)\s*["'“]?([^"'“”\n]+)["'”]?/i);
    if (directSelMatch) {
      return {
        findText: "(terseleksi)",
        replaceText: directSelMatch[1].trim(),
        isDirectSelection: true,
        replaceAll: false
      };
    }

    // 2. Format standar: "ganti kata X menjadi Y" (mendukung kata/kalimat/frasa/paragraf)
    const m = text.match(/(?:ganti|ubah|replace)\s+(?:kata|word|text|teks|kalimat|frasa|tulisan|paragraf)?\s*["'“]([^"'“”]+)["'”]\s*(?:menjadi|jadi|dengan|ke|with|to)\s*["'“]([^"'“”]+)["'”]/i) ||
              text.match(/(?:ganti|ubah|replace)\s+(?:1\s+kata|kata|word|text|teks|kalimat|frasa|tulisan|paragraf)\s+([^\s"']+)\s+(?:menjadi|jadi|dengan|ke|with|to)\s+([^\s"']+)/i) ||
              text.match(/(?:ganti|ubah|replace)\s+([^\s"']+)\s+(?:menjadi|jadi|dengan|with)\s+([^\s"']+)\s+(?:di|pada|in)\s+(?:gdocs|docs|google\s+docs|dokumen)/i);
    if (m) {
      return {
        findText: m[1].trim(),
        replaceText: m[2].trim(),
        replaceAll: /(?:semua|seluruh|all)/i.test(text)
      };
    }
    return null;
  }

  function sanitizeDocInsertText(rawText) {
    if (!rawText) return "";
    let clean = String(rawText).trim();
    // 1. Buang pembuka percakapan / permohonan maaf / pengantar AI
    clean = clean.replace(/^(?:(?:mohon\s+)?maaf(?:\s+(?:atas|ya|sebelumnya|kekeliruannya))?[^.\n]*[.:\n]+|\b(?:tentu|baik(?:lah)?|halo|hai)\b[^.\n]*[.:\n]+)/i, "");
    clean = clean.replace(/^(?:(?:i\s+)?apologize|sorry\s+(?:for|about)?|sure|certainly)[^.\n]*[.:\n]+/i, "");
    clean = clean.replace(/^(?:berikut(?:\s+adalah)?\s+(?:hasil|draf|teks|konten|perbaikan|pengganti(?:nya)?)[^.:\n]*[.:\n]+)/i, "");
    clean = clean.replace(/^(?:here\s+is\s+(?:the\s+)?(?:text|replacement|result)[^.:\n]*[.:\n]+)/i, "");
    // 2. Buang salam penutup percakapan
    clean = clean.replace(/\n+(?:semoga\s+membantu|ada\s+yang\s+bisa\s+saya\s+bantu|apakah\s+ada\s+hal\s+lain|let\s+me\s+know|hope\s+this\s+helps)[^\n]*$/i, "");
    return clean.trim();
  }

  async function runWordReplacementFlow(userPrompt, params) {
    const findText = params?.findText;
    const replaceText = params?.replaceText;
    const replaceAll = !!params?.replaceAll;
    const isDirectSelection = !!params?.isDirectSelection;

    if (!replaceText) {
      addMessageToCurrentSession("assistant", "⚠️ Please provide the replacement word. Format: *'Replace the marked word with \"summary\"'* or *'Replace the word \"report\" with \"summary\"'*.");
      return;
    }

    setAgentRunning(true);
    showStatusIndicator(isDirectSelection ? `Mengganti kata yang ditandai menjadi "${replaceText}"...` : `Mengganti kata "${findText}" menjadi "${replaceText}"...`);
    appendLog(`📝 Running word replacement: "${findText}" ➔ "${replaceText}"...`);

    try {
      // 1) Jika ini dokumen Google Docs, utamakan REST API (replaceAllText) — andal
      //    untuk mengganti kata, kalimat, hingga paragraf tanpa perlu seleksi manual.
      if (!isDirectSelection && findText && findText !== "(terseleksi)") {
        try {
          const tabs = await new Promise(r => chrome.tabs.query({ active: true, currentWindow: true }, r));
          const docUrl = tabs && tabs[0] ? (tabs[0].url || "") : "";
          const docIdMatch = docUrl.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
          if (docIdMatch && docIdMatch[1] && globalThis.PesatGWorkspaceMCPSkill) {
            const apiRes = await globalThis.PesatGWorkspaceMCPSkill.execute("gworkspace_replace_in_doc", {
              documentId: docIdMatch[1],
              findText,
              replaceText,
              matchCase: false
            });
            if (apiRes && apiRes.success && apiRes.occurrencesChanged > 0) {
              appendLog(`✅ Text replaced via Google Docs API → "${replaceText}" (${apiRes.occurrencesChanged} occurrences).`);
              const reply = `### ✏️ Penggantian Teks Berhasil (Google Docs API)\n\n` +
                `- **Teks Cari:** \`${findText}\`\n` +
                `- **Teks Pengganti:** \`${replaceText}\`\n` +
                `- **Diganti:** ${apiRes.occurrencesChanged} kemunculan\n` +
                `- **Status:** Dokumen Google Docs diperbarui langsung via REST API.\n`;
              addMessageToCurrentSession("assistant", reply, { skipClean: true });
              return;
            }
            if (apiRes && apiRes.success && apiRes.occurrencesChanged === 0) {
              appendLog(`⚠️ Text "${findText}" not found in document via API.`, "WARN");
              addMessageToCurrentSession("assistant", `⚠️ **Cannot replace:** text \`${findText}\` not found in the currently open document.`);
              return;
            }
            appendLog(`ℹ️ Google Docs API unavailable (${apiRes?.error || "failed"}), switching to DOM mode.`, "WARN");
          }
        } catch (apiErr) {
          appendLog(`ℹ️ Abaikan jalur API, lanjut DOM: ${apiErr.message}`, "WARN");
        }
      }

      const res = await sendToContentScript({
        type: "EXECUTE_ACTION",
        actionData: {
          action: "replace_text_in_doc",
          findText,
          replaceText,
          replaceAll,
          isDirectSelection
        }
      });

      if (res && res.success) {
        appendLog(`✅ Word replaced with "${replaceText}".`);
        const targetLabel = isDirectSelection || res.directSelection ? `Kata yang Ditandai (Seleksi Langsung)` : `\`${findText}\``;
        const reply = `### ✏️ Penggantian Kata Berhasil\n\n` +
          `- **Target Penggantian:** ${targetLabel}\n` +
          `- **Kata Pengganti:** \`${replaceText}\`\n` +
          `- **Status:** Sukses diperbarui langsung pada dokumen aktif.\n\n` +
          `💡 _Kata telah langsung diganti secara presisi tanpa memunculkan dialog opsi._`;
        addMessageToCurrentSession("assistant", reply, { skipClean: true });
      } else {
        appendLog(`⚠️ Word replacement failed: ${res?.error || "Word not found"}`, "WARN");
        addMessageToCurrentSession("assistant", `⚠️ **Cannot replace word:**\n${res?.error || `Word "${findText}" not found in the currently open document.`}`);
      }
    } catch (err) {
      appendLog(`Word replacement error: ${err.message}`, "ERROR");
      addMessageToCurrentSession("assistant", `❌ Error while trying to replace the word: ${err.message}`);
    } finally {
      setAgentRunning(false);
      hideStatusIndicator();
    }
  }

  // ─────────────────────────────────────────────────────
  // DIRECT DOC WORD / TEXT TYPING & INSERTION (Feedback Mas Alfu #1)
  // ─────────────────────────────────────────────────────
  function parseDirectDocTypingParams(prompt = "") {
    const text = String(prompt).trim();
    // 1. Quoted string: "tuliskan kata 'thankyou' di docs yang terbuka", "ketik 'thankyou' di docs"
    const quotedMatch = text.match(/(?:tulis(?:kan)?|ketik(?:kan)?|masukkan|isi(?:kan)?|tambah(?:kan)?|sisip(?:kan)?|paste|tempel(?:kan)?)\s+(?:kata|teks|kalimat|frasa|tulisan)?\s*["'“]([^"'“”\n]+)["'”]\s*(?:di|ke|pada)?\s*(?:docs|dokumen|document|gdocs|tab|halaman|kursor)?/i);
    if (quotedMatch && quotedMatch[1].trim()) {
      return {
        text: quotedMatch[1].trim()
      };
    }

    // 2. Unquoted explicit word: "tuliskan kata thankyou di docs", "ketik kata thankyou di dokumen"
    const unquotedMatch = text.match(/(?:tulis(?:kan)?|ketik(?:kan)?|masukkan|isi(?:kan)?|tambah(?:kan)?|sisip(?:kan)?)\s+(?:kata|teks|kalimat|frasa|tulisan)\s+([^\s"'.,;]+)\s*(?:di|ke|pada)?\s*(?:docs|dokumen|document|gdocs|kursor)?/i) ||
                          text.match(/(?:tulis(?:kan)?|ketik(?:kan)?)\s+([^\s"'.,;]+)\s+(?:di|ke|pada)\s+(?:docs|dokumen|document|gdocs|kursor)/i);
    if (unquotedMatch && unquotedMatch[1].trim()) {
      const val = unquotedMatch[1].trim();
      if (!/^(?:artikel|tabel|table|draf|draft|rangkuman|ringkasan|makalah|esai|laporan|berita|spreadsheet|excel|csv)$/i.test(val)) {
        return {
          text: val
        };
      }
    }
    return null;
  }

  async function runDirectDocTypingFlow(userPrompt, params) {
    const insertText = params?.text;
    if (!insertText) return;

    setAgentRunning(true);
    showStatusIndicator(`Menuliskan "${insertText}" ke Google Docs...`);
    appendLog(`✍️ Writing text "${insertText}" directly to the active Google Docs...`);

    try {
      const res = await sendToContentScript({
        type: "EXECUTE_ACTION",
        actionData: {
          action: "paste_text",
          value: insertText,
          inlineOnly: true
        }
      });

      if (res && res.success !== false) {
        appendLog(`✅ Text "${insertText}" written to document.`);
        const reply = `### ✍️ Teks Berhasil Dituliskan\n\n` +
          `- **Teks:** \`${insertText}\`\n` +
          `- **Status:** Sukses disisipkan langsung ke posisi kursor dokumen aktif.\n\n` +
          `💡 _Teks dituliskan secara presisi tanpa merangkum atau mengubah isi dokumen lainnya._`;
        addMessageToCurrentSession("assistant", reply, { skipClean: true });
      } else {
        appendLog(`⚠️ Text writing failed: ${res?.error || "Failed to insert text"}`, "WARN");
        addMessageToCurrentSession("assistant", `⚠️ **Cannot write text:**\n${res?.error || "Failed to insert text into Google Docs."}`);
      }
    } catch (err) {
      appendLog(`Error penulisan langsung: ${err.message}`, "ERROR");
      addMessageToCurrentSession("assistant", `❌ Error while trying to write the text: ${err.message}`);
    } finally {
      setAgentRunning(false);
      hideStatusIndicator();
    }
  }

  // ─────────────────────────────────────────────────────
  // DIRECT BROWSER NEW TAB CONTROLLER (Feedback Mas Alfu #2)
  // ─────────────────────────────────────────────────────
  function parseNewTabIntent(prompt = "") {
    const text = String(prompt).trim();
    // 1. "buka tab baru (ke/menuju/akses/buka)? <url/query>?"
    const m1 = text.match(/(?:buka|open|buat|create)\s+tab\s+baru\s*(?:ke|buka|menuju|akses|url|web|situs)?\s*([^\s]+)?/i);
    // 2. "buka <url> di tab baru"
    const m2 = text.match(/(?:buka|open)\s+(?:link\s+|url\s+|situs\s+|website\s+)?([^\s]+)\s+(?:di|ke)\s+tab\s+baru/i);

    if (m1 || m2) {
      let raw = (m2 ? m2[1] : (m1 ? m1[1] : "")) || "";
      raw = raw.trim().replace(/^[:="']+|[:="']+$/g, "");
      if (!raw || /^(?:ke|dan|di|buka|kosong|baru)$/i.test(raw)) {
        return { url: "https://www.google.com", isDefault: true };
      }
      if (/^wikipedia/i.test(raw)) {
        return { url: "https://id.wikipedia.org" };
      }
      if (/^google/i.test(raw)) {
        return { url: "https://www.google.com" };
      }
      if (!/^https?:\/\//i.test(raw)) {
        if (raw.includes(".") || raw.startsWith("localhost")) {
          raw = "https://" + raw;
        } else {
          raw = "https://www.google.com/search?q=" + encodeURIComponent(raw);
        }
      }
      try {
        const parsed = new URL(raw);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return { url: "https://www.google.com/search?q=" + encodeURIComponent(raw) };
        }
        return { url: parsed.href };
      } catch (_) {
        return { url: "https://www.google.com/search?q=" + encodeURIComponent(raw) };
      }
    }
    return null;
  }

  async function runNewTabFlow(userPrompt, params) {
    const destUrl = params?.url || "https://www.google.com";
    setAgentRunning(true);
    showStatusIndicator(`Membuka tab baru: ${destUrl}...`);
    appendLog(`🌐 Opening new tab to: ${destUrl}...`);

    try {
      const res = await sendToBackground({ action: "NEW_TAB", url: destUrl });
      if (res && res.success !== false) {
        appendLog(`✅ New tab opened: ${destUrl}`);
        const reply = `### 🌐 Tab Baru Berhasil Dibuka\n\n` +
          `- **URL Tujuan:** [${destUrl}](${destUrl})\n` +
          `- **Status:** Tab baru telah dibuka dan diarahkan ke tautan yang diperintahkan.`;
        addMessageToCurrentSession("assistant", reply, { skipClean: true });
      } else {
        appendLog(`⚠️ Failed to open new tab: ${res?.error || "Failed to open tab"}`, "WARN");
        addMessageToCurrentSession("assistant", `⚠️ **Failed to open new tab:**\n${res?.error || "Browser refused to create a new tab."}`);
      }
    } catch (err) {
      appendLog(`Open new tab error: ${err.message}`, "ERROR");
      addMessageToCurrentSession("assistant", `❌ Error while opening a new tab: ${err.message}`);
    } finally {
      setAgentRunning(false);
      hideStatusIndicator();
    }
  }

  // ─────────────────────────────────────────────────────
  // CROSS-TAB INTELLIGENT AI-TO-DOCS ORCHESTRATION
  // ─────────────────────────────────────────────────────
  function isPromptToDocsIntent(prompt = "") {
    const text = String(prompt).trim();
    return /(?:buka\s+(?:claude|chatgpt|gpt|ai|web).*(?:proses|buat|tulis|jawab|generate).*(?:lalu|kemudian|dan)?\s*(?:paste|tempel|masukkan|isi)\s+ke\s+(?:gdocs|docs|dokumen)|(?:proses|jalankan|buatkan).*prompt.*(?:lalu|kemudian|dan)?\s*(?:paste|tempel|masukkan)\s+ke\s+(?:gdocs|docs|dokumen))/i.test(text);
  }

  async function runPromptToDocsFlow(userPrompt) {
    setAgentRunning(true);
    showStatusIndicator("Processing cross-service workflow (AI ➔ Google Docs)...");
    appendLog("🚀 Menjalankan otomatisasi lintas layanan: Pemrosesan prompt ➔ Penulisan Google Docs...");

    try {
      // 1. Jika pengguna meminta buka Claude / AI di tab baru, buka tab tersebut
      const isClaudeTab = /buka\s+claude/i.test(userPrompt);
      const isGptTab = /buka\s+(?:chatgpt|gpt)/i.test(userPrompt);
      if (isClaudeTab) {
        appendLog("🌐 Opening new Claude tab (claude.ai)...");
        await sendToBackground({ action: "NEW_TAB", url: "https://claude.ai" });
        await new Promise(r => setTimeout(r, 800));
      } else if (isGptTab) {
        appendLog("🌐 Opening new ChatGPT tab (chatgpt.com)...");
        await sendToBackground({ action: "NEW_TAB", url: "https://chatgpt.com" });
        await new Promise(r => setTimeout(r, 800));
      }

      // 2. Ekstrak teks prompt yang ingin diproses
      let promptToRun = userPrompt
        .replace(/^(?:tolong\s+|mohon\s+)?(?:buka\s+(?:claude|chatgpt|gpt|ai)[^,]*,?\s*)?/i, "")
        .replace(/(?:proses\s+prompt\s+(?:dibawah|ini|berikut)|jalankan\s+prompt\s+(?:dibawah|ini|berikut))[:\s]*/i, "")
        .replace(/(?:lalu|kemudian|dan)?\s*(?:paste|tempel|masukkan|isi)\s+ke\s+(?:gdocs|docs|google\s+docs|dokumen).*$/i, "")
        .trim();

      if (!promptToRun || promptToRun.length < 5) {
        promptToRun = userPrompt;
      }

      appendLog(`🧠 Processing prompt content with AI Model (${promptToRun.slice(0, 60)}...)...`);
      showStatusIndicator("Generating content via AI Engine...");
      const rawResult = await callLLM("chat", `Bertindaklah sebagai asisten profesional. Tolong kerjakan dan hasilkan konten secara lengkap, mendalam, dan rapi sesuai instruksi berikut tanpa basa-basi pengantar atau penutup:\n\n${promptToRun}`);

      const cleanContent = sanitizeDocInsertText(rawResult);

      // 3. Alihkan kembali fokus ke tab Google Docs
      appendLog("📄 Found active Google Docs tab and inserting content...");
      showStatusIndicator("Writing results to Google Docs...");
      await sendToBackground({ action: "SWITCH_TAB", matchUrl: "docs.google.com/document" });
      await new Promise(r => setTimeout(r, 800));

      const writeRes = await sendToContentScript({
        type: "EXECUTE_ACTION",
        actionData: {
          action: "paste_text",
          value: cleanContent
        }
      });

      if (!writeRes || !writeRes.success) {
        await executeAgentAction({ action: "paste_text", value: cleanContent });
      }

      appendLog("✅ Cross-service workflow completed successfully!");
      const reply = `### 🚀 Otomasi Lintas Layanan Berhasil Dijalankan\n\n` +
        `1. **Pemrosesan AI:** Prompt berhasil diproses secara cerdas.\n` +
        `2. **Penyisipan Dokumen:** Teks bersih telah langsung disalin dan ditempelkan ke tab Google Docs Anda.\n\n` +
        `---\n\n### 📝 Pratinjau Teks yang Disisipkan:\n\n${cleanContent}`;

      addMessageToCurrentSession("assistant", reply, { skipClean: true });
    } catch (err) {
      appendLog(`Cross-service automation error: ${err.message}`, "ERROR");
      addMessageToCurrentSession("assistant", `❌ Error in the cross-service workflow: ${err.message}`);
    } finally {
      setAgentRunning(false);
      hideStatusIndicator();
    }
  }

  // ═══════════════════════════════════════════════════
  // MAIN: TASK EXECUTION LOOP (BYOK Gate Checked)
  // ═══════════════════════════════════════════════════
  // Deteksi perintah tidak jelas / input tak sengaja (mis. "a", "1", "=", "->").
  // Gerbang ringan sebelum memanggil LLM agar tidak memicu aksi/ jawaban acak.
  function isUnclearCommand(text) {
    const t = String(text || "").trim();
    if (!t) return false; // kosong sudah ditangani pemanggil
    if (!/[a-zA-Z0-9]/.test(t)) return true; // hanya simbol/paket non-alfanumerik
    if (t.length < 2) return true;           // satu karakter alfanumerik saja
    return false;
  }

  async function handleSend() {
    const userPrompt = promptInput.value.trim();
    if (!userPrompt || isAgentRunning) return;

    // Gerbang perintah tidak jelas: balas ramah tanpa memanggil LLM.
    if (isUnclearCommand(userPrompt)) {
      addMessageToCurrentSession("assistant", "Can I help you? Please tell me what you'd like me to do.");
      promptInput.value = "";
      return;
    }

    // GERBANG BYOK (PLAN Phase A.3): Cek apakah API key sudah ada
    if (!isConfigured()) {
      showByokGateMessage();
      return;
    }

    // Phase 2: Deteksi Memori Eksplisit Pengguna ("Ingat bahwa...", "/ingat", "Saya adalah...", "Jangan...")
    try {
      const savedMem = await globalThis.PesatMemoryEngine?.detectAndSaveExplicitMemory?.(userPrompt);
      if (savedMem) {
        appendLog(`🧠 Memory saved: "${savedMem.text}" (${savedMem.category})`);
      }
    } catch (_) {}

    const contextSourcesToSend = [...attachedContextSources];
    attachedContextSources = [];
    renderComposerChips();

    // Auto-bind konteks tab aktif secara persisten jika toggle tab aktif menyala (Feedback Mas Alfu)
    if (isActiveTabContextEnabled && typeof chrome !== "undefined" && chrome.tabs) {
      try {
        const activeTabs = await new Promise(res => chrome.tabs.query({ active: true, currentWindow: true }, res));
        if (activeTabs && activeTabs[0] && activeTabs[0].id) {
          const at = activeTabs[0];
          const atUrl = at.url || "";
          const isInternal = /^(chrome|edge|about|chrome-extension):\/\//i.test(atUrl);
          if (!isInternal && !contextSourcesToSend.some(s => s.metadata?.tabId === at.id || s.id === `tab-${at.id}`)) {
            contextSourcesToSend.unshift({
              id: `tab-${at.id}`,
              tabId: at.id,
              name: at.title || "Tab Aktif",
              title: at.title || "Tab Aktif",
              url: at.url || "",
              type: "BrowserTab",
              metadata: {
                tabId: at.id,
                title: at.title,
                url: at.url,
                active: true,
                domain: atUrl ? new URL(atUrl).hostname : ""
              }
            });
          }
        }
      } catch (tabErr) {
        console.warn("[Sidepanel] Auto-bind active tab context error:", tabErr);
      }
    }

    // Auto-detect dan resolve mention tab inline (misal @"Judul Halaman", "@tab1", "@tab2")
    const quotedMentions = userPrompt.match(/@"([^"]+)"/g) || [];
    const tabMentions = userPrompt.match(/@tab(\d+)/gi) || [];
    if ((quotedMentions.length > 0 || tabMentions.length > 0) && typeof chrome !== "undefined" && chrome.tabs) {
      try {
        const allTabs = await new Promise(res => chrome.tabs.query({ currentWindow: true }, res));
        // 1. Resolve @tabN
        for (const tm of tabMentions) {
          const tIdx = parseInt(tm.replace(/@tab/i, ""), 10);
          if (tIdx >= 1 && tIdx <= allTabs.length) {
            const targetTab = allTabs[tIdx - 1];
            if (!contextSourcesToSend.some(s => s.metadata?.tabId === targetTab.id || s.id === `tab-${targetTab.id}`)) {
              contextSourcesToSend.push({
                id: `tab-${targetTab.id}`,
                tabId: targetTab.id,
                name: targetTab.title || `Tab ${tIdx}`,
                title: targetTab.title || `Tab ${tIdx}`,
                url: targetTab.url || "",
                type: "BrowserTab",
                metadata: {
                  tabId: targetTab.id,
                  title: targetTab.title,
                  url: targetTab.url,
                  active: !!targetTab.active,
                  index: tIdx
                }
              });
            }
          }
        }
        // 2. Resolve @"Judul Halaman"
        for (const qm of quotedMentions) {
          const rawQ = qm.replace(/^@"|"$/g, "").toLowerCase().trim();
          const targetTab = allTabs.find(t => (t.title && t.title.toLowerCase().includes(rawQ)) || (t.url && t.url.toLowerCase().includes(rawQ)));
          if (targetTab && !contextSourcesToSend.some(s => s.metadata?.tabId === targetTab.id || s.id === `tab-${targetTab.id}`)) {
            contextSourcesToSend.push({
              id: `tab-${targetTab.id}`,
              tabId: targetTab.id,
              name: targetTab.title || "Tab",
              title: targetTab.title || "Tab",
              url: targetTab.url || "",
              type: "BrowserTab",
              metadata: {
                tabId: targetTab.id,
                title: targetTab.title,
                url: targetTab.url,
                active: !!targetTab.active
              }
            });
          }
        }
      } catch (err) {
        console.warn("[Sidepanel] Inline tab mention resolve error:", err);
      }
    }

    promptInput.value = "";
    promptInput.style.height = "38px";
    shouldStopAgent = false;

    // Pastikan state task sebelumnya bersih saat prompt baru dikirim oleh user
    if (!isAgentRunning) {
      activeTask = null;
      clearPersistedTask();
    }

    chrome.runtime.sendMessage({ action: "RESET_LOOP_TRACKER" }, () => {
      if (chrome.runtime.lastError) {}
    });

    let displayPrompt = userPrompt;
    const attachedFilesToDisplay = (contextSourcesToSend || []).filter(s => s && (s.type === "File" || s.type === "Image" || s.type === "BrowserTab"));
    if (contextSourcesToSend.length > 0) {
      const extraChips = contextSourcesToSend
        .filter(s => s && (s.type === "File" || s.type === "Image" || (!userPrompt.includes(s.title || s.name) && !userPrompt.includes(`@${s.name}`))))
        .map(s => (s.type === "BrowserTab" || s.type === "tab") ? `[Tab: ${s.title || s.name}]` : (s.type === "Connector" ? `@${s.name}` : `📎 ${s.name}`))
        .filter(c => c && !c.includes("undefined"));
      if (extraChips.length > 0) {
        displayPrompt = `${extraChips.join(" ")}\n${userPrompt}`;
      }
    }
    addMessageToCurrentSession("user", displayPrompt, {
      attachments: attachedFilesToDisplay,
      cleanPrompt: userPrompt
    });

    // Deteksi Koreksi Percakapan (misal: "loh carinya di cnn.com itu donk tadinya bukanya di cnn.com")
    const correctionMatch = userPrompt.match(/(?:carinya\s+di|bukanya\s+di|maksud\s+saya\s+di|harus\s+di|pindah\s+ke)\s+([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|[a-zA-Z0-9_-]+)/i);
    if (correctionMatch) {
      let targetSite = correctionMatch[1].trim();
      if (!targetSite.includes(".")) targetSite += ".com";
      if (!targetSite.startsWith("http")) targetSite = "https://" + targetSite;

      appendLog(`🔄 User correction received: redirecting back to ${targetSite}`);
      showStatusIndicator(`Membuka kembali ${targetSite}...`);
      await navigateToUrl(targetSite);
      await new Promise(r => setTimeout(r, 1200));
      addMessageToCurrentSession("assistant", `✅ Understood, I have redirected back to **${targetSite}**. Please tell me what you'd like to search or do here.`);
      return;
    }

    // Deteksi konteks tab aktif saat ini untuk routing presisi
    let currentTabActive = null;
    try {
      const tabs = await new Promise(r => chrome.tabs.query({ active: true, currentWindow: true }, r));
      if (tabs && tabs[0]) currentTabActive = tabs[0];
    } catch (_) {}
    const currentTabUrl = currentTabActive?.url || "";
    const currentTabTitle = currentTabActive?.title || "";

    const isCurrentTabDocs = (currentTabUrl.includes("docs.google.com/document") || currentTabTitle.includes("Google Dokumen") || currentTabTitle.includes("Google Docs") || currentTabUrl.includes("word.office.com")) && !currentTabUrl.includes("/spreadsheets");
    const isCurrentTabSheets = (currentTabUrl.includes("docs.google.com/spreadsheets") || currentTabTitle.includes("Google Spreadsheet") || currentTabTitle.includes("Google Sheets") || currentTabUrl.includes("excel.office.com"));

    // 0. Deteksi Tugas Pengecekan Peringkat SERP Google Multi-Halaman (Feedback Mas Alfu)
    const serpParams = parseSerpRankingParams(userPrompt);
    if (serpParams) {
      await runSerpRankingFlow(userPrompt, serpParams);
      return;
    }

    // 0.1. Deteksi Permintaan Penggantian Kata Presisi (Find & Replace) di Google Docs / Dokumen
    const wordRepParams = parseWordReplacementParams(userPrompt);
    if (wordRepParams && (isCurrentTabDocs || /(?:gdocs|docs|google\s+docs|dokumen)/i.test(userPrompt))) {
      await runWordReplacementFlow(userPrompt, wordRepParams);
      return;
    }

    // 0.2. Deteksi Penulisan / Pengetikan Kata Langsung ke Google Docs (Feedback Mas Alfu #1)
    const directDocTypingParams = parseDirectDocTypingParams(userPrompt);
    if (directDocTypingParams && (isCurrentTabDocs || /(?:gdocs|docs|google\s+docs|dokumen)/i.test(userPrompt))) {
      await runDirectDocTypingFlow(userPrompt, directDocTypingParams);
      return;
    }

    // 0.3. Deteksi Perintah Buka Tab Baru Langsung (Feedback Mas Alfu #2)
    const newTabParams = parseNewTabIntent(userPrompt);
    if (newTabParams && !/(?:lalu|kemudian|setelah\s+itu|kemudian\s+cari|dan\s+(?:rangkum|ketik|isi|paste))/i.test(userPrompt)) {
      await runNewTabFlow(userPrompt, newTabParams);
      return;
    }

    // 0.2. Deteksi Alur Kerja Lintas Layanan Cerdas (Prompt AI ➔ Paste Google Docs)
    if (isPromptToDocsIntent(userPrompt)) {
      await runPromptToDocsFlow(userPrompt);
      return;
    }

    // Deteksi pembuatan draf konten murni (revisi/ganti draft tanpa aksi fisik)
    // Kecualikan niat navigasi+pencarian nyata seperti "buka cnn dan cari berita tentang gibran".
    const isBrowseAndSearchIntent = /(?:buka|kunjungi|open|go\s*to|akses|ke)\s+.+\s+(?:dan|lalu|kemudian|setelah\s+itu)\s+(?:cari|search|temukan|carikan|riset)/i.test(userPrompt) ||
      /(?:cari|search|temukan|carikan|riset)\s+.+\s+(?:di|pada|ke)\s+[a-zA-Z0-9.-]+/i.test(userPrompt) ||
      /(?:cari|search|temukan|carikan|riset)\s+(?:berita|info|informasi|artikel|tentang)\s+.+/i.test(userPrompt);
    const isContentDraftingIntent = /(?:draft|draf|berita|artikel|konten|surat|paragraf|naskah|tweet|thread|postingan|ulasan|ringkasan|makalah|esai)/i.test(userPrompt) &&
      !/(?:posting\s+ke|post\s+ke|kirim\s+ke|upload|unggah\s+ke|buka\s+komposer|isi\s+form|autofill|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos)|tempel.*(?:threads|x|twitter))/i.test(userPrompt) &&
      !isBrowseAndSearchIntent;

    // Deteksi aksi otomasi browser fisik (klik, login, isi form, navigasi direct, posting medsos)
    const isPhysicalAutomation = !isContentDraftingIntent && (
      /(?:posting|post|tweet|unggah|publikasikan)\s+(?:ke\s+)?(?:x(?:\.com)?|twitter|threads(?:\.net|\.com)?|linkedin|medsos|media sosial)/i.test(userPrompt) ||
      /(?:buka\s+komposer|komposer\s+(?:twitter|x|threads)|tempelkan.*(?:twitter|x|threads|medsos))/i.test(userPrompt) ||
      /(?:isi\s+(?:di|ke)|buat.*dan\s+isi\s+(?:di|ke))\s*(?:threads|x|twitter|linkedin|medsos)/i.test(userPrompt) ||
      /^(?:tolong\s+|mohon\s+)?(?:buka|kunjungi|open|go\s*to|akses)\s+(?:website\s+|web\s+|situs\s+|halaman\s+|url\s+)?([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?|https?:\/\/[^\s]+)\s*$/i.test(userPrompt.trim()) ||
      /(?:isi\s+(?:seluruh\s+|semua\s+)?(?:form|formulir|field|kolom|data)|\blogin\b|\bsign\s*in\b|\bmasuk\s+(?:ke|akun)\b|autofill|isi\s+email|isi\s+password|isi\s+kolom|masukkan\s+email|masukkan\s+password|isi\s+akun)/i.test(userPrompt) ||
      /(?:email|gmail|kirim\s+(?:ke|email)|compose|pesan\s+baru)/i.test(userPrompt) && /(?:kirim|tulis|compose|buat|send)/i.test(userPrompt) ||
      /(?:^(?:klik|click|select|pilih|centang|check|uncheck|tekan|press|scroll|gulir|download|unduh|checkout|pesan sekarang|beli sekarang)\b)/i.test(userPrompt.trim()) ||
      /(?:(?:tolong\s+|mohon\s+)?(?:klik|click|pilih|centang|tekan|scroll)\s+(?:tombol|button|link|tautan|menu|tab|kolom|elemen))/i.test(userPrompt) ||
      /^(?:tolong\s+|mohon\s+)?(?:cari|search|carikan|temukan)\s+.+\s+(?:di|pada|ke)\s+[a-zA-Z0-9.-]+/i.test(userPrompt) ||
      isBrowseAndSearchIntent
    ) && (!/(?:rangkum|ringkas|summarize|ringkasan|rangkuman|intisari|jelaskan|analisa|analisis|apa\s+isi|baca\s+tab)/i.test(userPrompt) || /(?:komposer|twitter|x\.com|threads|medsos|isi\s+(?:seluruh\s+|semua\s+)?(?:form|formulir)|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos))/i.test(userPrompt) || isBrowseAndSearchIntent);

    const isMultiStepGoal = /(?:lalu|kemudian|setelah\s+itu|\bthen\b|setelahnya|dan\s+(?:buka|paste|tempel|masukkan|kirim)|(?:buka|kunjungi).*(?:lalu|kemudian|setelah|paste|tempel))/i.test(userPrompt);

    const typedIntent = globalThis.PesatAgentEngine?.classifyTask?.(userPrompt, contextSourcesToSend) || null;
    let needsAgentLoop = !isContentDraftingIntent && (isPhysicalAutomation || isMultiStepGoal ||
      typedIntent?.mode === "execute" ||
      typedIntent?.mode === "research" || typedIntent?.mode === "hybrid" ||
      /(?:knowledge(?:\s+base)?|dokumen tersimpan|cari sumber|riset multi[- ]?sumber|laporan enterprise|simpan (?:halaman|dokumen)|hapus (?:source|sumber|dokumen))/i.test(userPrompt));

    const isEmailIntent = /(?:email|gmail|kirim\s+(?:ke|email)|compose|pesan\s+baru)/i.test(userPrompt);
    if (isEmailIntent) needsAgentLoop = true;

    // ── HYBRID (engine deterministik + kerja di latar belakang) ──
    // Bila user meminta browse + search dan sumber bisa diresolusi secara
    // deterministik (portal berita / domain ber-TLD / Wikipedia / Google), baca
    // sumber di TAB LATAR lalu jawab langsung tanpa agent loop LLM. Tugas
    // multi-langkah / email / mutasi tetap diteruskan ke agent loop.
    const resolvedSourceUrl = resolveSourceUrlFromPrompt(userPrompt);
    if (needsAgentLoop && isBrowseAndSearchIntent && resolvedSourceUrl && !isMultiStepGoal && !isEmailIntent) {
      appendLog("🧭 Hybrid mode: deterministically reading source in background tab (resolved link).");
      await runAnalysisFlow(userPrompt, contextSourcesToSend);
      return;
    }

    if (!needsAgentLoop) {
      await runAnalysisFlow(userPrompt, contextSourcesToSend);
      return;
    }

    // ── INTERPUTSI DETERMINISTIK ISI-FORM (hindari planner LLM salah pilih email) ──
    // Bila perintah adalah isi form dengan URL target non-Google, isi langsung tanpa planner.
    const formUrlMatch = userPrompt.match(/https?:\/\/[^\s]+/i);
    const isFormFillGoal = /(?:isi|fill|masukkan|input|autofill)\s+(?:seluruh\s+|semua\s+)?(?:form|formulir|field|kolom)/i.test(userPrompt);
    const formTargetIsNonGoogle = formUrlMatch && !/(?:mail\.google\.com|gmail\.com|docs\.google\.com|google\.com)/i.test(formUrlMatch[0]);
    if (isFormFillGoal && formTargetIsNonGoogle) {
      appendLog("🧭 Deterministic mode: filling the form directly, skipping the LLM planner.");
      await runDeterministicFormFill(formUrlMatch[0], userPrompt);
      return;
    }

    await startTask(userPrompt, contextSourcesToSend);
  }

  function parseMarkdownTable(markdown = "") {
    if (!markdown) return null;
    const lines = String(markdown).split("\n").map(l => l.trim()).filter(l => l.startsWith("|"));
    if (lines.length < 2) return null;

    const rows = [];
    for (const line of lines) {
      if (/^\|[-:\s|]+\|$/.test(line)) continue; // Skip separator row (|---|---|)
      const cells = line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map(c => c.trim());

      if (cells.some(c => c.length > 0)) {
        rows.push(cells);
      }
    }

    return rows.length > 0 ? rows : null;
  }

  // ═══════════════════════════════════════════════════
  // PENGURAI TAUTAN SUMBER DARI PERINTAH RAMAH PENGGUNA
  // ═══════════════════════════════════════════════════
  // Delegasi ke modul bersama source-resolver.js agar logika resolusi URL sumber
  // (termasuk portal berita/media Indonesia) identik dengan unit test produksi.
  function resolveSourceUrlFromPrompt(prompt = "") {
    const fn = (typeof globalThis !== "undefined" && globalThis.PesatSourceResolver)
      ? globalThis.PesatSourceResolver.resolveSourceUrlFromPrompt
      : null;
    if (typeof fn === "function") {
      try { return fn(prompt); } catch (_) { return null; }
    }
    return null;
  }

  // Baca readable text dari tab tertentu dengan penantian (retry) sampai halaman termuat.
  async function readTextFromTabWithWait(tabId, tries = 10, delayMs = 700) {
    let last = { text: "" };
    for (let i = 0; i < tries; i++) {
      let r = null;
      try {
        r = await sendToBackground({ action: "GET_READABLE_TEXT", tabId });
      } catch (_) {}
      if (r && r.text && r.text.trim().length > 20) return r;
      if (r && r.text) last = r;
      await new Promise(res => setTimeout(res, delayMs));
    }
    return last;
  }

  async function runAnalysisFlow(userPrompt, contextSources = []) {
    // Guard: Jika ada proses analisis/task yang sedang berjalan, tolak pemanggilan ganda
    if (isAgentRunning) {
      appendLog("⚠️ Analysis already running, duplicate request ignored.", "WARN");
      return;
    }
    let workTabId = null;
    try {
      setAgentRunning(true);
      showStatusIndicator();
      appendLog("Fetching web page data to answer...");

      let activeTabInfo = null;
      try {
        const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
        if (tabs && tabs[0]) activeTabInfo = tabs[0];
      } catch (_) {}

      // 0.0. Jika perintah menyertakan situs/URL sumber, telusuri di TAB AKTIF user saat
      // ini (JANGAN membuat tab baru). Tab ditandai warna agar user tahu tab ini sedang
      // dikerjakan, dan pekerjaan tetap lanjut meski user berpindah ke tab lain.
      let workTabData = null;
      const detectedSourceUrl = resolveSourceUrlFromPrompt(userPrompt);
      const sourceHostKey = detectedSourceUrl ? detectedSourceUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "") : "";
      const activeAlreadyOnSource = detectedSourceUrl && activeTabInfo?.url && activeTabInfo.url.includes(sourceHostKey);
      if (detectedSourceUrl) {
        // Kunci ke tab aktif user saat perintah; buat tab baru HANYA bila tak ada tab aktif.
        workTabId = activeTabInfo?.id || null;
        if (!workTabId) {
          try {
            const created = await sendToBackground({ action: "OPEN_NEW_TAB", url: detectedSourceUrl, background: true });
            workTabId = created && created.tabId ? created.tabId : null;
          } catch (_) {}
        }

        if (workTabId) {
          // Tandai tab dengan warna (Tab Group merah + border glow) agar mudah dikenali user.
          try { sendToBackground({ action: "SET_ACTIVE_AGENT_TAB", tabId: workTabId }).catch(() => {}); } catch (_) {}
          // Perbarui workTabId di activeTask agar finalizeTask membersihkan tab yang benar.
          if (activeTask) activeTask.workTabId = workTabId;

          if (!activeAlreadyOnSource) {
            appendLog(`🌐 Browsing source in your active tab: ${detectedSourceUrl}...`);
            showStatusIndicator("Opening source...");
            try { await sendToBackground({ action: "NAVIGATE_TAB", url: detectedSourceUrl, targetTabId: workTabId }); } catch (_) {}
          }

          const srcRes = await readTextFromTabWithWait(workTabId);
          if (srcRes && srcRes.text && srcRes.text.trim().length > 20) {
            workTabData = { text: srcRes.text.trim(), title: srcRes.title || "", url: srcRes.url || detectedSourceUrl };
            appendLog(`✓ Sumber siap: "${workTabData.title || detectedSourceUrl}" (${workTabData.text.length} karakter).`);
          } else {
            appendLog(`⚠️ Source tab has not loaded enough text; continuing with other context.`, "WARN");
          }
        } else {
          appendLog(`⚠️ No active tab available to inspect.`, "WARN");
        }
      }

      // 0. Ekstraksi Dokumen / File Lampiran Pengguna
      const attachedFiles = (contextSources || []).filter(s => s && (s.type === "File" || s.type === "Image" || s.type === "Download" || s.content || s.metadata?.extractedText || s.metadata?.content || s.dataUrl || s.metadata?.dataUrl));
      let fileContextBlock = "";
      if (attachedFiles.length > 0) {
        fileContextBlock = attachedFiles.map((f, idx) => {
          const content = f.content || f.metadata?.content || f.metadata?.extractedText || f.metadata?.fullText || "";
          return `[DOKUMEN TERLAMPIR #${idx + 1}: ${f.name || f.title || "File"} (${f.metadata?.sizeFormatted || f.type})]\n${content}`;
        }).join("\n\n");
        appendLog(`📎 Including ${attachedFiles.length} attached file(s) in the analysis: ${attachedFiles.map(f => f.name || f.title).join(", ")}`);
      }

      // Deteksi gambar terlampir untuk analisis multimodal visual
      const attachedImages = attachedFiles.filter(f => (f.type === "Image" || f.metadata?.fileType === "image" || /\.(png|jpe?g|webp|gif)$/i.test(f.name || f.title || "")) && (f.dataUrl || f.metadata?.dataUrl));
      const primaryImage = attachedImages.length > 0 ? (attachedImages[0].dataUrl || attachedImages[0].metadata?.dataUrl) : null;
      if (primaryImage) {
        appendLog(`🖼️ Preparing attachment image for visual analysis: ${attachedImages[0].name || attachedImages[0].title || "Image"}`);
      }

      // 1. Cek apakah ada referensi BrowserTab yang dilampirkan atau di-mention
      const referencedTabs = (contextSources || []).filter(s => s && (s.type === "BrowserTab" || s.type === "tab") && (s.metadata?.tabId || s.tabId));

      let cleanText = "";
      let pageTitle = (attachedFiles[0]?.name) || activeTabInfo?.title || "Halaman Web";
      let pageUrl = activeTabInfo?.url || "";

      // Jika sumber dibuka & dibaca dari tab latar belakang, pakai teksnya sebagai konteks utama
      // sehingga analisis tidak bergantung pada tab aktif (user tidak perlu membuka tab tersebut).
      if (workTabData && workTabData.text) {
        cleanText = workTabData.text;
        pageTitle = workTabData.title || pageTitle;
        pageUrl = workTabData.url || pageUrl;
      }
      // pageUrl di atas masih dari activeTabInfo SEBELUM navigasi; saat tab dipindah ke
      // sumber (mis. tokopedia) kita harus pakai URL tab setelah navigasi agar deteksi
      // isSheetsSite / isDocsSite / dst. akurat.
      if (workTabId) {
        try {
          const t = await chrome.tabs.get(workTabId);
          if (t && t.url) pageUrl = t.url;
          if (t && t.title) pageTitle = t.title;
        } catch (_) {}
      }

      if (referencedTabs.length > 0) {
        for (const refTab of referencedTabs) {
          const tId = refTab.metadata?.tabId || refTab.tabId;
          const rTitle = refTab.metadata?.title || refTab.title || refTab.name || "Tab";
          appendLog(`📖 Reading reference content from [${rTitle}]...`);
          try {
	            const tabTextRes = await sendToBackground({
	              action: "GET_READABLE_TEXT",
	              tabId: tId
	            });
	            const tText = tabTextRes?.text || "";
	            if (tText && tText.trim().length > 20) {
	              cleanText += `\n\n[KONTEN DARI TAB: "${rTitle}" (${tabTextRes?.url || refTab.url || ""})]:\n${tText.trim()}`;
	              pageTitle = tabTextRes?.title || rTitle;
	              pageUrl = tabTextRes?.url || refTab.url || pageUrl;
	              const subtabMatch = tText.match(/Subtab Aktif Saat Ini:\s*"([^"]+)"/i);
	              const subtabLabel = subtabMatch ? ` [Subtab: "${subtabMatch[1]}"]` : "";
	              appendLog(`✓ Berhasil membaca ${tText.trim().length} karakter dari tab "${rTitle}"${subtabLabel}.`);
	            } else {
	              appendLog(`⚠️ Tab "${rTitle}" does not contain enough text.`, "WARN");
	            }
	          } catch (e) {
	            appendLog(`Failed to read tab "${rTitle}": ${e.message}`, "WARN");
	          }
	        }
	        cleanText = cleanText.trim();
	      }

	      // Jika belum ada cleanText dari referensi tab dan tidak ada file, ambil dari tab aktif saat ini (jika konteks tab aktif ON)
	      if (isActiveTabContextEnabled && !cleanText && (!fileContextBlock || (!pageUrl.startsWith("chrome://") && !pageUrl.startsWith("about:")))) {
	        const textRes = await sendToContentScript({ type: "GET_READABLE_TEXT" });
	        const webText = textRes?.text || "";
	        if (webText && webText.length > 20) {
	          cleanText = webText;
	          pageTitle = activeTabInfo?.title || textRes?.title || pageTitle;
	          pageUrl = activeTabInfo?.url || textRes?.url || pageUrl;
	          const subtabMatch = webText.match(/Subtab Aktif Saat Ini:\s*"([^"]+)"/i);
	          const subtabSource = webText.match(/Sumber Deteksi Tab:\s*(\S+)/i);
	          if (subtabMatch) {
	            const src = subtabSource ? ` via ${subtabSource[1]}` : "";
	            appendLog(`📑 Google Docs detected — Active subtab: "${subtabMatch[1]}"${src}.`);
	            if (subtabMatch[1] === "Tidak terdeteksi") {
	              appendLog("⚠️ Active tab ID not found. Make sure you have switched tabs in Google Docs after the page reloaded, then try again.", "WARN");
	            }
	          }
	          appendLog(`✓ Berhasil membaca ${webText.trim().length} karakter dari tab aktif "${pageTitle}".`);
	        } else if (!fileContextBlock) {
	          const scanFallback = await sendToContentScript({ type: "SCAN_DOM", showOverlay: false });
	          cleanText = scanFallback?.data?.pageContent || "";
	          pageTitle = activeTabInfo?.title || scanFallback?.data?.title || pageTitle;
	          pageUrl = activeTabInfo?.url || scanFallback?.data?.url || pageUrl;
	        }
	      }

      if (fileContextBlock) {
        cleanText = `${fileContextBlock}\n\n${cleanText ? `[KONTEKS HALAMAN WEB]:\n${cleanText}` : ""}`.trim();
      }

      const isSheetsSite = pageUrl.includes("/spreadsheets") ||
                           pageTitle.includes("Google Spreadsheet") ||
                           pageTitle.includes("Google Sheets") ||
                           pageTitle.includes("Excel") ||
                           pageUrl.includes("excel.office.com");

      const isDocsSite = (pageUrl.includes("docs.google.com") && !pageUrl.includes("/spreadsheets")) ||
                         pageTitle.includes("Google Dokumen") ||
                         pageTitle.includes("Google Docs") ||
                         pageUrl.includes("word.office.com");

      const isExplicitExcelOrCsv = /(?:excel|\.xls|\.xlsx|\.csv|spreadsheet|sheets)/i.test(userPrompt);
      const isExplicitNavigateDocs = /(?:(?:buka|open|masukkan|buat(?:kan)?|tulis(?:kan)?|isi(?:kan)?|tempel(?:kan)?|salin|simpan|pindahkan|ekspor|rangkum(?:kan)?|taruh|post)\s+(?:.*?\s+)?(?:ke|di|pada)\s+(?:google\s+)?(?:docs?|dokumen|document|gdocs?)|(?:ke|di|pada)\s+(?:google\s+)?(?:docs?|dokumen|document|gdocs?)|(?:buka|open)\s+(?:google\s+)?(?:docs?|dokumen|document)|docs\.new)/i.test(userPrompt);
      const isExplicitCreateNewDocs = /(?:buat\s+(?:baru\s+)?(?:google\s+)?(?:docs?|dokumen|document)|create\s+(?:a\s+)?(?:new\s+)?(?:google\s+)?(?:docs?|dokumen|document)|docs\.new|new\s+(?:google\s+)?(?:docs?|dokumen|document)|(?:google\s+)?(?:docs?|dokumen|document)\s+baru)/i.test(userPrompt);
      const isExplicitNavigateSheets = /(?:(?:buka|open|masukkan|buat(?:kan)?|tulis(?:kan)?|isi(?:kan)?|tempel(?:kan)?|salin|simpan|pindahkan|ekspor|taruh)\s+(?:.*?\s+)?(?:ke|di|pada)\s+(?:google\s+)?(?:sheets?|spreadsheet)|(?:ke|di|pada)\s+(?:google\s+)?(?:sheets?|spreadsheet)|(?:buka|open)\s+(?:google\s+)?(?:sheets?|spreadsheet)|sheets\.new|kedalam\s+(?:google\s+)?(?:sheets?|spreadsheet)|(?:buat|masukkan|tempel|isi|tulis|simpan)\s+.*(?:kedalam|ke\s+dalam|ke)\s+(?:google\s+)?(?:sheets?|spreadsheet))/i.test(userPrompt);
      const isExplicitCreateNewSheets = /(?:buat\s+(?:baru\s+)?(?:google\s+)?(?:sheets?|spreadsheet)|create\s+(?:a\s+)?(?:new\s+)?(?:google\s+)?(?:sheets?|spreadsheet)|sheets\.new|new\s+(?:google\s+)?(?:sheets?|spreadsheet)|(?:google\s+)?(?:sheets?|spreadsheet)\s+baru)/i.test(userPrompt);

      const userExplicitDocs = /(?:(?:google|goole|g)\s*docs?|docs\.new|docs\.google\.com|gdocs?|(?:buka|simpan\s+ke|isi\s+ke|masukkan\s+ke|tulis\s+ke|tempel\s+ke|salin\s+ke|ekspor\s+ke|pindahkan\s+ke)\s+(?:(?:google|goole|g)\s*)?docs?|(?:google|goole)\s*dokumen|lembar\s*kerja\s*dokumen|editor\s*dokumen|(?:tulis\s+ke|simpan\s+ke|masukkan\s+ke|tempel\s+ke|ekspor\s+ke)\s+(?:dokumen|docs)|(?:ke|di)\s+(?:google\s+)?(?:docs?|dokumen|document))/i.test(userPrompt);
      const userExplicitSheets = /(?:spreadsheet|google sheets?|sheets\.new|ke dalam spreadsheet|ke spreadsheet|di spreadsheet|isi spreadsheet|buatkan spreadsheet)/i.test(userPrompt);
      const isDocsTarget = !isExplicitExcelOrCsv && (userExplicitDocs || (attachedFiles.length === 0 && isDocsSite));

      const hasTableCreationIntent = /(?:buatkan tabel|buat tabel|bikin tabel|tabel data|isi data|tabel komparasi|data penjualan|tabel\b|\d+\s*kolom)/i.test(userPrompt);

	      // 1. isDocsTableTask: jika tujuannya Google Docs dan ada perintah membuat/mengubah tabel atau daftar perbandingan
	      const isDocsTableTask = !isExplicitExcelOrCsv && isDocsTarget && (
	        hasTableCreationIntent || (isDocsSite && /(?:tabel\s+data|buatkan\s+tabel|bikin\s+tabel|tabel\s+komparasi|tabel\s+perusahaan|tabel\b)/i.test(userPrompt))
	      );

      // 2. isSpreadsheetTask: jika pengguna eksplisit meminta Sheets atau sedang berada di tab Sheets atau meminta export Excel/CSV
      const isSpreadsheetTask = isExplicitExcelOrCsv || (!isDocsTableTask && (
        userExplicitSheets || (isSheetsSite && (hasTableCreationIntent || /(?:ganti|timpa|isi|tambah|update|ubah|masukkan|data)\b/i.test(userPrompt)))
      ));

      // 3. isGeneralTableTask: jika pengguna meminta tabel tapi bukan khusus Google Docs dan bukan khusus Google Sheets
      const isGeneralTableTask = !isDocsTableTask && !isSpreadsheetTask && hasTableCreationIntent;

      const isSocialThread = !isDocsTarget && /(?:thread|tweet|twitter|x\.com|medsos|postingan|linkedin|caption|feed|sosmed|draft.*berita|draf.*berita|isi.*draft|isi.*draf|ganti.*draft|ganti.*draf|ubah.*draft|ubah.*draf)/i.test(userPrompt);
      const isSocialCopywritingForDocs = isDocsTarget && /(?:sosmed|media sosial|copywriting|thread|tweet|postingan|caption|feed|carousel|konten)/i.test(userPrompt);

      // 4. isDocsArticleTask: jika tujuannya Google Docs dan meminta pembuatan dokumen/tulisan/pembahasan/analisis/makna/rangkuman
      const isDocsArticleTask = !isExplicitExcelOrCsv && !isSpreadsheetTask && !isDocsTableTask && isDocsTarget && (
        isSocialCopywritingForDocs ||
        /(?:artikel|tulis|buatkan|buat|paragraf|berita|top\s*\d+|blog post|esai|tulisan|draf|dokumen|konten|surat|jelaskan|makna|simpan|isi|masukkan|rangkum|ringkas|ulas|bahas|analisis|catat|paparkan|video|ganti|ubah|edit|perbarui|modifikasi|perbaiki|koreksi|rapikan|perusahaan)/i.test(userPrompt) ||
        userExplicitDocs
      );

      // 5. Klasifikasi intent non-Docs
      const isSummarize = !isDocsTableTask && !isDocsArticleTask && !isSpreadsheetTask && !isGeneralTableTask && /(?:rangkum|ringkas|summarize|ringkasan|rangkuman)/i.test(userPrompt);
      const isSeo = !isSummarize && !isDocsTarget && /(?:seo|meta|kata kunci|keyword)/i.test(userPrompt);
      const isSecurity = !isSummarize && !isDocsTarget && /(?:keamanan|security|audit keamanan|ssl|https)/i.test(userPrompt);
      const isProductResearch = !isSummarize && !isSpreadsheetTask && !isDocsTableTask && !isGeneralTableTask && !isSocialThread && /(?:riset produk|laptop|harga|rekomendasi produk|komparasi|spesifikasi|cari produk|tokopedia|shopee|produk)/i.test(userPrompt);
      const isArticle = !isSummarize && !isSpreadsheetTask && !isDocsTableTask && !isDocsArticleTask && !isGeneralTableTask && !isSocialThread && !isProductResearch && /(?:artikel|tulis|buatkan|paragraf|berita|top\s*\d+|blog post|esai|tulisan|draf|dokumen|konten|surat|perbaiki|koreksi|rapikan)/i.test(userPrompt);
      const isBusinessOrPageAnalysis = !isSummarize && !isSeo && !isSecurity && !isDocsTarget && !isSpreadsheetTask && /(?:analisa|analisis|analyze|analysis|audit|review|tinjau|bedah|evaluasi|periksa|cek|riset|business profile|google business|profil bisnis|toko|kompetitor)\b/i.test(userPrompt);

      let promptPayload = "";
      if (isDocsTableTask) {
        const isDocsOrWordEditor = isDocsSite || pageUrl.includes("docs.google.com") || pageUrl.includes("office.com");
        const existingDocsContext = (isDocsOrWordEditor && cleanText && cleanText.length > 30)
          ? `\n\n[DOKUMEN EKSISTING DI GOOGLE DOCS SAAT INI]:\n${cleanText.substring(0, 4000)}`
          : ((!isDocsOrWordEditor && cleanText && cleanText.length > 50)
              ? `\n\n[REFERENSI DOKUMEN / SUMBER WEB]:\nJudul: ${pageTitle}\n${cleanText.substring(0, 2500)}`
              : "");

        promptPayload = `Bertindaklah sebagai MASTER DOCUMENT DESIGNER & SENIOR DATA ANALYST (Standar Dokumen Eksekutif Google Docs & Microsoft Word).

[PERINTAH PENGGUNA TERHADAP DOKUMEN]:
${userPrompt}${existingDocsContext}

PEDOMAN KETAT DOKUMEN GOOGLE DOCS:
1. JIKA PENGGUNA MEMINTA MENGGANTI / MENGUBAH / MEMPERBARUI ISI DOKUMEN (contoh: 'ganti top 5 perusahaan di indonesia menjadi internasional'):
   - Gunakan dokumen eksisting di atas sebagai acuan struktur dan format laporan eksekutif!
   - Gantikan data yang diminta secara menyeluruh (contoh: gantikan daftar perusahaan Indonesia menjadi Top 5 Perusahaan Internasional terbesar di dunia seperti Apple, Microsoft, NVIDIA, Alphabet, Amazon).
   - Sajikan seluruh dokumen hasil akhir yang sudah dimodifikasi secara lengkap dan rapi!
2. JIKA PENGGUNA MEMINTA MEMBUAT DOKUMEN DARI NOL:
   - Sajikan laporan dokumen eksekutif lengkap dengan judul (# Judul), pengantar singkat, tabel Markdown resmi, dan analisis mendalam setelah tabel.
3. SAJIKAN TABEL DALAM FORMAT MARKDOWN TABLE RESMI:
   - Header kolom dan setiap sel harus secara presisi menjawab topik.
   - DILARANG membubuhkan tanda khusus Markdown seperti bintang ganda (**), asterisk (*), atau backtick di dalam sel tabel (tulis teks/nilainya secara bersih).
4. Berikan hasil dokumen siap pakai tanpa instruksi manual atau kata pengantar basa-basi.`;
      } else if (isSpreadsheetTask) {
		        promptPayload = `Bertindaklah sebagai MASTER SPREADSHEET & FINANCIAL DATA SCIENTIST EXPERT (Standar Senior Financial Modeler & Google Sheets/Excel Specialist).

		[PERINTAH & KEBUTUHAN DATA SPREADSHEET]:
		${userPrompt}

		[KONTEKS WEB SAAT INI (jika ada)]:
		Judul: ${pageTitle} | URL: ${pageUrl}
		${cleanText.substring(0, 4000)}

		PEDOMAN KETAT OUTPUT SPREADSHEET (STANDAR EKSEKUTIF & RAPI):
		0. ATURAN KRITIS — JANGAN PERNAH MENOLAK PERINTAH:
		   - Kamu TIDAK punya akses browser/network/tool. JANGAN bilang "tidak ada tool", "tidak bisa buka", "sesi tanpa akses", atau menawarkan opsi/pertanyaan balik ke user.
		   - Kamu WAJIB langsung menghasilkan tabel Markdown berdasarkan data/konteks yang diberikan di bawah, meskipun data terbatas.
		   - Jika konteks kosong atau minim: buat tabel dengan struktur lengkap (header + 5-8 baris contoh realistis berdasarkan pengetahuanmu tentang topik user), lalu tulis catatan singkat di bawah tabel bahwa data perlu dilengkapi.
		   - DILARANG menanyakan "pilih mana?", "kirim screenshot", atau menawarkan opsi alternatif. LANGSUNG KIRIM TABELNYA.
		1. SAJIKAN TABEL DATA LENGKAP DALAM FORMAT MARKDOWN TABLE (WAJIB):
		   - Baris Pertama: Header kolom yang deskriptif dan profesional (contoh: | No | Merek & Model | Kategori | Prosesor (CPU) | Grafis (GPU) | RAM | Storage | Baterai | Benchmark | Estimasi Harga (IDR) |).
		   - Format Angka & Mata Uang: Wajib gunakan pemisah ribuan agar mudah dibaca (contoh: tulis 'Rp 42.999.000' atau '42.999.000', JANGAN tulis angka mentah tanpa pemisah seperti '42999000').
		   - Satuan: Sertakan satuan pada header atau sel (misal: '32 GB', '1 TB', '18 Jam').
		   - DILARANG membubuhkan tanda khusus Markdown seperti bintang ganda (**), asterisk (*), atau backtick di dalam sel tabel data (tulis langsung teks atau nilainya secara bersih, contoh: tulis 'Total' bukan '**Total**').
		   - Baris Agregat / Statistik: Sertakan baris 'Rata-rata', 'Nilai Minimum', dan 'Nilai Maksimum' di baris paling bawah.
		2. Pastikan tabel Markdown menggunakan format standar (| baris | baris |) yang mudah di-parse dan di-paste langsung ke Google Sheets.
		3. Sertakan 1 paragraf ringkasan singkat analisis eksekutif di bawah tabel.`;
      } else if (isProductResearch) {
        promptPayload = `Lakukan RISET DAN ANALISIS KOMPARASI PRODUK MENDALAM & PROFESIONAL berdasarkan data katalog produk berikut:

[DATA KATALOG & WEB SAAT INI]:
Judul Halaman: ${pageTitle}
URL Halaman: ${pageUrl}

${cleanText.substring(0, 7500) || "(Gunakan instruksi pengguna di bawah sebagai referensi)"}

[INSTRUKSI RISET PENGGUNA]:
${userPrompt}

FORMAT LAPORAN RISET PRODUK:
# 📊 Laporan Riset & Rekomendasi Produk: [Nama Kategori / Kueri Produk]

> **Executive Summary**: (Uraikan tren harga rata-rata, rentang spesifikasi utama, dan kriteria terbaik untuk memilih produk ini)

### 🏆 Tabel Komparasi Produk Terpilih (Lengkap & Terstruktur):
| No | Nama Produk & Seri | Rentang Harga | Rating & Penjualan | Spesifikasi Kunci | Keunggulan Utama |
|---|---|---|---|---|---|
(Sajikan 5 hingga 8 produk terbaik dari data katalog dengan detail lengkap dan terverifikasi)

### 💡 Analisis Mendalam & Rekomendasi Terbaik:
1. **Best Overall (Pilihan Terbaik Keseluruhan)**: (Nama produk + alasan spesifikasi & keandalan)
2. **Best Value for Money (Paling Sepadan dengan Harga)**: (Nama produk + alasan efisiensi harga)
3. **Best High-End / Performance**: (Nama produk untuk kebutuhan komputasi berat)

### ⚠️ Panduan Pembelian & Hal yang Perlu Diperhatikan:
- Poin penting 1
- Poin penting 2`;
      } else if (isSocialThread) {
        const wordLimitMatch = userPrompt.match(/(?:maksimal|panjang\s+maksimal|kurang\s+dari|paling\s+banyak|hingga|sampai)\s+(\d+)\s+kata/i) || userPrompt.match(/(\d+)\s+kata/i);
        const maxWords = wordLimitMatch ? parseInt(wordLimitMatch[1], 10) : null;

        promptPayload = `Tuliskan DRAF POSTINGAN TWITTER, X, & THREADS (Standar High-Impact Executive & Thought Leadership):

Judul Halaman: ${pageTitle}
URL Halaman: ${pageUrl}

[KONTEKS & SUMBER REFERENSI]:
${cleanText.substring(0, 7000) || "(Gunakan instruksi pengguna di bawah sebagai referensi utama)"}

[INSTRUKSI KHUSUS PENGGUNA]:
${userPrompt}

PEDOMAN KETAT DRAF MEDIA SOSIAL (ZERO BASA-BASI, RINGKAS & TAJAM):
1. GAYA BAHASA: Sangat tajam, padat, berwawasan mendalam, dan langsung ke inti berita/opini (gaya executive thought leader). DILARANG menggunakan kata pembuka seperti "Tentu!", "Berikut drafnya:", atau basa-basi robotik.
2. DILARANG membuat format panjang LinkedIn atau esai ganda! HANYA buat draf tweet/postingan media sosial yang diminta.
${maxWords ? `3. BATASAN PANJANG TOTAL KATA: Pengguna meminta MAKSIMAL ${maxWords} KATA untuk seluruh isi draf! Patuhi batas ini secara ketat (total seluruh kata untuk semua tweet TIDAK BOLEH melebihi ${maxWords} kata)!` : `3. BATAS PANJANG: Buat 2 hingga 3 butir tweet ringkas. Setiap butir tweet hanya 25-35 kata saja agar sangat nyaman dibaca.`}
4. FORMAT STRUKTUR:
Tweet 1:
[Hook tajam + inti wawasan/berita]

Tweet 2:
[Implikasi nyata / wawasan kritis]

Tweet 3:
[Kesimpulan padat / pandangan ke depan]`;
      } else if (isDocsArticleTask || (isArticle && isDocsTarget)) {
        if (isSocialCopywritingForDocs) {
          promptPayload = `Bertindaklah sebagai PRINCIPAL SOCIAL MEDIA COPYWRITER & CONTENT STRATEGIST kelas dunia (spesialisasi: kurasi berita viral, hook retention tinggi, dan copywriting editorial multi-format untuk Instagram, X/Twitter, dan LinkedIn).

[PERINTAH KHUSUS PENGGUNA]:
${userPrompt}

[SUMBER REFERENSI DARI WEB / TAB AKTIF]:
Judul: ${pageTitle} | URL: ${pageUrl}
${cleanText.substring(0, 5000) || "(Gunakan data berita terhangat/terpopuler hari ini sebagai referensi)"}

PEDOMAN FORMAT DOKUMEN GOOGLE DOCS (SUPER RAPI & COPYWRITING EXPERT STANDAR INTERNASIONAL):
1. DILARANG membuat teks mentah tanpa struktur atau instruksi panduan (seperti "Buka Google Docs..."). LANGSUNG TULISKAN SELURUH DRAF KONTEN SIAP PAKAI!
2. FORMAT DOKUMEN HARUS SANGAT RAPI DENGAN HIERARKI JUDUL GOOGLE DOCS:
   # 📰 CURATED NEWS DIGEST & SOCIAL MEDIA COPYWRITING PACKAGE
   *(Kurasi Berita Terhangat Hari Ini & Paket Konten Siap Posting)*

   ---
   ## 🎯 Executive Summary & Hook Pembuka
   (Sajikan 2 paragraf pengantar bertenaga yang memikat pembaca, menguraikan isu terhangat hari ini dan implikasinya).

   ---
   ## 📑 Kurasi Berita Terhangat Hari Ini (Format News Digest)
   Sajikan berita-berita pilihan dengan format seragam:
   ### 1. [Headline Berita Menarik & Tajam]
   - 📌 **Fakta Utama**: Ringkasan padat 2-3 kalimat mengenai inti peristiwa.
   - 💡 **Key Takeaway / Dampak**: Mengapa berita ini penting bagi publik/bisnis.
   - 💬 **Sudut Pandang Copywriter**: Angle unik untuk memancing interaksi dan komentar audiens.

   ---
   ## 📱 Paket Draf Konten Siap Posting Media Sosial

   ### 🧵 Opsi A: Twitter / X Thread (High Retention)
   - **Tweet 1 (Hook)**: Kalimat pembuka menggugah/curiosity gap + 🧵👇
   - **Tweet 2**: Inti berita utama
   - **Tweet 3**: Fakta kunci & data menarik
   - **Tweet 4**: Analisis implikasi
   - **Tweet 5 (Closing & CTA)**: Ajakan berdiskusi di kolom komentar + 1 hashtag relevan

   ### 📸 Opsi B: Instagram / LinkedIn Carousel (Slide-by-Slide Outline)
   - **Slide 1**: Cover Hook yang menonjol
   - **Slide 2-6**: 1 Berita per Slide (Headline + 2 Poin Fakta)
   - **Slide 7**: Rangkuman & Save/Share Call-to-Action

   ### 📝 Opsi C: Caption Ringkas & Hashtag
   (Caption profesional, energik, rapi, lengkap dengan emoji terarah dan 3-5 hashtag tertarget).

3. GAYA BAHASA: Menggunakan prinsip copywriting modern AIDA (Attention, Interest, Desire, Action), diksi mengalir alami, tajam, bernas, dan bebas klise robotik AI.
4. ATURAN PENULISAN: DILARANG KERAS MENGGUNAKAN SIMBOL BLOCKQUOTE (>) ATAU (>>) DI AWAL BARIS! Format dokumen Google Docs harus bersih tanpa karakter '>'. Tuliskan langsung sebagai teks biasa, subjudul (# / ## / ###), atau poin (• / -).`;
        } else {
          const paragraphMatch = userPrompt.match(/(?:tulis|buatkan|buat|ketik|isi|bahas)\s+(\d+)\s+paragraf/i) || userPrompt.match(/(\d+)\s+paragraf/i);
          const paragraphCount = paragraphMatch ? parseInt(paragraphMatch[1], 10) : null;
          const isDocEditingOrSummary = isSummarize || isBusinessOrPageAnalysis || /(?:rangkum|ringkas|audit|evaluasi|perbaiki|koreksi|rapikan|revisi|edit|bedah)/i.test(userPrompt);
          const docsRefText = (!isDocsSite || isDocEditingOrSummary)
            ? cleanText.substring(0, 20000)
            : "(Tab aktif saat ini adalah dokumen Google Docs tujuan penulisan; hasilkan teks/tulisan murni sesuai perintah pengguna di atas tanpa merangkum dokumen ini)";

          promptPayload = `Bertindaklah sebagai JURNALIS PROFESIONAL & EDITOR KONTEN DOKUMEN GOOGLE DOCS (Standar Publikasi Dokumen Resmi).

[PERINTAH & TOPIK DARI PENGGUNA]:
${userPrompt}

[REFERENSI SUMBER DARI WEB / TAB TERLAMPIR]:
Judul: ${pageTitle} | URL: ${pageUrl}
${docsRefText || "(Gunakan instruksi pengguna sebagai referensi)"}

PEDOMAN KETAT PENULISAN DOKUMEN GOOGLE DOCS:
1. TULISKAN KONTEN SESUAI PERMINTAAN SECARA MENDALAM, MENARIK, DAN FAKTUAL (Jelaskan makna, fakta, atau analisis secara lengkap dan komprehensif!).
2. DILARANG KERAS memberikan instruksi manual atau panduan (seperti "Buka Google Docs...", "Langkah 1:...", dll.). LANGSUNG TULISKAN KONTEN / TEKS YANG DIMINTA PENGGUNA!
3. DILARANG membuat format briefing militer/intelijen kecuali pengguna secara eksplisit memintanya.
4. JANGAN menyertakan tabel Markdown jika pengguna tidak meminta tabel.
5. Format dokumen yang rapi:
   - Judul Dokumen di baris pertama (# Judul)
   - Lead / Paragraf pengantar
   - Rincian butir-butir pembahasan utama (fakta, makna, pesan moral, atau poin analisis penting)
   - Kesimpulan atau penutup yang relevan
6. Gaya bahasa: Mengalir alami, tajam, bernas, dan bebas klise robotik AI.
7. DILARANG KERAS MENGGUNAKAN SIMBOL BLOCKQUOTE (>) DI AWAL BARIS! Tuliskan seluruh teks dan butir secara langsung tanpa karakter '>'.
8. FORMAT PENOMORAN & DAFTAR POIN:
   - Jika membuat daftar butir bernomor, wajib gunakan urutan angka yang benar (1., 2., 3., dst.) secara berurutan. DILARANG mengulang nomor 1. untuk setiap butir!
   - Format setiap butir: Awali judul butir dengan huruf tebal (**Nama Butir / Topik**), lalu sertakan uraian analisisnya secara rapi.${paragraphCount ? `\n9. Pengguna meminta tepat ${paragraphCount} paragraf: Patuhi secara presisi!` : ""}`;
        }
      } else if (isArticle) {
        const paragraphMatch = userPrompt.match(/(?:tulis|buatkan|buat|ketik|isi)\s+(\d+)\s+paragraf/i);
        const paragraphCount = paragraphMatch ? parseInt(paragraphMatch[1], 10) : null;

        promptPayload = `Bertindaklah sebagai MASTER TYPEWRITER & PRINCIPAL ESSAYIST KELAS DUNIA (standar editorial The Economist, Wall Street Journal, dan Paul Graham Essays).

[PERINTAH & TOPIK PENGGUNA]:
${userPrompt}

[REFERENSI HALAMAN (jika ada)]:
Judul: ${pageTitle} | URL: ${pageUrl}
${cleanText.substring(0, 3000)}

PEDOMAN KETAT TYPEWRITER EXPERT:
1. GAYA BAHASA & KEDALAMAN (Zero AI Cliché):
   - Gunakan gaya penulisan tajam, berwawasan mendalam, elegan, dan mengalir alami tanpa basa-basi.
   - DILARANG menggunakan pembuka klise seperti: "Dalam era digital saat ini...", "Seperti yang kita ketahui...", "Kecerdasan buatan telah mengubah...", "Di dunia modern ini...".
   - DILARANG menggunakan kata penghubung kaku: "Selain itu,", "Perlu diingat bahwa,", "Oleh karena itu kita harus,", "Tidak dapat dipungkiri bahwa,".
   - DILARANG menggunakan penutup klise: "Kesimpulannya,", "Sebagai penutup,", "Mari kita bersama-sama...".
   - Langsung masuk ke inti argumen, wawasan strategis, dan implikasi nyata dengan diksi berbobot tinggi.

2. KEPATUHAN FORMAT:${paragraphCount ? `\n   - PENGGUNA MEMINTA TEPAT ${paragraphCount} PARAGRAF: Tuliskan TEPAT ${paragraphCount} paragraf yang kaya substansi, padat, dan mengalir mulus tanpa sub-heading atau bullet points tambahan!` : `\n   - Buat judul berbobot di baris pertama (# Judul)\n   - Tuliskan paragraf-paragraf yang utuh, padat, dan terstruktur rapi.`}
3. DILARANG menggunakan tanda kurung siku placeholder ([...]), template kosong, atau format medsos (tweet/hashtag). Sajikan hasil final yang sempurna dan siap terbit.`;
      } else if (isSeo) {
        promptPayload = `Lakukan audit SEO profesional dan mendalam untuk halaman web berikut:

Judul Halaman: ${pageTitle}
URL Halaman: ${pageUrl}

[KONTEN & STRUKTUR HALAMAN]:
${cleanText.substring(0, 7000)}

Format laporan dalam Markdown yang rapi:
1. ### 🔍 Ringkasan & Skor SEO Halaman
2. ### 🏷️ Evaluasi Judul & Meta Tag
3. ### 📑 Analisis Struktur Konten & Heading (H1/H2/H3)
4. ### 🔑 Kerapatan & Distribusi Kata Kunci
5. ### 💡 Rekomendasi Optimasi Konkret (Actionable Fixes)`;
      } else if (isSecurity) {
        promptPayload = `Lakukan audit keamanan dan integritas web untuk halaman berikut:

Judul Halaman: ${pageTitle}
URL Halaman: ${pageUrl}

[KONTEN & STRUKTUR HALAMAN]:
${cleanText.substring(0, 7000)}

Format laporan dalam Markdown:
1. ### 🛡️ Status Protokol & Transport Security
2. ### ⚠️ Temuan Potensi Kerentanan & Resiko
3. ### 🔒 Rekomendasi Pengamanan Web`;
      } else if (isSummarize) {
        if (isSheetsSite) {
          promptPayload = `Tolong buat ringkasan eksekutif dan wawasan dari lembar kerja Google Spreadsheet / Excel berikut:

Judul Dokumen: ${pageTitle}
URL: ${pageUrl}

[KONTEN & DATA LEMBAR KERJA]:
${cleanText.substring(0, 7000) || "(Lembar kerja saat ini masih berupa spreadsheet kosong / belum memuat data sel)"}

INSTRUKSI PERANGKUMAN SPREADSHEET:
1. Jika lembar kerja berstatus kosong atau belum ada data entri, jelaskan secara ramah bahwa lembar kerja ini masih kosong dan berikan saran ringkas aksi yang dapat dilakukan (misal: meminta AI membuatkan tabel komparasi atau data penjualan).
2. Jika lembar kerja memiliki data/tabel/angka, sajikan analisis poin-poin kunci:
   - ### 📊 Ringkasan Dataset & Struktur Lembar Kerja
   - ### 📌 Temuan Utama & Analisis Angka
   - ### 💡 Kesimpulan & Rekomendasi
3. DILARANG membuat artefak file spreadsheet atau format formula buatan jika dokumen kosong. Format dalam teks Markdown rapi.`;
        } else {
          promptPayload = `Tolong buat ringkasan komprehensif, rapi, dan mudah dipahami dari konten/dokumen berikut:

Judul: ${pageTitle}
URL: ${pageUrl}

[ISI KONTEN / DOKUMEN]:
${cleanText.substring(0, 20000)}

[INSTRUKSI KHUSUS PENGGUNA]:
${userPrompt}

Format ringkasan dalam Markdown yang elegan:
### 📄 Ringkasan Eksekutif
(Satu sampai dua paragraf ringkasan esensi utama dokumen)

### 📌 Poin-Poin Kunci & Tujuan
- (Gunakan bullet points berbobot dengan teks tebal pada topik/tujuan penting)

### 💡 Kesimpulan & Rekomendasi
(Penjelasan akhir yang aplikatif)`;
        }
      } else if (isBusinessOrPageAnalysis) {
        const fileHeading = attachedFiles.length > 0
          ? `[DOKUMEN & FILE TERLAMPIR DARI PENGGUNA]:\n${fileContextBlock}\n\n`
          : "";
        const imageNotice = primaryImage
          ? `\n[PANDUAN GAMBAR TERLAMPIR]:\nPengguna telah melampirkan gambar (${attachedImages.map(i => i.name || i.title || "Gambar").join(", ")}). Bacalah dan periksalah seluruh visual, teks, nama profil/toko, rating, ulasan, alamat, tombol, dan metrik yang tertera pada gambar secara detail untuk menyusun analisis ini.\n`
          : "";

        promptPayload = `Bertindaklah sebagai SENIOR BUSINESS & WEB INTELLIGENCE ANALYST.
Lakukan analisis mendalam dan komprehensif terhadap entitas/halaman web/profil bisnis berikut sesuai instruksi pengguna.${imageNotice}

${fileHeading}[KONTEKS HALAMAN / REFERENSI WEB]:
Judul Halaman: ${pageTitle}
URL Halaman: ${pageUrl}

[KONTEN HALAMAN]:
${cleanText.substring(0, 8000) || (primaryImage ? "(Informasi utama tertera pada gambar tangkapan layar terlampir)" : "(Data halaman web tidak tersedia, analisislah berdasarkan informasi yang tersedia)")}

[INSTRUKSI KHUSUS PENGGUNA]:
${userPrompt}

	PEDOMAN PENYAJIAN LAPORAN:
1. Langsung sajikan laporan final dimulai dari judul:
### 🏢 Laporan Analisis: ${primaryImage ? (attachedImages[0].name || "Profil Bisnis") : pageTitle}

2. Gunakan struktur bagian berikut:
### 1. 📌 Ringkasan Profil & Identitas
- **Nama Entitas / Bisnis**: (Nama bisnis/organisasi dari data/gambar)
- **Kategori / Bidang Usaha**: (Bidang bisnis)
- **Lokasi / Kontak**: (Alamat, kontak, jam operasional jika ada)
- **Reputasi & Ulasan**: (Rating, jumlah ulasan/sentimen jika ada)

### 2. ⭐ Kekuatan & Keunggulan Utama (Strengths)
1. **(Kekuatan 1)**: (Penjelasan rinci)
2. **(Kekuatan 2)**: (Penjelasan rinci)
3. **(Kekuatan 3)**: (Penjelasan rinci)

### 3. ⚠️ Evaluasi & Area Peningkatan (Weaknesses / Opportunities)
1. **(Area 1)**: (Penjelasan rinci)
2. **(Area 2)**: (Penjelasan rinci)
3. **(Area 3)**: (Penjelasan rinci)

### 4. 💡 Rekomendasi Strategis & Tindak Lanjut Konkret
1. **(Rekomendasi 1)**: (Langkah praktis yang dapat langsung diterapkan)
2. **(Rekomendasi 2)**: (Langkah praktis yang dapat langsung diterapkan)
3. **(Rekomendasi 3)**: (Langkah praktis yang dapat langsung diterapkan)

3. WAJIB gunakan penomoran urut yang benar (1, 2, 3...) pada setiap sub-poin, DILARANG mengulangi nomor yang sama (seperti 1, 1, 1). Dilarang menyertakan proses berpikir internal.`;
      } else {
        // Tanya Jawab / Pertanyaan Informasi umum / Analisis Dokumen
        const fileHeading = attachedFiles.length > 0
          ? `[DOKUMEN & FILE TERLAMPIR DARI PENGGUNA]:\n${fileContextBlock}\n\n`
          : "";
        const imageNotice = primaryImage
          ? `\n[PANDUAN GAMBAR TERLAMPIR]:\nPengguna telah melampirkan gambar (${attachedImages.map(i => i.name || i.title || "Gambar").join(", ")}). Perhatikan gambar tersebut dan jawab instruksi pengguna berdasarkan gambar terlampir.\n`
          : "";

        promptPayload = `Anda adalah asisten AI pintar berkemampuan analisis dokumen dan visual gambar mendalam. Jawablah instruksi pengguna berikut dengan komprehensif, tepat, dan jelas berdasarkan gambar terlampir, data terlampir, atau halaman web.${imageNotice}

${fileHeading}[KONTEKS HALAMAN WEB SAAT INI]
Judul Halaman: ${pageTitle}
URL Halaman: ${pageUrl}

[KONTEN DOKUMEN / REFERENSI]:
${cleanText.substring(0, 7500) || (primaryImage ? "(Informasi utama tertera pada gambar tangkapan layar terlampir)" : "(Tidak ada teks referensi tambahan; jawablah berdasarkan instruksi pengguna)")}

[INSTRUKSI / PERTANYAAN PENGGUNA]:
${userPrompt}

Instruksi:
Jawablah pertanyaan/instruksi pengguna secara langsung, jelas, dan ramah menggunakan bahasa Indonesia yang baik dalam format Markdown yang rapi.`;
      }

      showStatusIndicator("Generating instant response...");

      let streamBubble = null;
      let streamContainer = null;
      const onChunk = (delta, accumulated) => {
        if (!streamBubble) {
          const chatAreaEl = document.getElementById("chatArea");
          if (chatAreaEl) {
            streamContainer = document.createElement("div");
            streamContainer.className = "message-row assistant streaming-bubble";
            streamBubble = document.createElement("div");
            streamBubble.className = "message-bubble markdown-body";
            streamContainer.appendChild(streamBubble);
            chatAreaEl.appendChild(streamContainer);
          }
        }
        if (streamBubble) {
          streamBubble.innerHTML = parseIncrementalMarkdown(accumulated);
          const chatAreaEl = document.getElementById("chatArea");
          if (chatAreaEl) chatAreaEl.scrollTop = chatAreaEl.scrollHeight;
        }
      };

      let aiReply;
      try {
        aiReply = await callLLM("chat", promptPayload, { image: primaryImage, isSummarize: isSummarize, onChunk });
      } finally {
        if (streamContainer && streamContainer.parentNode) {
          streamContainer.parentNode.removeChild(streamContainer);
        }
      }

      // ── Bersihkan kebocoran tool-call mentah (mis. <tool_call><function=web_fetch>...)
      // agar user tidak kebingungan melihat XML/dump. Bila model hanya mengeluarkan
      // tool-call tanpa jawaban, minta jawaban langsung sekali lagi.
      {
        const noise = globalThis.PesatToolCallNoise;
        const friendly = noise ? noise.FRIENDLY_RETRY_MSG : "Sorry, I couldn't complete this request. Try Active Tab or a more specific command.";
        // Anggap teks "bermakna" bila ada isi (walau singkat, mis. "Halo!") dan bukan
        // payload tool / refusal. Ambang rendah agar sapaan/jawaban pendek tetap tampil.
        const isMeaningful = (t) => {
          const s = String(t || "").trim();
          if (s.length < 1) return false;
          if (noise && noise.isToolCallPayloadJson(s)) return false;
          if (noise && noise.isRefusalReply(s)) return false;
          return true;
        };
        const asText = (v) => (typeof v === "string" ? v : String(v ?? ""));
        // 1) Bersihkan tool-call mentah; bila jawaban LLM sudah ada, tampilkan apa adanya.
        const cleanedFirst = noise ? noise.stripToolCallNoise(asText(aiReply)) : asText(aiReply);
        let safe;
        if (isMeaningful(cleanedFirst)) {
          safe = cleanedFirst;
        } else if (!shouldStopAgent) {
          // 2) Jawaban kosong/noise → minta jawaban langsung sekali lagi ke LLM murni.
          try {
            appendLog(`ℹ️ Empty/tool-call response (len=${asText(aiReply).length}); requesting a direct answer once more...`, "WARN");
            const retryRaw = await callLLM(
              "chat",
              promptPayload + "\n\nIMPORTANT: Answer DIRECTLY in plain text (Markdown) based on the given content. DO NOT output tool calls, XML, <function=...>, or JSON. Write only the final answer/analysis.",
              { image: primaryImage, isSummarize: isSummarize }
            );
            const cleanedRetry = noise ? noise.stripToolCallNoise(asText(retryRaw)) : asText(retryRaw);
            safe = isMeaningful(cleanedRetry) ? cleanedRetry : friendly;
          } catch (e) {
            safe = friendly;
          }
        } else {
          safe = friendly;
        }
        aiReply = safe;
      }

      const isDocsOutput = !isExplicitExcelOrCsv && (isDocsTableTask || isDocsArticleTask || (isDocsTarget && !isSpreadsheetTask));
      const artType = (isExplicitExcelOrCsv || isSpreadsheetTask || isGeneralTableTask || isProductResearch) ? "table" : (isSocialThread ? "social" : ((isArticle || isDocsOutput) ? "doc" : "text"));
      const artTitle = (isExplicitExcelOrCsv || isSpreadsheetTask || isGeneralTableTask || isProductResearch)
        ? `Tabel-${(userPrompt || "Data").slice(0, 24).replace(/[^a-zA-Z0-9]/g, "_")}.xls`
        : (isSocialThread
            ? `Thread-${(userPrompt || "Sosmed").slice(0, 24).replace(/[^a-zA-Z0-9]/g, "_")}.txt`
            : `Draf-${(userPrompt || "Dokumen").slice(0, 24).replace(/[^a-zA-Z0-9]/g, "_")}.docx`);

      const artifact = (!isSummarize && (isExplicitExcelOrCsv || isSpreadsheetTask || isGeneralTableTask || isProductResearch || isSocialThread || isArticle || isDocsOutput)) ? {
        artifactType: artType,
        name: artTitle,
        content: aiReply
      } : null;

      const isDocsOrEditor = isDocsSite ||
                             (pageUrl.includes("docs.google.com") && !pageUrl.includes("/spreadsheets")) ||
                             pageUrl.includes("word.office.com") ||
                             pageTitle.includes("Google Dokumen") ||
                             pageTitle.includes("Google Docs");

      const activeTabUrl = activeTabInfo?.url || "";
      const isSocialSite = /x\.com|twitter\.com|linkedin\.com|facebook\.com|threads\.net|threads\.com/i.test(activeTabUrl) ||
                           /x\.com|twitter\.com|linkedin\.com|facebook\.com|threads\.net|threads\.com/i.test(pageUrl);
      const userSocialFillIntent = /(?:isi|tempel|masukkan|tulis|posting|post)\s+(?:ke|di|pada)?\s*(?:threads|x|twitter|linkedin|medsos|postingan|komposer)/i.test(userPrompt);

      const shouldAutoPasteDocs = isExplicitNavigateDocs || (!!storedSettings.autoPasteDocs && (isDocsSite || /(?:tulis|ketik|isi|tempel|salin)\s+ke\s+(?:docs|dokumen)/i.test(userPrompt)));
      const shouldAutoPasteSheets = isExplicitNavigateSheets || (!!storedSettings.autoPasteDocs && (isSheetsSite || /(?:tulis|isi|tempel)\s+(?:ke\s+)?spreadsheet/i.test(userPrompt)));

      if (isDocsOutput && shouldAutoPasteDocs && (isDocsSite || isExplicitNavigateDocs)) {
        if (!isDocsSite && isExplicitCreateNewDocs) {
          appendLog("Opening new Google Docs in a new tab (docs.new)...");
          showStatusIndicator("Opening Google Docs sheet...");
          await sendToBackground({ action: "NAVIGATE_TAB", url: "https://docs.new", newTab: true });

          let docsReady = false;
          for (let i = 0; i < 20; i++) {
            await new Promise(r => setTimeout(r, 1000));
            try {
              const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
              if (tabs && tabs[0]?.url && tabs[0].url.includes("docs.google.com/document")) {
                docsReady = true;
                appendLog(`✓ Google Docs loaded: ${tabs[0].title || "Document"}`);
                break;
              }
            } catch (_) {}
          }

          if (!docsReady) {
            throw new Error("Google Docs tidak dapat dimuat dalam 20 detik. Periksa koneksi internet Anda.");
          }

          await new Promise(r => setTimeout(r, 2000));
        }

        const isReplaceDocIntent = /(?:ganti\s+isi|timpa\s+isi|hapus\s+semua|bersihkan\s+dokumen|replace\s+all)/i.test(userPrompt);

        showStatusIndicator("Writing document directly to Google Docs...");
        appendLog("📄 Writing document to Google Docs...");
        const cleanInsert = sanitizeDocInsertText(aiReply);
        const docsWrite = await executeAgentAction({ action: "paste_text", value: cleanInsert, replace: isReplaceDocIntent, message: "Menulis hasil analisis ke Google Docs" });
        if (!docsWrite?.success) throw new Error(docsWrite?.error || "Penulisan Google Docs gagal atau tidak disetujui.");

        addMessageToCurrentSession("assistant", `### 📝 Document Created & Written to Google Docs\n\n${aiReply}`, {
          skipClean: true,
          artifact
        });
      } else if (isSpreadsheetTask && shouldAutoPasteSheets && !isSummarize && (isSheetsSite || isExplicitNavigateSheets)) {
        if (!isSheetsSite && isExplicitCreateNewSheets) {
          appendLog("Opening new Google Sheets in a new tab (sheets.new)...");
          showStatusIndicator("Opening Google Sheets...");
          await sendToBackground({ action: "NAVIGATE_TAB", url: "https://sheets.new", newTab: true });

          // Polling hingga tab aktif ter-redirect ke docs.google.com/spreadsheets (maksimal 20 detik)
          let sheetsReady = false;
          for (let i = 0; i < 20; i++) {
            await new Promise(r => setTimeout(r, 1000));
            try {
              const tabs = await new Promise(resolve => chrome.tabs.query({ active: true, currentWindow: true }, resolve));
              if (tabs && tabs[0]?.url && tabs[0].url.includes("docs.google.com/spreadsheets")) {
                sheetsReady = true;
                appendLog(`✓ Google Sheets loaded: ${tabs[0].title || "Spreadsheet"}`);
                break;
              }
            } catch (_) {}
          }

          if (!sheetsReady) {
            throw new Error("Google Sheets tidak dapat dimuat dalam 20 detik. Periksa koneksi internet Anda.");
          }

          await new Promise(r => setTimeout(r, 3500));
        }

        const tableData = typeof parseMarkdownTable === "function" ? parseMarkdownTable(aiReply) : null;
        const isReplaceIntent = /(?:ganti|timpa|replace|hapus|ubah)/i.test(userPrompt) || isSheetsSite;

        let filledViaApi = false;
        const targetUrl = (pageUrl.includes("docs.google.com/spreadsheets") ? pageUrl : "");
        const sMatch = targetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        if (sMatch && sMatch[1] && tableData && typeof globalThis.PesatGWorkspaceMCPSkill !== "undefined") {
          try {
            const token = await globalThis.PesatGWorkspaceMCPSkill.getAuthToken();
            if (token) {
              appendLog("⚡ Memperbarui data tabel langsung via Google Sheets REST API v4...");
              showStatusIndicator("Memperbarui data di Google Sheets...");
              const apiRes = await executeAgentAction({
                action: "gworkspace_update_sheet_data",
                spreadsheetId: sMatch[1],
                rows: tableData,
                replace: isReplaceIntent,
                message: "Memperbarui data Google Sheets"
              });
              if (apiRes && apiRes.success) {
                filledViaApi = true;
                appendLog(`✅ ${apiRes.message || "Spreadsheet data modified via Google Sheets API!"}`);
              }
            }
          } catch (apiErr) {
            console.warn("GWorkspace REST API fallback to DOM:", apiErr);
          }
        }

        if (!filledViaApi) {
          showStatusIndicator("Filling table data directly into Google Sheets...");
          appendLog("📊 Filling rows & columns of data directly into Google Sheets...");

          const fillResult = await executeAgentAction({
            action: "fill_spreadsheet_grid",
            value: aiReply,
            tableData,
            replace: isReplaceIntent,
            message: "Mengisi data ke spreadsheet eksternal"
          });

          if (!fillResult.success) {
            appendLog(`⚠️ Cell fill warning: ${fillResult.error || "Failed to auto-fill cell"}`, "WARN");
          }
        }

        addMessageToCurrentSession("assistant", `### 📊 Data Berhasil Dibuat & Diisikan ke Google Sheets\n\n${aiReply}`, {
          skipClean: true,
          artifact
        });
      } else if (shouldAutoPasteDocs && isDocsSite && !isSocialThread && !isProductResearch && !isSpreadsheetTask && (
        isDocsTarget ||
        isDocsTableTask ||
        isDocsArticleTask ||
        isArticle ||
        /(?:tulis|buatkan|ketik|tempel|masukkan|isi|paragraf|artikel|draf|tabel|susun|ke docs|di docs)/i.test(userPrompt)
      )) {
        showStatusIndicator("Writing text directly to Google Docs / editor...");
        appendLog("📄 Writing text directly to the active Google Doc / sheet...");
        const cleanInsert = sanitizeDocInsertText(aiReply);
        const editorWrite = await executeAgentAction({ action: "paste_text", value: cleanInsert, message: "Menulis teks ke editor eksternal" });
        if (!editorWrite?.success) throw new Error(editorWrite?.error || "Penulisan editor gagal atau tidak disetujui.");
        addMessageToCurrentSession("assistant", `### 📝 Text Created & Written to Document\n\n${aiReply}`, {
          skipClean: true,
          artifact
        });
      } else if ((isSocialSite || userSocialFillIntent) && (isSocialThread || userSocialFillIntent)) {
        showStatusIndicator("Menempelkan draf ke postingan media sosial...");
        appendLog("📱 Pasting draft text into the active social media post...");
        const editorWrite = await executeAgentAction({ action: "post_social", text: aiReply, message: "Menulis draf ke media sosial" });
        if (!editorWrite?.success) throw new Error(editorWrite?.error || "Penulisan postingan gagal atau tidak disetujui.");
        addMessageToCurrentSession("assistant", `### 📱 Thread Media Sosial Berhasil Dibuat & Diisikan ke Postingan\n\n${aiReply}`, {
          skipClean: true,
          artifact
        });
      } else {
        const headerTitle = isSocialThread
          ? "### 📱 Thread Media Sosial Berhasil Dibuat"
          : (isProductResearch
              ? "### 📊 Laporan Riset Produk & Tabel Data (.CSV)"
              : (isArticle
                  ? "### 📝 Artikel Berhasil Dibuat"
                  : (isSummarize
                      ? (isSheetsSite ? "### 📊 Ringkasan Lembar Kerja Spreadsheet" : "### 📄 Ringkasan Halaman Web")
                      : "")));
        const formattedReply = headerTitle ? `${headerTitle}\n\n${aiReply}` : aiReply;
        addMessageToCurrentSession("assistant", formattedReply, { skipClean: true, artifact });
      }
      appendLog("✅ Answer delivered successfully.");
    } catch (err) {
      if (err.name === "AbortError" || shouldStopAgent) {
        appendLog("🛑 Analysis cancelled.");
      } else {
        appendLog(`Error: ${err.message}`, "ERROR");
        addMessageToCurrentSession("assistant", `❌ Error: ${err.message}`);
      }
    } finally {
      setAgentRunning(false);
      hideStatusIndicator();
      // Lepas penanda warna pada tab yang tadi dikerjakan.
      try { sendToBackground({ action: "CLEAR_ACTIVE_AGENT_TAB", tabId: workTabId }).catch(() => {}); } catch (_) {}
    }
  }

  // Alur khusus email: buat isi (formal/bebas) via AI bila perlu, lalu isi form Gmail & kirim/draf.
  async function runEmailFlow(goal, contextSources = []) {
    const emailParams = extractEmailParameters(goal);

    // Deteksi body eksplisit secara KETAT (hanya bila ada frasa "isi pesan/body/pesan ... :").
    // extractEmailParameters mengembalikan fallback = seluruh teks bila tak ada, jadi jangan dipakai mentah.
    const explicitBodyMatch = goal.match(/(?:isi\s+pesan(?:\s+email)?|pesan(?:\s+email)?|isi(?:\s+email)?|body)(?:\s+nya)?\s*[:=]\s*([\s\S]+)$/i)
      || goal.match(/(?:isi\s+pesan(?:\s+email)?|pesan(?:\s+email)?|isi(?:\s+email)?|body)(?:\s+nya)?\s+["'“`]([\s\S]+?)["'”`]\s*$/i);
    const explicitBody = explicitBodyMatch ? explicitBodyMatch[1].trim() : "";
    const hasExplicitBody = explicitBody.length > 0;

    // Jika pengguna tidak memberi body eksplisit, minta AI menyusun body (formal maupun bebas).
    let body = hasExplicitBody ? explicitBody : "";
    if (!hasExplicitBody) {
      const tone = /formal|resmi|profesional|bisnis/i.test(goal)
        ? "formal, profesional, dan sopan"
        : /santai|bebas|nonformal|akrab/i.test(goal)
          ? "santai, akrab, dan bebas"
          : "jelas dan sesuai konteks";
      showStatusIndicator("Composing email body...");
      appendLog(`✍️ Menyusun isi email (${tone})...`);
      const composePrompt = `Tulis HANYA isi/body sebuah email ${tone}.

[PERINTAH PENGGUNA]
${goal}

${emailParams.subject && emailParams.subject !== "Pesan Baru" ? `[SUBJEK]\n${emailParams.subject}\n` : ""}Aturan:
- Kembalikan HANYA teks isi email (tanpa To/Subject, tanpa tanda kutip pembungkus, tanpa penjelasan tambahan).
- Jangan mengarang penerima atau subjek.`;
      try {
        const generated = await callLLM("chat", composePrompt);
        if (generated && generated.trim().length > 0) body = generated.trim();
      } catch (e) {
        appendLog(`Failed to compose content via AI: ${e.message}`, "WARN");
      }
    }

    const sendNow = emailParams.sendNow === true;
    showStatusIndicator(sendNow ? "Mengisi & mengirim email..." : "Mengisi draf email di Gmail...");

    activeTask.plan = [{
      id: "step-1",
      description: sendNow ? `Kirim email ke ${emailParams.to || "penerima"}` : `Susun draf email ke ${emailParams.to || "penerima"}`,
      status: "in_progress",
      kind: "act", dependencies: [], tool: "send_email", inputs: {}, successCriteria: [],
      sideEffect: sendNow ? "external-send" : "draft", risk: sendNow ? "high" : "low", maxAttempts: 2
    }];
    activeTask.status = "EXECUTING";
    refreshTaskCard();

    const execRes = await executeAgentAction({
      action: "send_email",
      to: emailParams.to,
      subject: emailParams.subject,
      body,
      sendNow
    });

    if (execRes && execRes.success) {
      (activeTask.plan || []).forEach(s => { s.status = "done"; });
      const summary = `### 📧 ${sendNow ? "Email Terkirim" : "Draf Email Siap"}\n\n` +
        `**Kepada:** ${emailParams.to || "(belum diisi)"}\n` +
        `**Subjek:** ${emailParams.subject}\n\n${body}`;
      addMessageToCurrentSession("assistant", summary, { skipClean: true });
      await finalizeTask("done", execRes.message || (sendNow ? "Email berhasil dikirim." : "Draf email berhasil disusun di Gmail."));
    } else {
      await finalizeTask("error", execRes?.error || execRes?.message || "Gagal mengisi formulir email Gmail.");
    }
  }

  async function startTask(goal, contextSources = []) {
    setAgentRunning(true);
    showStatusIndicator();
    appendLog(`Memulai task: "${goal}" (${contextSources.length} konteks terlampir)`);

    // Tandai tab aktif sebagai "sedang dikerjakan agent" (indikator visual ala Comet)
    let startTabId = null;
    try {
      const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
      startTabId = activeTabs && activeTabs[0] ? activeTabs[0].id : null;
      sendToBackground({ action: "SET_ACTIVE_AGENT_TAB", tabId: startTabId }).catch(() => {});
    } catch (_) {
      sendToBackground({ action: "SET_ACTIVE_AGENT_TAB" }).catch(() => {});
    }

    activeTask = newTask(goal, contextSources);
    // Simpan tab kerja agar finalizeTask bisa membersihkan border dari tab yang benar.
    activeTask.workTabId = startTabId;
    taskCardMsgIndex = -1;
    await persistTask();

    try {
      // 1. Ambil konten teks dari seluruh tab referensi di latar belakang (tanpa gonta-ganti tab fisik)
      for (const src of (contextSources || [])) {
        if (src.type === "BrowserTab" && (src.metadata?.tabId || src.tabId)) {
          const targetTabId = src.metadata?.tabId || src.tabId;
          try {
            const tabRes = await sendToBackground({
              action: "GET_READABLE_TEXT",
              tabId: targetTabId
            });
	            if (tabRes && tabRes.text && tabRes.text.length > 20) {
	              src.content = tabRes.text;
	              src.metadata = src.metadata || {};
	              src.metadata.extractedText = tabRes.text.slice(0, 6000);
		              const subtabMatch = tabRes.text.match(/Subtab Aktif Saat Ini:\s*"([^"]+)"/i);
		              const subtabLabel = subtabMatch ? ` [Subtab: "${subtabMatch[1]}"]` : "";
		              appendLog(`📖 Reference "${src.title || src.name}" extracted in the background (${src.metadata.extractedText.length} characters)${subtabLabel}.`);
		            }
	          } catch (e) {}
	        }
	      }

	      // 1.4. Cek apakah ini tugas pengecekan peringkat SERP Google multi-halaman
	      const serpParams = parseSerpRankingParams(goal);
	      if (serpParams) {
	        await runSerpRankingFlow(goal, serpParams);
	        return;
	      }

	      // 1.4.0. FAST PATH EMAIL: buat/isi/kirim email ditangani lebih dulu sebelum routing analisis/draf/form.
	      if (detectEmailIntent(goal)) {
	        appendLog("📧 Email instruction detected. Routing to Email Automation Engine...");
	        await runEmailFlow(goal, contextSources);
	        return;
	      }

	      // 1.4.1. FAST LOOKUP PATH: "cek apakah ada X di [platform]" ══
	      // Diprioritaskan SEBELUM gate analisis agar frasa "cek ... apakah ..." tidak
	      // ter-shadow oleh runAnalysisFlow (yang hanya membaca tab aktif, bukan membuka
	      // platform). Buka hasil pencarian → tunggu DOM stabil → jawab 1x chat berbasis bukti.
	      const lookupIntent = globalThis.PesatAgentEngine?.parseLookupIntent?.(goal);
	      if (lookupIntent && !shouldStopAgent) {
	        showStatusIndicator(`Checking ${lookupIntent.platform} for "${lookupIntent.query}"...`);
	        appendLog(`⚡ Fast lookup: searching ${lookupIntent.platform} for "${lookupIntent.query}".`);
	        await navigateToUrl(lookupIntent.searchUrl);
	        try {
	          await sendToContentScript({ type: "WAIT_FOR_DOM_STABLE", maxWaitMs: 6000, stableWindowMs: 600 });
	        } catch (_) {
	          await new Promise(r => setTimeout(r, 1500));
	        }
	        const lookupScan = await scanPage(false, "lookup");
	        const subjectLabel = lookupIntent.platform === "youtube" ? "channel" : "akun/profil";
	        const evidence = [
	          (lookupScan.reducedDOM || "").split("\n").slice(0, 80).join("\n"),
	          (lookupScan.pageContent || "").slice(0, 4000)
	        ].filter(Boolean).join("\n");
	        const lookupPrompt = `Anda adalah asisten yang memeriksa hasil pencarian. Tentukan apakah ADA ${subjectLabel} bernama "${lookupIntent.query}" di ${lookupIntent.platform} berdasarkan BUKTI di bawah.\n\n[HALAMAN]\nJudul: ${lookupScan.title || ""}\nURL: ${lookupScan.url || ""}\n\n[BUKTI HASIL PENCARIAN]\n${evidence || "(tidak ada bukti yang terbaca)"}\n\nAturan jawaban (Bahasa Indonesia, singkat):\n- Jika bukti memuat nama ${subjectLabel} yang cocok: jawab "ADA" dan sebutkan nama/link.\n- Jika bukti jelas tidak memuatnya: jawab "TIDAK ADA".\n- Jika bukti tidak cukup/kosong: jawab "Tidak dapat memastikan" dan jelaskan singkat. DILARANG mengarang.`;
	        let lookupAnswer = "";
	        try {
	          lookupAnswer = await callLLM("chat", lookupPrompt);
	        } catch (err) {
	          appendLog(`Fast lookup answer error: ${err.message}`, "WARN");
	          lookupAnswer = `Saya sudah membuka hasil pencarian ${lookupIntent.platform} untuk "${lookupIntent.query}", tetapi gagal menganalisis halaman: ${err.message}`;
	        }
	        addMessageToCurrentSession("assistant", String(lookupAnswer || "").trim() || `Tidak dapat memastikan keberadaan "${lookupIntent.query}" di ${lookupIntent.platform}.`);
	        await finalizeTask("done", `Pencarian "${lookupIntent.query}" di ${lookupIntent.platform} selesai.`);
	        return;
	      }

	      // 1.5. Cek apakah ini instruksi analisis, penjelasan, pembuatan draf, atau perangkuman (tanpa aksi manipulasi fisik)
      const isBrowseAndSearchGoal = /(?:buka|kunjungi|open|go\s*to|akses|ke)\s+.+\s+(?:dan|lalu|kemudian|setelah\s+itu)\s+(?:cari|search|temukan|carikan|riset)/i.test(goal) ||
        /(?:cari|search|temukan|carikan|riset)\s+.+\s+(?:di|pada|ke)\s+[a-zA-Z0-9.-]+/i.test(goal) ||
        /(?:cari|search|temukan|carikan|riset)\s+(?:berita|info|informasi|artikel|tentang)\s+.+/i.test(goal);
      const isSocialActionInGoal = /(?:posting|post|tweet|unggah|publikasikan|komposer|tempelkan.*(?:twitter|x|threads|medsos)|buka\s+komposer|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos))/i.test(goal);
      const isFormFillingActionInGoal = /(?:isi\s+(?:seluruh\s+|semua\s+)?(?:form|formulir|field|kolom|data)|autofill)/i.test(goal);
      const isDraftingOrRewritingGoal = /(?:draft|draf|berita|artikel|konten|surat|paragraf|naskah|tweet|thread|postingan)\b/i.test(goal) &&
        !/(?:posting\s+ke|post\s+ke|kirim\s+ke|upload|unggah\s+ke|buka\s+komposer|isi\s+form|autofill|isi\s+(?:di|ke)\s+(?:threads|x|twitter|linkedin|medsos))/i.test(goal) &&
        !((/(?:cari|search|riset)/i.test(goal)) && /[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(goal)) &&
        !isBrowseAndSearchGoal;

      const isAnalysisOrSummaryGoal = (isDraftingOrRewritingGoal && !isBrowseAndSearchGoal) || (!isSocialActionInGoal && !isFormFillingActionInGoal && !isBrowseAndSearchGoal && (
        /(?:rangkum|ringkas|summarize|ringkasan|rangkuman|intisari|poin\s+penting)\b/i.test(goal) ||
        /(?:^|\b)(?:analisa|analisis|analyze|analysis|audit|review|tinjau|bedah|evaluasi|periksa|cek|riset)\b/i.test(goal) ||
        /(?:^|\b)(?:gimana|gmn|bagaimana|bgm|apa|apakah|kenapa|mengapa|siapa|dimana|kapan|berapa|how|what|why|where|when|which|fix|cara|solusi|perbaiki|remediasi|mengatasi|jelaskan|terangkan|bahas|ulas|kode|contoh|panduan|langkah|rekomendasi)\b/i.test(goal) ||
        /\?/.test(goal)
      ) && !/(?:klik|click|isi\s+form|login|register|checkout|pesan|scroll|ketik\s+di|input\s+ke|centang|select|tekan)/i.test(goal));

      if (isAnalysisOrSummaryGoal) {
							        appendLog("🔍 Routing to Intelligence & Analysis Engine...");
        setAgentRunning(false);
        if (activeTask) {
          activeTask.status = "COMPLETED";
          clearPersistedTask();
          activeTask = null;
        }
        await runAnalysisFlow(goal, contextSources);
        return;
      }

      // 2. Cek tab aktif saat ini & tentukan apakah perlu switch tab
      const isSocialPostingGoal = /(?:posting|post|tweet|unggah|publikasikan)\s+(?:ke\s+)?(?:x(?:\.com)?|twitter|threads(?:\.net|\.com)?|linkedin|medsos|media sosial)/i.test(goal) ||
                                  /(?:coba\s+)?posting\s+(?:tweet|utas|thread)/i.test(goal) ||
                                  /(?:posting|post)\s+(?:langsung\s+)?(?:di|ke)\s+(?:threads|x|twitter|linkedin)/i.test(goal) ||
                                  /(?:buka\s+komposer|komposer\s+(?:twitter|x|threads)|tempelkan.*(?:twitter|x|threads|medsos))/i.test(goal) ||
                                  /(?:isi\s+(?:di|ke)|buat.*dan\s+isi\s+(?:di|ke)|tempel.*(?:di|ke))\s*(?:threads|x|twitter|linkedin|medsos)/i.test(goal);

      const isCopywritingTask = !isSocialPostingGoal && (
        /(copywriting|buatkan\s+(tulisan|artikel|konten|copy|penawaran|paragraf)|tulis\s+(copywriting|artikel|surat|penawaran|email|paragraf)|draft\s+|buat\s+(artikel|surat|email|copy|paragraf))/i.test(goal) ||
        /(?:tulis|ketik|buat|isi)\s+(?:\d+\s+)?paragraf/i.test(goal) ||
        /(?:tabel|table|data penjualan)/i.test(goal)
      );
      let activeTabInfo = null;
      try {
        const at = await chrome.tabs.query({ active: true, currentWindow: true });
        if (at && at[0]) activeTabInfo = at[0];
      } catch (e) {}

      const isEditorTab = (t) => t && (
        /docs\.google\.com/i.test(t.url || "") ||
        /word\.office\.com/i.test(t.url || "") ||
        /notion\.so/i.test(t.url || "") ||
        /medium\.com\/new-story/i.test(t.url || "") ||
        /editor|dokumen/i.test(t.title || "")
      );

      const targetEditorSource = (contextSources || []).find(s => s.type === "BrowserTab" && isEditorTab(s.metadata));
      const targetOtherSource = (contextSources || []).find(s => s.type === "BrowserTab" && s.metadata?.tabId);

      if (storedSettings.autoPasteDocs && isCopywritingTask && isEditorTab(activeTabInfo)) {
	        appendLog(`📝 Document editor tab (${activeTabInfo.title}) active. Composing draft and writing directly to the document...`);
        showStatusIndicator("Composing text & writing to Google Docs...");
        const aiText = await callLLM("chat", `Tolong tuliskan konten/teks berikut secara lengkap, mendalam, dan rapi sesuai instruksi:\n\n[PERINTAH]\n${goal}\n\n[KONTEKS DOKUMEN]\nJudul: ${activeTabInfo.title || ""}\nURL: ${activeTabInfo.url || ""}`);
        if (aiText) {
          const writeResult = await executeAgentAction({ action: "paste_text", value: aiText, message: "Menulis konten ke dokumen eksternal" });
          if (!writeResult?.success) throw new Error(writeResult?.error || "Penulisan dokumen tidak disetujui atau gagal.");
          const artifact = {
            artifactType: "doc",
            name: `Draf-${(goal || "Dokumen").slice(0, 24).replace(/[^a-zA-Z0-9]/g, "_")}.doc`,
            content: aiText
          };
          addMessageToCurrentSession("assistant", `### 📝 Text Written to Document\n\n${aiText}`, {
            skipClean: true,
            artifact
          });
          await finalizeTask("done", "✅ Teks berhasil dituliskan langsung ke lembar kerja dokumen.");
          return;
        }
      } else if (!isSocialPostingGoal && targetEditorSource && targetEditorSource.metadata?.tabId) {
        showStatusIndicator();
        appendLog(`🔄 Switching to editor tab: ${targetEditorSource.name} (tabId: ${targetEditorSource.metadata.tabId})`);
        await sendToBackground({ action: "SWITCH_TAB", tabId: targetEditorSource.metadata.tabId });
        await new Promise(r => setTimeout(r, 600));
      } else if (!isCopywritingTask && !isSocialPostingGoal && targetOtherSource && targetOtherSource.metadata?.tabId) {
        showStatusIndicator();
        appendLog(`🔄 Automatically switching to target tab: ${targetOtherSource.name} (tabId: ${targetOtherSource.metadata.tabId})`);
        await sendToBackground({ action: "SWITCH_TAB", tabId: targetOtherSource.metadata.tabId });
        await new Promise(r => setTimeout(r, 600));
        sendToContentScript({
          type: "LOCK_PAGE",
          message: `Tab ${targetOtherSource.name} sedang dikontrol oleh Pesat AI Agent...`
        }).catch(() => {});
      }

      // ══ FAST PATH FOR POSTING DRAFT TO SOCIAL MEDIA (X / Twitter, Threads, LinkedIn) ══
      if (isSocialPostingGoal) {
        const targetPlatform = detectTargetSocialPlatform(goal, activeTabInfo?.url || "");
        appendLog(`📱 Detected post instruction to ${targetPlatform.name}...`);
        showStatusIndicator(`Mempersiapkan materi postingan untuk ${targetPlatform.name}...`);

        let draftReferenceText = "";
        for (const s of (contextSources || [])) {
          const txt = s.content || s.metadata?.extractedText || "";
          if (txt && txt.length > 30) {
            draftReferenceText += `\n[SUMBER KONTEN DARI ${s.name || s.title}]:\n${txt}\n`;
          }
        }

        if (!draftReferenceText && activeTabInfo && !targetPlatform.domainCheck.test(activeTabInfo.url || "")) {
          try {
            const curRes = await sendToContentScript({ type: "GET_READABLE_TEXT" });
            if (curRes && curRes.text) draftReferenceText = curRes.text;
          } catch (_) {}
        }

        const tweetExtractorPrompt = `Tolong ekstrak atau susun teks postingan untuk platform ${targetPlatform.name} persis sesuai permintaan pengguna di bawah.

[PERINTAH PENGGUNA]:
${goal}

[REFERENSI DRAF DOKUMEN / KONTEN]:
${draftReferenceText || "(Gunakan instruksi pengguna langsung jika teks sudah tertera di perintah)"}

ATURAN KETAT:
1. Kembalikan HANYA teks postingan / tweet / thread yang diminta (misal jika diminta tweet 1 sampai 3, ekstrak poin-poin tersebut secara rapi).
2. DILARANG menambahkan kalimat pembuka atau penutup robotik (seperti "Tentu...", "Berikut drafnya:").
3. Hapus nomor label seperti "#### Tweet 1", "Tweet 1 (Hook Utama)", atau awalan quote '>', sajikan teks murni yang siap diposting langsung.
4. Berikan pemisah baris ganda yang rapi antar-paragraf atau antar-utas postingan.`;

        const extractedPostText = await callLLM("chat", tweetExtractorPrompt);
        if (extractedPostText && extractedPostText.trim().length > 5) {
          appendLog(`🚀 Opening ${targetPlatform.name} and filling the post (${extractedPostText.trim().length} characters)...`);
          showStatusIndicator(`Membuka ${targetPlatform.name} & mengisi postingan...`);

          const socialRes = await executeAgentAction({
            action: "post_social",
            platform: targetPlatform.platform,
            text: extractedPostText.trim(),
            sendNow: /(?:langsung posting|langsung post|langsung tweet|auto post|publish)/i.test(goal)
          });

          if (socialRes && socialRes.success) {
            addMessageToCurrentSession("assistant", `### 📱 Postingan ${targetPlatform.name} Berhasil Disiapkan\n\n${extractedPostText.trim()}`);
            await finalizeTask("done", `✅ Postingan berhasil disiapkan dan diisikan ke ${targetPlatform.name}.`);
            return;
          } else {
            throw new Error(socialRes?.error || `Gagal mengisi komposer ${targetPlatform.name}.`);
          }
        }
      }

				      // ══ FAST PATH FOR END-TO-END AUTOMATIONS (Spreadsheet, Docs, Email, & Social) ══
					      let activeTabForGoal = null;
					      try {
					        const tabs = await new Promise(r => chrome.tabs.query({ active: true, currentWindow: true }, r));
					        if (tabs && tabs[0]) activeTabForGoal = tabs[0];
					      } catch (_) {}
						      const goalTabUrl = activeTabForGoal?.url || "";
						      const isDocsSiteGoal = (goalTabUrl.includes("docs.google.com/document") || goalTabUrl.includes("word.office.com")) && !goalTabUrl.includes("/spreadsheets");
						      const isSheetsSiteGoal = goalTabUrl.includes("docs.google.com/spreadsheets") || goalTabUrl.includes("excel.office.com");

								      // 1.4.1. Cek apakah ini tugas penggantian kata presisi di dokumen
								      const wordRepParams = parseWordReplacementParams(goal);
								      if (wordRepParams && (isDocsSiteGoal || /(?:gdocs|docs|google\s+docs|dokumen)/i.test(goal))) {
								        setAgentRunning(false);
								        if (activeTask) {
								          activeTask.status = "COMPLETED";
								          clearPersistedTask();
								          activeTask = null;
								        }
								        await runWordReplacementFlow(goal, wordRepParams);
								        return;
								      }

								      // 1.4.1b. Cek apakah ini tugas penulisan kata langsung di dokumen (Feedback Mas Alfu #1)
								      const directTypingInGoal = parseDirectDocTypingParams(goal);
								      if (directTypingInGoal && (isDocsSiteGoal || /(?:gdocs|docs|google\s+docs|dokumen)/i.test(goal))) {
								        setAgentRunning(false);
								        if (activeTask) {
								          activeTask.status = "COMPLETED";
								          clearPersistedTask();
								          activeTask = null;
								        }
								        await runDirectDocTypingFlow(goal, directTypingInGoal);
								        return;
								      }

								      // 1.4.1c. Cek apakah ini tugas pembukaan tab baru langsung (Feedback Mas Alfu #2)
								      const newTabInGoal = parseNewTabIntent(goal);
								      if (newTabInGoal && !/(?:lalu|kemudian|setelah\s+itu|kemudian\s+cari|dan\s+(?:rangkum|ketik|isi|paste))/i.test(goal)) {
								        setAgentRunning(false);
								        if (activeTask) {
								          activeTask.status = "COMPLETED";
								          clearPersistedTask();
								          activeTask = null;
								        }
								        await runNewTabFlow(goal, newTabInGoal);
								        return;
								      }

							      // 1.4.2. Cek apakah ini tugas pemrosesan prompt ke Google Docs (cross-tab AI to Docs)
							      if (isPromptToDocsIntent(goal)) {
							        setAgentRunning(false);
							        if (activeTask) {
							          activeTask.status = "COMPLETED";
							          clearPersistedTask();
							          activeTask = null;
							        }
							        await runPromptToDocsFlow(goal);
							        return;
							      }

							      const isMultiStepGoal = /(?:lalu|kemudian|setelah\s+itu|\bthen\b|setelahnya|dan\s+(?:buka|paste|tempel|masukkan|kirim)|(?:buka|kunjungi).*(?:lalu|kemudian|setelah|paste|tempel))/i.test(goal);

						      const isDocsGoal = isDocsSiteGoal || /(?:(?:google|goole|g)\s*docs?|docs\.new|docs\.google\.com|gdocs?|(?:buka|ke|di|dalam|pada|simpan\s+ke|isi\s+ke|masukkan\s+ke|tulis\s+ke)\s+(?:(?:google|goole|g)\s*)?docs?|(?:google|goole)\s*dokumen|lembar\s*kerja\s*dokumen|editor\s*dokumen)/i.test(goal);
						      if (isDocsGoal && !isMultiStepGoal && !/(?:spreadsheet|sheets\.new|google sheets?)/i.test(goal)) {
					        appendLog("📄 Routing to Document Writing Engine (Google Docs)...");
					        setAgentRunning(false);
					        if (activeTask) {
					          activeTask.status = "COMPLETED";
					          clearPersistedTask();
					          activeTask = null;
					        }
					        await runAnalysisFlow(goal, contextSources);
					        return;
					      }

						      const isSpreadsheetGoal = isSheetsSiteGoal || /(?:spreadsheet|google sheets?|sheets\.new|ke dalam spreadsheet|ke spreadsheet|di spreadsheet|isi spreadsheet|tabel spreadsheet|buatkan tabel|buat tabel|tabel komparasi|tabel data|data penjualan)/i.test(goal);
						      if (isSpreadsheetGoal) {
						        appendLog("📊 Routing to Spreadsheet Automation Engine...");
						        setAgentRunning(false);
						        if (activeTask) {
						          activeTask.status = "COMPLETED";
						          clearPersistedTask();
						          activeTask = null;
						        }
						        await runAnalysisFlow(goal, contextSources);
						        return;
						      }

							      const isGeneralAnalysisGoal = (
							        /(?:^|\b)(?:analisa|analisis|analyze|analysis|audit|review|tinjau|bedah|evaluasi|periksa|cek|riset)\b/i.test(goal) ||
							        /(?:^|\b)(?:gimana|gmn|bagaimana|bgm|apa|apakah|kenapa|mengapa|siapa|dimana|kapan|berapa|how|what|why|where|when|which|fix|cara|solusi|perbaiki|remediasi|mengatasi|jelaskan|terangkan|bahas|ulas|kode|contoh|panduan|langkah|rekomendasi)\b/i.test(goal) ||
							        /\?/.test(goal)
							      ) && !/(?:klik|click|isi\s+form|login|register|checkout|pesan|scroll|ketik|input|buka\s+https?:\/\/)/i.test(goal);
							      if (isGeneralAnalysisGoal) {
							        appendLog("🔍 Routing to Intelligence & Analysis Engine...");
							        setAgentRunning(false);
							        if (activeTask) {
							          activeTask.status = "COMPLETED";
							          clearPersistedTask();
							          activeTask = null;
							        }
							        await runAnalysisFlow(goal, contextSources);
							        return;
							      }

	      // ══ FAST PATH FOR DIRECT NAVIGATION (Single clean step, no noisy ReAct loops) ══
	      const directNavRegex = /^(?:tolong\s+|mohon\s+)?(?:buka|kunjungi|open|go\s*to|akses)\s+(?:website\s+|web\s+|situs\s+|halaman\s+|url\s+)?([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?|https?:\/\/[^\s]+)\s*$/i;
	      const navMatch = goal.trim().match(directNavRegex);
	      if (navMatch) {
	        let dest = navMatch[1].trim();
	        if (!dest.startsWith("http://") && !dest.startsWith("https://")) {
	          dest = "https://" + dest;
	        }
		        showStatusIndicator(`Membuka ${dest}...`);
		        appendLog(`🌐 Membuka langsung situs: ${dest}`);
		        const navRes = await navigateToUrl(dest);
		        if (navRes && navRes.success !== false) {
		          await new Promise(r => setTimeout(r, 1200));
		          addMessageToCurrentSession("assistant", `✅ Berhasil membuka [${dest}](${dest})`);
		          await finalizeTask("done", `✅ Berhasil membuka ${dest}`);
		        } else {
		        addMessageToCurrentSession("assistant", `❌ Failed to open ${dest}: ${navRes?.error || "Tab navigation failed"}`);
		          await finalizeTask("error", `Gagal membuka ${dest}`);
		        }
		        return;
		      }

				      // ══ FAST PATH FOR FORM AUTO-FILL (Direct credential & field filling) ══
				      const hasEmailCred = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i.test(goal);
				      const isFormFillIntent = (
				        hasEmailCred &&
				        /(?:isi|masukkan|ketik|input|autofill|login|sign\s*in|masuk|daftar|akun|password|sandi)/i.test(goal)
				      ) || (
				        /(?:^(?:tolong\s+|mohon\s+)?(?:isi|masukkan|ketik|input|autofill)\b)/i.test(goal) &&
				        /(?:email|password|sandi|user|nama|telepon|alamat|login|akun|form|formulir)/i.test(goal)
				      ) || /(?:isi\s+(?:seluruh\s+|semua\s+)?(?:form|formulir|field|kolom|data))/i.test(goal);

				      if (isFormFillIntent) {
				        const extractedFields = [];

				        // 1. Email
				        const emailMatch = goal.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
				        if (emailMatch) {
				          extractedFields.push({ identifier: "email", value: emailMatch[1] });
				        }

				        // 2. Password
				        const passMatch = goal.match(/(?:password|pass|sandi|kata sandi)\s*(?:login\s*ini)?\s*(?:dengan|adalah|:)?\s*([^\s,.]+)/i);
				        if (passMatch && !passMatch[1].includes("@")) {
				          extractedFields.push({ identifier: "password", value: passMatch[1].trim().replace(/[.,;:]+$/, "") });
				        }

				        // 3. Nama (First & Last name)
				        const nameMatch = goal.match(/(?:nama|name)\s*(?:lengkap)?\s*(?::|adalah|=)?\s*([A-Za-z]+(?:\s+[A-Za-z]+)*)/i);
				        if (nameMatch) {
				          const fullVal = nameMatch[1].trim();
				          extractedFields.push({ identifier: "name", value: fullVal });
				          const parts = fullVal.split(/\s+/);
				          if (parts.length >= 2) {
				            extractedFields.push({ identifier: "firstName", value: parts[0] });
				            extractedFields.push({ identifier: "lastName", value: parts.slice(1).join(" ") });
				          }
				        }

				        // 4. Gender
				        const genderMatch = goal.match(/(?:gender|jenis kelamin|sex)\s*(?::|adalah|=)?\s*(Male|Female|Pria|Wanita|Laki-laki|Perempuan|Other)/i);
				        if (genderMatch) {
				          extractedFields.push({ identifier: "gender", value: genderMatch[1].trim() });
				        }

				        // 5. HP / Telepon / Mobile
				        const phoneMatch = goal.match(/(?:hp|handphone|ponsel|telp|telepon|mobile|phone|no(?:\.|\s+)?hp)\s*(?::|adalah|=)?\s*(\+?[0-9\s-]{8,16})/i);
				        if (phoneMatch) {
				          extractedFields.push({ identifier: "mobile", value: phoneMatch[1].trim().replace(/\D/g, "") });
				        }

				        // 6. Hobi / Hobbies
				        const hobbyMatch = goal.match(/(?:hobi|hobby|hobbies)\s*(?::|adalah|=)?\s*([A-Za-z0-9\s,&]+?)(?=,\s*[a-zA-Z]+\s*[:=]|,\s*alamat|\.|$)/i);
				        if (hobbyMatch) {
				          extractedFields.push({ identifier: "hobbies", value: hobbyMatch[1].trim() });
				        }

					        // 7. Alamat / Address
					        const addressMatch = goal.match(/(?:alamat|address)\s*(?::|adalah|=)?\s*([\s\S]+?)(?=\s*\.\s*(?:jangan|tanpa|no\s+submit|submit)|\s*,\s*(?:jangan|tanpa)|$)/i);
					        if (addressMatch) {
					          extractedFields.push({ identifier: "address", value: addressMatch[1].trim() });
					        }

				        if (extractedFields.length > 0) {
				          const shouldSubmit = !/(?:jangan submit|tanpa submit|don't submit|no submit)/i.test(goal) && /(?:login|masuk|sign\s*in|submit|kirim)/i.test(goal);
				          showStatusIndicator("Filling web form...");
				          appendLog(`📝 Filling ${extractedFields.length} form field(s) automatically${shouldSubmit ? " and pressing submit..." : "..."}`);
					          const fillRes = await executeAgentAction({
					            action: "autofill_form_batch",
					            fields: extractedFields,
					            submitAfter: shouldSubmit,
					            message: shouldSubmit ? "Mengisi dan mengirim formulir" : "Mengisi field formulir di peramban"
					          });

				          if (fillRes && fillRes.success && fillRes.filledCount > 0) {
				            const summaryStr = extractedFields.map(f => `${f.identifier}: ${f.value.includes("@") ? f.value : (f.identifier === "password" ? "••••••••" : f.value)}`).join(", ");
				            addMessageToCurrentSession("assistant", `✅ Berhasil mengisi formulir (${fillRes.filledCount} field terisi: ${summaryStr})${shouldSubmit ? " dan menekan tombol Submit." : "."}`);

				            const hasFollowUp = /(?:setelah itu|lalu|kemudian|selanjutnya)\s+(.+)/i.test(goal);
				            if (!hasFollowUp) {
				              await finalizeTask("done", `Berhasil mengisi formulir web (${fillRes.filledCount} field).`);
				              return;
				            } else {
				              appendLog("⏳ Waiting for form processing (1.8s) to handle the follow-up instruction...");
				              await new Promise(r => setTimeout(r, 1800));
				            }
				          }
				        }
				      }

		      // ══ PRE-EXECUTION GATE: THINK & PLAN DULU, KALAU RAGU INTERVIEW USER ══
		      const isSearchIntent = /^(?:tolong\s+|mohon\s+)?(?:cari|search|temukan|carikan)\s+(.+)/i.test(goal.trim());
		      const currentUrl = activeTabInfo?.url || "";
		      const isContentSiteActive = currentUrl && !/^(?:chrome|about|edge):/i.test(currentUrl) && !/google\.com|bing\.com|duckduckgo\.com/i.test(currentUrl);

		      if (isSearchIntent && globalThis.__PESAT_ENABLE_WEB_SEARCH__ === false) {
	        addMessageToCurrentSession("assistant", "🔎 **Live Web Search is disabled.** Enable it in Settings → *Live Web Search & Sources* to search the web.");
	        await finalizeTask("done", "Web search disabled by user.");
	        return;
	      }

	      if (isSearchIntent && isContentSiteActive) {
		        let hostName = "";
		        try {
		          hostName = new URL(currentUrl).hostname.replace(/^www\./i, "");
		        } catch (_) {}

		        const rawSearchQuery = goal.trim()
		          .replace(/^(?:tolong\s+|mohon\s+)?(?:cari|search|temukan|carikan)\s+/i, "")
		          .replace(/(?:dan\s+)?(?:kasih\s+tau|beritahu|tampilkan|bacakan).*$/i, "")
		          .trim();

		        if (hostName && rawSearchQuery && !/di google/i.test(goal)) {
		          appendLog(`🤔 Mendeteksi ambiguitas konteks pencarian antara ${hostName} vs Google Search. Mewawancarai pengguna...`);
		          const userChoice = await requestAskUser(
		            `Anda saat ini sedang membuka **${hostName}**.\nDi mana Anda ingin mencari berita/informasi tentang "**${rawSearchQuery}**"?`,
		            [`🔍 Cari di ${hostName}`, `🌐 Cari di Google Search`]
		          );

		          if (shouldStopAgent || !userChoice) {
		            await finalizeTask("cancelled", "⛔ Tugas dibatalkan.");
		            return;
		          }

		          if (userChoice.includes("Google Search")) {
		            const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(rawSearchQuery)}`;
		            showStatusIndicator(`Mencari "${rawSearchQuery}" di Google...`);
		            await navigateToUrl(googleUrl);
		            await new Promise(r => setTimeout(r, 1200));
		            addMessageToCurrentSession("assistant", `🔍 Opened Google search for: **${rawSearchQuery}**`);
		            await finalizeTask("done", `Pencarian Google selesai.`);
		            return;
		          } else {
		            showStatusIndicator(`Mencari "${rawSearchQuery}" di ${hostName}...`);
		            appendLog(`🔎 Mencoba mencari "${rawSearchQuery}" di ${hostName}...`);
		            const siteSearchUrl = `https://${hostName}/search?q=${encodeURIComponent(rawSearchQuery)}`;
		            await navigateToUrl(siteSearchUrl);
		            await new Promise(r => setTimeout(r, 1500));
		            addMessageToCurrentSession("assistant", `🔍 Opened search results on **${hostName}** for: **${rawSearchQuery}**`);
		            await finalizeTask("done", `Pencarian di ${hostName} selesai.`);
		            return;
		          }
		        }
		      }

      const fastAction = tryParseNaturalLanguageActions("", goal);
      if (fastAction && (fastAction.action === "send_email" || fastAction.action === "post_social")) {
        const steps = fastAction.planner?.steps || [
          `1. Membuka formulir target`,
          `2. Memasukkan data dan teks pesan`,
          `3. Menyelesaikan pengisian formulir`
        ];
        activeTask.plan = steps.map((desc, idx) => ({
          id: idx + 1,
          description: desc,
          status: idx === 0 ? "in_progress" : "pending"
        }));
        activeTask.currentSubtask = 1;
        activeTask.status = "EXECUTING";
        refreshTaskCard();
        await persistTask();

	        appendLog(`🚀 Executing direct automation: ${fastAction.message || fastAction.action}`);
        const execRes = await executeAgentAction(fastAction);
        if (execRes && execRes.success) {
          (activeTask.plan || []).forEach(s => s.status = "done");
          refreshTaskCard();
          await finalizeTask("done", execRes.message || "Task completed successfully.");
          return;
        }
      }

      // Initial planner hanya untuk tugas kompleks; direct task tetap tanpa round-trip tambahan.
      const usePlanner = globalThis.PesatAgentEngine?.shouldUsePlanner?.(goal, contextSources) === true;
      if (usePlanner) {
        showStatusIndicator("Analyzing...");
        const availableTools = getAvailableAgentTools();
        const toolsLine = availableTools.map(t => t.function?.name).filter(Boolean).join(", ");
        let validated = null;
        let lastErrors = "";
        for (let attempt = 1; attempt <= 2; attempt++) {
          const plannerPrompt = attempt === 1
            ? `Susun rencana eksekusi tervalidasi untuk tujuan berikut:\n${goal}\n\nTool tersedia: ${toolsLine}`
            : `Rencana sebelumnya ditolak karena: ${lastErrors}\nPerbaiki dan susun ulang rencana eksekusi tervalidasi untuk tujuan berikut:\n${goal}\n\nTool tersedia: ${toolsLine}`;
          const plannerReply = await callLLM("plan", plannerPrompt);
          const plannerData = globalThis.PesatAgentEngine.parseStrictJSON(String(plannerReply), "rencana");
          validated = globalThis.PesatAgentEngine.validatePlan(plannerData, {
            availableTools,
            maxSteps: CFG.MAX_PLAN_STEPS || 10,
            taskRisk: activeTask?.risk || "high"
          });
          if (validated.valid) break;
          lastErrors = (validated.errors || []).join("; ");
          appendLog(`⚠️ Plan attempt ${attempt} rejected: ${lastErrors}`, "WARN");
        }
        if (!validated || !validated.valid) throw Object.assign(new Error(`Rencana ditolak: ${lastErrors}`), { code: "INVALID_INPUT" });
        activeTask.plan = validated.plan;
        if (currentAgentMode === "planning") {
          const approval = await requestAskUser("Rencana tindakan siap dijalankan. Lanjutkan?", ["Lanjutkan", "Batalkan"]);
          if (!approval || approval === "Batalkan") {
            await finalizeTask("cancelled", "Tugas dibatalkan sebelum eksekusi.");
            return;
          }
        }
      } else {
        // ponytail: satu langkah menjaga latency task sederhana; planner dipakai saat classifier mendeteksi kompleksitas.
        activeTask.plan = [{
          id: "step-1", objective: goal.substring(0, 500), description: goal.substring(0, 500),
          kind: "act", dependencies: [], tool: null, inputs: {}, successCriteria: [],
          sideEffect: "none", risk: activeTask?.risk || "low", maxAttempts: 2, status: "pending"
        }];
      }
      activeTask.status = "EXECUTING";
      activeTask.currentSubtask = activeTask.plan[0]?.id || null;

      await persistTask();
      await executeTaskLoop();
    } catch (err) {
      if (err.name === "AbortError" || shouldStopAgent) {
	        appendLog("🛑 Task cancelled by user.");
        if (activeTask) {
          activeTask.status = "CANCELLED";
          refreshTaskCard();
          await clearPersistedTask();
          activeTask = null;
        }
      } else {
        appendLog(`Error task: ${err.message}`, "ERROR");
        addMessageToCurrentSession("assistant", `❌ Error: ${err.message}`);
        if (activeTask) {
          activeTask.status = "FAILED";
          refreshTaskCard();
          await clearPersistedTask();
          activeTask = null;
        }
      }
    } finally {
      setAgentRunning(false);
      hideStatusIndicator();
      await sendToContentScript({ type: "CLEAR_MARKERS" }, 4000);
    }
  }

  async function executeTaskLoop() {
    if (!activeTask) return;
    let lastNavigationWasRecent = false;

    while (activeTask && activeTask.stepsUsed < activeTask.stepBudget && !shouldStopAgent) {
      activeTask.stepsUsed++;
      const stepNum = activeTask.stepsUsed;
      const sub = currentSubtaskObj();

      // Semua subtask selesai → validasi akhir → selesai
      if (!sub) {
        await finalizeTask("done", "Tugas selesai.");
        return;
      }

      activeTask.currentSubtask = sub.id;
      if (sub.status !== "in_progress") markSubtask(sub.id, "in_progress");
      refreshTaskCard();
      setAgentRunning(true);
      showStatusIndicator();

      // 1. Scan halaman (adaptif)
      const fullScan = stepNum === 1 || lastNavigationWasRecent;
      lastNavigationWasRecent = false;
      const pageData = await scanPage(fullScan);
      activeTask.currentUrl = pageData?.url || activeTask.currentUrl || "";
      activeTask.currentPage = { url: pageData?.url || "", title: pageData?.title || "", elementsCount: pageData?.elementsCount || 0 };
      const tabsCtx = await getTabsContext();

      if (shouldStopAgent) break;

      // Fast path untuk Google Docs saat subtask meminta membuat / menyisipkan tabel
      const isDocsPage = pageData?.url?.includes("docs.google.com") && !pageData?.url?.includes("/spreadsheets");
      if (storedSettings.autoPasteDocs && isDocsPage && /(?:tabel|table|sisipkan.*tabel|buat.*tabel|isi.*tabel)/i.test(sub.description || activeTask.goal)) {
        appendLog(`📄 Composing structured table and writing directly to Google Docs...`);
        showStatusIndicator("Writing table to Google Docs...");
        const tablePrompt = `Tolong buatkan dokumen dengan tabel yang rapi, lengkap, dan berbobot sesuai permintaan berikut:\n\n[PERINTAH]\n${activeTask.goal}\n\nSubtask: ${sub.description}\n\nFormat tabel dalam Markdown table standar dengan header jelas dan baris data lengkap.`;
        const tableContent = await callLLM("chat", tablePrompt);
        if (tableContent) {
          await executeAgentAction({ action: "paste_text", value: tableContent });
          markSubtask(sub.id, "done");
          refreshTaskCard();
          await finalizeTask("done", "✅ Tabel dan dokumen data berhasil dibuat ke Google Docs.");
          return;
        }
      }

      // 2. Prompt Navigator
      const contextPrompt = typeof PesatContextEngine !== "undefined" && activeTask?.contextSources?.length
        ? "\n" + PesatContextEngine.formatStructuredContextPrompt(activeTask.contextSources)
        : "";
      const actPrompt = `
${buildPageContext(pageData, fullScan, stepNum)}${tabsCtx}${contextPrompt}

[SUBTASK AKTIF #${sub.id}]
${sub.description}

[INSTRUKSI PENYELESAIAN (PROTOKOL UNIFIED DIRECT)]
- Jika instruksi merupakan pertanyaan, analisis, penjelasan, pemecahan masalah (troubleshooting/fix), saran, atau penulisan konten/tabel:
  Sajikan jawaban secara LANGSUNG, mendalam, dan terstruktur rapi dalam teks Markdown. DILARANG memanggil tool manipulasi jika pengguna hanya meminta informasi atau panduan.
- Jika instruksi membutuhkan manipulasi fisik halaman web:
  Panggil tool yang sesuai (open_new_tab, switch_to_tab, navigate_to, click_element, type_text, press_key, finish_task).
  * Gunakan open_new_tab({ url: "https://..." }) saat pengguna meminta membuka tab baru atau menjelajah tautan baru.
  * Gunakan switch_to_tab({ matchTitle: "...", matchUrl: "..." }) saat perlu beralih ke tab yang sudah terbuka (seperti Google Docs atau spreadsheet).
- Jika instruksi selesai sepenuhnya, sajikan teks jawaban akhir atau panggil finish_task.
`.trim();

      showStatusIndicator();
      appendLog(`─── Step ${stepNum} (subtask #${sub.id}) ───`);

      let streamBubble = null;
      let streamContainer = null;
      const onChunk = (delta, accumulated) => {
        if (!streamBubble) {
          const chatAreaEl = document.getElementById("chatArea");
          if (chatAreaEl) {
            streamContainer = document.createElement("div");
            streamContainer.className = "message-row assistant streaming-bubble";
            streamBubble = document.createElement("div");
            streamBubble.className = "message-bubble markdown-body";
            streamContainer.appendChild(streamBubble);
            chatAreaEl.appendChild(streamContainer);
          }
        }
        if (streamBubble) {
          streamBubble.innerHTML = parseIncrementalMarkdown(accumulated);
          const chatAreaEl = document.getElementById("chatArea");
          if (chatAreaEl) chatAreaEl.scrollTop = chatAreaEl.scrollHeight;
        }
      };

      let reply;
      try {
        reply = await callLLM("act", actPrompt, {
          image: activeTask._pendingScreenshot || null,
          onChunk
        });
      } catch (err) {
        if (err.name === "AbortError" || shouldStopAgent) break;
        appendLog(`Navigator error: ${err.message}`, "ERROR");
	        addMessageToCurrentSession("assistant", `❌ Failed to reach AI Engine: ${err.message}`);
        await finalizeTask("failed", `Gagal menghubungi AI Engine: ${err.message}`);
        return;
      } finally {
        if (streamContainer && streamContainer.parentNode) {
          streamContainer.parentNode.removeChild(streamContainer);
        }
      }
      activeTask._pendingScreenshot = null;

      if (shouldStopAgent) break;

      let resObj = null;

      // 1. Cek Native Tool Calls (OpenAI standard format)
      if (reply && reply.tool_calls && Array.isArray(reply.tool_calls) && reply.tool_calls.length > 0) {
        if (reply.tool_calls.length > 1) {
          appendLog(`⚠️ Model returned ${reply.tool_calls.length} tool calls at once. Running only the first per step (single-action protocol).`, "WARN");
        }
        const tc = reply.tool_calls[0];
        const fnName = tc.function?.name;
        let fnArgs;
        try {
          fnArgs = typeof tc.function?.arguments === "string"
            ? globalThis.PesatAgentEngine.parseStrictJSON(tc.function.arguments, `argumen ${fnName}`)
            : (tc.function?.arguments || {});
        } catch (error) {
          throw Object.assign(new Error(`Tool call ditolak: ${error.message}`), { code: "PARSE_ERROR" });
        }
        const validation = globalThis.PesatSkillRegistry?.validateToolCall?.(fnName, fnArgs);
        if (!validation?.valid) {
          throw Object.assign(new Error(`Tool call '${fnName}' is invalid: ${(validation?.errors || []).join("; ")}`), { code: "INVALID_INPUT" });
        }

        resObj = {
          action: fnName,
          _toolName: fnName,
          ...validation.value
        };

        if (fnName === "navigate_to") {
          resObj.action = "navigate";
          resObj.url = fnArgs.url;
          resObj.value = fnArgs.url;
          // Blokir navigasi ke mesin pencari (riset web generik) saat Web Search OFF.
          if (globalThis.__PESAT_ENABLE_WEB_SEARCH__ === false &&
              /^https?:\/\/(?:www\.)?(?:google\.[a-z.]+|bing\.com|duckduckgo\.com)\/search/i.test(String(fnArgs.url || ""))) {
            resObj.action = "blocked_web_search";
            resObj.message = "Live Web Search is disabled by the user.";
          }
        } else if (fnName === "click_element") {
          resObj.action = "click";
          resObj.elementId = fnArgs.elementId;
          resObj.targetText = fnArgs.targetText;
          resObj.selector = fnArgs.selector;
        } else if (fnName === "type_text") {
          resObj.action = "type";
          resObj.elementId = fnArgs.elementId;
          resObj.targetText = fnArgs.targetText;
          resObj.text = fnArgs.text;
          resObj.value = fnArgs.text;
          resObj.pressEnter = fnArgs.pressEnter;
        } else if (fnName === "press_key") {
          resObj.action = "press_key";
          resObj.key = fnArgs.key;
          resObj.elementId = fnArgs.elementId;
        } else if (fnName === "ask_user") {
          resObj.action = "ask_user";
          resObj.question = fnArgs.question;
          resObj.options = fnArgs.options;
        } else if (fnName === "finish_task") {
          resObj.action = "finish";
          resObj.message = fnArgs.message;
        }
      } else {
        resObj = parseActionJSON(reply);
        const looksStructured = /^\s*(?:```json\b|[\[{])/i.test(String(reply || ""));
        if (looksStructured && !resObj) {
          throw Object.assign(new Error("Invalid structured action response."), { code: "PARSE_ERROR" });
        }
        if (!resObj || (!resObj.action && !resObj.actions && !resObj.message && !resObj.question)) {
          resObj = tryParseNaturalLanguageActions(reply, activeTask.goal);
        }
      }

      // 2. Circuit Breaker & Anti-Looping (Dynamic ReAct Step Budget)
      activeTask.maxReActSteps = activeTask.maxReActSteps || 10;
      if (stepNum > activeTask.maxReActSteps) {
        if (stepNum <= 20) {
          const extendChoice = await requestAskUser(
            `The task has run ${stepNum - 1} steps. Allow 8 more steps to finish the task?`,
            ["Yes, continue 8 more steps", "Finish now"]
          );
          if (extendChoice && extendChoice.includes("continue")) {
            activeTask.maxReActSteps += 8;
	            appendLog(`User allowed adding steps (New limit: ${activeTask.maxReActSteps} steps). Continuing...`);
          } else {
            appendLog("User stopped the task at the step limit.", "INFO");
            await finalizeTask("cancelled", "Tugas dihentikan sebelum hasil dapat diverifikasi.");
            return;
          }
        } else {
          appendLog("Mencapai batas maksimum eksekusi tanpa bukti penyelesaian.", "WARN");
          await finalizeTask("failed", "Tugas belum selesai karena batas maksimum eksekusi tercapai.");
          return;
        }
      }

      if (resObj && resObj.action && resObj.action !== "ask_user" && resObj.action !== "finish") {
        const isTypingAction = resObj.action === "type" || resObj.action === "type_text" || resObj.action === "fill";
        const isClickAction = resObj.action === "click" || resObj.action === "click_element";
        const isSocialPage = /x\.com|twitter\.com|linkedin\.com|facebook\.com|threads\.net/i.test(pageData.url || "");
        const isGmailPage = /mail\.google\.com/i.test(pageData.url || "");

        // Anti-Loop Khusus Komposer Media Sosial / Editor: Cegah pengetikan berulang pada elemen textbox yang sama
        if (isTypingAction && isSocialPage) {
          if (activeTask._socialComposerFilled) {
            appendLog(`📱 Social media composer is filled. Completing the post draft task.`, "INFO");
            (activeTask.plan || []).forEach(p => { p.status = "done"; });
            refreshTaskCard();
            await persistTask();
            await finalizeTask("done", "✅ Draf postingan media sosial telah berhasil disusun dan diisikan ke komposer.");
            return;
          }
          activeTask._socialComposerFilled = true;
        }

        // Anti-Loop Universal: Cegah type_text yang identik ke elemen yang sama secara berulang
        if (isTypingAction) {
          const typeSig = `${resObj.elementId || resObj.targetText || ""}::${String(resObj.text || resObj.value || "").length}`;
          if (!activeTask._filledTextboxSigs) activeTask._filledTextboxSigs = new Set();
          if (activeTask._filledTextboxSigs.has(typeSig)) {
            appendLog("Same input detected repeatedly. Trying a different strategy.", "WARN");
            await tryReplanOrFail(sub, "Input identik terdeteksi berulang tanpa bukti hasil.");
            continue;
          }
          activeTask._filledTextboxSigs.add(typeSig);
        }

        // Anti-Loop Khusus Gmail: Jika dialog 'Pesan Baru' / Compose sudah terbuka, cegah klik tombol Tulis berulang dan langsung isi form
        if (isGmailPage && isClickAction) {
          const isTargetingCompose = /tulis|compose/i.test(resObj.targetText || "") || resObj.elementId === "@e1";
          const isComposeDialogOpen = (pageData.reducedDOM || "").includes("Kepada") ||
                                      (pageData.reducedDOM || "").includes("Subjek") ||
                                      (pageData.reducedDOM || "").includes("Subject");

          if (isTargetingCompose && isComposeDialogOpen) {
	            appendLog(`✉️ Gmail compose form is open on screen. Directing the agent to fill recipient, subject, & message.`, "INFO");
            const goalText = activeTask.goal || "";
            const toM = goalText.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
            const subM = goalText.match(/(?:subjek|subject|judul)\s*[:=]?\s*[`"']?([^`"'\n,]+?)(?=\s+(?:pesan|isi|body|dengan isi)|[`"']|$)/i);
            const bodyM = goalText.match(/(?:pesan|isi|body|draf email|tulis draf|tulis)\s*[:=]?\s*[`"']?([\s\S]+?)[`"']?$/i);

            resObj = {
              action: "send_email",
              to: toM ? toM[1] : "",
              subject: subM ? subM[1].trim() : "Pesan Baru",
              body: bodyM ? bodyM[1].trim() : goalText,
              sendNow: /(?:kirim sekarang|langsung kirim|auto send|kirimkan|kirim)/i.test(goalText)
            };
          }
        }

        const actionSig = `${resObj.action}:${resObj.elementId || resObj.targetText || resObj.url || resObj.key || ""}:${resObj.text || resObj.value || ""}`;
        if (activeTask.lastActionSig === actionSig) {
          activeTask.repeatActionCount = (activeTask.repeatActionCount || 0) + 1;
        } else {
          activeTask.lastActionSig = actionSig;
          activeTask.repeatActionCount = 1;
        }

        if (activeTask.repeatActionCount >= 3) {
          appendLog(`Action "${resObj.action}" detected repeatedly without evidence of result. Trying a different strategy.`, "WARN");
          activeTask.repeatActionCount = 0;
          activeTask.lastActionSig = null;
          await tryReplanOrFail(sub, `Aksi ${resObj.action} berulang tiga kali tanpa bukti hasil.`);
          continue;
        }
      }

      // 3. Human-in-the-Loop (`ask_user`)
      if (resObj && (resObj.action === "ask_user" || resObj.isAskUser)) {
        const questionText = resObj.question || "Apakah Anda ingin melanjutkan tindakan ini?";
        const optionsList = Array.isArray(resObj.options) && resObj.options.length > 0 ? resObj.options : ["Ya, Lanjutkan", "Batalkan"];
        const userChoice = await requestAskUser(questionText, optionsList);
        if (shouldStopAgent || !userChoice || userChoice.toLowerCase().includes("batal")) {
          await finalizeTask("cancelled", "⛔ Tugas dibatalkan oleh pengguna.");
          return;
        }
        appendLog(`User memilih: "${userChoice}". Melanjutkan eksekusi...`);
        continue;
      }

      // Intent recovery: jika model merespon teks namun menyebut tab yang harus dibuka
      if (!resObj) {
        const tabSource = (activeTask.contextSources || []).find(
          s => s.type === "BrowserTab" && s.metadata?.tabId && (
            reply.toLowerCase().includes(s.name.toLowerCase()) ||
            sub.description.toLowerCase().includes(s.name.toLowerCase()) ||
            sub.description.includes(String(s.metadata.tabId))
          )
        );
        if (tabSource && tabSource.metadata?.tabId) {
          appendLog(`💡 Intent recovery: Detected switch_tab action to ${tabSource.name} (tabId: ${tabSource.metadata.tabId})`);
          resObj = { action: "switch_tab", tabId: tabSource.metadata.tabId, matchTitle: tabSource.name };
        }
      }

      if (!resObj) {
        // 1. Cek apakah instruksi adalah tindakan nyata pengiriman email di browser
        const isEmailAction = /(?:kirim|tulis|buka|send)\s+(?:ke\s+)?email|gmail/i.test(activeTask.goal || sub.description || "");
        // 2. Cek apakah instruksi adalah tindakan nyata posting ke Twitter/X atau medsos di browser
        const isSocialAction = /(?:posting|post|tweet|thread|x\.com|twitter|medsos|linkedin)\b/i.test(activeTask.goal || sub.description || "");
        const isContentTask = !isEmailAction && !isSocialAction && /(copywriting|tulis artikel|buatkan draf artikel|surat penawaran)/i.test(activeTask.goal || sub.description);

        if (isEmailAction) {
          const emailParams = extractEmailParameters(activeTask.goal || sub.description || "");
	          appendLog(`📧 Converting draft to physical email automation action to ${emailParams.to || "recipient"}...`);
          resObj = {
            action: "send_email",
            to: emailParams.to,
            subject: emailParams.subject,
            body: emailParams.body || reply || activeTask.goal,
            sendNow: /(?:kirim sekarang|langsung kirim|auto send)/i.test(activeTask.goal)
          };
        } else if (isSocialAction) {
	          appendLog(`📱 Converting draft to physical post action on Twitter/X / Social Media...`);
          resObj = {
            action: "post_social",
            text: reply || activeTask.goal,
            sendNow: /(?:langsung posting|langsung tweet|auto post|publish)/i.test(activeTask.goal)
          };
        } else if (reply && (reply.length > 100 || isContentTask)) {
          const isTable = /\|.*\|[\r\n]+\|[-:\s|]+\|/i.test(reply) || /(?:riset|tabel|laptop|produk|komparasi|harga|spesifikasi|csv|penjualan)/i.test(activeTask.goal || sub.description);
          const artType = isTable ? "table" : "text";
          const artTitle = isTable
            ? `Tabel-${(activeTask.goal || "Data").slice(0, 24).replace(/[^a-zA-Z0-9]/g, "_")}.csv`
            : `Draf-${(activeTask.goal || "Copywriting").slice(0, 24).replace(/[^a-zA-Z0-9]/g, "_")}.docx`;

	          appendLog(`✍️ Model successfully generated ${isTable ? "research/comparison data table" : "written draft"} (${reply.length} characters).`);
          const artifact = {
            artifactType: artType,
            name: artTitle,
            content: reply
          };
          activeTask.artifacts.push(artifact);

          addMessageToCurrentSession("assistant", `${isTable ? "### 📊 Tabel Data Berhasil Dibuat (.CSV)" : "### 📝 Draf Copywriting Berhasil Dibuat"}\n\n${reply}`, {
            skipClean: true,
            artifact
          });

          // Hanya tempelkan otomatis jika pengguna secara eksplisit meminta penulisan/penempelan ke dokumen/sheet
          const isExplicitWriteIntent = /(?:isi|tulis|tempel|masukkan|paste|salin ke|ketik|masukan)\s+(?:ke|di|pada)?\s*(?:docs|dokumen|sheet|spreadsheet|tabel|excel)/i.test(activeTask.goal || "");
          const isDocs = pageData.url?.includes("docs.google.com") && !pageData.url?.includes("/spreadsheets");
          const isSheets = pageData.url?.includes("/spreadsheets") || pageData.url?.includes("excel.office.com");

          if (storedSettings.autoPasteDocs && isExplicitWriteIntent) {
            if (isSheets && !activeTask._sheetWritten) {
              activeTask._sheetWritten = true;
              showStatusIndicator("Filling table data into Google Sheets...");
              await executeAgentAction({ action: "fill_spreadsheet_grid", value: reply });
            } else if (isDocs && !activeTask._articleWritten) {
              activeTask._articleWritten = true;
              showStatusIndicator("Menempelkan teks ke editor dokumen...");
              await executeAgentAction({ action: "paste_text", value: reply });
            }
          }

          // Multi-task guard: only finalize when no non-trivial subtask remains.
          // Otherwise mark this step done and continue so later task(s) still run.
          const pendingSubs = pendingSubtasksAfter(sub.id);
          if (pendingSubs.some(s => !isTrivialSubtask(s))) {
            appendLog(`⚠️ Content produced but ${pendingSubs.length} subtask(s) still pending. Continuing instead of finishing.`, "WARN");
            markSubtask(sub.id, "done");
            refreshTaskCard();
            await persistTask();
            continue;
          }

          // Tandai seluruh plan sebagai done dan akhiri task — JANGAN continue (mencegah loop)
          (activeTask.plan || []).forEach(s => { s.status = "done"; });
          refreshTaskCard();
          await persistTask();
          await finalizeTask("done", "✅ Konten telah selesai dirumuskan dan disimpan di panel artefak.");
          return;
        }

        // Zero Text Suppression (Pilar 2 Rencana Arsitektur):
        // Jika Navigator menghasilkan respon penjelasan/panduan/jawaban tekstual tanpa aksi DOM,
        // tampilkan langsung ke obrolan pengguna dan selesaikan tugas tanpa membungkam teks tersebut.
        addMessageToCurrentSession("assistant", reply);
        // Multi-task guard: keep going if other non-trivial subtasks are pending.
        const pendingSubs = pendingSubtasksAfter(sub.id);
        if (pendingSubs.some(s => !isTrivialSubtask(s))) {
          appendLog(`⚠️ Text answer produced but ${pendingSubs.length} subtask(s) still pending. Continuing instead of finishing.`, "WARN");
          markSubtask(sub.id, "done");
          refreshTaskCard();
          await persistTask();
          continue;
        }
        (activeTask.plan || []).forEach(s => { s.status = "done"; });
        refreshTaskCard();
        await persistTask();
        await finalizeTask("done", reply || "AI telah memberikan jawaban secara lengkap.");
        return;
      }

      // Approval enforcement berada di dispatcher agar fast path dan loop memakai policy yang sama.

      // 4. Ask_user → pause
      if (resObj.action === "ask_user" || resObj.question) {
        const answer = await requestAskUser(
          resObj.question || resObj.message || "Silakan pilih tindakan:",
          resObj.options
        );
        if (shouldStopAgent || !answer) {
          await finalizeTask("cancelled", "Task dibatalkan saat menunggu jawaban pengguna.");
          return;
        }
        activeTask.clarifications.push(answer);
        activeTask.status = "EXECUTING";
        persistTask();
        continue;
      }

      // 5. Eksekusi aksi + structured receipt
      showStatusIndicator("Running action...");
      const currentActionType = resObj?.action || resObj?.type || (Array.isArray(resObj?.actions) ? "batch" : "unknown");
      appendLog(`▶ [Step ${stepNum}] ${(Array.isArray(resObj.actions) ? `batch(${resObj.actions.length})` : currentActionType)} ${resObj.elementId ? `[${resObj.elementId}]` : ""} ${resObj.url ? resObj.url : ""}`);
      const receiptStartedAt = new Date().toISOString();
      const receiptTool = resObj._toolName || currentActionType;
      const receiptParams = { ...resObj };
      delete receiptParams.action;
      delete receiptParams._toolName;
      delete receiptParams.planner;
      const receiptInput = globalThis.PesatSkillRegistry?.redactToolInput?.(receiptTool, receiptParams)
        || globalThis.PesatAgentEngine?.redact?.(receiptParams)
        || receiptParams;

      let exec;
      try {
        exec = await executeAgentAction(resObj);
      } catch (err) {
        exec = { success: false, actionType: currentActionType, message: err.message, errorType: err.code || "EXECUTION_FAILED" };
      }

      const execActionType = exec?.actionType || currentActionType;
      const receipt = globalThis.PesatAgentEngine?.createActionReceipt?.({
        stepId: sub.id,
        tool: receiptTool || execActionType,
        validatedInput: receiptInput,
        startedAt: receiptStartedAt,
        success: exec.success === true,
        errorType: exec.success ? null : (exec.errorType || "EXECUTION_FAILED"),
        observationRef: exec.observationRef || null,
        beforeState: { url: pageData.url, title: pageData.title, elementsCount: pageData.elementsCount },
        afterState: null,
        verification: []
      });
      if (receipt) activeTask.receipts.push(receipt);

      // Guard no-progress: hentikan bila terlalu banyak aksi gagal berturut-turut
      // agar tugas tidak berulang tanpa henti (mis. pada model cepat).
      if (exec && exec.success === true) {
        activeTask._noProgressSteps = 0;
      } else {
        activeTask._noProgressSteps = (activeTask._noProgressSteps || 0) + 1;
        if (activeTask._noProgressSteps >= 6) {
          appendLog("Too many consecutive failed actions without progress.", "WARN");
          await finalizeTask("failed", "Tugas dihentikan agar tidak berulang: beberapa tindakan terakhir tidak berhasil. Coba lagi dengan instruksi yang lebih spesifik.");
          return;
        }
      }

      // 6. Catat scratchpad
      activeTask.scratchpad.push({
        step: stepNum,
        subtask: sub.id,
        observation: `${execActionType}: ${exec.message || (exec.success ? "OK" : "gagal")}`.substring(0, 300),
        action: execActionType,
        result: exec.success ? "success" : "failed"
      });
      await persistTask();

      // 7. Kartu Navigator + bukti visual
      let thumbDataUrl = null;
      if (exec.success && ["navigate", "click", "batch"].includes(execActionType) && visionEnabled) {
        thumbDataUrl = await captureScreenshot();
        if (thumbDataUrl) activeTask._pendingScreenshot = thumbDataUrl;
      }
      if (execActionType === "screenshot" && exec.screenshotDataUrl) {
        thumbDataUrl = exec.screenshotDataUrl;
        activeTask._pendingScreenshot = exec.screenshotDataUrl;
      }

      const agentCardPayload = {
        skipClean: true,
        multiAgent: {
          planner: resObj.planner ? resObj.planner : null,
          navigator: {
            action: execActionType,
            elementId: resObj.elementId || (Array.isArray(resObj.actions) ? resObj.actions.map(a => a.elementId).join(",") : ""),
            description: resObj.message || exec.message || `Mengeksekusi ${execActionType}`,
            status: exec.success ? "Completed" : "Failed",
            screenshot: thumbDataUrl
          },
          validator: null
        }
      };

      if (activeTask._multiAgentMsgIndex !== undefined && activeTask._multiAgentMsgIndex >= 0) {
        updateMessageInSession(activeTask._multiAgentMsgIndex, agentCardPayload);
      } else {
        const curSession = getCurrentSession();
        const curLen = curSession?.messages?.length || 0;
        activeTask._multiAgentMsgIndex = curLen;
        addMessageToCurrentSession("assistant", "", agentCardPayload);
      }

      // Format web search results for user-friendly display
      if (execActionType === "web_search" && exec.success && exec.results) {
        const summarySources = exec.results || [];
        const officialSources = exec.officialSources || [];
        let msg = `🔍 **Web Search: "${exec.query}"**\n\n`;

        if (summarySources.length > 0) {
          msg += "**Summary:**\n";
          summarySources.forEach((s, i) => {
            msg += `${i + 1}. ${s.title}\n   ${s.snippet || "(no snippet available)"}\n   🔗 [Open source](${s.url})\n\n`;
          });
        }

        if (officialSources.length > 0) {
          msg += "**---\nOfficial Sources (reference):**\n";
          officialSources.forEach((s, i) => {
            msg += `${summarySources.length + i + 1}. [${s.title}](${s.url})\n`;
          });
          msg += "\n";
        }

        msg += `*Searched via ${exec.engine.toUpperCase()}*`;

        addMessageToCurrentSession("assistant", msg, { skipClean: true });
        exec.message = msg;
      }

      if (execActionType === "navigate" && exec.success) {
        lastNavigationWasRecent = true;
      }

      // 8. Finish langsung hanya untuk finish_task; aksi mutasi tetap harus diverifikasi.
      if (exec.isFinished && execActionType === "finish") {
        // Cegah finish prematur untuk tugas umum jika masih banyak subtask yang belum dijalankan
        const pendingSubs = (activeTask.plan || []).filter(s => s.id !== sub.id && s.status === "pending");
        const isTrivialPending = pendingSubs.every(s => /tunggu|verifikasi|konfirmasi|selesai|cek/i.test(s.description || ""));
        if (pendingSubs.length > 0 && stepNum <= 2 && !isTrivialPending) {
          appendLog(`⚠️ Navigator called 'finish' too early at step ${stepNum} (still ${pendingSubs.length} pending subtasks). Continuing subtasks.`, "WARN");
          activeTask.scratchpad.push({
            step: stepNum,
            subtask: sub.id,
            observation: `Panggilan finish ditolak: masih ada ${pendingSubs.length} subtask yang belum diselesaikan di browser.`,
            action: "reject_premature_finish",
            result: "failed"
          });
          persistTask();
          continue;
        }
        await finalizeTask("done", exec.message);
        return;
      }

      // ── Stuck Detection (§ 33 PRD) ──
      const currentPageHash = `${pageData.url}|${pageData.title}|${pageData.elementsCount}`;
      if (!exec.stateChanged && activeTask.lastPageHash === currentPageHash && execActionType !== "type_text" && execActionType !== "type" && execActionType !== "press_key") {
        activeTask.stuckCounter = (activeTask.stuckCounter || 0) + 1;
        if (activeTask.stuckCounter >= 5) {
          appendLog("🛑 STUCK DETECTED: Page did not change after 5 consecutive actions. Trying a new strategy.", "WARN");
          activeTask.stuckCounter = 0;
          await tryReplanOrFail(sub, "Stuck detected: kondisi halaman web tidak merespon aksi agen.");
          continue;
        }
      } else {
        activeTask.stuckCounter = 0;
        activeTask.lastPageHash = currentPageHash;
      }

      // 9. Kegagalan → retry / replan
      if (!exec.success) {
        if (exec.errorType === "PERMISSION_DENIED") {
	        appendLog(`⛔ Task stopped: ${exec.error || "Action cancelled by user."}`);
          await finalizeTask("failed", exec.error || "Tindakan dibatalkan pengguna.");
          return;
        }

        const retryKey = `${sub.id}`;
        activeTask.retries[retryKey] = (activeTask.retries[retryKey] || 0) + 1;

        if (exec.isLoopDetected) {
          appendLog("🛑 Circuit breaker memutus loop.", "WARN");
          await tryReplanOrFail(sub, "Aksi berulang terdeteksi (circuit breaker).");
          continue;
        }

        if (activeTask.retries[retryKey] >= CFG.MAX_RETRIES_PER_SUBTASK) {
          await tryReplanOrFail(sub, `Subtask #${sub.id} gagal: ${exec.message || 'Eksekusi DOM tidak berhasil'}`);
          continue;
        }
	        appendLog(`⚠️ Step ${stepNum} failed (${activeTask.retries[retryKey]}/${CFG.MAX_RETRIES_PER_SUBTASK}): ${exec.message || ""}`, "WARN");
        await new Promise(r => setTimeout(r, 600));
        continue;
      }

      // 10. VALIDATE
      showStatusIndicator("Verifying...");
      setAgentRunning(true);
      const after = await scanPage(false);
      const verdict = await runValidator({ ...resObj, ...exec }, exec.success ? "success" : "failed", after, pageData);
      if (receipt) {
        receipt.afterState = { url: after.url, title: after.title, elementsCount: after.elementsCount };
        receipt.verification = verdict.verification || [];
        receipt.success = exec.success === true && verdict.verdict !== "RETRY" && verdict.verdict !== "REPLAN";
        receipt.errorType = receipt.success ? null : (verdict.errorType || receipt.errorType || "VERIFICATION_FAILED");
      }
      await persistTask();

      // Update kartu validator pada pesan terakhir
      const session = getCurrentSession();
      if (session && session.messages.length > 0) {
        const lastMsg = session.messages[session.messages.length - 1];
        if (lastMsg.multiAgent) {
          lastMsg.multiAgent.validator = {
            success: verdict.verdict !== "REPLAN" && verdict.verdict !== "ASK_USER" && verdict.verdict !== "RETRY",
            message: `${verdict.verdict}: ${verdict.reason}`
          };
          updateMessageInSession(session.messages.length - 1, { multiAgent: lastMsg.multiAgent });
        }
      }

      appendLog(`🎯 Validator: ${verdict.verdict} — ${verdict.reason}`);

      // Evaluasi penyelesaian Subtask (Transisi State yang Deterministik & Anti False-Positive)
      const isNavOrMenuIntent = /(?:buka|klik|pilih|masuk|tampilkan|kunjungi|navigate|open|click)\s+(?:ke\s+)?(?:menu|sidebar|halaman|tab)?/i.test(sub.description || activeTask.goal || "");
      const isSubDone = exec.success && (
        verdict.subtaskComplete ||
        verdict.verdict === "DONE" ||
        verdict.verdict === "SUCCESS"
      );

      if (isSubDone) {
        markSubtask(sub.id, "done");
        refreshTaskCard();
        await persistTask();

        // Cek apakah seluruh subtask rencana telah rampung
        const remainingSubs = (activeTask.plan || []).filter(s => s.status !== "done");
        if (remainingSubs.length === 0) {
          const finalMsg = isNavOrMenuIntent
            ? `✅ Target menu opened.`
            : `✅ All task steps have been completed successfully.`;
          await finalizeTask("done", finalMsg);
          return;
        }
      }

      if (verdict.verdict === "DONE" && exec.success) {
        // Multi-task guard: a DONE verdict only ends the whole task when no
        // non-trivial subtask is still pending. Otherwise mark this step done
        // and continue so the remaining task(s) still run (fixes the
        // "2+ tasks but only one completes" bug / false-positive DONE).
        const pendingSubs = pendingSubtasksAfter(sub.id);
        const hasRealPending = pendingSubs.some(s => !isTrivialSubtask(s));
        if (hasRealPending) {
          appendLog(`⚠️ Validator returned DONE but ${pendingSubs.length} subtask(s) are still pending. Rejecting premature completion and continuing.`, "WARN");
          activeTask.scratchpad.push({
            step: stepNum,
            subtask: sub.id,
            observation: `Premature DONE rejected: ${pendingSubs.length} subtask(s) still pending.`,
            action: "reject_premature_done",
            result: "failed"
          });
          markSubtask(sub.id, "done");
          refreshTaskCard();
          await persistTask();
          continue;
        }
        const finalDoneMsg = (exec.message && exec.message !== "Aksi sukses dijalankan.")
          ? exec.message
          : (verdict.reason ? `✅ ${verdict.reason}` : "✅ Validator menilai seluruh tujuan pengguna telah tercapai.");
        await finalizeTask("done", finalDoneMsg);
        return;
      }
      if (verdict.verdict === "RETRY") {
        const retryKey = `${sub.id}`;
        activeTask.retries[retryKey] = (activeTask.retries[retryKey] || 0) + 1;
        if (activeTask.retries[retryKey] >= CFG.MAX_RETRIES_PER_SUBTASK) {
          await tryReplanOrFail(sub, `Validator menilai RETRY tetapi subtask #${sub.id} sudah mentok batas percobaan.`);
        }
        continue;
      }
      if (verdict.verdict === "REPLAN") {
        await tryReplanOrFail(sub, `Validator menilai strategi subtask #${sub.id} macet.`);
        continue;
      }
      if (verdict.verdict === "ASK_USER") {
        const answer = await requestAskUser(
          verdict.reason || "Dibutuhkan keputusan Anda. Bagaimana sebaiknya lanjut?",
          ["Lanjutkan seperti biasa", "Coba strategi lain", "Batalkan task"]
        );
        if (!answer || shouldStopAgent) {
          await finalizeTask("cancelled", "Task dibatalkan saat menunggu jawaban pengguna.");
          return;
        }
        if (answer.toLowerCase().includes("strategi lain")) {
          await tryReplanOrFail(sub, "Pengguna meminta strategi lain.");
        } else if (answer.toLowerCase().includes("batalkan")) {
          await finalizeTask("cancelled", "Task dibatalkan oleh pengguna.");
          return;
        }
        activeTask.clarifications.push(answer);
        activeTask.status = "EXECUTING";
        persistTask();
        continue;
      }

      // CONTINUE → lanjut langkah berikutnya
      await new Promise(r => setTimeout(r, 500));
    }

    if (activeTask && activeTask.stepsUsed >= activeTask.stepBudget && !shouldStopAgent) {
      await finalizeTask("failed", "Tugas belum dapat diselesaikan. Coba perintah yang lebih spesifik.");
    }
  }

  async function tryReplanOrFail(failedSub, reason) {
    if (!activeTask) return;
    markSubtask(failedSub.id, "failed");
    refreshTaskCard();

    if (activeTask.replansUsed >= CFG.MAX_REPLANS) {
      appendLog(`Strategi alternatif habis: ${reason}`, "WARN");
      await finalizeTask("failed", "Tugas belum dapat diselesaikan. Coba perintah yang lebih spesifik.");
      return;
    }

    activeTask.replansUsed++;
    showStatusIndicator();
    appendLog(`🔁 Re-plan ${activeTask.replansUsed}/${CFG.MAX_REPLANS}: ${reason}`, "WARN");

    try {
      const scan = await scanPage(false);
      const replanPrompt = `
[KONDISI HALAMAN SAAT INI]
Judul: ${scan.title} | URL: ${scan.url}

[RE-PLAN DIBUTUHKAN]
Subtask yang gagal: #${failedSub.id} — ${failedSub.description}
Alasan: ${reason}
Riwayat aksi terakhir:
${activeTask.scratchpad.slice(-6).map(e => `  step ${e.step} [${e.result}] ${e.observation}`).join("\n")}

Susun ulang rencana: pertahankan subtask lama yang sudah done apa adanya, ganti strategi untuk sisanya (maksimal 7 subtask total).
`.trim();

      const reply = await callLLM("plan", replanPrompt);
      const parsed = parseActionJSON(reply);
      if (parsed && Array.isArray(parsed.plan) && parsed.plan.length > 0) {
        const doneItems = activeTask.plan.filter(s => s.status === "done");
        const availableTools = getAvailableAgentTools();
        const validated = globalThis.PesatAgentEngine?.validatePlan?.(parsed, {
          availableTools,
          maxSteps: Math.max(1, Math.min(7, (CFG.MAX_PLAN_STEPS || 10) - doneItems.length)),
          taskRisk: activeTask?.risk || "high"
        });
        if (!validated?.valid) throw Object.assign(new Error(`Rencana alternatif ditolak: ${(validated?.errors || []).join("; ")}`), { code: "INVALID_INPUT" });
        const newItems = validated.plan;
        activeTask.plan = [...doneItems, ...newItems].slice(0, CFG.MAX_PLAN_STEPS || 10);
        activeTask.retries = {};
        refreshTaskCard();
        await persistTask();
        appendLog(`🗓️ Rencana baru disusun (${activeTask.plan.length} subtask, ${doneItems.length} dipertahankan).`);
        return;
      }
    } catch (err) {
      appendLog(`Re-plan error: ${err.message}`, "ERROR");
    }
	        appendLog(`Alternative strategy failed: ${reason}`, "ERROR");
    await finalizeTask("failed", "Tugas belum dapat diselesaikan. Coba lagi atau gunakan perintah yang lebih spesifik.");
  }

  async function finalizeTask(status, message) {
    if (!activeTask) return;

    activeTask.status = status.toUpperCase();
    refreshTaskCard();

    const isSuccess = activeTask.status === "DONE";
    if (isSuccess && activeTask.currentUrl && activeTask.goal) {
      try {
        const lastAction = activeTask.history?.[activeTask.history.length - 1];
        const actionNote = lastAction?.message || "Alur navigasi berhasil diselesaikan";
        await globalThis.PesatMemoryEngine?.recordLearnedSkill?.(activeTask.currentUrl, activeTask.goal, actionNote);
      } catch (_) {}
    }
    const isCancelled = activeTask.status === "CANCELLED";
    const heading = isSuccess ? "✅ **Completed**" : (isCancelled ? "⏹️ **Stopped**" : "⚠️ **Not completed**");
    const resultText = String(message || (isSuccess ? "Task completed." : "Task could not be completed.")).trim();

    const curSession = getCurrentSession();
    const lastMsg = curSession?.messages?.[curSession.messages.length - 1];
    // Cegah bubble ganda jika teks jawaban sudah ditampilkan sebelumnya
    if (!lastMsg || lastMsg.role !== "assistant" || (lastMsg.content !== resultText && !lastMsg.content.includes(resultText.slice(0, 40)))) {
      addMessageToCurrentSession("assistant", `${heading}\n\n${resultText}`);
    }
    appendLog(
      `🏁 Task ${activeTask.status}: ${activeTask.goal} (${activeTask.stepsUsed} langkah)`,
      isSuccess ? "ACTION" : "WARN",
      { goal: activeTask.goal, status: activeTask.status, steps: activeTask.stepsUsed, artifacts: activeTask.artifacts?.length || 0 },
      "TASK_END"
    );

    // Bersihkan penanda tab spesifik (workTabId) agar border glow hilang dari tab target.
    const clearTabId = activeTask.workTabId || null;
    activeTask = null;
    taskCardMsgIndex = -1;
    await clearPersistedTask();
    setAgentRunning(false);
    hideStatusIndicator();
    if (clearTabId) {
      sendToBackground({ action: "CLEAR_ACTIVE_AGENT_TAB", tabId: clearTabId }).catch(() => {});
    } else {
      // Fallback: bersihkan semua tab agent yang ditandai
      sendToBackground({ action: "CLEAR_ACTIVE_AGENT_TAB" }).catch(() => {});
    }
    // Auto-clear tab yang mungkin masih aktif setelah task selesai (safety net).
    setTimeout(() => {
      sendToBackground({ action: "CLEAR_ACTIVE_AGENT_TAB" }).catch(() => {});
    }, 5000);
    sendToContentScript({ type: "UNLOCK_PAGE" }).catch(() => {});
  }

  // ── Resume task dari sesi sebelumnya (checkpoint) ──
  async function resumeStoredTask() {
    try {
      const data = await chrome.storage.session.get([TASK_STORAGE_KEY]);
      const task = data?.[TASK_STORAGE_KEY];
      if (!task) return;

      activeTask = task;
      activeTask._pendingScreenshot = null;
      shouldStopAgent = false;
      taskCardMsgIndex = -1;
      setAgentRunning(true);
      showStatusIndicator();
	      appendLog(`▶ Resuming saved task: "${activeTask.goal}" (${activeTask.stepsUsed}/${activeTask.stepBudget} steps)`);
      await executeTaskLoop();
    } catch (err) {
      appendLog(`Resume error: ${err.message}`, "ERROR");
    }
  }

  // Tombol resume dirender via event delegation (kartu resume)
  chatArea.addEventListener("click", (e) => {
    const resumeBtn = e.target.closest("[data-resume-task]");
    if (resumeBtn && !isAgentRunning) {
      resumeStoredTask();
      return;
    }
  });

  // ═══════════════════════════════════════════════════
  // QUICK CHIPS
  // ═══════════════════════════════════════════════════
  function applyPromptToInput(text) {
    promptInput.value = text;
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(Math.max(promptInput.scrollHeight, 38), 150) + "px";
    promptInput.focus();
  }

  function initQuickChipsSlider() {
    if (!quickChipsContainer) return;

    const updateSliderArrows = () => {
      const { scrollLeft, scrollWidth, clientWidth } = quickChipsContainer;
      if (btnSlideChipsLeft) {
        btnSlideChipsLeft.classList.toggle("hidden", scrollLeft <= 4);
      }
      if (btnSlideChipsRight) {
        btnSlideChipsRight.classList.toggle("hidden", scrollLeft + clientWidth >= scrollWidth - 4);
      }
    };

    if (btnSlideChipsLeft) {
      btnSlideChipsLeft.addEventListener("click", () => {
        quickChipsContainer.scrollBy({ left: -140, behavior: "smooth" });
      });
    }

    if (btnSlideChipsRight) {
      btnSlideChipsRight.addEventListener("click", () => {
        quickChipsContainer.scrollBy({ left: 140, behavior: "smooth" });
      });
    }

    quickChipsContainer.addEventListener("scroll", updateSliderArrows, { passive: true });

    // Mouse drag-to-scroll
    let isDown = false;
    let startX = 0;
    let scrollLeftVal = 0;

    quickChipsContainer.addEventListener("mousedown", (e) => {
      isDown = true;
      quickChipsContainer.classList.add("is-dragging");
      startX = e.pageX - quickChipsContainer.offsetLeft;
      scrollLeftVal = quickChipsContainer.scrollLeft;
    });

    window.addEventListener("mouseup", () => {
      if (isDown) {
        isDown = false;
        quickChipsContainer.classList.remove("is-dragging");
      }
    });

    quickChipsContainer.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - quickChipsContainer.offsetLeft;
      const walk = (x - startX) * 1.5;
      quickChipsContainer.scrollLeft = scrollLeftVal - walk;
    });

    // Horizontal mouse wheel
    quickChipsContainer.addEventListener("wheel", (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        quickChipsContainer.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    setTimeout(updateSliderArrows, 120);
    window.addEventListener("resize", updateSliderArrows);
  }

  if (chipSummarize) {
    chipSummarize.addEventListener("click", () => {
      applyPromptToInput("Tolong buat ringkasan poin-poin penting dari isi konten halaman web ini.");
      handleSend();
    });
  }

  if (chipExtract) {
    chipExtract.addEventListener("click", () => {
      applyPromptToInput("Tolong ekstrak data atau tabel penting dari halaman ini dalam format tabel Markdown.");
      handleSend();
    });
  }

  if (chipAutoFill) {
    chipAutoFill.addEventListener("click", () => {
      applyPromptToInput("Tolong bantu jelaskan dan isi kolom formulir pada halaman ini.");
      handleSend();
    });
  }

  if (chipAuditSecurity) {
    chipAuditSecurity.addEventListener("click", () => {
      applyPromptToInput("Tolong lakukan audit keamanan, resource server, dan status pada halaman ini. Berikan temuan serta rekomendasi perbaikan.");
      handleSend();
    });
  }

  if (chipSeoAnalysis) {
    chipSeoAnalysis.addEventListener("click", () => {
      applyPromptToInput("Tolong lakukan audit dan analisis SEO pada halaman ini: title, meta tag, struktur konten, dan rekomendasi optimasi.");
      handleSend();
    });
  }

  if (chipCopyText) {
    chipCopyText.addEventListener("click", () => {
      applyPromptToInput("Tolong ekstrak dan salin seluruh teks konten utama dari halaman web ini secara bersih.");
      handleSend();
    });
  }

  if (chipToggleMarkers) {
    chipToggleMarkers.addEventListener("click", async () => {
      markersVisible = !markersVisible;
      if (markersVisible) {
        await sendToContentScript({ type: "SCAN_DOM", showOverlay: true });
        appendLog("Marker visual diaktifkan.");
      } else {
        await sendToContentScript({ type: "CLEAR_MARKERS" });
        appendLog("Marker visual dibersihkan.");
      }
    });
  }

  // ═══════════════════════════════════════════════════
  // UNIVERSAL @MENTION & FILE INGESTION (Perplexity-Grade)
  // ═══════════════════════════════════════════════════
  let mentionQueryCounter = 0; // Race condition prevention

  function renderComposerChips() {
    if (!composerChipsTray) return;
    composerChipsTray.innerHTML = "";
    if (attachedContextSources.length === 0) {
      composerChipsTray.classList.add("hidden");
      return;
    }
    composerChipsTray.classList.remove("hidden");
    attachedContextSources.forEach((src, idx) => {
      const chip = document.createElement("div");
      chip.className = "composer-chip";

      let icon = "📎";
      if (src.type === "Image") icon = "🖼️";
      else if (src.type === "BrowserTab" || src.type === "tab") icon = "🌐";
      else if (src.type === "Connector") icon = src.metadata?.icon || "⚡";
      else {
        const ext = (src.name || "").split(".").pop().toLowerCase();
        if (ext === "pdf") icon = "📕";
        else if (ext === "csv" || ext === "xlsx" || ext === "xls") icon = "📊";
        else if (ext === "doc" || ext === "docx") icon = "📘";
        else if (ext === "json" || ext === "js" || ext === "ts" || ext === "html") icon = "📄";
      }

      const displayName = (src.type === "BrowserTab" || src.type === "tab")
        ? (src.metadata?.title || src.title || src.name || "Tab")
        : (src.name || src.title || "File");
      const sizeStr = src.metadata?.sizeFormatted || (src.metadata?.size ? `${Math.round(src.metadata.size / 1024)} KB` : "");

      chip.innerHTML = `
        <span class="chip-icon">${icon}</span>
        <div class="chip-info">
          <span class="chip-name" title="${escapeHtml(displayName)}">${escapeHtml(displayName)}</span>
          ${sizeStr ? `<span class="chip-meta">${sizeStr}</span>` : ""}
        </div>
        <button type="button" class="chip-remove" title="Hapus lampiran">✕</button>
      `;

      chip.querySelector(".chip-remove")?.addEventListener("click", (e) => {
        e.stopPropagation();
        attachedContextSources.splice(idx, 1);
        renderComposerChips();
      });
      composerChipsTray.appendChild(chip);
    });
  }

  function renderMentionItemIcon(src) {
    if (src.type === "Connector") {
      const emoji = src.metadata?.icon || "⚡";
      return `<div class="mention-item-icon-wrap"><span class="mention-icon-emoji">${emoji}</span></div>`;
    }
    const favUrl = src.metadata?.favIconUrl || src.icon;
    if (favUrl && typeof favUrl === "string" && !favUrl.startsWith("chrome://") && favUrl !== "🌐") {
      return `<div class="mention-item-icon-wrap"><img class="mention-fav-icon" src="${escapeHtml(favUrl)}" alt="" /><span class="mention-icon-fallback" style="display:none;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg></span></div>`;
    }
    return `<div class="mention-item-icon-wrap"><span class="mention-icon-fallback"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg></span></div>`;
  }

  function renderMentionPickerDOM(groups) {
    if (!mentionPickerList) return;
    mentionPickerList.innerHTML = "";
    currentFilteredMentionSources = [];
    let globalIdx = 0;

    for (const group of groups) {
      if (!group.items || group.items.length === 0) continue;

      // Group header
      const header = document.createElement("div");
      header.className = "mention-picker-group-title";
      header.textContent = group.title;
      mentionPickerList.appendChild(header);

      for (const src of group.items) {
        const flatIdx = globalIdx++;
        currentFilteredMentionSources.push(src);

        const item = document.createElement("div");
        item.className = `mention-picker-item${flatIdx === 0 ? " active" : ""}`;
        item.setAttribute("data-flat-index", flatIdx);

        const titleText = src.metadata?.title || src.title || src.name;
        const subText = src.metadata?.domain || src.subtitle || src.metadata?.description || src.url || "";
        const badge = (src.type === "BrowserTab" || src.type === "tab")
          ? (src.metadata?.active ? "Aktif" : (src.metadata?.domain || `Tab ${src.metadata?.index || ""}`.trim()))
          : (src.type === "Connector" ? "Konektor" : "");

        item.innerHTML = `
          ${renderMentionItemIcon(src)}
          <div class="mention-item-info">
            <div class="mention-item-title-row">
              <span class="mention-item-title">${escapeHtml(titleText)}</span>
              ${badge ? `<span class="mention-item-badge">${escapeHtml(badge)}</span>` : ""}
            </div>
            <span class="mention-item-sub">${escapeHtml(subText)}</span>
          </div>
        `;

        const favImg = item.querySelector(".mention-fav-icon");
        if (favImg) {
          favImg.addEventListener("error", () => {
            favImg.style.display = "none";
            const fallback = favImg.nextElementSibling;
            if (fallback) fallback.style.display = "inline-flex";
          });
        }

        item.addEventListener("click", () => selectMentionSource(src));
        mentionPickerList.appendChild(item);
      }
    }

    if (currentFilteredMentionSources.length === 0) {
      mentionPickerList.innerHTML = `<div class="mention-empty-state">Tidak ada tab atau konektor yang cocok</div>`;
    }

    mentionActiveIndex = 0;
    mentionPicker?.classList.remove("hidden");
  }

  async function openMentionPicker(query = "") {
    if (!mentionPicker || !mentionPickerList) return;
    mentionQuery = query;

    const thisQuery = ++mentionQueryCounter;

    let groups = [];
    if (typeof PesatContextEngine !== "undefined") {
      const { connectors, tabs } = await PesatContextEngine.getFilteredGrouped(query);
      if (thisQuery !== mentionQueryCounter) return; // stale result
      groups = [
        { title: "Tab Browser", items: tabs.slice(0, 20) },
        { title: "Connectors", items: connectors }
      ];
    }

    renderMentionPickerDOM(groups);
  }

  function closeMentionPicker() {
    if (mentionPicker) mentionPicker.classList.add("hidden");
    currentFilteredMentionSources = [];
    mentionQuery = "";
    mentionActiveIndex = 0;
  }

  // ── Caret-aware @ detection helpers ──
  function findMentionTrigger() {
    const pos = promptInput.selectionStart;
    if (pos == null) return null;
    const val = promptInput.value;

    // Walk backwards from caret to find '@'
    let atPos = -1;
    for (let i = pos - 1; i >= 0; i--) {
      const ch = val[i];
      if (ch === "@") {
        // Must be at start of input or preceded by whitespace
        if (i === 0 || /\s/.test(val[i - 1])) {
          atPos = i;
        }
        break;
      }
      if (/\s/.test(ch)) break; // hit space before @
    }

    if (atPos < 0) return null;

    const queryPart = val.slice(atPos + 1, pos);
    if (/\s/.test(queryPart)) return null; // space inside query = no longer active

    return { atPos, query: queryPart };
  }

  function selectMentionSource(source) {
    if (!source) return;
    if (!attachedContextSources.some(s => s.id === source.id)) {
      attachedContextSources.push(source);
      renderComposerChips();
    }

    // Bersihkan trigger @query dari textarea agar kolom teks tetap bersih untuk instruksi murni pengguna
    const val = promptInput.value;
    const pos = promptInput.selectionStart ?? val.length;
    const trigger = findMentionTrigger();

    let before, after;
    if (trigger) {
      before = val.slice(0, trigger.atPos);
      after = val.slice(pos);
    } else {
      before = val.slice(0, pos);
      after = val.slice(pos);
    }

    if (before.endsWith(" ") && after.startsWith(" ")) {
      after = after.slice(1);
    }

    promptInput.value = (before + after).trimStart();
    const newPos = before.length;
    promptInput.setSelectionRange(newPos, newPos);

    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(Math.max(promptInput.scrollHeight, 38), 140) + "px";

    closeMentionPicker();
    promptInput.focus();
  }

  async function handleIncomingFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    const MAX_ATTACHMENTS = Number(storedSettings?.maxAttachments) || 5;
    const MAX_TOTAL_BYTES = (Number(storedSettings?.maxTotalAttachmentMB) || 25) * 1024 * 1024;
    const currentTotalBytes = () => attachedContextSources.reduce(
      (sum, s) => sum + (Number(s?.metadata?.size) || 0), 0
    );
    for (const file of Array.from(fileList)) {
      // Batas jumlah lampiran
      if (attachedContextSources.length >= MAX_ATTACHMENTS) {
        const msg = `Batas ${MAX_ATTACHMENTS} lampiran tercapai. "${file.name}" tidak ditambahkan.`;
        appendLog(msg, "WARN");
        if (typeof showToast === "function") showToast(msg, "error", 3000);
        break;
      }
      // Batas total ukuran
      if (currentTotalBytes() + (file.size || 0) > MAX_TOTAL_BYTES) {
        const msg = `Total ukuran lampiran melebihi ${Math.round(MAX_TOTAL_BYTES / 1024 / 1024)}MB. "${file.name}" tidak ditambahkan.`;
        appendLog(msg, "WARN");
        if (typeof showToast === "function") showToast(msg, "error", 3000);
        continue;
      }
      showStatusIndicator("Reading attachment file...");
      try {
        if (typeof PesatFileEngine !== "undefined" && typeof PesatContextEngine !== "undefined") {
          const processed = await PesatFileEngine.processLocalFile(file);
          const sizeKb = Math.round(file.size / 1024);
          const sizeFormatted = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb || 1} KB`;
          const source = PesatContextEngine.createContextSource({
            type: processed.type === "image" ? "Image" : "File",
            name: file.name,
            title: file.name,
            content: processed.content || "",
            dataUrl: processed.dataUrl || null,
            metadata: {
              fileName: file.name,
              fileType: processed.type,
              size: file.size,
              sizeFormatted: sizeFormatted,
              summary: `${(processed.type || "file").toUpperCase()}, ${sizeFormatted}`,
              content: processed.content || "",
              extractedText: processed.content || "",
              fullText: processed.content || "",
              sampleText: (processed.content || "").substring(0, 500),
              dataUrl: processed.dataUrl || null
            }
          });
          attachedContextSources.push(source);
	          appendLog(`📎 File attached: ${file.name} (${sizeFormatted})`);
        }
      } catch (err) {
	        appendLog(`Failed to process file ${file.name}: ${err.message}`, "WARN");
        if (typeof showToast === "function") showToast(`Gagal: ${err.message}`, "error", 3000);
      }
    }
    hideStatusIndicator();
    renderComposerChips();
  }

  // ── Active Tab Context Persistent Switch (§ Mas Alfu Feedback) ──
  function updateActiveTabContextUI(tabTitle = "") {
    if (!btnToggleActiveTabContext) return;
    if (isActiveTabContextEnabled) {
      btnToggleActiveTabContext.classList.add("active");
      contextIndicatorDot?.classList.add("active");
      if (activeTabContextStatus) activeTabContextStatus.textContent = "Active Tab: ON";
      btnToggleActiveTabContext.title = tabTitle ? `Active Tab Context: ON (${tabTitle}). Click to disable.` : "Active Tab Context: ON. Click to disable.";
    } else {
      btnToggleActiveTabContext.classList.remove("active");
      contextIndicatorDot?.classList.remove("active");
      if (activeTabContextStatus) activeTabContextStatus.textContent = "Active Tab: OFF";
      btnToggleActiveTabContext.title = "Active Tab Context: OFF. Click to enable.";
    }
  }

  if (btnToggleActiveTabContext) {
    btnToggleActiveTabContext.addEventListener("click", () => {
      isActiveTabContextEnabled = !isActiveTabContextEnabled;
      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ pesat_active_tab_context: isActiveTabContextEnabled }).catch(() => {});
        }
      } catch (_) {}
      if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.query) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          updateActiveTabContextUI(tabs && tabs[0] ? tabs[0].title : "");
        });
      } else {
        updateActiveTabContextUI();
      }
      appendLog(isActiveTabContextEnabled ? "🌐 Active tab context enabled (automatic)." : "⚪ Active tab context disabled.");
    });
  }

  // Update visual state on init & when tab switches in Chrome
  if (typeof chrome !== "undefined" && chrome.tabs) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0]) updateActiveTabContextUI(tabs[0].title);
    });
    chrome.tabs.onActivated?.addListener(async (activeInfo) => {
      try {
        const tab = await chrome.tabs.get(activeInfo.tabId);
        if (tab) updateActiveTabContextUI(tab.title);
      } catch (_) {}
    });
    chrome.tabs.onUpdated?.addListener((tabId, changeInfo, tab) => {
      if (tab.active && changeInfo.title) {
        updateActiveTabContextUI(changeInfo.title);
      }
    });
  } else {
    updateActiveTabContextUI();
  }

  // ── Event Listeners Mention & Files ──
  if (btnTriggerMention) {
    btnTriggerMention.addEventListener("click", (e) => {
      e.stopPropagation();
      promptInput.focus();
      openMentionPicker("");
    });
  }

  // Klik di luar mention picker untuk menutup
  document.addEventListener("click", (e) => {
    if (mentionPicker && !mentionPicker.classList.contains("hidden")) {
      if (!mentionPicker.contains(e.target) && e.target !== btnTriggerMention && e.target !== promptInput) {
        closeMentionPicker();
      }
    }
  });

  if (btnAttachFile && fileInput) {
    btnAttachFile.addEventListener("click", () => {
      fileInput.click();
    });
    fileInput.addEventListener("change", (e) => {
      handleIncomingFiles(e.target.files);
      fileInput.value = "";
    });
  }

  // Drag and drop overlay (§ 5, 11)
  window.addEventListener("dragenter", (e) => {
    e.preventDefault();
    if (dropOverlay) dropOverlay.classList.remove("hidden");
  });
  window.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
  window.addEventListener("dragleave", (e) => {
    if (e.relatedTarget === null && dropOverlay) {
      dropOverlay.classList.add("hidden");
    }
  });
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    if (dropOverlay) dropOverlay.classList.add("hidden");
    if (e.dataTransfer?.files?.length > 0) {
      handleIncomingFiles(e.dataTransfer.files);
    }
  });

  // Clipboard paste with image/files
  promptInput.addEventListener("paste", (e) => {
    if (e.clipboardData?.files?.length > 0) {
      e.preventDefault();
      handleIncomingFiles(e.clipboardData.files);
    }
  });

  // Runtime Message Observer Listener (Download & Token Usage)
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "TOKEN_UPDATE" && msg.usage) {
      updateTokenTrackerUI(msg.usage);
      return;
    }

    if (msg && msg.action === "DOWNLOAD_COMPLETED_EVENT" && msg.downloadItem) {
      const item = msg.downloadItem;
	      appendLog(`⬇️ Download detected complete: ${item.filename} (${item.fileSize} bytes)`);
      if (typeof PesatContextEngine !== "undefined") {
        const downloadSource = PesatContextEngine.createContextSource({
          type: "Download",
          name: item.filename,
          metadata: { ...item }
        });
        if (activeTask) {
          activeTask.contextSources.push(downloadSource);
          activeTask.scratchpad.push({
            step: activeTask.stepsUsed,
            subtask: activeTask.currentSubtask,
            observation: `File terunduh dari browser: ${item.filename} (${item.fileSize} bytes)`,
            action: "download_complete",
            result: "success"
          });
          persistTask();
        }
      }
    }
  });

  promptInput.addEventListener("input", () => {
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(Math.max(promptInput.scrollHeight, 38), 140) + "px";

    const trigger = findMentionTrigger();
    if (trigger) {
      openMentionPicker(trigger.query);
    } else {
      closeMentionPicker();
    }
  });

  promptInput.addEventListener("keydown", (e) => {
    // Navigasi keyboard mention picker
    if (mentionPicker && !mentionPicker.classList.contains("hidden") && currentFilteredMentionSources.length > 0) {
      const items = mentionPickerList?.querySelectorAll(".mention-picker-item");
      if (e.key === "ArrowDown") {
        e.preventDefault();
        mentionActiveIndex = (mentionActiveIndex + 1) % currentFilteredMentionSources.length;
        items?.forEach((it, idx) => it.classList.toggle("active", idx === mentionActiveIndex));
        items?.[mentionActiveIndex]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        mentionActiveIndex = (mentionActiveIndex - 1 + currentFilteredMentionSources.length) % currentFilteredMentionSources.length;
        items?.forEach((it, idx) => it.classList.toggle("active", idx === mentionActiveIndex));
        items?.[mentionActiveIndex]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        const sel = currentFilteredMentionSources[mentionActiveIndex];
        if (sel) selectMentionSource(sel);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        closeMentionPicker();
        return;
      }
    }

    if (e.key === "Escape" && isAgentRunning) {
      e.preventDefault();
      abortAgentExecution("Pengguna menekan tombol Escape.");
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isAgentRunning) {
        handleSend();
      }
    }
  });

  // ═══════════════════════════════════════════════════
  // HELPERS: STATUS, STOP, LOG, ABORT
  // ═══════════════════════════════════════════════════
  function setAgentRunning(running) {
    isAgentRunning = running;
    agentStatus.textContent = running ? "Working" : "Ready";
    if (running) {
      agentStatus.classList.add("working");
      stopBar.classList.remove("hidden");
      if (btnSend) {
        btnSend.classList.add("stop-btn");
        btnSend.title = "Hentikan / Batal Proses AI (Klik untuk STOP)";
        btnSend.innerHTML = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <rect x="5" y="5" width="14" height="14" rx="2" ry="2"></rect>
          </svg>
        `;
      }
      sendToContentScript({
        type: "LOCK_PAGE",
        message: "Tab ini sedang dikontrol oleh Pesat AI Agent... (Halaman dikunci agar AI fokus)"
      }).catch(() => {});
    } else {
      agentStatus.classList.remove("working");
      stopBar.classList.add("hidden");
      if (btnSend) {
        btnSend.classList.remove("stop-btn");
        btnSend.title = "Kirim Perintah (Enter)";
        btnSend.innerHTML = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"></line>
            <polyline points="5 12 12 5 19 12"></polyline>
          </svg>
        `;
      }
      sendToContentScript({ type: "UNLOCK_PAGE" }).catch(() => {});
    }
  }

  function abortAgentExecution(reason = "Otomatisasi dihentikan oleh pengguna.") {
    shouldStopAgent = true;
    if (activeAbortController) {
      try {
        activeAbortController.abort();
      } catch (e) {}
      activeAbortController = null;
    }
    if (planApprovalResolver) { planApprovalResolver(false); planApprovalResolver = null; }
    if (askUserResolver) { askUserResolver(null); askUserResolver = null; }
    if (confirmResolver) { confirmResolver({ approved: false, cancelled: true }); confirmResolver = null; }
    if (activeTask) {
      activeTask.status = "PAUSED";
      refreshTaskCard();
	      appendLog(`🛑 Task stopped: ${reason}`, "WARN");
      persistTask();
      activeTask = null;
      taskCardMsgIndex = -1;
    }
    setAgentRunning(false);
    hideStatusIndicator();

    // Kirim sinyal ABORT_AGENT_LOOP ke background.js dan content script
    try {
      chrome.runtime.sendMessage({ action: "ABORT_AGENT_LOOP", type: "ABORT_AGENT_LOOP", reason });
    } catch (_) {}
    sendToContentScript({ type: "UNLOCK_PAGE" }).catch(() => {});
    sendToContentScript({ type: "CLEAR_MARKERS" }).catch(() => {});
    appendLog(`🛑 ${reason}`);
  }

  btnStopAgent.addEventListener("click", () => {
    abortAgentExecution("Otomatisasi dihentikan via Stop Bar.");
  });

  function appendLog(logText, level = "INFO", details = null, type = "EVENT") {
    if (typeof PesatLogger !== "undefined" && typeof PesatLogger.sendRemoteLog === "function") {
      PesatLogger.sendRemoteLog({
        level,
        source: "SIDEPANEL",
        type,
        message: logText,
        details,
        sessionId: currentSessionId
      });
    }

    if (logContent) {
      if (logContent.querySelector(".log-empty")) {
        logContent.innerHTML = "";
      }
      const logItem = document.createElement("div");
      logItem.className = "log-item";
      const time = new Date().toLocaleTimeString();
      logItem.textContent = `[${time}] ${logText}`;
      logContent.appendChild(logItem);
      logContent.scrollTop = logContent.scrollHeight;
    }
  }

  function escapeHtml(text) {
    if (!text) return "";
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ═══════════════════════════════════════════════════
  // HEADER & DRAWERS & EXPORT
  // ═══════════════════════════════════════════════════
  if (btnClearCurrentChat) {
    btnClearCurrentChat.addEventListener("click", () => {
      const s = getCurrentSession();
      if (!s || s.messages.length === 0) {
        appendLog("Current chat session is already clean.");
        return;
      }
      if (clearChatModal) clearChatModal.classList.remove("hidden");
    });
  }

  if (btnCancelClearChat) {
    btnCancelClearChat.addEventListener("click", () => {
      if (clearChatModal) clearChatModal.classList.add("hidden");
    });
  }

  if (btnConfirmClearChat) {
    btnConfirmClearChat.addEventListener("click", () => {
      if (clearChatModal) clearChatModal.classList.add("hidden");
      clearCurrentSessionChat();
    });
  }

  btnNewChat.addEventListener("click", () => {
    historyDrawer?.classList.add("hidden");
    memoryDrawer?.classList.add("hidden");
    settingsPanel?.classList.add("hidden");
    moreDropdown?.classList.add("hidden");
    createNewSession();
  });
  btnDrawerNewChat.addEventListener("click", () => createNewSession());

  btnHistory.addEventListener("click", () => {
    moreDropdown?.classList.add("hidden");
    const isHidden = historyDrawer.classList.toggle("hidden");
    if (!isHidden) {
      memoryDrawer?.classList.add("hidden");
      settingsPanel?.classList.add("hidden");
    }
  });
  btnCloseHistory.addEventListener("click", () => {
    historyDrawer.classList.add("hidden");
  });
  btnClearHistory.addEventListener("click", async () => {
    if (await showConfirm("Hapus semua riwayat percakapan?")) {
      sessions = [];
      createNewSession();
    }
  });

  btnSettings.addEventListener("click", () => {
    moreDropdown?.classList.add("hidden");
    const isHidden = settingsPanel.classList.toggle("hidden");
    if (!isHidden) {
      historyDrawer?.classList.add("hidden");
      memoryDrawer?.classList.add("hidden");
      refreshGoogleStatus();
    }
  });

  // ── Memory Drawer Management (Phase 2) ──
  let activeMemoryCategory = "all";

  async function renderMemoryList() {
    if (!memoryList) return;
    await globalThis.PesatMemoryEngine?.init?.();
    const all = globalThis.PesatMemoryEngine?.getAll?.() || { profile: [], preferences: [], guardrails: [], skills: [] };

    let items = [];
    if (activeMemoryCategory === "all") {
      items = [
        ...all.profile.map(i => ({ ...i, category: "profile" })),
        ...all.preferences.map(i => ({ ...i, category: "preferences" })),
        ...all.guardrails.map(i => ({ ...i, category: "guardrails" })),
        ...all.skills.map(i => ({ ...i, category: "skills" }))
      ];
    } else {
      items = (all[activeMemoryCategory] || []).map(i => ({ ...i, category: activeMemoryCategory }));
    }

    items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    if (items.length === 0) {
      memoryList.innerHTML = `<div class="history-empty" id="memoryEmptyState">Belum ada memori untuk kategori ini.</div>`;
      return;
    }

    const badgeLabels = {
      profile: "Profil",
      preferences: "Preferensi",
      guardrails: "Pantangan",
      skills: "Skill Situs"
    };

    memoryList.innerHTML = items.map(item => `
      <div class="memory-card" data-id="${item.id}">
        <span class="memory-badge badge-${item.category}">${badgeLabels[item.category] || item.category}</span>
        <div class="memory-content">
          <div class="memory-text">${escapeHtml(item.text)}</div>
          ${item.domain ? `<div class="memory-meta">🌐 Domain: ${escapeHtml(item.domain)}</div>` : ""}
        </div>
        <button type="button" class="memory-del-btn" data-id="${item.id}" title="Hapus memori">✕</button>
      </div>
    `).join("");

    memoryList.querySelectorAll(".memory-del-btn").forEach(btn => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-id");
        if (id) {
          await globalThis.PesatMemoryEngine?.remove?.(id);
          renderMemoryList();
        }
      };
    });
  }

  if (btnMemory && memoryDrawer) {
    btnMemory.addEventListener("click", () => {
      const isHidden = memoryDrawer.classList.toggle("hidden");
      if (!isHidden) {
        historyDrawer?.classList.add("hidden");
        settingsPanel?.classList.add("hidden");
        renderMemoryList();
      }
    });
  }

  if (btnCloseMemory && memoryDrawer) {
    btnCloseMemory.addEventListener("click", () => {
      memoryDrawer.classList.add("hidden");
    });
  }

  document.querySelectorAll(".memory-filter-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".memory-filter-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      activeMemoryCategory = tab.getAttribute("data-category") || "all";
      renderMemoryList();
    });
  });

  const btnToggleMemoryGuide = document.getElementById("btnToggleMemoryGuide");
  const memoryGuideContent = document.getElementById("memoryGuideContent");
  const memoryGuideArrow = document.getElementById("memoryGuideArrow");

  if (btnToggleMemoryGuide && memoryGuideContent) {
    btnToggleMemoryGuide.addEventListener("click", () => {
      const isHidden = memoryGuideContent.classList.toggle("hidden");
      if (memoryGuideArrow) {
        memoryGuideArrow.textContent = isHidden ? "▼" : "▲";
      }
    });
  }

  const categoryPlaceholders = {
    preferences: "Contoh: Jawaban selalu ringkas dalam tabel Markdown",
    profile: "Contoh: Saya pemilik bengkel di BSD",
    guardrails: "Contoh: Jangan gunakan kata klise pembuka",
    skills: "Contoh: tokopedia.com: Urutkan harga terendah"
  };

  if (memoryCategorySelect && memoryInputText) {
    memoryCategorySelect.addEventListener("change", () => {
      const cat = memoryCategorySelect.value;
      memoryInputText.placeholder = categoryPlaceholders[cat] || "Ketik aturan baru...";
    });
  }

  if (btnAddMemory && memoryInputText) {
    const handleAdd = async () => {
      const val = memoryInputText.value.trim();
      const cat = memoryCategorySelect ? memoryCategorySelect.value : "preferences";
      if (!val) {
        memoryInputText.focus();
        memoryInputText.classList.add("input-shake");
        const prevPlaceholder = memoryInputText.placeholder;
        memoryInputText.placeholder = "⚠️ Ketik teks aturan di sini dulu!";
        setTimeout(() => {
          memoryInputText.classList.remove("input-shake");
          memoryInputText.placeholder = prevPlaceholder || "Ketik aturan baru...";
        }, 2000);
        return;
      }
      try {
        btnAddMemory.style.transform = "scale(0.9)";
        await globalThis.PesatMemoryEngine?.add?.(cat, val);
        memoryInputText.value = "";
        await renderMemoryList();
      } finally {
        setTimeout(() => { btnAddMemory.style.transform = ""; }, 150);
      }
    };
    btnAddMemory.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleAdd();
    });
    memoryInputText.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAdd();
      }
    });
  }

  if (btnClearMemory) {
    btnClearMemory.addEventListener("click", async () => {
      if (await showConfirm("Hapus semua memori dan aturan tersimpan?")) {
        await globalThis.PesatMemoryEngine?.clear?.();
        renderMemoryList();
      }
    });
  }

  function getModelBadge(m) {
    if (m && m.badge) return { text: m.badge, cls: m.badge === "Fast" ? "flash" : (m.badge === "Smart" ? "pro" : "") };
    const id = String((m && m.id) || "").toLowerCase();
    if (id === "pesat-flash") return { text: "Fast", cls: "flash" };
    if (id === "pesat-pro") return { text: "Smart", cls: "pro" };
    if (id.startsWith("pesat-")) return { text: "Fast", cls: "flash" };
    if (id.startsWith("gpt-") || id.startsWith("gemini") || id.startsWith("claude") || id.startsWith("deepseek") || id.startsWith("o1") || id.startsWith("o3")) return { text: "BYOK", cls: "" };
    return { text: "Custom", cls: "" };
  }

  function setActiveModel(modelId, opts) {
    opts = opts || {};
    if (!modelId) return;
    activeModelId = modelId;
    if (typeof storedSettings !== "undefined" && storedSettings) storedSettings.modelName = modelId;
    if (composerModelName) composerModelName.textContent = modelId;
    if (typeof modelNameInput !== "undefined" && modelNameInput) modelNameInput.value = modelId;
    renderComposerModelDropdown();
    if (typeof updateTokenTrackerUI === "function") updateTokenTrackerUI();
    if (!opts.skipPersist) {
      try { chrome.storage.local.set({ modelName: modelId }); } catch (_) {}
    }
  }

  async function mergeAvailableModels(ids) {
    if (!Array.isArray(ids) || ids.length === 0) return 0;
    const existing = new Set(modelsList.map(m => String((m && m.id) || "").toLowerCase()));
    let added = 0;
    for (const raw of ids) {
      const id = String(raw || "").trim();
      if (!id || existing.has(id.toLowerCase())) continue;
      modelsList.push({ id: id, name: id, context: "1M", enabled: true, provider: "custom", badge: "Custom" });
      existing.add(id.toLowerCase());
      added++;
    }
    if (added > 0) {
      try { await chrome.storage.local.set({ pesat_models: modelsList }); } catch (_) {}
      renderAllModelLists();
      appendLog(`Imported ${added} model(s) from provider into model list.`);
    }
    return added;
  }

  function renderComposerModelDropdown(filterText) {
    const listEl = document.getElementById("modelDropdownList");
    if (!listEl) return;
    const searchEl = document.getElementById("modelDropdownSearch");
    const searchRow = document.getElementById("modelDropdownSearchRow");
    if (typeof filterText !== "string") filterText = searchEl ? (searchEl.value || "") : "";
    const enabled = modelsList.filter(m => m && m.enabled !== false && m.id);
    if (searchRow) searchRow.classList.toggle("hidden", enabled.length <= 10);
    const q = filterText.trim().toLowerCase();
    const filtered = q
      ? enabled.filter(m => String(m.id).toLowerCase().includes(q) || String(m.name || "").toLowerCase().includes(q))
      : enabled.slice();
    filtered.sort((a, b) => {
      const aActive = a.id === activeModelId ? 0 : 1;
      const bActive = b.id === activeModelId ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return String(a.name || a.id).localeCompare(String(b.name || b.id));
    });
    listEl.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "model-dropdown-empty";
      empty.textContent = q ? "No models match your search." : "No models available. Add one in Provider & API Settings.";
      listEl.appendChild(empty);
      return;
    }
    for (const m of filtered) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "model-option-btn" + (m.id === activeModelId ? " active" : "");
      btn.setAttribute("data-model", m.id);
      const badge = getModelBadge(m);
      const info = document.createElement("div");
      info.className = "model-opt-info";
      const title = document.createElement("div");
      title.className = "model-opt-name";
      title.textContent = (m.id === activeModelId ? "✓ " : "") + (m.name || m.id);
      const desc = document.createElement("div");
      desc.className = "model-opt-desc";
      desc.textContent = m.context ? (m.context + " context") : "Custom model";
      info.append(title, desc);
      const badgeEl = document.createElement("span");
      badgeEl.className = "model-opt-badge" + (badge.cls ? " " + badge.cls : "");
      badgeEl.textContent = badge.text;
      btn.append(info, badgeEl);
      listEl.appendChild(btn);
    }
  }

  const composerModelDropdown = document.getElementById("composerModelDropdown");
  const modelDropdownList = document.getElementById("modelDropdownList");
  const btnOpenSettingsFromPill = document.getElementById("btnOpenSettingsFromPill");

  if (btnComposerModel && composerModelDropdown) {
    btnComposerModel.addEventListener("click", (e) => {
      e.stopPropagation();
      renderComposerModelDropdown();
      composerModelDropdown.classList.toggle("hidden");
    });
  }

  const modelDropdownSearchEl = document.getElementById("modelDropdownSearch");
  if (modelDropdownSearchEl) {
    modelDropdownSearchEl.addEventListener("input", (e) => {
      e.stopPropagation();
      renderComposerModelDropdown(e.target.value);
    });
    modelDropdownSearchEl.addEventListener("click", (e) => e.stopPropagation());
  }

  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      let dirty = false;
      if (changes.pesat_models && Array.isArray(changes.pesat_models.newValue) && changes.pesat_models.newValue.length > 0) {
        modelsList = changes.pesat_models.newValue;
        dirty = true;
      }
      if (changes.modelName && changes.modelName.newValue) {
        activeModelId = changes.modelName.newValue;
        if (typeof storedSettings !== "undefined" && storedSettings) storedSettings.modelName = activeModelId;
        if (composerModelName) composerModelName.textContent = activeModelId;
        dirty = true;
      }
      if (dirty) {
        renderComposerModelDropdown();
        renderAllModelLists();
      }
    });
  }

  if (btnOpenSettingsFromPill) {
    btnOpenSettingsFromPill.addEventListener("click", () => {
      composerModelDropdown?.classList.add("hidden");
      settingsPanel?.classList.remove("hidden");
      refreshGoogleStatus();
    });
  }

  if (modelDropdownList) {
    modelDropdownList.addEventListener("click", async (e) => {
      e.stopPropagation();
      const optBtn = e.target.closest(".model-option-btn");
      if (!optBtn) return;
      const modelId = optBtn.getAttribute("data-model");
      if (modelId) {
        if (!modelsList.some(m => m.id === modelId)) {
          modelsList.push({ id: modelId, name: modelId, context: "1M", enabled: true, provider: "custom", badge: "Custom" });
          try { await chrome.storage.local.set({ pesat_models: modelsList }); } catch (_) {}
        }
        setActiveModel(modelId);
        if (composerModelDropdown) composerModelDropdown.classList.add("hidden");
        appendLog(`AI model switched to: ${modelId}`);
        renderAllModelLists();
        // Perbarui tampilan context window agar sesuai model yang baru dipilih.
        if (typeof updateTokenTrackerUI === "function") updateTokenTrackerUI();
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (composerModelDropdown && !composerModelDropdown.contains(e.target) && e.target !== btnComposerModel) {
      composerModelDropdown.classList.add("hidden");
    }
  });

  async function checkPendingPrompt() {
    try {
      const storageArea = (chrome.storage && chrome.storage.session) ? chrome.storage.session : chrome.storage.local;
      const data = await storageArea.get(["pesat_pending_prompt"]);
      if (data && data.pesat_pending_prompt && data.pesat_pending_prompt.prompt) {
        const prompt = data.pesat_pending_prompt.prompt;
        await storageArea.remove(["pesat_pending_prompt"]);
        if (promptInput) {
          promptInput.value = prompt;
          autoResizeTextarea();
          promptInput.focus();
        }
      }
    } catch (_) {}
  }

  if (chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.action === "INJECT_PENDING_PROMPT" && msg.prompt) {
        if (promptInput) {
          promptInput.value = msg.prompt;
          autoResizeTextarea();
          promptInput.focus();
        }
      }
    });
  }

  btnCloseSettings.addEventListener("click", () => { clearTimeout(autoSaveTimer); persistSettings({ close: true, log: false }); });
  btnCancelSettings.addEventListener("click", () => { clearTimeout(autoSaveTimer); persistSettings({ close: true, log: false }); });

  // Global UX Keyboard Handler: Tutup dialog dengan tombol Escape
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (clearChatModal && !clearChatModal.classList.contains("hidden")) {
        clearChatModal.classList.add("hidden");
      }
      if (settingsPanel && !settingsPanel.classList.contains("hidden")) {
        settingsPanel.classList.add("hidden");
      }
      if (historyDrawer && !historyDrawer.classList.contains("hidden")) {
        historyDrawer.classList.add("hidden");
      }
      if (memoryDrawer && !memoryDrawer.classList.contains("hidden")) {
        memoryDrawer.classList.add("hidden");
      }
    }
  });

  if (logToggle && logContent) {
    logToggle.addEventListener("click", () => {
      const isHidden = logContent.classList.toggle("hidden");
      if (logIcon) logIcon.textContent = isHidden ? "▼" : "▲";
    });
  }

  const btnExportHistory = document.getElementById("btnExportHistory");
  if (btnExportHistory) {
    btnExportHistory.addEventListener("click", () => {
      const formatTimestamp = (value) => {
        if (value === undefined || value === null || value === "") return "";
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? "" : date.toISOString();
      };
      const history = sessions
        .filter((session) => Array.isArray(session.messages) && session.messages.length > 0)
        .map((session) => {
          const title = String(session.title || "Percakapan tanpa judul").replace(/\s+/g, " ").trim();
          const sessionId = String(session.id || "").replace(/`/g, "\\`");
          const lastActivity = formatTimestamp(session.timestamp);
          const messages = session.messages.map((message) => {
            const role = message.role === "user" ? "Pengguna" : (message.role === "assistant" ? "Asisten" : String(message.role || "Lainnya"));
            const timestamp = formatTimestamp(message.timestamp);
            const content = typeof message.content === "string"
              ? message.content
              : (message.content == null ? "" : JSON.stringify(message.content, null, 2));
            return `### ${role}${timestamp ? ` — ${timestamp}` : ""}\n\n${content || "_(Pesan kosong)_"}`;
          });
          return [
            `## ${title}`,
            sessionId ? `- **ID sesi:** \`${sessionId}\`` : "",
            lastActivity ? `- **Aktivitas terakhir:** ${lastActivity}` : "",
            "",
            messages.join("\n\n---\n\n")
          ].filter(Boolean).join("\n");
        });
      const markdown = [
        "# Riwayat Percakapan Pesat AI",
        "",
        history.length ? history.join("\n\n---\n\n") : "Belum ada riwayat percakapan."
      ].join("\n");
      let downloadUrl = "";
      try {
        const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
        downloadUrl = URL.createObjectURL(blob);
        const downloadAnchor = document.createElement("a");
        downloadAnchor.href = downloadUrl;
        downloadAnchor.download = `pesat_agent_history_${Date.now()}.md`;
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        appendLog("📥 Conversation history exported as Markdown.");
      } catch (error) {
        if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        appendLog(`Conversation history export failed: ${error.message}`, "ERROR");
        if (typeof showToast === "function") showToast("Gagal mengekspor riwayat percakapan.", "error", 3000);
      }
    });
  }

  // ── Onboarding Wizard Extra Controls ──
  function closeOnboardingModal() {
    document.body.classList.remove("wizard-active");
    if (onboardingModal) {
      onboardingModal.classList.add("hidden");
      onboardingModal.style.display = "none";
      onboardingModal.style.pointerEvents = "none";
    }
    const chatArea = document.getElementById("chatArea");
    if (chatArea) chatArea.style.display = "";
    const welcomeView = document.getElementById("welcomeView");
    if (welcomeView) welcomeView.style.display = "";
  }
  if (btnWizardClose && onboardingModal) {
    btnWizardClose.addEventListener("click", closeOnboardingModal);
  }
  if (onboardingModal) {
    onboardingModal.addEventListener("click", (e) => {
      if (e.target === onboardingModal) closeOnboardingModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && onboardingModal && !onboardingModal.classList.contains("hidden")) {
      closeOnboardingModal();
    }
  });
  if (btnWizardMore) {
    btnWizardMore.addEventListener("click", () => {
      settingsPanel?.classList.toggle("hidden");
    });
  }
  if (wizardProvider) {
    const PROVIDER_URLS = {
      pesatrouter: "https://api.pesatrouter.com/v1",
      openrouter: "https://openrouter.ai/api/v1",
      openai: "https://api.openai.com/v1",
      google: "https://generativelanguage.googleapis.com/v1beta/openai",
      custom: ""
    };
    wizardProvider.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "custom") {
        if (wizardBaseUrl) wizardBaseUrl.value = "";
      } else if (PROVIDER_URLS[val]) {
        if (wizardBaseUrl) wizardBaseUrl.value = PROVIDER_URLS[val];
      }
    });
  }
  if (settingsProviderSelect) {
    const SETTINGS_PROVIDER_URLS = {
      pesatrouter: "https://api.pesatrouter.com/v1",
      openrouter: "https://openrouter.ai/api/v1",
      openai: "https://api.openai.com/v1",
      google: "https://generativelanguage.googleapis.com/v1beta/openai",
      custom: ""
    };
    settingsProviderSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "custom") {
        if (apiUrlInput) apiUrlInput.value = "";
      } else if (SETTINGS_PROVIDER_URLS[val]) {
        if (apiUrlInput) apiUrlInput.value = SETTINGS_PROVIDER_URLS[val];
      }
    });
  }
  if (wizardApiKey) {
    wizardApiKey.addEventListener("input", (e) => {
      const key = (e.target.value || "").trim();
      if (!wizardProvider) return;
      if (key.startsWith("sk-ant-")) { wizardProvider.value = "custom"; if (wizardBaseUrl) wizardBaseUrl.value = "https://api.anthropic.com/v1"; }
      else if (key.startsWith("AIza")) { wizardProvider.value = "google"; if (wizardBaseUrl) wizardBaseUrl.value = "https://generativelanguage.googleapis.com/v1beta/openai"; }
    });
  }
  if (wizardProviderToggle) {
    wizardProviderToggle.addEventListener("change", (e) => {
      if (settingsProviderToggle) settingsProviderToggle.checked = e.target.checked;
      appendLog(e.target.checked ? "Provider PesatRouter diaktifkan." : "Provider PesatRouter dinonaktifkan.");
    });
  }
  if (settingsProviderToggle) {
    settingsProviderToggle.addEventListener("change", (e) => {
      if (wizardProviderToggle) wizardProviderToggle.checked = e.target.checked;
      appendLog(e.target.checked ? "Provider PesatRouter diaktifkan." : "Provider PesatRouter dinonaktifkan.");
    });
  }

  // ═══════════════════════════════════════════════════
  // UI REDESIGN v3 — Generic Modal, Toast, Unified Menu Drawer
  // Diadopsi selektif dari commit 61b629f (hanya UI/UX, bukan perubahan engine)
  // ═══════════════════════════════════════════════════

  // ── Generic Modal Dialog (menggantikan alert/confirm/prompt bawaan) ──
  let genericModalResolve = null;

  function closeGenericModal(result) {
    if (genericModal) genericModal.classList.add("hidden");
    if (genericModalResolve) {
      genericModalResolve(result);
      genericModalResolve = null;
    }
  }

  if (genericModal) {
    genericModal.addEventListener("click", (e) => {
      if (e.target === genericModal) closeGenericModal(null);
    });
  }

  function showModal({
    type = "alert",
    title = "Perhatian",
    message = "",
    defaultValue = "",
    okLabel = "OK",
    cancelLabel = "Dismiss",
    destructive = false
  } = {}) {
    return new Promise((resolve) => {
      if (!genericModal) { resolve(null); return; }
      genericModalResolve = resolve;

      if (genericModalTitle) genericModalTitle.textContent = title;
      if (genericModalDesc) genericModalDesc.textContent = message;
      if (genericModalInputValue) genericModalInputValue.value = defaultValue || "";

      if (genericModalIcon) {
        if (type === "confirm" || destructive) {
          genericModalIcon.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
          genericModalIcon.style.color = destructive ? "var(--status-red)" : "var(--brand-primary)";
          genericModalIcon.style.background = destructive ? "var(--status-red-soft)" : "var(--brand-soft, var(--bg-subtle))";
        } else {
          genericModalIcon.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 22s4-4 9-4 9 4 9 4"/><path d="M16 16.2A6.2 6.2 0 0 1 12.8 18c-1.7 0-3.2-.8-4-2"/></svg>`;
          genericModalIcon.style.color = "var(--brand-primary)";
          genericModalIcon.style.background = "var(--brand-soft, var(--bg-subtle))";
        }
      }

      if (genericModalInput) {
        if (type === "prompt") {
          genericModalInput.style.display = "block";
          setTimeout(() => genericModalInputValue?.focus(), 50);
        } else {
          genericModalInput.style.display = "none";
        }
      }

      if (genericModalCancel) {
        genericModalCancel.style.display = (type === "confirm" || type === "prompt") ? "inline-flex" : "none";
        genericModalCancel.textContent = cancelLabel;
      }
      if (genericModalOk) {
        genericModalOk.textContent = okLabel;
        genericModalOk.className = `btn ${destructive ? "btn-danger-pill" : "btn-primary-pill"}`;
      }

      genericModal.classList.remove("hidden");

      if (genericModalOk) {
        genericModalOk.addEventListener("click", () => {
          closeGenericModal(type === "prompt" ? (genericModalInputValue?.value ?? "") : true);
        }, { once: true });
      }
      if (genericModalCancel) {
        genericModalCancel.addEventListener("click", () => {
          closeGenericModal(null);
        }, { once: true });
      }
    });
  }

  function showAlert(message, title = "Perhatian") {
    return showModal({ type: "alert", title, message });
  }
  function showConfirm(message, title = "Konfirmasi") {
    return showModal({ type: "confirm", title, message });
  }
  function showPrompt(message, title = "Input", defaultValue = "") {
    return showModal({ type: "prompt", title, message, defaultValue });
  }

  // ── Toast System ──
  function ensureToastContainer() {
    let tc = document.getElementById("toastContainer");
    if (!tc) {
      tc = document.createElement("div");
      tc.id = "toastContainer";
      tc.className = "toast-pill";
      tc.style.position = "fixed";
      tc.style.top = "16px";
      tc.style.right = "16px";
      tc.style.zIndex = "9999";
      tc.style.display = "flex";
      tc.style.flexDirection = "column";
      tc.style.gap = "8px";
      tc.style.pointerEvents = "none";
      document.body.appendChild(tc);
    }
    return tc;
  }

  function showToast(message, type = "info", duration = 4000) {
    const tc = ensureToastContainer();
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;
    el.style.padding = "10px 14px";
    el.style.borderRadius = "10px";
    el.style.color = "#FFFFFF";
    el.style.fontSize = "13px";
    el.style.fontWeight = "600";
    el.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
    el.style.display = "flex";
    el.style.alignItems = "center";
    el.style.gap = "8px";
    el.style.animation = "toastSlideIn 0.3s ease forwards";
    el.textContent = message;
    if (type === "success") el.style.background = "var(--status-green)";
    else if (type === "error") el.style.background = "var(--status-red)";
    else el.style.background = "var(--text-primary)";
    tc.appendChild(el);
    setTimeout(() => {
      el.style.animation = "toastSlideOut 0.3s ease forwards";
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  // ── Unified Menu Drawer: tab switching ──
  const drawerTabs = document.querySelectorAll(".d-tab-btn");
  const drawerPanels = document.querySelectorAll(".drawer-tab-panel");
  const btnDrawerTabNext = document.getElementById("btnDrawerTabNext");
  const menuDrawer = document.getElementById("menuDrawer");
  const btnCloseMenuDrawer = document.getElementById("btnCloseMenuDrawer");
  const btnMenuDrawerClose = document.getElementById("btnMenuDrawerClose");

  function openDrawer() {
    if (menuDrawer) menuDrawer.hidden = false;
    showDrawerTab("drawerTabAccount");
  }

  function closeDrawer() {
    if (menuDrawer) menuDrawer.hidden = true;
  }

  function showDrawerTab(tabId) {
    drawerTabs.forEach(t => {
      t.classList.remove("active");
      t.setAttribute("aria-pressed", "false");
    });
    drawerPanels.forEach(p => { p.hidden = true; });
    const activeTab = document.querySelector(`.d-tab-btn[data-tab="${tabId}"]`);
    const activePanel = document.getElementById(tabId);
    if (activeTab) {
      activeTab.classList.add("active");
      activeTab.setAttribute("aria-pressed", "true");
    }
    if (activePanel) activePanel.hidden = false;
  }

  drawerTabs.forEach(btn => {
    btn.addEventListener("click", () => {
      const tabId = btn.getAttribute("data-tab");
      if (tabId) showDrawerTab(tabId);
    });
  });

  if (btnDrawerTabNext) {
    btnDrawerTabNext.addEventListener("click", () => {
      const tabsOrder = ["drawerTabAccount", "drawerTabSkills", "drawerTabUtilitas"];
      const current = Array.from(drawerTabs).findIndex(t => t.classList.contains("active"));
      const nextIndex = (current + 1) % tabsOrder.length;
      showDrawerTab(tabsOrder[nextIndex]);
    });
  }

  if (btnCloseMenuDrawer) btnCloseMenuDrawer.addEventListener("click", closeDrawer);
  if (btnMenuDrawerClose) btnMenuDrawerClose.addEventListener("click", closeDrawer);

  // Drawer navigation items
  const btnOpenSettingsFromDrawer = document.getElementById("btnOpenSettingsFromDrawer");
  const btnOpenWizardFromDrawer = document.getElementById("btnOpenWizardFromDrawer");
  const btnOpenGoogleFromDrawer = document.getElementById("btnOpenGoogleFromDrawer");
  const btnOpenMemoryFromDrawer = document.getElementById("btnOpenMemoryFromDrawer");
  const btnOpenHistoryFromDrawer = document.getElementById("btnOpenHistoryFromDrawer");
  const btnOpenBugFromDrawer = document.getElementById("btnOpenBugFromDrawer");
  const btnOpenShortcutsFromDrawer = document.getElementById("btnOpenShortcutsFromDrawer");
  const btnClearHistoryFromDrawer = document.getElementById("btnClearHistoryFromDrawer");
  const btnClearMemoryFromDrawer = document.getElementById("btnClearMemoryFromDrawer");

  if (btnOpenSettingsFromDrawer) {
    btnOpenSettingsFromDrawer.addEventListener("click", () => {
      closeDrawer();
      const sp = document.getElementById("settingsPanel");
      if (sp) sp.classList.remove("hidden");
    });
  }
  if (btnOpenWizardFromDrawer) {
    btnOpenWizardFromDrawer.addEventListener("click", () => {
      closeDrawer();
      document.body.classList.add("wizard-active");
      const om = document.getElementById("onboardingModal");
      if (om) { om.classList.remove("hidden"); om.style.display = "flex"; om.style.pointerEvents = ""; }
    });
  }
  if (btnOpenGoogleFromDrawer) {
    btnOpenGoogleFromDrawer.addEventListener("click", () => {
      closeDrawer();
      const sp = document.getElementById("settingsPanel");
      if (sp) sp.classList.remove("hidden");
    });
  }
  if (btnOpenMemoryFromDrawer) {
    btnOpenMemoryFromDrawer.addEventListener("click", () => {
      closeDrawer();
      const md = document.getElementById("memoryDrawer");
      if (md) md.classList.toggle("hidden");
    });
  }
  if (btnOpenHistoryFromDrawer) {
    btnOpenHistoryFromDrawer.addEventListener("click", () => {
      closeDrawer();
      const hd = document.getElementById("historyDrawer");
      if (hd) hd.classList.toggle("hidden");
    });
  }
  if (btnOpenBugFromDrawer) {
    btnOpenBugFromDrawer.addEventListener("click", () => {
      closeDrawer();
      openBugReportModal();
    });
  }
  if (btnOpenShortcutsFromDrawer) {
    btnOpenShortcutsFromDrawer.addEventListener("click", () => {
      closeDrawer();
      showToast("Pintasan: Ctrl+Shift+Y buka side panel.", "info", 2500);
    });
  }
  if (btnClearHistoryFromDrawer) {
    btnClearHistoryFromDrawer.addEventListener("click", async () => {
      closeDrawer();
      if (await showConfirm("Hapus semua riwayat percakapan?")) {
        sessions = [];
        createNewSession();
      }
    });
  }
  if (btnClearMemoryFromDrawer) {
    btnClearMemoryFromDrawer.addEventListener("click", async () => {
      closeDrawer();
      if (await showConfirm("Hapus semua memori dan aturan?")) {
        await globalThis.PesatMemoryEngine?.clear?.();
        renderMemoryList();
      }
    });
  }

  // Buka drawer melalui tombol More Menu di header
  if (btnMoreMenu) {
    btnMoreMenu.addEventListener("click", (e) => {
      e.stopPropagation();
      openDrawer();
    });
  }

  // Safety net: pastikan overlay tertutup saat halaman dimuat
  // (menuDrawer pakai hidden attribute untuk toggle, jadi jangan diset di sini)
  document.querySelectorAll(".modal-overlay, .drop-overlay, .composer-model-dropdown, .more-dropdown, .settings-panel").forEach(el => {
    el.classList.add("hidden");
  });

  // ═══════════════════════════════════════════════════
  // INITIALIZATION (Runs after all variables & functions are declared)
  // ═══════════════════════════════════════════════════
  await loadSettings();
  await loadSessions();
  await refreshGoogleStatus();
  await loadResumableTask();
  await refreshUsageDisplay();
  attachSuggestionListeners();
  initQuickChipsSlider();
  checkOnboarding();
  renderComposerModelDropdown();
  await checkPendingPrompt();
  appendLog("Sesi ekstensi v5.2 (Direct PesatRouter BYOK) diaktifkan.", "INFO", { timestamp: Date.now() }, "SESSION_OPEN");

  btnSend.addEventListener("click", () => {
    if (isAgentRunning) {
      abortAgentExecution("Pengguna menghentikan proses via tombol Stop.");
    } else {
      handleSend();
    }
  });
});
