// =====================================================================
// AWAL PERMAINAN YANG TENANG (10 menit pertama, v0.10.2)
// Hasil uji sebagai pemain baru: terlalu banyak yang datang sekaligus. Di sini:
//  - SATU JALUR: Latihan Ki Sabda → Ki Lurah (cerita). Selama latihan berjalan, misi
//    cerita disembunyikan dari kotak misi dan tanda "!" Ki Lurah tidak tampil. Ki Sabda
//    menutup latihan dengan menyuruh menemui Ki Lurah (config.js).
//  - Misi panduan lain (warung, tukang pahat, ramuan penawar) baru DISARANKAN setelah
//    pemain melewati pertarungan pertama di luar desa, dan diurutkan di bawah cerita
//    utama. Pemain tetap bisa mengambilnya lebih dulu dengan bicara ke NPC-nya.
//    (Langkah cerita Mbok Darmi sudah mengajarkan jamu, jadi tidak ada belanja dobel.)
//  - Tanda "!" Kotak Pesan dan Info belum ditampilkan di masa awal itu.
//  - Di warung & tukang pahat, tombol yang menyala adalah aksi yang diminta misi.
// "Masa awal" = sampai langkah cerita "kalahkan" pertama (kera di Hutan & Padang) selesai.
// =====================================================================
"use strict";

{
  const iKillPertama = CERITA.findIndex((l) => l.tipe === "kill");
  const awalMain = () => !!(S && S.cerita && S.cerita.idx <= iKillPertama);
  // latihan belum selesai & pemain belum menundanya ("Nanti dulu" di Ki Sabda) → cerita menunggu
  const latihanBerjalan = () => {
    if (!S || !S.side || S.cerita.idx !== 0 || S.latihanTunda) return false;
    const st = S.side.latihan;
    return !st || st.status !== "selesai";
  };
  window.awalMain = awalMain;

  // ---------- Urutan kotak misi ----------
  urutkanPanduan = function (out) {
    const panduan = (m) => m.id.startsWith("side:") && SAMPINGAN.some((x) => "side:" + x.id === m.id && x.panduan);
    const aktif = out.filter(panduan);
    let lain = out.filter((m) => !panduan(m));
    if (latihanBerjalan()) lain = lain.filter((m) => m.id !== "utama");
    const saran = [];
    if (!aktif.length) {
      const q = SAMPINGAN.find((x) => x.panduan && sideState(x).status === "none" && npcById(x.npc) && (x.id === "latihan" || !awalMain()));
      if (q) {
        const n = npcById(q.npc);
        saran.push({ id: "saran:" + q.id, jenis: t("misi.jPanduan"), judul: q.title, hadiah: teksHadiah(q.reward),
          perintah: t("misi.saran", { npc: n.name, area: AREAS[n.area].nama }), target: () => tempatNpc(q.npc) });
      }
    }
    // latihan disarankan paling atas (sesuai prolog); misi panduan lain di bawah cerita utama
    return saran.length && saran[0].id === "saran:latihan" ? [...aktif, ...saran, ...lain] : [...aktif, ...lain, ...saran];
  };

  // ---------- Tanda "!" Ki Lurah selama latihan ----------
  const tandaAsli = tandaNpc;
  tandaNpc = function (n) {
    if (latihanBerjalan() && CERITA[0] && n.id === CERITA[0].npc) return null;
    // misi lama Ki Lurah (QUESTS) baru ditandai setelah masa awal, kecuali cerita memang sedang butuh beliau
    if (awalMain() && n.id === "lurah" && !(langkahCerita() && langkahCerita().npc === "lurah")) return null;
    return tandaAsli(n);
  };

  // pemain memilih "Nanti dulu" saat ditawari latihan → cerita langsung terlihat lagi
  const sampinganAsli = sampinganBicara;
  sampinganBicara = function (npc) {
    const hasil = sampinganAsli(npc);
    const st = S && S.side && S.side.latihan;
    if (hasil && npc.id === "sabda" && (!st || st.status === "none")) {
      const nanti = [...document.querySelectorAll("#dlgActions button")].find((b) => b.textContent.trim() === t("dlg.nanti"));
      if (nanti) nanti.addEventListener("click", () => { S.latihanTunda = true; saveSoon(); refreshHud(true); });
    }
    return hasil;
  };

  // ---------- Tanda HUD Kotak & Info ditunda ----------
  const hudKotakAsli = hudKotak;
  hudKotak = function () {
    hudKotakAsli();
    if (awalMain()) hudBtnKotak.classList.remove("baru");
  };
  const hudInfoAsli = hudInfo;
  hudInfo = function () {
    hudInfoAsli();
    const b = $("btnInfoHud"); if (b && awalMain()) b.classList.remove("baru");
  };
  let cekT = 0;
  UPDATE_TAMBAHAN.push((dt) => { cekT -= dt; if (cekT > 0 || !S) return; cekT = 2; hudInfo(); });

  // ---------- Warung & tukang pahat: sorot aksi yang diminta misi ----------
  const misiAktif = (id) => { const q = SAMPINGAN.find((x) => x.id === id); return !!(q && S && sideState(q).status === "active"); };
  const sorot = (aksiId, labelAksi) => {
    // ubah tombol yang baru dibuat openDialog: aksi misi jadi utama, "Tutup" jadi biasa
    const tombol = [...document.querySelectorAll("#dlgActions button")];
    const aksi = tombol.find((b) => b.textContent.trim().startsWith(labelAksi));
    const tutup = tombol.find((b) => b.textContent.trim() === t("dlg.tutup"));
    if (aksi && !aksi.disabled) { aksi.classList.add("primary"); if (tutup) tutup.classList.remove("primary"); }
  };
  const warungAsli = tokoWarung;
  tokoWarung = function (npc) {
    warungAsli(npc);
    if (misiAktif("belanja")) sorot("belanja", t("dlg.beliJamu", { harga: ATURAN.toko.hargaJamu }).slice(0, 6));
  };
  const pahatAsli = tokoPahat;
  tokoPahat = function (npc) {
    pahatAsli(npc);
    if (misiAktif("pahatSenjata")) sorot("pahat", t("pahat.tingkat", { atk: ATURAN.level.seranganPerSenjata, harga: hargaPahat(), lv: S.weapon + 1 }).slice(0, 6));
  };
}

// ---------- Catatan rilis ----------
{
  const r = CATATAN_RILIS.find((c) => c.versi === "0.10.2-beta");
  if (r) r.ubah.push(
    ["Awal permainan lebih tenang: setelah latihan Ki Sabda langsung lanjut ke Ki Lurah; misi warung, tukang pahat, dan ramuan penawar baru disarankan setelah pertarungan pertama.", "A calmer start: Ki Sabda's training now leads straight to Ki Lurah; the stall, smith, and antidote quests are suggested after your first fight."],
    ["Kartu kiat tidak lagi muncul di tengah pertarungan (kecuali kiat jamu dan membaca serangan), dan diberi jeda antar-kiat.", "Tip cards no longer pop up mid-fight (except the jamu and enemy-attack tips), and are spaced apart."],
    ["Kamera bisa sedikit melewati tepi peta, jadi hero di pojok peta tidak lagi tertutup peta mini atau tombol.", "The camera can pan slightly past the map edge, so your hero is no longer hidden behind the minimap or buttons in corners."],
  );
}
