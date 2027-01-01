"use strict";
/* ================= berangkat kerja, tiap kali beda =================
   Tidak ada level. Tiap berangkat dapat suasana sendiri, dan rintangannya dikocok dari semua yang ada.
   lvl: nomor suasana yang dipakai musik, langit dan gerakan: 3 berangkat pertama, 9 siang kering, 12-15 hujan, 16-19 subuh.
   lo menit cadangan, lg langit, tm tema gang dan jalan kecil, mj menit di layar yang mau ditempuh (buat berangkat subuh). */
const TEMA={
 awal:{lvl:3,nm:'Pagi ini cerah',b:'Geser jempol, nyelip di antara orang',lo:9,lg:['cerah','cerah','biru']},
 cerah:{lvl:9,nm:'Pagi ini cerah',b:'Santai boleh, telat jangan',lg:()=>pick([['sore','cerah','biru'],['cerah','biru','biru'],['biru','cerah','cerah'],['mendung','mendung','cerah']])},
 terik:{lvl:9,kp:1,nm:'Panas terik',b:'Gerah, jalanan macet pula',lg:['terik','terik','terik']},
 gerimis:{lvl:12,nm:'Pagi ini gerimis',b:'Jalannya licin, awas kepleset',lg:['hujan','hujan','hujan']},
 angin:{lvl:13,nm:'Hujan angin',b:'Payung pada terbang, siap nunduk',lg:['hujan','hujan','hujan']},
 banjir:{lvl:14,nm:'Banjir lagi, banjir lagi',b:'Cari jalan yang dangkal',lg:['hujan','hujan','badai'],tm:{k:['gang','gang'],v:['kampung','macet']}},
 badai:{lvl:15,nm:'Badai petir',b:'Jauhin lingkaran di jalan, petirnya nyamber di situ',lg:['badai','badai','badai']},
 subuh:{lvl:16,mj:225,nm:'Berangkat subuh',b:'Kabut tebal, lampu kota masih nyala',lg:['subuh','fajar','pagi']},
 fajar:{lvl:17,mj:135,nm:'Matahari baru nongol',b:'Jalanan udah penuh aja',lg:['fajar','fajar','pagi']},
 mepet:{lvl:18,nm:'Kesiangan!',b:'Jamnya mepet banget, jangan sampai jatuh',lo:4,lg:['fajar','pagi','pagi']},
 libur:{lvl:19,mj:225,nm:'Berangkat subuh',b:'Hari Senin, semua dikeluarin',lo:5,lg:['subuh','pagi','pagi']}};
/* n: sudah berapa kali berangkat. Yang pertama gampang, hujan dan subuh nyusul, baru semuanya dikocok */
let KTM=[];
function temaHari(n,d){if(n<1)return'awal';if(n>4&&!RKG[d]&&R()<.07)return'libur';if(n<3)return['cerah','terik'][n-1];
 if(!KTM.length)KTM=['cerah','cerah','terik','terik','gerimis','angin','banjir','badai','subuh','fajar',...(n>6?['mepet']:[])].sort(()=>R()-.5);const i=KTM.findIndex(t=>t!==S.tma);return KTM.splice(Math.max(0,i),1)[0]}
function resep(n,d,sg,L){const k=temaHari(n,d),q=TEMA[k],a=n<1?-.5:cl(-.15+n*.04,-.15,.2),mn=L.reduce((m,l)=>m+l[2],0)+3*(L.length+1),pil=new Set;if(n>0)sg.forEach((s,i)=>{if(s.j==='st'&&R()<.45)pil.add(i)});
 return{...q,k,n,lo:q.lo??8,lv:[a,a+.52],pd:n<2?0:pick([0,0,.25]),pil,lg:typeof q.lg==='function'?q.lg():q.lg,tm:{k:[...q.tm?.k||[]],v:[...q.tm?.v||[]]},tw:q.mj?cl(q.mj/mn,1,4):1}}
const kesulitan=si=>{const[a,b]=run.rs.lv;return lerp(a,b,si/(run.sg.length-1))};
/* rute dari versi lama yang masih ada levelnya */
function rapiRute(){if(S.mode==='lv'&&!TNT&&RT[S.fo]?.[S.fd]){S.o=S.fo;S.d=S.fd}S.mode='rute'}
/* ---------------- rencana rintangan satu babak ---------------- */
const ISI={gang:['motor','panas','jemuran','palang','lubang','terpal','rombong','pintu','telat','bebek','ayam2'],
 krl:['tumpah','palang','lubang','rombong','telat','terpal','panas','tumpah'],tj:['rombong','palang','terpal','telat','panas'],mrt:['palang','telat','rombong','terpal'],lrt:['palang','telat','rombong','terpal'],
 absen:['rombong','telat','portal','motor','palang'],kabin:['rem','arus','celah','palang','gantung','luncur','gelap','jinjing','mati'],
 bus:['galian','nyelonong','drt','zigzag','kambing','drone','banjir','zigzag','drt'],van:['jemput','ayam','lawan','galian','drt','zigzag','ayam2','kambing','bebek','balap','drone']};
/* rintangan khas tiap suasana, hampir selalu kebagian muncul */
const KHAS={12:{kaki:['licin'],jalan:['genang']},13:{kaki:['payung','terpal','licin'],kabin:['jinjing'],jalan:['angin','payungJ','genang']},14:{gang:['titian'],kaki:['licin','payung'],kabin:['jinjing'],van:['bah'],jalan:['genang']},
 15:{gang:['samber','tumbang'],kaki:['payung','licin'],kabin:['gelap'],jalan:['samber','tumbang','angin']},16:{gang:['petasan'],kaki:['telat'],jalan:['kabut']},17:{gang:['pintu'],kaki:['telat'],jalan:['drone']},18:{kaki:['telat'],absen:['portal'],jalan:['zigzag','balap']},19:{gang:['petasan'],kaki:['telat'],absen:['portal'],jalan:['kabut','drone'],van:['petasan']}};
/* dua berangkat pertama belum ketemu yang ini */
const NANTI=new Set(['drone','pintu','gelap','celah','balap','telat','portal','terpal','gantung']);
const KOCOK={};
/* ambil dari tumpukan; yang sudah keluar baru muncul lagi sesudah semuanya kebagian */
function ambil(j,ok){for(let p=0;p<2;p++){if(p||!KOCOK[j])KOCOK[j]=(KOCOK[j]||[]).concat(ISI[j].slice().sort(()=>R()-.5));const i=KOCOK[j].findIndex(ok);if(i>=0)return KOCOK[j].splice(i,1)[0]}return null}
function susunRintangan(){const c=run.c,L=run.Lz,kk=c==='kaki',kb=c==='kabin',bus=c==='bus',n=run.rs.n,hj=musimHujan(),j=kk?['jak','akt'].includes(run.k)?'gang':run.k:c,asli=!!adegan(run,run.si),H=KHAS[run.lvl]||{},h=[...H[j]||[],...(kk?H.kaki:kb?0:H.jalan)||[]].sort(()=>R()-.5),A=[],ada=new Set,
  pj=k=>({kabut:bus?150:112,balap:200,angin:bus?125:92,gelap:17,mati:17,lubang:25,drt:bus?114:78})[k]??TG[k].len,
  batas=run.pil?run.pil.z0+24:kk?-(L-(j==='absen'?12:4)):kb?-(L+4):-(L-36);
 const boleh=k=>!ada.has(k)&&!(n<2&&NANTI.has(k))&&!(n<1&&!['panas','motor','rombong','rem','arus','galian','nyelonong','jemput','ayam','lawan'].includes(k))&&!(hj&&['jemuran','pintu','drone','banjir','petasan'].includes(k))
  &&!(['jemuran','pintu','titian'].includes(k)&&run.tema!=='gang')&&!(k==='balap'&&(asli||run.tema!=='kampung'))&&!(k==='bah'&&(asli||run.tema==='kali'))&&!(k==='mati'&&ada.has('gelap'))&&!(k==='gelap'&&ada.has('mati'));
 let z=kk?run.si?-12:-8:kb?-8:-.05*L;
 for(let i=0,m=kk?j==='absen'?3:2:kb?2:bus?3:4;i<m;i++){const ok=k=>boleh(k)&&z-pj(k)>=batas;let k=null;if(!i||R()<.35){const q=h.findIndex(ok);if(q>=0)k=h.splice(q,1)[0]}k=k||ambil(j,ok);if(!k)break;ada.add(k);A.push([k==='lubang'?z-14:k==='gantung'?z-15.5:z,k]);z-=pj(k)+(kk?rnd(3,9):kb?rnd(2,6):rnd(.05,.1)*L)}
 return A}
function rencana(){const A=susunRintangan(),o=[];for(let[z,k]of A){if(k==='tumpah'&&run.k!=='krl')k='rombong';
  /* lubang cuma bisa di peron KRL dan gang; letaknya dipas di antara tiang */
  if(k==='lubang'){const gg=run.tema==='gang';if(run.k!=='krl'&&!gg)k='palang';else{const c=gg?z:-1-9*Math.round((-z-5.5)/9)-4.5,w=gg?1.7:1.9;o.push({k,z:c+w/2+13,lb:[c+w/2,c-w/2],on:0,t:0});continue}}
  if(k==='gantung'){o.push({k,z:z+15.5,a:z+3.3,b:z-3.3,on:0,t:0});continue}
  if(k==='drt'){if(!run.tas.drt?.length)run.tas.drt=DRR.slice().sort(()=>R()-.5);k=run.tas.drt.shift()}o.push({k,z,on:0,t:0})}if(run.pil)o.push({k:'jalur',z:run.pil.z0+22,on:0,t:0});return o}
/* ---------------- orang tumpah dari pintu kereta ---------------- */
const pintuPeron=L=>{const o=[];for(let i=0;i<4;i++)for(let q=0;q<4;q++)o.push(-L*.5+6+(i-1.5)*20.4-7.3+q*4.87);return o.sort((a,b)=>b-a)};
TG.tumpah={c:'kaki',n:'Awas, pada turun dari kereta!',len:33,s:'tumpah',
 pintu(t){if(t.pt)return t.pt;const o=[];for(const z of pintuPeron(run.Lz))if(z<t.z-12&&z>t.z-32&&(!o.length||o[o.length-1]-z>6.2))o.push(z);return t.pt=o},
 bangun(t){/* pintu kereta kebuka, terang dari dalam */const b=new Bd,gl=new Bd;for(const z of this.pintu(t)){gl.box(-4.045,-.35,z,.03,2.15,1.5,'#ffe9b8');b.box(-4.0,-.35,z-.82,.05,2.2,.12,'#c9332b');b.box(-4.0,-.35,z+.82,.05,2.2,.12,'#c9332b');b.box(-4.0,1.82,z,.05,.1,1.76,'#c9332b');for(const e of[-1,1])b.box(-4.02,-.35,z+e*1.45,.05,2.1,.62,'#b9c3c6');b.box(-3.75,-.06,z,.5,.05,1.5,'#d9a51f')}dn.g.add(b.mesh(),gl.mesh(GLOW))},
 susun(t,tr,lv){let g=rnd(-1,1);for(const z of this.pintu(t)){g=cl(g+pick([-1,1])*rnd(.9,1.7),-1.6,1.6);const gw=1.72-lv*.28,v=rnd(1.25,1.5),tl=Math.max(0,(0-z))/run.V,lead=Math.min(tl,run.M.jd/run.V),X=[];for(let x=g-gw/2;x>-8;x-=rnd(.62,.9))X.push(x);for(let x=g+gw/2;x<3.3;x+=rnd(.62,.9))X.push(x);for(const x of X)tr('orang',x-v*lead,z+rnd(-.28,.28),{v:0,kl:'cepat',rot:-Math.PI/2,x2:{ev:t,lat:v,laju:v/.9,gy:0,sp:rnd(2.95,3.3)}})}},
 up(t){const B=this.pintu(t);for(const e of E)if(e.ev===t&&e.lat&&e.x0>e.sp){e.lat=0;e.rot=rnd(-.4,.4);e.o.o.main('diam')}return P.z<B[B.length-1]-1.2}};
/* ---------------- celah sempit: badan miring, waktu melambat ---------------- */
TG.celah={c:'kabin',n:'Celah sempit! Ikuti panah hijau',len:18,s:'celah',hijau:1,
 susun(t,tr){t.gx=pick([-1,1])*rnd(.2,.66);t.a=t.z-9.6;t.b=t.a-2.1;for(let i=0;i<5;i++)for(const s of[-1,1]){let x=t.gx+s*.46,f=1;while(Math.abs(x)<1.44){tr('orang',x+(f?0:rnd(-.04,.04)),t.a-.12-i*.46,{v:0,pg:1,rot:f?s*-Math.PI/2+rnd(-.25,.25):pick([Math.PI/2,-Math.PI/2,0]),x2:{ev:t,done:1,dkt:f,sd:s}});x+=s*rnd(.5,.58);f=0}}},
 mulai(t){run.pn.push({x:t.gx,z:t.a+4.6,n:7,d:1.05,t:T,l:3.4,s:.42,h:1})},
 up(t,dt){const d=P.z-t.a;if(!t.gagal&&d<3.6&&P.z>t.b&&Math.abs(P.x-t.gx)<.62)P.tx+=(t.gx-P.tx)*(1-Math.exp(-dt*(d>0?7:16)));
  if(!t.msk&&d<.42){t.msk=1;if(Math.abs(P.x-t.gx)>.34){t.gagal=1;const e=E.filter(e=>e.ev===t).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(e)nabrak(e);for(const q of E)if(q.ev===t&&Math.abs(q.x-P.x)<.75){q.minggir=1;q.vx=(q.x>=P.x?1:-1)*rnd(1.6,2.4);q.vy=0}}
   else{main_(IN.kain,AC?.currentTime,.5,.62);run.spt=P.x>0?1:-1;for(const e of E)if(e.ev===t&&e.dkt&&R()<.4)e.o.o.kaget(1.3)}}
  if(run.spt&&P.z<t.b){run.spt=0;run.skor+=300;run.kombo++;run.kt=3.6;run.maks=Math.max(run.maks,run.kombo);main_(IN.kain,AC?.currentTime,.4,1.1);pop('Mulus! +300','#ffc526',1.95,30)}
  return P.z<t.b-.6}};
/* ---------------- gerak badan dan kamera tambahan ---------------- */
let WK=1,mrg=0,mir=0,mirA=0,orb=0;
/* mrg: seberapa miring badan di celah. mir: sentakan badan menjauhi orang yang dipepet. orb: kamera dari depan muka ke belakang */
function gerakTambahan(dt){const s=st==='lari'&&run.spt||0;mrg+=(s-mrg)*(1-Math.exp(-dt*(s?11:8)));mirA*=Math.exp(-dt*5.5);mir+=(mirA-mir)*(1-Math.exp(-dt*22));if(orb>0)orb=Math.max(0,orb-dt/1.9)}
const waktuKini=()=>WK+=((st==='lari'?run.spt?.5:1-.56*akK:1)-WK)*.14;
/* awal berangkat: mukanya kaget, kamera muter ke belakang */
function mulaiLevel(){orb=RM?0:1;me.o.kaget(1.3);const q=run.rs;if(q.k==='awal'||q.k==='mepet'){main_(IN.kring,AC?.currentTime,.2);setTimeout(()=>{const id=omong('bangun',null,0);if(id)toast('"'+UC[id][2]+'"',2)},650)}setTimeout(()=>{if(run.rs===q&&run.si===0&&!jedaOn)toast(q.b,3)},q.k==='awal'||q.k==='mepet'?3000:700)}
