// =====================================================================
// PERINGKAT (v0.10.2): Papan Peringkat Musiman + Duel Bayangan (ranked)
// Dibuka dari lobi (tombol 🏆 Peringkat) atau Menu jeda › Peringkat.
//
// MUSIM = satu bulan kalender (mis. "2026-12"). Tiap musim:
//  - DUEL BAYANGAN: ranked melawan "bayangan" pendekar lain (dikendalikan AI) memakai mesin duel
//    Catur Laga (99e-catur-duel.js). Semua hero disetarakan (level & jimat tidak dihitung), jadi yang
//    menentukan adalah keterampilan. Tiga ronde 30 detik, menang 2 ronde = menang laga. Poin pakai
//    sistem Elo (mulai 1000). Tingkat: Perunggu < 1100 ≤ Perak < 1300 ≤ Emas < 1500 ≤ Mustika < 1700 ≤ Legenda.
//    Lawan makin tinggi poinnya → AI makin cepat bereaksi, sering menghindar, dan pukulannya makin sakit.
//  - PAPAN BERTAHAN: gelombang terbanyak di Mode Bertahan (99v) musim ini.
//  - PAPAN KILAT BOS: poin dari tantangan Cermin Gaib (13-cermin.js): tiap bos = tingkat × 100 + sisa detik
//    dari 3 menit (rekor terbaik per bos), dijumlahkan.
//  - Akhir musim: hadiah sesuai tingkat TERTINGGI yang dicapai (+ bonus 3 besar tiap papan) dikirim
//    ke Kotak Pesan saat pemain pertama kali masuk di musim baru; poin duel dikembalikan separuh ke 1000.
//
// BELUM ONLINE: lawan & isi papan sementara adalah "pendekar bayangan" (AI, bertanda 👤) yang dibuat dari
// benih musim, jadi sama di semua perangkat dan nilainya naik pelan sepanjang bulan. Semua akses data lewat
// SUMBER_PERINGKAT; saat server siap, cukup ganti isi objek itu (ambil lawan, ambil papan, kirim hasil).
// Simpanan: S.peringkat = { musim, rating, puncak, main, menang, beruntun, bertahan, kilat:{bos:{tingkat,detik}}, riwayat:[] }
// =====================================================================
"use strict";

const TINGKAT_RANK = [
  { id: "perunggu", min: 0, nama: ["Perunggu", "Bronze"], warna: "#d08a4e", hadiah: { koin: 300 } },
  { id: "perak", min: 1100, nama: ["Perak", "Silver"], warna: "#cfd8e3", hadiah: { koin: 600, serpih: 1 } },
  { id: "emas", min: 1300, nama: ["Emas", "Gold"], warna: "#f4b942", hadiah: { koin: 1000, serpih: 2, gelar: ["rankEmas"] } },
  { id: "mustika", min: 1500, nama: ["Mustika", "Gem"], warna: "#7fd8ff", hadiah: { koin: 1500, serpih: 3, gelar: ["rankMustika"] } },
  { id: "legenda", min: 1700, nama: ["Legenda", "Legend"], warna: "#ff7b5c", hadiah: { koin: 2500, serpih: 5, gelar: ["rankLegenda"] } },
];
const RANK = { awal: 1000, k: 32, ronde: 3, waktuRonde: 30, koinMenang: 15, bonusTiga: 300, kilatBatas: 180 };
GELAR.rankEmas = { nama: ["Pendekar Emas", "Gold Warrior"], ket: ["Capai tingkat Emas di Duel Bayangan", "Reach Gold in Shadow Duel"] };
GELAR.rankMustika = { nama: ["Mustika Laga", "Battle Gem"], ket: ["Capai tingkat Mustika di Duel Bayangan", "Reach Gem in Shadow Duel"] };
GELAR.rankLegenda = { nama: ["Legenda Laga", "Battle Legend"], ket: ["Capai tingkat Legenda di Duel Bayangan", "Reach Legend in Shadow Duel"] };

const tingkatDari = (r) => TINGKAT_RANK.reduce((a, x) => (r >= x.min ? x : a), TINGKAT_RANK[0]);
const tingkatBerikut = (r) => TINGKAT_RANK.find((x) => x.min > r) || null;

// ---------- Musim ----------
const musimId = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const panjangMusim = (id) => { const [y, m] = id.split("-").map(Number); return new Date(y, m, 0).getDate(); };
const namaMusim = (id) => { const [y, m] = id.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(bahasa === "en" ? "en-US" : "id-ID", { month: "long", year: "numeric" }); };
const sisaHariMusim = () => { const d = new Date(); return panjangMusim(musimId(d)) - d.getDate() + 1; };

// ---------- Pendekar bayangan (AI) ----------
function acakBenih(teks) {
  let h = 1779033703 ^ teks.length;
  for (const ch of teks) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const NAMA_BAYANGAN = ["Arya", "Sekar", "Bima", "Ratri", "Damar", "Laras", "Jaka", "Wulan", "Bayu", "Kenanga", "Galih", "Sari", "Tirta", "Candra", "Rangga", "Ayu", "Raka", "Dewi", "Panji", "Melati", "Gendis", "Satria", "Kinanti", "Wira", "Asih", "Danu", "Puspa", "Seno", "Larasati", "Guntur"];
const JULUKAN_BAYANGAN = [["si Gesit", "the Swift"], ["dari Segara", "of Segara"], ["Kilat", "Lightning"], ["Lereng Geni", "of Mount Geni"], ["si Tangguh", "the Tough"], ["Rimba", "of the Jungle"], ["Awan", "of the Clouds"], ["Sabana", "of the Savanna"], ["si Senyap", "the Silent"], ["Bayu Timur", "East Wind"], ["Wanasari", "of Wanasari"], ["Pandai Besi", "the Smith"]];
const cacheRival = {};
function rivalMusim(id) {
  if (cacheRival[id]) return cacheRival[id];
  const r = acakBenih("laga-nusantara:" + id), kelas = Object.keys(CLASSES), daftar = [];
  for (let i = 0; i < 40; i++) {
    daftar.push({
      id: "b" + i, depan: NAMA_BAYANGAN[Math.floor(r() * NAMA_BAYANGAN.length)], jul: JULUKAN_BAYANGAN[Math.floor(r() * JULUKAN_BAYANGAN.length)],
      cls: kelas[Math.floor(r() * kelas.length)],
      rating: 900 + 680 * Math.pow(r(), 1.6), laju: r(),
      gel: 3 + 28 * Math.pow(r(), 1.8), kil: 6000 * Math.pow(r(), 1.5),
    });
  }
  return (cacheRival[id] = daftar);
}
// nilai bayangan pada hari tertentu dalam musim: naik pelan sepanjang bulan
function nilaiRival(rv, jenis, id, hari) {
  const f = Math.min(1, hari / panjangMusim(id));
  if (jenis === "duel") return Math.round(rv.rating + rv.laju * 180 * f);
  if (jenis === "bertahan") return Math.max(1, Math.round(rv.gel * (0.45 + 0.55 * f)));
  return Math.round(rv.kil * (0.3 + 0.7 * f));
}
const namaRival = (rv) => `${rv.depan} ${Lx(rv.jul)}`;

// ---------- Sumber data (lokal sekarang; nanti diganti server) ----------
const SUMBER_PERINGKAT = {
  online: false,
  // 3 calon lawan duel di sekitar poin pemain: sedikit di bawah, setara, sedikit di atas
  lawan(R) {
    const id = musimId(), hari = new Date().getDate();
    const semua = rivalMusim(id).map((rv) => ({ ...rv, nilai: nilaiRival(rv, "duel", id, hari) })).sort((a, b) => a.nilai - b.nilai);
    const dekat = [...semua].sort((a, b) => Math.abs(a.nilai - R.rating) - Math.abs(b.nilai - R.rating));
    const bawah = dekat.find((x) => x.nilai <= R.rating - 30), atas = dekat.find((x) => x.nilai >= R.rating + 30);
    const pilih = [bawah, dekat[0], atas].filter(Boolean);
    for (const x of dekat) { if (pilih.length >= 3) break; if (!pilih.includes(x)) pilih.push(x); }
    return [...new Set(pilih)].slice(0, 3).sort((a, b) => a.nilai - b.nilai);
  },
  // papan: bayangan + pemain, urut menurun
  papan(jenis, nilaiSaya, id = musimId(), hari = new Date().getDate()) {
    const baris = rivalMusim(id).map((rv) => ({ nama: namaRival(rv), cls: rv.cls, nilai: nilaiRival(rv, jenis, id, hari), ai: true }));
    baris.push({ nama: Lx(["Kamu", "You"]), cls: S.cls, nilai: nilaiSaya, saya: true });
    baris.sort((a, b) => b.nilai - a.nilai || (a.saya ? -1 : 1));
    return baris;
  },
  kirimHasil(hasil) { /* nanti: kirim hasil laga ke server */ },
};

// ---------- Simpanan ----------
const poinKilat = (R) => Object.values(R.kilat || {}).reduce((a, k) => a + k.tingkat * 100 + Math.max(0, RANK.kilatBatas - Math.round(k.detik)), 0);
const poinKilatSatu = (tingkat, detik) => tingkat * 100 + Math.max(0, RANK.kilatBatas - Math.round(detik));
function dataRank() {
  if (!S) return null;
  const m = musimId();
  if (!S.peringkat) S.peringkat = { musim: m, rating: RANK.awal, puncak: RANK.awal, main: 0, menang: 0, beruntun: 0, bertahan: 0, kilat: {}, riwayat: [] };
  if (S.peringkat.musim !== m) gantiMusim(S.peringkat, m);
  return S.peringkat;
}
// musim berganti: hadiah musim lalu ke Kotak Pesan, lalu mulai musim baru
function gantiMusim(R, baru) {
  const lama = R.musim, akhir = panjangMusim(lama);
  const ikut = R.main > 0 || R.bertahan > 0 || Object.keys(R.kilat || {}).length > 0;
  if (ikut) {
    const tk = tingkatDari(R.puncak), h = { koin: tk.hadiah.koin, serpih: tk.hadiah.serpih || 0, gelar: [...(tk.hadiah.gelar || [])] };
    const posisi = (jenis, v) => v > 0 ? SUMBER_PERINGKAT.papan(jenis, v, lama, akhir).findIndex((b) => b.saya) + 1 : 0;
    const pB = posisi("bertahan", R.bertahan), pK = posisi("kilat", poinKilat(R));
    const bonus = [pB, pK].filter((p) => p >= 1 && p <= 3).length;
    h.koin += bonus * RANK.bonusTiga;
    if (!h.serpih) delete h.serpih; if (!h.gelar.length) delete h.gelar;
    kirimPesan({ id: "musim-" + lama, dari: ["Papan Peringkat", "Leaderboard"], judul: [`Hadiah Musim ${namaMusim(lama)}`, `${namaMusim(lama)} Season Rewards`],
      isi: [`Musim telah usai! Tingkat tertinggimu: ${Lx(tk.nama)} (${R.puncak} poin).${pB ? ` Bertahan: peringkat ${pB}.` : ""}${pK ? ` Kilat Bos: peringkat ${pK}.` : ""} Terimalah hadiahmu.`,
        `The season is over! Your highest tier: ${Lx(tk.nama)} (${R.puncak} points).${pB ? ` Survival: rank ${pB}.` : ""}${pK ? ` Boss Blitz: rank ${pK}.` : ""} Here are your rewards.`],
      hadiah: h });
  }
  const r = Math.round(RANK.awal + (R.rating - RANK.awal) * 0.5);
  Object.assign(R, { musim: baru, rating: r, puncak: r, main: 0, menang: 0, beruntun: 0, bertahan: 0, kilat: {}, riwayat: [] });
}
function simpanRank() { if (!S) return; if (mode === "select") store.set(SAVE_KEY, S); else saveSoon(); }

// ---------- Catat rekor dari Mode Bertahan & Cermin Gaib ----------
{
  const asli = selesaiGelombang;
  selesaiGelombang = function () {
    asli();
    const R = dataRank(); if (!R || !bt) return;
    if (bt.gelombang > R.bertahan) R.bertahan = bt.gelombang;
  };
  // waktu tantangan bos dihitung dari detak game (jeda/menu tidak ikut terhitung)
  UPDATE_TAMBAHAN.push((dt) => { for (const m of monsters) if (m.ulang && !m.kisah && !m.dead && m.d.boss) m.kilatT = (m.kilatT || 0) + dt; });
  const kalahAsli = bosUlangKalah;
  bosUlangKalah = function (m) {
    const catat = m.ulang && !m.kisah && S;
    kalahAsli(m);
    if (!catat) return;
    const R = dataRank(), n = m.tingkat || 1, detik = Math.round((m.kilatT || 0) * 10) / 10;
    const lama = R.kilat[m.type], baru = poinKilatSatu(n, detik);
    if (!lama || baru > poinKilatSatu(lama.tingkat, lama.detik)) {
      R.kilat[m.type] = { tingkat: n, detik };
      setTimeout(() => toast(Lx([`⚡ Rekor Kilat Bos: ${MONSTERS[m.type].name} · Tk ${n} · ${detik} dtk`, `⚡ Boss Blitz record: ${MONSTERS[m.type].name} · Tier ${n} · ${detik}s`]), false), 1600);
      saveSoon();
    }
  };
}

// ---------- Duel Bayangan ----------
// kecerdasan lawan dari poinnya: 800 = santai, ~1800 = lebih jago dari "Jago" Catur Laga
function aiDariRating(r) {
  const k = clamp((r - 800) / 1000, 0, 1.1);
  return { reaksi: 0.55 - 0.42 * k, hindar: 0.1 + 0.5 * k, gerak: 0.8 + 0.3 * k, dmg: 0.75 + 0.45 * k, hp: 0.88 + 0.28 * k, dmgPemain: 1.22 - 0.36 * k };
}
const peluangMenang = (rp, rl) => 1 / (1 + Math.pow(10, (rl - rp) / 400));
const deltaMenang = (rp, rl) => Math.max(5, Math.round(RANK.k * (1 - peluangMenang(rp, rl))));
const deltaKalah = (rp, rl) => -Math.max(5, Math.round(RANK.k * peluangMenang(rp, rl)));
// rupa bayangan: warna kelas yang digelapkan
const gelapkan = (hex, k = 0.45) => { const n = parseInt(hex.slice(1), 16), c = (s) => Math.round(((n >> s) & 255) * (1 - k) + 0x2b * k); return `rgb(${c(16)},${c(8)},${c(0)})`; };
const rupaBayangan = (cls) => { const C = CLASSES[cls]; return { color: gelapkan(C.color), accent: "#b48cff", weapon: C.weapon }; };

let laga = null;   // { lawan, ronde, sp, sl, asal }
function mulaiLaga(lawan) {
  if (!S) return;
  if (typeof bt !== "undefined" && bt || typeof bosHidup === "function" && P && bosHidup()) { toast(Lx(["Selesaikan pertarunganmu dulu.", "Finish your current fight first."]), false); return; }
  laga = { lawan, ronde: 0, sp: 0, sl: 0, asal: mode === "peringkat" ? "play" : mode };
  tutupPeringkat(true);
  rondeBerikut();
}
function rondeBerikut() {
  const L = laga; L.ronde++;
  AI_DUEL.rank = aiDariRating(L.lawan.nilai);
  const namaSaya = `${Lx(["Kamu", "You"])} · ${CLASSES[S.cls].name}`, namaLawan = `👤 ${namaRival(L.lawan)} · ${CLASSES[L.lawan.cls].name}`;
  mulaiDuelCatur({
    penyerang: { cls: S.cls, t: "r", putih: true }, bertahan: { cls: L.lawan.cls, t: "r", putih: false }, tingkat: "rank", waktu: RANK.waktuRonde,
    tutor: L.ronde === 1 && !(dataRank().main), ranked: true,
    teksAturan: Lx([`${RANK.waktuRonde} detik per ronde · menang 2 ronde · waktu habis = persen nyawa terbanyak menang`, `${RANK.waktuRonde} seconds per round · win 2 rounds · time up = most health % wins`]),
    nama: (f) => (f.pemain ? namaSaya : namaLawan),
    teksAtas: () => Lx([`Ronde ${L.ronde} · ${L.sp} – ${L.sl}`, `Round ${L.ronde} · ${L.sp} – ${L.sl}`]),
    judulIntro: Lx([`RONDE ${L.ronde}`, `ROUND ${L.ronde}`]),
    subIntro: () => `${namaSaya}  vs  ${namaLawan} (${L.lawan.nilai})`,
    subAkhir: (h) => Lx([`Skor ${L.sp + (h.pemainMenang ? 1 : 0)} – ${L.sl + (h.pemainMenang ? 0 : 1)}`, `Score ${L.sp + (h.pemainMenang ? 1 : 0)} – ${L.sl + (h.pemainMenang ? 0 : 1)}`]),
    kembali: (h) => selesaiRonde(h.pemainMenang),
  }, () => {});
  duel.p.look = typeof lookPemain === "function" ? lookPemain() : duel.p.look;
  duel.k.look = rupaBayangan(L.lawan.cls);
}
function selesaiRonde(menang) {
  const L = laga; menang ? L.sp++ : L.sl++;
  const perlu = Math.ceil(RANK.ronde / 2);
  if (L.sp < perlu && L.sl < perlu) return rondeBerikut();
  akhiriLaga(L.sp > L.sl);
}
function akhiriLaga(menang) {
  const L = laga, R = dataRank(); laga = null;
  const sebelum = R.rating, tkLama = tingkatDari(sebelum);
  const delta = menang ? deltaMenang(sebelum, L.lawan.nilai) : deltaKalah(sebelum, L.lawan.nilai);
  R.rating = Math.max(0, sebelum + delta); R.main++;
  if (menang) { R.menang++; R.beruntun = (R.beruntun || 0) + 1; S.gold += RANK.koinMenang; } else R.beruntun = 0;
  R.puncak = Math.max(R.puncak, R.rating);
  R.riwayat.unshift({ t: Date.now(), nama: namaRival(L.lawan), cls: L.lawan.cls, nilai: L.lawan.nilai, menang, delta, skor: `${L.sp}–${L.sl}` });
  R.riwayat.length = Math.min(R.riwayat.length, 10);
  SUMBER_PERINGKAT.kirimHasil({ musim: R.musim, lawan: L.lawan.id, menang, skor: [L.sp, L.sl] });
  const tkBaru = tingkatDari(R.rating);
  hasilTerakhir = { menang, delta, skor: `${L.sp}–${L.sl}`, nama: namaRival(L.lawan), naik: tkBaru.min > tkLama.min ? tkBaru : null, turun: tkBaru.min < tkLama.min ? tkBaru : null };
  // kembali ke tempat asal (lobi atau petualangan), lalu buka lagi papan peringkat dengan hasilnya
  mode = L.asal === "play" ? "play" : "select"; showUI();
  if (P && mode === "play") refreshHud(true);
  if (menang) victory();
  simpanRank();
  tabRank = "duel"; calonLawan = null;
  bukaPeringkat();
  if (hasilTerakhir.naik) setTimeout(() => toast(Lx([`🏆 Naik ke ${Lx(hasilTerakhir.naik.nama)}!`, `🏆 Promoted to ${Lx(hasilTerakhir.naik.nama)}!`]), true), 300);
}

// ---------- Popup ----------
const popRank = buatPopup("rank", "peringkat");
let tabRank = "duel", calonLawan = null, hasilTerakhir = null;
const TAB_RANK = [
  { id: "duel", ikon: "⚔️", nama: ["Duel Bayangan", "Shadow Duel"], sub: () => { const R = dataRank(); return `${Lx(tingkatDari(R.rating).nama)} · ${R.rating}`; } },
  { id: "bertahan", ikon: "🌊", nama: ["Papan Bertahan", "Survival Board"], sub: () => Lx([`Rekor musim: ${dataRank().bertahan} gelombang`, `Season best: wave ${dataRank().bertahan}`]) },
  { id: "kilat", ikon: "⚡", nama: ["Papan Kilat Bos", "Boss Blitz Board"], sub: () => Lx([`${poinKilat(dataRank())} poin`, `${poinKilat(dataRank())} points`]) },
  { id: "hadiah", ikon: "🎁", nama: ["Hadiah Musim", "Season Rewards"], sub: () => Lx([`Sisa ${sisaHariMusim()} hari`, `${sisaHariMusim()} days left`]) },
];
function bukaPeringkat() {
  if (!S) return;
  dataRank();
  popRank.judul(["Musim " + namaMusim(musimId()), namaMusim(musimId()) + " Season"], bahasa === "en" ? ["Leader", "board"] : ["Pering", "kat"]);
  if (mode === "select") { popRank.el.hidden = false; sfx.click(); }
  else if (!popRank.buka()) return;
  isiPeringkat();
}
function tutupPeringkat(diam) {
  if (popRank.el.hidden) return;
  if (mode === "select") { popRank.el.hidden = true; if (!diam) sfx.click(); return; }
  popRank.tutup();
}
popRank.el.querySelector(".pn-tutup").addEventListener("click", () => { if (mode === "select") popRank.el.hidden = true; });
addEventListener("keydown", (e) => { if (mode === "select" && !popRank.el.hidden && e.key === "Escape") { e.stopImmediatePropagation(); tutupPeringkat(); } }, true);

const lencanaTingkat = (tk, besar) => `<span class="rk-lencana${besar ? " besar" : ""}" style="--rk:${tk.warna}"><i>${"◆".repeat(TINGKAT_RANK.indexOf(tk) + 1)}</i>${Lx(tk.nama)}</span>`;
function barisPapan(b, i) {
  return `<li class="rk-baris${b.saya ? " saya" : ""}"><span class="rk-no">${i + 1}</span><span class="rk-nama">${b.ai ? "👤 " : "⭐ "}${b.nama}<small>${CLASSES[b.cls] ? CLASSES[b.cls].name : ""}</small></span><b class="rk-nilai">${b.nilai}</b></li>`;
}
function daftarPapan(jenis, nilai) {
  const papan = SUMBER_PERINGKAT.papan(jenis, nilai), saya = papan.findIndex((b) => b.saya);
  const atas = papan.slice(0, 10).map(barisPapan).join("");
  const bawah = saya >= 10 ? `<li class="rk-sela">⋯</li>${barisPapan(papan[saya], saya)}` : "";
  return { html: `<ol class="rk-papan">${atas}${bawah}</ol>`, posisi: saya + 1, total: papan.length };
}
function isiPeringkat() {
  const R = dataRank();
  popRank.daftar.innerHTML = TAB_RANK.map((x) => `<button type="button" class="ev-item ${x.id === tabRank ? "pilih" : ""}" data-tab-rank="${x.id}"><b>${x.ikon} ${Lx(x.nama)}</b><small>${x.sub()}</small></button>`).join("");
  popRank.kaki.innerHTML = `<span class="rk-catatan">👤 ${Lx(["= pendekar bayangan (AI). Papan & lawan sementara diisi bayangan; saat mode online hadir, mereka diganti pemain sungguhan.", "= shadow warrior (AI). Boards and opponents are filled with shadows for now; when online mode arrives, they'll be replaced by real players."])}</span>`;
  const d = popRank.detail;
  if (tabRank === "duel") {
    const tk = tingkatDari(R.rating), nx = tingkatBerikut(R.rating);
    const bawah = tk.min || 900, persen = nx ? clamp(Math.round(((R.rating - bawah) / (nx.min - bawah)) * 100), 0, 100) : 100;   // Perunggu dihitung dari 900
    const h = hasilTerakhir;
    const banner = h ? `<div class="rk-hasil ${h.menang ? "menang" : "kalah"}"><b>${h.menang ? Lx(["MENANG", "VICTORY"]) : Lx(["KALAH", "DEFEAT"])} ${h.skor}</b><span>vs 👤 ${h.nama} · ${h.delta > 0 ? "+" : ""}${h.delta} ${Lx(["poin", "pts"])}${h.menang ? ` · +${RANK.koinMenang} ${Lx(["koin", "coins"])}` : ""}</span>${h.naik ? `<em>🏆 ${Lx(["Naik ke", "Promoted to"])} ${Lx(h.naik.nama)}!</em>` : h.turun ? `<em>${Lx(["Turun ke", "Dropped to"])} ${Lx(h.turun.nama)}</em>` : ""}</div>` : "";
    const lawan = calonLawan ? `<div class="rk-lawan">${calonLawan.map((l, i) => `
      <button type="button" class="rk-kartu" data-lawan="${i}">
        <b>👤 ${namaRival(l)}</b><small>${CLASSES[l.cls].name} · ${l.nilai} · ${Lx(tingkatDari(l.nilai).nama)}</small>
        <span class="rk-taruhan"><i class="naik">+${deltaMenang(R.rating, l.nilai)}</i> / <i class="turun">${deltaKalah(R.rating, l.nilai)}</i></span>
        <span class="go kecil">${Lx(["Tantang", "Challenge"])}</span>
      </button>`).join("")}</div>` : `<button type="button" class="go" id="rkCari">${Lx(["⚔️ Cari Lawan", "⚔️ Find Opponent"])}</button>`;
    const riwayat = R.riwayat.length ? `<p class="rk-sub">${Lx(["Laga terakhir", "Recent matches"])}</p><ul class="rk-riwayat">${R.riwayat.slice(0, 5).map((x) => `<li class="${x.menang ? "menang" : "kalah"}"><span>${x.menang ? "✔" : "✘"} ${x.skor} vs ${x.nama}</span><b>${x.delta > 0 ? "+" : ""}${x.delta}</b></li>`).join("")}</ul>` : "";
    d.innerHTML = `${banner}
      <div class="rk-kepala">${lencanaTingkat(tk, true)}<div><b class="rk-poin">${R.rating}</b><small>${Lx(["poin", "points"])} · ${Lx(["puncak", "peak"])} ${R.puncak}</small></div></div>
      <div class="rk-bar"><i style="width:${persen}%"></i></div>
      <p class="rk-sub">${nx ? Lx([`${nx.min - R.rating} poin lagi ke ${Lx(nx.nama)}`, `${nx.min - R.rating} points to ${Lx(nx.nama)}`]) : Lx(["Tingkat tertinggi!", "Top tier!"])} · ${R.main} ${Lx(["laga", R.main === 1 ? "match" : "matches"])} · ${R.menang} ${Lx(["menang", R.menang === 1 ? "win" : "wins"])}${R.beruntun > 1 ? ` · 🔥 ${R.beruntun}` : ""}</p>
      <p class="rk-info">${Lx(["Duel 1 lawan 1 melawan bayangan pendekar lain. Semua hero disetarakan, jadi yang menentukan adalah keterampilanmu. Menang 2 dari 3 ronde (30 detik); waktu habis = nyawa (persen) terbanyak menang.", "1-on-1 duels against other warriors' shadows. All heroes are equalized, so your skill decides. Win 2 of 3 rounds (30 seconds); when time runs out, the higher health percentage wins."])}</p>
      ${lawan}${riwayat}`;
  } else if (tabRank === "bertahan" || tabRank === "kilat") {
    const nilai = tabRank === "bertahan" ? R.bertahan : poinKilat(R), p = daftarPapan(tabRank, nilai);
    const info = tabRank === "bertahan"
      ? Lx(["Gelombang terbanyak di Mode Bertahan musim ini. Mainkan lewat Cermin Gaib di sarang bos mana pun.", "Most waves cleared in Survival Mode this season. Play it from the Mystic Mirror in any boss lair."])
      : Lx([`Tantang bos di Cermin Gaib secepat mungkin. Poin tiap bos = tingkat × 100 + sisa detik dari ${RANK.kilatBatas / 60} menit (rekor terbaik per bos), lalu dijumlahkan.`, `Rematch bosses at the Mystic Mirror as fast as you can. Points per boss = tier × 100 + seconds left out of ${RANK.kilatBatas / 60} minutes (best per boss), summed.`]);
    const perBos = tabRank === "kilat" && Object.keys(R.kilat).length ? `<p class="rk-sub">${Lx(["Rekormu", "Your records"])}</p><ul class="rk-riwayat">${Object.entries(R.kilat).sort((a, b) => poinKilatSatu(b[1].tingkat, b[1].detik) - poinKilatSatu(a[1].tingkat, a[1].detik)).map(([id, k]) => `<li><span>${MONSTERS[id] ? MONSTERS[id].name : id} · ${Lx(["Tk", "Tier"])} ${k.tingkat} · ${k.detik} ${Lx(["dtk", "s"])}</span><b>${poinKilatSatu(k.tingkat, k.detik)}</b></li>`).join("")}</ul>` : "";
    d.innerHTML = `<div class="rk-kepala"><div><b class="rk-poin">${nilai > 0 ? "#" + p.posisi : "–"}</b><small>${nilai > 0 ? Lx([`dari ${p.total} pendekar · ${nilai} ${tabRank === "bertahan" ? "gelombang" : "poin"}`, `of ${p.total} warriors · ${nilai} ${tabRank === "bertahan" ? "waves" : "points"}`]) : Lx(["Belum ada rekor musim ini", "No record this season yet"])}</small></div></div>
      <p class="rk-info">${info} ${Lx([`3 besar di akhir musim: +${RANK.bonusTiga} koin.`, `Top 3 at season end: +${RANK.bonusTiga} coins.`])}</p>${p.html}${perBos}`;
  } else {
    const tkP = tingkatDari(R.puncak);
    d.innerHTML = `<p class="rk-info">${Lx([`Musim berakhir dalam ${sisaHariMusim()} hari. Hadiah diberikan sesuai tingkat TERTINGGI yang kamu capai musim ini dan dikirim ke Kotak Pesan saat musim baru dimulai. Poin duel lalu dikembalikan separuh menuju 1000.`, `The season ends in ${sisaHariMusim()} days. Rewards follow the HIGHEST tier you reach this season and arrive in your Mailbox when the new season begins. Duel points then reset halfway toward 1000.`])}</p>
      <ul class="rk-hadiah">${TINGKAT_RANK.map((x) => `<li class="${x === tkP ? "saya" : ""}">${lencanaTingkat(x)}<small>${x.min}+</small><span>${teksHadiahPesan(x.hadiah)}</span></li>`).join("")}</ul>
      <p class="rk-sub">${Lx([`Bonus: masuk 3 besar Papan Bertahan atau Kilat Bos = +${RANK.bonusTiga} koin per papan.`, `Bonus: top 3 on the Survival or Boss Blitz board = +${RANK.bonusTiga} coins per board.`])}</p>`;
  }
}
popRank.el.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-tab-rank]");
  if (tab) { tabRank = tab.dataset.tabRank; sfx.click(); isiPeringkat(); return; }
  if (e.target.closest("#rkCari")) { calonLawan = SUMBER_PERINGKAT.lawan(dataRank()); hasilTerakhir = null; sfx.click(); isiPeringkat(); return; }
  const k = e.target.closest("[data-lawan]");
  if (k && calonLawan) { const l = calonLawan[+k.dataset.lawan]; calonLawan = null; sfx.click(); mulaiLaga(l); }
});

// Duel Bayangan memakai lagu bos
{
  const pilihAsli = pickMusic;
  pickMusic = function () { const id = pilihAsli(); return id && !jingle && mode === "duel" && duel && duel.opsi.ranked ? "bos" : id; };
}

// ---------- Tombol: Menu jeda ----------
{
  const b = document.createElement("button");
  b.type = "button"; b.className = "go alt"; b.id = "btnPeringkatJeda"; b.dataset.t = "rank.tombol";
  TEKS.id["rank.tombol"] = "🏆 Peringkat"; TEKS.en["rank.tombol"] = "🏆 Leaderboard";
  b.textContent = t("rank.tombol");
  document.querySelector('#pauseBox [data-go="gameplay"]').after(b);
  b.addEventListener("click", bukaPeringkat);
}

terapkanHTML();

// ---------- Catatan rilis ----------
{
  const r = CATATAN_RILIS.find((c) => c.versi === "0.10.2-beta");
  if (r) r.baru.push(
    ["Peringkat musiman (🏆 di lobi & Menu jeda): Duel Bayangan ranked (tiga ronde, poin Elo, tingkat Perunggu sampai Legenda), Papan Bertahan, dan Papan Kilat Bos. Hadiah dikirim tiap akhir musim. Sementara lawannya pendekar bayangan (AI); mode online menyusul.", "Seasonal Leaderboard (🏆 in the lobby & pause menu): ranked Shadow Duel (best of three, Elo points, Bronze to Legend tiers), a Survival board, and a Boss Blitz board. Rewards arrive every season end. Opponents are AI shadow warriors for now; online mode comes later."],
  );
}
