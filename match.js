/* Mesin GeoPath: sensor data pribadi, baca profil, hitung kecocokan. Semua jalan di browser. */
var GP = typeof GP === 'undefined' ? (typeof require !== 'undefined' ? require('./roles.js') : {}) : GP;

/* ---------- 1. Sensor data pribadi ---------- */
GP.redact = function (src, dariCV) {
  var found = {}, t = String(src || '').replace(/\r/g, '');
  function cut(label, re, keep) {
    t = t.replace(re, function () {
      found[label] = (found[label] || 0) + 1;
      return keep ? keep.apply(null, arguments) : ' ';
    });
  }
  cut('email', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g);
  cut('tautan profil', /(?:https?:\/\/|www\.)\S+|\b(?:linkedin|instagram|facebook|github|tiktok)\.com\/\S+/gi);
  cut('NPWP', /\b\d{2}\.\d{3}\.\d{3}\.\d[-.]\d{3}\.\d{3}\b/g);
  cut('NIK / nomor identitas', /\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/g);
  cut('nomor telepon', /(?:\+?62|\b0)[\s.-]?8\d(?:[\s.-]?\d){7,10}\b|\(0\d{2,3}\)[\s.-]?\d(?:[\s.-]?\d){5,8}/g);
  cut('tanggal lahir', /\b(?:tempat[^\n:]{0,20}lahir|tanggal lahir|tgl\.? lahir|ttl|date of birth|born)\b[^\n.;]{0,60}/gi);
  cut('tanggal lahir', /\blahir (?:di|pada|tanggal|tahun)[^\n,.;]*(?:,? ?\d{1,2} \w+ \d{4})?/gi);
  cut('alamat', /\b(?:alamat|address)\b(?: (?:rumah|lengkap|ktp|domisili))?\s*[:\-](?:\.(?!\s+[A-Z])|[^\n;.]){0,120}/gi);
  cut('alamat', /\b(?:[Jj][Ll][Nn]?\.?|JALAN|[Jj]alan)\s+(?=[A-Z0-9])(?:\b[A-Z]\.\s|\.(?!\s+[A-Z])|[^\n;|.]){3,90}/g);
  cut('alamat', /\brt\.?\s*\d+\s*\/?\s*rw\.?\s*\d+[^\n.;]{0,60}/gi);
  cut('data diri', /^[ \t]*(?:agama|religion|status(?: pernikahan| perkawinan)?|marital status|kewarganegaraan|nationality|jenis kelamin|gender|golongan darah|tinggi badan|berat badan|umur|usia|age)[ \t]*[:\-][^\n]*/gim);
  cut('nama', /^[ \t]*(?:nama(?: lengkap| panggilan)?|full name|name)[ \t]*[:\-][^\n]*/gim);
  cut('nama', /\b([Nn]ama (?:saya|gue|gw|gua|aku)|[Pp]erkenalkan,? (?:saya|gue|aku)|[Mm]y name is)\s+(?:adalah\s+)?[A-Z](?:\.|[\w']*)(?:\s+[A-Z](?:\.|[\w']*)){0,3}/g);
  if (dariCV) {
    var ln = t.split('\n'), n = 0;
    for (var x = 0; x < ln.length && n < 2; x++) {
      var s = ln[x].trim();
      if (!s) continue;
      n++;
      if (/^[A-Za-z'’.,\- ]{4,60}$/.test(s) && s.split(/\s+/).length <= 6 &&
          !/geolog|tambang|mining|engineer|lingkungan|curriculum|resume|vitae|profil|summary|universitas|teknik|environment|geofis|geophys|metal|geodes|about|tentang/i.test(s)) {
        ln[x] = ''; found.nama = (found.nama || 0) + 1; break;
      }
    }
    t = ln.join('\n');
  }
  t = t.replace(/^[ \t]*(?:nik|npwp|no\.? ?(?:hp|telp|ktp)|hp|telp|phone|mobile|e-?mail|wa|whatsapp)[ \t]*[:.]?[ \t]*$/gim, '').replace(/^[ \t|,•-]+$/gm, '').replace(/[ \t]{2,}/g, ' ').replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n').trim();
  return { text: t, found: found, total: Object.keys(found).reduce(function (a, k) { return a + found[k]; }, 0) };
};

/* ---------- 2. Kamus kata ---------- */
GP.RX = {
  kom: {
    'Batubara': /batu ?bara|\bcoal\b/, 'Nikel': /nikel|nickel|laterit/, 'Emas': /\bemas\b|\bgold\b|epit[eh]?rmal/, 'Tembaga': /tembaga|copper|porfiri|porphyry/,
    'Bauksit': /bauksit|bauxite|alumina/, 'Timah': /\btimah\b|\btin\b/, 'Besi': /(?:bijih|pasir) besi|iron (?:ore|sand)/, 'Mangan': /\bmangan\b|manganese/,
    'Timbal-seng': /timbal|\bseng\b|galena|\bzinc\b/, 'Batuan & industri': /andesit|granit|\bsirtu\b|kuarsa|batu ?gamping|limestone|quarry|galian c|kaolin|semen\b/,
    'Panas bumi': /panas ?bumi|geothermal|geotermal/, 'Migas': /\bmigas\b|oil ?(?:and|&|n) ?gas|petroleum|perminyakan|hidrokarbon/
  },
  wil: {
    'Sumatra': /sumat(?:e)?ra|aceh|medan|riau|jambi|palembang|sumsel|lampung|bengkulu|bangka|belitung|padang/, 'Jawa': /\bjawa\b|jakarta|bandung|jogja|yogya|surabaya|semarang|banten|bogor|\bjabodetabek\b/,
    'Kalimantan': /kalimantan|kaltim|kalsel|kalteng|kalbar|kaltara|borneo|balikpapan|samarinda|banjarmasin|pontianak/, 'Sulawesi': /sulawesi|makassar|morowali|kendari|palu\b|manado|gorontalo|sultra|sulteng|sulsel/,
    'Maluku': /maluku|halmahera|ternate|ambon|\bobi\b/, 'Nusa Tenggara': /nusa tenggara|\bntb\b|\bntt\b|lombok|sumbawa|flores|kupang|\bbali\b/, 'Papua': /papua|sorong|timika|jayapura|raja ampat/
  },
  minat: {
    eksplorasi: /eksplorasi|exploration|prospek|cari (?:cadangan|endapan)|pengeboran|drilling/, pemodelan: /model(?:ing|ling|kan|an)? ?(?:3d|geologi|sumber ?daya|tambang)|pemodelan|3d model|estimasi sumber ?daya|resource (?:model|estim)|block model|blok model/,
    data: /\bdata\b|coding|ngoding|pemrograman|programming|python|machine learning|\bai\b|analis(?:is|a) data|statisti[ck]/, peta: /\bpeta\b|pemetaan|\bgis\b|\bsig\b|spasial|mapping|remote sensing|penginderaan|kartografi|drone/,
    air: /air ?tanah|hidrogeologi|hidrologi|hydro|groundwater|dewatering|akuifer|kualitas air|\bair\b/, geotek: /geotek|lereng|slope|geotech|longsor|landslide|mekanika batuan|geologi teknik|kebencanaan|bencana|gempa/,
    operasi: /operasi(?:onal)? tambang|produksi|production|\bpit\b|alat berat|mine plan|perencanaan tambang|peledakan|blasting|penambangan/, lingkungan: /lingkungan(?! kerja)|environment(?:al)? (?:man|mon|imp|sci|con|iss)|reklamasi|revegetasi|amdal|sustainab|keberlanjutan|\besg\b|limbah|konservasi|pascatambang/,
    keselamatan: /\bk3\b|\bhse\b|\bshe\b|\bhsse?\b|safety|keselamatan|smkp/, energi: /panas ?bumi|geothermal|geotermal|energi (?:terbarukan|bersih)|renewable|transisi energi/,
    lab: /\blab\b|laboratorium|laboratory|metalurgi|metallurg|smelter|pengolahan (?:mineral|bijih)|flotasi|pemurnian|assay/, bisnis: /bisnis|business|ekonomi|economics|investasi|keuangan|finance|komersial|commercial|pasar (?:modal|komoditas)|saham|valuasi/,
    regulasi: /regulasi|perizinan|\bizin\b|\brkab\b|kepatuhan|compliance|kebijakan|policy|hukum/, riset: /\briset\b|penelitian|research|dosen|mengajar|edukasi|akademi[ks]|konten|content creator|paleontologi|geowisata|museum|\bs2\b|beasiswa|menulis artikel/,
    migas: /\bmigas\b|oil ?(?:and|&|n) ?gas|petroleum|perminyakan|reservoir|hidrokarbon/, wisata: /geowisata|geopark|geotouris|pariwisata|museum|geoheritage|warisan geologi/
  },
  skill: {
    mapping: /pemetaan geologi|geological mapping|geologic mapping|pemetaan lapangan|field mapping/, corelog: /core ?logging|log(?:ging)? core|deskripsi core|core description|geotechnical logging|logging geologi/, sampling: /sampling|percontoan|pengambilan (?:sampel|conto)/,
    petro: /petrografi|petrography|mineragrafi|sayatan tipis|thin section/, geokimia: /geokimia|geochem/, arcgis: /arc ?gis|arcmap|arc ?map/, qgis: /\bqgis\b/, remote: /remote sensing|penginderaan jauh|citra satelit|earth engine|sentinel|landsat|\benvi\b/,
    drone: /drone|\buav\b|fotogrametri|photogrammetry|agisoft|pix4d/, autocad: /auto ?cad|civil 3d/, surpac: /surpac/, minescape: /mine ?scape/, micromine: /micromine/, vulcan: /\bvulcan\b/, datamine: /datamine/, leapfrog: /leapfrog/, deswik: /deswik|mine ?sched|xpac|\bspry\b|penjadwalan tambang/,
    slide: /rocscience|\bslide\b|\bdips\b|phase ?2|\brs2\b|geostudio|slope\/w|plaxis/, modflow: /modflow|feflow|\bgms\b/, geolistrik: /geolistrik|resistivit|res2dinv|\berts?\b/, geofis: /geomagnet|magnetik|gravit(?:y|asi)|seismi[ck]|magnetotell|\bmt\b|oasis montaj/, welllog: /well ?log|geophysical logging|logging geofisika/,
    survey: /total station|\bgnss\b|gps geodetik|theodolit|waterpass|surveying/, qaqc: /qa ?\/? ?qc|quality (?:control|assurance)|kontrol kualitas/, proses: /uji metalurgi|flotasi|flotation|leaching|pelindian|neraca massa|mineral processing|\brkef\b|\bhpal\b/, xrf: /\bxrf\b|\bxrd\b|\baas\b|\bicp\b/,
    amdal: /amdal|ukl[- ]?upl|rkl[- ]?rpl|\bdelh\b|dokumen lingkungan/, kualitas: /kualitas air|water quality|air asam|acid mine|\bwwtp\b|\bipal\b/, b3: /limbah b3|\bb3\b/, reklamasi: /reklamasi|revegetasi|reclamation/, smkp: /\bjsa\b|hirad[ec]|hira\b|\bibpr\b|smkp|ahli k3|k3 umum|\bak3u?\b/, pop: /\bpop\b|pengawas operasional/,
    python: /python|jupyter|pandas/, sql: /\bsql\b|postgres|mysql|\baccess\b/, excel: /excel|spreadsheet|\bvba\b/, bi: /power ?bi|tableau|looker/, laporan: /laporan teknis|report writing|technical (?:report|writing)|menulis laporan|penulisan ilmiah|publikasi|jurnal/, english: /bahasa inggris|english|toefl|ielts|toeic/, konten: /konten|content creator|public speaking|presentasi|video editing|canva|podcast/
  }
};
var NEG = /\b(?:tidak|tak|nggak|ngga|enggak|engga|gak|ga|gk|kagak|kaga|bukan|jangan|hindari|menghindari|anti|males|malas|ogah|kurang|kecuali|selain|tanpa|not|no|don'?t|avoid|except|benci|bosan|bosen|kapok)\b/;
var BUKAN_NEG = /\b(?:(?:tidak|tak|nggak|ngga|enggak|gak|ga|bukan) (?:masalah|papa|apa-apa|keberatan|cuma|hanya|sekadar|sekedar|takut|harus)|not only|no problem)\b/g;
var BELUM = /\b(?:belum|tidak|nggak|ngga|gak|ga|kurang|can'?t|cannot) (?:pernah|bisa|bs|menguasai|paham|ngerti|mengerti|jago|punya)\b/;

GP.klausa = function (t) {
  return t.toLowerCase()
    .replace(/([.!?;\n•▪●|]+)/g, '\n')
    .replace(/,\s*/g, '\n')
    .replace(/\b(?:tapi|tetapi|namun|sedangkan|melainkan|but|however|cuma|lebih (?:suka|milih|pilih|tertarik|minat|ke|pengen|ingin)|maunya|pengennya|inginnya)\b/g, '\n$&')
    .replace(/\b(?:dan|serta|and|sama|atau)\s+(?=(?:suka|minat|tertarik|ingin|mau|pengen|bisa|menguasai|gak|ga|nggak|ngga|tidak|bukan|anti|hindari|jangan|like|want)\b)/g, '\n')
    .split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
};

/* ---------- 3. Baca profil ---------- */
GP.kosong = function () { return { jur: '', level: '', gaya: '', minat: {}, kom: {}, wil: {}, skill: {}, bukti: {}, bobot: {}, pindah: false }; };
GP.FAKTOR = { 0: .2, 1: 1, 2: 2.4 }; /* rendah, sedang, tinggi */
GP.baca = function (text) {
  var p = GP.kosong(), low = ' ' + String(text || '').toLowerCase() + ' ', cl = GP.klausa(low);
  /* jurusan: utamakan yang disebut setelah kata teknik / jurusan / lulusan */
  var CTX = '(?:teknik|jurusan|prodi|program studi|lulusan|mahasiswa|mahasiswi|sarjana|fresh ?grad(?:uate)?|anak|alumni|ilmu|s1|s2|d3|d4|bachelor[^\\n]{0,20}|b\\.?sc[^\\n]{0,12})[ :\\-]*(?:di |dari |of |in |jurusan |teknik |ilmu |s1 |d3 |d4 |program studi )*';
  var J = [['geofisika', 'geofisika|geophysic\\w*'], ['metalurgi', 'metalurgi|metallurg\\w*'], ['geodesi', 'geodesi|geomati\\w*|geodetic'], ['tambang', 'pertambangan|tambang|mining(?: engineering)?'],
    ['lingkungan', 'lingkungan|environment\\w*'], ['geologi', 'geologi|geology|geological|geological engineering'], ['geografi', 'geografi|geography'], ['k3', 'k3|keselamatan(?: dan kesehatan)? kerja|occupational'], ['lain', 'kimia|sipil|mesin|kehutanan|fisika|informatika|manajemen']];
  var best = [1e9, ''];
  J.forEach(function (j) { var m = new RegExp(CTX + '(?:' + j[1] + ')\\b').exec(low); if (m && m.index < best[0]) best = [m.index, j[0]]; });
  if (!best[1]) [['geologi', /\bgeologi\b|\bgeolog(?:y|ist|is)\b/], ['geofisika', /geofisika|geophysic/], ['metalurgi', /metalurgi|metallurg/], ['geodesi', /geodesi|geomatika/], ['tambang', /mining engineer|pertambangan/], ['lingkungan', /environmental engineer/], ['geografi', /geografi\b/]]
    .forEach(function (j) { var m = j[1].exec(low); if (m && m.index < best[0]) best = [m.index, j[0]]; });
  p.jur = best[1];
  /* tingkat */
  var th = 0, m, re = /(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\+?\s*(?:tahun|thn|th|years?|yrs?)\b([^\n.,;]{0,30})/g;
  while ((m = re.exec(low))) { var sek = low.slice(Math.max(0, m.index - 40), m.index) + m[2]; if (/pengalaman|kerja|bekerja|experience|di site|sebagai|jadi/.test(sek) && !/umur|usia/.test(sek)) th = Math.max(th, +m[1]); }
  if (/fresh ?grad|baru lulus|lulusan baru|baru wisuda/.test(low)) p.level = 'fresh';
  else if (th > 3) p.level = 'senior'; else if (th >= 1) p.level = 'muda';
  else if (/mahasisw|semester \d|masih kuliah|tingkat akhir|undergraduate student/.test(low)) p.level = 'mhs';
  /* gaya kerja, minat, komoditas, wilayah: per klausa, dengan negasi */
  p.pindah = /\bpindah (?:jalur|kari|ke|bidang|profesi)|ganti kari|banting setir|switch career|career change|alih profesi/.test(low);
  var gaya = 0, neg0 = false;
  var kini = '';
  function tandai(o, id, nilai) { if (nilai === 1 && o === p.minat && kini.length > 5) p.bukti['minat:' + id] = p.bukti['minat:' + id] || kini; if (o[id] !== -1 || nilai === -1) o[id] = o[id] === 1 && nilai === -1 ? -1 : nilai; }
  cl.forEach(function (raw) {
    kini = raw.replace(/^(?:dan|serta|and|tapi|tetapi|namun|terus|lalu)\s+/, '').slice(0, 70);
    var c = raw.replace(BUKAN_NEG, ' oke '), n = NEG.exec(c), belum = BELUM.test(c);
    var pre = n ? c.slice(0, n.index) : c, post = n ? c.slice(n.index + n[0].length) : '';
    function uji(rx) { /* 1 suka, -1 hindari, 0 tidak ada */
      if (!n) return rx.test(c) ? 1 : 0;
      if (rx.test(post)) return -1;
      if (!rx.test(pre)) return 0;
      return /^\s*(?:terlalu |begitu |pernah )?(?:suka|mau|minat|tertarik|cocok|ingin|pengen|enak|banget|deh|dulu|lagi)?\s*$/.test(post.replace(/[^a-z ]/g, '')) ? -1 : 1;
    }
    Object.keys(GP.RX.kom).forEach(function (k) { var u = uji(GP.RX.kom[k]); if (u) tandai(p.kom, k, u); });
    Object.keys(GP.RX.wil).forEach(function (k) { var u = uji(GP.RX.wil[k]); if (u) tandai(p.wil, k, u); });
    Object.keys(GP.RX.minat).forEach(function (k) {
      if (k === 'lingkungan' && /(?:teknik|jurusan|mahasisw\w*|lulusan|ilmu|sarjana|graduate|grad) (?:teknik |ilmu )?lingkungan/.test(c) && !/(?:reklamasi|amdal|limbah|esg|keberlanjutan|konservasi)/.test(c)) return;
      if (k === 'data' && /data (?:diri|pribadi)/.test(c)) return;
      if (belum && !/suka|minat|tertarik|ingin|mau|pengen/.test(c)) return;
      var u = uji(GP.RX.minat[k]); if (u && !(belum && u === -1)) tandai(p.minat, k, u);
    });
    Object.keys(GP.RX.skill).forEach(function (k) { if (GP.RX.skill[k].test(c) && !(belum || (n && uji(GP.RX.skill[k]) === -1))) p.skill[k] = 1; });
    var lap = uji(/lapangan|\bfield\b|\bsite\b|outdoor|camp\b|remote area|hutan/), kan = uji(/kantor|office|\bwfh\b|remote work|kerja remote|studio|depan (?:laptop|komputer)|indoor|di kota/);
    if (/pengalaman|geological field|field ?work|kuliah lapangan/.test(c) && lap === 1) lap = .3;
    gaya += lap - kan;
    if (/campur|kombinasi|seimbang|setengah-setengah|dua-duanya|hybrid/.test(c)) neg0 = true;
  });
  p.gaya = neg0 ? 'campur' : gaya >= .9 ? 'lapangan' : gaya <= -.9 ? 'kantor' : '';
  /* minat bawaan dari keterampilan bila minat belum terbaca */
  return p;
};
GP.cukup = function (p) {
  var n = (p.jur ? 1 : 0) + (p.gaya ? 1 : 0) + Object.keys(p.minat).length + Object.keys(p.skill).length * .5 + Object.keys(p.kom).length * .5;
  return n >= 1.5;
};

/* ---------- 4. Skor jalur karier ---------- */
GP.punya = function (role, s, skill) {
  if (skill[s]) return true;
  var a = role.alt && role.alt[s]; return !!a && a.some(function (x) { return skill[x]; });
};
GP.skor = function (p) {
  function suka(o, v) { return Object.keys(o).filter(function (k) { return o[k] === v; }); }
  var mPos = suka(p.minat, 1), mNeg = suka(p.minat, -1), kPos = suka(p.kom, 1), kNeg = suka(p.kom, -1), adaSkill = Object.keys(p.skill).length;
  return GP.ROLES.map(function (r) {
    var part = {}, semua = r.k.indexOf('*') >= 0;
    if (p.jur) part.jurusan = [.24, r.jur[p.jur] == null ? .1 : r.jur[p.jur]];
    if (mPos.length) {
      var w = mPos.map(function (k) { return r.i[k] || 0; }), rata = w.reduce(function (a, b) { return a + b; }, 0) / w.length;
      part.minat = [.36, .55 * Math.max.apply(null, w) + .45 * rata];
    }
    if (p.gaya) { var tgt = { lapangan: .9, campur: .5, kantor: .1 }[p.gaya]; part.gaya = [.2, Math.max(0, 1 - Math.abs(r.f - tgt) * 1.15)]; }
    if (adaSkill) {
      var got = 0, tot = 0;
      r.must.forEach(function (s) { tot += 1; if (GP.punya(r, s, p.skill)) got += 1; });
      r.nice.forEach(function (s) { if (GP.punya(r, s, p.skill)) got += .45; }); tot += .9;
      part.keterampilan = [.2, Math.min(1, got / tot)];
    }
    if (kPos.length) part.komoditas = [.08, kPos.some(function (k) { return r.k.indexOf(k) >= 0; }) ? 1 : semua ? .75 : .1];
    var sw = 0, sv = 0, isi = 0; Object.keys(part).forEach(function (k) { var b = (p.bobot || {})[k], w = part[k][0] * GP.FAKTOR[b == null ? 1 : b]; isi += part[k][0]; sw += w; sv += w * part[k][1]; });
    var v = sw ? sv / sw * (.76 + .24 * Math.min(1, isi)) : 0, kena = []; /* info sedikit = skor lebih rendah */
    if (p.gaya === 'kantor' && r.f >= .7) { v *= .6; kena.push('banyak di lapangan'); }
    if (p.gaya === 'lapangan' && r.f <= .2) { v *= .75; kena.push('lebih banyak di kantor'); }
    mNeg.forEach(function (k) { if ((r.i[k] || 0) >= .7) { v *= .4; kena.push('terkait ' + GP.MINAT[k].toLowerCase()); } else if ((r.i[k] || 0) >= .45) v *= .8; });
    if (!semua && r.k.every(function (k) { return kNeg.indexOf(k) >= 0; })) { v *= .3; kena.push('komoditas yang kamu hindari'); }
    if (r.awal && (p.level === 'mhs' || p.level === 'fresh' || !p.level)) v *= r.awal;
    if (kPos.length === 1 && kPos[0] === 'Panas bumi' && r.id === 'geoth') v = Math.min(1, v * 1.12);
    return { r: r, v: Math.max(4, Math.min(97, Math.round(v * 100))), raw: v, part: part, kena: kena,
      ada: r.must.concat(r.nice).filter(function (s) { return GP.punya(r, s, p.skill); }), kurang: r.must.filter(function (s) { return !GP.punya(r, s, p.skill); }) };
  }).sort(function (a, b) { return b.raw - a.raw; });
};

/* ---------- 5. Perusahaan target ---------- */
/* jalur yang wajar dicari langsung ke pemegang izin kecil */
GP.LOKAL = ['expl', 'minegeo', 'wellsite', 'mineplan', 'prodeng', 'blast', 'survey', 'geotech', 'minewater', 'enveng', 'reclam', 'hse', 'permit'];
GP.target = function (r, p, list, utama) {
  var pos = function (o) { return Object.keys(o).filter(function (k) { return o[k] === 1; }); }, neg = function (o, k) { return o[k] === -1; };
  var kP = pos(p.kom), wP = pos(p.wil), semua = r.k.indexOf('*') >= 0, out = [];
  function acak(x) { var h = 7; x = r.id + p.jur + p.level + x; for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) % 100003; return h; } /* seri tidak diurut abjad */
  list.forEach(function (c) {
    var ti = r.c.indexOf(c.t); if (ti < 0) return;
    var lintas = c.k.indexOf('Lintas komoditas') >= 0;
    if (!semua && !lintas && !c.k.some(function (k) { return r.k.indexOf(k) >= 0; })) return;
    var sisa = c.k.filter(function (k) { return !neg(p.kom, k); }); if (!sisa.length) return;
    if (c.r.length && c.r.every(function (w) { return neg(p.wil, w); })) return;
    var s = 1 - ti * .13, why = [];
    var kk = sisa.filter(function (k) { return kP.indexOf(k) >= 0; }), ww = c.r.filter(function (w) { return wP.indexOf(w) >= 0; });
    if (sisa.length < c.k.length) s -= .35;
    if (kk.length) { s += .5; why.push(kk.join(' & ').toLowerCase() + ' sesuai minatmu'); } else if (kP.length) s -= lintas ? .05 : .6;
    if (ww.length) { s += .35; why.push('ada di ' + ww.join(' & ')); } else if (wP.length) s -= .3;
    /* skala tidak diberi nilai tambah; yang punya info jelas sedikit diutamakan supaya mudah dicek */
    if (c.m && !c.b) s += c.t === 'owner' ? .08 : .3; s += acak(c.id) % 100 / 100 * .3; /* variasi antar jalur dan profil */ if (c.c) { why.push('punya halaman karier resmi'); }
    if (!c.m) { if (GP.LOKAL.indexOf(r.id) < 0) s -= .7; if (c.s === 'ja') s -= .4; }
    if (utama && utama[c.id]) { s += 2; why = [utama[c.id]]; }
    if (c.e === 'EKS' && r.b === 'Eksplorasi') { s += .2; why.push('izinnya tahap eksplorasi'); }
    out.push({ c: c, s: s, why: why });
  });
  out.sort(function (a, b) { return b.s - a.s || acak(a.c.id) - acak(b.c.id); });
  /* tiap 6 contoh: paling banyak 1 grup besar (3 untuk panas bumi, migas, dan smelter), 3 pemegang izin, jenisnya berselang */
  var pick = [], pool = out.slice(0, 120), maks = ['geoth', 'migas', 'metal'].indexOf(r.id) >= 0 ? 3 : 1, besar = 0, izin = 0, cnt = {};
  while (pool.length && pick.length < 60) {
    if (pick.length % 6 === 0) { besar = 0; izin = 0; cnt = {}; }
    var bi = 0, bv = -99;
    for (var i = 0; i < pool.length; i++) { var c = pool[i].c, v = pool[i].s - (cnt[c.t] || 0) * .16 - (c.b && besar >= maks ? 9 : 0) - (!c.m && !c.b && izin >= 3 ? 1 : 0); if (v > bv + 1e-9) { bv = v; bi = i; } }
    var x = pool.splice(bi, 1)[0]; cnt[x.c.t] = (cnt[x.c.t] || 0) + 1; if (x.c.b) besar++; else if (!x.c.m) izin++; pick.push(x);
  }
  return { list: pick, total: out.length };
};
/* posisi yang lazim di satu perusahaan */
GP.posisi = function (c) {
  return GP.ROLES.map(function (r) {
    var i = r.c.indexOf(c.t); if (i < 0) return null;
    if (r.k.indexOf('*') < 0 && c.k.indexOf('Lintas komoditas') < 0 && !c.k.some(function (k) { return r.k.indexOf(k) >= 0; })) return null;
    return { r: r, i: i };
  }).filter(Boolean).sort(function (a, b) { return a.i - b.i; }).slice(0, 5).map(function (x) { return x.r; });
};
/* ringkasan satu kalimat */
GP.ringkas = function (p) {
  function j(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]; }
  function s(o, v, map) { return Object.keys(o).filter(function (k) { return o[k] === v; }).map(function (k) { return map ? map[k].charAt(0).toLowerCase() + map[k].slice(1) : k; }); }
  var a = [], hd = (p.level ? GP.LEVEL[p.level] : 'Kamu') + (p.jur ? (p.level ? ' ' : ' berlatar ') + GP.JUR[p.jur] : '');
  var mi = s(p.minat, 1, GP.MINAT), ko = s(p.kom, 1).map(function (x) { return x.toLowerCase(); }), wi = s(p.wil, 1);
  if (mi.length) a.push('minat di ' + j(mi)); if (ko.length) a.push('tertarik ' + j(ko)); if (wi.length) a.push('mau kerja di ' + j(wi));
  if (p.gaya) a.push({ lapangan: 'suka kerja lapangan', campur: 'mau campuran lapangan dan kantor', kantor: 'lebih pilih kerja kantor' }[p.gaya]);
  var hi = s(p.minat, -1, GP.MINAT).concat(s(p.kom, -1).map(function (x) { return x.toLowerCase(); }), s(p.wil, -1));
  return hd + (a.length ? ': ' + a.join('; ') : '') + '.' + (hi.length ? ' Menghindari ' + j(hi) + '.' : '');
};
if (typeof module !== 'undefined') module.exports = GP;
