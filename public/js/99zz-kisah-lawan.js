// =====================================================================
// KISAH BOS: LAWAN GEMA (v0.10.2)
// Setiap kisah bos kini punya pertarungan dengan bos itu sendiri. Setelah prasasti
// dibaca, sisa perasaan sang bos yang masih tertinggal di sarangnya (duka, amarah,
// rindu, takut) menjelma menjadi "Gema". Kalahkan gema itu supaya ia terlepas,
// baru kisahnya bisa diceritakan kembali kepada sang NPC.
//  - Langkah baru { tipe: "lawan", monster, area, nama, sebelum, baris } disisipkan
//    tepat setelah langkah prasasti (semua prasasti kisah ada di arena bosnya).
//  - Gema = bos yang dipanggil seperti Cermin Gaib (m.ulang + m.kisah), kekuatannya
//    mengikuti level pemain, tanpa hadiah dan jeda cermin. Hadiahnya tetap hadiah kisah di akhir.
//  - Kalah/pingsan atau keluar area → gema hilang; penanda kabut ungu di arena
//    bisa disentuh untuk memanggilnya lagi.
// =====================================================================
"use strict";

// sebelum = baris sebelum gema muncul; sesudah = baris setelah gema kalah
const GEMA_KISAH = {
  genderuwo: { nama: ["Gema Genderuwo", "Echo of the Genderuwo"],
    sebelum: [["narasi", ["Kabut di gua menebal dan berputar. Dari dalamnya terdengar suara berat yang sama: 'Marahmu pantas... marahmu pantas...'", "The cave mist thickens and swirls. From within comes the same heavy voice: 'Your anger is just... your anger is just...'"]],
      ["hero", ["Bisikan itu masih menahan Kerta di sini. Kalau begitu, akan kuhadapi sampai bisikan itu diam.", "That whisper still holds Kerta here. Then I'll face it until the whisper falls silent."]]],
    sesudah: [["narasi", ["Wujud raksasa itu luruh menjadi kabut tipis. Sesaat, kau melihat seorang lelaki kurus menunduk, lalu tersenyum, dan menghilang.", "The giant shape crumbles into thin mist. For a moment you see a thin man bowing his head, then smiling, before he fades."]],
      ["hero", ["Pulanglah, Kerta. Kebenarannya akan segera diketahui semua orang.", "Go home, Kerta. Everyone will soon know the truth."]]] },
  dwarapala: { nama: ["Gema Dwarapala", "Echo of the Dwarapala"],
    sebelum: [["narasi", ["Batu-batu candi bergetar. Debu terangkat dan membentuk sosok penjaga bergada, menatap jalan masuk yang kosong.", "The temple stones tremble. Dust rises and takes the shape of a club-bearing guardian, staring at the empty entrance."]],
      ["hero", ["Kau masih berjaga, Rangga? Biar kutemani sebentar, walau dengan cara begini.", "Still on guard, Rangga? Let me keep you company for a while, even if it's like this."]]],
    sesudah: [["narasi", ["Gada itu turun perlahan. Sosok batu itu menoleh ke arah tempat kosong di sampingnya, seperti menunggu saudaranya, lalu runtuh menjadi debu yang tenang.", "The club lowers slowly. The stone figure turns toward the empty spot beside it, as if waiting for its brother, then settles into quiet dust."]],
      ["hero", ["Kau tidak sendirian lagi. Akan kucari tahu ke mana Rengga dibawa.", "You're not alone anymore. I'll find out where Rengga was taken."]]] },
  buayaPutih: { nama: ["Gema Buaya Putih", "Echo of the White Crocodile"],
    sebelum: [["narasi", ["Air rawa beriak tanpa angin. Sepasang mata merah muncul di permukaan, penuh rasa dikhianati yang belum habis.", "The swamp water ripples without wind. A pair of red eyes surfaces, full of betrayal that hasn't faded."]],
      ["hero", ["Kyai Putih, danau ini akan dijaga lagi. Tapi lebih dulu, lepaskan amarahmu padaku.", "Kyai Putih, this lake will be cared for again. But first, let your anger out on me."]]],
    sesudah: [["narasi", ["Sosok buaya itu tenggelam pelan. Untuk sekejap, air di sekitarmu menjadi bening, sebening danau dalam cerita Mbah Tirto.", "The crocodile shape sinks slowly. For a moment, the water around you turns clear, as clear as the lake in Mbah Tirto's story."]],
      ["hero", ["Sisik ini harus sampai ke Mbah Tirto.", "This scale has to reach Mbah Tirto."]]] },
  rajaBanaspati: { nama: ["Gema Raja Banaspati", "Echo of the Banaspati King"],
    sebelum: [["narasi", ["Bara kecil itu tiba-tiba berkobar. Api membumbung dan membentuk wajah raja yang menyeringai: 'Tuan... rasa sakit adalah tuanku...'", "The little ember suddenly blazes. Fire towers into the grinning face of a king: 'Master... pain is my master...'"]],
      ["hero", ["Sakit sang naga sudah sembuh. Kau tidak perlu tuan lagi. Ayo, akan kuingatkan kau.", "The dragon's pain is healed. You don't need a master anymore. Come, let me remind you."]]],
    sesudah: [["narasi", ["Api itu mengecil, terus mengecil, sampai tinggal sepercik cahaya kuning yang berkedip lembut, seperti pelita di lereng gelap.", "The fire shrinks and shrinks until only a yellow spark remains, blinking gently, like a lamp on a dark slope."]],
      ["hero", ["Begitu lebih baik. Tuntun lagi orang-orang yang tersesat, ya.", "That's better. Go back to guiding those who get lost."]]] },
  silumanUlar: { nama: ["Gema Siluman Ular", "Echo of the Serpent Spirit"],
    sebelum: [["narasi", ["Dari balik pepohonan terdengar nyanyian yang gemetar kedinginan. Sisik-sisik bayangan merayap mendekat.", "From behind the trees comes a song trembling with cold. Shadowy scales slither closer."]],
      ["hero", ["Nyai Welas, kabut merah itu sudah pergi. Biar kuhangatkan kau dengan cara yang kubisa.", "Nyai Welas, the red mist is gone. Let me warm you the only way I can."]]],
    sesudah: [["narasi", ["Nyanyian itu berubah tenang. Bayangan ular melingkar sekali di sekelilingmu, seperti pelukan, lalu menyatu dengan dedaunan.", "The song turns calm. The serpent shadow coils once around you, like an embrace, then melts into the leaves."]],
      ["hero", ["Hutan ini masih punya penjaganya. Pak Rimba harus tahu.", "This forest still has its guardian. Pak Rimba has to know."]]] },
  panglimaKarang: { nama: ["Gema Panglima Karang", "Echo of the Coral Commander"],
    sebelum: [["narasi", ["Karang di dinding kuil berderak. Sosok berbaju karang bangkit, pedangnya terhunus, dan matanya mencari sesuatu yang sudah lama hilang.", "The coral on the temple walls cracks. A coral-armored figure rises, sword drawn, eyes searching for something long lost."]],
      ["hero", ["Arung, seratus tahun sudah cukup. Letakkan rakusmu, dan pulanglah ke Mirah.", "Arung, a hundred years is enough. Put down your greed, and go home to Mirah."]]],
    sesudah: [["narasi", ["Karang-karang itu rontok satu per satu. Yang tersisa hanya seorang pemuda nelayan yang menatap laut, lalu tersenyum seperti baru mencium angin yang ia kenal.", "The coral falls away piece by piece. All that remains is a young fisherman gazing at the sea, smiling as if he smelled a wind he knew."]],
      ["hero", ["Angin pulang sudah bertiup untukmu.", "The wind home is blowing for you now."]]] },
  kelabang: { nama: ["Gema Kelabang Raksasa", "Echo of the Giant Centipede"],
    sebelum: [["narasi", ["Batu-batu berguncang. Ratusan kaki berderap di balik celah, dan sosok lipan raksasa menghadang jalanmu, persis seperti dulu ia menghadang Ki Arsa.", "The rocks shake. Hundreds of legs clatter beyond the gap, and a giant centipede blocks your way, just as it once blocked Ki Arsa."]],
      ["hero", ["Aku tidak datang untuk membunuhmu, Lipan Jaga. Sama seperti ayah Kirana.", "I didn't come to kill you, Lipan Jaga. Just like Kirana's father."]]],
    sesudah: [["narasi", ["Sang lipan berhenti. Dari kejauhan terdengar tiupan peluit tulang yang samar, entah dari mana. Ia menunduk, lalu memudar ke dalam celah batu.", "The centipede stops. From far away comes the faint call of a bone whistle, from nowhere at all. It lowers its head, then fades into the rocks."]],
      ["hero", ["Ia ingat. Kirana harus mendengar ini.", "It remembers. Kirana needs to hear this."]]] },
  naga: { nama: ["Gema Luka Naga", "Echo of the Dragon's Wound"],
    sebelum: [["narasi", ["Ukiran di dinding kawah berpendar merah. Rasa sakit dari tikaman seribu tahun lalu, yang tertinggal di batu, bangkit membentuk naga yang meraung.", "The carvings on the crater wall glow red. The pain of a stab from a thousand years ago, left behind in the stone, rises into a roaring dragon."]],
      ["hero", ["Itu bukan Naga Kencana. Itu sisa lukanya. Jangan bangunkan anak naga itu, biar aku yang menenangkannya.", "That's not Naga Kencana. It's what's left of the wound. Don't wake the little dragon; let me calm it."]]],
    sesudah: [["narasi", ["Raungan itu berubah menjadi desah panjang, lalu menjadi titik-titik hujan hangat yang turun di dalam kawah.", "The roar becomes a long sigh, then warm drops of rain falling inside the crater."]],
      ["hero", ["Hujan pertama... lagi. Kali ini tanpa rasa sakit.", "The first rain... again. This time without pain."]]] },
  rajaJerangkong: { nama: ["Gema Raja Jerangkong", "Echo of the Skeleton King"],
    sebelum: [["narasi", ["Tulang-tulang bergemeretak. Seorang raja jerangkong berdiri di depan makam, mengangkat pedang ke arah pematang: 'Jangan naik, Murka! Jangan!'", "Bones rattle. A skeleton king stands before the tomb, raising his sword toward the dikes: 'Don't climb, Murka! Don't!'"]],
      ["hero", ["Prabu Wirabumi, sumpahmu sudah tertunaikan. Biar kubantu kau meletakkan pedang itu.", "Prabu Wirabumi, your oath is fulfilled. Let me help you lay that sword down."]]],
    sesudah: [["narasi", ["Pedang itu jatuh berdenting. Sang raja menatap ke arah utara, lalu mengangguk pelan, seperti mendengar permintaan maaf yang sudah lama ia tunggu.", "The sword falls with a clang. The king looks north, then nods slowly, as if hearing an apology he had long waited for."]],
      ["hero", ["Istirahatlah, Prabu. Sahabatmu sudah pulang.", "Rest, Prabu. Your friend has come home."]]] },
  guritaRaksasa: { nama: ["Gema Datu Gurita", "Echo of the Giant Octopus"],
    sebelum: [["narasi", ["Gua laut sunyi sekali. Lalu kesunyian itu bergerak: delapan lengan bayangan menjulur dari kegelapan, menggenggam apa saja yang bisa mereka raih.", "The sea cave is utterly silent. Then the silence moves: eight shadowy arms reach from the dark, grasping at anything they can hold."]],
      ["hero", ["Kau kesepian sejak nyanyiannya berhenti, ya? Ayo, genggam aku dulu.", "You've been lonely since the singing stopped, haven't you? Come, hold on to me first."]]],
    sesudah: [["narasi", ["Lengan-lengan itu melonggar. Air gua bergema pelan, seperti nada pertama sebuah lagu yang menunggu dinyanyikan.", "The arms loosen. The cave water echoes softly, like the first note of a song waiting to be sung."]],
      ["hero", ["Mungkin Wulan mau bernyanyi lagi untukmu.", "Maybe Wulan will sing for you again."]]] },
  rajawaliPetir: { nama: ["Gema Rajawali Petir", "Echo of the Thunder Eagle"],
    sebelum: [["narasi", ["Petir menyambar di atas istana. Seekor rajawali bersayap kilat menukik, matanya masih tertutup bayangan yang dulu menelannya.", "Lightning strikes above the palace. A lightning-winged eagle dives, its eyes still clouded by the shadow that once swallowed it."]],
      ["hero", ["Ratu Angin menjagamu dengan seluruh anginnya. Sekarang giliranmu untuk terbang bebas.", "The Wind Queen protected you with all her wind. Now it's your turn to fly free."]]],
    sesudah: [["narasi", ["Bayangan di mata sang rajawali pecah. Ia memekik panjang, terbang berputar tiga kali, lalu menyatu dengan angin yang bertiup ke Lembah Angin.", "The shadow in the eagle's eyes shatters. It cries out, circles three times, then joins the wind blowing toward the Windy Valley."]],
      ["hero", ["Ia pergi menyusul ratunya. Bujang pasti senang.", "It went to join its queen. Bujang will be glad."]]] },
  penjagaMenara: { nama: ["Gema Penjaga Menara", "Echo of the Tower Guardian"],
    sebelum: [["narasi", ["Langkah besi bergema di tangga menara. Sosok panglima bertombak menghadangmu: 'Sumpahku: tak seorang pun naik.'", "Iron footsteps echo up the tower stairs. A spear-bearing commander blocks your way: 'My oath: no one climbs.'"]],
      ["hero", ["Aku tahu, Arya Seta. Aku juga tahu kau selalu mencari celah untuk menolong. Uji aku.", "I know, Arya Seta. I also know you always looked for a way to help. Test me."]]],
    sesudah: [["narasi", ["Ujung tombak itu turun, lalu berputar dan menunjuk ke arah perkemahan, ke arah api unggun yang hangat.", "The spearhead lowers, then turns and points toward the camp, toward the warm campfire."]],
      ["hero", ["Bahkan sebagai gema, kau masih menunjukkan jalan pulang.", "Even as an echo, you still point the way home."]]] },
  kalamurka: { nama: ["Gema Murka", "Echo of Wrath"],
    sebelum: [["narasi", ["Singgasana itu kosong, tetapi bayangannya tidak. Rasa takut kehilangan yang dulu ditinggalkan sang Prabu berdiri dan mengenakan mahkotanya.", "The throne is empty, but its shadow isn't. The fear of loss the Prabu once left behind stands up and puts on his crown."]],
      ["hero", ["Prabu sudah meminta maaf dan tidur dengan tenang. Ketakutanmu tidak punya tempat lagi di sini.", "The Prabu has apologized and sleeps in peace. Your fear has no place here anymore."]]],
    sesudah: [["narasi", ["Mahkota bayang itu jatuh dan pecah menjadi kelopak-kelopak putih. Harum melati memenuhi ruangan.", "The shadow crown falls and breaks into white petals. The scent of jasmine fills the hall."]],
      ["hero", ["Melati... seperti taman untuk Putri Sekar.", "Jasmine... like the garden for Princess Sekar."]]] },
  juraganTopeng: { nama: ["Gema Juragan Topeng", "Echo of the Mask Boss"],
    sebelum: [["narasi", ["Peti-peti tua di gudang berderit terbuka. Tawa mengejek menggema dari segala arah, dan sosok bertopeng melangkah keluar sambil menutup telinga.", "Old crates in the warehouse creak open. Mocking laughter echoes from every side, and a masked figure steps out, covering his ears."]],
      ["hero", ["Darsa, tawa itu sudah lama berlalu. Biar kubungkam gemanya untukmu.", "Darsa, that laughter is long gone. Let me silence its echo for you."]]],
    sesudah: [["narasi", ["Tawa itu berhenti. Sebuah topeng jatuh di lantai, dan di baliknya hanya tersisa ukiran indah yang belum pernah dilihat siapa pun.", "The laughter stops. A mask falls to the floor, and behind it lies only a beautiful carving no one has ever seen."]],
      ["hero", ["Pahatanmu bagus sekali, Darsa. Seharusnya kota ini melihatnya.", "Your carving is beautiful, Darsa. This town should have seen it."]]] },
  kudaSembrani: { nama: ["Gema Kuda Sembrani", "Echo of the Winged Horse"],
    sebelum: [["narasi", ["Angin kering berputar di antara batu-batu megalit. Seekor kuda bersayap hitam muncul, meronta pada tali yang sudah tidak ada.", "A dry wind swirls among the megaliths. A black-winged horse appears, thrashing against a rope that's no longer there."]],
      ["hero", ["Talinya sudah putus, Sembrani. Kau hanya perlu percaya. Biar kubuktikan.", "The rope is cut, Sembrani. You only need to believe it. Let me prove it."]]],
    sesudah: [["narasi", ["Sayap hitam itu memutih. Sang kuda meringkik, berlari melewati celah batu, dan awan tipis berarak di belakangnya.", "The black wings turn white. The horse neighs, gallops through the gap in the stones, and thin clouds follow behind it."]],
      ["hero", ["Kandang tanpa pagar. Pintunya memang selalu terbuka.", "A pen without a fence. The door was always open."]]] },
  watuGede: { nama: ["Gema Watu Gede", "Echo of the Great Stone"],
    sebelum: [["narasi", ["Tanah bergetar. Watu Gede bergeser sendiri, berderak seperti diseret tali yang tak terlihat, menuju ke arahmu.", "The ground shakes. Watu Gede shifts on its own, grinding as if dragged by an invisible rope, toward you."]],
      ["hero", ["Kau pernah berhenti sejengkal sebelum menimpa seorang anak. Kau bisa berhenti lagi.", "You once stopped a hand's breadth from crushing a child. You can stop again."]]],
    sesudah: [["narasi", ["Batu raksasa itu diam. Dari dalamnya terdengar dengung rendah, seperti seribu orang bernyanyi bersama dari kejauhan.", "The giant stone falls still. From inside comes a low hum, like a thousand people singing together from far away."]],
      ["hero", ["Nyanyian hujan itu masih ada. Ama Doko harus mendengarnya.", "The rain song is still there. Ama Doko has to hear it."]]] },
  weweGombel: { nama: ["Gema Wewe Gombel", "Echo of Wewe Gombel"],
    sebelum: [["narasi", ["Akar-akar beringin bergerak. Seorang nenek berambut panjang muncul, melindungi sesuatu di balik punggungnya: 'Jangan ambil tawa mereka!'", "The banyan roots move. A long-haired old woman appears, shielding something behind her back: 'Don't take their laughter!'"]],
      ["hero", ["Nek Sambi, aku bukan pencurinya. Tapi kalau harus begini supaya kau percaya, baiklah.", "Nek Sambi, I'm not the thief. But if this is what it takes for you to believe me, so be it."]]],
    sesudah: [["narasi", ["Sang nenek berhenti. Dari balik punggungnya terdengar tawa anak-anak, kecil dan riang, lalu semuanya memudar bersama senandung pengantar tidur.", "The old woman stops. From behind her back comes children's laughter, small and bright, then everything fades with a lullaby."]],
      ["hero", ["Tawa mereka sudah kembali, Nek. Tidurlah.", "Their laughter is back, Nek. Rest now."]]] },
  yaksaEs: { nama: ["Gema Yaksa Es", "Echo of the Ice Yaksa"],
    sebelum: [["narasi", ["Denting gua berubah sumbang. Sosok raksasa es bangkit dari dinding, memeluk patung-patung es yang retak.", "The cave's chime turns sour. A giant of ice rises from the wall, clutching cracked ice statues."]],
      ["hero", ["Teman-temanmu sudah bebas, Yaksa. Tapi kau belum. Ayo, kita selesaikan.", "Your friends are free, Yaksa. But you aren't yet. Come, let's finish this."]]],
    sesudah: [["narasi", ["Es yang retak menyatu kembali. Gua berdenting, kali ini jernih dan merdu, seperti para porter bernyanyi di mulut gua.", "The cracked ice seals itself. The cave chimes, clear and sweet this time, like porters singing at the cave mouth."]],
      ["hero", ["Gua ini bernyanyi lagi. Pak Tenggo harus tahu.", "The cave sings again. Pak Tenggo has to know."]]] },
  macanPutih: { nama: ["Gema Macan Putih", "Echo of the White Tiger"],
    sebelum: [["narasi", ["Badai salju tiba-tiba mengamuk. Dari balik putih yang menyilaukan, sepasang mata emas menatapmu, mendengarkan.", "A snowstorm suddenly rages. From behind the blinding white, a pair of golden eyes watches you, listening."]],
      ["hero", ["Kau ingin mendengar isi hatiku? Dengarkan baik-baik, aku datang untuk membebaskanmu.", "You want to hear my heart? Listen closely: I came to set you free."]]],
    sesudah: [["narasi", ["Badai mereda. Sang macan menunduk, menyentuh dahimu dengan hidungnya yang dingin, lalu melangkah pergi ke puncak dan menghilang di balik salju.", "The storm calms. The tiger bows, touches your forehead with its cold nose, then walks toward the peak and vanishes into the snow."]],
      ["hero", ["Ia mendengarku. Nini Embun pasti ingin tahu.", "It heard me. Nini Embun will want to know."]]] },
  dalangSepi: { nama: ["Gema Dalang Sepi", "Echo of the Silent Puppeteer"],
    sebelum: [["narasi", ["Kelir bergetar. Bayangan dalang bertopeng muncul di balik layar, mulutnya terbuka menjerit, tapi tak ada suara yang keluar.", "The screen trembles. The shadow of a masked puppeteer appears behind it, mouth open in a scream, but no sound comes out."]],
      ["hero", ["Ki Lirih, jeritanmu masih tertinggal di sini. Biar kudengarkan, sampai habis.", "Ki Lirih, your scream is still trapped here. Let me listen, until it's all gone."]]],
    sesudah: [["narasi", ["Bayangan itu luruh. Dari balik kelir terdengar suara perempuan bersenandung pelan, tentang bulan yang menunggu perahu pulang.", "The shadow crumbles. From behind the screen, a woman's voice hums softly, about a moon waiting for a boat to come home."]],
      ["hero", ["Tembang Asri. Ia masih bisa mendengarnya.", "Tembang Asri. He can still hear it."]]] },
};

// ---------- Sisipkan langkah "lawan" setelah prasasti ----------
for (const k of KISAH) {
  const g = GEMA_KISAH[k.id]; if (!g) continue;
  const pi = k.langkah.findIndex((L) => L.tipe === "prasasti");
  if (pi < 0 || k.langkah.some((L) => L.tipe === "lawan")) continue;
  const n = g.nama;
  k.langkah.splice(pi + 1, 0, { tipe: "lawan", monster: k.monster, area: k.langkah[pi].area, nama: n,
    tujuan: [`Kalahkan ${n[0]}`, `Defeat the ${n[1]}`], sebelum: g.sebelum, baris: g.sesudah });
}

// ---------- Pemanggilan gema ----------
let gemaPanggil = null;   // { k, L, t, x, y }
let gemaTunda = null;     // { k, t } — jeda kecil setelah prasasti sebelum gema bicara
let gemaUsai = false;     // gema baru kalah, menunggu baris penutup
const gemaHidup = () => monsters.find((m) => m.kisah && !m.dead);
const titikGema = (L) => titikPrasasti({ area: L.area, dekat: "bos" });
const kisahLawanDiSini = () => kisahAktif().find((k) => { const L = langkahKisah(k); return L && L.tipe === "lawan" && L.area === areaId; });

function mulaiLawanKisah(k) {
  const L = langkahKisah(k);
  if (!L || L.tipe !== "lawan" || gemaHidup() || gemaPanggil) return;
  NPCS = NPCS.filter((n) => n.kind !== "gemaKisah");
  percakapan(L.sebelum, () => panggilGema(k, L), null, "kisah-" + k.id + "-lawan");
}
function panggilGema(k, L) {
  if (areaId !== L.area) return;
  const p = titikGema(L);
  gemaPanggil = { k, L, t: 0, x: p.x, y: p.y };
  effects.push({ kind: "summon", x: p.x, y: p.y, t: 0, dur: SUMMON_MUNCUL + 0.6 });
  sfx.summon();
  P.hp = maxHp();   // dipulihkan sebelum bertarung
}
function munculGema(g) {
  const { k, L } = g;
  monsters = monsters.filter((m) => !(m.d.boss && m.dead));
  const b = makeMonster(L.monster, { x: g.x, y: g.y });
  b.ulang = true; b.kisah = k.id; b.tingkat = 1;
  b.d = { ...b.d, name: Lx(L.nama) }; b.hp = b.d.hp;   // kekuatan mengikuti level pemain (54-skala-monster.js)
  b.aggro = true; b.seen = 4;
  monsters.push(b);
  petir(g.x, g.y, 1); kilat = 1; shake = 0.8;
  P.inv = Math.max(P.inv, 1);
  effects.push({ kind: "ring", x: g.x, y: g.y, r: 170, t: 0, dur: 0.6 });
  spark(g.x, g.y - 40, "#d9c8ff", 30);
  sfx.thunder(); sfx.growl();
  toast("📜 " + Lx(L.nama) + Lx([" muncul!", " appears!"]), true);
}
UPDATE_TAMBAHAN.push((dt) => {
  if (!S) return;
  if (gemaTunda && mode === "play") {
    gemaTunda.t -= dt;
    if (gemaTunda.t <= 0) { const k = gemaTunda.k; gemaTunda = null; if (kisahLawanDiSini() === k) mulaiLawanKisah(k); }
  }
  if (gemaPanggil) {
    const g = gemaPanggil; g.t += dt;
    for (let i = 0; i < 2; i++) {
      const a = rand(0, 6.28), r = rand(20, 80);
      parts.push({ x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r * 0.5, z: rand(0, 10), vz: rand(20, 60), vx: -Math.sin(a) * 40, vy: Math.cos(a) * 20,
        life: 1.1, max: 1.1, color: Math.random() < 0.5 ? "#b48cff" : "#5b3f8f", s: rand(10, 22), float: true });
    }
    if (g.t >= SUMMON_MUNCUL) { gemaPanggil = null; if (areaId === g.L.area) munculGema(g); }
  }
  // penanda kabut: muncul kalau langkah lawan aktif di area ini dan gema belum dipanggil
  const k = kisahLawanDiSini(), ada = NPCS.find((n) => n.kind === "gemaKisah");
  const perlu = k && !gemaHidup() && !gemaPanggil && !gemaTunda && !gemaUsai && mode === "play";
  if (perlu && !ada) { const p = titikGema(langkahKisah(k)); NPCS.push({ id: "gema-" + k.id, kind: "gemaKisah", kisah: k.id, name: Lx(langkahKisah(k).nama), x: p.x, y: p.y, face: 0 }); }
  else if (!perlu && ada && (gemaHidup() || gemaPanggil || gemaUsai || !k)) NPCS = NPCS.filter((n) => n !== ada);
});
SAAT_MASUK_AREA.push(() => { gemaPanggil = null; gemaTunda = null; gemaUsai = false; NPCS = NPCS.filter((n) => n.kind !== "gemaKisah"); });

// setelah prasasti dibaca di arena bos → gema langsung datang
{
  const asli = majuKisah;
  majuKisah = function (k) {
    asli(k);
    const L = langkahKisah(k);
    if (L && L.tipe === "lawan" && areaId === L.area) gemaTunda = { k, t: 0.7 };
  };
}

// gema kalah: bukan hadiah cermin, tapi lanjut kisah
{
  const asli = bosUlangKalah;
  bosUlangKalah = function (m) {
    if (!m.kisah) return asli(m);
    m.dead = true; sfx.die();
    spark(m.x, m.y - m.d.h * 0.5, "#d9c8ff", 30);
    shake = 0.6; victory();
    for (let i = 0; i < 24; i++) parts.push({ x: m.x + rand(-40, 40), y: m.y + rand(-20, 20), z: rand(0, 30), vz: rand(30, 80), vx: rand(-20, 20), vy: rand(-10, 10),
      life: 1.6, max: 1.6, color: i % 2 ? "#e6d8ff" : "#b48cff", s: rand(8, 16), float: true });
    // anak buah gema ikut lenyap menjadi kabut
    for (const a of monsters) if (a.induk === m && !a.dead) { a.dead = true; a.respawn = 1e9; spark(a.x, a.y - 20, "#b48cff", 10); }
    const k = kisahById(m.kisah), L = k && langkahKisah(k);
    saveSoon();
    if (!L || L.tipe !== "lawan") return;
    gemaUsai = true;
    setTimeout(() => percakapan(L.baris, () => { gemaUsai = false; majuKisah(k); }, null, "kisah-" + k.id + "-lawan-akhir"), 900);
  };
}

// ---------- Penanda kabut gema ----------
GAMBAR_OBJEK.gemaKisah = function (n, time) {
  const x = n.x, y = n.y, d = 0.5 + 0.5 * Math.sin(time * 2.4);
  const g = ctx.createRadialGradient(x, y - 18, 4, x, y - 18, 54);
  g.addColorStop(0, `rgba(180,140,255,${0.35 + 0.2 * d})`); g.addColorStop(1, "rgba(120,80,200,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 18, 54, 0, 6.28); ctx.fill();
  ctx.save(); ctx.translate(x, y - 16);
  for (let i = 0; i < 3; i++) {
    ctx.rotate(time * (0.8 + i * 0.3));
    ctx.strokeStyle = `rgba(${200 - i * 30},${170 - i * 30},255,${0.75 - i * 0.18})`; ctx.lineWidth = 3 - i * 0.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 22 - i * 5, 9 - i * 2, 0, 0, 4.4); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, 20, 6, 0, 0, 6.28); ctx.fill();
  labelObjek(n, WARNA_KISAH, 50);
};
TEKA_BICARA.gemaKisah = function (n) {
  const k = kisahById(n.kisah);
  if (k) mulaiLawanKisah(k);
};

// ---------- Daftar misi: arahkan ke arena ----------
{
  const asli = targetKisah;
  targetKisah = function (k) {
    const L = langkahKisah(k);
    if (L && L.tipe === "lawan") { const g = gemaHidup(); return g && areaId === L.area ? { area: areaId, x: g.x, y: g.y } : titikGema(L); }
    return asli(k);
  };
}

// ---------- Catatan rilis ----------
{
  const r = CATATAN_RILIS.find((c) => c.versi === "0.10.2-beta");
  if (r) r.baru.push(["Pertarungan kisah bos: setelah membaca prasasti di setiap kisah bos, kau harus menghadapi Gema sang bos, sisa perasaannya yang masih tertinggal, sebelum kisahnya selesai.", "Boss tale fights: after reading the inscription in every boss tale, you must face the boss's Echo, the feelings it left behind, before the tale can end."]);
}
