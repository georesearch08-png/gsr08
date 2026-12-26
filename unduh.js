/* Unduh hasil sebagai PDF, PNG, atau JPG. Semua digambar di perangkat, tanpa layanan luar.
   PDF ditulis langsung: gambar halaman + teks tak terlihat (bisa dicari dan disalin) + tautan yang bisa diketuk. */
{
const W = 1240, M = 84, L = W - M * 2, F = '"Instrument Sans", Arial, sans-serif', f = (w, s) => `${w} ${s}px ${F}`;
const C = { ink: '#10251d', redup: '#4c6157', pinus: '#0b5d47', lapis: '#eef4ee', garis: '#d3dfd5', emas: '#e8b41c', merah: '#c23a1e' };
const LITO = [['#ffd970', 'pasir'], ['#c9d99a', 'lempung'], ['#7cc3dd', 'gamping'], ['#f0a07c', 'granit'], ['#c98f86', 'granit'], ['#b7a3c9', 'lempung']];
const uk = document.createElement('canvas').getContext('2d');
const lebar = (t, font) => { uk.font = font; return uk.measureText(t).width; };
function bungkus(t, font, mx) { const o = []; let b = ''; String(t || '').split(/\s+/).forEach(k => { const c = b ? b + ' ' + k : k; if (b && lebar(c, font) > mx) { o.push(b); b = k; } else b = c; }); if (b) o.push(b); return o; }
let logo; const muatLogo = () => logo || (logo = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'logo-bapeta.png'; }));
function tulis(c, t, x, y, font, warna) { c.font = font; c.fillStyle = warna || C.ink; c.fillText(t, x, y); if (c.rekam) c.rekam.teks.push([t, x, y, parseFloat(font.split(' ')[1]), c.measureText(t).width]); }
const kotak = (c, x, y, w, h, r, warna) => { c.fillStyle = warna; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
function pola(c, jenis, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = c.fillStyle = 'rgba(16,37,29,.34)'; c.lineWidth = 2; c.beginPath();
  if (jenis === 'pasir') for (let j = y + 9, n = 0; j < y + h; j += 15, n++) for (let i = x + (n % 2 ? 14 : 5); i < x + w; i += 19) { c.moveTo(i + 2.2, j); c.arc(i, j, 2.2, 0, 7); }
  if (jenis === 'lempung') for (let j = y + 9, n = 0; j < y + h; j += 14, n++) for (let i = x + (n % 2 ? 24 : 4); i < x + w; i += 40) { c.moveTo(i, j); c.lineTo(i + 20, j); }
  if (jenis === 'gamping') for (let j = y, n = 0; j < y + h; j += 18, n++) { c.moveTo(x, j); c.lineTo(x + w, j); for (let i = x + (n % 2 ? 40 : 16); i < x + w; i += 48) { c.moveTo(i, j); c.lineTo(i, j + 18); } }
  if (jenis === 'granit') for (let j = y + 12, n = 0; j < y + h; j += 20, n++) for (let i = x + (n % 2 ? 26 : 12); i < x + w; i += 30) { c.moveTo(i - 6, j); c.lineTo(i + 6, j); c.moveTo(i, j - 6); c.lineTo(i, j + 6); }
  if (jenis === 'pasir') c.fill(); else c.stroke(); c.restore();
}

/* susunan isi: deretan blok { h, g(ctx, y), ikut } supaya halaman PDF tidak memotong kalimat */
function susun(D, gambarLogo) {
  const B = [], blok = (h, g, ikut) => B.push({ h, g, ikut }), jarak = h => blok(h, () => {});
  const para = (t, font, x, mx, lh, warna) => { const b = bungkus(t, font, mx); b.forEach((s, i) => blok(lh, (c, y) => tulis(c, s, x, y + lh * .74, font, warna), i < b.length - 1 && b.length < 4)); };
  const judul = t => { jarak(34); blok(54, (c, y) => tulis(c, t, M, y + 38, f(700, 36)), true); };
  blok(118, (c, y) => {
    if (gambarLogo) c.drawImage(gambarLogo, M, y + 6, 288, 288 * gambarLogo.height / gambarLogo.width);
    const a = 'GeoPath', b = 'Hasil pemetaan karier, ' + D.tanggal; tulis(c, a, W - M - lebar(a, f(700, 42)), y + 44, f(700, 42)); tulis(c, b, W - M - lebar(b, f(400, 22)), y + 80, f(400, 22), C.redup);
  });
  /* pita utama */
  const nj = bungkus(D.n, f(700, 56), D.v ? L - 300 : L - 80), dj = bungkus(D.d, f(400, 25), D.v ? L - 300 : L - 80), hp = 74 + nj.length * 62 + dj.length * 35 + 34;
  blok(hp + 8, (c, y) => {
    kotak(c, M, y, L, hp, 18, C.pinus); tulis(c, 'Jalur terpilih', M + 40, y + 52, f(500, 23), '#cfe6da'); nj.forEach((s, i) => tulis(c, s, M + 40, y + 112 + i * 62, f(700, 56), '#fff')); dj.forEach((s, i) => tulis(c, s, M + 40, y + 98 + nj.length * 62 + i * 35, f(400, 25), '#e8f4ee'));
    if (D.v) { const t = D.v + '%', w = lebar(t, f(700, 96)); tulis(c, t, W - M - 40 - w, y + 136, f(700, 96), '#ffcf4d'); const k = 'kemiripan profil'; tulis(c, k, W - M - 40 - lebar(k, f(500, 22)), y + 172, f(500, 22), '#cfe6da'); }
  });
  if (D.baca) { judul('Profil yang terbaca'); para(D.baca, f(400, 26), M, L, 38); }
  if (D.urut.length) {
    judul('Perbandingan jalur');
    D.urut.forEach(u => blok(56, (c, y) => { const s = u.n === D.n; tulis(c, u.n, M, y + 24, f(s ? 700 : 500, 24)); const t = u.v + '%'; tulis(c, t, W - M - lebar(t, f(700, 24)), y + 24, f(700, 24)); kotak(c, M, y + 34, L, 10, 5, C.garis); kotak(c, M, y + 34, Math.max(10, L * u.v / 100), 10, 5, s ? C.emas : C.pinus); }));
  }
  if (D.kenapa.length) { judul('Kenapa ini nyambung'); D.kenapa.forEach(k => { para(k, f(400, 25), M, L, 36); jarak(8); }); }
  /* dua kolom: bekal dan yang dikejar */
  const kol = (L - 56) / 2, kiri = [], kanan = [], isi = (a, t, font, lh, w) => bungkus(t, font, kol).forEach(s => a.push([s, font, lh, w]));
  isi(kiri, 'Bekal yang sudah ada', f(700, 28), 44); isi(kiri, D.punya.join(', ') || 'Belum ada yang disebut.', f(400, 24), 34); kiri.push(['', f(400, 24), 20]); isi(kiri, 'Sisi beratnya', f(700, 28), 44, C.merah); isi(kiri, D.berat, f(400, 24), 34);
  isi(kanan, 'Yang perlu dikejar', f(700, 28), 44); if (!D.kejar.length) isi(kanan, 'Keterampilan intinya sudah lengkap.', f(400, 24), 34);
  D.kejar.forEach(k => { isi(kanan, k.apa, f(700, 24), 33); isi(kanan, k.cara, f(400, 24), 33); kanan.push(['', f(400, 24), 10]); });
  const tg = a => a.reduce((n, x) => n + x[2], 0); jarak(36);
  blok(Math.max(tg(kiri), tg(kanan)) + 10, (c, y) => [[kiri, M], [kanan, M + kol + 56]].forEach(([a, x]) => { let q = y; a.forEach(([s, font, lh, w]) => { if (s) tulis(c, s, x, q + lh * .74, font, w); q += lh; }); }));
  /* log bor */
  judul('Langkah dari sekarang');
  D.tahap.forEach((t, i) => {
    const a = bungkus(t[1], f(700, 27), L - 300), b = bungkus(t[2], f(400, 24), L - 300), h = Math.max(94, 24 + a.length * 35 + b.length * 34 + 22), w = LITO[i % LITO.length];
    blok(h, (c, y) => {
      const wk = bungkus(t[0], f(700, 24), 176); wk.forEach((s, n) => tulis(c, s, M + 176 - lebar(s, f(700, 24)), y + 34 + n * 28, f(700, 24)));
      kotak(c, M + 200, y, 72, h, 0, w[0]); pola(c, w[1], M + 200, y, 72, h); c.fillStyle = C.ink; c.fillRect(M + 197, y, 3, h); c.fillRect(M + 272, y, 3, h); c.fillRect(M, y, 182, 2); c.fillStyle = C.garis; c.fillRect(M + 300, y, L - 300, 2);
      a.forEach((s, n) => tulis(c, s, M + 300, y + 36 + n * 35, f(700, 27))); b.forEach((s, n) => tulis(c, s, M + 300, y + 34 + a.length * 35 + n * 34, f(400, 24)));
    });
  });
  if (D.sert.length) { judul('Sertifikat dan organisasi'); D.sert.forEach(s => para('• ' + s, f(400, 24), M, L, 35)); }
  const peringatan = () => {
  const bt = bungkus('Status izin per Juli 2026 dan bisa sudah berubah. Cari nama perusahaan mineral dan batubara di minerbaone.esdm.go.id sebelum melamar. Skor adalah kemiripan profil, bukan peluang diterima.', f(400, 21), L - 130), hb = 66 + bt.length * 31 + 16;
  jarak(10); blok(hb + 12, (c, y) => {
    kotak(c, M, y, L, hb, 14, '#a91f14'); c.fillStyle = c.strokeStyle = '#ffcf4d'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(M + 52, y + 24); c.lineTo(M + 78, y + 68); c.lineTo(M + 26, y + 68); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = c.fillStyle = '#2a1500'; c.lineCap = 'round'; c.beginPath(); c.moveTo(M + 52, y + 38); c.lineTo(M + 52, y + 52); c.stroke(); c.beginPath(); c.arc(M + 52, y + 61, 3.2, 0, 7); c.fill();
    tulis(c, 'Cek izin perusahaan di MinerbaOne', M + 104, y + 46, f(700, 25), '#ffcf4d'); if (c.rekam) c.rekam.link.push(['https://minerbaone.esdm.go.id/publik/badan-usaha/', M, y, L, hb]); bt.forEach((s, i) => tulis(c, s, M + 104, y + 80 + i * 31, f(400, 21), '#fff'));
  });
  };
  if (D.pt.length) {
    judul('Contoh perusahaan untuk diriset'); para('Posisi awal yang dicari: ' + D.awal + '. Ini contoh, bukan daftar lowongan.', f(400, 24), M, L, 35, C.redup); peringatan(); jarak(4);
    for (let i = 0; i < D.pt.length; i += 2) {
      const r = D.pt.slice(i, i + 2).map(p => ({ p, a: bungkus(p.n, f(700, 25), kol), b: bungkus(p.info, f(400, 22), kol) })), h = Math.max(...r.map(x => x.a.length * 33 + x.b.length * 31)) + 56;
      blok(h, (c, y) => r.forEach((x, n) => { const X = M + n * (kol + 56); c.fillStyle = C.garis; c.fillRect(X, y, kol, 2); let q = y + 38; x.a.forEach(s => { tulis(c, s, X, q, f(700, 25)); q += 33; }); q -= 2; x.b.forEach(s => { tulis(c, s, X, q, f(400, 22), C.redup); q += 31; });
        tulis(c, x.p.tautan, X, q, f(600, 22), C.pinus); const w = lebar(x.p.tautan, f(600, 22)); c.fillStyle = C.pinus; c.fillRect(X, q + 5, w, 2); if (c.rekam) c.rekam.link.push([x.p.url, X, q - 22, w, 32]); }));
    }
  }
  if (!D.pt.length) peringatan();
  jarak(24); if (D.situs) blok(34, (c, y) => { tulis(c, D.situs, M, y + 24, f(600, 20), C.pinus); if (c.rekam) c.rekam.link.push(['https://' + D.situs, M, y, lebar(D.situs, f(600, 20)), 32]); }), B[B.length - 1].gambar = true;
  return B;
}
function kanvas(w, h, s) { const k = document.createElement('canvas'); k.width = Math.round(w * s); k.height = Math.round(h * s); const c = k.getContext('2d'); c.scale(s, s); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.textBaseline = 'alphabetic'; return [k, c]; }
const blob = (k, t, q) => new Promise((ok, no) => k.toBlob(b => b ? ok(b) : no(new Error('kanvas')), t, q));
function panjang(B) { const h = B.reduce((n, b) => n + b.h, 0) + 120, s = Math.min(1.25, Math.sqrt(15.5e6 / (W * h))), [k, c] = kanvas(W, h, s); let y = 60; B.forEach(b => { b.g(c, y); y += b.h; }); return k; }

/* PDF A4 */
const H = 1754, PS = 595.28 / W, WIN = { '“': 147, '”': 148, '‘': 145, '’': 146, '–': 150, '—': 151, '•': 149, '…': 133 };
const heks = t => [...t].map(h => { const n = h.charCodeAt(0), v = WIN[h] || (n < 256 ? n : 63); return v.toString(16).padStart(2, '0'); }).join('');
async function pdf(B, judulPdf, situs) {
  B = B.filter(b => !b.gambar);
  const hal = [[]]; let y = 70; const bts = H - 84;
  B.forEach((b, i) => { let perlu = b.h, n = i; while (B[n].ikut && B[n + 1]) { n++; perlu += B[n].h; } if (y + Math.min(perlu, bts - 70) > bts && hal[hal.length - 1].length) { hal.push([]); y = 70; if (b.h < 60 && !b.ikut && b.g.length === 0) return; } hal[hal.length - 1].push([b, y]); y += b.h; });
  const enc = new TextEncoder(), P = [], off = [0]; let pos = 0; const put = x => { const u = typeof x === 'string' ? enc.encode(x) : x; P.push(u); pos += u.length; }, obj = (n, d) => { off[n] = pos; put(`${n} 0 obj\n`); d(); put('\nendobj\n'); }, strm = (kamus, u) => { put(`<<${kamus}/Length ${u.length}>>stream\n`); put(u); put('\nendstream'); };
  put('%PDF-1.5\n%'); put(new Uint8Array([226, 227, 207, 211, 10]));
  const N = hal.length; obj(1, () => put('<</Type/Catalog/Pages 2 0 R/Lang(id-ID)>>')); obj(2, () => put(`<</Type/Pages/Count ${N}/Kids[${hal.map((_, i) => 5 + i * 3 + ' 0 R').join(' ')}]>>`));
  obj(3, () => put('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>')); obj(4, () => put(`<</Title<${heks(judulPdf)}>/Producer(GeoPath)>>`));
  for (let i = 0; i < N; i++) {
    const [k, c] = kanvas(W, H, 1.6); c.rekam = { teks: [], link: [] }; hal[i].forEach(([b, q]) => b.g(c, q)); const kaki = `GeoPath by BAPETA GRUP, halaman ${i + 1} dari ${N}`; tulis(c, kaki, W - M - lebar(kaki, f(400, 19)), H - 44, f(400, 19), C.redup); if (situs) { tulis(c, situs, M, H - 44, f(600, 19), C.pinus); c.rekam.link.push(['https://' + situs, M, H - 66, lebar(situs, f(600, 19)), 32]); }
    const j = new Uint8Array(await (await blob(k, 'image/jpeg', .9)).arrayBuffer()), kw = k.width, kh = k.height; k.width = k.height = 1;
    const isi = `q 595.28 0 0 841.89 0 0 cm /I Do Q\nBT 3 Tr\n` + c.rekam.teks.map(([t, x, q, s, w]) => { const w0 = lebar(t, `400 ${s}px Helvetica, Arial, sans-serif`) || 1; return `/F ${(s * PS).toFixed(2)} Tf ${(100 * w / w0).toFixed(1)} Tz 1 0 0 1 ${(x * PS).toFixed(2)} ${(841.89 - q * PS).toFixed(2)} Tm <${heks(t + ' ')}> Tj`; }).join('\n') + '\nET';
    const an = c.rekam.link.map(([u, x, q, w, h]) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[x * PS, 841.89 - (q + h) * PS, (x + w) * PS, 841.89 - q * PS].map(v => v.toFixed(1)).join(' ')}]/A<</S/URI/URI<${heks(u)}>>>>>`).join('');
    const a = 5 + i * 3; obj(a, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</Font<</F 3 0 R>>/XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R/Annots[${an}]>>`));
    obj(a + 1, () => strm('', enc.encode(isi))); obj(a + 2, () => strm(`/Type/XObject/Subtype/Image/Width ${kw}/Height ${kh}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, j));
  }
  const x = pos, n = 5 + N * 3; put(`xref\n0 ${n}\n0000000000 65535 f \n` + off.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')); put(`trailer<</Size ${n}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(P, { type: 'application/pdf' });
}

/* ---------- dipanggil dari app.js ---------- */
GP.buatUnduhan = async function (D) {
  try { await Promise.all([400, 500, 600, 700].map(w => document.fonts.load(`${w} 24px "Instrument Sans"`))); } catch (e) {}
  const B = susun(D, await muatLogo()), k = panjang(B), nama = 'GeoPath-' + D.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
  const png = await blob(k, 'image/png'), jpg = await blob(k, 'image/jpeg', .92); k.width = k.height = 1;
  return { nama, png, jpg, pdf: await pdf(B, 'Hasil GeoPath: ' + D.n, D.situs) };
};
GP.simpanBerkas = async function (b, nama) {
  if (self.claude && self.claude.use) { const d = await self.claude.use('downloads'); if (!d) throw new Error('unduhan'); await d.save({ filename: nama, data: b }); return 'Berkas disimpan'; }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), berkas = new File([b], nama, { type: b.type });
  if (ios && navigator.canShare && navigator.canShare({ files: [berkas] })) { try { await navigator.share({ files: [berkas] }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } }
  const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return 'Berkas diunduh';
};
}
