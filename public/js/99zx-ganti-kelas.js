// =====================================================================
// GANTI KARAKTER TANPA MENGHAPUS PROGRES
// NPC baru "Windah" di Desa Wanasari: pengelana yang sudah mencoba semua jalan pendekar.
// Bicara dengannya → pilih kelas lain. Biaya: pertama kali gratis, selanjutnya 10.000 koin.
//
// Yang ikut pindah (milik pemain): level, EXP, koin, jamu, barang, senjata +N, cerita, bos,
//   teka-teki, area, teleport, jimat, kosmetik, ikan, gelar, pencapaian.
// Yang disimpan PER KELAS (kembali seperti semula saat ganti lagi):
//   - S.jurus (slot, rank, pasif)   → S.jurusKelas[kelas]; poin jurus dihitung dari level,
//     jadi kelas yang baru dicoba otomatis punya poin penuh untuk dibagi.
//   - Jalan Jurus                    → sudah per kelas sejak awal (S.jalan[kelas]).
// Menu jeda punya tombol "Ganti Karakter" yang tidak langsung mengganti, tapi menandai misi
// "Temui Windah" (kotak misi + panah) supaya pemain berjalan ke Desa Wanasari.
// =====================================================================
"use strict";

const GANTI_KELAS = { harga: 10000, npc: "windah", lv: 50 };
// syarat buka: Lv 50 DAN cerita pertama (Bab 10) sudah tamat
const gantiTerbuka = () => !!S && S.lv >= GANTI_KELAS.lv && S.cerita.idx >= AKHIR_ARC1;

Object.assign(TEKS.id, {
  "gk.menu": "Ganti Karakter",
  "gk.eyebrow": "Windah · Ganti Karakter",
  "gk.judul": "Pilih jalan pendekarmu",
  "gk.lead": "Level, koin, barang, dan cerita tetap. Jurus dan Jalan Jurus mengikuti kelas yang dipilih, dan tersimpan untuk tiap kelas.",
  "gk.dipakai": "Sedang dipakai",
  "gk.pernah": "Pernah dimainkan",
  "gk.baru": "Belum pernah dicoba",
  "gk.jalan": "Jalan: {nama}",
  "gk.pilihDulu": "Pilih kelas di atas",
  "gk.tombol": "Ganti ke {kelas} · {harga}",
  "gk.gratis": "Gratis",
  "gk.kurang": "Koin kurang · butuh {harga}",
  "gk.misiJenis": "Ganti Karakter",
  "gk.misiJudul": "Temui Windah",
  "gk.misiPerintah": "Temui Windah di Desa Wanasari untuk mengganti karakter",
  "gk.toastCari": "Temui Windah di Desa Wanasari. Ikuti panah!",
  "gk.toastGanti": "Kini kau seorang {kelas}!",
  "gk.terkunci": "Ganti Karakter terbuka di Lv {lv} setelah Bab 10 tamat.",
});
Object.assign(TEKS.en, {
  "gk.menu": "Change Character",
  "gk.eyebrow": "Windah · Change Character",
  "gk.judul": "Choose your path",
  "gk.lead": "Level, coins, items, and story stay. Skills and Skill Path follow the chosen class, and are saved for each class.",
  "gk.dipakai": "Current",
  "gk.pernah": "Played before",
  "gk.baru": "Never tried",
  "gk.jalan": "Path: {nama}",
  "gk.pilihDulu": "Pick a class above",
  "gk.tombol": "Switch to {kelas} · {harga}",
  "gk.gratis": "Free",
  "gk.kurang": "Not enough coins · need {harga}",
  "gk.misiJenis": "Change Character",
  "gk.misiJudul": "Meet Windah",
  "gk.misiPerintah": "Meet Windah in Wanasari Village to change your character",
  "gk.toastCari": "Meet Windah in Wanasari Village. Follow the arrow!",
  "gk.toastGanti": "You are now a {kelas}!",
  "gk.terkunci": "Change Character unlocks at Lv {lv} after finishing Chapter 10.",
});

// ---------- NPC Windah ----------
NPC_DATA.push({ id: GANTI_KELAS.npc, name: "Windah", area: "desa", x: 15.5 * T, y: 10.4 * T, color: "#3b3f8f", accent: "#ff9f43", hair: "#1f1a24", face: Math.PI / 2,
  obrolan: ["Hehe, semua jalan pendekar sudah kucoba. Golok, panah, palu, sihir... semuanya seru!", "Bosan dengan caramu bertarung? Datang saja padaku."],
  obrolanEn: ["Hehe, I've tried every warrior's path. Machete, bow, hammer, magic... all of them are fun!", "Bored of how you fight? Just come to me."] });

// ---------- Data ----------
const dataGanti = () => { S.gantiKelas = S.gantiKelas || { kali: 0, cari: false, dipakai: {} }; return S.gantiKelas; };
const hargaGanti = () => (dataGanti().kali > 0 ? GANTI_KELAS.harga : 0);
const pernahKelas = (id) => id === S.cls || !!(S.jurusKelas && S.jurusKelas[id]) || !!dataGanti().dipakai[id];
const fmtKoin = (n) => n.toLocaleString(bahasa === "en" ? "en-US" : "id-ID");

function gantiKelas(cls) {
  if (!S || !CLASSES[cls] || cls === S.cls || !gantiTerbuka()) return false;
  const maxHpLama = maxHp();   // dihitung sebelum kelas berganti
  const G = dataGanti(), harga = hargaGanti();
  if (S.gold < harga) return false;
  S.gold -= harga; G.kali++; G.cari = false; G.dipakai[S.cls] = true; G.dipakai[cls] = true;
  // simpan jurus kelas lama, ambil jurus kelas baru (atau kosong → diisi otomatis)
  S.jurusKelas = S.jurusKelas || {};
  S.jurusKelas[S.cls] = S.jurus;
  const baru = !S.jurusKelas[cls];
  S.jurus = S.jurusKelas[cls] || { slot: [], rank: {}, pasif: {} };
  delete S.jurusKelas[cls];   // yang aktif hanya ada di S.jurus
  S.cls = cls; chosen = cls;
  lengkapiSave();
  // hero baru dengan nyawa sebanding & posisi yang sama
  const lama = P, rasio = lama && lama.hp > 0 ? lama.hp / Math.max(1, maxHpLama) : 1;
  P = makePlayer();
  if (lama) { P.x = lama.x; P.y = lama.y; P.face = lama.face; P.tenaga = lama.tenaga || 0; }   // tenaga pamungkas milik pemain, ikut terbawa
  P.hp = Math.max(1, Math.round(maxHp() * Math.min(1, rasio))); P.inv = 1.5;
  saveSoon(); refreshHud(true);
  return { baru };
}

// ---------- Panel pilih kelas ----------
let gkPilih = null, gkRaf = 0;
const gkPratinjau = {};
function bukaGantiKelas() {
  if (!S) return;
  gkPilih = null; mode = "ganti"; showUI(); isiGantiKelas(); sfx.click();
  cancelAnimationFrame(gkRaf); gkRaf = requestAnimationFrame(gambarGantiKelas);
}
function tutupGantiKelas() { if (mode !== "ganti") return; cancelAnimationFrame(gkRaf); mode = "play"; showUI(); }
function isiGantiKelas() {
  const wrap = $("gkHeroes"); wrap.innerHTML = "";
  for (const [id, c] of Object.entries(CLASSES)) {
    const jalan = S.jalan && S.jalan[id] && typeof JALAN !== "undefined" && JALAN[id] && JALAN[id][S.jalan[id]];
    const status = id === S.cls ? t("gk.dipakai") : pernahKelas(id) ? t("gk.pernah") : t("gk.baru");
    const b = document.createElement("button"); b.type = "button"; b.className = "hero gk-hero" + (id === S.cls ? " gk-kini" : ""); b.dataset.id = id;
    b.setAttribute("aria-pressed", String(id === gkPilih));
    b.innerHTML = `<canvas></canvas><b>${c.name}</b><span class="role">${c.role} · ${t("judul.nyawa")} ${c.hp}</span>
      <span class="gk-status">${status}${jalan ? " · " + t("gk.jalan", { nama: Lx(jalan.nama) }) : ""}</span><p class="desc">${c.desc}</p>`;
    b.addEventListener("click", () => { if (id === S.cls) { sfx.hurt(); return; } gkPilih = id; sfx.click(); wrap.querySelectorAll(".hero").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.id === id))); isiTombolGanti(); });
    wrap.appendChild(b);
    gkPratinjau[id] = gkPratinjau[id] || { x: 70, y: 70, face: 0.3, run: 0, moving: false, swing: 0, swingDur: 0.3, inv: 0, flash: 0 };
  }
  isiTombolGanti();
}
function isiTombolGanti() {
  const btn = $("btnGantiKelas"), harga = hargaGanti();
  if (!gkPilih) { btn.disabled = true; btn.textContent = t("gk.pilihDulu"); return; }
  if (S.gold < harga) { btn.disabled = true; btn.textContent = t("gk.kurang", { harga: fmtKoin(harga) }); return; }
  btn.disabled = false;
  btn.textContent = t("gk.tombol", { kelas: CLASSES[gkPilih].name, harga: harga ? fmtKoin(harga) + " 🪙" : t("gk.gratis") });
}
function gambarGantiKelas(ms) {
  if (mode !== "ganti") return;
  const time = ms / 1000;
  document.querySelectorAll("#gkHeroes .hero").forEach((b) => {
    const cv = b.querySelector("canvas"), c = cv.getContext("2d"), id = b.dataset.id, C = CLASSES[id], e = gkPratinjau[id];
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = id === S.cls ? "#2f5e2b" : "#3d7a37"; c.fillRect(0, 0, W, H);
    const k = H / 80; c.setTransform(k, 0, 0, k, 0, 0);
    e.x = W / k / 2 - 6; e.y = 70;
    const sel = id === gkPilih; e.moving = sel; e.run = time * 10;
    const ph = (time * 0.9) % 1.6; e.swing = sel && ph < 0.3 ? 0.3 - ph : 0;
    // kosmetik ikut tampil (kosmetik milik pemain, bukan milik kelas)
    const look = typeof lookPemain === "function" ? (() => { const simpan = S.cls; S.cls = id; try { return lookPemain(); } finally { S.cls = simpan; } })() : { color: C.color, accent: C.accent, weapon: C.weapon };
    drawPerson(c, e, look, time, { preview: true });
  });
  gkRaf = requestAnimationFrame(gambarGantiKelas);
}
$("btnGantiKelasTutup").addEventListener("click", tutupGantiKelas);
$("gantiBox").addEventListener("click", (e) => { if (e.target === e.currentTarget) tutupGantiKelas(); });
$("btnGantiKelas").addEventListener("click", () => {
  if (!gkPilih) return;
  const npc = NPCS.find((n) => n.id === GANTI_KELAS.npc), cls = gkPilih, harga = hargaGanti();
  const hasil = gantiKelas(cls); if (!hasil) { sfx.hurt(); return; }
  tutupGantiKelas();
  // efek pergantian
  for (let i = 0; i < 26; i++) parts.push({ x: P.x + rand(-18, 18), y: P.y, z: rand(0, 40), vz: rand(40, 110), vx: rand(-30, 30), vy: rand(-30, 30), life: 0.9, max: 0.9, color: i % 2 ? "#ffe066" : "#ffffff", s: 4, float: true });
  spark(P.x, P.y - 20, "#ffe066", 18); shake = Math.max(shake, 0.15); sfx.quest();
  toast(t("gk.toastGanti", { kelas: CLASSES[cls].name }), true);
  if (harga) notifItem(`-${fmtKoin(harga)} 🪙`);
  const kata = hasil.baru
    ? ["Jalan baru, semangat baru! Jurusmu masih kosong, coba atur dulu ya. Hehe.", "New path, new spirit! Your skills are still blank, set them up first. Hehe."]
    : ["Selamat datang kembali di jalan lamamu. Jurusmu masih kusimpan rapi!", "Welcome back to your old path. I kept your skills nice and tidy!"];
  if (npc) openDialog(npc.name, Lx(kata), [{ label: Lx(["Siap!", "Ready!"]), primary: true, run: () => { closeDialog(); if (hasil.baru) bukaHalamanMenu("jurus"); } }]);
});

// ---------- Bicara dengan Windah ----------
function bicaraWindah(npc) {
  const G = dataGanti(); G.cari = false; refreshHud(true);
  if (!gantiTerbuka()) {
    const kurang = [];
    if (S.lv < GANTI_KELAS.lv) kurang.push(Lx([`capai Lv ${GANTI_KELAS.lv} (sekarang Lv ${S.lv})`, `reach Lv ${GANTI_KELAS.lv} (now Lv ${S.lv})`]));
    if (S.cerita.idx < AKHIR_ARC1) kurang.push(Lx(["tamatkan Bab 10", "finish Chapter 10"]));
    return openDialog(npc.name, Lx(["Hehe, aku Windah. Aku bisa mengajarimu jalan pendekar lain, tapi kau harus menguasai jalanmu sendiri dulu. Kembalilah setelah kau ", "Hehe, I'm Windah. I can teach you another warrior's path, but you must master your own first. Come back once you "]) + kurang.join(Lx([" dan ", " and "])) + ".",
      [{ label: t("dlg.tutup"), primary: true, run: closeDialog }]);
  }
  const salam = G.kali
    ? ["Mau ganti jalan lagi? Boleh saja. Ongkosnya 10.000 koin, buat beli bakso. Hehe.", "Changing paths again? Sure. It's 10,000 coins, for meatballs. Hehe."]
    : ["Halo, pendekar! Aku Windah. Semua jalan pendekar sudah kucoba. Kalau kau ingin bertarung dengan cara lain, aku bisa membantumu.", "Hello, warrior! I'm Windah. I've tried every warrior's path. If you want to fight another way, I can help."];
  const info = G.kali ? null : ["Levelmu, koin, barang, dan ceritamu tidak hilang. Hanya caramu bertarung yang berganti. Yang pertama gratis!", "Your level, coins, items, and story stay. Only your fighting style changes. The first one's free!"];
  openDialog(npc.name, Lx(salam) + (info ? "\n\n" + Lx(info) : ""), [
    { label: Lx(["Nanti saja", "Maybe later"]), run: closeDialog },
    { label: t("gk.menu"), primary: true, run: () => { closeDialog(); bukaGantiKelas(); } },
  ]);
}
{
  const talkAsli = talk;
  talk = function (npc, lewat) { if (npc.id === GANTI_KELAS.npc && !ceritaMauBicara(npc)) return bicaraWindah(npc); return talkAsli(npc, lewat); };
  const tandaAsli = tandaNpc;
  tandaNpc = function (n) { if (n.id === GANTI_KELAS.npc && S && dataGanti().cari && gantiTerbuka()) return { mark: "!", warna: "#f4b942" }; return tandaAsli(n); };
}
// langkah cerita yang melibatkan Windah (belum ada) tetap didahulukan
function ceritaMauBicara(npc) { const l = langkahCerita(); return !!(l && l.tipe === "bicara" && l.npc === npc.id); }

// ---------- Misi "Temui Windah" dari tombol menu ----------
{
  const asli = daftarMisi;
  daftarMisi = function () {
    const d = asli();
    if (S && S.gantiKelas && S.gantiKelas.cari && gantiTerbuka()) d.unshift({ id: "windah", jenis: t("gk.misiJenis"), judul: t("gk.misiJudul"), perintah: t("gk.misiPerintah"), hadiah: "", selesai: false, target: () => tempatNpc(GANTI_KELAS.npc) });
    return d;
  };
}
// tandai misi "Temui Windah" (dipakai tombol menu jeda & tombol di surat Kotak)
function cariWindah() {
  if (!S) return;
  if (!gantiTerbuka()) { sfx.hurt(); toast(t("gk.terkunci", { lv: GANTI_KELAS.lv }), true); return; }
  dataGanti().cari = true; S.lacak = "windah"; saveSoon();
  if (mode !== "play") { mode = "play"; showUI(); }
  refreshHud(true);
  toast(t("gk.toastCari"), true);
}
$("btnKeWindah").addEventListener("click", () => { if (mode === "pause") togglePause(); cariWindah(); });   // menu ditutup dulu supaya toast terbaca
AKSI_PESAN.keWindah = cariWindah;

// ---------- Tampilkan / sembunyikan panel ----------
{
  const asli = showUI;
  showUI = function () { asli(); $("gantiBox").hidden = mode !== "ganti"; };
}
addEventListener("keydown", (e) => { if (mode === "ganti" && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); tutupGantiKelas(); } }, true);

function labelTombolWindah() { const b = $("btnKeWindah"); if (!b) return; const buka = gantiTerbuka(); b.classList.toggle("terkunci", !!S && !buka); b.textContent = (S && !buka ? "🔒 " : "") + t("gk.menu"); }
// tombol menu tampak terkunci sampai syarat terpenuhi (tetap bisa diklik untuk melihat syaratnya)
{
  const asli = showUI;
  showUI = function () { asli(); labelTombolWindah(); };
  const bhs = setBahasa;
  setBahasa = function (b) { const r = bhs(b); labelTombolWindah(); return r; };
}

// ---------- Catatan pembaruan di Info (ikon i) ----------
// Item boleh punya elemen ke-3 { aksi, label }: tombol di catatan (lihat isiInfo di 99f-info.js).
CATATAN_RILIS.unshift({
  versi: "0.10.1-beta", tanggal: ["2 Desember 2026", "December 2, 2026"],
  judul: ["Ganti Karakter & Cerita Lebih Kaya", "Change Character & Richer Story"],
  baru: [
    ["Ganti Karakter tanpa kehilangan progres: temui Windah di Desa Wanasari (atau Menu › Ganti Karakter). Terbuka di Lv 50 setelah Bab 10 tamat. Ganti pertama gratis, selanjutnya 10.000 koin. Level, koin, barang, cerita, jimat, dan kosmetik tetap; jurus dan Jalan Jurus tersimpan untuk tiap kelas.",
      "Change Character without losing progress: meet Windah in Wanasari Village (or Menu › Change Character). Unlocks at Lv 50 after finishing Chapter 10. The first change is free, then 10,000 coins. Level, coins, items, story, charms, and cosmetics stay; skills and Skill Path are saved per class.",
      { aksi: "keWindah", label: ["📍 Temui Windah", "📍 Meet Windah"] }],
    ["Bab 1–10 lebih kaya: setiap bos punya cutscene setelah dikalahkan, ada cutscene di tengah bab, pertanyaan tambahan di dialog penting, dan satu misi bergerak baru per bab (memandu, membuntuti, mengikuti jejak).",
      "Chapters 1–10 are richer: every boss has a cutscene after defeat, there are mid-chapter cutscenes, follow-up questions in key dialogues, and one new moving quest per chapter (guiding, tailing, tracking)."],
  ],
  ubah: [
    ["Teks percakapan di cutscene kini menunggu kamu mengetuk untuk lanjut, jadi tidak ada yang terlewat.", "Cutscene dialogue now waits for your tap to continue, so you never miss a line."],
    ["Menu bicara NPC kini satu menu berisi semua pilihan (ajak bertualang, kisah lama, tanya debuff, misi), tanpa \"Urusan lain\" bertingkat.", "NPC talk menus now show every option in one menu (invite, old tales, debuff questions, quests), without nested \"Something else\"."],
    ["Sosok yang dibuntuti kini menunggu sampai kamu cukup dekat sebelum mulai berjalan.", "Figures you tail now wait until you're close enough before they start walking."],
    ["Kartu Bagikan: judul game tepat di tengah dan pita tautan selebar tulisannya.", "Share card: the game title is centered and the link ribbon fits its text."],
  ],
  baik: [
    ["Tembok di Kelir Beku dan tembok Tugu Angin di Puncak Salju Abadi tidak lagi bolong, jadi teka-tekinya tidak bisa dilewati.", "The walls at the Frozen Screen and the Wind Monument wall at Everlasting Snow Peak no longer have gaps, so their puzzles can't be skipped."],
    ["NPC tidak lagi tampil ganda saat memandu jalan, di cutscene, atau saat ikut bertarung (mis. Pak Tenggo di Gua Es Bernyanyi).", "NPCs no longer appear twice while guiding, in cutscenes, or when fighting alongside you (e.g. Pak Tenggo in the Singing Ice Cave)."],
  ],
});
hudInfo();
