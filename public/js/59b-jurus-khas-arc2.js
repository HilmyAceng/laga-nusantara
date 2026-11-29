// =====================================================================
// JURUS KHAS BOS ARC 2 "Benang Sepi" (Bab 11–20)
// Melengkapi KHAS di 59-jurus-khas-bos.js: tiap bos baru punya 2 jurus khas yang
// dipakai bergantian. Semua jurus diberi tanda bahaya yang jelas dulu.
//   Juragan Topeng : Hujan Topeng (3 kipas topeng terbang) · Bom Asap (asap pengabur yang melemahkan)
//   Kuda Sembrani  : Derap Sembrani (3 terjangan lurus, lihat jalurnya) · Kepak Badai (cincin angin, cari celah)
//   Watu Gede      : Hujan Batu (batu jatuh mengejarmu) · Hentak Bumi (3 cincin retakan, lewat celah hijau-nya)
//   Wewe Gombel    : Selendang Melilit (6 selendang berputar) · Tawa Wewe (kolam ungu yang membingungkan)
//   Yaksa Es       : Tombak Es (3 deret paku es mengarah padamu) · Badai Salju (pusaran es, melambatkan)
//   Macan Putih    : Terkaman (menerkam tempatmu 3 kali) · Cakar Silang (garis cakar X di sekitarmu)
//   Dalang Sepi    : Kelir Benang (benang memotong lajur demi lajur) · Wayang Menari (4 wayang menerjang)
// =====================================================================
"use strict";

Object.assign(WARNA_BAHAYA, { es: "#bfe8ff", benang: "#d8c8ff", topeng: "#f4b942", angin: "#cfeedd", cakar: "#f2f2f2" });

// peluru berwarna (tembak() memakai warna monster; di sini warna per jurus)
function tembakWarna(m, ang, speed, dmg, r, warna, deb) {
  tembak(m, ang, speed, dmg, r);
  const s = tembakan[tembakan.length - 1]; s.warna = warna; if (deb !== undefined) s.deb = deb;
}
const arahKhas = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

Object.assign(KHAS, {
  juraganTopeng: [{
    id: "hujanTopeng",
    mulai(m) { m.kh = { t: 0, n: 0 }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      if (K.n < 3 && K.t >= 0.5 + K.n * 0.7) {
        K.n++; const a = arahKhas(m, P);
        for (let i = -2; i <= 2; i++) tembakWarna(m, a + i * 0.22 + (K.n === 2 ? 0.11 : 0), 260, m.d.atk * 0.6, 12, "#f4b942");
        sfx.claw();
      }
      return K.t < 2.6;
    },
  }, {
    id: "bomAsap",
    mulai(m) { m.kh = { t: 0 }; umumkanKhas(m, this.id);
      for (let i = 0; i < 5; i++) {
        const a = rand(0, 6.28), r = i === 0 ? 0 : rand(90, 200), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
        tandaBahaya(x, y, 60, 0.9, m.d.atk * 0.7, "batu");
        kolam.push({ x, y, r: 75, t: -0.9, dur: 5, tick: 0.9, dmg: m.d.atk * 0.15, deb: { jenis: "lemah", peluang: 0.5, lama: 4 }, dari: m, rgb: "150,140,160", warna: "#9a90a8" });
      } },
    jalan(m, dt) { m.kh.t += dt; return m.kh.t < 1.2; },
  }],

  kudaSembrani: [{
    id: "derapSembrani",
    mulai(m) { m.kh = { t: 0, n: 0, fase: "bidik" }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      if (K.fase === "bidik") { K.a = arahKhas(m, P); m.garisSambar = K.a; if (K.t >= 0.75) { K.fase = "derap"; K.t = 0; K.hit = false; sfx.dash(); } return true; }
      moveEnt(m, Math.cos(K.a) * 820 * dt, Math.sin(K.a) * 820 * dt, true);
      if (Math.random() < 0.7) parts.push({ x: m.x + rand(-14, 14), y: m.y, z: 0, vz: rand(40, 90), vx: 0, vy: 0, life: 0.4, max: 0.4, color: "#a88cff" });
      if (!K.hit && dist(m, P) < m.r + P.r + 12) { K.hit = true; hurtPlayer(m.d.atk * 1.3, K.a, null, { dari: m }); }
      if (K.t > 0.55) { K.n++; m.garisSambar = null; if (K.n >= 3) return false; K.fase = "bidik"; K.t = 0; }
      return true;
    },
    selesai(m) { m.garisSambar = null; },
  }, {
    id: "kepakBadai",
    mulai(m) { m.kh = { t: 0, n: 0, celah: rand(0, 6.28) }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      if (K.n < 3 && K.t >= 0.5 + K.n * 0.75) {
        K.n++; K.celah += 1.3; shake = 0.25; sfx.roll();
        for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.28; if (angDiff(a, K.celah) < 0.45) continue; tembakWarna(m, a, 230, m.d.atk * 0.55, 11, "#cfeedd"); }
      }
      return K.t < 2.8;
    },
  }],

  watuGede: [{
    id: "hujanBatu",
    mulai(m) { m.kh = { t: 0, n: 0 }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      if (K.n < 7 && K.t >= K.n * 0.35) { K.n++; tandaBahaya(P.x + rand(-30, 30), P.y + rand(-20, 20), 60, 0.9, m.d.atk * 0.9, "batu"); }
      return K.t < 3.2;
    },
  }, {
    id: "hentakBumi",
    mulai(m) { m.kh = { t: 0 }; umumkanKhas(m, this.id); shake = 0.6; sfx.slam();
      // 3 cincin retakan dari bos; tiap cincin punya satu celah aman yang bergeser
      let celah = arahKhas(m, P) + rand(-1, 1);
      [[100, 0.8], [170, 1.35], [240, 1.9]].forEach(([r, d]) => {
        const n = Math.round(6.28 * r / 55);   // titik retakan rapat sepanjang cincin
        for (let i = 0; i < n; i++) { const a = (i / n) * 6.28; if (angDiff(a, celah) < 0.42) continue; tandaBahaya(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.7, 30, d, m.d.atk * 1.1, "batu"); }
        celah += rand(0.8, 1.6) * (Math.random() < 0.5 ? -1 : 1);
      }); },
    jalan(m, dt) { m.kh.t += dt; return m.kh.t < 2.2; },
  }],

  weweGombel: [{
    id: "selendangMelilit",
    mulai(m) { m.kh = { t: 0 }; umumkanKhas(m, this.id);
      for (const [off, d] of [[0, 0.85], [0.52, 1.75]]) for (let i = 0; i < 6; i++) garisBahaya(m.x, m.y, off + (i / 6) * 6.28, 7, 46, 26, d, 0.05, m.d.atk * 0.9, "benang"); },
    jalan(m, dt) { m.kh.t += dt; return m.kh.t < 2.4; },
  }, {
    id: "tawaWewe",
    mulai(m) { m.kh = { t: 0 }; umumkanKhas(m, this.id);
      for (let i = 0; i < 4; i++) { const a = rand(0, 6.28), r = i === 0 ? 0 : rand(90, 210); kolam.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, r: 70, t: -0.8, dur: 6, tick: 0.8, dmg: m.d.atk * 0.2, deb: { jenis: "bingung", peluang: 0.5, lama: 3 }, dari: m, rgb: "170,110,220", warna: "#b07ae0" }); } },
    jalan(m, dt) { m.kh.t += dt; return m.kh.t < 1; },
  }],

  yaksaEs: [{
    id: "tombakEs",
    mulai(m) { m.kh = { t: 0 }; umumkanKhas(m, this.id);
      const a = arahKhas(m, P);
      for (const [off, d] of [[0, 0.8], [-0.35, 1.3], [0.35, 1.3], [0, 1.8]]) garisBahaya(m.x, m.y, a + off, 9, 44, 26, d, 0.04, m.d.atk * 0.95, "es"); },
    jalan(m, dt) { m.kh.t += dt; return m.kh.t < 2.5; },
  }, {
    id: "badaiSalju",
    mulai(m) { m.kh = { t: 0, a: rand(0, 6.28), tembakT: 0 }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt; K.tembakT -= dt;
      if (K.t > 0.5 && K.tembakT <= 0) { K.tembakT = 0.12; K.a -= 0.28; for (const o of [0, 1.57, 3.14, 4.71]) tembakWarna(m, K.a + o, 180, m.d.atk * 0.5, 10, "#bfe8ff", { jenis: "lambat", peluang: 0.5, lama: 3 }); }
      return K.t < 3;
    },
  }],

  macanPutih: [{
    id: "terkaman",
    mulai(m) { m.kh = { t: 0, n: 0, fase: "incar" }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      if (K.fase === "incar" && K.t >= 0.25) { K.fase = "lompat"; K.t = 0; K.dari = { x: m.x, y: m.y }; K.ke = { x: P.x, y: P.y }; tandaBahaya(P.x, P.y, 75, 0.6, m.d.atk * 1.3, "cakar"); sfx.growl(); }
      if (K.fase === "lompat") {
        const k = Math.min(1, K.t / 0.6);
        if (!solidAt(K.ke.x, K.ke.y)) { m.x = K.dari.x + (K.ke.x - K.dari.x) * k; m.y = K.dari.y + (K.ke.y - K.dari.y) * k; }
        if (Math.random() < 0.6) parts.push({ x: m.x + rand(-16, 16), y: m.y, z: 10, vz: rand(30, 70), vx: 0, vy: 0, life: 0.35, max: 0.35, color: "#f2f2f2" });
        if (k >= 1) { shake = 0.35; sfx.slam(); spark(m.x, m.y, "#f2f2f2", 12); K.n++; if (K.n >= 3) return false; K.fase = "incar"; K.t = 0; }
      }
      return true;
    },
    selesai(m) { if (solidAt(m.x, m.y)) { m.x = m.home.x; m.y = m.home.y; } },
  }, {
    id: "cakarSilang",
    mulai(m) { m.kh = { t: 0, n: 0 }; umumkanKhas(m, this.id); },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      if (K.n < 3 && K.t >= K.n * 0.7) {
        const rot = K.n % 2 ? 0 : 0.785, cx = P.x, cy = P.y; K.n++;
        for (let i = 0; i < 4; i++) { const a = rot + i * 1.5708; garisBahaya(cx - Math.cos(a) * 40, cy - Math.sin(a) * 40, a, 5, 40, 24, 0.75, 0.02, m.d.atk * 0.9, "cakar"); }
        tandaBahaya(cx, cy, 30, 0.75, m.d.atk * 0.9, "cakar");
        sfx.claw();
      }
      return K.t < 2.6;
    },
  }],

  dalangSepi: [{
    id: "kelirBenang",
    mulai(m) { m.kh = { t: 0 }; umumkanKhas(m, this.id);
      // lajur benang tegak lalu mendatar; satu lajur tiap gelombang dibiarkan kosong (aman)
      const cx = P.x, cy = P.y, jarak = 70, n = 9;
      for (const [arah, d] of [[0, 0.9], [1, 1.9]]) {
        const aman = Math.floor(rand(2, n - 2));
        for (let i = 0; i < n; i++) {
          if (i === aman) continue;
          const o = (i - (n - 1) / 2) * jarak;
          for (let j = -4; j <= 4; j++) tandaBahaya(arah ? cx + j * 60 : cx + o, arah ? cy + o * 0.8 : cy + j * 48, 24, d + Math.abs(j) * 0.03, m.d.atk * 0.9, "benang");
        }
      } },
    jalan(m, dt) { m.kh.t += dt; return m.kh.t < 2.5; },
  }, {
    id: "wayangMenari",
    mulai(m) {
      m.kh = { t: 0 }; umumkanKhas(m, this.id); spark(m.x, m.y - 50, "#d8c8ff", 20);
      bayanganKhas = [0, 1, 2, 3].map((i) => { const a = rand(0, 6.28) + i * 1.57, x = P.x + Math.cos(a) * 240, y = P.y + Math.sin(a) * 240; return { x, y, mulai: 0.9 + i * 0.45, a: 0, jalan: false, selesai: false, hit: false }; });
    },
    jalan(m, dt) {
      const K = m.kh; K.t += dt;
      for (const b of bayanganKhas) {
        if (!b.jalan && K.t < b.mulai) b.a = Math.atan2(P.y - b.y, P.x - b.x);
        if (!b.jalan && K.t >= b.mulai) { b.jalan = true; b.sisa = 0.45; sfx.dash(); }
        if (b.jalan && !b.selesai) {
          b.x += Math.cos(b.a) * 1000 * dt; b.y += Math.sin(b.a) * 1000 * dt; b.sisa -= dt;
          if (!b.hit && Math.hypot(P.x - b.x, P.y - b.y) < 34) { b.hit = true; hurtPlayer(m.d.atk * 1.0, b.a, null, { dari: m }); }
          if (b.sisa <= 0) b.selesai = true;
        }
      }
      return !bayanganKhas.every((b) => b.selesai);
    },
    selesai() { bayanganKhas = []; },
  }],
});
Object.assign(KHAS_JEDA, { juraganTopeng: 12, kudaSembrani: 11, watuGede: 11, weweGombel: 10, yaksaEs: 10, macanPutih: 9, dalangSepi: 9 });

Object.assign(TEKS.id, {
  "khas.hujanTopeng": "Hujan Topeng", "khas.bomAsap": "Bom Asap", "khas.derapSembrani": "Derap Sembrani", "khas.kepakBadai": "Kepak Badai",
  "khas.hujanBatu": "Hujan Batu", "khas.hentakBumi": "Hentak Bumi", "khas.selendangMelilit": "Selendang Melilit", "khas.tawaWewe": "Tawa Wewe",
  "khas.tombakEs": "Tombak Es", "khas.badaiSalju": "Badai Salju", "khas.terkaman": "Terkaman", "khas.cakarSilang": "Cakar Silang",
  "khas.kelirBenang": "Kelir Benang", "khas.wayangMenari": "Wayang Menari",
});
Object.assign(TEKS.en, {
  "khas.hujanTopeng": "Mask Barrage", "khas.bomAsap": "Smoke Bombs", "khas.derapSembrani": "Sembrani Gallop", "khas.kepakBadai": "Storm Wings",
  "khas.hujanBatu": "Rockfall", "khas.hentakBumi": "Earth Stomp", "khas.selendangMelilit": "Coiling Shawls", "khas.tawaWewe": "Wewe's Laughter",
  "khas.tombakEs": "Ice Spears", "khas.badaiSalju": "Blizzard", "khas.terkaman": "Pounce", "khas.cakarSilang": "Cross Claws",
  "khas.kelirBenang": "Thread Screen", "khas.wayangMenari": "Dancing Puppets",
});
