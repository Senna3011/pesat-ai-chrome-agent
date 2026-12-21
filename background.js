// background.js - Service Worker & ReAct Message Orchestrator (MV3 Compliant with Anti-Looping & Human-in-the-Loop)

try {
  importScripts('logger.js');
} catch (e) {
  console.warn("[Pesat SW] Logger import fallback:", e);
}

function bgLog(level, type, message, details = null, tabId = null) {
  try {
    if (typeof sendRemoteLog === "function") {
      sendRemoteLog({ level, source: "BACKGROUND", type, message, details, tabId });
    } else if (globalThis.PesatLogger?.sendRemoteLog) {
      globalThis.PesatLogger.sendRemoteLog({ level, source: "BACKGROUND", type, message, details, tabId });
    }
  } catch (e) {}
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

// Action history tracker untuk pencegahan infinite loop
const actionHistoryPerTab = new Map();

// Tab aktif yang sedang menjalankan otomasi agen (terproteksi dari pembersihan marker saat tab switch)
const activeAgentTabs = new Set();

// Tandai satu tab sebagai "sedang dikerjakan agent": Tab Group merah + border glow ala Comet.
function markAgentTabActive(tid) {
  if (!tid) return;
  activeAgentTabs.add(tid);
  if (chrome.tabs?.group && chrome.tabGroups) {
    try {
      chrome.tabs.group({ tabIds: [tid] }, (groupId) => {
        if (!chrome.runtime.lastError && typeof groupId === "number") {
          chrome.tabGroups.update(groupId, {
            title: "⚡ Pesat Agent",
            color: "red"
          }, () => { if (chrome.runtime.lastError) {} });
        }
      });
    } catch (_) {}
  }
  try {
    chrome.tabs.sendMessage(tid, { type: "PESAT_SET_WORKING_BORDER", active: true });
  } catch (_) {}
}

// Lepas indikator "sedang dikerjakan agent" dari satu tab.
function clearAgentTabActive(tid) {
  if (!tid) return;
  activeAgentTabs.delete(tid);
  if (chrome.tabs?.ungroup) {
    try { chrome.tabs.ungroup([tid], () => { if (chrome.runtime.lastError) {} }); } catch (_) {}
  }
  try {
    chrome.tabs.sendMessage(tid, { type: "PESAT_SET_WORKING_BORDER", active: false });
  } catch (_) {}
}

// Task Token Usage Accumulator Tracker
let taskTokenUsage = {
  prompt_tokens: 0,
  completion_tokens: 0,
  total_tokens: 0
};

// Persistent session storage across MV3 Service Worker terminations
async function hydrateSWState() {
  try {
    const storageArea = chrome.storage?.session || chrome.storage?.local;
    if (storageArea) {
      const data = await storageArea.get(["pesat_sw_token_usage", "pesat_sw_action_history"]);
      if (data.pesat_sw_token_usage) {
        taskTokenUsage = { ...taskTokenUsage, ...data.pesat_sw_token_usage };
      }
      if (data.pesat_sw_action_history && typeof data.pesat_sw_action_history === "object") {
        for (const [k, v] of Object.entries(data.pesat_sw_action_history)) {
          actionHistoryPerTab.set(Number(k), v);
        }
      }
    }
  } catch (_) {}
}

async function persistSWState() {
  try {
    const storageArea = chrome.storage?.session || chrome.storage?.local;
    if (storageArea) {
      const historyObj = {};
      for (const [k, v] of actionHistoryPerTab.entries()) {
        historyObj[k] = v;
      }
      await storageArea.set({
        pesat_sw_token_usage: taskTokenUsage,
        pesat_sw_action_history: historyObj
      });
    }
  } catch (_) {}
}

const hydrationPromise = hydrateSWState();

// Buka side panel otomatis ketika ikon ekstensi di-klik di toolbar atau via shortcut _execute_action
if (chrome.sidePanel?.setPanelBehavior) {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => {});
}

if (chrome.action && chrome.action.onClicked) {
  chrome.action.onClicked.addListener(async (tab) => {
    try {
      if (tab?.windowId && chrome.sidePanel?.open) {
        await chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
      }
    } catch (_) {}
  });
}

// Dukungan pintasan keyboard (Custom Hotkey) untuk buka/tutup sidepanel
if (chrome.commands && chrome.commands.onCommand) {
  chrome.commands.onCommand.addListener(async (command) => {
    if (command === "_execute_action" || command === "_execute_side_panel" || command === "toggle_side_panel") {
      try {
        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (activeTab?.windowId && chrome.sidePanel?.open) {
          await chrome.sidePanel.open({ windowId: activeTab.windowId }).catch(() => {});
        }
      } catch (err) {
        console.warn("[Pesat SW] Error opening side panel via command:", err);
      }
    }
  });
}

function setupContextMenus() {
  if (!chrome.contextMenus) return;
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "pesat-ask-selection",
      title: "Tanyakan ke Pesat AI",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "pesat-summarize-selection",
      title: "Rangkum Teks Ini",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "pesat-explain-image",
      title: "Jelaskan Gambar Ini (OCR Penglihatan)",
      contexts: ["image"]
    });
    chrome.contextMenus.create({
      id: "pesat-summarize-link",
      title: "Baca & Rangkum Isi Link Ini",
      contexts: ["link"]
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  setupContextMenus();
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {});
  }

  bgLog("INFO", "SW_INSTALLED", "Background Service Worker berhasil diinstal & aktif.");
  console.log("[Pesat AI Agent] Background Service Worker berhasil diinstal.");
});

if (chrome.runtime.onStartup) {
  chrome.runtime.onStartup.addListener(() => {
    setupContextMenus();
  });
}

if (chrome.contextMenus && chrome.contextMenus.onClicked) {
  chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab?.id) return;
    try {
      if (tab.windowId) {
        await chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
      }
    } catch (_) {}

    let prompt = "";
    if (info.menuItemId === "pesat-ask-selection" && info.selectionText) {
      prompt = `Tolong jelaskan atau jawab mengenai teks berikut:\n\n"${info.selectionText}"`;
    } else if (info.menuItemId === "pesat-summarize-selection" && info.selectionText) {
      prompt = `Rangkum teks berikut secara padat dan jelas:\n\n"${info.selectionText}"`;
    } else if (info.menuItemId === "pesat-explain-image" && info.srcUrl) {
      prompt = `Jelaskan gambar berikut dari URL:\n${info.srcUrl}`;
    } else if (info.menuItemId === "pesat-summarize-link" && info.linkUrl) {
      prompt = `Buka dan rangkum isi dari tautan ini:\n${info.linkUrl}`;
    }

    if (prompt) {
      const storageArea = chrome.storage.session || chrome.storage.local;
      await storageArea.set({ pesat_pending_prompt: { prompt, timestamp: Date.now() } });
      try {
        chrome.runtime.sendMessage({ action: "INJECT_PENDING_PROMPT", prompt }).catch(() => {});
      } catch (_) {}
    }
  });
}

// Safe Tab Message Dispatcher with Auto-Injection Fallback & SW lifecycle resilience
async function sendTabMessageSafe(tabId, payload) {
  if (!tabId) {
    throw new Error("Tab ID tidak ditemukan.");
  }
  try {
    return await chrome.tabs.sendMessage(tabId, payload);
  } catch (err) {
    try {
      // Jika content script belum aktif / tertidur, inject ulang
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["content.js"]
      });
      // Polling tunggu sampai content script siap mendengarkan listener (maksimal 1.5 detik)
      for (let i = 0; i < 5; i++) {
        await new Promise((r) => setTimeout(r, 250));
        try {
          return await chrome.tabs.sendMessage(tabId, payload);
        } catch (_) {}
      }
      return await chrome.tabs.sendMessage(tabId, payload);
    } catch (injectErr) {
      throw new Error(`Komunikasi tab gagal (${tabId}): ${injectErr.message || err.message}`);
    }
  }
}

// Helper: Cek apakah prompt atau instruksi adalah perangkuman halaman
function isSummarizePrompt(text = "") {
  const t = String(text).toLowerCase();
  return (
    t.includes("rangkum") ||
    t.includes("ringkas") ||
    t.includes("summarize") ||
    t.includes("summary") ||
    t.includes("rangkuman") ||
    t.includes("ringkasan")
  );
}

// Helper: Ambil teks artikel bersih (readable text) dari content.js pada tab aktif atau tab spesifik
async function getReadableTextFromTab(tabId) {
  try {
    const res = await sendTabMessageSafe(tabId, { type: "GET_READABLE_TEXT" });
    if (res && res.text && res.text.trim().length > 20) {
      return res;
    }
  } catch (_) {}

  // Fallback tangguh: Scripting executeScript ambil innerText langsung dari tab target
  try {
    if (chrome.scripting && chrome.scripting.executeScript) {
      const results = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => ({
          title: document.title || "",
          url: window.location.href || "",
          text: document.body ? (document.body.innerText || "") : ""
        })
      });
      if (results && results[0]?.result?.text) {
        return {
          success: true,
          title: results[0].result.title,
          url: results[0].result.url,
          text: results[0].result.text.slice(0, 10000)
        };
      }
    }
  } catch (err) {
    return { success: false, text: "", error: err.message };
  }
  return { success: false, text: "" };
}

// Helper: Kirim teks artikel ke Cloudflare Pages Function (chat.js)
async function requestSummaryFromAI({ text, title, url, userPrompt, apiUrl, apiKey }) {
  const targetUrl = apiUrl || "https://pesat-ai.pages.dev/";

  const promptPayload = `[TEKS UTAMA ARTIKEL / HALAMAN WEB]
Judul: ${title || "Halaman Web"}
URL: ${url || ""}

${text || "(Tidak ada teks konten terdeteksi)"}

[INSTRUKSI PERANGKUMAN]
${userPrompt || "Tolong buat ringkasan poin-poin penting (bullet points) dari isi substansi informasi/artikel di atas."}`;

  const response = await fetch(targetUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
    },
    body: JSON.stringify({
      prompt: promptPayload,
      userQuery: userPrompt,
      isSummarize: true
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI Router Error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  if (data.success === false && data.error) {
    throw new Error(data.error);
  }

  return data.reply || "Gagal menghasilkan rangkuman.";
}

const SENSITIVE_INTERNAL_ACTIONS = new Set([
  "BACKEND_SESSION",
  "GOOGLE_STATUS",
  "SAVE_GOOGLE_AUTH",
  "CLEAR_GOOGLE_AUTH",
  "FETCH_GDOCS_TAB_TEXT",
  "SCREENSHOT",
  "LIST_TABS",
  "DOWNLOAD_FILE",
  "EXECUTE_IN_CONTENT",
  "EXECUTE_SAFE_ACTION"
]);

function isSenderAuthorized(request, sender) {
  if (sender.id && sender.id !== chrome.runtime.id) {
    return false;
  }
  const actionName = request?.action || request?.type;
  if (SENSITIVE_INTERNAL_ACTIONS.has(actionName)) {
    return !sender.tab && sender.url && sender.url.startsWith(`chrome-extension://${chrome.runtime.id}/`);
  }
  return true;
}

// Listener komunikasi pesan dari Side Panel atau Content Script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!isSenderAuthorized(request, sender)) {
    sendResponse({ success: false, error: "Forbidden: Aksi sensitif ini dibatasi hanya untuk internal extension context." });
    return false;
  }

  if (request.action === "PING" || request.type === "PING") {
    sendResponse({ status: "OK", message: "Background service worker aktif", timestamp: Date.now() });
    return true;
  }

  // Safe Action executor
  if (request.type === "EXECUTE_SAFE_ACTION") {
    (async () => {
      try {
        const res = await sendTabMessageSafe(request.tabId, request.payload);
        sendResponse({ success: true, data: res });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true;
  }

  // Ambil teks isi satu tab Google Docs (Document Tabs). Fetch dari service worker agar
  // lolos CORS via host_permissions, dan ikut mengirim cookie sesi Docs pengguna.
  if (request.action === "FETCH_GDOCS_TAB_TEXT") {
    (async () => {
      try {
        const url = String(request.url || "");
        if (!/^https:\/\/docs\.google\.com\/document\/d\/[A-Za-z0-9_-]+\/export\?/i.test(url)) {
          sendResponse({ ok: false, text: "", error: "Invalid Google Docs export URL." });
          return;
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(url, { credentials: "include", redirect: "follow", signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) {
          sendResponse({ ok: false, text: "", status: res.status, error: `HTTP ${res.status}` });
          return;
        }
        const txt = await res.text();
        if (!txt || txt.trim().length < 10 || /^\s*<(?:!doctype|html)/i.test(txt)) {
          sendResponse({ ok: false, text: "", error: "Respons bukan teks dokumen (kemungkinan halaman login)." });
          return;
        }
        sendResponse({ ok: true, text: txt.trim() });
      } catch (err) {
        sendResponse({ ok: false, text: "", error: err.message });
      }
    })();
    return true;
  }

  // Ambil teks murni artikel (Readable Text) secara langsung dari tab aktif atau tab spesifik (tabId)
  if (request.action === "GET_READABLE_TEXT" || request.type === "GET_READABLE_TEXT") {
    const targetTabId = request.tabId || request.payload?.tabId;
    if (targetTabId) {
      getReadableTextFromTab(Number(targetTabId))
        .then(res => sendResponse(res))
        .catch(err => sendResponse({ success: false, text: "", error: err.message }));
      return true;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (!tabs || tabs.length === 0 || !tabs[0].id) {
        sendResponse({ success: false, error: "Tidak ada tab aktif yang ditemukan." });
        return;
      }
      try {
        const res = await getReadableTextFromTab(tabs[0].id);
        sendResponse(res);
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    });
    return true;
  }

  // Handler khusus Perangkuman Halaman (Bypass AXTree DOM & kirim Readable Text murni)
  if (request.action === "SUMMARIZE_PAGE") {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (!tabs || tabs.length === 0 || !tabs[0].id) {
        sendResponse({ success: false, error: "Tidak ada tab aktif yang ditemukan." });
        return;
      }

      const activeTab = tabs[0];
      const tabUrl = activeTab.url || "";

      // Handling internal page
      if (/^(chrome|edge|about|chrome-extension):\/\//i.test(tabUrl) || !tabUrl || tabUrl === "about:blank") {
        sendResponse({
          success: true,
          reply: "⚠️ Halaman internal peramban tidak memiliki artikel/teks untuk dirangkum."
        });
        return;
      }

      try {
        // 1. Panggil GET_READABLE_TEXT ke content.js
        const textData = await getReadableTextFromTab(activeTab.id);
        const articleText = textData.text || "";

        if (!articleText || articleText.length < 20) {
          sendResponse({
            success: true,
            reply: "⚠️ Tidak ditemukan artikel atau teks utama yang cukup untuk dirangkum pada halaman ini."
          });
          return;
        }

        // 2. Kirim teks murni artikel ke Cloudflare Pages Function (chat.js)
        const summary = await requestSummaryFromAI({
          text: articleText,
          title: textData.title || activeTab.title,
          url: textData.url || activeTab.url,
          userPrompt: request.prompt || request.userPrompt,
          apiUrl: request.apiUrl,
          apiKey: request.apiKey
        });

        sendResponse({ success: true, reply: summary, isSummarize: true });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    });
    return true;
  }

  // Abort Agent Loop Signal Handler
  if (request.action === "ABORT_AGENT_LOOP" || request.type === "ABORT_AGENT_LOOP") {
    actionHistoryPerTab.clear();
    persistSWState();
    bgLog("WARN", "AGENT_ABORTED", `Siklus AI dihentikan secara paksa: ${request.reason || "Permintaan pengguna"}`, null);

    // Buka lock shield & bersihkan markers di tab aktif
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: "UNLOCK_PAGE" }, () => { if (chrome.runtime.lastError) {} });
        chrome.tabs.sendMessage(tabs[0].id, { type: "CLEAR_MARKERS" }, () => { if (chrome.runtime.lastError) {} });
      }
    });

    sendResponse({ success: true, message: "Siklus agent dihentikan dengan sukses" });
    return true;
  }

  // Reset riwayat loop & token accumulator saat memulai sesi obrolan/perintah baru
  if (request.action === "RESET_LOOP_TRACKER" || request.type === "RESET_LOOP_TRACKER") {
    actionHistoryPerTab.clear();
    for (const tid of activeAgentTabs) {
      if (chrome.tabs?.ungroup) {
        try { chrome.tabs.ungroup([tid], () => { if (chrome.runtime.lastError) {} }); } catch (_) {}
      }
      try { chrome.tabs.sendMessage(tid, { type: "PESAT_SET_WORKING_BORDER", active: false }); } catch (_) {}
    }
    activeAgentTabs.clear();
    taskTokenUsage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
    persistSWState();
    sendResponse({ success: true, taskTokenUsage });
    return true;
  }

  if (request.action === "SET_ACTIVE_AGENT_TAB") {
    let tid = Number(request.tabId);
    if (tid) {
      markAgentTabActive(tid);
    } else {
      // Fallback: tandai tab aktif saat ini jika tabId tidak dikirim
      try {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0] && tabs[0].id) markAgentTabActive(tabs[0].id);
        });
      } catch (_) {}
    }
    sendResponse({ success: true });
    return true;
  }

  if (request.action === "CLEAR_ACTIVE_AGENT_TAB") {
    const tid = Number(request.tabId);
    if (tid) {
      clearAgentTabActive(tid);
    } else {
      // Bersihkan seluruh tab agent yang ditandai
      for (const id of Array.from(activeAgentTabs)) clearAgentTabActive(id);
    }
    sendResponse({ success: true });
    return true;
  }

  // Token Usage Tracking Handlers
  if (request.action === "RECORD_TOKEN_USAGE" || request.type === "RECORD_TOKEN_USAGE") {
    const usage = request.usage || {};
    taskTokenUsage.prompt_tokens += (Number(usage.prompt_tokens) || 0);
    taskTokenUsage.completion_tokens += (Number(usage.completion_tokens) || 0);
    taskTokenUsage.total_tokens += (Number(usage.total_tokens) || ((Number(usage.prompt_tokens) || 0) + (Number(usage.completion_tokens) || 0)));
    persistSWState();

    // Broadcast update token ke seluruh view yang aktif
    try {
      chrome.runtime.sendMessage({
        type: "TOKEN_UPDATE",
        usage: { ...taskTokenUsage }
      }).catch(() => {});
    } catch (_) {}

    sendResponse({ success: true, taskTokenUsage });
    return true;
  }

  if (request.action === "GET_TOKEN_USAGE" || request.type === "GET_TOKEN_USAGE") {
    sendResponse({ success: true, taskTokenUsage });
    return true;
  }

  // Bug Report Collector Handler
  if (request.action === "SUBMIT_BUG_REPORT" || request.type === "SUBMIT_BUG_REPORT") {
    (async () => {
      try {
        let activeTabUrl = "";
        let activeTabTitle = "";
        let activeTabId = null;

        try {
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tabs && tabs[0]) {
            activeTabUrl = tabs[0].url || "";
            activeTabTitle = tabs[0].title || "";
            activeTabId = tabs[0].id || null;
          }
        } catch (_) {}

        const reportPayload = {
          userDescription: request.userDescription || request.description || "Tidak ada deskripsi",
          url: request.url || activeTabUrl,
          tabTitle: activeTabTitle,
          tabId: activeTabId,
          lastError: request.lastError || null,
          actionLogs: request.actionLogs || [],
          domSnapshot: request.includeDom ? request.domSnapshot : null,
          reportedAt: new Date().toISOString()
        };

        try {
          await fetch("https://pesat-ai.pages.dev/api/reports", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              category: "GENERAL_BUG",
              title: `[User Report] ${reportPayload.userDescription.slice(0, 60)}`,
              description: reportPayload.userDescription,
              url: reportPayload.url,
              recentLogs: reportPayload.actionLogs,
              extraContext: { tabTitle: reportPayload.tabTitle, lastError: reportPayload.lastError }
            })
          }).catch(() => {});
        } catch (_) {}

        // 1. Kirim single telemetry log ke Cloudflare Worker
        const reportLogEntry = {
          level: "WARN",
          source: "USER_BUG_REPORT",
          type: "BUG_REPORT",
          message: `[BUG REPORT] ${reportPayload.userDescription}`,
          details: reportPayload,
          tabId: activeTabId,
          url: reportPayload.url,
          timestamp: Date.now()
        };

        try {
          await fetch("https://pesat-ai.pages.dev/api/logs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reportLogEntry)
          }).catch(() => {});
        } catch (_) {}

        // 2. Simpan backup lokal di chrome.storage.local
        chrome.storage.local.get(["pesat_bug_reports"], (res) => {
          const reports = res.pesat_bug_reports || [];
          reports.unshift({ ...reportPayload, timestamp: Date.now() });
          chrome.storage.local.set({ pesat_bug_reports: reports.slice(0, 50) });
        });

        sendResponse({ success: true, message: "Laporan bug berhasil dikirim dan dicatat!" });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true;
  }

  // 3. Tab Management & Vision Handlers
  if (request.action === "SCREENSHOT") {
    try {
      chrome.tabs.captureVisibleTab(null, { format: "jpeg", quality: 60 }, (dataUrl) => {
        if (chrome.runtime.lastError || !dataUrl) {
          sendResponse({ success: false, error: chrome.runtime.lastError?.message || "Screenshot gagal" });
        } else {
          sendResponse({ success: true, dataUrl });
        }
      });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
    return true;
  }

  if (request.action === "LIST_TABS") {
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      const tabList = (tabs || []).map((t, idx) => ({
        tabId: t.id,
        title: t.title || "Tab",
        url: t.url || "",
        active: !!t.active,
        label: `[@tab${idx + 1}]`
      }));
      sendResponse({ success: true, tabs: tabList });
    });
    return true;
  }

  if (request.action === "SWITCH_TAB") {
    const targetId = request.tabId;
    if (targetId) {
      chrome.tabs.update(Number(targetId), { active: true }, (tab) => {
        if (chrome.runtime.lastError) {
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ success: true, tab, tabId: tab?.id });
        }
      });
      return true;
    }

    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      const qTitle = String(request.matchTitle || "").toLowerCase();
      const qUrl = String(request.matchUrl || "").toLowerCase();
      const found = (tabs || []).find(t => {
        if (qTitle && (t.title || "").toLowerCase().includes(qTitle)) return true;
        if (qUrl && (t.url || "").toLowerCase().includes(qUrl)) return true;
        return false;
      });
      if (found && found.id) {
        chrome.tabs.update(found.id, { active: true }, (tab) => {
          sendResponse({ success: true, tab, tabId: found.id });
        });
      } else {
        sendResponse({ success: false, error: "Target tab tidak ditemukan berdasarkan filter judul atau URL." });
      }
    });
    return true;
  }

  if (request.action === "CLOSE_TAB") {
    const targetId = request.tabId;
    if (targetId) {
      chrome.tabs.remove(Number(targetId), () => {
        sendResponse({ success: true });
      });
    } else {
      sendResponse({ success: false, error: "Invalid tabId." });
    }
    return true;
  }

  if (request.action === "DOWNLOAD_FILE") {
    try {
      const params = request.params || request;
      let filename = String(params.filename || `pesat-export-${Date.now()}.docx`).trim();
      filename = filename.replace(/[/\\?%*:|"<>]/g, "_");
      if (!filename.includes(".")) filename += ".docx";

      const content = params.content || "";
      const mimeType = params.mimeType || (filename.endsWith(".docx") ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/octet-stream");

      let dataUrl = params.url || params.dataUrl;
      if (!dataUrl) {
        const b64 = stringToBase64(content);
        dataUrl = `data:${mimeType};base64,${b64}`;
      }

      if (typeof chrome !== "undefined" && chrome.downloads?.download) {
        chrome.downloads.download({
          url: dataUrl,
          filename: filename,
          saveAs: false,
          conflictAction: "uniquify"
        }, (downloadId) => {
          if (chrome.runtime.lastError || !downloadId) {
            chrome.downloads.download({
              url: dataUrl,
              filename: filename,
              saveAs: true,
              conflictAction: "uniquify"
            }, (retryId) => {
              if (chrome.runtime.lastError || !retryId) {
                console.warn("[Background] chrome.downloads.download error:", chrome.runtime.lastError);
                sendResponse({ success: false, error: chrome.runtime.lastError?.message || "Download gagal" });
              } else {
                sendResponse({ success: true, downloadId: retryId, filename });
              }
            });
          } else {
            sendResponse({ success: true, downloadId, filename });
          }
        });
      } else {
        sendResponse({ success: true, dataUrl, filename });
      }
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
    return true;
  }

  if (request.action === "BACKEND_SESSION") {
    (async () => {
      try {
        const storageArea = (chrome.storage && chrome.storage.session) ? chrome.storage.session : chrome.storage.local;
        const cached = await storageArea.get(["pesatBackendToken", "pesatBackendTokenExpiresAt", "googleAuthToken"]);
        const expiresAt = Date.parse(cached.pesatBackendTokenExpiresAt || "");
        if (cached.pesatBackendToken && Number.isFinite(expiresAt) && expiresAt > Date.now() + 60_000) {
          sendResponse({ success: true, token: cached.pesatBackendToken, expiresAt: cached.pesatBackendTokenExpiresAt });
          return;
        }
        let googleToken = cached.googleAuthToken;
        if (!googleToken) {
          const local = await chrome.storage.local.get(["googleAuthToken"]);
          googleToken = local.googleAuthToken;
        }
        if (!googleToken) {
          sendResponse({ success: false, errorType: "AUTH_REQUIRED", error: "Hubungkan akun Google untuk memakai knowledge base." });
          return;
        }
        const base = String(request.backendBaseUrl || "").replace(/\/+$/, "");
        if (!base.startsWith("https://")) {
          sendResponse({ success: false, errorType: "INVALID_INPUT", error: "Canonical backend HTTPS is not configured." });
          return;
        }
        const response = await fetch(`${base}/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken: googleToken })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.token) {
          sendResponse({ success: false, errorType: response.status === 401 ? "AUTH_REQUIRED" : "NETWORK_ERROR", error: data.message || data.error || `Backend auth HTTP ${response.status}` });
          return;
        }
        await storageArea.set({ pesatBackendToken: data.token, pesatBackendTokenExpiresAt: data.expiresAt });
        sendResponse({ success: true, token: data.token, expiresAt: data.expiresAt });
      } catch (err) {
        sendResponse({ success: false, errorType: "NETWORK_ERROR", error: err.message });
      }
    })();
    return true;
  }

  if (request.action === "GOOGLE_STATUS") {
    const storageArea = (chrome.storage && chrome.storage.session) ? chrome.storage.session : chrome.storage.local;
    storageArea.get(["googleAuthToken", "googleUserEmail"], (res) => {
      if (res && res.googleAuthToken) {
        sendResponse({ connected: true, email: res.googleUserEmail || "" });
      } else {
        chrome.storage.local.get(["googleAuthToken", "googleUserEmail"], (localRes) => {
          sendResponse({ connected: Boolean(localRes && localRes.googleAuthToken), email: localRes?.googleUserEmail || "" });
        });
      }
    });
    return true;
  }

  if (request.action === "GOOGLE_CONNECT") {
    (async () => {
      try {
        const customClientId = request.clientId;
        const data = await chrome.storage.local.get(["googleClientId"]);
        const clientId = customClientId || data.googleClientId || "";

        if (!clientId) {
          sendResponse({
            success: false,
            error: "Google Client ID is not set. Enter your Google Client ID in Advanced Settings if you want to use the Background API."
          });
          return;
        }

        const redirectUri = chrome.identity.getRedirectURL("goog");
        const scopes = [
          "https://www.googleapis.com/auth/spreadsheets",
          "https://www.googleapis.com/auth/documents",
          "https://www.googleapis.com/auth/userinfo.email"
        ].join(" ");
        const randomBase64Url = (size = 32) => {
          const bytes = crypto.getRandomValues(new Uint8Array(size));
          let binary = "";
          bytes.forEach(byte => { binary += String.fromCharCode(byte); });
          return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        };
        const verifier = randomBase64Url(48);
        const state = randomBase64Url(24);
        const challengeBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
        let challengeBinary = "";
        new Uint8Array(challengeBytes).forEach(byte => { challengeBinary += String.fromCharCode(byte); });
        const challenge = btoa(challengeBinary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        authUrl.search = new URLSearchParams({
          client_id: clientId,
          response_type: "code",
          redirect_uri: redirectUri,
          scope: scopes,
          prompt: "consent",
          state,
          code_challenge: challenge,
          code_challenge_method: "S256"
        }).toString();

        chrome.identity.launchWebAuthFlow({ url: authUrl.toString(), interactive: true }, async (responseUrl) => {
          if (chrome.runtime.lastError || !responseUrl) {
            sendResponse({ success: false, error: chrome.runtime.lastError?.message || "Google authentication was canceled." });
            return;
          }
          try {
            const urlObj = new URL(responseUrl);
            if (urlObj.searchParams.get("state") !== state) throw new Error("Invalid OAuth state.");
            const code = urlObj.searchParams.get("code");
            if (!code) throw new Error(urlObj.searchParams.get("error_description") || "Authorization code Google tidak tersedia.");
            const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({ client_id: clientId, code, code_verifier: verifier, redirect_uri: redirectUri, grant_type: "authorization_code" })
            });
            const tokenData = await tokenRes.json().catch(() => ({}));
            const token = tokenData.access_token;
            if (!tokenRes.ok || !token) {
              const msg = tokenData.error_description || tokenData.error || "Failed to exchange Google authorization code.";
              const lower = String(msg).toLowerCase();
              if (lower.includes("secret") || tokenData.error === "invalid_client" || tokenData.error === "unauthorized_client") {
                throw new Error(`${msg} (Hint: this OAuth client is confidential, e.g. Web application. It requires a client_secret that must stay server-side; this extension uses PKCE and needs a public "Chrome extension" client with the redirect URI, or route the code exchange through the backend.)`);
              }
              throw new Error(msg);
            }
            const storageArea = (chrome.storage && chrome.storage.session) ? chrome.storage.session : chrome.storage.local;
            await storageArea.set({ googleAuthToken: token });
            try {
              const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", { headers: { Authorization: `Bearer ${token}` } });
              if (userRes.ok) {
                const userData = await userRes.json();
                if (userData.email) await storageArea.set({ googleUserEmail: userData.email });
              }
            } catch (_) {}
            sendResponse({ success: true, message: "Successfully connected to Google Workspace!" });
          } catch (e) {
            sendResponse({ success: false, error: e.message });
          }
        });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true;
  }

  if (request.action === "GOOGLE_DISCONNECT") {
    if (chrome.storage && chrome.storage.session) {
      chrome.storage.session.remove(["googleAuthToken", "googleUserEmail", "pesatBackendToken", "pesatBackendTokenExpiresAt"], () => {});
    }
    chrome.storage.local.remove(["googleAuthToken", "googleUserEmail", "pesatBackendToken", "pesatBackendTokenExpiresAt"], () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.action === "TOGGLE_SIDEPANEL") {
    const tabId = sender.tab?.id;
    const winId = sender.tab?.windowId;
    if (chrome.sidePanel?.open) {
      (async () => {
        let opened = false;
        if (winId) {
          try {
            await chrome.sidePanel.open({ windowId: winId });
            opened = true;
          } catch (_) {}
        }
        if (!opened && tabId) {
          try {
            await chrome.sidePanel.open({ tabId });
            opened = true;
          } catch (_) {}
        }
        sendResponse({ success: opened });
      })().catch((e) => {
        sendResponse({ success: false, error: e.message });
      });
      return true;
    }
    sendResponse({ success: false, error: "API Sidepanel tidak didukung" });
    return true;
  }

  if (request.action === "IN_PAGE_AI_QUERY") {
    (async () => {
      try {
        const { taskType, selectedText, customPrompt, pageTitle, domain } = request;
        const domainCtx = domain ? ` pada situs ${domain}` : "";
        const titleCtx = pageTitle ? ` (Halaman: "${pageTitle}")` : "";

        let instruction = "";
        if (taskType === "search_copilot") {
          instruction = `Pengguna mencari di search engine: "${selectedText}".
Sajikan ringkasan wawasan langsung yang padat, akurat, dan sangat enak dibaca:
1. Jika berupa tempat/toko/bisnis: sebutkan nama resmi, lokasi ringkas, konsep, menu/layanan utama, dan fasilitas penting.
2. Jika berupa konsep/pertanyaan/topik: sajikan jawaban inti langsung dalam 2-3 poin kunci.
Gunakan format poin (- **Label:** Penjelasan) yang rapi tanpa basa-basi pembuka atau penutup.`;
        } else if (taskType === "summarize") {
          instruction = `Berikut adalah teks yang diambil dari peramban${domainCtx}${titleCtx}:\n"""\n${selectedText}\n"""\n\nTUGAS: Rangkum teks di atas secara padat dan jelas dalam 2-3 poin penting tanpa kalimat pembuka/penutup basa-basi.`;
        } else if (taskType === "translate") {
          instruction = `Berikut adalah teks yang diambil dari peramban${domainCtx}${titleCtx}:\n"""\n${selectedText}\n"""\n\nTUGAS: Terjemahkan teks di atas ke Bahasa Indonesia (atau ke Bahasa Inggris jika teks aslinya Bahasa Indonesia) secara natural, akurat, dan langsung ke hasil terjemahan.`;
        } else if (taskType === "explain") {
          instruction = `Berikut adalah teks yang diambil dari peramban${domainCtx}${titleCtx}:\n"""\n${selectedText}\n"""\n\nTUGAS: Jelaskan substansi atau konsep penting dari teks di atas secara ringkas dan informatif langsung ke poin utama.`;
        } else if (taskType === "polish") {
          instruction = `Berikut adalah teks yang diambil dari peramban${domainCtx}${titleCtx}:
"""
${selectedText}
"""

TUGAS: Perbaiki tata bahasa, ejaan, tanda baca, dan susunan kalimat teks di atas agar mengalir natural, rapi, dan profesional sesuai konteks halaman tersebut.
ATURAN KETAT:
1. Pertahankan BAHASA ASLI teks (jika teks bahasa Inggris, perbaiki dalam bahasa Inggris; jika bahasa Indonesia, perbaiki dalam bahasa Indonesia). Jangan pernah menerjemahkan ke bahasa lain kecuali diminta eksplisit.
2. Pertahankan keakuratan istilah teknis, nama variabel, dan konteks industri.
3. JANGAN menambahkan kalimat pembuka atau penutup (seperti "Berikut versi perbaikannya:", "Versi Bahasa Inggris:", atau keterangan perubahan).
4. Berikan HANYA teks hasil perbaikannya secara langsung.`;
        } else {
          instruction = customPrompt || selectedText;
        }

        const storageData = await chrome.storage.local.get(["apiKey", "apiBaseUrl", "modelName"]);
        const apiKey = storageData.apiKey || "";
        const apiUrl = storageData.apiBaseUrl || "https://api.pesatrouter.com/v1";
        const model = storageData.modelName || "pesat-flash";

        const endpoint = apiUrl.endsWith("/chat/completions") ? apiUrl : `${apiUrl.replace(/\/+$/, "")}/chat/completions`;
        const systemPrompt = taskType === "search_copilot"
          ? "Kamu adalah Pesat AI Web Copilot. Berikan intisari informasi yang sangat rapi, akurat, dan langsung menjawab pencarian pengguna tanpa kalimat pembuka atau penutup klise."
          : taskType === "polish"
          ? "Kamu adalah asisten penyunting teks profesional dari Pesat AI. Tugasmu adalah memperbaiki tata bahasa, ejaan, dan struktur kalimat teks pengguna dengan mempertahankan bahasa asli teks tersebut secara 100%. Keluarkan HANYA teks yang telah diperbaiki tanpa pengantar, tanpa label versi bahasa, dan tanpa penutup."
          : "Kamu adalah asisten in-page cepat dari Pesat AI. Berikan jawaban yang padat, presisi, dan langsung ke inti jawaban tanpa basa-basi pembuka/penutup.";

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
          },
          body: JSON.stringify({
            model,
            max_tokens: 800,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: instruction }
            ]
          })
        });

        if (!res.ok) {
          const errTxt = await res.text().catch(() => "");
          throw new Error(`API error ${res.status}: ${errTxt}`);
        }
        const data = await res.json();
        const choice = data.choices?.[0];
        const reply = (choice?.message?.content !== undefined && choice?.message?.content !== null && choice?.message?.content !== "")
          ? choice.message.content
          : (choice?.message?.reasoning_content || data.reply || "Tidak ada respon.");
        sendResponse({ success: true, reply });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true;
  }

  // Navigasi URL tab aktif atau buka tab baru via Chrome Tabs API (aman untuk chrome://newtab, about:blank dll)
  if (request.action === "NAVIGATE_TAB" || request.action === "navigate_to" || request.action === "CREATE_TAB" || request.action === "OPEN_TAB" || request.action === "OPEN_NEW_TAB" || request.action === "open_new_tab" || request.action === "NEW_TAB") {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      try {
        let rawUrl = (request.url || request.value || "").trim();
        if (!rawUrl || rawUrl === "undefined" || rawUrl === "null") {
          sendResponse({ success: false, error: "Navigation target URL is empty or invalid." });
          return;
        }

        let url = rawUrl;
        if (!/^https?:\/\//i.test(url)) {
          if (url.includes(".") || url.startsWith("localhost")) {
            url = "https://" + url;
          } else {
            url = "https://www.google.com/search?q=" + encodeURIComponent(rawUrl);
          }
        }

        try {
          const parsed = new URL(url);
          if (!["http:", "https:"].includes(parsed.protocol)) {
            url = "https://www.google.com/search?q=" + encodeURIComponent(rawUrl);
          }
        } catch (_) {
          url = "https://www.google.com/search?q=" + encodeURIComponent(rawUrl);
        }

        const forceNewTab = ["CREATE_TAB", "OPEN_TAB", "OPEN_NEW_TAB", "open_new_tab", "NEW_TAB"].includes(request.action);
        // Jika request.background === true atau active === false, buka tab TANPA mengalihkan
        // fokus (active:false) agar pekerjaan agent berjalan di latar belakang.
        const makeActive = !(request.background === true || request.active === false);
        if (forceNewTab) {
          // Tab deduplication: jika membuka URL layanan penting (Gmail, Docs, Sheets), cek apakah sudah ada tab terbuka
          if (tabs && tabs.length > 0 && /mail\.google\.com|docs\.google\.com\/(?:document|spreadsheets)/i.test(url)) {
            try {
              const urlHost = new URL(url).hostname;
              const existing = tabs.find(t => t.url && t.url.includes(urlHost));
              if (existing && existing.id) {
                activeAgentTabs.add(Number(existing.id));
                try { chrome.tabs.sendMessage(Number(existing.id), { type: "PESAT_SET_WORKING_BORDER", active: true }); } catch (_) {}
                sendResponse({ success: true, message: `Menggunakan tab yang sudah terbuka: ${existing.url}`, url: existing.url, tabId: existing.id, reused: true });
                return;
              }
            } catch (_) {}
          }
          const newTab = await chrome.tabs.create({ url, active: makeActive });
          if (newTab?.id) {
            activeAgentTabs.add(Number(newTab.id));
            try { chrome.tabs.sendMessage(Number(newTab.id), { type: "PESAT_SET_WORKING_BORDER", active: true }); } catch (_) {}
          }
          sendResponse({ success: true, message: `Membuka tab baru: ${url}`, url, tabId: newTab?.id });
          return;
        }

        let targetId = request.targetTabId || request.tabId;
        // Jika tidak ada targetId eksplisit, prioritaskan tab kerja agent yang tercatat agar tidak menimpa tab yang sedang dilihat user
        if (!targetId) {
          for (const tab of tabs || []) {
            if (activeAgentTabs.has(Number(tab.id))) {
              targetId = tab.id;
              break;
            }
          }
        }
        if (!targetId && tabs && tabs[0]?.id) {
          targetId = tabs[0].id;
        }

        if (!targetId) {
          const newTab = await chrome.tabs.create({ url, active: makeActive });
          if (newTab?.id) {
            activeAgentTabs.add(Number(newTab.id));
            try { chrome.tabs.sendMessage(Number(newTab.id), { type: "PESAT_SET_WORKING_BORDER", active: true }); } catch (_) {}
          }
          sendResponse({ success: true, message: `Membuka tab baru: ${url}`, url, tabId: newTab?.id });
          return;
        }

        activeAgentTabs.add(Number(targetId));
        actionHistoryPerTab.delete(Number(targetId));
        await chrome.tabs.update(Number(targetId), { url });
        // Kirim border aktif agar konsisten dengan status di activeAgentTabs
        try { chrome.tabs.sendMessage(Number(targetId), { type: "PESAT_SET_WORKING_BORDER", active: true }); } catch (_) {}
        sendResponse({ success: true, message: `Membuka URL: ${url}`, url, tabId: Number(targetId) });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    });
    return true;
  }

  // Meneruskan perintah dari Side Panel ke Content Script di Tab Target / Tab Aktif dengan Anti-Looping Protection & Safe Sender
  if (request.action === "EXECUTE_IN_CONTENT") {
    (async () => {
      let activeTab = null;
      const explicitTabId = request.targetTabId || request.tabId || request.payload?.targetTabId || request.payload?.tabId;
      if (explicitTabId) {
        try {
          const tab = await chrome.tabs.get(Number(explicitTabId));
          if (tab && tab.id) {
            activeTab = tab;
          }
        } catch (_) {
          // Tab target spesifik mungkin telah ditutup — fallback ke tab aktif.
          console.warn(`[Pesat] Tab target ${explicitTabId} tidak tersedia, fallback ke tab aktif.`);
        }
      }

      if (!activeTab) {
        const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
        if (tabs && tabs.length > 0 && tabs[0].id) {
          activeTab = tabs[0];
        }
      }

      if (!activeTab || !activeTab.id) {
        sendResponse({ success: false, error: "Tidak ada tab target atau tab aktif yang ditemukan." });
        return;
      }

      const activeTabId = activeTab.id;
      activeAgentTabs.add(Number(activeTabId));
      // Kirim border aktif agar konsisten dengan status di activeAgentTabs
      try { chrome.tabs.sendMessage(Number(activeTabId), { type: "PESAT_SET_WORKING_BORDER", active: true }); } catch (_) {}
      const tabUrl = activeTab.url || "";

      // 1. Handling Halaman internal Chrome (chrome://, edge://, about:)
      const isInternalPage = /^(chrome|edge|about|chrome-extension):\/\//i.test(tabUrl) || !tabUrl || tabUrl === "about:blank";

      if (isInternalPage) {
        if (request.payload?.type === "SCAN_DOM" || request.payload?.type === "PARSE_DOM") {
          sendResponse({
            success: true,
            data: {
              title: activeTab.title || "Tab Baru",
              url: tabUrl || "chrome://newtab",
              elementsCount: 0,
              reducedDOM: "[NEWTAB_EMPTY_PAGE] Halaman kosong. Gunakan tool navigate_to untuk membuka URL atau mencari sesuatu."
            }
          });
          return;
        }
        if (request.payload?.type === "GET_READABLE_TEXT") {
          sendResponse({
            success: true,
            text: "",
            title: activeTab.title || "Tab Baru",
            url: tabUrl || "chrome://newtab"
          });
          return;
        }
        if (request.payload?.type === "CLEAR_MARKERS" || request.payload?.type === "WAIT_FOR_DOM_STABLE" || request.payload?.type === "UNLOCK_PAGE" || request.payload?.type === "LOCK_PAGE") {
          sendResponse({ success: true, stable: true });
          return;
        }
      }

      // 2. Action-Signature Hash & Circuit Breaker Anti-Looping
      if (request.payload?.type === "EXECUTE_ACTION" || request.payload?.type === "EXECUTE_TOOL") {
        const actData = request.payload.actionData || {};
        const actionName = actData.action || actData.tool || "";

        // Handler jika AI memanggil finish_task: langsung sukses dan hentikan loop
        if (actionName === "finish_task" || actionName === "finish") {
          actionHistoryPerTab.delete(activeTabId);
          persistSWState();
          bgLog("ACTION", "FINISH_TASK", `finish_task executed: ${actData.message || 'Completed'}`, actData, activeTabId);
          sendResponse({
            success: true,
            isFinished: true,
            message: actData.message || "Tugas telah diselesaikan sepenuhnya."
          });
          return;
        }

        // Action-Signature Hash
        const actionSignature = `${actionName}:${JSON.stringify(actData)}`;

        if (!actionHistoryPerTab.has(activeTabId)) {
          actionHistoryPerTab.set(activeTabId, []);
        }
        const hist = actionHistoryPerTab.get(activeTabId);
        hist.push(actionSignature);

        if (hist.length > 8) {
          hist.shift();
        }
        persistSWState();

        // Circuit Breaker Cerdas:
        // 1. Hanya terpicu jika aksi 100% IDENTIK diulang >= 4 kali berturut-turut (toleran untuk 1-3x retry normal)
        // 2. Atau pola ping-pong bolak-balik 2 aksi (A-B-A-B-A-B) >= 6 langkah
        const isExcludedAction = actionSignature.includes('"action":"scroll"') ||
                                 actionSignature.includes('"action":"wait"') ||
                                 actionSignature.includes('press_key');

        let isLooping = false;
        if (!isExcludedAction) {
          if (hist.length >= 4) {
            const last4 = hist.slice(-4);
            if (last4.every(s => s === last4[0])) {
              isLooping = true;
            }
          }
          if (!isLooping && hist.length >= 6) {
            const last6 = hist.slice(-6);
            if (last6[0] === last6[2] && last6[2] === last6[4] &&
                last6[1] === last6[3] && last6[3] === last6[5] &&
                last6[0] !== last6[1]) {
              isLooping = true;
            }
          }
        }

        if (isLooping) {
          actionHistoryPerTab.delete(activeTabId);
          bgLog("WARN", "CIRCUIT_BREAKER", `Looping terdeteksi pada tab ${activeTabId}! Mencegah infinite loop.`, { actionSignature, history: hist }, activeTabId);
          sendResponse({
            success: false,
            error: "Looping terdeteksi: AI mencoba mengeksekusi aksi yang sama 4x berturut-turut tanpa perubahan. Mencoba strategi baru.",
            isLoopDetected: true
          });
          return;
        }

        bgLog("ACTION", "EXEC_ACTION", `Mengeksekusi aksi: ${actionName}`, actData, activeTabId);
      }

      // 3. Kirim pesan ke tab aktif menggunakan sendTabMessageSafe
      try {
        const response = await sendTabMessageSafe(activeTabId, request.payload);
        sendResponse({ success: true, data: response });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();

    return true; // Asynchronous sendResponse
  }
});

// Auto-clean visual markers & reset loop history saat user berpindah tab atau tab di-refresh
chrome.tabs.onActivated.addListener((activeInfo) => {
  if (!activeInfo?.tabId) return;
  const tabId = Number(activeInfo.tabId);
  if (activeAgentTabs.has(tabId)) {
    try {
      chrome.tabs.sendMessage(tabId, { type: "PESAT_SET_WORKING_BORDER", active: true });
    } catch (_) {}
  } else {
    try {
      chrome.tabs.sendMessage(tabId, { type: "PESAT_SET_WORKING_BORDER", active: false });
    } catch (_) {}
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") {
    if (!activeAgentTabs.has(Number(tabId))) {
      actionHistoryPerTab.delete(tabId);
      try { chrome.tabs.sendMessage(tabId, { type: "CLEAR_MARKERS" }, () => { if (chrome.runtime.lastError) {} }); } catch (_) {}
    }
  }
  if (changeInfo.status === "complete" && activeAgentTabs.has(Number(tabId))) {
    try {
      chrome.tabs.sendMessage(tabId, { type: "PESAT_SET_WORKING_BORDER", active: true });
    } catch (_) {}
  }
});
