// =====================================================================
// CATUR LAGA — DUEL 20 DETIK
// Dipicu setiap kali bidak memakan (99d-catur-papan.js). Pemain selalu mengendalikan
// bidak PUTIH miliknya (sebagai penyerang atau yang bertahan), komputer mengendalikan lawan.
// Kontrol sama seperti petualangan: gerak, Serang (tahan), Jurus, Hindar.
// - Kekuatan mengikuti nilai bidak (Menteri jauh lebih kuat dari Pion) & kelas hero.
// - Jurus khas per kelas = jurus pertama hero di petualangan, versi 1 lawan 1 (KIT_DUEL di bawah).
//   Duel Bayangan (opsi.kitLengkap) juga memakai Jurus 2 (F) & Pamungkas (R, bar Tenaga Dalam).
// - Waktu habis: persen nyawa lebih banyak yang menang; seri = yang bertahan menang.
// - Tingkat kesulitan mengatur kelincahan, refleks, & kekuatan lawan.
// Duel digambar di kanvas utama (mode "duel"); tombol jurus petualangan ikut tampil (sentuh di HP, kotak jeda di PC).
// =====================================================================
"use strict";

const NILAI_DUEL = { p: 1, n: 1.6, b: 1.6, r: 2.0, q: 2.8, k: 2.4 };
const AI_DUEL = {
  santai: { reaksi: 0.5, hindar: 0.12, gerak: 0.8, dmg: 0.7, hp: 0.85, dmgPemain: 1.25 },
  sedang: { reaksi: 0.28, hindar: 0.32, gerak: 0.95, dmg: 0.95, hp: 1, dmgPemain: 1.05 },
  jago:   { reaksi: 0.12, hindar: 0.55, gerak: 1.08, dmg: 1.15, hp: 1.12, dmgPemain: 0.9 },
};
const ARENA = { w: 640, h: 280, waktu: 20 };
let duel = null;

function buatPetarung(sisi, cls, tp, putih, pemain, tingkat) {
  const C = CLASSES[cls], v = NILAI_DUEL[tp], A = AI_DUEL[tingkat] || AI_DUEL.sedang;
  const hp = Math.round(110 * Math.pow(v, 0.85) * Math.sqrt(C.hp / 110) * (pemain ? 1 : A.hp));
  return {
    sisi, cls, tp, putih, pemain, C, look: lookHeroCatur(cls, putih),
    x: sisi === "kiri" ? 150 : ARENA.w - 150, y: ARENA.h / 2, face: sisi === "kiri" ? 0 : Math.PI,
    hp, maxHp: hp, atk: 9 * Math.sqrt(v) * (C.atk / 10) * (pemain ? A.dmgPemain : A.dmg), cepat: 175 * (C.speed / 190) * (pemain ? 1 : A.gerak),
    jarakDekat: C.attack.type === "melee", jangkau: C.attack.type === "melee" ? (C.attack.range || 60) + 18 : 380,
    cdSerang: 0, cdJurus: 1.5, cdJurus2: 2.5, cdHindar: 0, roll: 0, rdx: 0, rdy: 0, dash: 0, dashKena: false, dashMult: 2.2, inv: 0, flash: 0,
    swing: 0, swingDur: 0.2, run: 0, moving: false, pikir: 0,
    // status jurus duel
    tenaga: 0, kebal: 0, kunci: 0, lumpuh: 0, jerat: 0, lambat: 0, perisai: 0, kuda: 0, asap: 0, kritisBerikut: false, orbit: null, lompat: 0, tanpaTenaga: 0,
  };
}

// opsi = { penyerang: {cls, t, putih}, bertahan: {...}, tingkat, takhta, tutor, kitLengkap }; selesai(penyerangMenang)
// kitLengkap (Duel Bayangan): Jurus 2 (F) & Pamungkas (R, bar Tenaga Dalam) ikut aktif.
function mulaiDuelCatur(opsi, selesai) {
  const pemainMenyerang = opsi.penyerang.putih;
  const pB = pemainMenyerang ? opsi.penyerang : opsi.bertahan, kB = pemainMenyerang ? opsi.bertahan : opsi.penyerang;
  duel = {
    opsi, selesai, pemainMenyerang, tingkat: opsi.tingkat, kit: !!opsi.kitLengkap,
    p: buatPetarung("kiri", pB.cls, pB.t, true, true, opsi.tingkat),
    k: buatPetarung("kanan", kB.cls, kB.t, false, false, opsi.tingkat),
    peluru: [], efek: [], sekutu: [], zona: [], tunda: [],
    waktu: opsi.waktu || ARENA.waktu, fase: "intro", faseT: opsi.tutor ? 3.2 : 1.4, hasil: null,
  };
  $("caturBox").hidden = true; $("ctHud").hidden = true; zoomTuju = 1;   // papan di tanah disembunyikan selama duel
  mode = "duel"; showUI(); $("hud").hidden = true;
  hudDuel(true);
  sfx.charge ? sfx.charge() : sfx.click();
}
// Tombol selama duel: HP = tombol sentuh, PC = kotak jeda jurus di bawah (sama seperti petualangan)
{
  const tampilAsli = showUI;
  showUI = function () {
    tampilAsli();
    const aktif = mode === "duel", kit = aktif && !!(duel && duel.kit);
    ui.touch.classList.toggle("mode-duel", aktif);   // CSS: sembunyikan Jamu (& Jurus 2/Pamungkas di duel catur)
    ui.touch.classList.toggle("kit-lengkap", kit);
    ui.skills.classList.toggle("mode-duel", aktif);
    ui.skills.classList.toggle("kit-lengkap", kit);
    if (aktif) { ui.touch.hidden = !isTouch; ui.skills.hidden = isTouch; }
    else { $("sSkill").hidden = false; $("sSkill2").hidden = false; }   // kembali ke petualangan: slot jurus tampil lagi
    delete last.bn0; delete last.bn1; delete last.hj0; delete last.hj1; delete last.rc;   // label & jeda ditulis ulang oleh HUD
    delete last.sn0; delete last.sn1; delete last.ss0; delete last.ss1; delete last.un; delete last.us; delete last.ult; delete last.src; delete last.srs;
  };
}

{ // selama duel, HUD jurus biasa jangan menimpa label & jeda tombol duel
  const hudJurusAsli = hudJurus;
  hudJurus = function () { if (mode !== "duel") hudJurusAsli(); };
}

// ---------- Kit jurus per hero (versi duel 1 lawan 1 dari jurus petualangan) ----------
// Jurus 1 = jurus pertama kelas, Jurus 2 = jurus kedua, Pamungkas = PAMUNGKAS kelas.
const KIT_DUEL = {
  pendekar:  { cd: [5, 6],   ai: [210, 70, 230] },
  pemanah:   { cd: [4.5, 6], ai: [360, 360, 430] },
  pendobrak: { cd: [8, 7],   ai: [110, 130, 260] },
  penyihir:  { cd: [6, 9],   ai: [330, 250, 330] },
  dalang:    { cd: [6, 7],   ai: [420, 420, 420] },
  tabib:     { cd: [8, 9],   ai: [110, 270, 170] },
  jawara:    { cd: [6.5, 10], ai: [290, 260, 230] },
};
const kitDuel = (cls) => KIT_DUEL[cls] || KIT_DUEL.pendekar;
function namaKitDuel(cls, slot) {
  if (slot === 2) { const u = PAMUNGKAS[cls]; return u ? (bahasa === "en" && u.en && u.en.name) || u.name : pilihBahasa(["Pamungkas", "Ultimate"]); }
  const j = JURUS[cls] && JURUS[cls][slot];
  return j ? namaJurus(j) : pilihBahasa(["Jurus", "Skill"]);
}

// ---------- Aksi ----------
const sudutKe = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const jarakF = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lawanDari = (f) => (f === duel.p ? duel.k : duel.p);
const tundaDuel = (t, fn) => duel.tunda.push({ t, fn });
const teksDuel = (x, y, v, warna) => duel.efek.push({ jenis: "angka", x, y, v, t: 0, warna });
const efekDuel = (jenis, x, y, ex = {}) => duel.efek.push(Object.assign({ jenis, x, y, t: 0 }, ex));
// o: { multi (abaikan jeda kebal kena), tak (sumber tak langsung: wayang/zona/orbit), krit (label) }
function pukul(dari, ke, mult, kb = 120, o = {}) {
  const D = duel;
  if (!D || D.fase !== "tarung" || ke.kebal > 0 || (ke.inv > 0 && !o.multi)) return false;
  if (ke.kuda > 0 && !o.tak) {   // Tebas Balik: tangkis lalu balas
    ke.kuda = 0; ke.kunci = 0; ke.kebal = 0.3;
    teksDuel(ke.x, ke.y - 70, pilihBahasa(["TANGKIS!", "PARRY!"]), "#8fd3ff");
    ke.face = sudutKe(ke, dari); ke.swing = ke.swingDur = 0.22;
    efekDuel("tebas", ke.x, ke.y - 18, { a: ke.face, r: 100 });
    pukul(ke, dari, 2.2, 260, { multi: true, krit: true });
    sfx.crit ? sfx.crit() : sfx.hit();
    return false;
  }
  let dmg = dari.atk * mult * rand(0.9, 1.1), krit = !!o.krit;
  if (!o.tak && dari.kritisBerikut) { dari.kritisBerikut = false; dmg *= 2; krit = true; }   // Asap Hilang
  if (ke.perisai > 0) { dmg *= 0.3; if (!o.tak && jarakF(dari, ke) < 100) { const a = sudutKe(ke, dari); geser(dari, Math.cos(a) * 40, Math.sin(a) * 40); } }
  if (D.zona.some((z) => z.f === ke && Math.hypot(ke.x - z.x, ke.y - z.y) < z.r)) dmg *= 0.7;   // Jimat Penghalang
  ke.hp = Math.max(0, ke.hp - dmg); ke.flash = 0.12; ke.inv = 0.18;
  ke.asap = 0;   // terkena = terlihat lagi
  if (D.kit) {   // Tenaga Dalam: terisi dari memukul & dipukul (tidak dari pukulan pamungkas itu sendiri)
    if (dari.tanpaTenaga <= 0) dari.tenaga = Math.min(100, dari.tenaga + (dmg / ke.maxHp) * 120);
    ke.tenaga = Math.min(100, ke.tenaga + (dmg / ke.maxHp) * 80);
  }
  const a = sudutKe(dari, ke); geser(ke, Math.cos(a) * kb * 0.12, Math.sin(a) * kb * 0.12);
  teksDuel(ke.x, ke.y - 60, (krit ? "✦" : "") + Math.round(dmg), krit ? "#ffd166" : ke.pemain ? "#ff8b8e" : "#ffe08a");
  krit && sfx.crit ? sfx.crit() : sfx.hit ? sfx.hit() : sfx.swing();
  return true;
}
const bisaBertindak = (f) => !(f.roll > 0 || f.dash > 0 || f.kunci > 0 || f.lumpuh > 0);
function keluarAsap(f) { if (f.asap > 0) { f.asap = 0; efekDuel("asap", f.x, f.y); } }
function serang(f, lawan) {
  if (f.cdSerang > 0 || !bisaBertindak(f)) return;
  keluarAsap(f);
  f.face = sudutKe(f, lawan); f.swing = f.swingDur = 0.18;
  f.cdSerang = Math.max(0.32, (f.C.attack.cd || 0.4) * 1.35);
  if (f.jarakDekat) {
    efekDuel("tebas", f.x, f.y - 18, { a: f.face, r: f.jangkau });
    if (jarakF(f, lawan) <= f.jangkau + 16) pukul(f, lawan, 1);
    sfx.swing();
  } else {
    const jenis = f.C.attack.proj || "fire";
    duel.peluru.push({ x: f.x, y: f.y, vx: Math.cos(f.face) * 520, vy: Math.sin(f.face) * 520, life: 0.8, dmg: 1, dari: f, jenis, r: 12 });
    jenis === "fire" ? sfx.fire() : sfx.arrow();
  }
}
function mulaiDash(f, mult) { f.dash = 0.26; f.dashKena = false; f.dashMult = mult; f.rdx = Math.cos(f.face); f.rdy = Math.sin(f.face); f.inv = 0.3; f.kebal = 0.26; sfx.dash(); }
function panggilWayangDuel(f, jenis, lama) {
  const D = duel; D.sekutu = D.sekutu.filter((s) => !(s.f === f && s.jenis === jenis));
  const senjata = { arjuna: "bow", bima: "hammer", gatot: "golok" }[jenis];
  const ke = f.sisi === "kiri" ? -1 : 1;
  D.sekutu.push({ f, jenis, lama, x: clamp(f.x + ke * 34, 24, ARENA.w - 24), y: clamp(f.y - 8, 30, ARENA.h - 10), cd: 0.5, face: f.face, run: 0, swing: 0, moving: false,
    look: { color: "#d9a441", accent: "#7a1f12", weapon: senjata, hair: "#3a2410" } });
  efekDuel("ledak", f.x + ke * 34, f.y, { r: 30, warna: "244,185,66" });
  sfx.summon ? sfx.summon() : sfx.charge();
}
function seranganBertubi(f, l, n, mult) {   // Seribu Tebasan / Bayang Seribu
  const lama = n * 0.09 + 0.25;
  f.kunci = lama; f.kebal = lama; l.lumpuh = Math.max(l.lumpuh, lama - 0.1);
  efekDuel("asap", f.x, f.y);
  for (let i = 0; i < n; i++) tundaDuel(0.08 + i * 0.09, () => {
    const a = rand(0, 6.28); f.x = clamp(l.x + Math.cos(a) * 42, 24, ARENA.w - 24); f.y = clamp(l.y + Math.sin(a) * 26, 30, ARENA.h - 10);
    f.face = sudutKe(f, l); f.swing = f.swingDur = 0.09;
    efekDuel("tebas", f.x, f.y - 18, { a: f.face, r: 60 });
    pukul(f, l, mult, 30, { multi: true, tak: true });
  });
}
const JURUS1_DUEL = {
  pendekar(f) { mulaiDash(f, 2.1); },   // Tebasan Kilat
  pemanah(f) {   // Panah Tiga
    for (const d of [-0.22, 0, 0.22]) duel.peluru.push({ x: f.x, y: f.y, vx: Math.cos(f.face + d) * 600, vy: Math.sin(f.face + d) * 600, life: 0.75, dmg: 1.4, dari: f, jenis: "arrow", r: 12 });
    sfx.volley ? sfx.volley() : sfx.arrow();
  },
  pendobrak(f) {   // Benteng: perisai 3 detik, damage -70%, pemukul dekat terdorong
    f.perisai = 3; efekDuel("ledak", f.x, f.y, { r: 50, warna: "143,211,255" }); sfx.slam ? sfx.slam() : sfx.heavy();
  },
  penyihir(f, l) {   // Pilar Api: menyembur dari tanah di posisi lawan
    const x = l.x, y = l.y, r = 62;
    efekDuel("tanda", x, y, { r, lama: 0.5 });
    tundaDuel(0.5, () => { efekDuel("pilar", x, y, { r, lama: 0.6 }); if (Math.hypot(l.x - x, l.y - y) < r + 12) pukul(f, l, 2.8, 200, { multi: true }); sfx.pillar ? sfx.pillar() : sfx.fire(); });
    sfx.charge();
  },
  dalang(f) { panggilWayangDuel(f, "arjuna", 6); },   // Panggil Arjuna (pemanah wayang)
  tabib(f, l) {   // Ramuan Sembuh
    const h = f.maxHp * 0.25; f.hp = Math.min(f.maxHp, f.hp + h);
    teksDuel(f.x, f.y - 66, "+" + Math.round(h), "#5ad17a");
    if (jarakF(f, l) < 100) pukul(f, l, 1);
    efekDuel("cincin", f.x, f.y, { r: 100 }); sfx.drink();
  },
  jawara(f, l) {   // Tusukan Bayang: muncul di belakang lawan & menusuk (pasti kritis)
    const a = sudutKe(f, l);
    efekDuel("asap", f.x, f.y);
    if (jarakF(f, l) <= 300) {
      f.x = clamp(l.x + Math.cos(a) * 38, 24, ARENA.w - 24); f.y = clamp(l.y + Math.sin(a) * 38, 30, ARENA.h - 10);
      f.face = sudutKe(f, l); f.kunci = 0.18; f.kebal = 0.18;
      efekDuel("asap", f.x, f.y);
      f.swing = f.swingDur = 0.18;   // tusukan langsung mendarat saat muncul (tanpa jeda yang bisa dihindari)
      if (pukul(f, l, 2, 180, { multi: true, krit: true })) l.lumpuh = Math.max(l.lumpuh, 0.35);
      efekDuel("tebas", f.x, f.y - 18, { a: f.face, r: 60 });
    } else geser(f, Math.cos(a) * 260, Math.sin(a) * 260);
    sfx.dash();
  },
};
const JURUS2_DUEL = {
  pendekar(f) {   // Tebas Balik: kuda-kuda 0,9 dtk — diserang = tangkis & balas; tidak diserang = tebasan melingkar
    f.kuda = 0.9; f.kunci = 0.9;
    tundaDuel(0.9, () => { if (f.kuda <= 0) return; f.kuda = 0; const l = lawanDari(f); efekDuel("tebas", f.x, f.y - 18, { a: f.face, r: 100, putar: true }); if (jarakF(f, l) < 116) pukul(f, l, 1.3, 160); sfx.swing(); });
    sfx.charge();
  },
  pemanah(f) {   // Panah Jerat: lawan terjerat (tak bisa bergerak) 1,3 dtk
    duel.peluru.push({ x: f.x, y: f.y, vx: Math.cos(f.face) * 650, vy: Math.sin(f.face) * 650, life: 0.8, dmg: 1.6, dari: f, jenis: "jerat", r: 13, jerat: 1.3 });
    sfx.arrow();
  },
  pendobrak(f) {   // Gempa: hantam tanah, lawan dekat lumpuh sesaat
    f.kunci = 0.35;
    tundaDuel(0.3, () => { const l = lawanDari(f); efekDuel("ledak", f.x, f.y, { r: 140, warna: "201,140,70" }); if (jarakF(f, l) < 140 && pukul(f, l, 2.4, 220, { multi: true })) l.lumpuh = Math.max(l.lumpuh, 0.6); sfx.quake ? sfx.quake() : sfx.heavy(); });
  },
  penyihir(f) { f.orbit = { t: 5, bola: 3, a: 0 }; sfx.fire(); },   // Perisai Api: 3 bola api mengitari
  dalang(f) { panggilWayangDuel(f, "bima", 6); },   // Panggil Bima (petarung wayang)
  tabib(f) {   // Jimat Penghalang: zona 5 dtk — lawan di dalam melambat & terkena, kamu di dalam terlindung
    duel.zona = duel.zona.filter((z) => z.f !== f);
    duel.zona.push({ f, x: f.x, y: f.y, r: 130, lama: 5, t: 0, tik: 0 });
    sfx.charge();
  },
  jawara(f) {   // Asap Hilang: lenyap 2,5 dtk, lawan kehilangan jejak, pukulan berikutnya kritis ×2
    f.asap = 2.5; f.kritisBerikut = true; efekDuel("asap", f.x, f.y, { lama: 1 }); sfx.roll();
  },
};
const ULT_DUEL = {
  pendekar(f, l) { seranganBertubi(f, l, 8, 0.55); },   // Seribu Tebasan
  jawara(f, l) { seranganBertubi(f, l, 10, 0.45); },    // Bayang Seribu
  pemanah(f) {   // Panah Garuda
    f.kunci = 0.35;
    tundaDuel(0.3, () => { duel.peluru.push({ x: f.x, y: f.y, vx: Math.cos(f.face) * 900, vy: Math.sin(f.face) * 900, life: 1, dmg: 4.5, dari: f, jenis: "garuda", r: 28, besar: true }); sfx.volley ? sfx.volley() : sfx.arrow(); });
  },
  pendobrak(f, l) {   // Palu Bumi: melompat ke lawan lalu menghantam
    const x0 = f.x, y0 = f.y, x1 = l.x, y1 = l.y, lama = 0.55;
    f.kunci = lama + 0.15; f.kebal = lama; f.lompat = lama;
    efekDuel("tanda", x1, y1, { r: 160, lama });
    for (let i = 1; i <= 10; i++) tundaDuel((lama * i) / 10, () => { f.x = x0 + (x1 - x0) * (i / 10); f.y = y0 + (y1 - y0) * (i / 10); });
    tundaDuel(lama, () => { efekDuel("ledak", f.x, f.y, { r: 170, warna: "229,72,77" }); if (jarakF(f, l) < 170 && pukul(f, l, 3.4, 260, { multi: true })) l.lumpuh = Math.max(l.lumpuh, 0.8); sfx.boom ? sfx.boom() : sfx.heavy(); });
  },
  penyihir(f, l) {   // Hujan Meteor
    f.kunci = 0.3;
    for (let i = 0; i < 5; i++) tundaDuel(0.2 * i, () => {
      const x = clamp(l.x + rand(-40, 40), 30, ARENA.w - 30), y = clamp(l.y + rand(-24, 24), 30, ARENA.h - 10);
      efekDuel("tanda", x, y, { r: 56, lama: 0.45 });
      tundaDuel(0.45, () => { efekDuel("ledak", x, y, { r: 60, warna: "255,123,57" }); if (Math.hypot(l.x - x, l.y - y) < 68) pukul(f, l, 0.95, 120, { multi: true }); sfx.boom ? sfx.boom() : sfx.fire(); });
    });
  },
  dalang(f) { panggilWayangDuel(f, "arjuna", 3.5); panggilWayangDuel(f, "bima", 3.5); panggilWayangDuel(f, "gatot", 3.5); },   // Bharatayuddha
  tabib(f, l) {   // Ruwatan: pulih besar, kebal sesaat, gelombang cahaya
    const h = f.maxHp * 0.35; f.hp = Math.min(f.maxHp, f.hp + h); f.kebal = 2;
    teksDuel(f.x, f.y - 66, "+" + Math.round(h), "#5ad17a");
    efekDuel("ledak", f.x, f.y, { r: 170, warna: "255,236,160" });
    if (jarakF(f, l) < 170) pukul(f, l, 2.4, 260, { multi: true });
    sfx.level ? sfx.level() : sfx.drink();
  },
};
function jurus(f, lawan) {
  if (f.cdJurus > 0 || !bisaBertindak(f)) return false;
  keluarAsap(f);
  f.cdJurus = kitDuel(f.cls).cd[0]; f.face = sudutKe(f, lawan); f.swing = f.swingDur = 0.22;
  (JURUS1_DUEL[f.cls] || JURUS1_DUEL.pendekar)(f, lawan);
  return true;
}
function jurus2(f, lawan) {
  if (!duel.kit || f.cdJurus2 > 0 || !bisaBertindak(f)) return false;
  if (f.cls !== "jawara") keluarAsap(f);
  f.cdJurus2 = kitDuel(f.cls).cd[1]; f.face = sudutKe(f, lawan); f.swing = f.swingDur = 0.22;
  (JURUS2_DUEL[f.cls] || JURUS1_DUEL.pendekar)(f, lawan);
  return true;
}
function pamungkasDuel(f, lawan) {
  if (!duel.kit || f.tenaga < 100 || !bisaBertindak(f)) return false;
  keluarAsap(f);
  f.tenaga = 0; f.tanpaTenaga = 4.5; f.face = sudutKe(f, lawan); f.swing = f.swingDur = 0.3;
  duel.efek.push({ jenis: "judul", x: f.x, y: f.y - 90, v: namaKitDuel(f.cls, 2) + "!", t: 0, lama: 1.2, warna: f.pemain ? "#f4b942" : "#ff8b8e" });
  sfx.thunder ? sfx.thunder() : sfx.charge();
  (ULT_DUEL[f.cls] || ULT_DUEL.pendekar)(f, lawan);
  return true;
}
function hindar(f, mx, my, lawan) {
  if (f.cdHindar > 0 || f.roll > 0 || f.kunci > 0 || f.lumpuh > 0) return;
  let a = mx || my ? Math.atan2(my, mx) : sudutKe(lawan, f);
  f.rdx = Math.cos(a); f.rdy = Math.sin(a); f.roll = 0.22; f.inv = 0.32; f.kebal = 0.3; f.cdHindar = 1.1; f.kuda = 0; f.jerat = 0; sfx.roll();
}

// ---------- Detak ----------
function geser(f, dx, dy) { f.x = clamp(f.x + dx, 24, ARENA.w - 24); f.y = clamp(f.y + dy, 30, ARENA.h - 10); }
const lajuGerak = (f) => (f.jerat > 0 ? 0 : f.lambat > 0 ? 0.6 : 1);
function detakPetarung(f, lawan, dt) {
  for (const k of ["cdSerang", "cdJurus", "cdJurus2", "cdHindar", "inv", "flash", "kebal", "kunci", "lumpuh", "jerat", "lambat", "perisai", "kuda", "asap", "lompat", "tanpaTenaga"]) f[k] -= dt;
  f.swing = Math.max(0, f.swing - dt);
  if (duel.kit && duel.fase === "tarung") f.tenaga = Math.min(100, f.tenaga + dt * 2.2);
  if (f.orbit) {   // Perisai Api: bola api mengitari & membakar lawan yang tersentuh
    const o = f.orbit; o.t -= dt; o.a += dt * 4.5;
    for (let i = 0; i < o.bola; i++) {
      const a = o.a + (i * 6.28) / o.bola, bx = f.x + Math.cos(a) * 48, by = f.y + Math.sin(a) * 26;
      if (lawan.kebal <= 0 && Math.hypot(lawan.x - bx, lawan.y - by) < 28 && pukul(f, lawan, 0.9, 140, { multi: true, tak: true })) { o.bola--; efekDuel("ledak", bx, by, { r: 26, warna: "255,123,57" }); sfx.fire(); break; }
    }
    if (o.t <= 0 || o.bola <= 0) f.orbit = null;
  }
  if (f.roll > 0) { f.roll -= dt; geser(f, f.rdx * 520 * dt, f.rdy * 520 * dt); f.run += dt * 20; return true; }
  if (f.dash > 0) {
    f.dash -= dt; geser(f, f.rdx * 720 * dt, f.rdy * 720 * dt);
    if (!f.dashKena && jarakF(f, lawan) < 52) { f.dashKena = true; pukul(f, lawan, f.dashMult, 260, { multi: true }); }
    return true;
  }
  if (f.kunci > 0 || f.lumpuh > 0) { f.moving = false; return true; }
  return false;
}
function detakWayangDuel(dt) {
  const D = duel;
  for (const s of D.sekutu) {
    s.lama -= dt; s.cd -= dt; s.swing = Math.max(0, s.swing - dt);
    const l = lawanDari(s.f), d = Math.hypot(l.x - s.x, l.y - s.y);
    let tx = s.x, ty = s.y, laju = 0;
    if (s.jenis === "arjuna") {   // pemanah: tetap dekat tuannya, memanah tiap 0,8 dtk
      tx = s.f.x + (s.f.sisi === "kiri" ? -36 : 36); ty = s.f.y - 30; laju = 200;
      if (s.cd <= 0 && l.asap <= 0) { s.cd = 0.8; const a = Math.atan2(l.y - s.y, l.x - s.x); s.face = a; s.swing = 0.2; D.peluru.push({ x: s.x, y: s.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, life: 0.8, dmg: 0.8, dari: s.f, jenis: "arrow", r: 10, tak: true, multi: true }); }
    } else {   // bima (palu) & gatot (terbang menukik): mengejar lawan & memukul
      laju = s.jenis === "gatot" ? 250 : 150;
      if (l.asap <= 0) { tx = l.x; ty = l.y; }
      if (d < 42 && s.cd <= 0) { s.cd = s.jenis === "gatot" ? 1.2 : 1; s.swing = 0.2; s.face = Math.atan2(l.y - s.y, l.x - s.x); pukul(s.f, l, s.jenis === "gatot" ? 1 : 0.9, 160, { tak: true, multi: true }); }
    }
    const dx = tx - s.x, dy = ty - s.y, dd = Math.hypot(dx, dy);
    s.moving = dd > 8 && laju > 0;
    if (s.moving) { const m = Math.min(dd, laju * dt); s.x += (dx / dd) * m; s.y += (dy / dd) * m; s.run += dt * 10; if (!s.swing) s.face = Math.atan2(dy, dx); }
  }
  D.sekutu = D.sekutu.filter((s) => s.lama > 0);
  for (const z of D.zona) {   // Jimat Penghalang
    z.t += dt; z.tik -= dt;
    const l = lawanDari(z.f);
    if (Math.hypot(l.x - z.x, l.y - z.y) < z.r) { l.lambat = Math.max(l.lambat, 0.2); if (z.tik <= 0) { z.tik = 0.5; pukul(z.f, l, 0.35, 0, { multi: true, tak: true }); } }
  }
  D.zona = D.zona.filter((z) => z.t < z.lama);
}
function aiJurus(k, p, d) {   // keputusan jurus komputer; true = sudah bertindak
  const D = duel, K = kitDuel(k.cls).ai, ancam = p.swing > 0 || p.dash > 0 || D.peluru.some((b) => b.dari === p && Math.hypot(b.x - k.x, b.y - k.y) < 140);
  if (D.kit && k.tenaga >= 100 && d < K[2] && p.kebal <= 0) return pamungkasDuel(k, p);
  if (D.kit && k.cdJurus2 <= 0 && d < K[1] && Math.random() < 0.5) {
    const boleh = k.cls === "pendekar" ? ancam : true;
    if (boleh) return jurus2(k, p);
  }
  if (k.cdJurus <= 0 && d < K[0] && Math.random() < 0.5) {
    const boleh = k.cls === "tabib" ? k.hp < k.maxHp * 0.75 || d < 100 : k.cls === "pendobrak" ? ancam || d < 90 : true;
    if (boleh) return jurus(k, p);
  }
  return false;
}
function detakDuel(dt) {
  const D = duel; if (!D) return;
  D.faseT -= dt;
  for (const e of D.efek) e.t += dt;
  D.efek = D.efek.filter((e) => e.t < (e.lama || 0.8));
  hudDuel();
  if (D.fase === "intro") { if (D.faseT <= 0) { D.fase = "tarung"; sfx.slam ? sfx.slam() : sfx.heavy(); } return; }
  if (D.fase === "akhir") { if (D.faseT <= 0) akhiriDuel(); return; }
  const p = D.p, k = D.k, inp = readInput();
  // jurus tertunda (pilar, meteor, tebasan bertubi, dll.)
  for (const x of D.tunda) { x.t -= dt; if (x.t <= 0 && D.fase === "tarung") x.fn(); }
  D.tunda = D.tunda.filter((x) => x.t > 0);
  // pemain — tombol jurus yang ditekan saat sibuk/lumpuh disimpan sebentar (0,4 dtk) lalu dijalankan
  const tekan = D.kit ? (inp.ult ? "ult" : inp.skill2 ? "skill2" : inp.skill ? "skill" : null) : inp.skill ? "skill" : null;
  if (tekan && (tekan === "skill" || D.kit)) p.antri = { aksi: tekan, t: 0.4 };   // Jurus 2 & Pamungkas hanya di Duel Bayangan
  if (p.antri && (p.antri.t -= dt) <= 0) p.antri = null;
  const coba = (aksi, fn) => { if (p.antri && p.antri.aksi === aksi && fn(p, k)) { p.antri = null; return true; } return false; };
  if (!detakPetarung(p, k, dt)) {
    if (inp.roll) { hindar(p, inp.mx, inp.my, k); p.antri = null; }
    else if (coba("ult", pamungkasDuel) || coba("skill2", jurus2) || coba("skill", jurus)) {}
    else {
      p.moving = !!(inp.mx || inp.my) && lajuGerak(p) > 0;
      if (inp.mx || inp.my) p.face = Math.atan2(inp.my, inp.mx);
      if (p.moving) { const v = p.cepat * lajuGerak(p); geser(p, inp.mx * v * dt, inp.my * v * dt); p.run += dt * 10; }
      if (inp.attack) serang(p, k);
    }
  }
  // komputer
  const A = AI_DUEL[D.tingkat] || AI_DUEL.sedang;
  if (!detakPetarung(k, p, dt)) {
    const d = jarakF(p, k), ingin = k.jarakDekat ? 34 : 220, laju = k.cepat * lajuGerak(k);
    if (p.asap > 0) {   // pemain menghilang (Asap Hilang): komputer kehilangan jejak
      const mx = Math.cos(D.waktu * 1.3 + 1), my = Math.sin(D.waktu * 0.9);
      k.moving = laju > 0; if (k.moving) { geser(k, mx * laju * 0.5 * dt, my * laju * 0.5 * dt); k.run += dt * 10; k.face = Math.atan2(my, mx); }
    } else {
      // menghindar dari peluru / tebasan / jurus pemain
      const ancam = D.peluru.some((b) => b.dari === p && Math.hypot(b.x - k.x, b.y - k.y) < 90) || (p.swing > 0.12 && p.jarakDekat && d < p.jangkau + 20) || (p.dash > 0 && d < 160)
        || D.efek.some((e) => e.jenis === "tanda" && Math.hypot(e.x - k.x, e.y - k.y) < e.r + 10);
      if (ancam && k.cdHindar <= 0 && Math.random() < A.hindar * dt * 12) hindar(k, -(p.y - k.y), p.x - k.x, p);
      else {
        k.pikir -= dt;
        const a = sudutKe(k, p), arah = d > ingin + 20 ? 1 : d < ingin - 40 ? -1 : 0;
        const samping = Math.sin(D.waktu * 1.7 + (k.cls.length)) * 0.6;
        const mx = Math.cos(a) * arah - Math.sin(a) * samping * (arah === 0 ? 1 : 0.4), my = Math.sin(a) * arah + Math.cos(a) * samping * (arah === 0 ? 1 : 0.4);
        k.moving = Math.abs(mx) + Math.abs(my) > 0.1 && laju > 0;
        if (k.moving) { geser(k, mx * laju * dt, my * laju * dt); k.run += dt * 10; }
        k.face = a;
        if (k.pikir <= 0) {
          if (aiJurus(k, p, d)) k.pikir = A.reaksi;
          else if (d <= k.jangkau + (k.jarakDekat ? 10 : 0)) { serang(k, p); k.pikir = A.reaksi; }
        }
      }
    }
  }
  detakWayangDuel(dt);
  // peluru
  for (const b of D.peluru) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    const sasaran = b.dari === p ? k : p;
    if (b.life > 0 && Math.hypot(sasaran.x - b.x, sasaran.y - b.y) < b.r + 18 && sasaran.kebal <= 0) {
      if (pukul(b.dari, sasaran, b.dmg, b.besar ? 220 : 100, { tak: !!b.tak, multi: !!(b.besar || b.multi) }) && b.jerat) { sasaran.jerat = Math.max(sasaran.jerat, b.jerat); teksDuel(sasaran.x, sasaran.y - 80, pilihBahasa(["TERJERAT!", "SNARED!"]), "#7dffa8"); }
      b.life = 0; if (b.besar) efekDuel("cincin", b.x, b.y, { r: 50 });
    }
    if (b.x < 0 || b.x > ARENA.w || b.y < 0 || b.y > ARENA.h + 40) b.life = 0;
  }
  D.peluru = D.peluru.filter((b) => b.life > 0);
  // waktu & penentuan
  D.waktu -= dt;
  if (p.hp <= 0 || k.hp <= 0 || D.waktu <= 0) {
    // penyerang menang bila yang bertahan tumbang, atau saat waktu habis persen nyawanya LEBIH banyak (seri = bertahan menang)
    const att = D.pemainMenyerang ? p : k, def = D.pemainMenyerang ? k : p;
    const penyerangMenang = att.hp <= 0 ? false : def.hp <= 0 ? true : att.hp / att.maxHp > def.hp / def.maxHp;
    D.hasil = { penyerangMenang };
    D.hasil.pemainMenang = D.hasil.penyerangMenang === D.pemainMenyerang;
    D.fase = "akhir"; D.faseT = 1.4;
    D.hasil.pemainMenang ? sfx.level() : sfx.hurt();
  }
}
// ---------- Tombol jurus duel (kotak jeda PC & tombol sentuh HP) ----------
function hudDuel(paksa) {
  const D = duel; if (!D) return;
  if (paksa) { for (const k of ["sn0", "sn1", "sk0", "sk1", "ss0", "ss1", "bn0", "bn1", "hj0", "hj1", "un", "uk", "us", "ult", "src", "srs"]) delete last[k]; }
  const p = D.p, kit = kitDuel(p.cls), lbl = (act) => { const k = KONTROL[act][0]; return KEY_LABEL[k] || (k.length === 1 ? k.toUpperCase() : k); };
  const slot = [[p.cdJurus, kit.cd[0]], [p.cdJurus2, kit.cd[1]]];
  for (let i = 0; i < 2; i++) {
    const sfxid = i ? "2" : "", aktif = i === 0 || D.kit, [cd, maks] = slot[i], nama = namaKitDuel(p.cls, i);
    if (!isTouch) {
      setSlot($("sSkill" + sfxid), $("sSkill" + sfxid + "Sec"), "ss" + i, Math.max(0, cd), maks);
      setText($("sSkill" + sfxid + "Name"), "sn" + i, nama);
      setText($("sSkill" + sfxid + "Key"), "sk" + i, lbl(i ? "jurus2" : "jurus"));
      $("sSkill" + sfxid).classList.remove("kosong");
      $("sSkill" + sfxid).hidden = !aktif;
    }
    const b = $("bSkill" + sfxid), c = Math.round((Math.max(0, cd) / maks) * 40) / 40;
    if (last["hj" + i] !== c) { last["hj" + i] = c; b.style.setProperty("--cd", c); }
    setText(b.firstElementChild, "bn" + i, nama);
    b.classList.remove("kosong");
  }
  // Pamungkas (bar Tenaga Dalam)
  const isi = D.kit ? p.tenaga / 100 : 0, penuh = isi >= 1, c = Math.round((1 - isi) * 40) / 40;
  const bU = $("bUlt"), sU = $("sUlt");
  bU.hidden = !D.kit; sU.hidden = !D.kit || isTouch;
  if (last.ult !== c) { last.ult = c; bU.style.setProperty("--cd", c); sU.style.setProperty("--cd", c); }
  bU.classList.toggle("penuh", penuh);
  if (!isTouch && D.kit) {
    sU.classList.toggle("ready", penuh);
    setText($("sUltKey"), "uk", lbl("pamungkas"));
    setText($("sUltName"), "un", namaKitDuel(p.cls, 2));
    setText($("sUltSec"), "us", penuh ? "" : Math.floor(isi * 100) + "%");
  }
  if (!isTouch) {   // kunci cache sama dengan HUD hindar petualangan (50-hindar-tangkis.js)
    const el = $("sRoll"), c2 = Math.round((Math.max(0, p.cdHindar) / 1.1) * 40) / 40;
    if (last.src !== c2) { last.src = c2; el.style.setProperty("--cd", c2); }
    el.classList.toggle("ready", c2 === 0); el.classList.remove("masih"); el.dataset.lapis = "";
    setText($("sRollSec"), "srs", p.cdHindar > 0 ? p.cdHindar.toFixed(1) : "");
  }
  else $("bRoll").style.setProperty("--cd", Math.max(0, p.cdHindar / 1.1).toFixed(2));
}
function akhiriDuel() {
  const D = duel; duel = null;
  if (D.opsi.kembali) return D.opsi.kembali(D.hasil);   // duel di luar catur (mis. Duel Bayangan, 99zz-peringkat.js)
  mode = "catur"; showUI(); $("hud").hidden = true; tampilLayarCatur($("caturBox").dataset.layar || "papan");   // kembali ke papan di tanah
  D.selesai(D.hasil.penyerangMenang);
}
{
  const updAsli = update;
  update = function (dt) { if (mode === "duel") return detakDuel(dt); return updAsli(dt); };
  const renderAsli = render;
  render = function (now) { if (mode === "duel" && duel) return gambarDuel(now / 1000); return renderAsli(now); };
}

// ---------- Gambar ----------
function gambarEfekTanah(e) {
  const k = e.t / (e.lama || 0.8);
  if (e.jenis === "tebas") {
    ctx.strokeStyle = `rgba(255,240,200,${Math.max(0, 1 - k * 2)})`; ctx.lineWidth = 5; ctx.beginPath();
    if (e.putar) ctx.ellipse(e.x, e.y + 18, e.r, e.r * 0.5, 0, 0, 6.28); else ctx.arc(e.x, e.y, e.r * 0.8, e.a - 0.9, e.a + 0.9);
    ctx.stroke();
  }
  if (e.jenis === "cincin") { ctx.strokeStyle = `rgba(125,255,168,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * (0.5 + k), e.r * 0.5 * (0.5 + k), 0, 0, 6.28); ctx.stroke(); }
  if (e.jenis === "tanda") {   // tanda bahaya sebelum pilar / meteor / palu jatuh
    ctx.fillStyle = `rgba(229,72,77,${0.12 + k * 0.25})`; ctx.strokeStyle = "rgba(255,139,142,0.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r, e.r * 0.5, 0, 0, 6.28); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * k, e.r * 0.5 * k, 0, 0, 6.28); ctx.fill();
  }
  if (e.jenis === "ledak") { ctx.strokeStyle = `rgba(${e.warna},${1 - k})`; ctx.fillStyle = `rgba(${e.warna},${(1 - k) * 0.25})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * (0.4 + k * 0.6), e.r * 0.5 * (0.4 + k * 0.6), 0, 0, 6.28); ctx.fill(); ctx.stroke(); }
}
function gambarEfekUdara(e, time) {
  const k = e.t / (e.lama || 0.8);
  if (e.jenis === "pilar") {   // Pilar Api
    const h = 120 * Math.min(1, k * 4) * (1 - Math.max(0, k - 0.6) * 2.5);
    const g = ctx.createLinearGradient(0, e.y - h, 0, e.y); g.addColorStop(0, "rgba(255,209,102,0)"); g.addColorStop(0.4, "rgba(255,140,60,0.85)"); g.addColorStop(1, "rgba(229,72,77,0.95)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(e.x, e.y - h / 2, e.r * 0.55 + Math.sin(time * 30) * 3, h / 2, 0, 0, 6.28); ctx.fill();
  }
  if (e.jenis === "asap") {
    ctx.fillStyle = `rgba(150,140,170,${0.6 * (1 - k)})`;
    for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * 18 * (0.5 + k), e.y - 22 + Math.sin(a) * 12 * (0.5 + k) - k * 14, 12 + k * 8, 0, 6.28); ctx.fill(); }
  }
  if (e.jenis === "angka" || e.jenis === "judul") {
    const besar = e.jenis === "judul";
    ctx.font = besar ? "700 30px Teko, sans-serif" : "800 16px Nunito, sans-serif"; ctx.textAlign = "center";
    ctx.globalAlpha = Math.max(0, 1 - k); ctx.lineWidth = besar ? 4 : 0; ctx.strokeStyle = "#140c22";
    const y = e.y - e.t * (besar ? 16 : 30);
    if (besar) ctx.strokeText(e.v, e.x, y);
    ctx.fillStyle = e.warna; ctx.fillText(e.v, e.x, y); ctx.globalAlpha = 1;
  }
}
function gambarStatus(f, time) {   // perisai, kuda-kuda, lumpuh, jerat, bola api
  if (f.perisai > 0) { ctx.strokeStyle = `rgba(143,211,255,${0.5 + Math.sin(time * 10) * 0.2})`; ctx.fillStyle = "rgba(143,211,255,0.14)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(f.x, f.y - 26, 30, 38, 0, 0, 6.28); ctx.fill(); ctx.stroke(); }
  if (f.kuda > 0) { ctx.strokeStyle = "rgba(244,185,66,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 26 + Math.sin(time * 20) * 2, 10, 0, 0, 6.28); ctx.stroke(); }
  if (f.jerat > 0) { ctx.strokeStyle = "rgba(125,255,168,0.9)"; ctx.lineWidth = 2.5; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(f.x, f.y - 4 - i * 8, 16, 6, 0, 0, 6.28); ctx.stroke(); } }
  if (f.lumpuh > 0) { ctx.fillStyle = "#ffe08a"; for (let i = 0; i < 3; i++) { const a = time * 6 + i * 2.09; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 14, f.y - 66 + Math.sin(a) * 4, 3, 0, 6.28); ctx.fill(); } }
  if (f.orbit) for (let i = 0; i < f.orbit.bola; i++) {
    const a = f.orbit.a + (i * 6.28) / f.orbit.bola, bx = f.x + Math.cos(a) * 48, by = f.y + Math.sin(a) * 26 - 22;
    ctx.fillStyle = "rgba(255,140,60,0.35)"; ctx.beginPath(); ctx.arc(bx, by, 11, 0, 6.28); ctx.fill(); ctx.fillStyle = "#ff7b39"; ctx.beginPath(); ctx.arc(bx, by, 6, 0, 6.28); ctx.fill();
  }
}
function gambarPeluru(b) {
  const a = Math.atan2(b.vy, b.vx);
  if (b.jenis === "arrow" || b.jenis === "jerat" || b.jenis === "garuda") {
    ctx.save(); ctx.translate(b.x, b.y - 18); ctx.rotate(a);
    if (b.jenis === "garuda") {   // Panah Garuda
      ctx.fillStyle = "rgba(244,185,66,0.3)"; ctx.beginPath(); ctx.ellipse(-10, 0, 40, 16, 0, 0, 6.28); ctx.fill();
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(14, 0); ctx.stroke();
      ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(10, -9); ctx.lineTo(10, 9); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = b.jenis === "jerat" ? "#7dffa8" : "#e8d6b5"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(6, 0); ctx.stroke();
      if (b.jenis === "jerat") { ctx.beginPath(); ctx.arc(-16, 0, 4, 0, 6.28); ctx.stroke(); }
    }
    ctx.restore();
  } else if (b.jenis === "ramuan") {
    ctx.fillStyle = "rgba(90,209,122,0.35)"; ctx.beginPath(); ctx.arc(b.x, b.y - 18, b.r, 0, 6.28); ctx.fill(); ctx.fillStyle = "#5ad17a"; ctx.beginPath(); ctx.arc(b.x, b.y - 18, b.r * 0.5, 0, 6.28); ctx.fill();
  } else if (b.jenis === "wayang") {
    ctx.save(); ctx.translate(b.x, b.y - 18); ctx.rotate(a + time0());
    ctx.fillStyle = "#d9a441"; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 0); ctx.lineTo(0, 10); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  } else { ctx.fillStyle = "rgba(255,140,60,0.35)"; ctx.beginPath(); ctx.arc(b.x, b.y - 18, b.r, 0, 6.28); ctx.fill(); ctx.fillStyle = "#ff7b39"; ctx.beginPath(); ctx.arc(b.x, b.y - 18, b.r * 0.55, 0, 6.28); ctx.fill(); }
}
const time0 = () => performance.now() / 90;
function gambarDuel(time) {
  const D = duel, s = Math.min(W / (ARENA.w + 60), H / (ARENA.h + 150));
  const ox = (W - ARENA.w * s) / 2, oy = (H - ARENA.h * s) / 2 + 8 * s;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1230"); g.addColorStop(1, "#0b0716");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(DPR * s, 0, 0, DPR * s, DPR * ox, DPR * oy);
  // lantai papan catur
  const kt = 40;
  for (let r = 0; r * kt < ARENA.h; r++) for (let c = 0; c * kt < ARENA.w; c++) { ctx.fillStyle = (r + c) % 2 ? "#3a3150" : "#4b4166"; ctx.fillRect(c * kt, r * kt, kt, kt); }
  ctx.strokeStyle = "#f4b942"; ctx.lineWidth = 3; ctx.strokeRect(0, 0, ARENA.w, ARENA.h);
  // zona Jimat Penghalang
  for (const z of D.zona) {
    const a = Math.min(1, (z.lama - z.t) * 2);
    ctx.fillStyle = `rgba(125,255,168,${0.1 * a})`; ctx.strokeStyle = `rgba(125,255,168,${0.7 * a})`; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * 0.5, 0, 0, 6.28); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const e of D.efek) gambarEfekTanah(e);
  // petarung & wayang (urut kedalaman)
  const tokoh = [...D.sekutu.map((x) => ({ sekutu: x, y: x.y })), { f: D.p, y: D.p.y }, { f: D.k, y: D.k.y }].sort((a, b) => a.y - b.y);
  for (const o of tokoh) {
    if (o.sekutu) {
      const x = o.sekutu, terbang = x.jenis === "gatot" ? 16 + Math.sin(time * 6) * 3 : 0;
      ctx.globalAlpha = Math.min(1, x.lama * 2) * 0.9;
      drawPerson(ctx, { x: x.x, y: x.y, face: x.face, run: x.run, moving: x.moving, swing: x.swing, swingDur: 0.2, inv: 0, flash: 0, lompat: terbang }, x.look, time);
      ctx.globalAlpha = 1;
      continue;
    }
    const f = o.f;
    ctx.globalAlpha = f.asap > 0 ? (f.pemain ? 0.35 : 0.12) : 1;
    const lompat = f.roll > 0 ? 8 : f.lompat > 0 ? Math.sin((1 - f.lompat / 0.55) * Math.PI) * 70 : 0;
    drawPerson(ctx, { x: f.x, y: f.y, face: f.face, run: f.run, moving: f.moving || f.roll > 0, swing: f.swing, swingDur: f.swingDur, inv: f.roll > 0 ? 0.1 : 0, flash: f.flash > 0 ? 0.1 : 0, lompat }, f.look, time);
    if (f.asap <= 0) {
      ctx.fillStyle = f.pemain ? "#f5efe2" : "#2b2238"; ctx.strokeStyle = f.pemain ? "#2b2238" : "#e9d3a9"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(f.x, f.y + 14, 5, 0, 6.28); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (f.asap <= 0 || f.pemain) gambarStatus(f, time);
  }
  for (const b of D.peluru) gambarPeluru(b);
  for (const e of D.efek) gambarEfekUdara(e, time);
  // HUD duel (ukuran layar)
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const bar = (f, x, kanan) => {
    const w = Math.min(260, W * 0.34), y = 14, nama = D.opsi.nama ? D.opsi.nama(f) : `${namaBidak(f.tp)} · ${f.C.name}`;
    ctx.fillStyle = "rgba(10,6,20,0.75)"; ctx.fillRect(kanan ? x - w : x, y + 18, w, 12);
    ctx.fillStyle = f.pemain ? "#5ad17a" : "#e5484d"; const isi = w * Math.max(0, f.hp / f.maxHp); ctx.fillRect(kanan ? x - isi : x, y + 19, isi, 10);
    if (D.kit) {   // bar Tenaga Dalam (pamungkas siap saat penuh)
      const ti = w * (f.tenaga / 100);
      ctx.fillStyle = "rgba(10,6,20,0.75)"; ctx.fillRect(kanan ? x - w : x, y + 32, w, 5);
      ctx.fillStyle = f.tenaga >= 100 ? `hsl(${42 + Math.sin(time * 8) * 8},95%,60%)` : "#c9a24a"; ctx.fillRect(kanan ? x - ti : x, y + 33, ti, 3);
    }
    ctx.font = "800 13px Nunito, sans-serif"; ctx.textAlign = kanan ? "right" : "left"; ctx.fillStyle = "#f7efe3";
    const warnaPutih = f.pemain === (D.opsi.pemainPutih !== false);   // warna bidak sebenarnya
    ctx.fillText((D.opsi.nama ? "" : warnaPutih ? "⚪ " : "⚫ ") + nama, x, y + 12);
  };
  bar(D.p, 16, false); bar(D.k, W - 16, true);
  ctx.font = "700 30px Teko, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = D.waktu < 5 ? "#ff8b8e" : "#f4b942";
  ctx.fillText(Math.max(0, Math.ceil(D.waktu)), W / 2, 38);
  ctx.font = "700 12px Nunito, sans-serif"; ctx.fillStyle = "#c9bfd6";
  ctx.fillText(D.opsi.teksAtas ? D.opsi.teksAtas() : t(D.pemainMenyerang ? "duel.kamuMenyerang" : "duel.kamuBertahan"), W / 2, 54);
  if (!isTouch) { ctx.font = "700 11px Nunito, sans-serif"; ctx.fillStyle = "rgba(201,191,214,0.75)"; ctx.fillText(teksKontrolDuel(), W / 2, 70); }
  // intro & akhir
  if (D.fase !== "tarung") {
    ctx.fillStyle = "rgba(5,3,12,0.55)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.font = "700 64px Teko, sans-serif"; ctx.fillStyle = "#f4b942";
    if (D.fase === "intro") {
      ctx.fillText(D.opsi.judulIntro || (D.opsi.takhta ? t("duel.takhta") : "DUEL!"), W / 2, H / 2 - 10);
      ctx.font = "800 16px Nunito, sans-serif"; ctx.fillStyle = "#f7efe3";
      ctx.fillText(D.opsi.subIntro ? D.opsi.subIntro() : `${namaBidak(D.p.tp)} (${D.p.C.name})  vs  ${namaBidak(D.k.tp)} (${D.k.C.name})`, W / 2, H / 2 + 24);
      if (D.opsi.tutor) {
        ctx.font = "700 14px Nunito, sans-serif"; ctx.fillStyle = "#c9bfd6";
        ctx.fillText(D.kit ? teksKontrolDuel(true) : t(isTouch ? "duel.tutorSentuh" : "duel.tutorKey"), W / 2, H / 2 + 52);
        ctx.fillText(D.opsi.teksAturan || t("duel.tutorAturan"), W / 2, H / 2 + 72);
      }
    } else {
      ctx.fillStyle = D.hasil.pemainMenang ? "#5ad17a" : "#ff8b8e";
      ctx.fillText(t(D.hasil.pemainMenang ? "duel.menang" : "duel.kalah"), W / 2, H / 2);
      ctx.font = "800 15px Nunito, sans-serif"; ctx.fillStyle = "#f7efe3";
      ctx.fillText(D.opsi.subAkhir ? D.opsi.subAkhir(D.hasil) : t(D.hasil.penyerangMenang ? "duel.termakan" : "duel.gagalMakan"), W / 2, H / 2 + 30);
    }
  }
}
// baris petunjuk tombol (Duel Bayangan: ikut Jurus 2 & Pamungkas)
function teksKontrolDuel(tutor) {
  if (!duel || !duel.kit) return t("duel.kontrol");
  if (isTouch) return pilihBahasa(["Joystick = gerak · Serang (tahan) · Jurus · Jurus 2 · Pamungkas (bar emas penuh) · Hindar", "Joystick = move · Attack (hold) · Skill · Skill 2 · Ultimate (gold bar full) · Dodge"]);
  const k = (act) => { const x = KONTROL[act][0]; return KEY_LABEL[x] || (x.length === 1 ? x.toUpperCase() : x); };
  return pilihBahasa([
    `Panah = gerak · ${k("serang")} = serang${tutor ? " (tahan)" : ""} · ${k("jurus")}/${k("jurus2")} = jurus · ${k("pamungkas")} = pamungkas (bar emas penuh) · ${k("hindar")} = hindar`,
    `Arrows = move · ${k("serang")} = attack${tutor ? " (hold)" : ""} · ${k("jurus")}/${k("jurus2")} = skills · ${k("pamungkas")} = ultimate (gold bar full) · ${k("hindar")} = dodge`,
  ]);
}
