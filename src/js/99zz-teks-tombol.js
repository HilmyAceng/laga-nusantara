// =====================================================================
// TEKS TOMBOL SENTUH: SELALU DI TENGAH & MUAT
// Nama jurus berbeda-beda panjangnya per kelas dan bahasa ("Jimat Penghalang",
// "Earthquake"). Kata yang lebih lebar dari tombol bulat dulu meluber ke kanan
// sehingga tulisannya tidak di tengah dan terpotong. Di sini ukuran huruf tiap
// tombol dikecilkan seperlunya sampai kata terpanjangnya muat.
// Dipasang lewat MutationObserver (teks diganti dari banyak tempat: jurus, bahasa,
// catur) dan ResizeObserver (tombol yang baru tampil, mis. Bicara).
// =====================================================================
"use strict";

{
  const MIN_PX = 7.5;
  const pas = (b) => {
    const s = b.querySelector(":scope > span"); if (!s) return;
    s.style.fontSize = "";
    const ruang = b.clientWidth - 8;            // lebar aman di bagian tengah lingkaran
    if (ruang <= 0) return;
    // lebar baris teks terpanjang yang sebenarnya (span sendiri dibatasi max-width, jadi tidak bisa dipakai)
    const rg = document.createRange(); rg.selectNodeContents(s);
    let kiri = Infinity, kanan = -Infinity;
    for (const q of rg.getClientRects()) if (q.width) { kiri = Math.min(kiri, q.left); kanan = Math.max(kanan, q.right); }
    const lebar = kanan > kiri ? kanan - kiri : 0;
    if (lebar <= ruang) return;
    const asli = parseFloat(getComputedStyle(s).fontSize);
    s.style.fontSize = Math.max(MIN_PX, Math.floor(asli * (ruang / lebar) * 10) / 10) + "px";
  };
  const tombol = [...document.querySelectorAll(".tb")];
  const amati = new MutationObserver((daftar) => { for (const m of daftar) { const b = (m.target.nodeType === 1 ? m.target : m.target.parentElement).closest(".tb"); if (b) pas(b); } });
  const ukur = typeof ResizeObserver === "function" ? new ResizeObserver((isi) => { for (const e of isi) pas(e.target); }) : null;
  for (const b of tombol) {
    amati.observe(b, { childList: true, characterData: true, subtree: true });
    if (ukur) ukur.observe(b);
    pas(b);
  }
  // huruf web baru selesai dimuat → ukur ulang
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => tombol.forEach(pas));
}
