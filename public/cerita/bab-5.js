// Bab 5 · Naga Kencana (cerita utama). Dibuat untuk Laga Nusantara.
"use strict";
const CERITA_BAB5 = [
  // ===== EP 1 =====
  { bab: "Bab 5 · Naga Kencana", ep: 1, judul: "Di Atas Awan", tipe: "datang", area: "awan",
    tujuan: "Naiki Tangga Pelangi menuju Kampung Awan",
    teks: [
      ["narasi", "Anak tangga terakhir dari cahaya pelangi memudar di bawah kakimu. Kau berdiri di atas hamparan awan yang empuk seperti kapas basah."],
      ["narasi", "Rumah-rumah panggung beratap ijuk berdiri di atas gumpalan awan. Kambing-kambing berbulu putih melompat dari awan ke awan."],
      ["narasi", "Jauh di utara, di balik hutan batu, sebuah puncak hitam mengepulkan asap merah. Kabut itu... berasal dari sana."],
      ["hero", "(Batu Pelangi di sakuku terasa hangat. Sepertinya ia senang sudah pulang.)"],
    ],
    hadiah: { exp: 400, gold: 60 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Above the Clouds", tujuan: "Climb the Rainbow Stair to Cloud Village",
      teks: [
        "The last step of rainbow light fades beneath your feet. You stand on a stretch of cloud as soft as wet cotton.",
        "Stilted houses with palm-fiber roofs sit atop the clouds. White, fluffy goats hop from cloud to cloud.",
        "Far to the north, past a forest of stone, a black peak breathes red smoke. The mist... it comes from there.",
        "(The Rainbow Stone in my pocket feels warm. It seems happy to be home.)",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 1, judul: "Di Atas Awan", tipe: "bicara", npc: "sukma",
    tujuan: "Temui tetua Kampung Awan, Eyang Sukma",
    teks: [
      ["sukma", "Hm? Seorang tamu dari bawah? Sudah lama sekali Tangga Pelangi tidak dibuka. Pasti Laras yang mengirimmu."],
      ["hero", "Benar, Eyang. Saya mencari Naga Kencana. Kabut merahnya sudah sampai ke Wanasari dan Kepulauan Segara."],
      ["sukma", "Wanasari... Kau kenal Wening? Resi Wening yang dulu suka mencuri jambu di kebunku waktu muda?"],
      ["hero", "Resi Wening... mencuri jambu?"],
      ["sukma", "Hohoho! Jangan bilang aku yang cerita. Kalau kau murid Wening, kau tamu kehormatan di sini, Nak."],
      ["sukma", "Istirahatlah dulu. Kenali kampung kami. Ki Angon si gembala sedang kebingungan di ujung kampung. Mungkin kau bisa membantunya."],
    ],
    hadiah: { exp: 400, potion: 2 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Above the Clouds", tujuan: "Meet Eyang Sukma, elder of Cloud Village",
      teks: [
        "Hm? A guest from below? The Rainbow Stair hasn't opened in ages. Laras must have sent you.",
        "That's right, Eyang. I'm looking for the Golden Dragon. Its red mist has reached Wanasari and the Segara Isles.",
        "Wanasari... Do you know Wening? Resi Wening, who used to steal guavas from my garden when he was young?",
        "Resi Wening... stole guavas?",
        "Hohoho! Don't tell him I told you. If you're Wening's pupil, you're an honored guest here, child.",
        "Rest first. Get to know our village. Ki Angon the goatherd is in a fuss at the edge of the village. Perhaps you can help him.",
      ] } },

  // ===== EP 2 =====
  { bab: "Bab 5 · Naga Kencana", ep: 2, judul: "Gembala Kambing Awan", tipe: "bicara", npc: "angon",
    tujuan: "Bicara dengan Ki Angon si gembala",
    teks: [
      ["angon", "Satu, dua, tiga... sebelas? Kemarin dua puluh! Aduh, aduh, kambingku menguap jadi awan lagi!"],
      ["hero", "Kambing bisa menguap, Ki?"],
      ["angon", "Ya tidak, Kisanak, itu cuma kiasan. Mereka disambar Elang Batu! Burung itu dulu jinak, sekarang matanya merah semua."],
      ["angon", "Sarangnya di Hutan Batu, utara kampung. Tolong usir mereka sebelum kambingku tinggal nama... dan tinggal bulu."],
    ],
    hadiah: { exp: 400, gold: 40 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Cloud Goatherd", tujuan: "Talk to Ki Angon the goatherd",
      teks: [
        "One, two, three... eleven? Yesterday there were twenty! Oh dear, my goats have evaporated into clouds again!",
        "Goats can evaporate, Ki?",
        "Of course not, friend, it's a figure of speech. Stone Eagles snatched them! Those birds used to be tame, now their eyes are all red.",
        "Their nests are in the Stone Forest, north of the village. Please drive them off before my goats are nothing but a memory... and some fluff.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 2, judul: "Gembala Kambing Awan", tipe: "pandu", npc: "angon", area: "awan", baru: true,
    ajak: ["Ayo, kutunjukkan jalannya. Sekalian kau lihat padang kambingku. Jangan injak awan yang tipis, nanti kakimu kedinginan.", "Come, I'll show you the way. You can see my goat pasture too. Don't step on the thin clouds, your feet will get cold."],
    titik: [
      { di: [28, 13], baris: [
        ["angon", ["Di sinilah kambing-kambingku biasa merumput. Rumput awan, manisnya seperti tebu. Lihat bekas cakar di tanah itu? Sebesar telapak tanganku.", "This is where my goats usually graze. Cloud grass, sweet as sugarcane. See those claw marks in the ground? As big as my palm."]],
        ["angon", ["Dulu Elang Batu cuma mengambil satu kambing tiap musim, itu pun yang sudah tua. Kami menyebutnya pajak langit. Sekarang mereka rakus seperti pemungut pajak sungguhan.", "Stone Eagles used to take just one goat a season, and only an old one. We called it the sky tax. Now they're as greedy as real tax collectors."]],
      ] },
      { di: [17, 13], baris: [
        ["angon", ["Rumah Eyang Sukma di utara sana. Kalau ada yang aneh di kampung ini, beliau yang paling dulu tahu. Kadang malah sebelum kejadiannya.", "Eyang Sukma's house is up north there. When something odd happens in this village, she knows first. Sometimes even before it happens."]],
        ["hero", ["Eyang Sukma bisa melihat masa depan?", "Eyang Sukma can see the future?"]],
        ["angon", ["Entahlah. Mungkin beliau cuma sudah hidup cukup lama sampai semua kejadian terasa pernah terjadi. Hehe.", "Who knows. Maybe she's just lived long enough that everything feels like it's happened before. Heh."]],
      ] },
      { di: [17, 6], baris: [
        ["angon", ["Nah, ini gerbang utara. Di baliknya Hutan Batu. Pilar-pilarnya setinggi menara, dan elang-elang itu bersarang di puncaknya.", "Well, here's the north gate. Beyond it lies the Stone Forest. Its pillars are tall as towers, and those eagles nest at the very top."]],
        ["angon", ["Aku sampai sini saja. Bukan takut, lho. Cuma... kambing-kambingku perlu dihitung lagi. Siapa tahu bertambah.", "I'll stop here. Not because I'm scared, mind you. It's just... my goats need counting again. Who knows, maybe there are more now."]],
      ] },
    ],
    tujuan: "Ikuti Ki Angon ke gerbang utara Kampung Awan",
    teks: [
      ["narasi", "Dari gerbang utara, kau melihat Hutan Batu: ratusan pilar kelabu menjulang dari lautan awan. Bayangan-bayangan bersayap berputar di atasnya."],
      ["narasi", "Sesekali seekor elang menukik, lalu naik lagi sambil memekik. Pekikannya serak, seperti burung yang lupa cara bernyanyi."],
      ["angon", "Itu mereka. Hati-hati, Kisanak. Dan kalau kau lihat kambing belang yang perutnya buncit, namanya Si Gembul. Dia paling hobi kabur."],
    ],
    hadiah: { exp: 420, gold: 40 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Cloud Goatherd", tujuan: "Follow Ki Angon to Cloud Village's north gate",
      teks: [
        "From the north gate, you see the Stone Forest: hundreds of gray pillars rising from a sea of clouds. Winged shadows circle above them.",
        "Now and then an eagle dives, then climbs again with a shriek. Its cry is hoarse, like a bird that has forgotten how to sing.",
        "That's them. Be careful, friend. And if you spot a spotted goat with a round belly, his name is Gembul. He loves running off.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 2, judul: "Gembala Kambing Awan", tipe: "kill", target: "elangBatu", need: 6,
    tujuan: "Kalahkan 6 Elang Batu di Hutan Batu",
    teks: [
      ["narasi", "Elang terakhir jatuh berdebam seperti batu nisan. Dari balik pilar-pilar batu terdengar suara mengembik."],
      ["narasi", "Sembilan kambing awan berdesakan di celah tebing, gemetar tapi selamat. Mereka mengikutimu pulang seperti anak ayam."],
    ],
    hadiah: { exp: 500, gold: 60 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Cloud Goatherd", tujuan: "Defeat 6 Stone Eagles in the Stone Forest",
      teks: [
        "The last eagle crashes down like a tombstone. From behind the stone pillars comes a faint bleating.",
        "Nine cloud goats huddle in a crack in the cliff, shaking but safe. They follow you home like baby chicks.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 2, judul: "Gembala Kambing Awan", tipe: "bicara", npc: "angon",
    tujuan: "Antar kambing-kambing kembali ke Ki Angon",
    teks: [
      ["angon", "Dua puluh! Eh, dua puluh satu? Yang satu ini siapa? Ah, sudahlah, rezeki tidak boleh ditolak!"],
      ["angon", "Terima kasih, Kisanak. Ini susu kambing awan. Diminum, badan seringan kapas. Jangan diminum dekat jurang, nanti terbang."],
      ["angon", "Oh ya, tadi aku lihat Kirana si pemburu mondar-mandir di gerbang utara. Anak itu jago, tapi gengsinya setinggi gunung."],
    ],
    hadiah: { exp: 400, gold: 50, potion: 2 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Cloud Goatherd", tujuan: "Bring the goats back to Ki Angon",
      teks: [
        "Twenty! Wait, twenty-one? Who's this one? Ah, never mind, you don't turn down a blessing!",
        "Thank you, friend. Here's cloud-goat milk. Drink it and you'll feel light as cotton. Don't drink it near a cliff, or you'll float away.",
        "Oh, and I saw Kirana the huntress pacing by the north gate. That girl is skilled, but her pride is as tall as a mountain.",
      ] } },

  // ===== EP 3 =====
  { bab: "Bab 5 · Naga Kencana", ep: 3, judul: "Kirana si Pemburu", tipe: "bicara", npc: "kirana",
    tujuan: "Temui Kirana di gerbang utara Kampung Awan",
    teks: [
      ["kirana", "Jadi kau orang bawah yang membereskan elang-elang itu? Lumayan. Tapi aku bisa melakukannya sendiri, sebenarnya."],
      ["hero", "Tentu saja. Aku cuma kebetulan lewat."],
      ["kirana", "...Hmph. Dengar, arca-arca di Hutan Batu mulai berjalan sendiri. Patung leluhur kami, bangun dan menyerang siapa saja."],
      ["kirana", "Aku sudah menghancurkan lima. Kalau kau memang hebat, coba kalahkan lebih banyak dariku. Itu tantangan, orang bawah."],
    ],
    hadiah: { exp: 400, gold: 40 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Kirana the Huntress", tujuan: "Meet Kirana at the north gate of Cloud Village",
      teks: [
        "So you're the lowlander who dealt with those eagles? Not bad. But I could've done it myself, you know.",
        "Of course. I was just passing by.",
        "...Hmph. Listen, the statues in the Stone Forest have started walking. Our ancestors' statues, awake and attacking anyone.",
        "I've smashed five. If you're really that good, try beating more than me. That's a challenge, lowlander.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 3, judul: "Kirana si Pemburu", tipe: "kill", target: "arcaHidup", need: 7,
    tujuan: "Kalahkan 7 Arca Hidup di Hutan Batu",
    teks: [
      ["narasi", "Arca ketujuh retak dan runtuh. Dari dalam pecahannya, cahaya merah redup berdenyut seperti jantung yang sakit."],
      ["hero", "(Tujuh. Lebih banyak dari lima. Kirana pasti tidak suka ini.)"],
    ],
    hadiah: { exp: 550, gold: 70 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Kirana the Huntress", tujuan: "Defeat 7 Living Statues in the Stone Forest",
      teks: [
        "The seventh statue cracks and crumbles. Inside its fragments, a dim red light throbs like an aching heart.",
        "(Seven. More than five. Kirana won't like this.)",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 3, judul: "Kirana si Pemburu", tipe: "bicara", npc: "kirana",
    tujuan: "Laporkan hasil perburuan kepada Kirana",
    teks: [
      ["kirana", "Tujuh?! Itu... itu karena aku sudah melemahkan mereka duluan! Pasti begitu."],
      ["kirana", "...Baiklah. Kau hebat. Puas? Tapi lihat ini: cahaya merah di dalam arca. Sama seperti warna kabut dari Puncak Naga."],
      ["kirana", "Empu Gora pasti tahu artinya. Pandai besi tua itu paham segala hal tentang batu dan api. Bengkelnya di tengah kampung."],
    ],
    hadiah: { exp: 400, gold: 50 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Kirana the Huntress", tujuan: "Report your hunt to Kirana",
      teks: [
        "Seven?! That's... that's because I'd already weakened them! It must be.",
        "...Fine. You're good. Happy? But look at this: the red light inside the statues. Same color as the mist from Dragon Peak.",
        "Empu Gora will know what it means. That old smith knows everything about stone and fire. His forge is in the middle of the village.",
      ] } },

  // ===== EP 4 =====
  { bab: "Bab 5 · Naga Kencana", ep: 4, judul: "Bara di Tungku", tipe: "bicara", npc: "gora",
    tujuan: "Bicara dengan Empu Gora di bengkel pandai besi",
    teks: [
      ["gora", "Cahaya merah di dalam arca? Hmm. Bawakan aku inti arcanya. Bukan cerita, bukan dugaan. Inti. Aku hanya percaya pada yang bisa kupukul."],
      ["gora", "Dan sekalian bulu Elang Batu. Bulu itu sekeras besi tapi seringan daun. Bahan terbaik untuk sesuatu yang... kau perlukan nanti."],
      ["hero", "Sesuatu yang saya perlukan?"],
      ["gora", "Orang bawah yang naik ke sini cuma punya satu tujuan: puncak itu. Tanpa perlengkapan yang benar, kau akan matang sebelum sampai."],
    ],
    hadiah: { exp: 400 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Embers in the Forge", tujuan: "Talk to Empu Gora at the blacksmith's forge",
      teks: [
        "Red light inside the statues? Hmm. Bring me their cores. Not stories, not guesses. Cores. I only trust what I can hammer.",
        "And Stone Eagle feathers while you're at it. Hard as iron, light as a leaf. The finest material for something you'll... need later.",
        "Something I'll need?",
        "Lowlanders who climb up here only ever want one thing: that peak. Without the right gear, you'll be cooked before you get there.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 4, judul: "Bara di Tungku", tipe: "collect", item: "intiArca", need: 4, dari: "arcaHidup", peluang: 0.5,
    tujuan: "Kumpulkan 4 Inti Arca dari Arca Hidup",
    teks: [
      ["narasi", "Empat inti arca berdenyut pelan di tasmu, hangat seperti batu yang dijemur seharian."],
    ],
    hadiah: { exp: 500, gold: 60 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Embers in the Forge", tujuan: "Collect 4 Statue Cores from Living Statues",
      teks: [
        "Four statue cores pulse softly in your bag, warm like stones left out in the sun all day.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 4, judul: "Bara di Tungku", tipe: "collect", item: "buluElang", need: 5, dari: "elangBatu", peluang: 0.5,
    tujuan: "Kumpulkan 5 Bulu Elang dari Elang Batu",
    teks: [
      ["narasi", "Lima helai bulu elang berkilau abu-abu. Saat diketuk, bunyinya berdenting seperti logam."],
    ],
    hadiah: { exp: 500, gold: 60 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Embers in the Forge", tujuan: "Collect 5 Eagle Feathers from Stone Eagles",
      teks: [
        "Five gleaming grey eagle feathers. When tapped, they ring like metal.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 4, judul: "Bara di Tungku", tipe: "bicara", npc: "gora",
    tujuan: "Bawa inti arca dan bulu elang kepada Empu Gora",
    teks: [
      ["gora", "Hmm... Inti ini tidak jahat. Ia kesakitan. Seperti besi yang ditempa terlalu panas, lalu dicelup air dingin terlalu cepat."],
      ["gora", "Arca-arca itu dipahat dari batu Puncak Naga. Mereka ikut merasakan apa pun yang dirasakan sang naga."],
      ["gora", "Bulu ini akan kujadikan jubah penahan panas. Butuh waktu. Sementara itu, tanyakan pada Eyang Sukma soal naga itu. Dia lebih tua dari tungkuku."],
    ],
    hadiah: { exp: 450, gold: 80 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Embers in the Forge", tujuan: "Bring the statue cores and eagle feathers to Empu Gora",
      teks: [
        "Hmm... These cores aren't evil. They're in pain. Like iron forged too hot, then plunged into cold water too fast.",
        "Those statues were carved from Dragon Peak stone. They feel whatever the dragon feels.",
        "I'll make these feathers into a heat-proof cloak. It'll take time. Meanwhile, ask Eyang Sukma about that dragon. She's older than my forge.",
      ] } },

  // ===== EP 5 =====
  { bab: "Bab 5 · Naga Kencana", ep: 5, judul: "Jantung yang Retak", tipe: "bicara", npc: "sukma",
    tujuan: "Tanyakan kisah Naga Kencana kepada Eyang Sukma",
    teks: [
      ["sukma", "Duduklah, Nak. Dahulu kala, Naga Kencana adalah penjaga negeri ini. Napasnya menghangatkan awan, sisiknya menuntun hujan ke bawah."],
      ["sukma", "Di dadanya tertanam mustika emas, jantung dari segala mustika. Mustika Bumi, Tirta, dan Bayu yang kau kumpulkan hanyalah percikannya."],
      ["sukma", "Lalu datang seorang raja dari bawah. Serakah. Ia ingin mustika itu untuk dirinya sendiri, dan menikam dada sang naga saat ia tidur."],
      ["sukma", "Raja itu gagal, tapi mustikanya retak. Naga tertidur dalam sakit selama ratusan tahun. Kabut merah itu... adalah rasa sakitnya."],
      ["hero", "Jadi naga itu bukan jahat. Dia terluka."],
      ["sukma", "Begitulah. Dan rasa sakit yang dibiarkan akan menjadi amarah. Anak-anaknya kini turun ke tepi Hutan Batu. Itu pertanda ia mulai bangun."],
    ],
    hadiah: { exp: 500, potion: 1 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Cracked Heart", tujuan: "Ask Eyang Sukma about the Golden Dragon",
      teks: [
        "Sit, child. Long ago, the Golden Dragon was this land's guardian. Its breath warmed the clouds, its scales guided the rain below.",
        "In its chest lay a golden gem, the heart of all gems. The Earth, Water, and Wind Gems you gathered are only its sparks.",
        "Then a king came from below. A greedy one. He wanted the gem for himself, and stabbed the dragon's chest while it slept.",
        "The king failed, but the gem cracked. The dragon has slept in pain for centuries. The red mist... is its pain.",
        "So the dragon isn't evil. It's wounded.",
        "Just so. And pain left alone turns to rage. Its young now descend to the edge of the Stone Forest. A sign it's beginning to wake.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 5, judul: "Jantung yang Retak", tipe: "kill", target: "anakNaga", need: 6,
    tujuan: "Halau 6 Anak Naga di tepi Hutan Batu",
    teks: [
      ["narasi", "Anak naga terakhir mendesis, lalu terbang terhuyung kembali ke arah puncak. Ekornya meninggalkan jejak bara di udara."],
      ["narasi", "Mereka tidak menyerang karena lapar. Mereka menyerang seperti anak kecil yang ketakutan, melindungi induknya yang sedang sakit."],
    ],
    hadiah: { exp: 600, gold: 80 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Cracked Heart", tujuan: "Drive off 6 Dragon Whelps at the Stone Forest's edge",
      teks: [
        "The last whelp hisses, then flaps unsteadily back toward the peak, its tail leaving a trail of embers in the air.",
        "They don't attack out of hunger. They attack like frightened children, protecting a parent who is sick.",
      ] } },

  // ===== EP 6 =====
  { bab: "Bab 5 · Naga Kencana", ep: 6, judul: "Penjaga Celah", tipe: "bicara", npc: "kirana",
    tujuan: "Bicara dengan Kirana tentang jalan ke Puncak Naga",
    teks: [
      ["kirana", "Kau mau ke Puncak Naga? Gila. Tapi... aku juga sudah lama ingin ke sana."],
      ["kirana", "Masalahnya, satu-satunya celah ke puncak dijaga Kelabang Raksasa. Kakinya seratus, racunnya bisa melelehkan batu."],
      ["kirana", "Ayahku pemburu terbaik kampung ini. Ia pergi ke celah itu sepuluh tahun lalu dan tidak pernah kembali."],
      ["hero", "Aku akan menghadapinya. Bukan untuk tantangan. Untuk ayahmu juga."],
      ["kirana", "...Jangan sok baik. Tapi... terima kasih. Sarangnya di ujung Hutan Batu, di bawah gerbang batu besar. Hati-hati, orang bawah."],
    ],
    hadiah: { exp: 450, potion: 2 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Guardian of the Pass", tujuan: "Talk to Kirana about the way to Dragon Peak",
      teks: [
        "You want to go to Dragon Peak? You're crazy. But... I've wanted to go there for a long time too.",
        "The problem is, the only pass to the peak is guarded by the Giant Centipede. A hundred legs, and venom that can melt stone.",
        "My father was the best hunter in this village. He went to that pass ten years ago and never came back.",
        "I'll face it. Not for the challenge. For your father, too.",
        "...Don't act all noble. But... thank you. Its lair is at the far end of the Stone Forest, under the great stone gate. Be careful, lowlander.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 6, judul: "Penjaga Celah", tipe: "bos", monster: "kelabang",
    tujuan: "Kalahkan Kelabang Raksasa di ujung Hutan Batu",
    teks: [
      ["narasi", "Kelabang Raksasa menggeliat untuk terakhir kalinya, lalu ambruk. Seratus kakinya berhenti bergerak satu per satu."],
      ["narasi", "Gerbang batu besar di belakangnya berderak terbuka. Angin panas berbau belerang berembus dari jalan setapak menuju Puncak Naga."],
      ["narasi", "Di dekat sarang, kau menemukan sebilah pisau berburu tua berukir burung elang. Pegangannya bertuliskan satu nama: Kirana."],
    ],
    hadiah: { exp: 900, gold: 200 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Guardian of the Pass", tujuan: "Defeat the Giant Centipede at the Stone Forest's end",
      teks: [
        "The Giant Centipede writhes one last time, then collapses. Its hundred legs stop moving, one by one.",
        "The great stone gate behind it creaks open. A hot, sulfurous wind blows down the path toward Dragon Peak.",
        "Near the lair, you find an old hunting knife carved with an eagle. A single name is etched on its handle: Kirana.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 6, judul: "Penjaga Celah", tipe: "bicara", npc: "kirana",
    tujuan: "Kembalikan pisau berburu itu kepada Kirana",
    teks: [
      ["kirana", "Ini... pisau Ayah. Dia mengukir namaku di sini waktu aku lahir. Dia bilang, supaya ia selalu ingat jalan pulang."],
      ["kirana", "Jadi dia sampai sejauh itu. Dia bertarung sampai akhir."],
      ["kirana", "...Jangan lihat aku begitu. Mataku cuma kelilipan debu batu. Pergilah ke Empu Gora. Jubahmu pasti sudah jadi."],
    ],
    hadiah: { exp: 450, gold: 60 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Guardian of the Pass", tujuan: "Return the hunting knife to Kirana",
      teks: [
        "This... is Father's knife. He carved my name here when I was born. He said it was so he'd always remember the way home.",
        "So he made it that far. He fought to the very end.",
        "...Don't look at me like that. I just got stone dust in my eyes. Go see Empu Gora. Your cloak must be ready by now.",
      ] } },

  // ===== EP 7 =====
  { bab: "Bab 5 · Naga Kencana", ep: 7, judul: "Restu Kampung Awan", tipe: "bicara", npc: "gora",
    tujuan: "Ambil jubah bulu elang dari Empu Gora",
    teks: [
      ["gora", "Tepat waktu. Jubah bulu elang, ditempa dengan bara inti arca. Lava tidak akan memanggangmu, paling-paling cuma bikin gerah."],
      ["gora", "Satu lagi. Di puncak nanti, kumpulkan sisik api yang rontok dari anak-anak naga. Sisik itu bergetar kalau dekat dengan induknya."],
      ["gora", "Ikuti getarannya, dan kau akan menemukan sarang sang naga. Puncak itu luas. Tanpa penunjuk, kau bisa berputar-putar sampai tua."],
    ],
    hadiah: { exp: 500, gold: 100 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Blessing of Cloud Village", tujuan: "Collect the eagle-feather cloak from Empu Gora",
      teks: [
        "Right on time. An eagle-feather cloak, tempered with statue-core embers. Lava won't roast you. At worst it'll make you sweaty.",
        "One more thing. Up on the peak, gather the fire scales the whelps shed. Those scales tremble when they're near their mother.",
        "Follow the trembling and you'll find the dragon's lair. That peak is vast. Without a guide, you could wander until you're old.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 7, judul: "Restu Kampung Awan", tipe: "bicara", npc: "angon",
    tujuan: "Pamit kepada Ki Angon",
    teks: [
      ["angon", "Kau mau ke puncak? Wah, wah. Kalau begitu bawa ini: keju kambing awan. Bekal paling ampuh se-Negeri Awan."],
      ["hero", "Ampuh untuk apa, Ki?"],
      ["angon", "Baunya, Kisanak. Naga pun bakal mundur tiga langkah. Hahaha! Tidak, tidak, itu ramuan penyembuh. Hati-hati, ya."],
    ],
    hadiah: { exp: 400, potion: 3 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Blessing of Cloud Village", tujuan: "Say goodbye to Ki Angon",
      teks: [
        "You're heading to the peak? My, my. Then take this: cloud-goat cheese. The most powerful provision in all the Cloud Realm.",
        "Powerful how, Ki?",
        "The smell, friend. Even a dragon would back off three steps. Hahaha! No, no, these are healing draughts. Take care, alright?",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 7, judul: "Restu Kampung Awan", tipe: "bicara", npc: "sukma",
    tujuan: "Minta restu Eyang Sukma sebelum berangkat",
    teks: [
      ["sukma", "Jadi saatnya sudah tiba. Dengar baik-baik, Nak: jangan pergi ke sana untuk membunuh."],
      ["sukma", "Kalahkan amarahnya, tapi rawat lukanya. Mustika Bumi, Tirta, dan Bayu milikmu adalah percikan jantungnya. Kembalikan cahayanya."],
      ["hero", "Bagaimana kalau dia tidak mau mendengar?"],
      ["sukma", "Makhluk yang kesakitan memang jarang mau mendengar. Tapi ia akan mengingat siapa yang datang dengan tangan terbuka. Pergilah, cucu Wening."],
    ],
    hadiah: { exp: 500 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Blessing of Cloud Village", tujuan: "Ask for Eyang Sukma's blessing before you leave",
      teks: [
        "So the time has come. Listen well, child: do not go there to kill.",
        "Defeat its rage, but tend its wound. Your Earth, Water, and Wind Gems are sparks of its heart. Give back its light.",
        "What if it won't listen?",
        "A creature in pain rarely listens. But it will remember who came with open hands. Go now, grandchild of Wening.",
      ] } },

  // ===== EP 8 =====
  { bab: "Bab 5 · Naga Kencana", ep: 8, judul: "Tanah Bara", tipe: "datang", area: "puncakNaga",
    tujuan: "Lewati gerbang batu dan mendaki ke Puncak Naga",
    teks: [
      ["narasi", "Puncak Naga terbentang luas: batu hitam retak-retak, sungai lava yang menggelegak pelan, dan langit yang merah seperti senja abadi."],
      ["narasi", "Jubah bulu elang berdesir, menahan panas yang menyengat. Tanpa jubah ini, kulitmu pasti sudah melepuh."],
      ["narasi", "Dari kejauhan terdengar suara berat, seperti gunung yang bernapas. Lalu sunyi. Lalu napas itu terdengar lagi, terputus-putus, kesakitan."],
      ["hero", "(Gora bilang puncak ini luas. Dia tidak bilang seluas ini.)"],
      ["narasi", "Seekor anak naga melintas di atas kepalamu. Sebutir sisik merah rontok dari tubuhnya, jatuh berdenting, dan bergetar pelan di atas batu."],
    ],
    hadiah: { exp: 600, gold: 100 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Land of Embers", tujuan: "Pass the stone gate and climb to Dragon Peak",
      teks: [
        "Dragon Peak stretches wide: cracked black rock, rivers of lava bubbling slowly, and a sky as red as an endless dusk.",
        "The eagle-feather cloak rustles, holding back the searing heat. Without it, your skin would already be blistering.",
        "From far away comes a heavy sound, like a mountain breathing. Then silence. Then the breath again, ragged and pained.",
        "(Gora said this peak was vast. He didn't say it was THIS vast.)",
        "A dragon whelp passes overhead. A red scale falls from its body, lands with a clink, and trembles softly on the rock.",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 8, judul: "Tanah Bara", tipe: "collect", item: "sisikApi", need: 5, dari: "anakNaga", peluang: 0.5,
    tujuan: "Kumpulkan 5 Sisik Api dari Anak Naga di Puncak Naga",
    teks: [
      ["narasi", "Kelima sisik api bergetar bersamaan di genggamanmu, berdengung lirih seperti tembang yang sedih."],
      ["narasi", "Getarannya makin kuat ke arah kawah terbesar di jantung puncak. Di sanalah sang naga menunggu."],
      ["hero", "(Mustika Bumi, Tirta, Bayu... kalian juga ikut bergetar. Kalian merindukan rumah, ya?)"],
    ],
    hadiah: { exp: 700, gold: 120 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "Land of Embers", tujuan: "Collect 5 Fire Scales from Dragon Whelps on Dragon Peak",
      teks: [
        "All five fire scales tremble at once in your grip, humming softly like a sorrowful song.",
        "The trembling grows stronger toward the largest crater at the heart of the peak. That is where the dragon waits.",
        "(Earth, Water, Wind Gems... you're trembling too. You miss home, don't you?)",
      ] } },

  // ===== EP 9 =====
  { bab: "Bab 5 · Naga Kencana", ep: 9, judul: "Naga Kencana", tipe: "kill", target: "anakNaga", need: 8,
    tujuan: "Tembus 8 Anak Naga yang menjaga kawah sang naga",
    teks: [
      ["narasi", "Anak-anak naga terakhir menyingkir, mengepakkan sayap ke langit merah. Jalan ke kawah terbuka."],
      ["narasi", "Di tengah kawah, melingkar di atas danau lava, terbaring seekor naga raksasa bersisik emas kusam. Di dadanya, sebuah retakan memancarkan kabut merah."],
      ["naga", "SIAPA... YANG BERANI... MENDEKAT? KAU... BERBAU MANUSIA BAWAH. SAMA SEPERTI DIA. PERGIIII!"],
    ],
    hadiah: { exp: 700, gold: 120 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Golden Dragon", tujuan: "Break through 8 Dragon Whelps guarding the crater",
      teks: [
        "The last of the whelps scatter, flapping into the red sky. The way to the crater lies open.",
        "In the crater's center, coiled over a lake of lava, lies a giant dragon with dull golden scales. A crack in its chest leaks red mist.",
        "WHO... DARES... APPROACH? YOU... SMELL OF THE LOWLANDS. JUST LIKE HIM. BEGONE!",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 9, judul: "Naga Kencana", tipe: "bos", monster: "naga",
    tujuan: "Tenangkan amarah Naga Kencana di Puncak Naga",
    teks: [
      ["narasi", "Naga Kencana roboh ke tepi danau lava. Napasnya berat. Matanya yang merah perlahan meredup menjadi kuning keemasan."],
      ["naga", "Kau... tidak menikamku saat aku jatuh. Mengapa?"],
      ["hero", "Aku tidak datang untuk mengambil. Aku datang untuk mengembalikan."],
      ["narasi", "Kau mengangkat Mustika Bumi, Tirta, dan Bayu. Ketiganya melayang, berputar, lalu meresap ke retakan di dada sang naga."],
      ["narasi", "Retakan itu menutup dengan cahaya emas yang menyilaukan. Kabut merah tersedot kembali, lenyap seperti embun disapu mentari pagi."],
      ["naga", "Rasa sakit... ratusan tahun... hilang. Terima kasih, manusia kecil. Ambillah ini, sepotong cahayaku. Aku akan tidur sekarang. Tidur yang tenang."],
      ["narasi", "Naga Kencana meletakkan kepalanya dan memejamkan mata. Anak-anaknya turun, meringkuk di sisinya. Untuk pertama kalinya, langit puncak berwarna biru."],
    ],
    hadiah: { exp: 1000, gold: 500, item: "mustikaKencana" },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Golden Dragon", tujuan: "Calm the Golden Dragon's rage on Dragon Peak",
      teks: [
        "The Golden Dragon collapses at the edge of the lava lake. Its breathing is heavy. Its red eyes slowly fade to a golden yellow.",
        "You... did not stab me when I fell. Why?",
        "I didn't come to take. I came to give back.",
        "You raise the Earth, Water, and Wind Gems. All three float up, spin, then sink into the crack in the dragon's chest.",
        "The crack seals with a blinding golden light. The red mist is drawn back in, vanishing like dew under the morning sun.",
        "The pain... centuries of it... gone. Thank you, little human. Take this, a piece of my light. I will sleep now. A peaceful sleep.",
        "The Golden Dragon lays down its head and closes its eyes. Its young descend and curl up at its side. For the first time, the sky over the peak is blue.",
      ] } },

  // ===== EP 10 =====
  { bab: "Bab 5 · Naga Kencana", ep: 10, judul: "Kabut Terakhir", tipe: "bicara", npc: "sukma",
    tujuan: "Kembali ke Kampung Awan dan temui Eyang Sukma",
    teks: [
      ["sukma", "Kau lihat langit itu, Nak? Biru. Benar-benar biru. Sudah lama sekali aku tidak melihatnya dari sini."],
      ["sukma", "Mustika Kencana di tanganmu... ia hangat, tapi tidak membakar. Begitulah seharusnya kekuatan: menghangatkan, bukan menguasai."],
      ["sukma", "Kirana sudah memasang pisau ayahnya di gerbang utara. Ki Angon menghitung kambingnya sambil bernyanyi. Gora? Dia tertidur di depan tungku."],
      ["sukma", "Kampung ini berutang padamu. Tapi ada seseorang di bawah sana yang pasti menunggu kabar. Pulanglah ke Wanasari, temui Wening."],
      ["sukma", "Dan sampaikan padanya: Sukma masih ingat soal jambu-jambu itu. Hohoho!"],
    ],
    hadiah: { exp: 800, gold: 200 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Last Mist", tujuan: "Return to Cloud Village and see Eyang Sukma",
      teks: [
        "Do you see that sky, child? Blue. Truly blue. It's been so long since I've seen it from here.",
        "The Kencana Gem in your hand... it's warm, but it doesn't burn. That's how power should be: to warm, not to rule.",
        "Kirana has hung her father's knife on the north gate. Ki Angon counts his goats while singing. Gora? He fell asleep in front of his forge.",
        "This village owes you. But someone down below is surely waiting for news. Go home to Wanasari, see Wening.",
        "And tell him: Sukma still remembers those guavas. Hohoho!",
      ] } },
  { bab: "Bab 5 · Naga Kencana", ep: 10, judul: "Kabut Terakhir", tipe: "bicara", npc: "resi",
    tujuan: "Pulang ke Desa Wanasari dan temui Resi Wening",
    teks: [
      ["resi", "Nak! Kau pulang! Lihat, langit Gunung Geni sudah bersih. Kabut merah itu lenyap pagi ini, seperti tak pernah ada."],
      ["hero", "Naga Kencana sudah tenang, Resi. Jantungnya pulih. Dia tidak jahat. Dia hanya kesakitan, terlalu lama."],
      ["resi", "Begitu rupanya. Ratusan tahun kita takut pada naga itu, padahal yang seharusnya kita takuti adalah keserakahan kita sendiri."],
      ["hero", "Oh ya, Resi. Eyang Sukma titip salam. Katanya beliau masih ingat soal jambu-jambu itu."],
      ["resi", "...Ehem. Sukma masih hidup, ya? Perempuan itu tidak pernah lupa apa pun. Ehem. Lupakan soal jambu."],
      ["resi", "Ketika kau pertama datang, kau hanya seorang pengembara tanpa nama. Kini Wanasari, Segara, dan Negeri Awan mengenalmu sebagai penyelamat."],
      ["narasi", "Malam itu Desa Wanasari berpesta. Ki Lurah berpidato terlalu panjang, Mbok Darmi membagikan jamu gratis, dan Pak Joko akhirnya bisa tidur nyenyak."],
      ["narasi", "Naga Kencana bermimpi indah di atas awan. Tapi saat pesta usai, Resi Wening terpaku: bayangan hitam merayap pelan di tepi sawah, lalu lenyap..."],
    ],
    hadiah: { exp: 1000, gold: 500 },
    en: { bab: "Chapter 5 · The Golden Dragon", judul: "The Last Mist", tujuan: "Return to Wanasari Village and see Resi Wening",
      teks: [
        "Child! You're home! Look, the sky over Mount Geni is clear. The red mist vanished this morning, as if it had never been.",
        "The Golden Dragon is at peace, Resi. Its heart is healed. It wasn't evil. It was just in pain, for far too long.",
        "So that's how it was. For centuries we feared that dragon, when what we should have feared was our own greed.",
        "Oh, Resi. Eyang Sukma sends her regards. She says she still remembers those guavas.",
        "...Ahem. Sukma's still alive, is she? That woman never forgets anything. Ahem. Forget about the guavas.",
        "When you first came, you were just a nameless wanderer. Now Wanasari, Segara, and the Cloud Realm know you as their savior.",
        "That night, Wanasari Village held a feast. Ki Lurah gave a speech that was far too long, Mbok Darmi handed out free jamu, and Pak Joko finally slept soundly.",
        "Above the clouds, the Golden Dragon dreamed sweetly. But as the feast ended, Resi Wening froze: a black shadow crept along the rice fields, then vanished...",
      ] } },
];

// Cutscene & pertanyaan tambahan Bab 5 (digabung di cerita/arc1-tambahan.js).
// Kunci sama seperti adegan.js / tanya.js: "akhir<n>", "b<n>e<m>:<tipe>", "b<n>e<m>:<npc>".
const ADEGAN_BAB5 = {
  "b5e5:bicara": [
    { gelap: 0.75, lama: 1 },
    { narasi: ["Eyang Sukma menaburkan sejumput abu ke tungku kecil di depannya. Asapnya naik, berpilin, lalu membentuk rupa seekor naga emas yang tidur melingkar di atas awan.", "Eyang Sukma sprinkles a pinch of ash into the small brazier before her. The smoke rises, twists, and takes the shape of a golden dragon sleeping coiled upon the clouds."] },
    { narasi: ["Asap itu bergeser, membentuk sosok lain: seorang lelaki bermahkota tinggi, mengendap-endap dengan keris terhunus di tangan.", "The smoke shifts into another figure: a man in a tall crown, creeping forward with a drawn kris in his hand."] },
    { kilat: true }, { guncang: 0.4 },
    { narasi: ["Lalu asap itu buyar. Yang tersisa hanya bau hangus, dan napas Eyang Sukma yang tiba-tiba terdengar sangat tua.", "Then the smoke scatters. All that remains is a scorched smell, and Eyang Sukma's breathing, which suddenly sounds very old."] },
    { gelap: 0, lama: 0.8 },
    { kata: "sukma", teks: ["Nenekku menunjukkan asap ini waktu aku masih kecil. Aku menangis tiga hari. Bukan karena takut, Nak, tapi karena kasihan pada naganya.", "My grandmother showed me this smoke when I was little. I cried for three days. Not from fear, child, but from pity for the dragon."] },
    { kata: "hero", teks: ["Raja itu... siapa namanya, Eyang?", "That king... what was his name, Eyang?"] },
    { kata: "sukma", teks: ["Nenekku tak pernah mau menyebutnya. Katanya, nama orang serakah jangan sering diucapkan. Nanti ia merasa dirindukan.", "My grandmother never would say it. She said a greedy man's name shouldn't be spoken often. Or he'll think he's missed."] },
    { emosi: "pemain", ikon: "…" },
  ],
  "b5e6:bos": [
    { gelap: 0.45, lama: 0.8 },
    { narasi: ["Angin panas dari celah berembus pelan, membawa abu halus. Di dinding batu dekat sarang, kau melihat goresan-goresan pisau, berderet rapi seperti hitungan hari.", "Hot wind drifts from the pass, carrying fine ash. On the rock wall near the nest, you notice knife scratches in neat rows, like a count of days."] },
    { gelap: 0, lama: 0.8 },
    { emosi: "pemain", ikon: "…" },
    { narasi: ["Di ujung deretan itu terukir gambar kecil: seekor elang, dan seorang anak perempuan berkepang dua. Pahatannya kasar, tapi dibuat dengan sabar.", "At the end of the rows a small picture is carved: an eagle, and a little girl with two braids. The carving is rough, but patiently made."] },
    { kata: "hero", teks: ["Ayah Kirana bertahan di sini cukup lama... dan setiap hari ia memikirkan putrinya.", "Kirana's father held out here for a long time... and every day he thought of his daughter."] },
    { kata: "hero", teks: ["Pisau ini akan kubawa pulang, Pak. Jalan pulangnya sudah terbuka sekarang.", "I'll bring this knife home, sir. The way home is open now."] },
    { guncang: 0.5 },
    { narasi: ["Dari arah puncak terdengar raungan panjang, berat dan serak, seperti gunung yang mengerang dalam tidurnya. Lalu sunyi lagi.", "From the direction of the peak comes a long roar, heavy and hoarse, like a mountain groaning in its sleep. Then silence again."] },
  ],
};
const TANYA_BAB5 = {
  "b5e1:sukma": [
    { tanya: ["Bagaimana Eyang mengenal Resi Wening?", "How do you know Resi Wening, Eyang?"], jawab: [
      ["sukma", ["Dulu, waktu Tangga Pelangi masih sering dibuka, gurunya Wening suka berkunjung ke sini. Wening kecil selalu ikut, membawa tas yang lebih besar dari badannya.", "Long ago, when the Rainbow Stair still opened often, Wening's teacher used to visit. Little Wening always tagged along, carrying a bag bigger than he was."]],
      ["sukma", ["Gurunya bertukar kitab denganku. Wening bertukar... yah, jambuku dengan perutnya. Hohoho! Anak yang manis, sebenarnya. Pendiam, tapi matanya selalu bertanya.", "His teacher traded books with me. Wening traded... well, my guavas for his belly. Hohoho! A sweet child, really. Quiet, but his eyes were always asking questions."]],
    ] },
    { tanya: ["Kenapa kampung ini dibangun di atas awan?", "Why was this village built on the clouds?"], jawab: [
      ["sukma", ["Leluhur kami dulu penjaga sang naga. Mereka ingin tinggal dekat dengannya, supaya bisa mendengar kalau ia sakit atau sedih.", "Our ancestors were the dragon's keepers. They wanted to live close to it, so they could hear if it was ill or sad."]],
      ["sukma", ["Sayangnya, lama-lama kami lupa cara mendengarkan. Kami terlalu sibuk menghitung kambing dan menempa besi. Itulah yang paling kusesali.", "Sadly, over time we forgot how to listen. We got too busy counting goats and forging iron. That's what I regret most."]],
    ] },
  ],
  "b5e5:sukma": [
    { tanya: ["Kenapa raja itu begitu menginginkan mustika naga?", "Why did that king want the dragon's gem so badly?"], jawab: [
      ["sukma", ["Kata orang, ia takut mati. Kerajaannya kaya, istananya megah, tapi ia tahu suatu hari semua itu akan ditinggalkannya.", "They say he feared death. His kingdom was rich, his palace grand, but he knew one day he would have to leave it all."]],
      ["sukma", ["Orang yang takut kehilangan bisa jadi lebih berbahaya daripada orang yang ingin memiliki, Nak. Ingat itu kalau kau bertemu orang seperti dia.", "Someone afraid of losing can be more dangerous than someone who wants to own, child. Remember that if you meet someone like him."]],
    ] },
    { tanya: ["Apa anak-anak naga itu bisa diselamatkan?", "Can the dragon's children be saved?"], jawab: [
      ["sukma", ["Mereka seperti anak kecil yang ibunya demam. Menangis, menggigit, menendang. Kalau induknya pulih, mereka pun akan tenang.", "They're like little children whose mother has a fever. Crying, biting, kicking. If their mother recovers, they'll calm down too."]],
      ["sukma", ["Jadi pukul mereka secukupnya saja, Nak. Usir, jangan habisi. Mereka masih punya banyak tahun untuk belajar menjadi penjaga.", "So strike them only as much as you must, child. Drive them off, don't finish them. They still have many years to learn to be guardians."]],
    ] },
  ],
  "b5e7:gora": [
    { tanya: ["Sudah berapa lama Empu menempa besi?", "How long have you been forging, Empu?"], jawab: [
      ["gora", ["Sejak tanganku cukup kuat mengangkat palu. Keluargaku pandai besi turun-temurun. Buyutku, kakekku, ayahku. Semuanya keras kepala. Itu juga warisan.", "Since my hands were strong enough to lift a hammer. My family's been smiths for generations. My great-grandfather, my grandfather, my father. All stubborn. That's an inheritance too."]],
      ["gora", ["Besi itu jujur, Nak. Kalau kau terburu-buru, ia retak. Kalau kau sabar, ia menurut. Manusia saja yang suka pura-pura.", "Iron is honest, child. Rush it, and it cracks. Be patient, and it obeys. Only people like to pretend."]],
    ] },
    { tanya: ["Apa jubah ini benar-benar tahan lava?", "Can this cloak really withstand lava?"], jawab: [
      ["gora", ["Tahan panasnya, ya. Tahan kalau kau berenang di lava? Tidak. Jubah ini untuk orang yang pintar, bukan untuk orang yang nekat.", "Withstand the heat, yes. Withstand you swimming in lava? No. This cloak is for clever people, not reckless ones."]],
    ] },
  ],
  "b5e7:angon": [
    { tanya: ["Si Gembul sudah pulang, Ki?", "Has Gembul come home, Ki?"], jawab: [
      ["angon", ["Sudah! Ia pulang sendiri tadi pagi, perutnya makin buncit. Entah makan apa di Hutan Batu. Mungkin lumut. Mungkin harga dirinya.", "He has! Came back on his own this morning, belly rounder than ever. Who knows what he ate in the Stone Forest. Moss, maybe. Maybe his pride."]],
    ] },
    { tanya: ["Ki Angon tidak pernah ingin turun ke bawah?", "Have you never wanted to go down below, Ki?"], jawab: [
      ["angon", ["Pernah, sekali, waktu muda. Aku ingin lihat laut. Tapi lalu kupikir, siapa yang menghitung kambingku kalau aku pergi? Kambing tidak bisa berhitung, Kisanak.", "Once, when I was young. I wanted to see the sea. But then I thought, who'd count my goats if I left? Goats can't count, friend."]],
      ["angon", ["Kalau kau sudah pulang nanti, ceritakan saja padaku seperti apa laut itu. Asin, katanya? Seasin keju kambingku?", "When you're back, just tell me what the sea is like. Salty, they say? As salty as my goat cheese?"]],
    ] },
  ],
  "b5e7:sukma": [
    { tanya: ["Bagaimana kalau aku gagal, Eyang?", "What if I fail, Eyang?"], jawab: [
      ["sukma", ["Maka kau akan kembali ke sini, kami obati, kami beri makan, lalu kau coba lagi. Begitulah cara semua orang hebat menjadi hebat, Nak.", "Then you'll come back here, we'll tend your wounds, feed you, and you'll try again. That's how every great person became great, child."]],
      ["sukma", ["Yang benar-benar gagal itu hanya orang yang berhenti mencoba, atau orang yang berhasil dengan cara yang salah.", "The only ones who truly fail are those who stop trying, or those who succeed the wrong way."]],
    ] },
  ],
  "b5e10:resi": [
    { tanya: ["Resi benar-benar mencuri jambu Eyang Sukma?", "Did you really steal Eyang Sukma's guavas, Resi?"], jawab: [
      ["resi", ["...Mencuri itu kata yang kasar, Nak. Aku cuma memetik jambu yang jatuh. Sebelum jatuh.", "...Steal is a harsh word, child. I only picked guavas that had fallen. Before they fell."]],
      ["resi", ["Sukma mengejarku keliling kampung pakai sapu lidi. Aku bersembunyi di kandang kambing seharian. Sampai sekarang aku tak suka bau kambing.", "Sukma chased me around the village with a broom. I hid in the goat pen all day. To this day I can't stand the smell of goats."]],
    ] },
    { tanya: ["Apa yang akan Resi lakukan sekarang kabut sudah hilang?", "What will you do now that the mist is gone, Resi?"], jawab: [
      ["resi", ["Tidur, Nak. Tidur panjang tanpa mimpi buruk. Lalu mungkin menanam pohon jambu sendiri. Supaya tidak perlu... memetik punya orang lagi.", "Sleep, child. A long sleep without nightmares. Then maybe plant my own guava tree. So I won't have to... pick other people's anymore."]],
    ] },
  ],
};
