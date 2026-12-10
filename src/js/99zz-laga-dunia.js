// =====================================================================
// DUEL BAYANGAN DI DUNIA PETUALANGAN (v0.10.2) — Gelanggang Bayangan
// Laga ranked (99zz-peringkat.js) dimainkan di arena kecil memakai mesin petualangan:
//  - Pemain memakai hero, serangan, jurus (slot 1/2 sesuai pilihan & rank jurus),
//    pamungkas (bila sudah terbuka), hindar, dan tombol yang SAMA PERSIS dengan petualangan.
//  - Lawan = "bayangan" (monster ber-AI hero, MONSTERS.lagaBayangan sementara): kekuatannya
//    menyesuaikan kekuatan heromu (nyawa dari daya serangmu, pukulan dari nyawamu), kecerdasan
//    dari poin rival. Jurusnya dipilih dari jurus kelasnya (1–2 jurus + pamungkas sesuai poin).
//  - Jamu & tas tidak bisa dipakai. Nyawa penuh tiap ronde; Tenaga Dalam mulai 0 tiap laga.
//  - Pingsan di gelanggang = kalah ronde (tanpa kehilangan koin). Keluar di tengah laga = kalah.
//  - Selesai: dimulai dari lobi → kembali ke lobi (papan peringkat terbuka); dimulai dari Menu jeda →
//    lanjut petualangan di tempat semula (nyawa & Tenaga Dalam seperti sebelum laga) dengan papan peringkat terbuka.
//  - Tanda merah hanya untuk jurus AREA lawan (hujan panah, pilar, gempa, meteor, dll.); serangan & jurus biasa tanpa tanda.
// Area & monster gelanggang hanya terdaftar selama laga, jadi tidak ikut peta dunia / pencapaian.
// =====================================================================
"use strict";

const GELANGGANG = { id: "gelanggang", w: 26, h: 16, kiri: { x: 7.5, y: 8.5 }, kanan: { x: 18.5, y: 8.5 } };
let lagaKembali = null;   // tempat kembali, juga dipakai save() selama di gelanggang

function areaGelanggang() {
  return {
    nama: Lx(["Gelanggang Bayangan", "Shadow Arena"]), sub: Lx(["Duel Bayangan · ranked", "Shadow Duel · ranked"]),
    lagu: "bos", tepi: WALL, w: GELANGGANG.w, h: GELANGGANG.h, zona: {}, gerbang: [], objek: [],
    build() {
      fillRect(0, 0, MW - 1, MH - 1, WALL);
      for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) setT(x, y, (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? STONE : PATH);
      for (const [x, y] of [[3, 3], [MW - 4, 3], [3, MH - 4], [MW - 4, MH - 4]]) setT(x, y, ROCK);   // tiang di empat sudut
    },
  };
}

// ---------- Kit lawan ----------
// jurus lawan dipilih (tetap per rival per musim) dari jurus kelasnya; poin rendah = 1 jurus & tanpa pamungkas
function kitLawan(lw) {
  const r = acakBenih("kit" + lw.id + lw.cls), daftar = [...(JURUS[lw.cls] || [])];
  const n = lw.nilai < 950 ? 1 : 2, pilih = [];
  while (pilih.length < Math.min(n, daftar.length)) pilih.push(daftar.splice(Math.floor(r() * daftar.length), 1)[0]);
  return { jurus: pilih, pam: lw.nilai >= 1050 ? PAMUNGKAS[lw.cls] : null };
}
const JURUS_SERBU = ["dash", "dobrak", "blink", "tusuk", "leap"];
const JURUS_PELURU = ["volley", "wave", "pierce", "snare"];
const JURUS_DIRI = ["guard", "orbit", "sembuh", "penghalang", "asap", "lumuri", "panggil", "roar"];
// jarak pakai jurus lawan (petak = px)
const jarakJurusLawan = (j) => (JURUS_SERBU.includes(j.type) ? 300 : JURUS_PELURU.includes(j.type) ? 380 : JURUS_DIRI.includes(j.type) ? (j.type === "sembuh" ? 9999 : j.type === "panggil" ? 420 : 160) : ["pillar", "meteor", "rain", "kutuk"].includes(j.type) ? 360 : 150);

// ---------- Mulai & ronde ----------
function mulaiLagaDunia(lawan) {
  const asal = mode === "select" ? "lobi" : "petualangan";   // selesai laga: kembali ke lobi / lanjut petualangan
  if (mode === "select") $("btnCont").click();   // dari lobi: masuk petualangan dulu (Lanjutkan)
  if (mode !== "play" || !P) { laga = null; return; }
  laga = { dunia: true, lawan, asal, ronde: 0, sp: 0, sl: 0, fase: "masuk", t: 0, waktu: RANK.waktuRonde, kit: kitLawan(lawan), hpAsli: P.hp, tenagaAsli: P.tenaga || 0 };
  lagaKembali = { area: areaId, x: P.x / T, y: P.y / T, hp: P.hp };
  AREAS[GELANGGANG.id] = areaGelanggang();
  goArea(GELANGGANG.id, GELANGGANG.kiri, () => { P.tenaga = 0; rondeDunia(); });
}
function bersihkanArena() {
  projs = []; effects = []; tembakan = []; bahaya = []; numbers = []; pickups = []; tandaLaga = [];
  if (typeof jurusFx !== "undefined") jurusFx = [];
  if (typeof peluruJurus !== "undefined") peluruJurus = [];
}
function rondeDunia() {
  const L = laga; if (!L) return;
  L.ronde++; L.fase = "intro"; L.t = L.ronde === 1 ? 2.6 : 1.8; L.waktu = RANK.waktuRonde;
  P.x = GELANGGANG.kiri.x * T; P.y = GELANGGANG.kiri.y * T; P.face = 0;
  P.hp = maxHp(); P.dead = false; P.deadT = 0; P.inv = 0; P.debuff = {}; P.kbx = P.kby = 0; P.roll = 0; P.dash = 0;
  P.cd = [0, 0]; P.spin = null; P.orbit = null; P.blink = null; P.leap = null; P.benteng = 0; P.ult = null;
  bersihkanArena();
  monsters = [buatBayangan(L)];
  sfx.charge ? sfx.charge() : sfx.click();
  refreshHud(true);
}
function buatBayangan(L) {
  const cls = L.lawan.cls, C = CLASSES[cls], A = aiDariRating(L.lawan.nilai), dekat = C.attack.type === "melee";
  // kekuatan menyesuaikan hero pemain: ±30 pukulan biasa untuk menumbangkan, ±13 pukulan untuk menumbangkanmu
  const d = {
    name: `👤 ${namaRival(L.lawan)} · ${C.name}`, lv: S.lv, hp: Math.max(60, Math.round(atkPower() * 30 * A.hp)), atk: Math.max(4, Math.round(maxHp() * 0.075 * A.dmg)),
    speed: 175 * (C.speed / 190) * A.gerak, r: 12, h: 52, exp: 0, gold: [0, 0], range: dekat ? (C.attack.range || 60) : 380, wind: dekat ? 0.34 : 0.22,
    cd: Math.max(0.45, (C.attack.cd || 0.4) * 1.6), aggro: 9999, boss: true, ai: "laga", laga: true, dekat, ai2: A,
  };
  MONSTERS.lagaBayangan = d;
  const m = makeMonster("lagaBayangan", { x: GELANGGANG.kanan.x * T, y: GELANGGANG.kanan.y * T });
  Object.assign(m, { d, hp: d.hp, laga: true, cls, look: rupaBayangan(cls), aggro: true, state: "gerak", kebal: true, face: Math.PI,
    auraL: null, tenaga: L.tenagaLawan || 0, cdJ: [1.5, 3], cdSerang: 0.6, cdHindar: 0, pikir: 0.3, swing: 0, swingDur: 0.2, kebalT: 0, perisai: 0, asap: 0, kritis: false, racun: 0, sekutu: [], zona: null, hujan: [], orbitT: 0, aksi: null, lompat: 0 });
  return m;
}
function akhirRonde(menang) {
  const L = laga; if (!L || L.fase !== "tarung") return;
  const m = monsters.find((x) => x.laga);
  L.fase = "akhir"; L.t = 2; L.menangRonde = menang;
  menang ? L.sp++ : L.sl++;
  if (m) { m.kebal = true; m.aksi = null; L.tenagaLawan = m.tenaga; if (menang) { m.dead = true; spark(m.x, m.y - 26, "#b48cff", 26); sfx.die(); } }
  P.inv = 99; tembakan = []; bahaya = [];
  menang ? sfx.level() : sfx.hurt();
}
// kembali ke tempat semula setelah laga (dipanggil akhiriLaga di 99zz-peringkat.js)
function kembaliDariLaga(L, sesudah) {
  const K = lagaKembali;
  const pulihkan = () => {
    P.hp = Math.min(maxHp(), L.hpAsli); P.tenaga = L.tenagaAsli; P.inv = 1.2; P.cd = [0, 0]; P.dead = false; P.debuff = {};
    hapusGelanggang(); tandaiGelanggang();
  };
  if (!K || mode !== "play") { pulihkan(); lagaKembali = null; return; }
  if (L.asal === "lobi") {   // dimulai dari lobi: kembali ke lobi (posisi simpanan tetap tempat semula)
    mode = "transit"; showUI();
    const fade = $("fade"); $("fadeName").textContent = Lx(["Laga Nusantara", "Laga Nusantara"]); $("fadeSub").textContent = "";
    fade.classList.add("on");
    setTimeout(() => {
      loadArea("desa"); pulihkan();
      S.pos = { area: K.area, x: +K.x.toFixed(2), y: +K.y.toFixed(2), hp: Math.ceil(K.hp) };
      lagaKembali = null; store.set(SAVE_KEY, S);
      mode = "select"; buildSelect(); showUI();
      setTimeout(() => { fade.classList.remove("on"); if (sesudah) sesudah(); }, 250);
    }, FADE_MS);
    return;
  }
  goArea(K.area, { x: K.x, y: K.y }, pulihkan);
  setTimeout(() => { lagaKembali = null; if (mode === "play" && sesudah) sesudah(); }, FADE_MS + HOLD_MS + 120);
}
function hapusGelanggang() {
  if (areaId === GELANGGANG.id) return;   // masih di dalam: hapus setelah keluar
  delete AREAS[GELANGGANG.id]; delete MONSTERS.lagaBayangan;
  if (S && S.dikunjungi) delete S.dikunjungi[GELANGGANG.id];
}
// keluar di tengah laga (Menu → layar judul / lobi): dianggap kalah
function batalLagaDunia() {
  const L = laga; if (!L || !L.dunia) return;
  laga = null;
  catatHasilLaga(L, false);
  lagaKembali = null;
  if (S && S.dikunjungi) delete S.dikunjungi[GELANGGANG.id];
  setTimeout(() => toast(Lx(["Duel Bayangan ditinggalkan: dihitung kalah.", "Shadow Duel abandoned: counted as a loss."]), false), 400);
}

// gelanggang bersih: tanpa peti harta / benda lain dari sistem per-area
SAAT_MASUK_AREA.push((id) => { if (id === GELANGGANG.id) NPCS = []; });
// slot & tombol Jamu disembunyikan selama di gelanggang
const tandaiGelanggang = () => document.body.classList.toggle("di-gelanggang", !!(laga && laga.dunia && areaId === GELANGGANG.id));

// ---------- Detak laga (waktu, intro, akhir ronde) ----------
UPDATE_TAMBAHAN.push((dt) => {
  tandaiGelanggang();
  const L = laga; if (!L || !L.dunia || areaId !== GELANGGANG.id || mode !== "play") return;
  const m = monsters.find((x) => x.laga);
  L.t -= dt;
  if (L.fase === "intro") { P.inv = Math.max(P.inv, 0.2); if (L.t <= 0) { L.fase = "tarung"; if (m) m.kebal = false; P.inv = 0; sfx.slam ? sfx.slam() : sfx.heavy(); } }
  else if (L.fase === "tarung") {
    L.waktu -= dt;
    if (L.waktu <= 0 && m) akhirRonde(P.hp / maxHp() > m.hp / m.d.hp);
  } else if (L.fase === "akhir" && L.t <= 0) {
    const perlu = Math.ceil(RANK.ronde / 2);
    if (L.sp >= perlu || L.sl >= perlu) { L.fase = "selesai"; akhiriLaga(L.sp > L.sl); }
    else rondeDunia();
  }
});

// ---------- AI lawan bayangan ----------
const lawanLaga = () => monsters.find((x) => x.laga && !x.dead);
function tambahTenagaLawan(m, n) { if (m && laga && laga.kit.pam) m.tenaga = Math.min(100, m.tenaga + n); }
function pukulPemain(m, mult, ang, deb) {   // serangan lawan ke pemain (lewat hurtPlayer: hindar/tangkis/benteng tetap berlaku)
  let k = mult;
  if (m.kritis) { k *= 2; m.kritis = false; }
  const racun = m.racun > 0 ? { jenis: "racun", peluang: 1, lama: 3 } : null;
  hurtPlayer(m.d.atk * k, ang, deb || racun, { dari: m });
}
function bahayaLawan(m, x, y, r, dur, mult, jenis, deb) {
  bahaya.push({ x, y, r, t: 0, dur, dmg: m.d.atk * mult, jenis: jenis || "batu", deb: deb || null, dari: m });
}
// jurus area SEKETIKA (waktunya sama dengan versi pemain): kena saat itu juga, tanda merah tampil sekejap sebagai penanda area
let tandaLaga = [];
function areaSeketika(m, x, y, r, mult, jenis, deb) {
  tandaLaga.push({ x, y, r, t: 0, dur: 0.45, jenis: jenis || "batu" });
  if (!P.dead && Math.hypot(P.x - x, P.y - y) < r + P.r) pukulPemain(m, mult, Math.atan2(P.y - y, P.x - x), deb);
  const warna = WARNA_BAHAYA[jenis] || "#8d8894";
  for (let i = 0; i < 14; i++) { const a = rand(0, 6.28), rr = rand(0, r); parts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * 0.6, z: 0, vz: rand(150, 330), vx: 0, vy: 0, life: 0.5, max: 0.5, color: warna }); }
  shake = Math.max(shake, 0.3);
}
function peluruLawan(m, ang, speed, mult, r, warna, deb) {
  tembakan.push({ x: m.x, y: m.y - 30, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, life: 1.6, dmg: m.d.atk * mult, r, deb: deb || null, warna: warna || null, dari: m });
}
function teksAtasLawan(m, v, warna) { numbers.push({ x: m.x, y: m.y - 128, v, life: 1.2, color: warna || "#b48cff", size: 22 }); }

// jurus lawan (versi bayangan dari jurus kelasnya)
function jurusLawan(m, j, toP, dp) {
  const ty = j.type, px = P.x, py = P.y;
  m.swing = m.swingDur = 0.24; m.face = toP;
  teksAtasLawan(m, teksJ(j, "name"));
  // jurus biasa (bukan area): tanpa tanda merah — hanya jurus area yang diberi tanda
  if (ty === "dash" || ty === "dobrak") { m.aksi = { jenis: "ancangSerbu", t: 0.25, ang: toP, mult: ty === "dobrak" ? 2.6 : 2.2 }; sfx.charge(); }
  else if (ty === "blink" || ty === "tusuk") {   // menghilang sekejap, lalu muncul di belakang pemain & menusuk
    m.aksi = { jenis: "lompatBelakang", t: 0.3, mult: ty === "tusuk" ? 2.4 : 2.2, deb: ty === "tusuk" ? [{ jenis: "berdarah", peluang: 1, lama: 3 }] : null };
    spark(m.x, m.y - 20, "#3a2a55", 12); sfx.roll();
  } else if (ty === "leap") { bahayaLawan(m, px, py, 110, 0.42, 2.6, "batu"); m.aksi = { jenis: "lompat", t: 0, dur: 0.42, x0: m.x, y0: m.y, x1: px, y1: py }; m.kebalT = 0.45; sfx.charge(); }
  else if (ty === "volley") { for (const a of [-0.28, -0.14, 0, 0.14, 0.28]) peluruLawan(m, toP + a, 560, 0.9, 7, "#e8d6b5"); sfx.volley(); }
  else if (ty === "wave") { peluruLawan(m, toP, 560, 2, 18, "#e9f5f2"); sfx.dash(); }
  else if (ty === "pierce") { m.aksi = { jenis: "kunci", t: 0.3, lalu: () => { peluruLawan(m, Math.atan2(P.y - m.y, P.x - m.x), 820, 2.8, 14, "#ffe08a"); sfx.arrow(); } }; sfx.charge(); }
  else if (ty === "snare") { peluruLawan(m, toP, 620, 1.4, 9, "#c9a26b", [{ jenis: "lambat", peluang: 1, lama: 2.5 }]); sfx.arrow(); }
  else if (ty === "pillar") { bahayaLawan(m, px, py, 70, 0.3, 2.6, "api", [{ jenis: "terbakar", peluang: 0.6, lama: 3 }]); sfx.pillar ? sfx.pillar() : sfx.fire(); }
  else if (ty === "meteor") { bahayaLawan(m, px, py, 120, 1.2, 3.4, "api", [{ jenis: "terbakar", peluang: 1, lama: 3 }]); sfx.charge(); }
  else if (ty === "rain") { m.hujan.push({ x: px, y: py, r: 110, t: 0, dur: 1.6, tick: 0, ticks: 8 }); sfx.volley(); }   // Hujan Panah: area bertanda, panah jatuh berkali-kali
  else if (ty === "kutuk") { areaSeketika(m, m.x, m.y, 120, 1.4, "racun", [{ jenis: "lemah", peluang: 1, lama: 5 }]); sfx.charge(); }
  else if (ty === "freeze") { areaSeketika(m, m.x, m.y, 150, 1.4, "air", [{ jenis: "lambat", peluang: 1, lama: 3 }]); sfx.zap(); }
  else if (ty === "quake" || ty === "kelir" || ty === "tebasBalik" || ty === "spin") {
    const r = ty === "kelir" ? 170 : ty === "spin" ? 100 : ty === "tebasBalik" ? 105 : 140;
    areaSeketika(m, m.x, m.y, r, ty === "spin" ? 2.2 : 2.4, ty === "kelir" ? "racun" : "batu", ty === "spin" ? [{ jenis: "berdarah", peluang: 1, lama: 3 }] : null);
    sfx.quake ? sfx.quake() : sfx.heavy();
  } else if (ty === "aura") { m.auraL = { t: 6, tik: 0, r: 140 }; sfx.charge(); }
  else if (ty === "guard") { m.perisai = 4; spark(m.x, m.y - 30, "#8fd3ff", 16); sfx.heavy(); }
  else if (ty === "orbit") { m.orbitT = 6; sfx.fire(); }
  else if (ty === "sembuh") { const h = m.d.hp * 0.25; m.hp = Math.min(m.d.hp, m.hp + h); numbers.push({ x: m.x, y: m.y - 60, v: "+" + Math.round(h), life: 0.9, color: "#5ad17a", size: 22 }); spark(m.x, m.y - 30, "#7dffa8", 18); sfx.drink(); }
  else if (ty === "penghalang") { m.zona = { x: m.x, y: m.y, r: 130, t: 5, tik: 0 }; sfx.charge(); }
  else if (ty === "asap") { m.asap = 2.5; m.kritis = true; spark(m.x, m.y - 20, "#8d8894", 20); sfx.roll(); }
  else if (ty === "lumuri") { m.racun = 8; spark(m.x, m.y - 30, "#7bd64a", 14); sfx.charge(); }
  else if (ty === "roar") { areaSeketika(m, m.x, m.y, 150, 0.8, "batu", [{ jenis: "lemah", peluang: 1, lama: 4 }]); sfx.growl(); }
  else if (ty === "panggil") { m.sekutu.push({ jenis: j.sekutu || "arjuna", t: 6, tembak: 0.6 }); spark(m.x, m.y - 30, "#f4b942", 16); sfx.summon ? sfx.summon() : sfx.charge(); }
  else { areaSeketika(m, m.x, m.y, 100, 2.2, "batu"); }
}
// pamungkas lawan
function pamungkasLawan(m, U, toP) {
  m.tenaga = 0; m.swing = m.swingDur = 0.3;
  teksAtasLawan(m, ((bahasa === "en" && U.en && U.en.name) || U.name) + "!", "#ff8b8e");
  shake = Math.max(shake, 0.4); sfx.thunder ? sfx.thunder() : sfx.charge();
  const px = P.x, py = P.y, ty = U.type;
  if (ty === "seribu") { m.aksi = { jenis: "lompatBelakang", t: 0.4, mult: 4.2, deb: [{ jenis: "berdarah", peluang: 1, lama: 4 }], sabet: 8 }; m.kebalT = 0.7; spark(m.x, m.y - 20, "#3a2a55", 16); }
  else if (ty === "garuda") { m.aksi = { jenis: "kunci", t: 0.45, lalu: () => { peluruLawan(m, Math.atan2(P.y - m.y, P.x - m.x), 900, 4.5, 24, "#ffd166"); sfx.volley(); } }; }
  else if (ty === "palu") {    // seperti pemain: 3 gelombang gempa melebar dari tempatnya (0 / 0.35 / 0.7 dtk)
    const lp = [{ jenis: "lumpuh", peluang: 1, lama: 0.8 }];
    areaSeketika(m, m.x, m.y, 180, 1.6, "batu", lp); bahayaLawan(m, m.x, m.y, 250, 0.35, 1.6, "batu", lp); bahayaLawan(m, m.x, m.y, 320, 0.7, 1.6, "batu", lp); m.kebalT = 0.8; }
  else if (ty === "hujanMeteor") { for (let i = 0; i < 10; i++) bahayaLawan(m, px + rand(-90, 90), py + rand(-60, 60), 70, 0.55 + i * 0.2, 0.75, "api", [{ jenis: "terbakar", peluang: 0.5, lama: 3 }]); }
  else if (ty === "bharata") { for (const s of ["arjuna", "bima", "gatot"]) m.sekutu.push({ jenis: s, t: 4.5, tembak: 0.3 + Math.random() * 0.4 }); sfx.summon ? sfx.summon() : sfx.charge(); }
  else if (ty === "ruwatan") { const h = m.d.hp * 0.4; m.hp = Math.min(m.d.hp, m.hp + h); m.kebalT = 2; areaSeketika(m, m.x, m.y, 300, 2.6, "air"); numbers.push({ x: m.x, y: m.y - 60, v: "+" + Math.round(h), life: 1, color: "#5ad17a", size: 24 }); sfx.level(); }
  else areaSeketika(m, m.x, m.y, 200, 4, "api");
}
function rollLawan(m, ang) { m.aksi = { jenis: "roll", t: 0.24, ang }; m.kebalT = 0.3; m.cdHindar = 1.2 / Math.max(0.6, m.d.ai2.gerak); sfx.roll(); }
function lawanTerancam(m, dp) {
  const C = CLASSES[S.cls];
  if (P.swing > 0.08 && dp < (C.attack.range || 60) + 60) return true;
  if (P.dash > 0 && dp < 200) return true;
  if (projs.some((b) => Math.hypot(b.x - m.x, b.y - m.y) < 100)) return true;
  if (typeof peluruJurus !== "undefined" && peluruJurus.some((b) => Math.hypot(b.x - m.x, b.y - m.y) < 130)) return true;
  if (typeof jurusFx !== "undefined" && jurusFx.some((e) => (e.kind === "meteor" || e.kind === "hujan") && Math.hypot(e.x - m.x, e.y - m.y) < e.r + 20)) return true;
  if (effects.some((e) => e.kind === "pillar" && !e.done && Math.hypot(e.x - m.x, e.y - m.y) < (e.r || 70) + 20)) return true;
  return false;
}
AI_BOS.laga = function (m, dt, dp, toP) {
  const L = laga, A = m.d.ai2;
  m.swing = Math.max(0, m.swing - dt); m.gerak = false;
  if (!L || L.fase !== "tarung" || P.dead) return;
  for (const k of ["cdSerang", "cdHindar", "pikir", "kebalT", "perisai", "asap", "racun", "orbitT"]) m[k] -= dt;
  m.cdJ[0] -= dt; m.cdJ[1] -= dt;
  m.kebal = m.kebalT > 0;
  tambahTenagaLawan(m, dt * 2.2);
  // efek berjangka milik lawan
  if (m.orbitT > 0) { m.orbitTik = (m.orbitTik || 0) - dt; if (dp < 90 && m.orbitTik <= 0) { m.orbitTik = 0.45; pukulPemain(m, 0.6, toP, [{ jenis: "terbakar", peluang: 0.5, lama: 2 }]); } }
  if (m.zona) { const z = m.zona; z.t -= dt; z.tik -= dt; if (Math.hypot(P.x - z.x, P.y - z.y) < z.r && z.tik <= 0) { z.tik = 0.5; pukulPemain(m, 0.35, Math.atan2(P.y - z.y, P.x - z.x), [{ jenis: "lambat", peluang: 1, lama: 1 }]); } if (z.t <= 0) m.zona = null; }
  for (const s of m.sekutu) {   // wayang lawan: memanah / menghantam dari dekat tuannya
    s.t -= dt; s.tembak -= dt;
    if (s.tembak <= 0) { s.tembak = s.jenis === "arjuna" ? 0.8 : 1.1; const sx = m.x + (s.jenis === "gatot" ? 30 : -30), sy = m.y - (s.jenis === "gatot" ? 40 : 10); tembakan.push({ x: sx, y: sy - 20, vx: Math.cos(Math.atan2(P.y - sy, P.x - sx)) * 520, vy: Math.sin(Math.atan2(P.y - sy, P.x - sx)) * 520, life: 1.4, dmg: m.d.atk * (s.jenis === "bima" ? 0.9 : 0.6), r: s.jenis === "bima" ? 12 : 7, warna: "#f4b942", dari: m }); }
  }
  m.sekutu = m.sekutu.filter((s) => s.t > 0);
  if (m.auraL) { const a = m.auraL; a.t -= dt; a.tik -= dt; if (dp < a.r + P.r && a.tik <= 0) { a.tik = 0.5; pukulPemain(m, 0.35, toP); } if (a.t <= 0) m.auraL = null; }   // Tebar Kembang: aura melukai tiap 0,5 dtk
  for (const k of tandaLaga) k.t += dt; tandaLaga = tandaLaga.filter((k) => k.t < k.dur);
  for (const h of m.hujan) {   // Hujan Panah lawan: setelah tanda muncul, panah jatuh `ticks` kali di area
    h.t += dt;
    while (h.tick < h.ticks && h.t >= (h.tick * h.dur) / h.ticks) {   // panah pertama jatuh seketika, seperti punya pemain
      h.tick++;
      if (Math.hypot(P.x - h.x, P.y - h.y) < h.r + P.r) pukulPemain(m, 0.45, -Math.PI / 2);
      for (let i = 0; i < 5; i++) { const a = rand(0, 6.28), rr = rand(0, h.r); parts.push({ x: h.x + Math.cos(a) * rr, y: h.y + Math.sin(a) * rr * 0.6, z: 120, vz: -600, vx: 0, vy: 0, life: 0.22, max: 0.22, color: "#e8d6b5", s: 3 }); }
      sfx.arrow();
    }
  }
  m.hujan = m.hujan.filter((h) => h.t < h.dur);
  // aksi yang sedang berjalan
  if (m.aksi) {
    const X = m.aksi; X.t -= dt;
    if (X.jenis === "roll") { moveEnt(m, Math.cos(X.ang) * 520 * dt, Math.sin(X.ang) * 520 * dt); m.gerak = true; m.run += dt * 12; }
    else if (X.jenis === "ancangSerbu" && X.t <= 0) { m.aksi = { jenis: "serbu", t: 0.26, ang: X.ang, mult: X.mult, kena: false }; m.kebalT = 0.26; sfx.dash(); return; }
    else if (X.jenis === "serbu") { moveEnt(m, Math.cos(X.ang) * 700 * dt, Math.sin(X.ang) * 700 * dt); m.gerak = true; if (!X.kena && dp < m.d.r + P.r + 18) { X.kena = true; pukulPemain(m, X.mult, X.ang); } }
    else if (X.jenis === "lompatBelakang" && X.t <= 0) {   // muncul di belakang posisi pemain SAAT INI & langsung menyerang
      const tx = P.x, ty2 = P.y, a = Math.atan2(ty2 - m.y, tx - m.x);
      m.x = clamp(tx + Math.cos(a) * 34, T * 1.5, (MW - 1.5) * T); m.y = clamp(ty2 + Math.sin(a) * 34, T * 1.5, (MH - 1.5) * T);
      m.face = Math.atan2(P.y - m.y, P.x - m.x); m.swing = m.swingDur = 0.2; spark(m.x, m.y - 20, "#3a2a55", 10);
      effects.push({ kind: "slash", x: tx, y: ty2 - 20, ang: a, r: 70, arc: 1.4, t: 0, dur: 0.14, big: true }); sfx.swing();
      if (X.sabet) for (let i = 1; i < X.sabet; i++) effects.push({ kind: "slash", x: tx + rand(-20, 20), y: ty2 - 20 + rand(-14, 14), ang: rand(0, 6.28), r: 60, arc: 1.2, t: -i * 0.06, dur: 0.14 });
      pukulPemain(m, X.mult || 2.2, m.face, X.deb);
      m.aksi = null;
    } else if (X.jenis === "lompat") {
      X.t += dt * 2;   // dimajukan 2× karena t juga dikurangi di atas
      const k = Math.min(1, X.t / X.dur); m.x = lerp(X.x0, X.x1, k); m.y = lerp(X.y0, X.y1, k); m.lompat = Math.sin(k * Math.PI) * 70;
      if (k >= 1) { m.lompat = 0; m.aksi = null; sfx.slam ? sfx.slam() : sfx.heavy(); }
      return;
    } else if (X.jenis === "kunci" && X.t <= 0) { m.aksi = null; X.lalu(); }
    else if (X.jenis === "windup") {
      if (m.state === "windup") m.st = Math.max(0, X.t);
      if (X.t <= 0) {
        m.aksi = null; m.state = "gerak"; m.cdSerang = m.d.cd; m.swing = m.swingDur = 0.18;
        if (m.d.dekat) {
          effects.push({ kind: "slash", x: m.x, y: m.y - 18, ang: X.ang, r: m.d.range, arc: 1.1, t: 0, dur: 0.14 });
          if (dp <= m.d.range + m.d.r + P.r + 8 && angDiff(toP, X.ang) < 1.2) pukulPemain(m, 1, X.ang);
          sfx.swing();
        } else { peluruLawan(m, toP, 540, 0.9, 8, CLASSES[m.cls].attack.proj === "fire" ? null : "#e8d6b5"); sfx.arrow(); }
      }
    }
    if (m.aksi && m.aksi.t <= 0 && ["roll", "serbu"].includes(m.aksi.jenis)) m.aksi = null;
    if (m.aksi) return;
  }
  // menghindar
  if (m.cdHindar <= 0 && lawanTerancam(m, dp) && Math.random() < A.hindar * dt * 12) { rollLawan(m, toP + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2); return; }
  // memutuskan jurus / serangan
  if (m.pikir <= 0) {
    const K = L.kit;
    if (K.pam && m.tenaga >= 100 && dp < 360) { pamungkasLawan(m, K.pam, toP); m.pikir = A.reaksi; return; }
    for (let i = 0; i < K.jurus.length; i++) {
      const j = K.jurus[i];
      if (m.cdJ[i] > 0 || dp > jarakJurusLawan(j) || Math.random() > 0.5) continue;
      if (j.type === "sembuh" && m.hp > m.d.hp * 0.7) continue;
      m.cdJ[i] = Math.max(4, Math.min(j.cd || 8, 12)); jurusLawan(m, j, toP, dp); m.pikir = A.reaksi; return;
    }
    const jangkau = m.d.dekat ? m.d.range + m.d.r + P.r : m.d.range;
    if (dp <= jangkau && m.cdSerang <= 0) {   // jarak dekat: tanda kipas merah bawaan drawMonster (state "windup")
      m.aksi = { jenis: "windup", t: m.d.wind, ang: toP }; m.ang = toP; m.face = toP; m.pikir = A.reaksi;   // serangan biasa: tanpa tanda
      return;
    }
  }
  // bergerak: dekati / jaga jarak, sambil bergeser ke samping; saat pemain menghilang (asap) lawan berkeliaran
  const ingin = m.d.dekat ? m.d.r + P.r + 18 : 230, laju = m.d.speed * (m.lambat > 0 ? 0.6 : 1);
  const arah = dp > ingin + 20 ? 1 : dp < ingin - 50 ? -1 : 0, samping = Math.sin(performance.now() / 600 + m.cls.length) * 0.6;
  const mx = Math.cos(toP) * arah - Math.sin(toP) * samping * (arah ? 0.4 : 1), my = Math.sin(toP) * arah + Math.cos(toP) * samping * (arah ? 0.4 : 1);
  if (Math.abs(mx) + Math.abs(my) > 0.1) { moveEnt(m, mx * laju * dt, my * laju * dt); m.gerak = true; m.run += dt * 2; }
  m.face = toP;
};
// lawan bukan "bos tangguh" (tanpa tipuan/amukan/fase bos)
{ const asli = bosTangguh; bosTangguh = function (m, dt, dp, toP) { return m.laga ? false : asli(m, dt, dp, toP); }; }
{ const asli = hudFaseBos; hudFaseBos = function (boss) { if (!boss.laga) return asli(boss); ui.bossFill.style.background = ""; return boss.d.name; }; }

// ---------- Gambar lawan (rupa hero bayangan) ----------
// tanda area di tanah: Hujan Panah (seperti punya pemain, tapi merah) & zona Jimat Penghalang
GAMBAR_TANAH.push(function () {
  const m = laga && laga.dunia && lawanLaga(); if (!m) return;
  ctx.save();
  for (const h of m.hujan) {
    ctx.fillStyle = "rgba(229,72,77,0.2)"; ctx.strokeStyle = "rgba(255,139,142,0.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.6, 0, 0, 6.28); ctx.fill(); ctx.stroke();
  }
  for (const k of tandaLaga) {   // jurus area seketika: tanda merah memudar
    const a = 1 - k.t / k.dur;
    ctx.fillStyle = `rgba(229,72,77,${0.28 * a})`; ctx.strokeStyle = `rgba(255,139,142,${0.9 * a})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(k.x, k.y, k.r, k.r * 0.6, 0, 0, 6.28); ctx.fill(); ctx.stroke();
  }
  if (m.auraL) { ctx.strokeStyle = "rgba(255,139,142,0.7)"; ctx.fillStyle = "rgba(229,72,77,0.12)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x, m.y, m.auraL.r, m.auraL.r * 0.6, 0, 0, 6.28); ctx.fill(); ctx.stroke(); }
  if (m.zona) { const z = m.zona; ctx.strokeStyle = "rgba(255,139,142,0.8)"; ctx.fillStyle = "rgba(229,72,77,0.1)"; ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * 0.6, 0, 0, 6.28); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
});
GAMBAR_MONSTER.lagaBayangan = function (m, time, w) {
  const flip = (m.state === "idle" ? m.wx : Math.cos(Math.atan2(P.y - m.y, P.x - m.x))) < 0 ? -1 : 1;
  ctx.scale(flip, 1);   // batalkan pembalikan drawMonster: drawPerson membalik sendiri sesuai arah hadap
  const X = m.aksi;
  ctx.globalAlpha = m.asap > 0 ? 0.18 : 1;
  drawPerson(ctx, { x: 0, y: 0, face: m.face, run: m.run, moving: m.gerak, swing: m.swing, swingDur: m.swingDur, inv: m.aksi && m.aksi.jenis === "roll" ? 0.1 : 0, flash: w ? 0.1 : 0, lompat: m.lompat || 0 }, m.look, time);
  ctx.globalAlpha = 1;
  if (m.perisai > 0) { ctx.strokeStyle = `rgba(143,211,255,${0.55 + 0.25 * Math.sin(time * 10)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -28, 30, 38, 0, 0, 6.28); ctx.stroke(); }
  if (m.racun > 0) { ctx.fillStyle = "rgba(123,214,74,0.7)"; ctx.beginPath(); ctx.arc(14, -30 + Math.sin(time * 8) * 3, 3, 0, 6.28); ctx.fill(); }
  if (m.orbitT > 0) for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.09; ctx.fillStyle = "#ff7b39"; ctx.beginPath(); ctx.arc(Math.cos(a) * 60, -16 + Math.sin(a) * 36, 7, 0, 6.28); ctx.fill(); }
  m.sekutu.forEach((s, i) => {   // wayang emas melayang di dekat tuannya
    const sx = (s.jenis === "gatot" ? 30 : -30) - i * 6, sy = (s.jenis === "gatot" ? -40 : -10) + Math.sin(time * 5 + i) * 3;
    ctx.globalAlpha = Math.min(1, s.t * 2) * 0.9;
    drawPerson(ctx, { x: sx, y: sy, face: Math.atan2(P.y - m.y, P.x - m.x), run: time * 6, moving: false, swing: 0, swingDur: 0.2, inv: 0, flash: 0 }, { color: "#d9a441", accent: "#7a1f12", weapon: { arjuna: "bow", bima: "hammer", gatot: "golok" }[s.jenis] || "bow", hair: "#3a2410" }, time);
    ctx.globalAlpha = 1;
  });
};

// ---------- Kait ke sistem petualangan ----------
// lawan menang ronde = pemain tumbang: tidak pingsan, tidak kehilangan koin; jimat bangkit tidak terpakai
{
  const asli = hurtPlayer;
  hurtPlayer = function (amount, ang, deb, opts = {}) {
    const L = laga;
    if (!L || !L.dunia || areaId !== GELANGGANG.id) return asli(amount, ang, deb, opts);
    if (L.fase !== "tarung") return;
    const koin = S.gold, hp0 = P.hp, toastAsli = toast, antre = [];
    toast = (...a) => antre.push(a);
    try { asli(amount, ang, deb, opts); } finally { toast = toastAsli; }
    const m = lawanLaga();
    if (P.hp < hp0) { tambahTenagaLawan(m, ((hp0 - P.hp) / maxHp()) * 120); }
    if (P.dead || P.hp <= 0) { P.dead = false; P.deadT = 0; P.hp = 1; S.gold = koin; akhirRonde(false); return; }
    for (const a of antre) toast(...a);
  };
  const statAsli = bonusStat;
  bonusStat = function (k) { return k === "bangkit" && laga && laga.dunia ? 0 : statAsli(k); };
}
// damage ke lawan: perisai Benteng bayangan, asap; lawan tumbang = pemain menang ronde
{
  const asli = damageMonster;
  damageMonster = function (m, amount, ang, kb, opts = {}) {
    if (!m || !m.laga) return asli(m, amount, ang, kb, opts);
    if (!laga || laga.fase !== "tarung") return;
    if (m.perisai > 0) amount *= 0.3;
    const hp0 = m.hp;
    asli(m, amount, ang, kb, opts);
    if (m.hp < hp0) { m.asap = 0; tambahTenagaLawan(m, ((hp0 - m.hp) / m.d.hp) * 80); }
  };
  const bunuhAsli = killMonster;
  killMonster = function (m) {
    if (!m.laga) return bunuhAsli(m);
    m.hp = 0; akhirRonde(true);
  };
}
// selama laga: jamu & tas tidak bisa dipakai, input dikunci saat aba-aba / jeda ronde
{
  const asli = readInput;
  readInput = function () {
    const inp = asli();
    if (laga && laga.dunia && mode === "play" && areaId === GELANGGANG.id) {
      if (inp.potion) toast(Lx(["Jamu tidak bisa dipakai di Duel Bayangan.", "Jamu can't be used in a Shadow Duel."]), false);
      inp.potion = false;
      if (laga.fase !== "tarung") { inp.mx = inp.my = 0; inp.attack = false; for (const k of ["skill", "skill2", "ult", "roll", "talk"]) inp[k] = false; }
    }
    return inp;
  };
  if (typeof bukaTas === "function") {
    const tasAsli = bukaTas;
    bukaTas = function (...a) { if (laga && laga.dunia) { toast(Lx(["Tas tidak bisa dibuka saat Duel Bayangan.", "The bag can't be opened during a Shadow Duel."]), false); return; } return tasAsli(...a); };
  }
}
// posisi simpanan selama di gelanggang = tempat semula (kalau game ditutup, mulai lagi di sana)
{
  const asli = save;
  save = function () {
    asli();
    if (!S || !lagaKembali) return;
    S.pos = { area: lagaKembali.area, x: +lagaKembali.x.toFixed(2), y: +lagaKembali.y.toFixed(2), hp: Math.ceil(lagaKembali.hp) };
    if (S.dikunjungi) delete S.dikunjungi[GELANGGANG.id];
    store.set(SAVE_KEY, S);
  };
}
// kembali ke layar judul / lobi di tengah laga = kalah
{
  const asli = showUI;
  showUI = function () {
    asli();
    if (mode === "select" && laga && laga.dunia) { batalLagaDunia(); delete AREAS[GELANGGANG.id]; delete MONSTERS.lagaBayangan; }
  };
}

// ---------- HUD laga (layar) ----------
// nyawa lawan: tag di atas kepala seperti milik pemain (nama, level, bar nyawa, Tenaga Dalam), barnya merah
function tagLawan() {
  const m = lawanLaga(), K = kameraTerakhir;
  if (!m || !K || sembunyikanBarKepala()) return;
  const px = W / 2 + (m.x - K.cx) * K.scale, py = H / 2 + (m.y - (m.lompat || 0) - TINGGI_TAG - K.cy) * K.scale;
  const mh = Math.round(m.d.hp), hp = Math.max(0, Math.ceil(m.hp)), w = 104, x = Math.round(px - w / 2), y = Math.round(py);
  ctx.lineJoin = "round"; ctx.font = "600 17px Teko, sans-serif";
  const nm = namaRival(laga.lawan), lv = "Lv " + m.d.lv, gap = 6;
  const wn = ctx.measureText(nm).width, wl = ctx.measureText(lv).width, sx = px - (wn + gap + wl) / 2;
  ctx.textAlign = "left"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10,6,20,0.85)";
  ctx.strokeText(nm, sx, y - 22); ctx.fillStyle = "#ff8b8e"; ctx.fillText(nm, sx, y - 22);
  ctx.strokeText(lv, sx + wn + gap, y - 22); ctx.fillStyle = "#f4b942"; ctx.fillText(lv, sx + wn + gap, y - 22);
  ctx.fillStyle = "rgba(10,6,20,0.8)"; ctx.fillRect(x - 2, y - 18, w + 4, 18);
  ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(x, y - 16, w, 11);
  ctx.fillStyle = "#e5484d"; ctx.fillRect(x, y - 16, w * clamp(hp / mh, 0, 1), 11);
  ctx.font = "800 10px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff";
  ctx.fillText(`${hp} / ${mh}`, px, y - 7);
  if (laga.kit.pam) {   // Tenaga Dalam lawan (penuh = pamungkas siap)
    const isi = clamp(m.tenaga / 100, 0, 1);
    ctx.fillStyle = "rgba(10,6,20,0.8)"; ctx.fillRect(x - 2, y + 1, w + 4, 6);
    ctx.fillStyle = isi >= 1 ? `hsl(${42 + Math.sin(performance.now() / 120) * 8},95%,60%)` : "#c9a24a"; ctx.fillRect(x, y + 2.5, w * isi, 3);
  }
}
// bar bos di atas layar tidak dipakai untuk lawan laga
{ const asli = refreshHud; refreshHud = function (force) { asli(force); if (laga && laga.dunia && lawanLaga()) ui.boss.hidden = true; }; }
{
  const asli = render;
  render = function (now) {
    asli(now);
    const L = laga;
    if (!L || !L.dunia || areaId !== GELANGGANG.id || !(mode === "play" || mode === "pause")) return;
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    tagLawan();
    const atas = H < 520 ? 70 : 84;   // waktu & skor di tengah atas (bar bos tidak dipakai di laga)
    ctx.textAlign = "center"; ctx.font = "700 30px Teko, sans-serif"; ctx.fillStyle = L.waktu < 5 ? "#ff8b8e" : "#f4b942";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(10,6,20,0.8)";
    const detik = String(Math.max(0, Math.ceil(L.waktu)));
    ctx.strokeText(detik, W / 2, atas); ctx.fillText(detik, W / 2, atas);
    ctx.font = "800 12px Nunito, sans-serif"; ctx.fillStyle = "#f7efe3";
    const baris = Lx([`Ronde ${L.ronde} · ${L.sp} – ${L.sl}`, `Round ${L.ronde} · ${L.sp} – ${L.sl}`]);
    ctx.lineWidth = 3; ctx.strokeText(baris, W / 2, atas + 16); ctx.fillText(baris, W / 2, atas + 16);
    if (L.fase === "intro" || L.fase === "akhir") {
      ctx.fillStyle = "rgba(5,3,12,0.45)"; ctx.fillRect(0, H / 2 - 60, W, 110);
      ctx.font = "700 60px Teko, sans-serif";
      if (L.fase === "intro") {
        ctx.fillStyle = "#f4b942"; ctx.fillText(Lx([`RONDE ${L.ronde}`, `ROUND ${L.ronde}`]), W / 2, H / 2 + 4);
        ctx.font = "800 15px Nunito, sans-serif"; ctx.fillStyle = "#f7efe3";
        ctx.fillText(`${Lx(["Kamu", "You"])} · ${CLASSES[S.cls].name}  vs  👤 ${namaRival(L.lawan)} · ${CLASSES[L.lawan.cls].name} (${L.lawan.nilai})`, W / 2, H / 2 + 32);
      } else {
        ctx.fillStyle = L.menangRonde ? "#5ad17a" : "#ff8b8e"; ctx.fillText(t(L.menangRonde ? "duel.menang" : "duel.kalah"), W / 2, H / 2 + 4);
        ctx.font = "800 15px Nunito, sans-serif"; ctx.fillStyle = "#f7efe3"; ctx.fillText(Lx([`Skor ${L.sp} – ${L.sl}`, `Score ${L.sp} – ${L.sl}`]), W / 2, H / 2 + 32);
      }
    }
    ctx.restore();
  };
}
