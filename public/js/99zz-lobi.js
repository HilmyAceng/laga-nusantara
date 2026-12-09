// =====================================================================
// LOBI UTAMA (v0.10.2)
// Setelah "Ketuk untuk mulai", pemain masuk ke lobi dulu, bukan langsung ke pilih hero:
//  - kiri: judul, tombol Lanjutkan (kalau ada save) / Mulai Petualangan, Petualangan Baru,
//    Kode Save, Pengaturan singkat (bahasa, musik, efek suara, kirim masukan), Yang Baru.
//  - kanan: panggung hero bergerak. Ada save → hero milikmu (kelas, level, area, bab);
//    belum ada → ketujuh hero bergiliran.
//  - latar: dunia game yang bergerak pelan (render() sudah menggambar desa saat mode "select").
// Petualangan Baru saat sudah ada save → minta yakin dulu, baru ke layar pilih hero (#select).
// Layar pilih hero diberi tombol "← Kembali" ke lobi. Mode tetap "select" untuk keduanya;
// lobiTampil menentukan mana yang terlihat.
// =====================================================================
"use strict";

Object.assign(TEKS.en, {
  "lobi.eyebrow": "A folklore action adventure", "lobi.baru": "What's New",
  "lobi.yakinJudul": "Start over?", "lobi.yakinYa": "Yes, pick a hero", "lobi.batal": "Cancel",
  "lobi.musik": "Music", "lobi.efek": "Sound effects", "lobi.selesai": "Done",
});
Object.assign(TEKS.id, {
  "lobi.sub": "Kabut merah turun dari Gunung Geni. Desa Wanasari menunggu pendekarnya.",
  "lobi.lanjut": "Lanjutkan", "lobi.mulai": "Mulai Petualangan", "lobi.petBaru": "Petualangan Baru",
  "lobi.lanjutKecil": "{kelas} · Lv {lv}",
  "lobi.yakinIsi": "Progres {kelas} Lv {lv} akan terhapus begitu kamu memulai petualangan baru. Simpan Kode Save dulu kalau ingin cadangan.",
  "lobi.kartuSave": "Petualanganmu", "lobi.kartuBaru": "7 jagoan menantimu",
  "lobi.kembali": "← Kembali",
});
Object.assign(TEKS.en, {
  "lobi.sub": "A red mist pours from Mount Geni. Wanasari Village awaits its hero.",
  "lobi.lanjut": "Continue", "lobi.mulai": "Start Adventure", "lobi.petBaru": "New Adventure",
  "lobi.lanjutKecil": "{kelas} · Lv {lv}",
  "lobi.yakinIsi": "Your {kelas} Lv {lv} progress will be erased once you start a new adventure. Save a Save Code first if you want a backup.",
  "lobi.kartuSave": "Your adventure", "lobi.kartuBaru": "7 heroes await you",
  "lobi.kembali": "← Back",
});

let lobiTampil = true;
{
  const lobi = $("lobi");
  const simpanan = () => { const s = store.get(SAVE_KEY, null); return s && CLASSES[s.cls] ? s : null; };
  const namaBab = (s) => {
    const l = s.cerita && CERITA[Math.min(s.cerita.idx || 0, CERITA.length - 1)];
    if (!l) return "";
    return String(bahasa === "en" && l.en && l.en.bab ? l.en.bab : l.bab).split(/\s*[·:—-]\s*/)[0];
  };
  const tutupKotak = () => { $("lobiYakin").hidden = true; $("lobiPengaturan").hidden = true; lobi.classList.remove("kotak-buka"); };
  const bukaKotak = (id) => { tutupKotak(); $(id).hidden = false; lobi.classList.add("kotak-buka"); const b = $(id).querySelector("button"); if (b) b.focus({ preventScroll: true }); };

  // ---------- Isi lobi ----------
  let heroLobi = null, giliranHero = 0, giliranT = 0;
  function isiLobi() {
    const s = simpanan();
    $("lobiSub").textContent = t("lobi.sub");
    $("lobiLanjut").hidden = !s;
    $("lobiRank").hidden = !s;            // peringkat butuh hero (99zz-peringkat.js)
    $("lobiBaru").className = s ? "go alt" : "go lobi-utama";
    $("lobiBaru").textContent = t(s ? "lobi.petBaru" : "lobi.mulai");
    if (s) {
      $("lobiLanjutTeks").textContent = t("lobi.lanjut");
      $("lobiLanjutKecil").textContent = t("lobi.lanjutKecil", { kelas: CLASSES[s.cls].name, lv: s.lv });
      heroLobi = s.cls;
      $("lobiKartuAtas").textContent = t("lobi.kartuSave");
      $("lobiKartuNama").textContent = `${CLASSES[s.cls].name} · Lv ${s.lv}`;
      const tempat = s.pos && AREAS[s.pos.area] ? AREAS[s.pos.area].nama : "";
      $("lobiKartuInfo").textContent = [tempat, namaBab(s)].filter(Boolean).join(" · ");
    } else isiGiliran();
    $("lobiMusik").textContent = t(audioOn.musik ? "set.nyala" : "set.mati");
    $("lobiMusik").setAttribute("aria-pressed", String(audioOn.musik));
    $("lobiEfek").textContent = t(audioOn.sfx ? "set.nyala" : "set.mati");
    $("lobiEfek").setAttribute("aria-pressed", String(audioOn.sfx));
  }
  const idHero = Object.keys(CLASSES);
  function isiGiliran() {
    heroLobi = idHero[giliranHero % idHero.length];
    const C = CLASSES[heroLobi];
    $("lobiKartuAtas").textContent = t("lobi.kartuBaru");
    $("lobiKartuNama").textContent = C.name;
    $("lobiKartuInfo").textContent = C.role;
  }
  window.isiLobi = isiLobi;

  // ---------- Panggung hero ----------
  const tokoh = { x: 0, y: 0, face: 0.25, run: 0, moving: true, swing: 0, swingDur: 0.3, inv: 0, flash: 0 };
  function gambarLobi(time) {
    if (mode !== "select" || !lobiTampil || lobi.hidden || !heroLobi) return;
    if (!simpanan()) {
      if (!giliranT) giliranT = time;
      if (time - giliranT > 2.6) { giliranT = time; giliranHero++; isiGiliran(); }
    }
    const cv = $("lobiHero"), c = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    // adegan 120×80 satuan dunia selalu muat di kanvas: senjata terpanjang (tongkat, palu saat diayun) tidak terpotong tepi
    const k = Math.min(H / 80, W / 120);
    c.setTransform(k, 0, 0, k, 0, 0);
    const lebar = W / k, dasar = H / k - 12;     // dasar = garis kaki
    // lingkar cahaya di kaki
    const g = c.createRadialGradient(lebar / 2, dasar + 2, 2, lebar / 2, dasar + 2, 26);
    g.addColorStop(0, "rgba(244,185,66,0.45)"); g.addColorStop(1, "rgba(244,185,66,0)");
    c.fillStyle = g; c.beginPath(); c.ellipse(lebar / 2, dasar + 2, 26, 8, 0, 0, 6.29); c.fill();
    const C = CLASSES[heroLobi];
    tokoh.x = lebar / 2; tokoh.y = dasar; tokoh.run = time * 8;
    const ph = (time * 0.7) % 2.2;                     // sesekali mengayun senjata
    tokoh.moving = ph > 0.5; tokoh.swing = ph < 0.3 ? 0.3 - ph : 0;
    drawPerson(c, tokoh, { color: C.color, accent: C.accent, weapon: C.weapon }, time, { preview: true });
  }
  const drawPreviewsAsli = drawPreviews;
  drawPreviews = function (time) { drawPreviewsAsli(time); gambarLobi(time); };

  // ---------- Lobi vs pilih hero ----------
  let modeLalu = mode;
  const showUIAsli = showUI;
  showUI = function () {
    if (mode === "select" && modeLalu !== "select") { lobiTampil = true; tutupKotak(); }   // kembali dari permainan → lobi
    modeLalu = mode;
    showUIAsli();
    const diLobi = mode === "select" && lobiTampil;
    lobi.hidden = !diLobi;
    if (mode === "select") ui.select.hidden = lobiTampil;
    if (diLobi) isiLobi();
  };
  function keLobi() {
    lobiTampil = true; tutupKotak(); showUI(); sfx.click();
    const b = !$("lobiLanjut").hidden ? $("lobiLanjut") : $("lobiBaru"); b.focus({ preventScroll: true });
  }
  function kePilihHero() {
    lobiTampil = false; tutupKotak(); buildSelect(); showUI(); sfx.click();
    $("select").scrollTop = 0;
    $("btnNew").focus({ preventScroll: true });
  }

  // layar pilih hero: tanpa Lanjutkan / bahasa / Kode Save (sudah ada di lobi), plus tombol Kembali
  const kembali = document.createElement("button");
  kembali.type = "button"; kembali.className = "go alt"; kembali.id = "btnKeLobi";
  $("btnNew").parentElement.insertBefore(kembali, $("btnNew"));
  $("btnNew").parentElement.before($("kesJudul"));    // kesulitan dipilih sebelum tombol mulai
  kembali.addEventListener("click", keLobi);
  const buildAsli = buildSelect;
  buildSelect = function () {
    buildAsli();
    $("btnCont").hidden = true;
    $("btnNew").textContent = t("judul.mulai"); $("btnNew").className = "go";
    kembali.textContent = t("lobi.kembali");
    if (mode === "select" && lobiTampil) isiLobi();
  };
  $("select").classList.add("dari-lobi");

  // ---------- Tombol lobi ----------
  $("lobiLanjut").addEventListener("click", () => $("btnCont").click());
  $("lobiBaru").addEventListener("click", () => {
    const s = simpanan();
    if (!s) return kePilihHero();
    $("lobiYakinIsi").textContent = t("lobi.yakinIsi", { kelas: CLASSES[s.cls].name, lv: s.lv });
    sfx.click(); bukaKotak("lobiYakin");
  });
  $("lobiYakinYa").addEventListener("click", kePilihHero);
  $("lobiRank").addEventListener("click", () => {
    const s = simpanan(); if (!s) return;
    if (!S) { S = Object.assign(newSave(s.cls), s); chosen = S.cls; }   // muat save tanpa masuk ke dunia game
    tutupKotak(); bukaPeringkat();
  });
  $("lobiYakinBatal").addEventListener("click", () => { sfx.click(); tutupKotak(); $("lobiBaru").focus({ preventScroll: true }); });
  $("lobiKode").addEventListener("click", bukaKodeSave);
  $("lobiYakinKode").addEventListener("click", bukaKodeSave);
  $("lobiAtur").addEventListener("click", () => { sfx.click(); isiLobi(); bukaKotak("lobiPengaturan"); });
  $("lobiAturTutup").addEventListener("click", () => { sfx.click(); tutupKotak(); $("lobiAtur").focus({ preventScroll: true }); });
  $("lobiMusik").addEventListener("click", () => { setAudio("musik", !audioOn.musik); sfx.click(); isiLobi(); });
  $("lobiEfek").addEventListener("click", () => { setAudio("sfx", !audioOn.sfx); sfx.click(); isiLobi(); });
  $("lobiMasukan").addEventListener("click", bukaMasukan);
  $("lobiInfo").addEventListener("click", () => {
    infoPilih = 0; $("infoBox").hidden = false; sfx.click(); isiInfo();
    store.set(INFO_KEY, CATATAN_RILIS[0].versi);
  });
  // tombol aksi di catatan (mis. "Buka tas") butuh permainan berjalan → disembunyikan saat dibuka dari lobi
  const isiInfoAsli = isiInfo;
  isiInfo = function () { isiInfoAsli(); if (mode === "select") for (const b of document.querySelectorAll("#infoBox .info-aksi")) b.remove(); };
  // ganti bahasa di lobi → isi ulang teks lobi
  for (const b of lobi.querySelectorAll("[data-bahasa]")) b.addEventListener("click", () => setTimeout(isiLobi, 0));

  // kode save dipulihkan dari lobi → save baru terbaca di tombol Lanjutkan
  new MutationObserver(() => { if ($("kodeBox").hidden && mode === "select" && lobiTampil) isiLobi(); })
    .observe($("kodeBox"), { attributes: true, attributeFilter: ["hidden"] });

  // Esc: tutup kotak lobi / catatan pembaruan, atau kembali dari pilih hero ke lobi
  addEventListener("keydown", (e) => {
    if (mode !== "select" || e.key !== "Escape" || $("muat") || !$("kodeBox").hidden) return;
    if (!$("infoBox").hidden) { e.stopImmediatePropagation(); $("infoBox").hidden = true; sfx.click(); return; }
    if (lobiTampil && lobi.classList.contains("kotak-buka")) { e.stopImmediatePropagation(); sfx.click(); tutupKotak(); return; }
    if (!lobiTampil) { e.stopImmediatePropagation(); keLobi(); }
  }, true);

  // layar muat hilang → fokus ke tombol utama lobi (Enter langsung main)
  const muat = $("muat");
  if (muat) new MutationObserver(() => {
    if (document.body.contains(muat) || mode !== "select" || !lobiTampil) return;
    const b = !$("lobiLanjut").hidden ? $("lobiLanjut") : $("lobiBaru"); b.focus({ preventScroll: true });
  }).observe(muat.parentElement, { childList: true });

  terapkanHTML();
  isiLobi();
  showUI();
}

// ---------- Catatan rilis ----------
{
  const r = CATATAN_RILIS.find((c) => c.versi === "0.10.2-beta");
  if (r) r.baru.push(["Lobi utama: setelah layar muat ada lobi dengan tombol Lanjutkan, Petualangan Baru, Kode Save, pengaturan singkat, dan catatan pembaruan, berlatar dunia game yang bergerak.", "Main lobby: after the loading screen there's a lobby with Continue, New Adventure, Save Code, quick settings, and update notes, over a living game-world backdrop."]);
}
