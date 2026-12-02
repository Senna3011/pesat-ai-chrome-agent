const test = require('node:test');
const assert = require('node:assert/strict');
const Agent = require('../extension/agent-engine.js');

// ────────────────────────────────────────────────────────────────────────────
// REGRESSION: Multi-task bug — "2+ tugas dalam 1 perintah hanya 1 yang selesai".
//
// TEMUAN AUDIT (ground truth dari probe classifier):
//   Classifier/planner di agent-engine.js SUDAH BENAR mendeteksi tugas majemuk:
//     - "Cari berita ... Buka ... rangkum"  → mode=hybrid  → planner=true
//     - "Cari info A. Buka harga. Bandingkan B." → hybrid → planner=true
//     - "bandingkan 3 website"               → research → planner=true
//   Jadi bug BUKAN di shouldUsePlanner untuk frasa umum.
//
// AKAR MASALAH SEBENARNYA ada di sidepanel.js execution loop (browser code,
// tidak dapat di-unit-test dengan node:test murni):
//   1. "single-action protocol" (sidepanel.js ~6700): bila model mengembalikan
//      >1 tool_calls, HANYA tool_calls[0] yang dijalankan, sisanya dibuang.
//   2. Premature finalize: beberapa jalur memanggil finalizeTask(...) lalu
//      `return` setelah subtask/aksi pertama (mis. ~6805, ~6957, ~6968, ~7105,
//      ~7197, ~7206), sehingga subtask berikutnya tidak pernah dijalankan.
//   3. Validator false-positive "DONE" (~7202) mengakhiri seluruh task padahal
//      masih ada subtask pending.
//
// Test di bawah mendokumentasikan perilaku classifier yang BENAR (agar tidak
// ada regresi ke arah salah) + satu celah klasifikasi yang nyata.
// ────────────────────────────────────────────────────────────────────────────

test('MULTI-TASK: classifier mendeteksi 2 tugas (cari + buka + rangkum) sebagai hybrid → planner aktif', () => {
  const goal = 'Cari berita AI terbaru di detik. Buka artikel pertama dan rangkum isinya.';
  const c = Agent.classifyTask(goal, []);
  assert.equal(c.mode, 'hybrid');
  assert.equal(Agent.shouldUsePlanner(goal, []), true, 'Planner wajib aktif agar subtask kedua tidak hilang.');
});

test('MULTI-TASK: 3 tugas majemuk (cari/buka/bandingkan) tetap hybrid → planner aktif', () => {
  const goal = 'Cari info produk A. Buka halaman harga. Bandingkan dengan produk B.';
  const c = Agent.classifyTask(goal, []);
  assert.equal(c.mode, 'hybrid');
  assert.equal(Agent.shouldUsePlanner(goal, []), true);
});

test('MULTI-TASK: kata "bandingkan/beberapa/laporan" memicu planner (jalur benar)', () => {
  assert.equal(Agent.shouldUsePlanner('bandingkan 3 website', []), true);
  assert.equal(Agent.shouldUsePlanner('Buat laporan dari beberapa sumber', []), true);
});

test('MULTI-TASK: "lalu/kemudian" tetap multi-step dan memicu planner', () => {
  const goal = 'Buka google.com lalu cari laptop lalu buka hasil toko online';
  assert.equal(Agent.shouldUsePlanner(goal, []), true);
});

test('CELAH KLASIFIKASI: "Rangkum semua tab" diblokir isSimpleDirectTask walau ada keyword "semua tab"', () => {
  // shouldUsePlanner mengecek isSimpleDirectTask lebih dulu; karena classifyTask
  // mengembalikan mode=answer (tanpa kata aksi), isSimpleDirectTask=true →
  // planner TIDAK aktif meski goal mengandung "semua tab".
  const goal = 'Rangkum semua tab yang terbuka';
  assert.equal(Agent.isSimpleDirectTask(goal), true, 'isSimpleDirectTask salah menandai tugas multi-tab sebagai direct.');
  assert.equal(Agent.shouldUsePlanner(goal, []), false, 'Celah: keyword "semua tab" seharusnya memicu planner tapi terblokir.');
});

