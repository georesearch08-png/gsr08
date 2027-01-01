"use strict";
/* Pemain, papan skor online, tantangan lewat link, dan video pembuka.
   Papan skor cuma hidup di versi publik. Tanpa sambungan, gamenya tetap jalan dan rekornya disimpan di HP. */
const UMUM=!window.claude,API='https://kejar-absen.netlify.app';/* selalu alamat lengkap: <base> di versi publik mengarah ke GitHub, jadi alamat pendek nyasar ke sana */
const PPN={h:'Hari ini',m:'Minggu ini',a:'Sepanjang masa'};
const hariWib=()=>new Date(Date.now()+7*36e5).toISOString().slice(0,10);
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const muka=w=>{const e=el('i','muka');e.style.backgroundPosition=(cl(w|0,0,4)*25)+'% 0';return e};
const rapiNama=s=>String(s||'').normalize('NFKC').replace(/[^\p{L}\p{N} ._'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
async function api(j,b){const c=new AbortController,t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(API+'/api/'+j,b?{method:'POST',body:JSON.stringify(b),signal:c.signal}:{signal:c.signal}),x=await r.json();x.ok=r.ok;return x}finally{clearTimeout(t)}}
function kodeHp(){if(!S.pid){S.pid=crypto.randomUUID?crypto.randomUUID():[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');save()}return S.pid}
/* karcis diambil waktu berangkat, dipakai sekali waktu setor skor */
function karcis(r,n=0){if(!UMUM)return;api('mulai',{}).then(x=>{if(x.k)r.krc=x.k}).catch(()=>{if(n<6)setTimeout(()=>karcis(r,n+1),4000)})}
/* ---------------- tantangan dari link teman ---------------- */
let TNT=null;
function bacaTantangan(){try{const q=new URLSearchParams(location.search),[o,d]=(q.get('r')||'').split('-');if(!RT[o]?.[d])return;S.o=o;S.d=d;const s=Math.round(+q.get('s')),n=rapiNama(q.get('n'));if(s>0&&s<=90000)TNT={o,d,s,n:n||'Temen lo'}}catch{}}
const tntIni=()=>TNT&&TNT.o===S.o&&TNT.d===S.d?TNT:null;
const alamat=()=>UMUM?location.origin+location.pathname:'https://kejar-absen.netlify.app/';
/* bagikan: menu bawaan HP kalau ada, kalau tidak ada buka pilihan sosmed sendiri */
const isiBagi=r=>({t:r.teks,u:alamat()+'?'+new URLSearchParams({r:r.o0?r.o0+'-'+r.d0:rid(),s:Math.round(r.skor),...(S.nama?{n:S.nama}:{})})});
async function bagikan(r){fx.tap();const{t,u}=isiBagi(r);if(navigator.share)try{await navigator.share({title:'Kejar Absen',text:t,url:u});return}catch(e){if(e?.name==='AbortError')return}pilihSosmed(t,u)}
function pilihSosmed(t,u){const T=encodeURIComponent(t),U=encodeURIComponent(u),k=$('#blis');k.replaceChildren();for(const[n,h]of[['WhatsApp','https://wa.me/?text='+T+'%20'+U],['Threads','https://www.threads.com/intent/post?text='+T+'&url='+U],['X','https://x.com/intent/post?text='+T+'&url='+U],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+U],['Telegram','https://t.me/share/url?url='+U+'&text='+T]]){const a=el('a','btn2',n);a.href=h;a.target='_blank';a.rel='noopener';k.append(a)}
 const c=el('button','btn2','Salin link');c.onclick=async()=>{try{await navigator.clipboard.writeText(t+' '+u);c.textContent='Tersalin'}catch{c.textContent='Gagal menyalin'}setTimeout(()=>c.textContent='Salin link',1600)};k.append(c);$('#sosmed').classList.add('on')}
/* ---------------- setor skor di layar hasil ---------------- */
function setor(r){const k=$('#pkt');if(!k)return;k.replaceChildren();k.className='';
 if(!UMUM){k.append(el('p','ket','Papan skor online ada di versi publik game ini.'));return}
 if(!S.nama){const f=el('form','fnm'),i=el('input'),b=el('button','',"Masuk papan"),p=el('p','ket','Nama panggilan aja, nanti kelihatan di papan skor.');i.maxLength=14;i.placeholder='Nama panggilan lo';i.setAttribute('aria-label','Nama panggilan');i.autocomplete='off';i.enterKeyHint='done';f.append(i,b);f.onsubmit=e=>{e.preventDefault();const n=rapiNama(i.value);if([...n].length<2){p.textContent='Isi minimal dua huruf.';p.classList.add('sl');i.focus();return}i.blur();S.nama=n;save();setor(r)};k.append(f,p);return}
 if(r.setor==='ok'){tampilPeringkat(k,r);return}
 if(!r.krc){k.append(el('p','ket','Papan skor lagi nggak nyambung. Skor ini kesimpen di HP lo.'));return}
 k.append(el('p','ket','Masukin skor ke papan…'));
 api('skor',{k:r.krc,p:kodeHp(),n:S.nama,w:S.who,o:r.o0,d:r.d0,s:Math.round(r.skor),j:Math.floor(r.smp)}).then(x=>{
  if(x.e==='nama'){const s=S.nama;S.nama='';save();setor(r);const q=$('#pkt p');if(q){q.textContent='"'+s+'" nggak bisa dipakai. Coba nama lain.';q.classList.add('sl')}return}
  if(!x.ok)throw x.e;S.sid=x.i;S.nama=x.n||S.nama;S.per={t:hariWib(),h:x.h,m:x.m,a:x.a};save();r.setor='ok';PPC={};if($('#pkt')===k)tampilPeringkat(k,r)
 }).catch(e=>{if($('#pkt')!==k)return;k.replaceChildren(el('p','ket',e==='karcis'?'Skor ini nggak bisa masuk papan. Coba satu perjalanan lagi.':'Belum masuk papan, sambungannya putus.'));if(e!=='karcis'){const b=el('button','ulg','Coba lagi');b.onclick=()=>setor(r);k.append(b);k.className='brs'}})}
function tampilPeringkat(k,r){k.replaceChildren();k.className='';const p=S.per||{},b=el('button','prk'),t=el('span'),q=['h','m','a'].map(x=>[x,p[x]]).filter(x=>x[1]);if(!q.length)return;const[h]=q;b.append(el('b','big','#'+h[1][0]),t);t.append(el('strong','',PPN[h[0]]+', dari '+angka(h[1][1])+' pemain'),el('small','',p.a?'Sepanjang masa #'+angka(p.a[0]):''));b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>');b.onclick=()=>{fx.tap();bukaPapan('h')};k.append(b)}
/* ---------------- papan skor ---------------- */
let PPC={},PPA='h';
function bukaPapan(p=PPA){$('#papan').classList.add('on');pilihPapan(p)}
function tutupPapan(){$('#papan').classList.remove('on')}
async function pilihPapan(p){PPA=p;for(const b of $('#ptab').children)b.setAttribute('aria-pressed',b.dataset.p===p);const l=$('#plis'),k=$('#pkk'),c=PPC[p];k.textContent='';
 if(!UMUM)return papanHp('Papan online ada di versi publik game ini. Yang di bawah rekor di HP lo.');
 if(c)isiPapan(c);else l.replaceChildren(el('p','ksg','Ngambil papan skor…'));
 if(c&&Date.now()-c.t<12000)return;
 try{const x=await api('papan?p='+p);if(!x.ok||!Array.isArray(x.r))throw 0;x.t=Date.now();PPC[p]=x;if(PPA===p)isiPapan(x)}catch{if(PPA===p&&!c)papanHp('Papan online lagi nggak nyambung. Yang di bawah rekor di HP lo.')}}
function baris(no,w,n,ket,skor,aku){const e=el('li',(aku?'aku ':'')+(no<4?'j'+no:''));const a=el('b','no',no),t=el('span','nm');t.append(el('strong','',n),el('small','',ket));e.append(a,muka(w),t,el('b','sk',angka(skor)));return e}
function isiPapan(x){const l=$('#plis'),o=el('ol');x.r.forEach((q,i)=>{const[n,w,a,b,j,s,id]=q;if(!HOME[a]||!OFFICE[b])return;o.append(baris(i+1,w,rapiNama(n)||'Komuter',jam(j)+', '+HOME[a]+' ke '+OFFICE[b],+s||0,id&&id===S.sid))});
 l.replaceChildren(x.r.length?o:el('p','ksg',PPA==='h'?'Belum ada yang main hari ini. Jadi yang pertama.':'Papannya masih kosong. Jadi yang pertama.'));
 const p=S.per,i=x.r.findIndex(q=>q[6]===S.sid),r=i>=0?i+1:p&&p[PPA]&&(PPA==='a'||p.t===hariWib())?p[PPA][0]:0;$('#pkk').textContent=r?'Lo di peringkat '+angka(r)+' dari '+angka(Math.max(x.n,r))+' pemain':'Main sekali buat masuk papan ini'}
function papanHp(s){const l=$('#plis'),o=el('ol'),r=Object.entries(S.rek||{}).map(([k,v])=>[...k.split('-'),v]).filter(q=>RT[q[0]]?.[q[1]]).sort((a,b)=>b[2]-a[2]);r.forEach((q,i)=>o.append(baris(i+1,S.who,HOME[q[0]]+' ke '+OFFICE[q[1]],'Rekor di HP ini',q[2])));l.replaceChildren(el('p','ksg',s),r.length?o:'')}
/* ---------------- pemain ---------------- */
function chipPemain(){const q=$('#pmn');if(!q)return;const p=S.per,h=p&&p.t===hariWib()&&p.h;q.replaceChildren(muka(S.who));const t=el('span');t.append(el('strong','',S.nama||'Nama lo'),el('small','',h?'#'+angka(h[0])+' hari ini':S.nama?'Pemain':'Isi dulu, yuk'));q.append(t)}
function bukaPemain(){$('#pnama').value=S.nama||'';$('#pket').textContent='Muncul di papan skor. Nama panggilan aja, jangan nama lengkap atau nomor HP.';$('#pket').classList.remove('sl');const p=S.per,s=$('#pst');s.replaceChildren();const top=Math.max(0,...Object.values(S.rek||{}));for(const[a,b]of[['Perjalanan',angka(S.ronde|0)],['Tepat waktu',angka(S.tepat|0)],['Skor tertinggi',angka(top)],['Peringkat',p&&p.a?'#'+angka(p.a[0]):'-']]){const d=el('div','',a);d.append(el('b','',b));s.append(d)}$('#pemain').classList.add('on')}
async function simpanPemain(){const n=rapiNama($('#pnama').value),k=$('#pket'),sl=s=>{k.textContent=s;k.classList.add('sl')};if([...n].length<2)return sl('Isi minimal dua huruf.');const b=$('#psim');b.disabled=true;try{if(UMUM&&(n!==S.nama||S.sid)){const x=await api('nama',{p:kodeHp(),n,w:S.who}).catch(()=>null);if(x?.e==='nama')return sl('Nama itu nggak bisa dipakai. Coba yang lain.');if(x?.ok){S.sid=x.i;PPC={}}}S.nama=n;save();$('#pemain').classList.remove('on');chipPemain();fx.good()}finally{b.disabled=false}}
/* ---------------- layar masuk dan video pembuka ----------------
   Browser HP baru mengizinkan suara setelah layar disentuh. Jadi selalu ada satu ketukan "Mulai" di depan:
   sekalian isi nama, dan dari ketukan itu suara video dan musik beranda dibuka.
   tirai: 0 tidak ada, 1 layar masuk, 2 video jalan, 3 nunggu gamenya selesai dimuat */
let tirai=0,siapMain=0,namaTolak='';
const VB=3;
function gerbang(){const b=$('#buka'),v=$('#bv');tirai=1;b.classList.add('on','gb');if(S.buka!==VB)S.snd=1;$('#gnm').hidden=!!S.nama;const t=TNT?TNT.n+' nantangin lo! '+angka(TNT.s)+' poin, '+HOME[TNT.o]+' ke '+OFFICE[TNT.d]:S.nama?'Halo lagi, '+S.nama+'!':'';$('#gt').textContent=t;$('#gt').hidden=!t;
 if(S.buka!==VB&&!RM&&!navigator.connection?.saveData&&!TNT){v.preload='auto';v.src='pembuka.mp4?v=b040ce45';v.load()}}
function masuk(){if(tirai!==1)return;const n=rapiNama($('#gn').value);if(!S.nama&&n){if([...n].length<2){$('#gk').textContent='Isi minimal dua huruf, atau kosongin aja.';$('#gk').classList.add('sl');return}S.nama=n;save();cekNama(n)}
 $('#gn').blur();if(S.snd)au(1);$('#buka').classList.remove('gb');if($('#bv').getAttribute('src'))putar();else{tirai=3;$('#bs').hidden=true;labelPembuka(muatP);if(siapMain)tutupPembuka()}}
/* nama diperiksa server sambil video jalan; kalau ditolak, ditanya lagi di beranda */
function cekNama(n){if(!UMUM)return;api('nama',{p:kodeHp(),n,w:S.who}).then(x=>{if(x.e==='nama'){if(S.nama===n){S.nama='';save()}namaTolak=n;if(!tirai)tanyaLagi()}else if(x.ok&&S.nama===n){S.sid=x.i;S.nama=x.n||n;save();chipPemain()}}).catch(()=>{})}
function tanyaLagi(){if(!namaTolak)return;const s=namaTolak;namaTolak='';chipPemain();bukaPemain();$('#pket').textContent='"'+s+'" nggak bisa dipakai. Coba nama lain.';$('#pket').classList.add('sl')}
function putar(){const v=$('#bv');tirai=2;$('#bs').hidden=false;v.muted=!S.snd;v.onended=()=>{if(siapMain)tutupPembuka()};v.onerror=()=>{if(tirai===2){tirai=3;$('#bs').hidden=true;if(siapMain)tutupPembuka()}};suaraPembuka();labelPembuka(muatP);const p=v.play();p?.catch?.(e=>{if(tirai!==2||e?.name==='AbortError')return;v.muted=true;suaraPembuka();v.play().catch(()=>{tirai=3;if(siapMain)tutupPembuka()})})}
function pembuka(){const b=$('#buka'),v=$('#bv');b.classList.add('on','ulang');v.src='pembuka.mp4?v=b040ce45';putar()}
let muatP=0;
function labelPembuka(p){if(p!=null)muatP=p|0;const b=$('#bl');if(siapMain){b.disabled=false;b.textContent=$('#buka').classList.contains('ulang')?'Tutup':'Main'}else{b.disabled=true;b.textContent='Memuat '+muatP+'%'}$('#bm i').style.width=(siapMain?100:muatP)+'%'}
function suaraPembuka(){const m=$('#bv').muted;$('#bs').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="'+(m?'M17 9.500l4 5M21 9.500l-4 5':'M17 9a4.500 4.500 0 010 6')+'"/></svg>'+(m?'Suara':'');$('#bs').setAttribute('aria-label',m?'Nyalakan suara':'Matikan suara')}
function tutupPembuka(){const b=$('#buka'),v=$('#bv');if(!tirai)return;const vid=v.getAttribute('src');tirai=0;loncat=2;if(vid)S.buka=VB;save();b.classList.add('pergi');v.pause();if(S.snd)au();setTimeout(()=>{b.classList.remove('on','pergi','ulang','gb');if(vid){v.removeAttribute('src');v.load()}},260);lukisHome();tanyaLagi()}
function gameSiap(){siapMain=1;labelPembuka();const v=$('#bv');if(tirai===3||tirai===2&&(v.ended||v.error))tutupPembuka();chipPemain()}
/* ---------------- pasang tombol ---------------- */
function pasangPemain(){bacaTantangan();rapiRute();
 $('#pmn').onclick=()=>{au();fx.tap();bukaPemain()};$('#bpp').onclick=()=>{au();fx.tap();bukaPapan()};$('#ptp').onclick=()=>{fx.tap();tutupPapan()};
 for(const p in PPN){const b=el('button','',PPN[p]);b.dataset.p=p;b.onclick=()=>{fx.tap();pilihPapan(p)};$('#ptab').append(b)}
 $('#fpm').onsubmit=e=>{e.preventDefault();$('#pnama').blur();simpanPemain()};$('#pbt').onclick=()=>{fx.tap();$('#pemain').classList.remove('on')};
 $('#bs').onclick=()=>{const v=$('#bv');v.muted=!v.muted;S.snd=v.muted?0:1;save();suaraPembuka();if(v.paused&&!v.ended)v.play().catch(()=>{});lukisHome()};
 $('#bl').onclick=()=>{if(!siapMain)return;if(S.snd)au();fx.tap();tutupPembuka()};
 $('#btn').onclick=()=>{fx.tap();pembuka()};$('#bstp').onclick=()=>{fx.tap();$('#sosmed').classList.remove('on')};$('#gb').onsubmit=e=>{e.preventDefault();masuk()};
 /* papan ketik iPhone suka meninggalkan halaman tergeser */
 document.addEventListener('focusout',e=>{if(e.target.tagName==='INPUT')setTimeout(()=>scrollTo(0,0),60)});gerbang();labelPembuka(0);chipPemain()}
