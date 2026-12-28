// worker/quota.mjs - Daily usage quota enforcement for free-tier backend users.
// Tracks chat and RAG (knowledge search) usage per user per day in D1.
// Limits: 10 chat requests/day, 5 RAG searches/day.

const CHAT_DAILY_LIMIT = 10;
const RAG_DAILY_LIMIT = 5;

function todayUTC() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

// Check if user has remaining quota. Returns { allowed, remaining, limit, type }.
// type: "chat" or "rag"
async function checkQuota(env, userId, type) {
  if (!env.DB) {
    // No DB = no quota enforcement (dev mode)
    return { allowed: true, remaining: Infinity, limit: Infinity, type };
  }
  const date = todayUTC();
  const row = await env.DB.prepare("SELECT chat_count, rag_count FROM usage_quota WHERE user_id = ? AND date = ?")
    .bind(userId, date).first();
  const chatCount = row?.chat_count || 0;
  const ragCount = row?.rag_count || 0;

  if (type === "chat") {
    const remaining = CHAT_DAILY_LIMIT - chatCount;
    return { allowed: remaining > 0, remaining: Math.max(0, remaining), limit: CHAT_DAILY_LIMIT, type, used: chatCount };
  }
  const remaining = RAG_DAILY_LIMIT - ragCount;
  return { allowed: remaining > 0, remaining: Math.max(0, remaining), limit: RAG_DAILY_LIMIT, type, used: ragCount };
}

// Increment usage counter atomically. Returns true if the increment succeeded
// (i.e. the user was still within quota), false if the limit was already reached.
// This prevents the race condition between checkQuota and incrementQuota.
async function incrementQuota(env, userId, type) {
  if (!env.DB) return true;
  const date = todayUTC();
  const column = type === "chat" ? "chat_count" : "rag_count";
  const limit = type === "chat" ? CHAT_DAILY_LIMIT : RAG_DAILY_LIMIT;
  const otherColumn = type === "chat" ? "rag_count" : "chat_count";
  const chatVal = type === "chat" ? 1 : 0;
  const ragVal = type === "rag" ? 1 : 0;

  // Atomic upsert with conditional increment: only increments if current count < limit.
  const result = await env.DB.prepare(
    `INSERT INTO usage_quota (user_id, date, chat_count, rag_count) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, date) DO UPDATE SET ${column} = ${column} + 1
     WHERE ${column} < ?`
  ).bind(userId, date, chatVal, ragVal, limit).run();

  // If no row was affected, the limit was reached.
  return (result?.meta?.changes || 0) > 0;
}

// Get current quota status for a user (for UI display).
async function getQuotaStatus(env, userId) {
  if (!env.DB) {
    return { chat: { used: 0, limit: CHAT_DAILY_LIMIT, remaining: CHAT_DAILY_LIMIT }, rag: { used: 0, limit: RAG_DAILY_LIMIT, remaining: RAG_DAILY_LIMIT } };
  }
  const date = todayUTC();
  const row = await env.DB.prepare("SELECT chat_count, rag_count FROM usage_quota WHERE user_id = ? AND date = ?")
    .bind(userId, date).first();
  const chatUsed = row?.chat_count || 0;
  const ragUsed = row?.rag_count || 0;
  return {
    chat: { used: chatUsed, limit: CHAT_DAILY_LIMIT, remaining: Math.max(0, CHAT_DAILY_LIMIT - chatUsed) },
    rag: { used: ragUsed, limit: RAG_DAILY_LIMIT, remaining: Math.max(0, RAG_DAILY_LIMIT - ragUsed) }
  };
}

export { CHAT_DAILY_LIMIT, RAG_DAILY_LIMIT, checkQuota, incrementQuota, getQuotaStatus };
