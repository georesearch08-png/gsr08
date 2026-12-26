/* Penulis hasil versi cepat: kalimatnya disusun dari ucapan, tingkat, keterampilan, komoditas, dan wilayah tiap orang */
var GP = typeof GP === 'undefined' ? require('./match.js') : GP;

GP.CARA = {
  mapping:'Petakan satu sungai dekat rumah, lengkap dengan penampang.', corelog:'Latihan deskripsi dari foto core di laporan teknis terbuka.', sampling:'Pahami duplikat, blanko, dan CRM sebelum turun ke lapangan.', petro:'Ulangi 5 sayatan tipis dari praktikum dan tulis interpretasinya.',
  geokimia:'Buat diagram geokimia dari data assay contoh.', arcgis:'Kalau lisensinya mahal, mulai dari QGIS. Konsepnya sama.', qgis:'Gratis. Buat satu peta tematik dari data Ina-Geoportal.', remote:'Pakai Google Earth Engine, cukup dari browser.', drone:'Olah foto drone contoh dulu, tidak perlu punya alatnya.',
  autocad:'Gambar satu penampang dan layout peta standar.', surpac:'Cari kelas kampus atau himpunan yang punya lisensi.', minescape:'Cari pelatihan singkat, lalu simpan file latihannya sebagai bukti.', micromine:'Kuasai alur database, wireframe, lalu blok model.', vulcan:'Cukup paham alurnya. Tiap site memakai software berbeda.', datamine:'Cukup paham alurnya. Tiap site memakai software berbeda.',
  leapfrog:'Coba modelkan satu dataset bor latihan dari ujung ke ujung.', deswik:'Mulai dari menjadwalkan 12 bulan di Excel.', slide:'Analisis satu lereng dengan beberapa skenario muka air.', modflow:'MODFLOW gratis lewat FloPy atau ModelMuse.', geolistrik:'Inversikan data terbuka dan jelaskan galatnya.', geofis:'Olah data gravitasi atau magnetik publik.', welllog:'Baca satu log lengkap dan tandai litologinya.',
  survey:'Pinjam alat kampus dan ukur satu poligon tertutup.', qaqc:'Buat control chart dari data CRM contoh.', proses:'Hitung neraca massa satu sirkuit.', xrf:'Pahami batas deteksi dan sumber galatnya.', amdal:'Baca satu dokumen AMDAL publik dari awal sampai akhir.', kualitas:'Bandingkan satu hasil uji air dengan baku mutunya.', b3:'Pelajari alur simpan, catat, dan angkut limbah B3.',
  reklamasi:'Pantau revegetasi satu area memakai NDVI.', smkp:'Buat satu HIRADC dari pengalaman praktikum atau KP.', pop:'Diambil setelah kamu punya pengalaman mengawasi di site.', python:'Mulai dengan membersihkan satu CSV yang berantakan.', sql:'Latihan query join dan agregasi, dua minggu cukup untuk dasar.', excel:'Kuasai pivot, lookup, dan Power Query.', bi:'Buat satu dashboard dari data produksi publik.',
  laporan:'Tulis ulang satu bab TA jadi 2 halaman yang jelas.', english:'Baca satu laporan teknis per minggu dan ringkas dalam bahasa Inggris.', konten:'Terbitkan satu penjelasan pendek per minggu.'
};
GP._gab = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]; };
GP._kecil = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };

GP.tulis = function (x, p, semua, list) {
  var r = x.r, G = GP._gab, kc = GP._kecil, pos = function (o) { return Object.keys(o).filter(function (k) { return o[k] === 1; }); };
  var mi = pos(p.minat), ko = pos(p.kom).filter(function (k) { return r.k.indexOf('*') >= 0 || r.k.indexOf(k) >= 0; }), wi = pos(p.wil), lvl = p.level || 'fresh';
  var kuat = mi.filter(function (k) { return (r.i[k] || 0) >= .55; }), sisa = mi.filter(function (k) { return (r.i[k] || 0) < .3; }), kenapa = [];
  /* 1. pakai kata-kata orangnya sendiri */
  if (kuat.length) {
    var kt = kuat.map(function (k) { return p.bukti['minat:' + k]; }).filter(Boolean)[0], nm = G(kuat.map(function (k) { return kc(GP.MINAT[k]); }));
    kenapa.push(kt ? 'Kamu menulis “' + kt + '”. Di sini ' + nm + ' jadi pekerjaan harian, bukan selingan.' : 'Minatmu di ' + nm + ' jadi pekerjaan harian di sini.');
  } else if (mi.length) kenapa.push('Minatmu di ' + G(mi.map(function (k) { return kc(GP.MINAT[k]); })) + ' cuma tersentuh sedikit di jalur ini.');
  /* 2. jurusan */
  if (p.jur) {
    var j = r.jur[p.jur] == null ? .1 : r.jur[p.jur], top = Object.keys(r.jur).sort(function (a, b) { return r.jur[b] - r.jur[a]; })[0], nj = GP.JUR[p.jur];
    kenapa.push(j >= .9 ? 'Latar ' + nj + ' adalah jalur masuk utamanya.' : j >= .5 ? nj + ' diterima, tapi kamu bersaing dengan lulusan ' + GP.JUR[top] + '. Menangkan lewat ' + (x.ada.length ? GP.SKILL[x.ada[0]] : GP.SKILL[r.must[0]]) + '.' : nj + ' bukan jalur masuk yang biasa. Kamu butuh bukti kerja nyata, karena ijazah saja tidak cukup.');
  }
  /* 3. bekal dan tempat kerja */
  if (x.ada.length) kenapa.push(G(x.ada.slice(0, 4).map(function (s) { return GP.SKILL[s]; })) + ' sudah kamu pegang' + (x.kurang.length ? ', tinggal ' + x.kurang.length + ' keterampilan inti lagi.' : ', jadi kamu bisa mulai melamar.'));
  if (p.gaya === 'kantor' && r.f >= .35) kenapa.push('Kamu mau di kantor, sedangkan jalur ini sekitar ' + Math.round(r.f * 100) + '% lapangan. Tanyakan polanya sejak wawancara.');
  if (p.gaya === 'lapangan' && r.f <= .4) kenapa.push('Kamu suka lapangan, tapi porsinya di sini cuma sekitar ' + Math.round(r.f * 100) + '%.');
  if (sisa.length && semua) {
    var lain = semua.filter(function (s) { return s.r.id !== r.id && (s.r.i[sisa[0]] || 0) >= .7; })[0];
    if (lain) kenapa.push('Minatmu di ' + kc(GP.MINAT[sisa[0]]) + ' kurang terpakai di sini. Kalau itu yang utama, bandingkan dengan ' + lain.r.n + '.');
  }
  /* 4. proyek bukti: studi kasus dan alatnya mengikuti orangnya */
  var alat = ['python', 'qgis', 'arcgis', 'leapfrog', 'surpac', 'minescape', 'micromine', 'autocad', 'bi', 'excel'].filter(function (s) { return p.skill[s] && r.must.concat(r.nice).indexOf(s) >= 0 && r.porto.toLowerCase().indexOf(GP.SKILL[s].split(' ')[0].toLowerCase()) < 0; })[0];
  if (/Python|Excel|GitHub|drone|NDVI|Sentinel|Kuz-Ram|terbuka|naskah/.test(r.porto)) alat = '';
  var kasus = r.id !== 'migas' && (ko.length || wi.length) ? ' Ambil ' + (ko.length ? ko[0].toLowerCase() : 'studi kasus') + (wi.length ? ' di ' + wi[0] : '') + (ko.length ? ' sebagai studi kasusnya' : '') + '.' : '';
  var bukti = r.porto + kasus + (alat ? ' Kerjakan dengan ' + GP.SKILL[alat] + ', kamu sudah bisa.' : '');
  var J = r.jalur, kj = x.kurang[0] ? GP.SKILL[x.kurang[0]] : GP.SKILL[r.must[0]], tp = kc(GP.TIPE[r.c[0]]), T;
  if (lvl === 'mhs') T = [['Semester ini', 'Bikin satu bukti', bukti], ['KP / TA', 'Pilih tempat yang searah', 'Incar ' + tp + (wi.length ? ' di ' + wi[0] : '') + ', dan ambil topik yang memaksamu memakai ' + kj + '.'], ['0–2 th', J[0][0], J[0][1] + '.'], ['2–5 th', J[1][0], J[1][1] + '.'], ['5+ th', J[2][0], J[2][1] + '.']];
  else if (lvl === 'muda') T = [['1–3 bulan', 'Ubah pengalamanmu jadi bukti', bukti], ['Tahun ini', p.pindah ? 'Pindah dari dalam dulu' : J[0][0] + ' atau ' + J[1][0], p.pindah ? 'Minta tugas yang menyentuh ' + kj + ' di tempat sekarang. Kalau buntu, lamar ' + J[0][0] + '.' : 'Lamar di level yang sesuai. Pengalamanmu tidak perlu mulai dari nol.'], ['2–4 th', J[1][0], J[1][1] + '.'], ['5+ th', J[2][0], J[2][1] + '.'], ['10+ th', J[3][0], J[3][1] + '.']];
  else if (lvl === 'senior') T = [['1–3 bulan', 'Rapikan rekam jejak', 'Tulis 3 keputusan teknis yang pernah kamu ambil beserta dampaknya, lalu tutup celah ' + kj + '.'], ['Tahun ini', J[1][0], J[1][1] + '.'], ['3–5 th', J[2][0], J[2][1] + '.'], ['8+ th', J[3][0], J[3][1] + '.']];
  else T = [['1–3 bulan', 'Bikin satu bukti', bukti], ['0–2 th', J[0][0], J[0][1] + '.'], ['2–5 th', J[1][0], J[1][1] + '.'], ['5–10 th', J[2][0], J[2][1] + '.'], ['10+ th', J[3][0], J[3][1] + '.']];
  var sert = (GP.SERT[r.b] || []).map(function (s) { return lvl === 'mhs' && /POP|KTPA|Ahli K3|17025/.test(s) ? s + '. Belum perlu sekarang' : s; });
  return { n: r.n, v: x.v, d: r.d, kenapa: kenapa, part: x.part, kena: x.kena, punya: x.ada.map(function (s) { return GP.SKILL[s]; }), kejar: x.kurang.map(function (s) { return { apa: GP.SKILL[s], cara: GP.CARA[s] || '' }; }), berat: r.berat, tahap: T, sert: sert, awal: (lvl === 'senior' ? J[1] : J[0])[0],
    pt: list ? GP.target(r, p, list).list : [], rute: r.pindah, info: 'Sekitar ' + Math.round(r.f * 100) + '% kerja lapangan.' };
};

/* tambah atau koreksi profil dengan kalimat bebas; ucapan terbaru yang menang */
GP.tambah = function (p, text) {
  var q = GP.baca(text), n = [];
  ['jur', 'level', 'gaya'].forEach(function (k) { if (q[k] && q[k] !== p[k]) { p[k] = q[k]; n.push(GP[k.toUpperCase()][q[k]]); } });
  ['minat', 'kom', 'wil', 'skill'].forEach(function (g) {
    Object.keys(q[g]).forEach(function (k) { if (p[g][k] === q[g][k]) return; p[g][k] = q[g][k]; n.push((q[g][k] === -1 ? 'hindari ' : '') + (g === 'minat' ? kc(GP.MINAT[k]) : g === 'skill' ? GP.SKILL[k] : k)); });
  });
  function kc(s) { return GP._kecil(s); }
  Object.assign(p.bukti, q.bukti); if (q.pindah) p.pindah = true;
  return n;
};
if (typeof module !== 'undefined') module.exports = GP;
