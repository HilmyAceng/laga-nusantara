// =====================================================================
// NPC TIDAK BOLEH GANDA
// Beberapa fitur memunculkan SALINAN seorang tokoh di area:
//   - pemandu/kawal langkah cerita (99zl-langkah-gerak.js)   → n.aslinya
//   - aktor cutscene (99x-adegan-cerita.js)                   → n.aslinya
//   - bantuan saat melawan bos (99zm-bantuan-bos.js)          → n.aslinya
//   - teman seperjalanan (99za-teman.js)                      → n.temanDari
// Kalau tokoh aslinya juga sedang ada di area yang sama (mis. dipindah cerita lewat
// 99zk-npc-hidup.js), dia tampil dua kali. Di sini: selama salinannya ada, tokoh asli
// disembunyikan dari NPCS; setelah salinannya pergi, tokoh asli dikembalikan
// (pemandu: muncul di tempat pemandu berhenti, supaya tidak tiba-tiba "melompat").
// Dicek tiap frame sebelum NPC digambar (GAMBAR_TANAH), jadi berlaku juga saat cutscene.
// =====================================================================
"use strict";

let npcDisembunyikan = [];   // [{ n, aslinya, salinan }]
const idAsliSalinan = (n) => n.aslinya || n.temanDari || null;

// Kalau ada beberapa salinan tokoh yang sama, yang tampil: aktor cutscene > pemandu cerita > bantuan bos > teman.
const prioritasSalinan = (n) => (n.aktorGerak ? 2 : n.bantuan ? 1 : n.aktor ? 3 : 0);

// salinan yang disembunyikan masih dipakai fiturnya? (kalau tidak, jangan dikembalikan)
function salinanMasihDipakai(n) {
  if (n.aktorGerak) return typeof gerakCerita !== "undefined" && !!gerakCerita && gerakCerita.npc === n;
  if (n.bantuan) return typeof bantuanBos !== "undefined" && !!bantuanBos && bantuanBos.ent === n;
  if (n.temanDari) return typeof teman !== "undefined" && teman === n;
  if (n.aktor) return typeof aktorAdegan !== "undefined" && aktorAdegan.includes(n);
  return true;
}

const posPemandu = (n) => (n && n.aktorGerak ? { x: n.x, y: n.y, face: n.face } : null);   // posisi terakhir pemandu cerita

function rapikanNpcGanda() {
  if (!NPCS || (!NPCS.length && !npcDisembunyikan.length)) return;
  const tampil = new Map();   // id tokoh → salinan yang ditampilkan
  for (const n of NPCS) {
    const id = idAsliSalinan(n); if (!id) continue;
    const lama = tampil.get(id);
    if (!lama || prioritasSalinan(n) > prioritasSalinan(lama)) tampil.set(id, n);
  }
  // sembunyikan tokoh asli & salinan lain yang kalah prioritas
  if (tampil.size) {
    const tetap = [];
    for (const n of NPCS) {
      const idSalin = idAsliSalinan(n), id = idSalin || (!n.kind ? n.id : null);
      if (id && tampil.has(id) && tampil.get(id) !== n) npcDisembunyikan.push({ n, aslinya: id, salinan: tampil.get(id), asli: !idSalin, pos: posPemandu(tampil.get(id)) });
      else tetap.push(n);
    }
    if (tetap.length !== NPCS.length) NPCS = tetap;
  }
  // kembalikan yang disembunyikan setelah salinan yang tampil pergi
  if (npcDisembunyikan.length) {
    const sisa = [];
    for (const h of npcDisembunyikan) {
      const sekarang = tampil.get(h.aslinya);
      if (sekarang && sekarang !== h.n) { h.salinan = sekarang; h.pos = posPemandu(sekarang) || h.pos; sisa.push(h); continue; }
      if (h.asli && h.pos && !solidAt(h.pos.x, h.pos.y)) {
        if (!h.n.posAsalKunjungan) h.n.posAsalKunjungan = { x: h.n.x, y: h.n.y, face: h.n.face };
        h.n.x = h.pos.x; h.n.y = h.pos.y; h.n.face = h.pos.face;
        h.n.posPinjaman = { x: h.pos.x, y: h.pos.y };
      }   // muncul di tempat pemandu berhenti
      if (!h.asli && !salinanMasihDipakai(h.n)) continue;   // salinan yang sudah dibuang pemiliknya: jangan dihidupkan lagi
      if (!NPCS.includes(h.n)) NPCS.push(h.n);
    }
    npcDisembunyikan = sisa;
  }
}
GAMBAR_TANAH.unshift(rapikanNpcGanda);
UPDATE_TAMBAHAN.push(rapikanNpcGanda);
// posisi pinjaman (tempat pemandu berhenti) hanya untuk kunjungan itu; pindah area → kembali ke tempat semula
// (hanya kalau NPC-nya masih berdiri di posisi pinjaman; kalau sudah dipindah jadwal/cerita, biarkan)
function pulihkanPosisiPinjaman() {
  for (const n of NPC_DATA) if (n.posAsalKunjungan) {
    if (n.posPinjaman && n.x === n.posPinjaman.x && n.y === n.posPinjaman.y) Object.assign(n, n.posAsalKunjungan);
    delete n.posAsalKunjungan; delete n.posPinjaman;
  }
}
SAAT_MASUK_AREA.unshift(() => pulihkanPosisiPinjaman());
SAAT_MASUK_AREA.push(() => { npcDisembunyikan = []; rapikanNpcGanda(); });
