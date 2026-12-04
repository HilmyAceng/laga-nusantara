// =====================================================================
// TAS (backpack) — khusus benda misi & teka-teki (v0.10.2)
//  - Semua barang di S.items kini punya wujud: ikon kanvas sendiri, sama di Tas
//    dan saat tergeletak di tanah (menggantikan permata warna polos).
//  - Dua tab: Barang Misi (barang kumpulan, dipakai lalu habis) & Benda Pusaka
//    (hadiah cerita yang disimpan selamanya: mustika, segel, sisik naga, ...).
//  - SERAHKAN: langkah cerita "Bawa/Serahkan/Tunjukkan X kepada NPC" kini meminta
//    pemain memilih benda itu dari Tas sebelum percakapan dimulai (SERAHKAN_CERITA).
//    Barang kumpulan untuk langkah itu tidak lagi hilang saat terkumpul (l.simpan),
//    tapi berkurang saat diserahkan. Benda pusaka hanya ditunjukkan, tidak hilang.
//  - PAKAI: benda dipakai di objek teka-teki (altar Kawah Geni: letakkan 3 mustika).
//  - Benda cerita yang dulu hanya ada di teks (pisau Kirana, tali penenang, ...)
//    otomatis masuk Tas saat langkah yang membutuhkannya dimulai; save lama aman.
// Simpanan: S.items (sudah ada), S.tasKenal { id: true } (untuk tanda "!" baru),
//           S.cerita.serah = nomor langkah yang bendanya sudah diserahkan.
// =====================================================================
"use strict";

// ---------- Data benda: [ikon, warna utama, warna kedua, keterangan [id, en]] ----------
const BENDA = {
  // --- benda pusaka (hadiah cerita) ---
  mustikaBumi:    ["mustika", "#5fbf5a", "#2c6e2a", ["Satu dari tiga mustika penjaga. Menyimpan sukma tanah; dulu disimpan di Candi Wingit.", "One of the three guardian gems. It holds the soul of the earth; once kept at Wingit Temple."]],
  mustikaTirta:   ["mustika", "#4fa8e8", "#1f5d8f", ["Mustika penjaga yang menyimpan sukma air. Selalu terasa sejuk, bahkan di dekat api.", "The guardian gem that holds the soul of water. Always cool, even near fire."]],
  mustikaBayu:    ["mustika", "#eef4f7", "#8aa3b3", ["Mustika penjaga yang menyimpan sukma angin. Kadang berdesir pelan di dalam tas.", "The guardian gem that holds the soul of wind. It sometimes whispers inside the bag."]],
  mustikaKencana: ["mustika", "#f4c542", "#a8741a", ["Mustika emas dari jantung Naga Kencana. Hangat, tapi tidak membakar.", "The golden gem from Kencana the Dragon's heart. Warm, but never burning."]],
  sisikNaga:      ["sisik", "#7fd6c2", "#2e8a78", ["Sisik Naga Laut, tanda kepercayaan sang naga. Berkilau seperti ombak di bawah bulan.", "A Sea Dragon scale, a sign of the dragon's trust. It shimmers like waves under the moon."]],
  batuPelangi:    ["pelangi", "#ff6b6b", "#6b8cff", ["Batu tujuh warna yang dulu mengunci tangga Kuil Samudra di dada Panglima Karang.", "A seven-colored stone that once locked the Sea Temple stairs inside the Coral Captain's chest."]],
  segelBumi:      ["segel", "#b08a5a", "#5e4426", ["Pecahan pertama segel pengurung Prabu Kalamurka. Teguh seperti tanah.", "The first shard of the seal that binds King Kalamurka. Steady as the earth."]],
  segelSegara:    ["segel", "#4cb8c4", "#1f6670", ["Pecahan kedua segel Kalamurka, ditemukan di dasar laut. Berbau garam.", "The second shard of Kalamurka's seal, found beneath the sea. It smells of salt."]],
  segelAwan:      ["segel", "#a9d4ff", "#4a7fb8", ["Pecahan ketiga segel Kalamurka, diserahkan Rajawali Petir. Hangat dan bersih.", "The third shard of Kalamurka's seal, given by the Thunder Eagle. Warm and clean."]],
  tombakCahaya:   ["tombak", "#fff3b0", "#c9a23a", ["Tombak yang ditempa dari sinar pertama Mustika Kencana. Satu-satunya senjata yang melukai bayang Kalamurka.", "A spear forged from the first light of the Kencana Gem. The only weapon that can wound Kalamurka's shadow."]],
  mahkotaKala:    ["mahkota", "#3a2c48", "#c9a23a", ["Mahkota hitam Prabu Kalamurka. Kini hanya logam dingin, tanpa bisikan.", "King Kalamurka's black crown. Now only cold metal, without whispers."]],
  // --- barang misi (dunia 1-6) ---
  kantong:        ["kantong", "#c9a26b", "#7a5a30", ["Kantong uang warga yang dicuri tuyul. Masih berbunyi gemerincing.", "Villagers' coin pouches stolen by tuyul. They still jingle."]],
  sisik:          ["sisik", "#9cc46a", "#4f7a2a", ["Sisik buaya rawa yang keras seperti kulit kayu.", "A swamp crocodile scale, hard as bark."]],
  daunSambiloto:  ["daun", "#5ad17a", "#2a7a40", ["Daun pahit bahan jamu. Pahitnya menyembuhkan.", "A bitter leaf for herbal tonics. Its bitterness heals."]],
  taring:         ["taring", "#f2ead8", "#b8ab8a", ["Taring babi hutan. Ki Lurah membutuhkannya untuk pagar desa.", "A wild boar tusk. Ki Lurah needs them for the village fence."]],
  kristalKabut:   ["kristal", "#c9d6ff", "#7f8fc9", ["Kristal yang terbentuk dari kabut beracun. Dingin dan berasap tipis.", "A crystal formed from poisonous mist. Cold, with a faint haze."]],
  taringUlar:     ["taring", "#e9e2c8", "#8a7f5a", ["Taring ular berbisa. Mbak Sari meraciknya menjadi penawar.", "A venomous snake fang. Mbak Sari brews it into an antidote."]],
  cakarKumbang:   ["cakar", "#8d8894", "#4a4652", ["Cakar macan kumbang yang tajam dan hitam.", "A sharp, black panther claw."]],
  mutiara:        ["mutiara", "#ffe6f0", "#d98aa8", ["Mutiara yang berpendar lembut dari Pantai Segara.", "A softly glowing pearl from the Segara coast."]],
  kerangLaut:     ["kerang", "#7fe3ff", "#2f8aa8", ["Kerang laut yang bercahaya di malam hari.", "A sea shell that glows at night."]],
  koinBajak:      ["koin", "#f4b942", "#9a6a12", ["Koin emas bergambar tengkorak, milik awak kapal bajak laut.", "A gold coin stamped with a skull, from the pirate crew."]],
  intiArca:       ["inti", "#b88cff", "#5d3f99", ["Inti batu yang menggerakkan arca penjaga. Masih berdenyut pelan.", "The stone core that moves the guardian statues. It still pulses faintly."]],
  pecahanArca:    ["serpih", "#a7a2b5", "#5f5a6e", ["Pecahan arca tua berukir halus.", "A finely carved shard of an old statue."]],
  buluElang:      ["bulu", "#d9b47a", "#8a6a3a", ["Bulu elang batu, kaku dan berat seperti lempeng tipis.", "A stone eagle feather, stiff and heavy like a thin slab."]],
  sisikApi:       ["sisik", "#ff7b39", "#a8361a", ["Sisik yang masih panas dari makhluk kawah.", "A scale still hot from a crater creature."]],
  ekorTikus:      ["ekor", "#c99a8a", "#7a5a50", ["Ekor tikus sawah. Bukti hama sudah diusir.", "A rice-field rat tail. Proof the pests were driven off."]],
  tulangTua:      ["tulang", "#e9e2c8", "#9a9070", ["Tulang tua dari makam keramat.", "An old bone from the sacred graves."]],
  serpihBayang:   ["serpih", "#8a5ad0", "#3d2266", ["Serpih bayangan beku yang merembes dari Negeri Bayang.", "A frozen shard of shadow seeping from the Shadow Realm."]],
  sisikListrik:   ["sisik", "#ffe066", "#b8901a", ["Sisik yang memercikkan listrik kecil saat disentuh.", "A scale that sparks with tiny bolts when touched."]],
  intiAngin:      ["inti", "#9fd8ff", "#3f86b8", ["Pusaran angin kecil yang terkurung dalam bola kaca.", "A tiny whirlwind trapped in a glass orb."]],
  lencanaBayang:  ["lencana", "#5d5070", "#c9a23a", ["Lencana prajurit bayang: mahkota bertanduk yang melilit mustika retak.", "A shadow soldier's badge: a horned crown coiled around a cracked gem."]],
  debuLelembut:   ["debu", "#d9c8ff", "#8a74c9", ["Debu berkilau yang tertinggal saat lelembut lenyap.", "Glittering dust left behind when a wraith vanishes."]],
  mutiaraHitam:   ["mutiara", "#3a3048", "#8a7aa8", ["Mutiara hitam dari laut dalam. Memantulkan cahaya ungu.", "A black pearl from the deep sea. It reflects violet light."]],
  kainBayang:     ["kain", "#2b1a40", "#6a4a90", ["Kain hitam yang terasa dingin, ditenun dari bayangan.", "A cold black cloth, woven from shadow."]],
  kompasLaut:     ["kompas", "#c9a26b", "#2f8aa8", ["Kompas tua yang jarumnya selalu menunjuk ke laut.", "An old compass whose needle always points to the sea."]],
  // --- barang misi (Benang Sepi) ---
  kendiSuara:     ["kendi", "#c9784a", "#6e3a20", ["Kendi tanah liat berisi suara curian. Bergetar seperti ada yang mengetuk dari dalam.", "A clay jar holding a stolen voice. It trembles as if someone knocks from inside."]],
  simpulCandi:    ["simpul", "#3a3048", "#9a8ab8", ["Simpul benang hitam yang mengikat gema di Sumur Candi.", "A black thread knot binding the echoes of the Temple Well."]],
  simpulMercu:    ["simpul", "#3a3048", "#ffd36b", ["Simpul benang hitam dari puncak mercusuar.", "A black thread knot from the lighthouse top."]],
  simpulTaman:    ["simpul", "#3a3048", "#7fd67a", ["Simpul benang hitam yang membelit Taman Gantung.", "A black thread knot that wound through the Hanging Garden."]],
  simpulPustaka:  ["simpul", "#3a3048", "#e8c9a0", ["Simpul benang hitam dari rak-rak Pustaka Kala.", "A black thread knot from the shelves of the Kala Library."]],
  suraiKuda:      ["surai", "#f0ede4", "#a89f88", ["Surai kuda liar sabana yang halus dan panjang.", "Long, soft mane hair from a wild savanna horse."]],
  pecahanTugu:    ["serpih", "#c9b48a", "#7a6640", ["Pecahan tugu batu yang dulu bisa bernyanyi.", "A shard of a stone pillar that once could sing."]],
  benangPutus:    ["benang", "#2b2236", "#c9b8e8", ["Benang hitam Dalang Sepi yang sudah putus. Tak lagi menarik apa-apa.", "A severed thread of the Silent Puppeteer. It no longer pulls anything."]],
  suteraLaba:     ["kain", "#f4f4ff", "#b8b8d8", ["Sutera laba-laba raksasa, kuat dan berkilau.", "Giant spider silk, strong and shining."]],
  sayapKalong:    ["sayap", "#5a4a5e", "#2e2432", ["Selaput sayap kalong yang tipis seperti kertas minyak.", "A fruit bat wing membrane, thin as oiled paper."]],
  kristalEs:      ["kristal", "#bfefff", "#5fb8d8", ["Kristal es yang tidak meleleh, bahkan di tangan.", "An ice crystal that won't melt, even in your hand."]],
  tanduKambing:   ["tanduk", "#d8c8a8", "#8a7450", ["Tanduk kambing gunung yang melingkar.", "A curled mountain goat horn."]],
  serpihKelir:    ["serpih", "#dff4ff", "#7fb8d8", ["Serpih es dari Kelir Beku. Di dalamnya, bayangan kecil masih bergerak.", "An ice shard from the Frozen Screen. Inside, a tiny shadow still moves."]],
  // --- benda cerita yang dulu hanya ada di teks (masuk Tas saat dibutuhkan) ---
  pisauKirana:    ["pisau", "#d8dde4", "#7a5a30", ["Pisau berburu milik Kirana. Gagangnya diukir burung enggang.", "Kirana's hunting knife. Its handle is carved with a hornbill."]],
  benangHitam:    ["benang", "#1a1424", "#8a6ab8", ["Benang hitam yang tertinggal setelah Juragan Topeng kalah. Bukan benang biasa.", "A black thread left behind after the Mask Smuggler fell. No ordinary thread."]],
  taliPenenang:   ["tali", "#e8dcc0", "#9a8458", ["Tali yang dipilin dari surai kuda. Kuda yang gelisah menjadi tenang karenanya.", "A rope twisted from horse mane. Restless horses calm down because of it."]],
  sisikPutih:     ["sisik", "#f4f8f4", "#a8c4b0", ["Sisik putih dari batu sesaji di sarang Buaya Putih.", "A white scale from the offering stone at the White Crocodile's lair."]],
  buluMacan:      ["surai", "#f8f4ec", "#3a3430", ["Seberkas bulu putih bergaris hitam milik Macan Putih.", "A tuft of the White Tiger's black-striped white fur."]],
  lembarTembang:  ["lembar", "#f2e6c8", "#8a5a30", ["Tembang Asri, ditulis lengkap oleh Nyi Merdu beserta catatan guru-gurunya.", "The Song of Asri, written out in full by Nyi Merdu with her teachers' notes."]],
};
const NAMA_BENDA_BARU = {
  pisauKirana: ["Pisau berburu Kirana", "Kirana's hunting knife"], benangHitam: ["Benang hitam", "Black thread"],
  taliPenenang: ["Tali penenang", "Calming rope"], sisikPutih: ["Sisik putih", "White scale"],
  buluMacan: ["Bulu Macan Putih", "White Tiger fur"], lembarTembang: ["Lembar Tembang Asri", "Song of Asri sheet"],
};
TEKS.id["h.tas"] = "Tas (B)"; TEKS.en["h.tas"] = "Bag (B)";
for (const [k, [id, en]] of Object.entries(NAMA_BENDA_BARU)) { TEKS.id["item." + k] = id; TEKS.en["item." + k] = en; }
const PUSAKA = ["mustikaBumi", "mustikaTirta", "mustikaBayu", "sisikNaga", "batuPelangi", "segelBumi", "segelSegara", "mustikaKencana", "segelAwan", "tombakCahaya", "mahkotaKala"];
const isPusaka = (id) => PUSAKA.includes(id);
const namaBenda = (id) => { const k = "item." + id; return TEKS.id[k] ? t(k) : id; };

// ---------- Langkah "serahkan": kunci = "bab-ep-npc" ----------
// benda: yang harus dipilih dari Tas. tunjuk: kata kerjanya "tunjukkan" (benda pusaka tak pernah hilang).
const SERAHKAN_CERITA = {
  "1-9-resi": { benda: ["mustikaBumi"], tunjuk: true },
  "2-2-tirto": { benda: ["kristalKabut"] },
  "2-7-jala": { benda: ["kantong"] },
  "3-4-sari": { benda: ["taringUlar"] },
  "3-5-laras": { benda: ["mutiara"], tunjuk: true },
  "3-10-laras": { benda: ["sisikNaga"] },
  "4-1-laras": { benda: ["sisikNaga"], tunjuk: true },
  "4-3-laras": { benda: ["mutiara"] },
  "4-5-bahar": { benda: ["koinBajak"], tunjuk: true },
  "4-10-laras": { benda: ["batuPelangi"] },
  "5-4-gora": { benda: ["intiArca", "buluElang"] },
  "5-6-kirana": { benda: ["pisauKirana"] },
  "6-3-parmin": { benda: ["ekorTikus"] },
  "6-4-joko": { benda: ["serpihBayang"] },
  "6-10-juru": { benda: ["segelBumi"], tunjuk: true },
  "7-3-wulan": { benda: ["mutiara"] },
  "8-3-bujang": { benda: ["intiAngin"] },
  "8-5-gora": { benda: ["buluElang"] },
  "8-10-juru": { benda: ["segelBumi", "segelSegara", "segelAwan"] },
  "9-4-cahya": { benda: ["serpihBayang"] },
  "9-5-sekar": { benda: ["lencanaBayang"], tunjuk: true },
  "10-6-cahya": { benda: ["serpihBayang"] },
  "11-10-mei": { benda: ["benangHitam"], tunjuk: true },
  "13-6-inaSeli": { benda: ["suraiKuda"] },
  "13-7-lewa": { benda: ["taliPenenang"] },
  "14-7-inaSeli": { benda: ["benangPutus", "pecahanTugu"] },
  "15-6-inai": { benda: ["suteraLaba"] },
  "16-5-saka": { benda: ["sayapKalong"] },
  "17-5-tenggo": { benda: ["tanduKambing"] },
  "17-6-embun": { benda: ["kristalEs"] },
  "19-7-embun": { benda: ["benangPutus"] },
};
// kisah bos: langkah "Bawa ... kepada" (id kisah → benda)
const SERAHKAN_KISAH = { buayaPutih: "sisikPutih", macanPutih: "buluMacan", dalangSepi: "lembarTembang" };

// Pasang data serahkan ke langkah cerita & kisah, hitung jumlah, tandai barang kumpulan yang disimpan
(function pasangSerahkan() {
  // satu episode bisa punya dua percakapan dengan NPC yang sama (bertemu, lalu menyerahkan): pakai yang terakhir
  const terakhir = {};
  CERITA.forEach((l, i) => { if (l.tipe === "bicara") terakhir[nomorBab(l) + "-" + l.ep + "-" + l.npc] = i; });
  CERITA.forEach((l, i) => {
    if (l.tipe !== "bicara") return;
    const kunci = nomorBab(l) + "-" + l.ep + "-" + l.npc, d = SERAHKAN_CERITA[kunci];
    if (!d || terakhir[kunci] !== i) return;
    l.serahkan = d.benda.map((id) => {
      // barang kumpulan sebelumnya di bab yang sama → jumlahnya ikut, & tidak dihabiskan saat terkumpul
      let jumlah = 1;
      for (let j = i - 1; j >= 0 && CERITA[j].bab === l.bab; j--) {
        const c = CERITA[j];
        if (c.tipe === "collect" && c.item === id) { jumlah = c.need; c.simpan = true; break; }
      }
      return { id, jumlah: isPusaka(id) ? 1 : jumlah };
    });
    l.tunjuk = !!d.tunjuk;
  });
  for (const k of KISAH) {
    const id = SERAHKAN_KISAH[k.id]; if (!id) continue;
    const L = k.langkah.find((x) => x.tipe === "bicara" && /^(Bawa|Serahkan|Berikan)/.test(x.tujuan[0]));
    if (L) { L.serahkan = [{ id, jumlah: 1 }]; L.tunjuk = false; }
  }
})();

// Pastikan benda untuk langkah serahkan yang sedang berjalan ada di Tas (benda cerita / save lama)
function pastikanBenda(daftar) {
  if (!daftar || !S) return;
  for (const b of daftar) {
    if ((S.items[b.id] || 0) >= b.jumlah) continue;
    S.items[b.id] = b.jumlah;
    if (!isPusaka(b.id) && !(CERITA.some((c) => c.tipe === "collect" && c.item === b.id))) notifItem("🎒 " + Lx(["Masuk Tas: ", "Added to Bag: "]) + namaBenda(b.id));
    saveSoon();
  }
}
function langkahSerahAktif() {
  const l = langkahCerita();
  return l && l.serahkan && S.cerita.serah !== S.cerita.idx ? l : null;
}
function pastikanSemuaBenda() {
  if (!S) return;
  const l = langkahSerahAktif(); if (l) pastikanBenda(l.serahkan);
  if (typeof kisahAktif === "function") for (const k of kisahAktif()) { const L = langkahKisah(k); if (L && L.serahkan && !dataKisah()[k.id].serah) pastikanBenda(L.serahkan); }
}

// ---------- Gambar ikon benda (kanvas; 20 satuan = ukuran s) ----------
function jalurBintang(c, n, r1, r2, rot = 0) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + (i * Math.PI) / n; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }
const IKON_BENDA = {
  mustika(c, w, w2) {
    const g = c.createRadialGradient(-2, -3, 1, 0, 0, 9); g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, w); g.addColorStop(1, w2);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -9); c.lineTo(8, -3); c.lineTo(5, 8); c.lineTo(-5, 8); c.lineTo(-8, -3); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-8, -3); c.lineTo(8, -3); c.moveTo(0, -9); c.lineTo(-3, -3); c.lineTo(0, 8); c.lineTo(3, -3); c.closePath(); c.stroke();
  },
  sisik(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(9, -7, 7.5, 2); c.quadraticCurveTo(5, 9, 0, 10); c.quadraticCurveTo(-5, 9, -7.5, 2); c.quadraticCurveTo(-9, -7, 0, -9); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5.5, -2); c.quadraticCurveTo(0, 2, 5.5, -2); c.moveTo(-4, 3.5); c.quadraticCurveTo(0, 7, 4, 3.5); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.45)"; c.beginPath(); c.ellipse(-2.5, -5, 2, 1.2, -0.5, 0, 6.28); c.fill();
  },
  pelangi(c) {
    const war = ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#748ffc", "#da77f2"];
    c.save(); c.beginPath(); c.ellipse(0, 0, 8.5, 9.5, 0, 0, 6.28); c.clip();
    war.forEach((w, i) => { c.fillStyle = w; c.fillRect(-10, -10 + i * 20 / 7, 20, 20 / 7 + 0.5); });
    c.restore(); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 8.5, 9.5, 0, 0, 6.28); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.ellipse(-3, -5, 2.2, 1.3, -0.5, 0, 6.28); c.fill();
  },
  segel(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-8, -6); c.lineTo(2, -9); c.lineTo(8, -2); c.lineTo(6, 8); c.lineTo(-3, 9); c.lineTo(-9, 3); c.closePath(); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 4.2, 0, 6.28); c.moveTo(0, -4.2); c.lineTo(0, 4.2); c.moveTo(-4.2, 0); c.lineTo(4.2, 0); c.stroke();
    c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 1; c.beginPath(); c.moveTo(2, -9); c.lineTo(0, -4); c.stroke();
  },
  tombak(c, w, w2) {
    c.strokeStyle = w2; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath(); c.moveTo(-8, 9); c.lineTo(4, -3); c.stroke();
    c.fillStyle = w; c.beginPath(); c.moveTo(9, -9); c.lineTo(5.5, 0); c.lineTo(3, -3); c.lineTo(0, -5.5); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,250,200,0.55)"; c.beginPath(); c.arc(6, -6, 4.5, 0, 6.28); c.fill();
  },
  mahkota(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-9, 7); c.lineTo(-9, -3); c.lineTo(-5, 1); c.lineTo(-3, -8); c.lineTo(0, 0); c.lineTo(3, -8); c.lineTo(5, 1); c.lineTo(9, -3); c.lineTo(9, 7); c.closePath(); c.fill();
    c.fillStyle = w2; c.fillRect(-9, 4, 18, 3); c.beginPath(); c.arc(0, 2.5, 1.8, 0, 6.28); c.fill();
    c.fillStyle = "#c0392b"; c.beginPath(); c.arc(0, 2.5, 1, 0, 6.28); c.fill();
  },
  kantong(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-3, -5); c.quadraticCurveTo(-10, 0, -8, 6); c.quadraticCurveTo(0, 11, 8, 6); c.quadraticCurveTo(10, 0, 3, -5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-3, -5); c.lineTo(-5, -9); c.lineTo(5, -9); c.lineTo(3, -5); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4, -5); c.lineTo(4, -5); c.stroke();
    c.fillStyle = "#f4b942"; c.beginPath(); c.arc(0, 2, 2.2, 0, 6.28); c.fill();
  },
  daun(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-8, 8); c.quadraticCurveTo(-8, -6, 8, -8); c.quadraticCurveTo(7, 6, -8, 8); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, 8); c.lineTo(5, -5); c.moveTo(-3, 3); c.lineTo(-3, -2); c.moveTo(0, 0); c.lineTo(3, 1); c.stroke();
  },
  taring(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-7, -8); c.quadraticCurveTo(9, -7, 5, 10); c.quadraticCurveTo(2, 1, -5, -2); c.closePath(); c.fill();
    c.fillStyle = w2; c.beginPath(); c.moveTo(-7, -8); c.lineTo(-2, -8.5); c.lineTo(-4, -3); c.lineTo(-5, -2); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(1, -5, 1.5, 6);
  },
  kristal(c, w, w2) {
    const k = (x, h, wd) => { c.beginPath(); c.moveTo(x, 9); c.lineTo(x - wd, 9 - h * 0.25); c.lineTo(x - wd, 9 - h * 0.8); c.lineTo(x, 9 - h); c.lineTo(x + wd, 9 - h * 0.8); c.lineTo(x + wd, 9 - h * 0.25); c.closePath(); c.fill(); };
    c.fillStyle = w2; k(-5, 11, 2.6); k(5, 13, 2.6); c.fillStyle = w; k(0, 18, 3.4);
    c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(-1.2, -6, 1.2, 9);
  },
  cakar(c, w, w2) {
    c.fillStyle = w2; c.beginPath(); c.ellipse(0, 5, 7, 4.5, 0, 0, 6.28); c.fill();
    c.fillStyle = w; for (const dx of [-5, 0, 5]) { c.beginPath(); c.moveTo(dx - 2, 3); c.quadraticCurveTo(dx - 1, -6, dx + 2.5, -9); c.quadraticCurveTo(dx + 1, -3, dx + 2, 3); c.closePath(); c.fill(); }
  },
  mutiara(c, w, w2) {
    const g = c.createRadialGradient(-2.5, -2.5, 0.5, 0, 0, 8); g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, w); g.addColorStop(1, w2);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 7.5, 0, 6.28); c.fill();
    c.fillStyle = "rgba(255,255,255,0.75)"; c.beginPath(); c.ellipse(-3, -3.5, 2, 1.2, -0.6, 0, 6.28); c.fill();
  },
  kerang(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(0, 9); c.lineTo(-9, -1); c.quadraticCurveTo(0, -12, 9, -1); c.closePath(); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.1; c.beginPath(); for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { c.moveTo(0, 9); c.lineTo(Math.sin(a) * 9, -1 - Math.cos(a) * 6); } c.stroke();
  },
  koin(c, w, w2) {
    c.fillStyle = w2; c.beginPath(); c.arc(0.8, 0.8, 8, 0, 6.28); c.fill();
    c.fillStyle = w; c.beginPath(); c.arc(0, 0, 8, 0, 6.28); c.fill();
    c.fillStyle = w2; c.beginPath(); c.arc(0, -1, 2.8, 0, 6.28); c.fill(); c.fillRect(-2.2, 1, 4.4, 2.5);
    c.fillStyle = w; c.fillRect(-1.6, -1.6, 1.2, 1.2); c.fillRect(0.4, -1.6, 1.2, 1.2);
  },
  inti(c, w, w2) {
    const g = c.createRadialGradient(0, 0, 1, 0, 0, 9); g.addColorStop(0, "#ffffff"); g.addColorStop(0.4, w); g.addColorStop(1, w2);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 8, 0, 6.28); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 8.5, 3, 0.5, 0, 6.28); c.stroke();
  },
  serpih(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-2, -9); c.lineTo(6, -4); c.lineTo(8, 4); c.lineTo(1, 9); c.lineTo(-7, 5); c.lineTo(-5, -2); c.closePath(); c.fill();
    c.fillStyle = w2; c.beginPath(); c.moveTo(-2, -9); c.lineTo(1, 0); c.lineTo(1, 9); c.lineTo(-7, 5); c.lineTo(-5, -2); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,0.45)"; c.beginPath(); c.moveTo(1, -5); c.lineTo(4, -3); c.lineTo(2, 1); c.closePath(); c.fill();
  },
  bulu(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-7, 9); c.quadraticCurveTo(-8, -4, 7, -9); c.quadraticCurveTo(5, 4, -7, 9); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, 10); c.quadraticCurveTo(-2, 0, 6, -8); c.stroke();
    c.beginPath(); for (let i = 0; i < 4; i++) { const x = -4 + i * 2.6, y = 4 - i * 3; c.moveTo(x, y); c.lineTo(x + 3.5, y + 1); } c.stroke();
  },
  ekor(c, w, w2) {
    c.strokeStyle = w; c.lineWidth = 2.6; c.lineCap = "round"; c.beginPath(); c.moveTo(-7, 7); c.bezierCurveTo(-9, -6, 6, 6, 6, -4); c.quadraticCurveTo(6, -8, 3, -8); c.stroke();
    c.fillStyle = w2; c.beginPath(); c.arc(-7, 7, 2.6, 0, 6.28); c.fill();
  },
  tulang(c, w, w2) {
    c.strokeStyle = w; c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); c.moveTo(-5, 5); c.lineTo(5, -5); c.stroke();
    c.fillStyle = w; for (const [x, y] of [[-7, 4], [-4, 7], [7, -4], [4, -7]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 6.28); c.fill(); }
    c.strokeStyle = w2; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-3, 4); c.lineTo(4, -3); c.stroke();
  },
  lencana(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(0, -9); c.lineTo(8, -5); c.lineTo(7, 4); c.lineTo(0, 9); c.lineTo(-7, 4); c.lineTo(-8, -5); c.closePath(); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = w2; c.beginPath(); c.moveTo(-4, 1); c.lineTo(-4, -4); c.lineTo(-2, -2); c.lineTo(0, -5); c.lineTo(2, -2); c.lineTo(4, -4); c.lineTo(4, 1); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, 4, 1.8, 0, 6.28); c.fill();
  },
  debu(c, w, w2) {
    c.fillStyle = "rgba(255,255,255,0.25)"; c.beginPath(); c.moveTo(-5, -4); c.lineTo(5, -4); c.lineTo(6, 8); c.quadraticCurveTo(0, 10, -6, 8); c.closePath(); c.fill();
    c.fillStyle = w2; c.beginPath(); c.moveTo(-5.5, 2); c.lineTo(5.5, 2); c.lineTo(6, 8); c.quadraticCurveTo(0, 10, -6, 8); c.closePath(); c.fill();
    c.fillStyle = "#c9a26b"; c.fillRect(-4, -8, 8, 4);
    c.fillStyle = w; jalurBintang(c, 4, 3.2, 1.1); c.save(); c.translate(0, 0); c.fill(); c.restore();
    c.save(); c.translate(5, -7); jalurBintang(c, 4, 2.4, 0.8); c.fill(); c.restore();
  },
  kain(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-9, -6); c.quadraticCurveTo(0, -9, 9, -6); c.lineTo(8, 7); c.quadraticCurveTo(0, 4, -8, 8); c.closePath(); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5, -6); c.quadraticCurveTo(-3, 0, -5, 7); c.moveTo(2, -7); c.quadraticCurveTo(4, 0, 2, 5); c.stroke();
  },
  kompas(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.arc(0, 0, 8.5, 0, 6.28); c.fill();
    c.fillStyle = "#f4ead0"; c.beginPath(); c.arc(0, 0, 6.5, 0, 6.28); c.fill();
    c.fillStyle = "#c0392b"; c.beginPath(); c.moveTo(0, -5.5); c.lineTo(2, 0); c.lineTo(-2, 0); c.closePath(); c.fill();
    c.fillStyle = w2; c.beginPath(); c.moveTo(0, 5.5); c.lineTo(2, 0); c.lineTo(-2, 0); c.closePath(); c.fill();
  },
  kendi(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-3, -7); c.lineTo(3, -7); c.lineTo(2.5, -4); c.quadraticCurveTo(9, -1, 7, 5); c.quadraticCurveTo(4, 10, 0, 10); c.quadraticCurveTo(-4, 10, -7, 5); c.quadraticCurveTo(-9, -1, -2.5, -4); c.closePath(); c.fill();
    c.fillStyle = w2; c.fillRect(-4, -9, 8, 2.4); c.strokeStyle = w2; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(0, 4, 6, 2); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.arc(10, -6, 2, 2.2, 4.4); c.arc(10, -6, 4, 2.4, 4.2); c.stroke();
  },
  simpul(c, w, w2) {   // benang hitam bergaris warna tempat asalnya, supaya terlihat di latar gelap
    c.strokeStyle = w2; c.lineWidth = 3.4; c.lineCap = "round";
    c.beginPath(); c.ellipse(-3, 0, 4.5, 6, 0.6, 0, 6.28); c.stroke(); c.beginPath(); c.ellipse(3, 0, 4.5, 6, -0.6, 0, 6.28); c.stroke();
    c.beginPath(); c.moveTo(-1, 5); c.lineTo(-6, 10); c.moveTo(1, 5); c.lineTo(6, 10); c.stroke();
    c.strokeStyle = w; c.lineWidth = 1.6; c.lineCap = "round";
    c.beginPath(); c.ellipse(-3, 0, 4.5, 6, 0.6, 0, 6.28); c.stroke(); c.beginPath(); c.ellipse(3, 0, 4.5, 6, -0.6, 0, 6.28); c.stroke();
    c.beginPath(); c.moveTo(-1, 5); c.lineTo(-6, 10); c.moveTo(1, 5); c.lineTo(6, 10); c.stroke();
    c.fillStyle = w2; c.beginPath(); c.arc(0, 0, 2.2, 0, 6.28); c.fill();
  },
  surai(c, w, w2) {
    c.strokeStyle = w; c.lineWidth = 2; c.lineCap = "round";
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 1.6, -8); c.bezierCurveTo(i * 2 + 5, -2, i * 2 - 5, 3, i * 2.2 + 2, 9); c.stroke(); }
    c.fillStyle = w2; c.fillRect(-5, -9.5, 10, 3);
  },
  benang(c, w, w2) {
    c.fillStyle = "#c9a26b"; c.fillRect(-6, -8, 12, 2.5); c.fillRect(-6, 5.5, 12, 2.5);
    c.fillStyle = w; c.fillRect(-4.5, -5.5, 9, 11);
    c.strokeStyle = w2; c.lineWidth = 0.8; c.beginPath(); for (let y = -4.5; y < 5; y += 2) { c.moveTo(-4.5, y); c.lineTo(4.5, y + 1); } c.stroke();
    c.strokeStyle = w; c.lineWidth = 1.3; c.beginPath(); c.moveTo(4.5, 2); c.quadraticCurveTo(9, 4, 7, 9); c.stroke();
  },
  sayap(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(-9, -6); c.lineTo(9, -7); c.lineTo(6, -1); c.quadraticCurveTo(4, 2, 2, 1); c.quadraticCurveTo(1, 6, -2, 4); c.quadraticCurveTo(-4, 9, -7, 5); c.closePath(); c.fill();
    c.strokeStyle = w2; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-9, -6); c.lineTo(2, 1); c.moveTo(-9, -6); c.lineTo(-2, 4); c.moveTo(-9, -6); c.lineTo(6, -1); c.stroke();
  },
  tanduk(c, w, w2) {
    c.strokeStyle = w; c.lineWidth = 3.6; c.lineCap = "round"; c.beginPath(); c.moveTo(-6, 8); c.bezierCurveTo(-10, -6, 8, -10, 7, 0); c.quadraticCurveTo(6, 5, 1, 3); c.stroke();
    c.strokeStyle = w2; c.lineWidth = 0.9; c.beginPath(); for (const [x, y] of [[-7, 3], [-6, -2], [-2, -5], [3, -5]]) { c.moveTo(x - 1.5, y - 1); c.lineTo(x + 1.5, y + 1); } c.stroke();
  },
  pisau(c, w, w2) {
    c.fillStyle = w; c.beginPath(); c.moveTo(9, -9); c.quadraticCurveTo(5, 0, -1, 3); c.lineTo(-3, 1); c.quadraticCurveTo(2, -4, 9, -9); c.fill();
    c.fillStyle = w2; c.save(); c.translate(-4, 4); c.rotate(-0.75); c.fillRect(-2, -1.6, 9, 3.2); c.restore();
    c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(-7.5, 7.5, 1.6, 0, 6.28); c.fill();
  },
  tali(c, w, w2) {
    c.strokeStyle = w; c.lineWidth = 2.4;
    for (const r of [7.5, 5, 2.5]) { c.beginPath(); c.arc(0, 0, r, 0, 6.28); c.stroke(); }
    c.strokeStyle = w2; c.lineWidth = 0.8; c.setLineDash([1.5, 1.5]); c.beginPath(); c.arc(0, 0, 7.5, 0, 6.28); c.stroke(); c.setLineDash([]);
    c.strokeStyle = w; c.lineWidth = 2.4; c.beginPath(); c.moveTo(7.5, 0); c.quadraticCurveTo(10, 6, 6, 9); c.stroke();
  },
  lembar(c, w, w2) {
    c.fillStyle = w; c.fillRect(-6, -8, 12, 16);
    c.fillStyle = w2; c.beginPath(); c.ellipse(0, -8, 7.5, 1.8, 0, 0, 6.28); c.fill(); c.beginPath(); c.ellipse(0, 8, 7.5, 1.8, 0, 0, 6.28); c.fill();
    c.strokeStyle = "rgba(90,60,30,0.7)"; c.lineWidth = 0.9; c.beginPath(); for (let y = -4; y <= 4; y += 2.6) { c.moveTo(-4, y); c.lineTo(4, y); } c.stroke();
    c.fillStyle = "#5a3a1a"; c.beginPath(); c.arc(3, 4, 1, 0, 6.28); c.arc(-1, 1.4, 1, 0, 6.28); c.fill();
  },
  umum(c, w) {   // barang tanpa data: permata seperti dulu
    c.fillStyle = w; c.beginPath(); c.moveTo(0, -9); c.lineTo(7, 0); c.lineTo(0, 9); c.lineTo(-7, 0); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(-2, -5, 2, 4);
  },
};
function gambarBenda(c, id, x, y, s) {
  const d = BENDA[id] || ["umum", (typeof WARNA_BARANG !== "undefined" && WARNA_BARANG[id]) || "#f4b942", "#000"];
  c.save(); c.translate(x, y); c.scale(s / 20, s / 20);
  c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 0; c.shadowOffsetY = 1.2; c.shadowOffsetX = 0.6;
  try { (IKON_BENDA[d[0]] || IKON_BENDA.umum)(c, d[1], d[2]); } finally { c.restore(); }
}

// ---------- Wujud di dunia: pickup barang misi pakai ikon yang sama ----------
{
  const asliPickup = drawPickup;
  drawPickup = function (k, time) {
    if (k.kind === "coin" || k.kind === "jamu" || (typeof GAMBAR_PICKUP !== "undefined" && GAMBAR_PICKUP[k.kind]) || !(BENDA[k.kind] || (typeof WARNA_BARANG !== "undefined" && WARNA_BARANG[k.kind]))) return asliPickup(k, time);
    const by = Math.sin(time * 5 + k.x) * 2 - 8, g = 0.5 + 0.5 * Math.sin(time * 6 + k.x);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(k.x, k.y, 7, 2.6, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = (BENDA[k.kind] || [0, "#f4b942"])[1]; ctx.globalAlpha = 0.18 + 0.18 * g; ctx.beginPath(); ctx.arc(k.x, k.y + by, 12, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1;
    gambarBenda(ctx, k.kind, k.x, k.y + by, 15);
    if (g > 0.85) { ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.save(); ctx.translate(k.x + 6, k.y + by - 7); jalurBintang(ctx, 4, 2.6, 0.7); ctx.fill(); ctx.restore(); }
  };
}

// ---------- Panel Tas ----------
let tasTab = "misi", tasDipilih = null, tasPilih = null, tasSalah = null;   // tasPilih: mode memilih benda (serahkan / pakai)
const tasMilik = () => Object.keys(S.items || {}).filter((id) => S.items[id] > 0 && (BENDA[id] || (typeof WARNA_BARANG !== "undefined" && WARNA_BARANG[id]) || TEKS.id["item." + id]));
const tasIsiMisi = () => tasMilik().filter((id) => !isPusaka(id));
const tasAda = () => !!S && tasMilik().length > 0;
const tasBaru = () => !!S && tasMilik().some((id) => !(S.tasKenal || {})[id]);
function kanvasBenda(id, px, redup) {
  const cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cv.height = Math.round(px * dpr); cv.style.width = cv.style.height = px + "px";
  const c = cv.getContext("2d"); c.scale(dpr, dpr);
  if (redup) { c.globalAlpha = 0.9; c.filter = "brightness(0) opacity(0.35)"; }
  gambarBenda(c, id, px / 2, px / 2, px * 0.78);
  return cv;
}
// Untuk apa benda ini dipakai sekarang (tujuan misi yang membutuhkannya)
function kegunaanBenda(id) {
  const hasil = [];
  const l = langkahCerita();
  if (l && ((l.tipe === "collect" && l.item === id) || (l.serahkan && l.serahkan.some((b) => b.id === id) && S.cerita.serah !== S.cerita.idx))) hasil.push(l.tujuan);
  else if (l && l.tipe === "teka" && l.id === "altar" && MUSTIKA.includes(id)) hasil.push(l.tujuan);
  if (typeof kisahAktif === "function") for (const k of kisahAktif()) { const L = langkahKisah(k); if (L && L.serahkan && L.serahkan.some((b) => b.id === id)) hasil.push("📜 " + Lx(L.tujuan)); }
  if (typeof SAMPINGAN !== "undefined") for (const q of SAMPINGAN) if (q.type === "collect" && q.item === id && sideState(q).status === "active") hasil.push(Lx(["Misi sampingan", "Side quest"]));
  if (typeof QUESTS !== "undefined") { const q = QUESTS[S.q.idx]; if (q && q.type === "collect" && q.item === id && S.q.status === "active") hasil.push(Lx(["Misi Ki Lurah", "Ki Lurah's quest"])); }
  return hasil;
}
function babPusaka(id) { const l = CERITA.find((c) => c.hadiah && c.hadiah.item === id); return l ? nomorBab(l) : 0; }

function bukaTas(pilih) {
  if (!S) return;
  if (mode === "pause") togglePause();
  pastikanSemuaBenda();
  tasPilih = pilih || null; tasDipilih = null; tasSalah = null;
  tasTab = "misi";
  if (tasPilih) tasTab = tasPilih.benda.some((b) => isPusaka(b.id)) && !tasPilih.benda.some((b) => !isPusaka(b.id)) ? "pusaka" : "misi";
  mode = "tas"; showUI(); isiPanelTas(); sfx.click();
}
function tutupTas(batal = true) {
  if (mode !== "tas") return;
  const p = tasPilih; tasPilih = null;
  mode = "play"; showUI();
  if (p && batal && p.batal) p.batal();
}
function isiPanelTas() {
  S.tasKenal = S.tasKenal || {};
  $("tasEyebrow").textContent = tasPilih ? (tasPilih.eyebrow || Lx(["Tas", "Bag"])) : Lx(["Tas Petualang", "Adventurer's Bag"]);
  $("tasJudul").textContent = tasPilih ? tasPilih.judul : Lx(["Barang bawaanmu", "What you carry"]);
  // tab
  document.querySelectorAll("#tasTab button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.tab === tasTab));
    b.textContent = b.dataset.tab === "misi" ? Lx(["Barang Misi", "Quest Items"]) : Lx(["Benda Pusaka", "Heirlooms"]);
  });
  // slot tujuan (mode pilih)
  const soket = $("tasSoket"); soket.innerHTML = ""; soket.hidden = !tasPilih;
  if (tasPilih) for (const b of tasPilih.benda) {
    const s = document.createElement("div"); s.className = "tas-soket" + (tasPilih.sudah.includes(b.id) ? " terisi" : "");
    if (tasPilih.sudah.includes(b.id)) s.appendChild(kanvasBenda(b.id, 30)); else s.textContent = "?";
    soket.appendChild(s);
  }
  // isi grid
  const grid = $("tasGrid"); grid.innerHTML = "";
  const daftar = tasTab === "misi" ? tasIsiMisi() : PUSAKA;
  for (const id of daftar) {
    const punya = (S.items[id] || 0) > 0;
    const b = document.createElement("button"); b.type = "button"; b.className = "tas-slot"; b.dataset.id = id;
    if (!punya) b.classList.add("kosong");
    if (punya && !S.tasKenal[id]) b.classList.add("baru");
    if (id === tasDipilih) b.classList.add("dipilih");
    if (tasPilih && tasPilih.sudah.includes(id)) b.classList.add("terpakai");
    b.appendChild(kanvasBenda(id, 40, !punya));
    if (punya && S.items[id] > 1) { const n = document.createElement("b"); n.textContent = "×" + S.items[id]; b.appendChild(n); }
    b.setAttribute("aria-label", punya ? namaBenda(id) : "???");
    b.addEventListener("click", () => klikSlotTas(id, punya));
    grid.appendChild(b);
  }
  if (!daftar.length) { const p = document.createElement("p"); p.className = "tas-kosong"; p.textContent = Lx(["Tasmu masih kosong. Barang misi yang kau pungut akan muncul di sini.", "Your bag is empty. Quest items you pick up will appear here."]); grid.appendChild(p); }
  isiDetailTas();
  for (const id of daftar) if ((S.items[id] || 0) > 0) S.tasKenal[id] = true;   // titik merah tampil sekali, lalu dianggap sudah dilihat
  hudTas();
  // tanda "baru" pada tab
  const baruMisi = tasIsiMisi().some((id) => !S.tasKenal[id]), baruPusaka = PUSAKA.some((id) => S.items[id] > 0 && !S.tasKenal[id]);
  document.querySelector('#tasTab [data-tab="misi"]').classList.toggle("ada-baru", baruMisi);
  document.querySelector('#tasTab [data-tab="pusaka"]').classList.toggle("ada-baru", baruPusaka);
}
function isiDetailTas() {
  const box = $("tasDetail"), id = tasDipilih;
  if (!id) {
    box.innerHTML = ""; const p = document.createElement("p"); p.className = "tas-petunjuk";
    p.textContent = tasPilih ? tasPilih.petunjuk : Lx(["Ketuk benda untuk melihat ceritanya.", "Tap an item to read its story."]);
    box.appendChild(p); return;
  }
  const punya = (S.items[id] || 0) > 0, d = BENDA[id];
  box.innerHTML = "";
  const kepala = document.createElement("div"); kepala.className = "tas-kepala";
  kepala.appendChild(kanvasBenda(id, 46, !punya));
  const judul = document.createElement("div");
  const h = document.createElement("b"); h.textContent = punya ? namaBenda(id) : "???";
  const sub = document.createElement("small");
  sub.textContent = isPusaka(id) ? (punya ? Lx(["Benda pusaka", "Heirloom"]) + (babPusaka(id) ? " · " + Lx(["Bab ", "Chapter "]) + babPusaka(id) : "") : Lx(["Belum ditemukan", "Not found yet"]))
    : Lx(["Barang misi", "Quest item"]) + " · ×" + (S.items[id] || 0);
  judul.append(h, sub); kepala.appendChild(judul); box.appendChild(kepala);
  const ket = document.createElement("p");
  ket.textContent = punya ? (d ? Lx(d[3]) : Lx(["Barang yang dibutuhkan untuk sebuah misi.", "An item needed for a quest."])) : Lx(["Benda pusaka ini akan kau temukan dalam perjalanan cerita.", "You will find this heirloom along the story."]);
  box.appendChild(ket);
  if (tasSalah) { const w = document.createElement("p"); w.className = "tas-salah"; w.textContent = tasSalah; box.insertBefore(w, box.firstChild); tasSalah = null; }
  const guna = punya ? kegunaanBenda(id) : [];
  if (guna.length) { const g = document.createElement("p"); g.className = "tas-guna"; g.textContent = "🎯 " + guna.join(" · "); box.appendChild(g); }
}
function klikSlotTas(id, punya) {
  if (punya) { S.tasKenal = S.tasKenal || {}; S.tasKenal[id] = true; }
  if (!tasPilih) { tasDipilih = id; sfx.click(); isiPanelTas(); hudTas(); return; }
  // mode pilih benda
  if (!punya) { sfx.hurt(); return; }
  const p = tasPilih, cocok = p.benda.find((b) => b.id === id);
  if (!cocok || p.sudah.includes(id)) {
    sfx.hurt(); tasDipilih = id; isiPanelTas();
    const el = document.querySelector(`#tasGrid [data-id="${id}"]`); if (el) { el.classList.remove("goyang"); void el.offsetWidth; el.classList.add("goyang"); }
    tasSalah = p.salah ? p.salah(id) : Lx(["Sepertinya bukan itu.", "That doesn't seem right."]);
    isiDetailTas(); return;
  }
  p.sudah.push(id); sfx.item(); tasDipilih = null;
  if (p.sudah.length < p.benda.length) { isiPanelTas(); return; }
  isiPanelTas();
  setTimeout(() => { if (mode !== "tas" || tasPilih !== p) return; tutupTas(false); p.lanjut(); }, 380);
}

// ---------- Serahkan ke NPC (langkah cerita & kisah) ----------
function mintaSerahkan(npc, daftar, tunjuk, lanjut) {
  pastikanBenda(daftar);
  const nama = npc.name;
  bukaTas({
    benda: daftar, sudah: [],
    eyebrow: Lx(["Tas · ", "Bag · "]) + nama,
    judul: tunjuk ? Lx([`Apa yang ingin kau tunjukkan kepada ${nama}?`, `What will you show ${nama}?`]) : Lx([`Apa yang ingin kau serahkan kepada ${nama}?`, `What will you give ${nama}?`]),
    petunjuk: daftar.length > 1 ? Lx([`Pilih ${daftar.length} benda yang dibutuhkan.`, `Choose the ${daftar.length} items needed.`]) : Lx(["Pilih benda yang tepat dari tasmu.", "Choose the right item from your bag."]),
    salah: (id) => Lx([`${nama}: "Bukan ${namaBenda(id).toLowerCase()} yang kucari."`, `${nama}: "That's not what I'm looking for."`]),
    lanjut: () => {
      // barang misi habis (yang ditunjukkan pun disimpan NPC); benda pusaka tetap di Tas
      for (const b of daftar) if (!isPusaka(b.id)) S.items[b.id] = Math.max(0, (S.items[b.id] || 0) - b.jumlah);
      notifItem((tunjuk ? "👁 " : "🎒 ") + daftar.map((b) => namaBenda(b.id) + (b.jumlah > 1 ? " ×" + b.jumlah : "")).join(", ") + Lx([tunjuk ? " ditunjukkan" : " diserahkan", tunjuk ? " shown" : " handed over"]));
      saveSoon(); lanjut();
    },
  });
}
{
  const asliCerita = ceritaBicara;
  ceritaBicara = function (npc) {
    const l = langkahCerita();
    if (l && l.tipe === "bicara" && l.npc === npc.id && l.serahkan && S.cerita.serah !== S.cerita.idx) {
      const idx = S.cerita.idx;
      mintaSerahkan(npc, l.serahkan, l.tunjuk, () => { S.cerita.serah = idx; asliCerita(npc); });
      return true;
    }
    return asliCerita(npc);
  };
  const asliKisah = kisahBicara;
  kisahBicara = function (npc, lanjutAsli) {
    if (S && !npc.kind && !npc.aktor && !ceritaPerluNpc(npc.id)) for (const k of kisahAktif()) {
      const L = langkahKisah(k), s = dataKisah()[k.id];
      if (L && L.tipe === "bicara" && L.npc === npc.id && L.serahkan && s.serah !== s.i) {
        const i = s.i;
        mintaSerahkan(npc, L.serahkan, false, () => { s.serah = i; asliKisah(npc, lanjutAsli); });
        return true;
      }
    }
    return asliKisah(npc, lanjutAsli);
  };
  const asliSelesai = selesaiLangkah;
  selesaiLangkah = function (putarTeks) { const r = asliSelesai(putarTeks); pastikanSemuaBenda(); return r; };
  const asliMaju = majuKisah;
  majuKisah = function (k) { const r = asliMaju(k); pastikanSemuaBenda(); return r; };
}

// ---------- Pakai benda di objek teka-teki: altar Kawah Geni ----------
{
  const asliAltar = TEKA_BICARA.altar;
  TEKA_BICARA.altar = function (n) {
    if (tekaSelesai("altar") || MUSTIKA.some((m) => !S.items[m])) return asliAltar(n);
    bukaTas({
      benda: MUSTIKA.map((id) => ({ id, jumlah: 1 })), sudah: [],
      eyebrow: Lx(["Tas · ", "Bag · "]) + n.name,
      judul: Lx(["Letakkan mustika di cekungan altar", "Place the gems in the altar's hollows"]),
      petunjuk: Lx(["Tiga cekungan: hijau, biru, dan putih. Pilih mustika yang cocok satu per satu.", "Three hollows: green, blue and white. Choose the matching gems one by one."]),
      salah: () => Lx(["Benda itu tidak muat di cekungan altar.", "That doesn't fit the altar's hollows."]),
      lanjut: () => selesaiTeka("altar"),
    });
  };
}

// ---------- Tombol HUD, tanda baru, tampilan ----------
function hudTas() {
  const b = $("btnTasHud"); if (!b || !S) return;
  const tampil = tasAda();
  if (b.classList.contains("hud-tutup") === tampil) b.classList.toggle("hud-tutup", !tampil);
  const baru = tasBaru(); b.querySelector(".pintas-poin").hidden = !baru;
  if (tampil && !S.tasKenalan) { S.tasKenalan = true; setTimeout(() => toast(Lx(["🎒 Barang misi kini tersimpan di Tas (tombol di kanan atas).", "🎒 Quest items are now kept in your Bag (button at top right)."]), true), 600); saveSoon(); }
}
{
  const asliRefresh = refreshHud;
  refreshHud = function (paksa) { asliRefresh(paksa); hudTas(); };
  const asliShow = showUI;
  showUI = function () { asliShow(); $("tasBox").hidden = mode !== "tas"; };
  const asliLengkapi = lengkapiSave;
  lengkapiSave = function () { asliLengkapi(); S.tasKenal = S.tasKenal || {}; };
}
$("btnTasHud").addEventListener("click", () => { if (mode === "play") bukaTas(); });
$("btnTasTutup").addEventListener("click", () => tutupTas(true));
$("tasBox").addEventListener("click", (e) => { if (e.target === e.currentTarget) tutupTas(true); });
document.querySelectorAll("#tasTab button").forEach((b) => b.addEventListener("click", () => { tasTab = b.dataset.tab; tasDipilih = null; sfx.click(); isiPanelTas(); }));
addEventListener("keydown", (e) => {
  if (mode === "tas" && (e.key === "Escape" || e.key.toLowerCase() === "b")) { e.preventDefault(); e.stopImmediatePropagation(); tutupTas(true); return; }
  if (mode === "play" && e.key.toLowerCase() === "b" && !e.ctrlKey && !e.metaKey && !e.altKey && tasAda() && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { e.preventDefault(); bukaTas(); }
}, true);
SAAT_MASUK_AREA.push(() => { pastikanSemuaBenda(); hudTas(); });

// ---------- Catatan pembaruan (Info) & tombol aksi ----------
AKSI_PESAN.bukaTas = () => { if (tasAda()) bukaTas(); else toast(Lx(["Tasmu masih kosong.", "Your bag is still empty."]), false); };
CATATAN_RILIS.unshift({
  versi: "0.10.2-beta", tanggal: ["4 Desember 2026", "December 4, 2026"],
  judul: ["Tas Petualang", "Adventurer's Bag"],
  baru: [
    ["Tas Petualang (tombol 🎒 di kanan atas, atau tombol B): semua barang misi dan benda pusaka kini punya wujud dan cerita sendiri.", "Adventurer's Bag (🎒 button at top right, or the B key): every quest item and heirloom now has its own look and story.", { aksi: "bukaTas", label: ["Buka Tas", "Open Bag"] }],
    ["Serahkan dan tunjukkan: saat misi meminta membawa sesuatu kepada seseorang, pilih benda yang tepat dari tasmu.", "Give and show: when a quest asks you to bring something to someone, choose the right item from your bag."],
    ["Altar Kawah Geni: letakkan ketiga mustika satu per satu dari tasmu.", "Crater altar: place the three gems one by one from your bag."],
  ],
  ubah: [
    ["Barang misi yang jatuh dari monster kini tampil sesuai wujudnya (sisik, taring, kristal, dan lainnya), bukan permata polos.", "Quest items dropped by monsters now look like what they are (scales, fangs, crystals and more), not plain gems."],
    ["Barang kumpulan tetap di tas sampai diserahkan kepada orang yang membutuhkannya.", "Collected items stay in your bag until you hand them to whoever needs them."],
  ],
  baik: [],
});
