"use strict";
/* Satu gerakan: geser kiri kanan, satu lari tanpa berhenti dari rumah sampai mesin absen kantor.
   Babak-babaknya disambung di sambung.js. Aturan main memakai koordinat
   lurus (x samping, z maju); W() memetakannya ke jalan asli yang berbelok. */
const $=q=>document.querySelector(q),stage=$('#stage'),cv=$('#cv'),INK='#10323c';
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let st='muat',T=0,jedaOn=false,ren,scn,cam,sun,hemi,dn=null,me=null,mb=null,bay,fv=64;
const P={x:0,tx:0,z:0,v:0,ph:0,stun:0,kebal:0,ngebut:0,lean:0,rot:Math.PI,y:0,vy:0};
let run=null,E=[],kol=[],pops=[],wp=null,goyang=0,cs={h:0,t:0,k:0},drag=0,hintOn=false,late=0,tst=0;
const tampil=(...a)=>['home','hud','hasil','jeda'].forEach(k=>$('#'+k).classList.toggle('on',a.includes(k)));
const angka=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
const legs=()=>RT[S.o][S.d],rid=()=>S.o+'-'+S.d,halus=q=>{q=cl(q,0,1);return q*q*(3-2*q)};
/* cara gerak tiap babak: jalan kaki, di gerbong, bus, minibus */
const MD={
 kaki:{b:2.75,V:8.3,g:9.2,lat:9.5,s:17,cy:3.05,cd:5.0,ly:1.2,lz:5.4,cx:.74,nm:.34,hp:1.6,jd:52,f:0},
 kabin:{b:1.38,V:6.8,g:5.8,lat:7,s:17,cy:2.28,cd:4.1,ly:1.22,lz:5.6,cx:.6,nm:.2,hp:1.05,jd:46,f:6},
 bus:{kend:1,b:3.6,hw:1.18,hl:4.7,V:23,g:13.5,lat:10.5,s:9,cy:6.3,cd:14,ly:1.7,lz:12,cx:.82,nm:.62,hp:9,jd:165,f:-2,v0:9},
 van:{kend:1,b:2.6,hw:.84,hl:1.95,V:16.5,g:10,lat:8.8,s:12,cy:4.1,cd:8.2,ly:1.25,lz:8,cx:.8,nm:.5,hp:6,jd:112,f:0,v0:5}
};
const caraNaik=k=>k==='tj'?'bus':k==='jak'||k==='akt'?'van':'kabin';
/* ---------------- pemain ---------------- */
const siapaO=()=>WHO[S.who]||WHO[0],siapa=()=>siapaO().k;
function bikinMe(){if(!me){const o=new Orang(siapa(),1);me={o,g:o.g};o.main('diam',1);milik.push(o.g);AKT?.G.add(o.g)}else{me.o.pakai(siapa(),1);me.o.kl=null;me.o.main('dadah',1)}}
/* ---------------- kerumunan ---------------- */
const KR=['h1','h2','h3','h4','h1','h3','w1','w2','w3','w4','w5','w6','w7','p1','p2','p3','p4','p5','p6','p7','p8'];let kolO=[],kolB=[];
function lepasin(e){const o=e.o;o.g.removeFromParent();o.g.rotation.set(0,0,0);o.g.scale.set(1,1,1);o.g.visible=true;(e.t==='orang'?kolO:kolB).push(o)}
function bersih(){E.forEach(lepasin);E=[]}
function orang(x,z,v=0,o={}){const q=kolO.pop()||{o:new Orang('p1')};q.g=q.o.g;q.o.pakai(o.av||pick(KR));q.o.kl=null;const kl=o.kl||(v?(Math.abs(v)>1.32?'cepat':'jalan'):o.pg?(R()<.6?'pegang':R()<.6?'hp':'diam'):R()<.5?'hp':'diam');q.o.main(kl,1);q.o.t=R()*9;q.o.gerak(0);payungin(q,run.hujan&&run.c==='kaki'&&R()<.42);AKT.G.add(q.g);const e={o:q,t:'orang',x,x0:x,z,v,kl,laju:v?Math.abs(v)/Math.max(.5,q.o.kl.v):1,r:.25,ph:R()*6,gy:o.pg?0:v?rnd(0,.1):rnd(0,.02),vx:0,vy:0,y:0,rot:o.rot??(v<0?Math.PI:v?0:rnd(-3,3)),done:0,diam:o.diam};E.push(e);return e}
const UK={mobil:[.88,2.15],ojol:[.36,.95],kopi:[.5,.5],kucing:[.3,.4],cone:[.25,.25],blok:[.3,1.2],rambu:[.5,.2],ayam:[.24,.24],bebek:[.2,.2],kambing:[.42,.42],galon:[.25,.25],banK:[.45,.45],emberK:[.28,.28]};
function barang(k,x,z,v=0,j=0){const q=kolB.pop()||(()=>{const g=new THREE.Group,m=[0,1,2,3,4].map(()=>{const m=new THREE.Mesh(undefined,MAT);m.castShadow=true;g.add(m);return m});return{g,m}})();const A=k==='mobil'?[[MOB[JNS[j]].d,bahanMobil(JNS[j],catAcak(j))]]:k==='ojol'?bagianOjol(j):[[benda(k),k==='koper'||k==='motor'?MCAT():MAT]];q.m.forEach((m,i)=>{m.visible=!!A[i];if(A[i]){m.geometry=A[i][0];m.material=A[i][1];}});AKT.G.add(q.g);const u=UK[k]||[.3,.3],e={o:q,t:k,x,x0:x,z,v,r:BRAD[k]||.3,hw:u[0],hl:u[1],ph:R()*6,gy:k==='ojol'?rnd(.05,.22):0,vx:0,vy:0,y:0,rot:k==='mobil'||k==='ojol'||k==='kopi'?(v<0?Math.PI:0):k==='gerobak'?pick([0,Math.PI/2]):rnd(-.5,.5),done:0};E.push(e);return e}
/* payung, cuma kelihatan pas hujan */
let PYG=null;const WPY=['#23303f','#8d2f38','#2f6a55','#c9a13a','#3a5a8c','#6a4a78'];
function payungin(q,v){if(!v){if(q.py)q.py.visible=false;return}if(!q.py){if(!PYG){const b=new Bd;b.g(non(new THREE.ConeGeometry(.62,.26,10,1,true)),.14,1.74,-.03,'#ffffff');b.cyl(.31,.62,-.06,.012,.012,1.06,'#9aa0a2',6);PYG=b.geo()}q.py=new THREE.Mesh(PYG,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:col(pick(WPY))}));q.py.castShadow=true;q.g.add(q.py)}q.py.visible=true}
/* baris demi baris, selalu ada celah yang bisa dilewati */
function susun(){
 const a=[],L=run.Lz,lv=run.lv,c=run.c,k=run.k,taruh=(q,x,z,o={})=>a.push({k:q,x,z,...o}),zona=z=>{const t=run.tg.find(t=>TG[t.k].len&&z<t.z+(TG[t.k].dp||(run.M.kend?13:1.5))&&z>t.z-TG[t.k].len);return t?t.z-TG[t.k].len-.5:0};let gx=0,zq=0;
 if(c==='kaki'){
  const pd=run.rs.pd;let z=run.si===0?-21:-12,B=0,kp=0,kc=0;const bn={krl:['basah','koper'],mrt:['basah','koper'],lrt:['koper','basah'],tj:['cone','koper'],jak:['gerobak','motor','cone','pot'],akt:['gerobak','motor','cone','pot'],absen:['pot','koper']}[k],zk=R()<.34?-rnd(16,26):-999,zc=R()<.42?-rnd(16,36):-999;
  while(z>-L+6.5){if(zq=zona(z)){z=zq;continue}const gw=2.34-lv*.26;gx=cl(gx+rnd(-1.95,1.95),-1.95,1.95);
   if(!kp&&z<zk){kp=1;taruh('kopi',gx,z-.3)}else if(!kc&&z<zc){kc=1;taruh('kucing',cl(gx+pick([-1,1])*.45,-2.3,2.3),z)}
   const m=R(),v=m<.58?rnd(.9,1.3):m<.84?-rnd(1,1.4):0;let isi=0;
   for(const s of [-1,1]){let x=gx+s*(gw/2+rnd(0,.16)),f=1;while(Math.abs(x)<2.95&&isi<5+pd*6){if(R()<(f?.8:.62)+pd*.3){isi++;if(v===0&&R()<.42&&B<5&&z<-16){B++;const q=pick(bn),xx=q==='gerobak'?x+s*.42:x;if(Math.abs(xx)<2.8)taruh(q,xx,z+rnd(-.4,.4))}else taruh('orang',x,z+rnd(-.55,.55),{v})}x+=s*rnd(.62,1.05);f=0}}
   z-=rnd(5.1,6.6)-lv*.55}
 }else if(c==='kabin'){
  let z=-5.2;const zk=R()<.5?-rnd(20,38):-999;let kp=0;
  while(z>-L+3.6){if(zq=zona(z)){z=zq;continue}const sk=Math.round((z-9)/18)*18+9;if(Math.abs(z-sk)<1.5)z=sk-1.7;
   const gw=1.5-lv*.16;gx=cl(gx+rnd(-1.3,1.3),-.95,.95);if(Math.abs(gx)<.25)gx=R()<.5?-.5:.5;
   if(!kp&&z<zk){kp=1;taruh('kopi',gx,z)}
   const jl=R()<.2,v=jl?pick([-.7,.6]):0;
   for(const s of [-1,1]){let x=gx+s*(gw/2+rnd(0,.1)),f=1;while(Math.abs(x)<1.42){if(f||R()<.6)taruh('orang',x,z+rnd(-.3,.3),{v,pg:!jl,rot:jl?undefined:pick([Math.PI/2,-Math.PI/2,Math.PI/2,-Math.PI/2,0,Math.PI])});x+=s*rnd(.56,.75);f=0}}
   z-=rnd(4.2,5.1)-lv*.4}
 }else{
  const m=run.M,bus=c==='bus',tep=m.b+m.hw;let z=bus?-42:-28,kp=0,kc=0;const zk=R()<.55?-rnd(L*.3,L*.6):-999,zc=!bus&&R()<.6?-rnd(L*.2,L*.8):-999;
  while(z>-L+(bus?20:14)){if(zq=zona(z)){z=zq;continue}const gw=2*m.hw+(bus?1.95:1.4)-lv*(bus?.35:.25);gx=cl(gx+rnd(-1,1)*(bus?3.4:2.6),-m.b,m.b);
   if(!kp&&z<zk){kp=1;taruh('kopi',gx,z,{v:m.v0})}else if(!kc&&z<zc){kc=1;taruh('kucing',cl(gx+pick([-1,1])*.5,-2.6,2.6),z+7)}
   for(const s of [-1,1]){let e=gx+s*(gw/2+rnd(0,.18)),f=1;while(Math.abs(e)<tep){const ru=tep-s*e+(bus?.9:.25),mob=ru>1.72&&R()<(bus?.62:.5);const w=mob?.86:.36;if(ru<w*2)break;if(R()<(f?.92:.6))taruh(mob?'mobil':'ojol',e+s*w,z+rnd(-1,1),{v:m.v0,j:mob?R()*5|0:R()<.7?0:1});e+=s*(w*2+rnd(.3,.9));f=0}}
   z-=(bus?rnd(18.5,23.5):rnd(14,18))-lv*1.8}
 }
 for(const t of run.tg)TG[t.k].susun?.(t,taruh,lv);return a.sort((p,q)=>q.z-p.z);
}
/* ---------------- babak ---------------- */
/* adegan kota asli: [berkas, nama tempat]. Babak lain memakai kota karangan. */
const LOK={thamrin:'Jl. M.H. Thamrin',merdeka:'Jl. Medan Merdeka Barat',rasuna:'Jl. H.R. Rasuna Said',semanggi:'Jl. Gatot Subroto, Semanggi',parman:'Jl. S. Parman, Slipi',blokm:'Jl. Sisingamangaraja',sudirman:'Rel Manggarai ke Sudirman',sudirmanb:'Rel Karet ke Sudirman',gondangdia:'Rel layang Cikini ke Gondangdia',lrtdukuh:'Jalur LRT Setiabudi ke Dukuh Atas',lrtrasuna:'Jalur LRT, Jl. H.R. Rasuna Said',lrtrasunas:'Jalur LRT, Jl. H.R. Rasuna Said',lrtkuningan:'Jalur LRT, Jl. H.R. Rasuna Said',mrtutara:'Jalur layang MRT, Jl. Sisingamangaraja',mrtselatan:'Jalur layang MRT, Jl. Sisingamangaraja',mega:'Mega Kuningan','p-dukuh':'Dukuh Atas, Jl. Jend. Sudirman','p-rasuna':'Jl. H.R. Rasuna Said','p-balaikota':'Jl. Medan Merdeka Selatan','p-lrtdukuh':'Dukuh Atas','p-blokm':'Blok M','p-kuningan':'Jl. H.R. Rasuna Said','k-scbd':'SCBD','k-kuningan':'Mega Kuningan','k-thamrin':'Thamrin, Bundaran HI'};
function adegan(r,si){const s=r.sg[si],ab=s.j==='ab',l=r.L[s.i],k=ab?'absen':l[0],ke=ab?'':l[1],dr=s.i?r.L[s.i-1][1]:'';
 if(ab)return{scbd:'k-scbd',kuningan:'k-kuningan',thamrin:'k-thamrin'}[S.d]||'';
 if(s.j==='st')return({tj:{Sudirman:'p-dukuh','Rasuna Said':'p-rasuna',Gondangdia:'p-balaikota'},lrt:{Sudirman:'p-lrtdukuh'},mrt:{'Blok M':'p-blokm'},jak:{Kuningan:'p-kuningan','Rasuna Said':'p-rasuna'}}[k]||{})[dr]||'';
 return({krl:{Sudirman:S.o==='tangerang'?'sudirmanb':'sudirman',Gondangdia:'gondangdia'},lrt:{'Dukuh Atas':'lrtdukuh','Rasuna Said':dr==='Sudirman'?'lrtrasunas':'lrtrasuna',Kuningan:'lrtkuningan'},mrt:{Istora:dr==='Blok M'?'mrtutara':'',Fatmawati:'mrtselatan'},tj:{'M.H. Thamrin':'thamrin',PIK:'merdeka','Patra Kuningan':'rasuna',Pluit:dr==='Grogol'?'parman':'semanggi','Blok M':'blokm'},jak:{'Mega Kuningan':'mega'}}[k]||{})[ke]||''}
function siapin(r){const a=[...new Set(r.sg.map((_,i)=>adegan(r,i)).filter(Boolean))];a.reduce((p,k)=>p.then(()=>ambilKota(k)),Promise.resolve())}
const HALTE={'tj|Sudirman':'Dukuh Atas','mrt|Sudirman':'Dukuh Atas','lrt|Sudirman':'Dukuh Atas','tj|Gondangdia':'Balai Kota'};
function bikinRun(rumah){const L=legs(),sg=[];L.forEach((l,i)=>sg.push({j:'st',i},{j:'nk',i}));sg.push({j:'ab',i:L.length});const rs=resep(rumah?0:S.ronde|0,S.d,sg,L);return{L,sg,rs,lvl:rs.lvl,lo:rs.lo,tg:[],pn:[],lolos:0,rint:0,deras:-1,si:0,skor:0,kombo:0,kt:0,maks:0,nyelip:0,nabrak:0,tinggal:0,salah:[],telat:0,dur:0,par:0,lgs:null,tms:{k:[...rs.tm.k],v:[...rs.tm.v]}}}
/* satu urutan langit per perjalanan, berganti cuma waktu masuk kereta */
function langitRun(r){let g=0;const G=r.sg.map(q=>{if(q.j==='nk'&&['krl','mrt','lrt'].includes(r.L[q.i][0]))g++;return g}),A=r.rs.lg,d=r.deras>=0?G[r.deras]:-1;return r.sg.map((q,i)=>{const a=adegan(r,i);return G[i]===d?'mendung':!(r.lvl>=8)&&G.some((x,j)=>x===G[i]&&['thamrin','k-thamrin'].includes(adegan(r,j)))?'biru':A[Math.min(2,G[i])]})}
let rumahK=0;
/* rakit satu babak di grupnya sendiri, belum ditampilkan */
function rakit(si,hi){
 const lama=AKT;if(lama)simpanC(lama);const c={G:new THREE.Group,r:{},E:[]};for(const f of BDG)run[f]=undefined;AKT=c;E=[];dn=mb=null;JL=null;
 const s=run.sg[si],ab=s.j==='ab',l=run.L[s.i],k=ab?'absen':l[0],tuju=ab?OFFICE[S.d]:l[1],dr=s.i?run.L[s.i-1][1]:HOME[S.o],dari=HALTE[k+'|'+dr]||dr,wr=k==='akt'?AKTC[S.o]:null,ad=hi?'thamrin':adegan(run,si),d=ad?KT[ad]?.d:null;
 run.si=si;run.s=s;run.k=k;run.tuju=tuju;run.c=s.j==='nk'?caraNaik(k):'kaki';run.M=MD[run.c];run.lv=kesulitan(si);run.tt=0;run.bip=9;run.umum=0;run.desak=0;run.jual=0;run.tap=0;run.lalu=0;run.rit=0;run.sisa0=ab?0:l[2];run.pr=0;
 /* langit, latar dan tingkat macet babak ini */
 if(!run.lg)run.lg=langitRun(run);run.lgt=hi?'biru':run.lgs?run.lgs[s.i%5]:run.lg[si];{const v=run.c==='van',q=v?'v':'k';if(!d&&['jak','akt'].includes(k)){if(!run.tms[q]?.length)run.tms[q]=(v?['kampung','macet','kali']:['gang','kali','pasar']).sort(()=>R()-.5);run.tema=run.tms[q].shift()}else run.tema=''}
 MCT.m=hi?.55:ad==='thamrin'?.6:.92;MCT.truk=d?.03:.08;
 const plh=!hi&&s.j==='st'&&run.rs.pil.has(si),jl=!plh;/* bagian kereta pendek, jalan rayanya panjang; peron yang ada pilihan jalur dibiarkan panjang */run.Lz=run.c==='kaki'?(ab?98:['krl','mrt','lrt','tj'].includes(k)?jl?74:101:jl?78:92):run.c==='kabin'?jl?58.4:94.4:run.c==='bus'?(d?.L||(jl?520:400)):(d?.L||(jl?430:270));run.V=run.M.V*(1+run.lv*.13);if(!hi&&!run.tas)run.tas={};run.pil=plh?bikinPilihan(k,tuju,dr,l,run.Lz):null;run.hujan=!hi&&run.deras===si;run.tny=run.airY=0;aturHujan(s,k,d);run.tg=hi?[]:rencana();run.lb=run.tg.filter(t=>t.lb).map(t=>t.lb);run.jbl=run.gtg=null;run.ol=run.bf=0;run.pn=[];run.ev=null;run.rem=0;run.gl=run.glt=0;run.basah=0;
 DNL=new Lar;KNL=[];LPJ=HDL[run.lgt]?.ml>.2?[]:null;dn=hi?latarHI(d):s.j==='nk'?(run.c==='kabin'?kabin(k,tuju,run.Lz,d,dr):jalanRaya(k,tuju,run.Lz,d,dr)):bangun(k,tuju,dari,run.Lz,d,wr,run.pil);{const q=DNL.p.length?DNL.mesh(MDAUN(),{cs:1}):null;DNL=null;if(q)dn.g.add(q);if(KNL.length)dn.g.add(kainM(KNL));KNL=null}pasangLampu(dn.g);dn.led=dn.u?.led;for(const t of run.tg)TG[t.k].bangun?.(t);berwarna(dn.g);c.G.add(dn.g);if(dn.J&&(hi||run.M.kend))JL=dn.J;
 run.lok=d?LOK[ad]:'';run.lok_=!!d;c.sk=suasana(k==='akt'?'jak':k==='mrt'&&d?'lrt':k,s.j==='nk'&&k==='mrt'&&!d,run.c==='kabin'||(k==='mrt'&&!d));
 if(run.M.kend){mb=kendaraan(k,tuju,wr,siapa());c.G.add(mb.g)}
 if(run.c==='kabin')c.G.traverse(m=>{m.castShadow=m.receiveShadow=false});
 c.kend=run.M.kend?run.c:'';c.kel=dn.kel||dn.u?.rata||null;const zi=c.kend==='bus'?16:c.kend?13:run.c==='kabin'?8.85:ab?8:['jak','akt'].includes(k)?6:9;c.msk={z:zi,y:c.kend==='bus'?dn.dmg||0:0};
 c.par=run.Lz/run.V+(si?c.kend?16/9+.7+18/9:zi/run.V:0)+.4;run.tm=99;run.ant=susun();run.pr=0;
 simpanC(c);scn.add(c.G);c.G.visible=false;if(lama)pakaiC(lama);return c}
/* satu babak saja: beranda dan tes */
function pasang(si,hi){for(const c of CT)buangC(c);CT=[];if(AKT)buangC(AKT);AKT=null;const c=rakit(si,hi);pakaiC(c);ikut();sisihkan();mulaiTampil()}
function mulaiTampil(){KO=null;$('#hud').classList.remove('usai');Object.assign(P,{x:0,tx:0,z:0,v:run.V*(run.s.j==='nk'?.75:.35),stun:0,kebal:0,kdp:0,ngebut:0,lean:0,y:0,vy:0,rot:0,jungkir:0});cs.h=0;cs.k=0;run.par=AKT.par;jamA=0;
 $('#lok').textContent=run.lok;$('#osm').style.display=run.lok_?'block':'none';kartu(0);$('#gwt').style.opacity=0;gwT=0;
 me.g.visible=!run.M.kend;me.o.kl=null;me.o.main('lari',1);for(let i=0;i<5;i++)me.o.gerak(.1);mSong=laguKini();mCepat=0}
let dome=null,bay2=1;
/* suasana dihitung waktu merakit, dipasang tiap kali babaknya digambar */
function suasana(k,gelap,dalam){const s=gelap?SUASANA.mrt:SUASANA[k],K=LGN[run.lgt]||LGN.cerah,o={gelap,dlm:dalam,j:run.lgt||'cerah',f:col(gelap?s.f:K.f).clone(),n:s.a,u:s.b,ms:col(K.s),mh:col(gelap?s.h[0]:K.h).clone(),mg:col(dalam?'#c9cac6':gelap?s.h[1]:K.g),ar:K.ar,hi:dalam&&!gelap?.98:gelap?s.hi:K.hi,si:dalam?.32:gelap?s.si:K.si,q:run.M.kend?52:19,h:0};if(!gelap&&!run.lok_){o.n*=.4;o.u*=.74}
 o.dm=K.dm;o.ml=gelap?0:HDL[o.j]?.ml||0;if(diSubuh()&&!gelap){o.bs=o.j==='pagi'?0:.3;o.n*=.55;o.u*=.9}if(musimHujan()&&!gelap){o.h=run.hujan?1:0;o.bs=run.hujan?.5+.42*run.drs:0;o.n*=.3;o.u*=.6-.14*run.drs}else if(run.hujan){o.h=1;o.f.set('#a9b1b4').convertSRGBToLinear();o.n*=.25;o.u*=.42;o.si*=.38;o.hi*=1.02;o.mh.set('#cfd9de').convertSRGBToLinear()}if(diSubuh()&&!gelap&&o.j==='subuh'){const l=run.lgt;run.lgt='fajar';o.fj=suasana(k,gelap,dalam);run.lgt=l}run.ar=o.ar;run.hi0=o.hi;run.si0=o.si;return o}
let bsh=0;
function pakaiSk(o,c,gl=0){o=nyingsing(o);const y=YAW(c),n=Math.sin(y),k=Math.cos(y);dome.visible=!o.gelap;dome.material.map=tLangit(o.mx?'subuh':o.j);domeFajar(o);dome.material.color.set(o.dm||(o.h?'#8f989d':'#ffffff'));dome.rotation.y=Math.atan2(o.ar[0],o.ar[2])+y;scn.environment=pantulan(o.j);ren.setClearColor(o.f,1);scn.fog.color.copy(o.f);scn.fog.near=o.n;scn.fog.far=o.u;sun.color.copy(o.ms);hemi.color.copy(o.mh);hemi.groundColor.copy(o.mg);hemi.intensity=o.hi*(1-.84*gl);sun.intensity=o.si*(1-.9*gl);GLOW.color.setScalar(1-.9*gl);uPn.value=o.j==='terik'&&!o.gelap?1:0;uLg.value.copy(o.f).lerp(_k.set('#ffffff'),.35);uBs.value=o.bs||0;uRk.value=musimHujan()?1:0;uLr.value=o.gelap||o.dlm?0:st==='selesai'||st==='hasil'?1-cl(cs.h*3,0,1):1;uFg.value.copy(o.f);uGd.value.copy(o.f).multiplyScalar(.3);terangKilat();pasangHD(o,c);
 sun.position.set(sun.target.position.x+o.ar[0]*k+o.ar[2]*n,o.ar[1],sun.target.position.z-o.ar[0]*n+o.ar[2]*k);const q=sun.shadow.camera;if(q.right!==o.q){q.left=-o.q;q.right=o.q;q.top=o.q*1.15;q.bottom=-o.q;q.updateProjectionMatrix()}
 const bq=o.h?o.bs?.76:.62:0;if(bsh!==bq){bsh=bq;for(const i of BSH){const m=KM[i];if(!m)continue;m.dsr=m.dsr||m.color.clone();m.color.copy(m.dsr).multiplyScalar(bq||1)}}}
/* tekstur yang tidak dipakai babak ini dilepas dari memori gambar, dimuat lagi kalau perlu */
function sisihkan(){const P_=new Set;const lihat=m=>{const t=m.material;if(t)for(const q of Array.isArray(t)?t:[t])for(const k of['map','roughnessMap','normalMap'])if(q[k])P_.add(q[k])};scn.traverse(lihat);run.ant?.forEach?.(a=>{});for(const k in TK)if(k[0]==='g'&&k[1]!=='l'&&!P_.has(TK[k])&&!/^gm-|beton|daun|kulit|n-kain|jemur/.test(k))TK[k].dispose()}
/* ---------------- beranda ---------------- */
function beranda(){
 st='home';jedaOn=false;late=0;tampil('home');$('#wipe').style.display='none';$('#lok').textContent='';toast('');wp=null;hint(0);pops.forEach(p=>p.e.remove());pops=[];
 if(me&&me.o.k!==siapa())bikinMe();run=bikinRun(1);rumahK=KT.thamrin?.d?1:0;pasang(rumahK?run.sg.length-1:0,rumahK);mSong='home';run.ant=[];P.v=0;P.rot=Math.PI;cs.h=1;dn.g.traverse(o=>{if(o.userData.papan)o.visible=false});P.z=rumahK?0:-run.Lz+10.5;$('#lok').textContent='';$('#osm').style.display='none';
 for(const [x,z] of [[-1.75,-1.7],[-2.5,-3.4],[1.75,-2.2],[2.5,-1.2],[2.6,-4],[-1.5,-5],[1.4,-5.4],[.2,-6.4]])orang(x+rnd(-.1,.1),P.z+z,0,{diam:1,rot:pick([0,Math.PI,2.4,.8,-.8,-2.4])});me.o.kl=null;me.o.main('dadah',1);siapin(run);
 lukisHome();
}
function lukisHome(){
 const w=WHO[S.who]||WHO[0];$('#wn').textContent=w.n;$('#wt').textContent=w.t;
 const f=(id,o,c)=>{const q=$(id),l=q.scrollLeft;q.innerHTML=Object.keys(o).map(k=>`<button data-v="${k}" aria-pressed="${k===c}">${o[k]}</button>`).join('');q.scrollLeft=l;const z=q.querySelector('[aria-pressed=true]');if(z&&(z.offsetLeft<q.scrollLeft||z.offsetLeft+z.offsetWidth>q.scrollLeft+q.clientWidth-20))q.scrollLeft=z.offsetLeft-(q.clientWidth-z.offsetWidth)/2};f('#po',HOME,S.o);f('#pd',OFFICE,S.d);
 const L=legs(),r=S.rek[rid()];$('#jl').innerHTML=L.map((l,i)=>(i?'<i></i>':'')+`<b style="background:${MODE[l[0]].c}">${MODE[l[0]].n}</b>`).join('')+'<em></em>';{const t=tntIni();$('#jl em').textContent=t?'Lawan '+t.n+': '+angka(t.s):r?'Rekor '+angka(r):'Belum ada rekor'}chipPemain();
 $('#bsnd').innerHTML=S.snd?'<svg viewBox="0 0 24 24"><path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="M17 9a4.500 4.500 0 010 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="M17 9.500l4 5M21 9.500l-4 5"/></svg>';$('#bsnd').setAttribute('aria-label',S.snd?'Matikan suara':'Nyalakan suara');$('#jl2').textContent=S.snd?'Matikan suara':'Nyalakan suara';
 const b=$('#lari');b.disabled=false;b.textContent='Kejar '+namaM(L[0][0])+'!';
}
const namaM=k=>({krl:'KRL',mrt:'MRT',lrt:'LRT',tj:'TransJakarta',jak:'JakLingko',akt:'angkot'})[k];
function pilihan(id,f){$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;au();fx.tap();S[f]=b.dataset.v;save();beranda()})}
function ganti(s){au();fx.whoosh();S.who=((S.who+s)%WHO.length+WHO.length)%WHO.length;save();bikinMe();me.hop=1;lukisHome();setTimeout(()=>{if(ngomong(siapaO().ms))me.o.bicara(1.6)},260)}
function suara(){S.snd=S.snd?0:1;save();if(S.snd){au();setTimeout(fx.good,60)}else diam();lukisHome()}
/* ---------------- mulai ---------------- */
function mulai(){
 if((st!=='home'&&st!=='hasil')||wp)return;au();fx.good();const r=bikinRun();S.tma=r.rs.k;r.o0=S.o;r.d0=S.d;karcis(r);
 sapu(r.L[0][0],'Kejar '+namaM(r.L[0][0])+'!',petaKm(rid())+' km ke '+OFFICE[S.d]+'. '+r.rs.nm,p=>siapkanSemua(r,p),()=>{$('#sr').innerHTML=r.L.map(l=>`<i style="background:${MODE[l[0]].c}">${MODE[l[0]].n}</i>`).join('')+`<i style="background:${INK}">Kantor</i><s></s>`;tampil('hud');pakaiC(CT[0]);ikut();mulaiTampil();hudUp(1);orb=RM?0:1});
}
function hint(v){hintOn=!!v;$('#hint').style.display=v?'block':'none'}
function toast(s,t=2.4){const e=$('#toast');if(s)e.textContent=s;e.classList.toggle('on',!!s);tst=t}
/* ---------------- poin ---------------- */
function pop(s,c='#fff',y=1.9,z=24,kb=0){if(kb){const i=pops.findIndex(p=>p.kb);if(i>=0)pops.splice(i,1)[0].e.remove()}if(pops.length>6)pops.shift().e.remove();const e=document.createElement('span');e.className='pop big';e.textContent=s;e.style.color=c;e.style.fontSize=z+'px';$('#pops').appendChild(e);W(P.x,P.z-.4);_v.set(WX,run.M.kend?(run.c==='bus'?4:2.9):run.c==='kabin'?1.55:y,WZ).applyMatrix4(AKT.G.matrix).project(cam);const w=stage.clientWidth,h=stage.clientHeight;const tumpuk=pops.filter(p=>p.t<.5).length;let lb=e.offsetWidth;if(lb*1.02>w-16){e.style.fontSize=z*(w-16)/lb/1.02+'px';lb=(w-16)/1.02}const pg=Math.min(w/2,lb*.51+8);pops.push({e,x:cl((_v.x*.5+.5)*w,Math.max(w*.3,pg),Math.min(w*.7,w-pg)),y:cl((-_v.y*.5+.5)*h-tumpuk*34,Math.max(130,krtB),h-60),t:0,kb})}
const KATA={kaki:['Nyelip!','Misi, Kak!','Tipis!','Permisi!','Licin!'],kabin:['Permisi, turun!','Misi, Kak!','Nyelip!','Numpang lewat!','Maaf ya!'],bus:['Tipis!','Nyaris!','Mulus, Pak!','Gas terus!'],van:['Tipis!','Masuk, Bang!','Lincah!','Nyaris!']};
const ADUH={kaki:['Aduh!','Eh, hati-hati!','Woi!','Maaf, Pak!','Maaf, Bu!'],kabin:['Aduh, kaki saya!','Jangan dorong!','Maaf, Mas!','Sabar dong!'],bus:['Spion kena!','Penyok dikit!'],van:['Woi, Bang!','Penyok dikit!']};
function nyelip(e){const sb=e?(e.x>P.x?1:-1):0;if(sb&&!run.M.kend){mirA=sb;main_(IN.kain,AC?.currentTime,.2,1.5,sisiB(sb*.7),.3)}run.kombo++;run.kt=3.6;run.maks=Math.max(run.maks,run.kombo);run.nyelip++;run.skor+=50*Math.min(10,run.kombo);if(run.c!=='bus'&&run.c!=='van'&&R()<.16){omX=sb*.7;const id=omong('nyelip',null,4);omX=0;if(id){pop(UC[id][2]+' x'+run.kombo,'#ffc526',1.95,22,1);return}}const f=Math.pow(2,Math.min(12,run.kombo)/12);tone(520*f,.1,'triangle',.2);tone(780*f,.1,'triangle',.1);pop(pick(KATA[run.c])+(run.kombo>1?' x'+run.kombo:''),run.kombo>4?'#ffc526':'#fff',1.95,Math.min(32,21+run.kombo*1.4),1)}
function nabrak(e){
 const m=run.M,s=e.x>=P.x?1:-1;run.nabrak++;run.kombo=0;P.stun=m.kend?.4:.55;P.kebal=P.kdp=1.2;P.v*=m.kend?.42:.18;if(!m.kend)me.o.kaget(1);if(e.t==='orang')e.o.o.kaget(1.6);fx.hit();goyang=RM?0:m.kend?.3:.22;try{navigator.vibrate?.(55)}catch{}
 e.done=1;e.hit=1;e.vx=s*(m.kend?5.5:2.6);e.vy=e.t==='mobil'?1.6:2.6;P.tx=cl(P.tx-s*(m.kend?.9:run.c==='kabin'?.3:.55),-m.b,m.b);
 if(e.t==='orang'&&!m.kend){omX=cl((e.x-P.x)*1.6,-1,1);const id=omong('tabrak',e.o.o.s);omX=0;if(id){pop(UC[id][2],'#ff8a7d',2.1,20);return}}if(m.kend&&R()<.6){const id=omong('sopir');if(id){pop(UC[id][2],'#ff8a7d',2.1,20);return}}
 pop(e.t==='orang'?pick(ADUH[run.c]):m.kend?(e.t==='ojol'?'Woi, Bang!':e.t==='blok'||e.t==='cone'?'Pembatas kena!':pick(ADUH[run.c])):{gerobak:'Kesenggol gerobak!',motor:'Motor di trotoar!',ojol:'Kesenggol motor!',basah:'Kepleset!',koper:'Kesandung koper!',cone:'Cone mental!',pot:'Pot bunga!'}[e.t]||'Aduh!','#ff8a7d',2.1,24);
}
/* ---------------- satu langkah ---------------- */
function langkah(dt){
 if(jedaOn)return;dt*=waktuKini();T+=dt;gerakTambahan(dt);kainUp(dt);jalanUp(dt);garisCepat(dt);hujanUp(dt);gosongUp(dt);akhirUp(dt);suasanaBunyi(dt);hujanBunyi();if(KO&&!KO.b)KO.t+=dt;for(const p of pops)p.t+=dt;while(pops.length&&pops[0].t>.85)pops.shift().e.remove();if(tst>0&&(tst-=dt)<=0)toast('');
 if(wp){sapuUp(dt);if(wp&&!wp.keluar)return}
 tantang(dt);kartuTik(dt);
 if(dn){dn.mob.forEach(m=>{m.position.z+=m.userData.v*dt;const a=P.z-run.Lz-90,b=P.z+60;if(m.position.z<a)m.position.z=b;if(m.position.z>b)m.position.z=a});
  if(dn.tik){kamL(AKT);LMPU.length=KLG.length=0;dn.tik(dt,cl((run.pr||0)/(AKT.next&&run.c==='kabin'?.86:1),0,1),false)}if(dn.peron)dn.peron.visible=dn.laju<.3}
 if(AKT?.next||AKT?.prev)depanUp(dt);
 bunyi();
 if(st==='home'){run.tt+=dt;gerakE(dt);hidupMe(dt);return}
 if(st==='lari')lari(dt);else if(st==='kejar')kejarUp(dt);else if(st==='turun')turunUp(dt);else gerakE(dt);
 if(me&&!run.M.kend)hidupMe(dt);if(mb?.org)mb.org.gerak(dt);
 if(st==='selesai'){cs.t+=dt;P.v=lerp(P.v,0,dt*4);P.z-=P.v*dt;P.ph+=P.v*dt*1.42;if(cs.t>.35){cs.h=Math.min(1,cs.h+dt*2);P.rot=Math.PI*cs.h}akhirCerita();if(run.lvl===19&&run.ok)P.x=P.tx=lerp(P.x,cl(P.x,-.7,.7),1-Math.exp(-dt*4));if(cs.t>(run.lvl===19&&run.ok?5.2:1)&&!run.tutupi){run.tutupi=1;hasil()}}
}
/* suara latar ikut kecepatan */
function bunyi(){
 rintik(run.hujan&&!diHujan()&&st!=='home'&&st!=='hasil'?1:0);if(st==='lari'&&run.s.j==='nk'&&!run.turun){if(run.c==='kabin'){const q=dn.laju??1;laju(.05+.2*q,{krl:430,mrt:760,lrt:600}[run.k]*(.6+.4*q))}else laju(diHujan()&&run.hujan?.07+.03*run.drs:.05,diHujan()&&run.hujan?2300:500,(run.c==='bus'?46:62)+P.v*(run.c==='bus'?3.4:4.4),.045)}
 else if(st==='lari'||st==='kejar'||st==='turun')laju(.035,780);else laju(st==='home'?.02:0,780)}
/* gerak badan pemain mengikuti lajunya */
function hidupMe(dt){const o=me.o,v=P.v;if(st==='home'){run.dd=(run.dd||0)+dt;o.main(run.dd%9<4.2?'dadah':'diam');o.gerak(dt);return}if(st==='selesai'&&cs.t>.9||st==='hasil'){{const mn=(run.absen??run.ok)&&!run.lbr;o.main(mn?'sorak':'diam');if(!mn&&!(o.mk>0)&&!run.lbr)o.kaget(3)}o.gerak(dt);return}if(st==='lari'&&!run.M.kend){if(run.gtg){o.main('pegang');o.gerak(dt);tekuk(o,11,-1.25);tekuk(o,19,-.85);tekuk(o,12,1.55);tekuk(o,20,1.2);return}if(run.plt){posePleset(o,dt);return}if(P.y>.05&&!run.jbl){o.main('lari');o.t=o.kl.d*(lmpS>0?.25:.75)-dt;o.gerak(dt);return}}const kl=v>3.6?'lari':v>1.7?'cepat':v>.4?'jalan':'diam';o.main(kl);const f0=(o.t/o.kl.d%1+1)%1;const sl=diAkhir()&&ndK>.02;o.gerak(dt*(o.kl.v?cl(v/o.kl.v,.6,2):1)*(sl?1-.95*ndK:1));if(!sl)napak(o,f0);if(ndK>.02)(sl?poseSeluncur:poseNunduk)(o,ndK)}
function lari(dt){
 const m=run.M,V0=AKT.kend&&!m.kend?m.V*(1+run.lv*.13):run.V,V=(P.ngebut>0?V0*1.65:V0+(m.kend?.3:.15)*Math.min(10,run.kombo))*(run.drn?.84:1)*(run.nd>0&&diAkhir()&&!m.kend?1.1:1)*(run.plt?run.plt.t<.5?1.02:.42:1)*(run.aq>0?.86:run.tny?.82:1)*(run.basah?.55:run.spt?.44:run.gtg?.94:run.gas>0&&m.kend?1.3:1);run.tt+=dt;run.dur+=dt;run.pr=cl(-P.z/run.Lz,0,1);nbUp(dt);P.stun-=dt;P.kebal-=dt;P.kdp-=dt;P.ngebut-=dt;if(run.jbl){jeblosUp(dt);munculin(m.jd);gerakE(dt);hudUp();return}
 P.v=lerp(P.v,P.stun>0?(m.kend?V*.35:1.6):V,1-Math.exp(-dt*(P.stun>0?14:m.kend?2.6:4.5)));
 P.tx+=((kd.ArrowRight?1:0)-(kd.ArrowLeft?1:0))*dt*m.g*.85;
 if(run.c==='kabin')P.tx+=Math.sin(T*1.1+run.si)*({krl:.42,mrt:.2,lrt:.7}[run.k])*dt; /* gerbong goyang */
 let u=run.c==='kaki'&&(run.tema==='gang'||run.tema==='kali')?2.3:m.b;const sisa=AKT.kel?P.z-AKT.kel.z:run.Lz+P.z;if(!m.kend&&AKT.kel)u=lerp(u,Math.max(.35,AKT.kel.dw/2-.35),cl((9-sisa)/6,0,1));else if(run.s.j!=='nk')u=lerp(m.b,Math.max(.35,dn.u.dw/2-.45),cl((8-sisa)/6,0,1));if(run.c==='kabin'){const q=Math.abs(((P.z-9)%18+18)%18);if(Math.min(q,18-q)<1.4)u=1.1}
 P.tx=cl(P.tx,-u,u);if(m.kend&&AKT.next){const k=cl((52-run.Lz-P.z)/40,0,1),t=run.c==='bus'?1.1:.8;if(k)P.tx=cl(P.tx,lerp(-m.b,t-.25,k),lerp(m.b,t+.25,k))}
 if(run.s.j==='st'&&MODE[run.k]&&!['jak','akt'].includes(run.k)&&P.z<-3.9&&P.z>-6.5){const j=[-2.5,-1.33,0,1.33,2.5].reduce((a,b)=>Math.abs(b-P.tx)<Math.abs(a-P.tx)?b:a);P.tx=cl(P.tx,j-.24,j+.24)}
 if(run.s.j==='st'&&!run.tap&&P.z<-5.4){run.tap=1;const l=run.L[run.s.i];if(l[0]!=='jak'&&l[0]!=='akt'){tone(1760,.09,'square',.07);tone(2217,.12,'square',.05)}pop(l[3]?(l[0]==='akt'?'Ongkos ':'Tap! ')+rp(l[3]):'Tap! Gratis','#8ff0b4',2.1,24)}
 if(run.aq>0)P.tx=cl(P.tx+run.aqs*Math.sin(run.aq*5.2)*dt*6.5,-m.b,m.b);jagaSekat();if(run.gtg)P.tx=run.gtg.s*.93;const ox=P.x;{const bt=run.bt?.t>0&&m.kend;P.x+=(P.tx-P.x)*(1-Math.exp(-dt*m.s*(run.hujan?diHujan()?.72:.42:1)*(run.aq>0?.22:1)*(run.plt?.08:1)*(bt?1.5:1)));const lt=m.lat*(bt?1.95:1);P.x=cl(P.x,ox-lt*dt,ox+lt*dt)}P.lean=lerp(P.lean,cl((P.x-ox)/dt*-.045,-.36,.36),1-Math.exp(-dt*(m.kend?8:12)));
 P.z-=P.v*dt;P.ph+=P.v*dt*1.42;run.kt-=dt;if(run.kt<=0)run.kombo=0;
 if(run.c==='van'){const q=((-P.z-18)%44+44)%44;if(P.z<-17&&q<1&&P.y<=0&&run.bum!==((-P.z-18)/44|0)){run.bum=(-P.z-18)/44|0;P.vy=3.4;fx.land()}}const y0=P.y;if(run.gtg){P.vy=0;P.y+=(.34-P.y)*(1-Math.exp(-dt*13))}else{P.vy-=17*dt;P.y=Math.max(0,P.y+P.vy*dt);if(P.y===0)P.vy=Math.max(0,P.vy)}gerakLompat(dt,y0);
 munculin(m.jd);
 gerakE(dt);
 /* suara dan pengumuman */
 if(run.turun){}else if(run.s.j==='nk'){run.rit-=dt;if(run.rit<=0){if(run.c==='kabin'){run.rit=run.k==='mrt'?1:.68;if(!IN.siap)jegleg(run.k==='krl'?1:.55)}else run.rit=9}
  if(run.pr>.6&&!run.umum){run.umum=1;toast(run.c==='van'?'"Kiri, Bang! '+run.tuju+'!"':(run.c==='bus'?'Halte berikutnya ':'Sesaat lagi tiba di ')+run.tuju);[784,988,1175].forEach((f,i)=>{tone(f,.34,'sine',.24,0,AC?AC.currentTime+i*.19:0);tone(f*2,.2,'sine',.06,0,AC?AC.currentTime+i*.19:0)})}}
 else if(!run.jual&&run.tt>1.1){run.jual=1;panggil()}
 if(run.s.j==='ab'){if(P.z<=-run.Lz+.35)ujungLintasan()}else if(m.kend){if(P.z<=-run.Lz)AKT.next?mulaiTurun():st='henti'}else if(AKT.next){if(P.z<=AKT.kel.z)sambung()}else if(P.z<=-run.Lz)st='henti';
 hudUp();
}
/* orang dan kendaraan di depan muncul satu per satu */
function munculin(jd){while(run.ant.length&&run.ant[0].z>P.z-jd){const q=run.ant.shift(),t=Math.max(0,(P.z-q.z)/run.V),z=q.z+(q.v||0)*t;const en=q.k==='orang'?orang(q.x,z,q.v,q):barang(q.k,q.x,z,q.v||0,q.j);if(q.x2)Object.assign(en,q.x2)}}
function gerakE(dt){
 const m=run.M,main=st==='lari';
 for(let i=E.length-1;i>=0;i--){const e=E[i];
  if(!e.diam){
   if(!e.hit&&!e.minggir)e.z-=e.v*dt;e.ph+=dt*2;if(e.hit||e.minggir){e.x+=e.vx*dt;if(run.c==='kabin')e.x=cl(e.x,-1.55,1.55);e.vx*=Math.exp(-dt*3);e.y=Math.max(0,e.y+e.vy*dt);e.vy-=13*dt}else{if(e.lat)e.x0+=e.lat*dt;if(e.om)e.ph+=dt*(e.om-2);e.x=e.x0+Math.sin(e.ph)*e.gy;if(e.galak)for(const q of E)if(q.t==='orang'&&!q.minggir&&!q.hit&&Math.abs(q.z-e.z-1.6)<2.2&&Math.abs(q.x-e.x)<.8){q.minggir=1;q.done=1;q.vx=(q.x>=e.x?1:-1)*rnd(2.4,3.4);q.vy=0}}
   const dz=e.z-P.z,dx=e.x-P.x,ad=Math.abs(dx);
   if(main){
    const jx=m.kend?m.hw+.25:.7,jz=m.kend?m.hl+.5:.7;
    if(e.atas){if(!e.done&&!e.minggir&&Math.abs(dz)<(m.kend?m.hl+.35:.42)&&ad<(m.kend?m.hw+.5:e.r+.2))kenaAtas(e,m,dx)}
    else if(e.t==='kopi'){if(!e.done&&Math.abs(dz)<jz&&ad<jx+.02){e.done=1;P.ngebut=m.kend?2.1:2.3;run.skor+=100;fx.good();pop(m.kend?'Sopirnya ngopi!':'Kopi! Ngebut!','#ffc526',2.1,28);lepasin(e);E.splice(i,1);continue}}
    else if(HWN[e.t]&&diJalan()){if(!e.done&&Math.abs(dz)<jz&&ad<jx-(e.t==='kambing'?0:.1)&&P.y<.3&&P.kebal<=.3)senggolHewan(e,m,dx)}
    else if(e.t==='ayam'){if(!e.done&&Math.abs(dz)<jz&&ad<jx-.1){e.done=1;run.gagal=1;run.kombo=0;P.v*=.72;tone(1250,.09,'square',.12,900);tone(1450,.14,'square',.1,820,AC?AC.currentTime+.1:0);pop('Petok petok!','#ff8a7d',1.9,26);e.minggir=1;e.vx=(dx>=0?1:-1)*rnd(6,9);e.vy=rnd(4,6)}}
    else if(e.t==='kucing'){if(!e.done&&Math.abs(dz)<jz&&ad<jx-.08){e.done=1;run.skor+=300;fx.ok();tone(900,.22,'sawtooth',.05,560);pop('Meong! +300','#ffc526',1.9,28);e.minggir=1;e.vx=(dx>=0?1:-1)*(m.kend?7:4);e.vy=4.4}}
    else if(!e.done){
     if(P.ngebut>0&&dz<0&&dz>-(m.kend?m.hl+9:4.4)&&ad<(m.kend?m.hw+e.hw+.3:1.35)){e.done=1;e.minggir=1;e.vx=(dx>=0?1:-1)*(m.kend?rnd(8,11):run.c==='kabin'?rnd(2.6,3.6):rnd(4,6.5));e.vy=e.t==='mobil'?1.5:2.6;run.skor+=20}
     else if(m.kend){const c=ad-e.hw-m.hw;if(P.kebal<=0&&P.ngebut<=0&&c<-.08&&Math.abs(dz)<e.hl+m.hl-.3)nabrak(e);else if(dz>e.hl+m.hl-.2){e.done=1;if(c<m.nm&&!e.tembok&&P.kebal<=.2&&P.ngebut<=0){nyelip(e);mepet(c)}}}
     else if(P.y>.3&&RENDAH.has(e.t)){if(dz>.1){e.done=1;if(ad<e.r+.4&&T-(run.hup||-9)>.7){run.hup=T;run.skor+=80;run.kombo++;run.kt=3.6;run.maks=Math.max(run.maks,run.kombo);pop('Hup!'+(run.kombo>1?' x'+run.kombo:''),'#fff',2,26,1)}}}
     else if(P.kebal<=0&&P.ngebut<=0&&ad<e.r+.23&&Math.hypot(dx,dz*.9)<e.r+.235)nabrak(e);
     else if(dz>.12){e.done=1;if(!e.galak&&ad<e.r+.235+m.nm&&P.kebal<=.2&&P.ngebut<=0)nyelip(e)}
    }
   }
   if(e.drt?dz<-170:dz>m.hp+(m.kend?e.hl:0)){lepasin(e);E.splice(i,1);continue}
  }
  const g=e.o.g,dz=e.z-P.z;W(e.x,e.z);g.position.set(WX,e.y+(e.t==='kopi'?(m.kend?.7:.55)+Math.sin(T*4)*.12:0),WZ);
  if(e.t==='orang'){if(e.lh==null)e.lh=e.rot;const w=e.rot+(e.hit||e.minggir?(e.vx>0?-1:1)*1.1:0);e.lh+=(w-e.lh)*(1-Math.exp(-dt*12));g.rotation.set(-.3*(run.rem||0),e.lh+WR,e.hit?-e.vx*.1:run.c==='kabin'?Math.sin(T*1.1+run.si)*.045:0);if(dz>-46)e.o.o.gerak(dt*(e.hit||e.minggir?1.6:e.laju));g.visible=m.kend||e.diam||dz<m.hp-.2}
  else{const y=WR+(e.t==='kopi'?T*2.6:e.rot+(e.hit?(e.p=(e.p||0)+dt*(e.vx>0?-2.4:2.4)):0));e.rz=e.hit&&e.t!=='mobil'?Math.min(e.t==='ojol'?.5:1.35,(e.rz||0)+dt*7):0;g.rotation.set(0,y,e.rz);const k=e.t==='kopi'?(m.kend?2.6:1.35):e.t==='kucing'?(m.kend?1.7:1.25):e.t==='ayam'?1.75:e.t==='bebek'?(m.kend?1.7:1.3):e.t==='kambing'?(m.kend?1.45:1.15):e.bs||1;g.scale.setScalar(!m.kend&&dz>m.hp-.9?k*cl((m.hp-dz)/.9,.01,1):k)}
 }
}
/* ---------------- sampai di ujung ---------------- */
function ujungLintasan(){hint(0);P.ngebut=0;mCepat=0;tutupT();const pd=Math.max(500,Math.min(625,jamKini()[0])),ok=pd<540;run.smp=ok&&run.lvl>=18?539.97:pd;run.skor+=ok?1000+Math.round((540-pd)*60):0;run.ok=ok;dn.u.buka(1);st='selesai';orb=0;run.spt=0;$('#lok').textContent='';cs.t=0;fx.doors();if(ok){pop('Absen!','#ffc526',2,36);setTimeout(()=>{if(ngomong(siapaO().sm))me.o.bicara(1.6)},420)}if(diAkhir()){tone(1976,.2,'square',.13);tone(1976,.2,'sine',.2)}else tone(1320,.18,'sine',.2);for(let i=E.length-1;i>=0;i--)if(E[i].t==='ojol'){lepasin(E[i]);E.splice(i,1)}}
/* ---------------- layar peta di awal: sekalian merakit seluruh perjalanan ---------------- */
function sapu(k,a,b,kerja,f){const w=$('#wipe'),m=MODE[k],c=k==='akt'?AKTC[S.o]:m.c;wp={t:0,kerja,f,maju:0};w.style.background=c;$('#wk').textContent=k==='akt'?'Angkot':m.full;$('#wk').style.color=k==='akt'?INK:c;$('#wj').textContent=a;$('#ws').textContent=b;w.classList.add('pt');w.style.display='flex';w.style.transform='translateX(110%)';ukurPeta($('#wm'));gambarPeta($('#wm'),rid(),-1,0);toast('')}
function sapuUp(dt){const w=$('#wipe'),A=.2;wp.t+=dt;if(!wp.jalan){w.style.transform='translateX('+110*(1-halus(wp.t/A))+'%)';if(wp.t>=A){wp.jalan=1;wp.t=0;w.style.transform='none';st='wipe';for(const p of pops.splice(0))p.e.remove();wp.kerja(p=>wp.maju=Math.max(wp.maju,p)).then(()=>wp.siap=1,e=>{console.error(e);gagal('Perjalanannya gagal disiapkan. Muat ulang halaman, ya.')})}return}
 if(!wp.keluar){gambarPeta($('#wm'),rid(),-1,Math.min(1,wp.t/1.5));$('#wk').textContent='Siap-siap '+Math.round(Math.min(wp.maju,wp.t/1.6)*100)+'%';if(wp.siap&&wp.t>1.6){wp.f();wp.keluar=1;wp.t=0;st='lari';loncat=2;mulaiLevel();if((S.main|0)<2){hint(1);drag=0}}return}
 w.style.transform='translateX('+-110*halus(wp.t/A)+'%)';if(wp.t>=A){w.style.display='none';wp=null}}
let loncat=0;
/* ---------------- hud ---------------- */
let hk='';
function hudUp(f){const nk=run.s.j==='nk',[j,pd]=jamKini(),s=jam(j),k=[run.skor|0,run.kombo,s,(P.z*2|0),run.si].join();if(k===hk&&!f)return;hk=k;$('#sk').textContent=angka(run.skor);$('#sk').classList.toggle('pj',run.skor>=1e4);$('#km').textContent=run.kombo>1?'x'+run.kombo:'';$('#tv').textContent=pakaiDetik()?jamDetik(pd):s;$('#tl').textContent=run.s.j==='ab'?'Absen 09.00!':'Absen 09.00';$('#tm').classList.toggle('dt',pakaiDetik());$('#tm').classList.toggle('gawat',pd>=540);const n=run.L.length+1,p=run.s.j==='ab'?run.pr:nk?.35+run.pr*.65:run.pr*.35,q=$('#sr s');if(q)q.style.left=cl((run.s.i+p)/n*100,0,100)+'%'}
/* ---------------- hasil ---------------- */
function hasil(){
 const sampai=Math.floor(run.smp),ok=run.ok,id=rid(),l=S.rek[id]||0,b=Math.round(run.skor),lbr=run.lvl===19&&ok,r=b>l;if(r)S.rek[id]=b;S.main=Math.max(2,S.main|0);S.ronde=(S.ronde|0)+1;if(ok)S.tepat=(S.tepat|0)+1;save();
 run.teks='Kejar Absen: '+HOME[S.o]+' ke '+OFFICE[S.d]+', '+angka(b)+' poin, absen jam '+jam(sampai)+(ok?'.':' (telat).')+' Berani lawan?';run.absen=ok;const tn=tntIni();
 $('#hasil').innerHTML=`<div class="hsl"><p>${HOME[S.o]+' ke '+OFFICE[S.d]}. ${run.rs.nm}</p><div class="an big">${angka(b)}</div><p style="color:${r?'#b01b57':'#48646c'}">${r?(l?'Rekor baru! Sebelumnya '+angka(l):'Rekor pertama di rute ini'):b===l?'Sama persis dengan rekor':'Rekor '+angka(l)+', kurang '+angka(l-b)}</p>${lbr?'<p class="nys">Ternyata tanggal merah. Kantornya libur.</p>':''}${tn?`<p class="tnt"></p>`:''}${run.salah.length?`<p class="nys">Nyasar ke ${run.salah.join(', ')} (+${run.telat} menit)</p>`:''}<div class="cap big" style="color:${ok?'#0f6fa8':'#dc2f28'}">${lbr?'08.59.59':jam(sampai)}<br>${ok?'Tepat':'Telat'}</div><div class="jalur" style="margin:12px 0 0">${run.L.map((q,i)=>(i?'<i></i>':'')+`<b style="background:${MODE[q[0]].c}">${MODE[q[0]].n}</b>`).join('')}<em>Ongkos ${rp(run.L.reduce((a,q)=>a+q[3],0))}</em></div><div class="rin"><div>Nyelip<b>${run.nyelip}</b></div><div>Kombo<b>x${run.maks}</b></div><div>Nabrak<b>${run.nabrak}</b></div><div>Rintangan<b>${run.lolos}/${run.rint}</b></div></div><div id="pkt"></div><button class="btn" id="lagi">Berangkat lagi</button><div class="dua"><button class="btn2" id="bagi">Bagikan ke sosmedmu!</button><button class="btn2" id="grute">Ganti rute</button></div></div>`;
 {const r=run;$('#bagi').onclick=()=>bagikan(r)}if(tn)$('#hasil .tnt').textContent=b>tn.s?'Lo ngalahin '+tn.n+' ('+angka(tn.s)+')!':'Kurang '+angka(tn.s-b+1)+' lagi buat ngalahin '+tn.n;setor(run);
 st='hasil';mSong='home';mCepat=0;tampil('hasil');$('#lagi').onclick=()=>mulai();$('#grute').onclick=()=>{fx.tap();beranda()};
 setTimeout(()=>{fx.stamp();ok?fx.good():fx.bad()},380);
}
/* ---------------- gambar ---------------- */
const _c=new THREE.Vector3(),_l=new THREE.Vector3(),_d=new THREE.Vector3;
function gambar(){
 if(!ren||!me||!run?.M||!AKT||wp&&wp.jalan&&!wp.keluar)return;const m=me,M=run.M,sp=cl(P.v/9,0,1.35),nb=run.nb,y0=(st==='kejar'?AKT.msk.y:0)+tnY;
 if(mb){const g=mb.g,B=MD[AKT.kend],x=nb?nb.x:P.x,z=nb?nb.z:P.z,ln=nb?0:P.lean;W(x,z);g.position.set(WX,(nb?0:P.y)+Math.sin(T*23)*.008,WZ);g.rotation.set(!nb&&P.vy>0?.05:nb?.ph===9?-.02*Math.min(1,nb.v/8):0,WR+ln*(B===MD.bus?.36:.55)-(nb?0:btK*(B===MD.bus?.13:.2))-(nb?.ph===9?.16*Math.sin(cl(nb.t/1.1,0,1)*Math.PI):0),ln*-.1+(P.stun>0?Math.sin(P.stun*30)*.04:0),'YXZ');g.visible=nb?!(nb.ph===9&&nb.t>3.5):!(P.kdp>0&&P.stun<=0&&Math.sin(T*38)<-.35)}
 if(!M.kend){W(P.x,P.z);m.g.position.set(WX,y0+P.y,WZ);m.g.rotation.set((P.jungkir||0)-plK*.12+ndK*(diAkhir()?.34:-.22),WR+(run.plt?TAU*halus(run.plt.t/1.15):0)+P.rot-P.lean*.5+mrg*1.3+mir*.62,P.lean*.55+mir*.2+(P.stun>0?Math.sin(P.stun*24)*.16:0),'YXZ');{const q=run.gtg&&st==='lari'?run.gtg:null,p=1-.17*pijak;m.g.scale.set((q&&q.s<0?-1:1)*(1+.1*pijak),p*(1+.06*Math.max(0,lmpK)),1+.1*pijak);if(q){const a=Math.asin(cl((ringK-P.z)/1.12,-.6,.6))*gtK,y=lerp(P.y,1.46-1.12*Math.cos(a),gtK);W(P.x,P.z);m.g.position.set(WX,y,WZ);m.g.rotation.set(a,WR,0,'YXZ')}}if(P.jungkir&&st==='kejar')m.g.position.y+=.55*Math.sin(-P.jungkir)*.5;if(st==='lari')m.g.visible=!(P.kdp>0&&P.stun<=0&&Math.sin(T*38)<-.35);if(m.hop){m.hop=Math.max(0,m.hop-.05);m.g.rotation.y+=m.hop*m.hop*3}}
 /* bayangan kontak di kaki dan di bawah mobil */
 let n=0;const pt=(x,z,s,t=s,y=0)=>{if(n<90){W(x,z);_m.compose(_p.set(WX,y+.022+n*.0002,WZ),_q.setFromEuler(_e.set(0,WR,0)),_s.set(s,1,t));bay.setMatrixAt(n++,_m)}};if(M.kend)pt(P.x,P.z,M.hw*1.2,M.hl*1.08);else if(m.g.visible)pt(P.x,P.z,.36*(1-Math.min(.6,P.y*.4)),undefined,y0);if(nb){const B=MD[AKT.kend];pt(nb.x,nb.z,B.hw*1.2,B.hl*1.08)}
 for(const e of E)if(e.z>P.z-(M.kend?120:60)&&(M.kend||e.z<P.z+M.hp-.2))e.t==='drt'?pt(e.x,e.z,e.hw*1.15,e.hl*1.07):e.t==='mobil'?pt(e.x,e.z,1.02,2.3):e.t==='ojol'?pt(e.x,e.z,.4,1):pt(e.x,e.z,(e.t==='orang'?.34:e.t==='gerobak'?.8:e.r*1.25)*(1-Math.min(.5,e.y*.4)));bay.count=n;bay.instanceMatrix.needsUpdate=true;
 /* kamera: dihitung di koordinat babak, lalu dibawa ke dunia; sisa selisih waktu pindah memudar pelan */
 gambarT();gambarKursor();if(dn.bl)dn.bl.visible=orb>0;const hs=st==='hasil'||st==='selesai',h=cs.h,q=halus(h),wd=stage.clientWidth,hd=stage.clientHeight,gy=goyang?(Math.random()-.5)*goyang:0;goyang=Math.max(0,goyang-.012);const kz=P.z+lerp(M.cd+(M.kend?gasK*(run.c==='bus'?3.4:2.2)+drK*(run.c==='bus'?5:3.5):0),hs?run.lvl===19&&run.ok?8.4:5.2:7,q),yb=batasY(kz);
 const kx=run.lvl===19&&run.ok?.25:1;W(lerp(P.x*M.cx,P.x*kx,q),kz);_c.set(WX+gy,Math.min(y0+lerp(M.cy-(M.kend?gasK*(run.c==='bus'?1.5:.9)-drK*(run.c==='bus'?15.5:12):0),hs?run.lvl===19&&run.ok?1.55:1.25:1.2,q),yb)+gy,WZ);W(lerp(P.x*(M.cx+.06),P.x*kx,q),P.z-lerp(M.lz+(M.kend?drK*(run.c==='bus'?9:6.5):0),0,q));_l.set(WX,y0+lerp(M.ly,hs?run.lvl===19&&run.ok?1.62:.86:.55,q),WZ);
 if(akK>.01){_c.y-=.95*akK;_c.z-=1.1*akK}if(!M.kend){const u=Math.max(0,lmpK);_c.y-=.62*ndK+.35*plK;_c.z-=.5*ndK;_l.y-=.2*ndK+.35*plK;_c.y-=.95*u+.72*gtK;_c.z-=.7*u+.35*gtK;_l.y+=.12*u+.3*gtK;if(run.jbl)_l.y-=.35}if(mrg&&run.c==='kabin'){const u=Math.abs(mrg);_c.y-=.62*u;_c.z-=1.15*u;_c.x+=.34*mrg;_l.y-=.1*u}if(orb>0&&diSubuh()&&!M.kend){/* bab akhir: mulai dari atas kota, lalu turun ke punggung pemain */const u=halus(orb);W(P.x+2*u,P.z+M.cd+7*u);_c.lerp(_kv.set(WX,3+8.5*u,WZ),Math.min(1,u*2.4));W(0,P.z-60);_l.lerp(_kv.set(WX,6+11*u,WZ),Math.min(1,u*1.5))}else if(orb>0&&!M.kend){/* dari depan muka muter ke belakang */const u=halus(orb),an=u*2.75+WR,pt=['akt','jak'].includes(run.k)?0:1,r=lerp(M.cd,pt?2.5:3.1,u);W(P.x,P.z);_c.lerp(_kv.set(WX+Math.sin(an)*r,y0+(pt?1.8:1.32),WZ+Math.cos(an)*r),Math.min(1,u*3));_l.lerp(_kv.set(WX,y0+1.02,WZ),Math.min(1,u*2))}
 if(dn.poi&&M.kend){/* sopir melirik tugu yang dilewati */const dx=dn.poi[0]-_c.x,dz=dn.poi[1]-_c.z,r=Math.hypot(dx,dz),ax=_l.x-_c.x,az=_l.z-_c.z,u=Math.atan2(ax*dz-az*dx,ax*dx+az*dz),k=cl((230-r)/60,0,1)*cl((r-34)/30,0,1)*cl((1.5-Math.abs(u))/.5,0,1);cs.y=lerp(cs.y||0,cl(u*.3,-.1,.1)*k,.04);const c=Math.cos(cs.y),n=Math.sin(cs.y);_l.set(_c.x+ax*c-az*n,_l.y,_c.z+ax*n+az*c)}
 _c.applyMatrix4(AKT.G.matrix);_l.applyMatrix4(AKT.G.matrix);if(KO){if(KO.b){KO.b=0;KO.c.sub(_c);KO.l.sub(_l)}const k=1-halus(KO.t/KO.T);_c.addScaledVector(KO.c,k);_l.addScaledVector(KO.l,k);if(k<=0)KO=null}lamaL.copy(_l);
 cam.position.copy(_c);cam.lookAt(_l);if(run.rem)cam.rotation.x-=run.rem*.09;if(run.ol)cam.rotation.x+=run.ol*.07;if(gtK>.01)cam.rotation.z+=gtK*Math.sin((ringK-P.z)*3.3)*.045;cam.rotation.z+=mrg*-.075+P.lean*(M.kend?.05:.09)+(run.c==='kabin'&&!RM?(Math.sin(T*1.1+run.si)*({krl:.022,mrt:.01,lrt:.03}[run.k])*(run.lvl>3?1.9:1)+Math.sin(T*17)*.0016)*Math.min(1,run.tt):0);
 const f=fv+M.f-q*28+(P.ngebut>0?12:0)+sp*2-Math.abs(mrg)*7-(diSubuh()?0:halus(orb)*14)+gasK*15-drK*3-akK*8;late=st==='wipe'||!late?f:lerp(late,f,.12);cam.fov=late;
 const off=(st==='hasil'||st==='selesai'?.16:0)*q+.06*(1-q);cam.setViewOffset(wd,hd,0,hd*off,wd,hd);cam.updateProjectionMatrix();aturSenter();cahayaHp();cam.updateMatrixWorld();gambarAsap();gambarIncar();gambarHujan();cahayaBasah();gambarKolong();gambarTetes();gambarPetir();gambarKembang();gambarHD();dome.position.set(cam.position.x,0,cam.position.z);
 W(P.x,P.z-(M.kend?26:5));_d.set(WX,0,WZ).applyMatrix4(AKT.G.matrix);sun.target.position.set(Math.round(_d.x*2)/2,0,Math.round(_d.z*2)/2);
 for(const p of pops){const k=p.t/.85,z=k<.14?lerp(.5,1.15,k/.14):k<.24?lerp(1.15,1,(k-.14)/.1):1;p.e.style.transform=`translate(${p.x}px,${p.y-k*44}px) translate(-50%,-50%) scale(${z}) rotate(-4deg)`;p.e.style.opacity=k>.7?(1-k)/.3:1}
 lukis();
}
function ukur(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!ren)return;ren.setSize(w,h,false);cam.aspect=w/h;fv=cam.aspect<.5?68:cam.aspect<.6?64:60;cam.updateProjectionMatrix()}
/* ---------------- jeda & kendali ---------------- */
function jeda(){if(!['lari','kejar','turun'].includes(st))return;jedaOn=true;tampil('hud','jeda');diam()}
function lanjut(){jedaOn=false;tampil('hud');au();akhir=0}
const kd={};let pid=null,px=0;
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();pid=e.pointerId;px=e.clientX;usapMulai(e);try{cv.setPointerCapture(pid)}catch{}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const d=e.clientX-px;px=e.clientX;if(st==='lari'||st==='kejar'||st==='turun'){P.tx=cl(P.tx+d/stage.clientWidth*run.M.g,-run.M.b,run.M.b);drag+=Math.abs(d);if(hintOn&&drag>70)hint(0);usapGerak(e)}else if(st==='home'){drag+=d;if(Math.abs(drag)>54){ganti(drag<0?1:-1);drag=0;pid=null}}});
for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(e.pointerId===pid){pid=null;if(st==='home')drag=0}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||tirai)return;if(e.key==='Escape'){jedaOn?lanjut():jeda();return}if(e.key.startsWith('Arrow')){if(st==='home'&&!e.repeat&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))ganti(e.key==='ArrowLeft'?-1:1);kd[e.key]=1;if(e.key==='ArrowUp'&&!e.repeat)lompat();if(hintOn&&st==='lari')hint(0);e.preventDefault()}});
addEventListener('keyup',e=>{kd[e.key]=0});addEventListener('blur',()=>{for(const k in kd)kd[k]=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden){jeda();diam();if(tirai===2)$('#bv').pause()}else if(tirai){if(tirai===2&&!$('#bv').ended)$('#bv').play().catch(()=>{})}else if(AC&&!jedaOn)au()});
/* browser baru mengizinkan suara setelah ketukan; tiap ketukan memastikan suaranya hidup */
let cekS=0;for(const t of ['touchend','pointerup','click','keydown'])addEventListener(t,()=>{if(!S.snd||jedaOn||!ren||tirai)return;au();if(!cekS){cekS=1;setTimeout(()=>{if(AC&&AC.state!=='running'){toast('Suara masih ketahan. Tap layar sekali lagi.',3.5);cekS=0}},900)}},{capture:true,passive:true});
/* ---------------- putaran ---------------- */
let akhir=0,lm=0,lmN=0,lmB=0,pr=1,byg=1,bygN=0,irit=0;
function frame(t){requestAnimationFrame(frame);let ms=akhir?t-akhir:16;akhir=t;if(loncat>0){loncat--;ms=16}if(tirai)return;const dt=Math.min(.05,ms/1000);langkah(dt);gambar();
 /* HP lambat: turunkan ketajaman */
 if(ms<120&&!document.hidden&&!wp){lm+=ms;if(++lmN===80){if(lm/80<=23)lmB=0;else if(++lmB>=2){lmB=0;lambat()}lm=lmN=0}}}
/* mematikan bayangan menyusun ulang semua bahan, jadi cuma dilakukan di beranda atau sebelum berangkat, jangan di tengah lari */
function lambat(){const n=st==='home'||st==='hasil';if(byg&&n){byg=0;sun.castShadow=false}else{if(pr>.8){pr=Math.max(.8,pr-.35);ren.setPixelRatio(pr);ukur()}else if(byg)bygN=1;irit=1}}
function gagal(s){if(tirai){tirai=0;$('#buka').classList.remove('on','gb');$('#bv').pause()}const m=$('#msg');m.textContent=s;m.style.display='block';$('#lari').textContent='Enggak bisa jalan'}
function boot(d){
 load();if(d&&d.S&&(d.S.rev|0)>=(S.rev|0))S={...S,...d.S};if(!S.rek)S.rek={};if(!RT[S.o])S.o='bekasi';if(!OFFICE[S.d])S.d='scbd';if(!WHO[S.who])S.who=0;pasangPemain();
 if(!window.THREE)return gagal('Gambar 3D-nya belum kemuat. Cek internet, lalu muat ulang halaman.');
 try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{return gagal('Browser ini nggak bisa nampilin 3D. Coba buka link-nya di Chrome atau Safari.')}
 pr=Math.min(devicePixelRatio||1,HEMAT?1.9:2.3);ren.setPixelRatio(pr);ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
 scn=new THREE.Scene;scn.matrixAutoUpdate=false;cam=new THREE.PerspectiveCamera(64,.5,.2,1700);hemi=new THREE.HemisphereLight('#fff','#a59683',.7);sun=new THREE.DirectionalLight(col('#ffe9cb'),1);sun.shadow.mapSize.setScalar(HEMAT?1024:2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;sun.shadow.camera.near=4;sun.shadow.camera.far=150;dome=new THREE.Mesh(kubah(),gradasi(new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false,depthWrite:false,toneMapped:false})));dome.renderOrder=-70;dome.frustumCulled=false;scn.add(dome);scn.fog=new THREE.Fog('#ccc',50,900);scn.add(hemi,sun,sun.target);
 const cg=new THREE.CircleGeometry(1,18);cg.rotateX(-Math.PI/2);bay=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({map:tx(kvs(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.45,'rgba(0,0,0,.36)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),0),transparent:true,depthWrite:false,fog:false,toneMapped:false}),90);bay.frustumCulled=false;milik.push(bay);
 ukur();new ResizeObserver(ukur).observe(stage);
 pilihan('#po','o');pilihan('#pd','d');$('#wl').onclick=()=>ganti(-1);$('#wr').onclick=()=>ganti(1);$('#lari').onclick=mulai;$('#bsnd').onclick=suara;$('#bj').onclick=jeda;$('#jl1').onclick=lanjut;$('#jl2').onclick=suara;$('#jl3').onclick=()=>{beranda();au()};$('#bkr').onclick=()=>{fx.tap();$('#kredit').classList.add('on')};$('#tkr').onclick=()=>{fx.tap();$('#kredit').classList.remove('on')};
 const go=()=>{try{uKtr.value=tg('t-beton',{lin:1});bikinMe()}catch(e){return gagal('Orang-orangnya belum kemuat. Cek internet, lalu muat ulang halaman.')}if(st==='muat')beranda();$('#muat').style.display='none';gambar();gameSiap();requestAnimationFrame(frame);cloud()};
 const tm=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]),B=$('#muat i'),TB=3303634,L=$('#lari');let p1=0,p2=0;const lapor=()=>{const p=Math.min(99,(p1*.42+p2*.58)*100|0);L.textContent='Memuat '+p+'%';B.style.width=p+'%';if(tirai)labelPembuka(p)};
 const f=document.fonts?Promise.all([document.fonts.load('400 40px "Bowlby One"'),document.fonts.load('800 40px "Plus Jakarta Sans"')]):0;
 Promise.all([tm(f,1500),muatOrang(n=>{p1=n/TB;lapor()}),muatNyata(n=>{p2=n;lapor()}),tm(muatPeta(),2500),tm(muatSuara(),1),tm(muatKota(),7000),tm(ambilKota('thamrin'),4000)]).then(go,e=>{console.error(e);gagal('Gambarnya belum kemuat. Cek internet, lalu muat ulang halaman.')});
}
{const h=window.claude?.hot;h?.snapshot?.(()=>({S}));if(h?.ready)h.ready(boot);else boot(h?.data??{})}
