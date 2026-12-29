// skills/gworkspace-mcp.js - Google Workspace REST/MCP Skill (skills.sh standard)
(() => {
  const GWorkspaceMCPSkill = {
    name: "gworkspace-mcp",
    description: "Google Workspace REST/MCP Client Skill for direct background operations on Google Sheets (v4) and Google Docs (v1).",
    tools: [
      {
        type: "function",
        function: {
          name: "gworkspace_append_sheet_data",
          description: "Append rows of data directly into a Google Spreadsheet using Google Sheets REST API v4 (bypasses canvas DOM).",
          parameters: {
            type: "object",
            properties: {
              spreadsheetId: {
                type: "string",
                description: "The ID of the Google Spreadsheet (extracted from URL e.g. /d/{spreadsheetId}/edit)."
              },
              range: {
                type: "string",
                description: "Sheet range to append, e.g. 'Sheet1!A1' or 'Sheet1!A:E'."
              },
              rows: {
                type: "array",
                description: "2D Array of rows to append, e.g. [['No', 'Produk', 'Harga'], [1, 'Laptop', 10000000]]",
                items: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            },
            required: ["spreadsheetId", "rows"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "gworkspace_update_sheet_data",
          description: "Update or replace rows of data in a Google Spreadsheet from cell A1 using Google Sheets REST API v4.",
          parameters: {
            type: "object",
            properties: {
              spreadsheetId: {
                type: "string",
                description: "The ID of the Google Spreadsheet."
              },
              range: {
                type: "string",
                description: "Target A1 range to write (default 'A1'). Use e.g. 'Sheet1!H1' with replace:false to add a new column without touching existing columns."
              },
              rows: {
                type: "array",
                description: "2D Array of rows to write.",
                items: {
                  type: "array",
                  items: { type: "string" }
                }
              },
              replace: {
                type: "boolean",
                description: "Whether to clear existing data before writing."
              }
            },
            required: ["spreadsheetId", "rows"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "gworkspace_read_sheet",
          description: "Read values from a Google Spreadsheet range using Google Sheets REST API v4.",
          parameters: {
            type: "object",
            properties: {
              spreadsheetId: {
                type: "string",
                description: "The ID of the Google Spreadsheet."
              },
              range: {
                type: "string",
                description: "Sheet range to read, e.g. 'Sheet1!A1:E20'."
              }
            },
            required: ["spreadsheetId"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "gworkspace_read_doc",
          description: "Read the full plain text content of a Google Document using Google Docs REST API v1 (reliable for Canvas-rendered Docs).",
          parameters: {
            type: "object",
            properties: {
              documentId: {
                type: "string",
                description: "The ID of the Google Document (extracted from URL e.g. /document/d/{documentId}/edit)."
              }
            },
            required: ["documentId"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "gworkspace_write_doc",
          description: "Insert paragraphs or structured text into a Google Document using Google Docs REST API v1.",
          parameters: {
            type: "object",
            properties: {
              documentId: {
                type: "string",
                description: "The ID of the Google Document (extracted from URL e.g. /d/{documentId}/edit)."
              },
              text: {
                type: "string",
                description: "Text content to insert at the end of the document."
              }
            },
            required: ["documentId", "text"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "gworkspace_replace_in_doc",
          description: "Find and replace text (a word, a sentence, or a whole paragraph) inside a Google Document using Google Docs REST API v1 (replaceAllText). Reliable for editing articles without needing manual selection.",
          parameters: {
            type: "object",
            properties: {
              documentId: {
                type: "string",
                description: "The ID of the Google Document (extracted from URL e.g. /document/d/{documentId}/edit)."
              },
              findText: {
                type: "string",
                description: "Exact text to find. Can be a word, a sentence, or a full paragraph."
              },
              replaceText: {
                type: "string",
                description: "Replacement text that will replace every match."
              },
              matchCase: {
                type: "boolean",
                description: "Whether the search is case-sensitive (default false)."
              }
            },
            required: ["documentId", "findText", "replaceText"]
          }
        }
      }
    ],

    systemPromptRules: `
[SKILL: GOOGLE WORKSPACE REST/MCP]
- Gunakan 'gworkspace_append_sheet_data' atau 'gworkspace_read_sheet' ketika pengguna meminta operasi Google Sheets dan akun Google Workspace sudah terhubung via OAuth token.
- ATURAN KETAT EDIT SHEETS: Jika pengguna meminta menambahkan informasi (misal: kolom "Sumber Utama" / referensi) ke spreadsheet yang sudah berisi data, WAJIB panggil 'gworkspace_read_sheet' terlebih dahulu untuk memeriksa baris & kolom yang ada. Lalu tambahkan kolom baru di sebelah kanan tabel (pakai 'gworkspace_update_sheet_data' dengan range tepat seperti 'Sheet1!H1' dan replace:false) atau baris baru di bawah tabel ('gworkspace_append_sheet_data'). DILARANG menduplikasi seluruh tabel atau menempel di posisi kursor acak.
- Gunakan 'gworkspace_read_doc' untuk membaca isi lengkap dokumen Google Docs via REST API ketika pengguna meminta meringkas, menganalisis, atau mengecek dokumen aktif.
- Gunakan 'gworkspace_write_doc' untuk menyisipkan teks atau artikel langsung ke dokumen Google Docs via REST API latar belakang.
- Gunakan 'gworkspace_replace_in_doc' untuk mengganti kata, kalimat, atau paragraf di Google Docs (find & replace andal via REST API) ketika pengguna meminta pengeditan artikel.
- ATURAN KETAT EDIT DOCS: Jika pengguna meminta mengedit, memperbaiki, atau mengganti 1–2 kalimat/bagian tertentu yang di-block, WAJIB gunakan 'gworkspace_replace_in_doc' dengan findText yang tepat. DILARANG menulis ulang atau mengganti seluruh isi dokumen dengan 'gworkspace_write_doc' kecuali pengguna secara eksplisit meminta membuat ulang keseluruhan dokumen.
`,

    async getAuthToken() {
      return new Promise((resolve) => {
        const storageArea = (chrome.storage && chrome.storage.session) ? chrome.storage.session : chrome.storage.local;
        storageArea.get(["googleAuthToken"], (res) => {
          if (res && res.googleAuthToken) return resolve(res.googleAuthToken);
          chrome.storage.local.get(["googleAuthToken"], (localRes) => {
            resolve(localRes?.googleAuthToken || null);
          });
        });
      });
    },

    async execute(toolName, params, ctx = {}) {
      const token = await this.getAuthToken();
      if (!token) {
        return {
          success: false,
          error: "AUTH_REQUIRED: Akun Google Workspace belum terhubung. Silakan login pada menu 'Pengaturan Google' di Sidepanel atau gunakan fallback pengetikan browser.",
          requiresAuth: true
        };
      }

      if (toolName === "gworkspace_update_sheet_data" || (toolName === "gworkspace_append_sheet_data" && params.replace)) {
        const spreadsheetId = params.spreadsheetId;
        const cleanCell = (val) => typeof val === "string" ? val.replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1").replace(/`([^`]*)`/g, "$1").trim() : val;
        const rows = (Array.isArray(params.rows) ? params.rows : []).map((row) => Array.isArray(row) ? row.map(cleanCell) : row);

        if (!spreadsheetId || rows.length === 0) {
          return { success: false, error: "spreadsheetId dan rows tidak boleh kosong." };
        }

        // 1. Bersihkan sel lama jika mode replace (hanya jika replace !== false dan tidak menargetkan range kolom spesifik)
        const targetRange = String(params.range || "A1").trim() || "A1";
        if (params.replace !== false && /^a1$/i.test(targetRange.replace(/^[^!]+!/, ""))) {
          try {
            await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/A1:Z100:clear`, {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` }
            });
          } catch (_) {}
        }

        // 2. Tulis data ke targetRange dengan PUT
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(targetRange)}?valueInputOption=USER_ENTERED`;
        const res = await fetch(url, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ values: rows })
        });

        if (!res.ok) {
          const errText = await res.text();
          return { success: false, error: `Google Sheets API Error (${res.status}): ${errText}` };
        }

        const data = await res.json();
        return {
          success: true,
          message: `Berhasil memperbarui ${rows.length} baris data di Google Spreadsheet via REST API.`,
          updatedRange: data.updatedRange || "A1",
          updatedRows: data.updatedRows || rows.length,
          stateChanged: true
        };
      }

      if (toolName === "gworkspace_append_sheet_data") {
        const spreadsheetId = params.spreadsheetId;
        const range = params.range || "A1";
        const cleanCell = (val) => typeof val === "string" ? val.replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1").replace(/`([^`]*)`/g, "$1").trim() : val;
        const rows = (Array.isArray(params.rows) ? params.rows : []).map((row) => Array.isArray(row) ? row.map(cleanCell) : row);

        if (!spreadsheetId || rows.length === 0) {
          return { success: false, error: "spreadsheetId dan rows tidak boleh kosong." };
        }

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

        const res = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ values: rows })
        });

        if (!res.ok) {
          const errText = await res.text();
          return { success: false, error: `Google Sheets API Error (${res.status}): ${errText}` };
        }

        const data = await res.json();
        return {
          success: true,
          message: `Berhasil menambahkan ${rows.length} baris data ke Google Spreadsheet via REST API.`,
          updatedRange: data.updates?.updatedRange || range,
          updatedRows: data.updates?.updatedRows || rows.length,
          stateChanged: true
        };
      }

      if (toolName === "gworkspace_read_sheet") {
        const spreadsheetId = params.spreadsheetId;
        const range = params.range || "Sheet1!A1:Z100";

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`;

        const res = await fetch(url, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          const errText = await res.text();
          return { success: false, error: `Google Sheets API Error (${res.status}): ${errText}` };
        }

        const data = await res.json();
        return {
          success: true,
          values: data.values || [],
          message: `Berhasil membaca ${(data.values || []).length} baris dari Google Spreadsheet.`
        };
      }

      if (toolName === "gworkspace_read_doc") {
        const documentId = String(params.documentId || "").trim();
        if (!documentId) return { success: false, error: "documentId tidak boleh kosong." };
        const res = await fetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          return { success: false, error: `Google Docs API Error (${res.status}): ${errText}` };
        }
        const doc = await res.json();
        const parts = [];
        const extractElements = (content = []) => {
          for (const el of content) {
            if (el.paragraph && Array.isArray(el.paragraph.elements)) {
              const line = el.paragraph.elements.map((pe) => pe.textRun?.content || "").join("");
              if (line) parts.push(line);
            } else if (el.table && Array.isArray(el.table.tableRows)) {
              for (const row of el.table.tableRows) {
                for (const cell of row.tableCells || []) {
                  extractElements(cell.content || []);
                }
              }
            }
          }
        };
        extractElements(doc?.body?.content || []);
        return {
          success: true,
          title: doc?.title || "",
          documentId,
          text: parts.join("").trim()
        };
      }

      if (toolName === "gworkspace_write_doc") {
        const documentId = params.documentId;
        const textToInsert = params.text || "";

        const url = `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`;

        const requests = [
          {
            insertText: {
              endOfSegmentLocation: { segmentId: "" },
              text: `\n${textToInsert}\n`
            }
          }
        ];

        const res = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ requests })
        });

        if (!res.ok) {
          const errText = await res.text();
          return { success: false, error: `Google Docs API Error (${res.status}): ${errText}` };
        }

        return {
          success: true,
          message: `Berhasil menuliskan ${textToInsert.length} karakter ke Google Document via REST API.`,
          stateChanged: true
        };
      }

      if (toolName === "gworkspace_replace_in_doc") {
        const documentId = params.documentId;
        const findText = params.findText;
        const replaceText = params.replaceText;
        const matchCase = params.matchCase === true;

        if (!documentId || !findText) {
          return { success: false, error: "documentId dan findText tidak boleh kosong." };
        }
        if (typeof replaceText !== "string") {
          return { success: false, error: "replaceText wajib berupa teks (boleh kosong untuk menghapus)." };
        }

        const url = `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`;
        const requests = [
          {
            replaceAllText: {
              containsText: { text: findText, matchCase },
              replaceText
            }
          }
        ];

        const res = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ requests })
        });

        if (!res.ok) {
          const errText = await res.text();
          return { success: false, error: `Google Docs API Error (${res.status}): ${errText}` };
        }

        let occurrencesChanged = 0;
        try {
          const data = await res.json();
          occurrencesChanged = data?.replies?.[0]?.replaceAllText?.occurrencesChanged || 0;
        } catch (_) {}

        return {
          success: true,
          occurrencesChanged,
          message: occurrencesChanged > 0
            ? `Berhasil mengganti ${occurrencesChanged} kemunculan teks di Google Document via REST API.`
            : "Tidak ada teks yang cocok ditemukan di dokumen (0 penggantian).",
          stateChanged: occurrencesChanged > 0
        };
      }

      return { success: false, error: `Aksi gworkspace-mcp tidak dikenal: ${toolName}` };
    }
  };

  if (typeof globalThis !== "undefined") {
    globalThis.PesatGWorkspaceMCPSkill = GWorkspaceMCPSkill;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = GWorkspaceMCPSkill;
  }
})();
