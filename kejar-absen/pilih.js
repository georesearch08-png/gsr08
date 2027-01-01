"use strict";
/* ================= pilih jalur =================
   Sebelum naik KRL, MRT, LRT atau TransJakarta peronnya kebelah dua. Satu sisi bener, satu sisi nyasar.
   Kunci: 'moda|tujuan' atau 'moda|tujuan|asal'. Isi: [keterangan arah yang bener, [nama salah, arahnya], ...] */
const BALIK={bekasi:['Cikarang','arah timur'],depok:['Bogor','arah selatan'],bogor:['Sukabumi','KA Pangrango'],tangerang:['Bandara Soetta','KA Bandara']};
const ARH={
 'krl|Sudirman':['lewat Manggarai',['Sudimara','arah Rangkasbitung']],'krl|Sudirman|tangerang':['lewat Duri',['Sudimara','arah Rangkasbitung']],
 'krl|Gondangdia':['arah Jakarta Kota',['Gang Sentiong','arah Kp. Bandan']],'krl|Cawang':['arah Jakarta Kota',['Cakung','arah Cikarang']],
 'krl|Manggarai':['arah Jakarta Kota',['Nambo','arah Citayam']],'krl|Manggarai|bekasi':['arah Angke'],'krl|Manggarai|tangerang':['lewat Duri'],'krl|Tanjung Barat':['arah Jakarta Kota',['Tanjung Priok','arah utara']],'krl|Grogol':['arah Duri',['Gondangdia','arah Bogor']],
 'mrt|Istora|s':['arah Lebak Bulus',['Bundaran HI','arah utara']],'mrt|Istora|u':['arah Bundaran HI',['Lebak Bulus','arah selatan']],'mrt|Fatmawati|s':['arah Lebak Bulus',['Bundaran HI','arah utara']],'mrt|Bundaran HI|u':['arah utara',['Depo MRT','kereta kosong']],
 'lrt|Dukuh Atas':['lintas Bekasi',['Jati Mulya','arah timur']],'lrt|Rasuna Said':['arah Dukuh Atas',['Jati Mulya','arah timur']],'lrt|Rasuna Said|Sudirman':['arah Jati Mulya',['Depo LRT','kereta kosong']],'lrt|Cikoko':['arah Dukuh Atas',['Jati Mulya','arah timur']],'lrt|Kuningan':['arah Dukuh Atas',['Harjamukti','arah Cibubur']],'lrt|Boulevard Utara':['arah Kelapa Gading',['Depo LRT','kereta kosong']],
 'tj|M.H. Thamrin':['koridor 1',['Blok M','koridor 1']],'tj|Patra Kuningan':['koridor 6',['Galunggung','koridor 6']],'tj|PIK':['rute 1A',['Pulo Gadung','koridor 2']],'tj|Pluit':['koridor 9',['Pinang Ranti','koridor 9']],'tj|Cilandak':['bus pengumpan',['Blok M','koridor 1']],'tj|Lebak Bulus':['bus pengumpan',['Bojongsari','arah barat']],'tj|Blok M':['bus antarkota',['Bandara Soetta','bus bandara']]
};
const NYASAR=9;/* menit yang kebuang tiap salah jalur */
function bikinPilihan(k,tuju,dr,l,L){
 if(!['krl','mrt','lrt','tj'].includes(k))return null;const a=ARH[[k,tuju,l[4]||dr].join('|')]||ARH[[k,tuju,S.o].join('|')]||ARH[k+'|'+tuju]||['',['Depo','enggak angkut penumpang']],s=a.slice(1);if(k==='krl'&&dr===HOME[S.o]||k==='krl'&&/^Stasiun/.test(dr))s.push(BALIK[S.o]);
 return{k,b:[tuju,a[0]],x:pick(s),sd:R()<.5?-1:1,z0:-L+29,z1:-L+14,st:0}}
/* papan arah: panah, nama besar, keterangan kecil */
function papanArah(k,[n,s],e,w=2.9,h=1.12){const W=768,H=Math.round(W*h/w),t=kv(W,H,x=>{x.fillStyle='#10323c';x.beginPath();x.roundRect(0,0,W,H,30);x.fill();x.fillStyle=MODE[k].c;x.fillRect(0,H-26,W,26);const X=e<0?96:W-96;x.fillStyle='#ffc526';x.beginPath();x.moveTo(X+e*62,H*.45);x.lineTo(X-e*2,H*.45-72);x.lineTo(X-e*2,H*.45-28);x.lineTo(X-e*54,H*.45-28);x.lineTo(X-e*54,H*.45+28);x.lineTo(X-e*2,H*.45+28);x.lineTo(X-e*2,H*.45+72);x.closePath();x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const C=e<0?W/2+82:W/2-82;let f=104;x.font=f+'px "Bowlby One",sans-serif';const m=x.measureText(n).width;if(m>W-210){f*=(W-210)/m;x.font=f+'px "Bowlby One",sans-serif'}x.fillText(n,C,H*.36);x.font='800 50px "Plus Jakarta Sans",sans-serif';x.fillStyle='#bfe3ea';x.fillText(s,C,H*.7)});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}))}
/* sekat di tengah peron, gantungan papan, panah di lantai */
function sekat(g,b,gl,kc,p,td,wd){const{z0,z1}=p,m=(z0+z1)/2,l=z0-z1;
 b.box(0,0,m,.2,.16,l,'#5c676b');b.box(0,1.06,m,.12,.08,l,'#dfe4e4');kc.box(0,.16,m,.04,.9,l,'#b9d8de');for(let z=z1+.1;z<z0;z+=1.85)b.box(0,0,z,.12,1.12,.1,'#aab3b6');
 b.rb(0,0,z0+.12,.56,1.2,.5,.12,'#ffc526');for(let i=0;i<4;i++)b.g(gBox,0,.24+i*.28,z0+.385,'#15191b',.62*.8,.09,.02,0,0,.5);gl.sph(0,1.34,z0+.12,.13,'#ffae33',1,1,1,1,0,10);
 for(const e of [-1,1])b.box(e*(wd-.12),0,z0,.12,3.9,.12,'#c9d0d2');b.box(0,3.72,z0,wd*2-.2,.16,.16,'#c9d0d2');
 for(const e of [-1,1]){const n=e===p.sd?p.b:p.x,q=papanArah(p.k,n,e);q.position.set(e*1.58,3.05,z0+.1);q.userData.m=9.5;td.push(q);g.add(q);b.box(e*1.58,3.6,z0,.05,.16,.05,'#8f9a9d');
  const f=papanArah(p.k,n,e,2.3,.9);f.material.opacity=.92;f.material.depthWrite=false;f.geometry.rotateX(-Math.PI/2);f.geometry.scale(1,1,2.7);f.position.set(e*1.55,.035,z0+5.2);f.renderOrder=1;g.add(f)}}
/* dua kartu di layar, sisi yang diinjak menyala */
let krtB=0;/* batas bawah kartu, supaya tulisan poin enggak numpuk */
function kartu(p){const q=$('#pil');if(p){const a=$('#awas');q.style.top=a.offsetTop+a.offsetHeight+8+'px'}q.className=p?'on':'';q.innerHTML=p?[-1,1].map(e=>{const n=e===p.sd?p.b:p.x;return`<div><i style="background:${MODE[p.k].c}">${MODE[p.k].n}</i><b class="big">${n[0]}</b><small>${n[1]}</small><s class="${e<0?'ki':'ka'}"></s></div>`}).join(''):'';krtB=p?q.offsetTop+q.offsetHeight+24:0}
let krtT=0;const kartuTik=dt=>{if(krtT>0&&(krtT-=dt)<=0)kartu(0)};
TG.jalur={c:'pilih',n:'Pilih jalur!',len:37,s:'pilih',
 susun(t,tr){/* beberapa orang biar tetap harus nyelip */let e=R()<.5?-1:1;for(const j of [7,14]){tr('orang',e*rnd(.7,2.2),t.z-j,{v:R()<.5?1:0});e=-e}for(const s of [-1,1])tr('orang',s*pick([.95,2.35]),t.z-27.5-rnd(0,3),{v:0,kl:'diam'})},
 mulai(t){const p=run.pil;$('#awas').lastChild.textContent='Naik ke '+p.b[0]+'!';awT=3.4;kartu(p);krtT=9},
 up(t){const p=run.pil,a=$('#pil').children,e=P.x<0?0:1;if(a[0]){a[e].classList.add('di');a[1-e].classList.remove('di')}
  if(P.z>p.z0+.9)return 0;p.st=e?1:-1;krtT=1.1;const ok=p.st===p.sd;if(a[0])a[e].classList.add(ok?'ok':'no');
  if(ok){fx.good()}else{t.gagal=1;run.kombo=0;run.skor=Math.max(0,run.skor-500);run.salah.push(p.x[0]);p.nyasar=1;me.o.kaget(1.6);fx.bad();try{navigator.vibrate?.([40,60,40])}catch{}goyang=RM?0:.12;const id=(OD.orang[siapa()].s==='m'?['b_salah1','j_salah1']:['b_salah2','j_salah2'])[R()*2|0];ngomong(id,1);pop('Salah jalur! -500','#ff8a7d',2.2,30)}
  return 1}};
function gantiPapan(u,s,k){if(!u?.pl)return;const n=papan(s,k,u.pl.geometry.parameters.width,u.pl.geometry.parameters.height);u.pl.material.map.dispose();u.pl.material.map=n.material.map;n.geometry.dispose()}
/* sekatnya enggak bisa ditembus */
function jagaSekat(){const p=run.pil;if(!p)return;if(p.st&&P.z<p.z0+1&&P.z>p.z1-.6)P.tx=p.st>0?Math.max(P.tx,.5):Math.min(P.tx,-.5)}
/* ================= kursor =================
   Bingkai kuning di kaki atau di keliling kendaraan, panah di atas kepala, dan geseran di bawah layar. */
let KS=null;
function siapKursor(){const mt=(c,o=1,x={})=>new THREE.MeshBasicMaterial({color:col(c),transparent:true,opacity:o,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,...x}),g=new THREE.Group,F={};
 const kot=(w,l,t)=>{const r=(q,a,c,rr)=>{q.moveTo(-a+rr,-c);q.lineTo(a-rr,-c);q.absarc(a-rr,-c+rr,rr,-Math.PI/2,0);q.lineTo(a,c-rr);q.absarc(a-rr,c-rr,rr,0,Math.PI/2);q.lineTo(-a+rr,c);q.absarc(-a+rr,c-rr,rr,Math.PI/2,Math.PI);q.lineTo(-a,-c+rr);q.absarc(-a+rr,-c+rr,rr,Math.PI,Math.PI*1.5);return q},s=r(new THREE.Shape,w,l,Math.min(w,l)*.42);s.holes.push(r(new THREE.Path,w-t,l-t,Math.min(w,l)*.42-t*.6));const q=new THREE.ShapeGeometry(s,8);q.rotateX(-Math.PI/2);return q};
 const cin=(a,b)=>{const q=new THREE.RingGeometry(a,b,44);q.rotateX(-Math.PI/2);return q};
 for(const[k,a,c]of[['kaki',cin(.5,.7),cin(.555,.645)],['kabin',cin(.42,.62),cin(.475,.565)],['van',kot(1.32,2.45,.24),kot(1.255,2.385,.11)],['bus',kot(1.78,5.35,.34),kot(1.69,5.26,.16)]]){const q=new THREE.Group,m1=new THREE.Mesh(a,mt('#05090b',.34)),m2=new THREE.Mesh(c,mt('#ffc526'));m1.renderOrder=2;m2.renderOrder=3;m2.position.y=.004;q.add(m1,m2);F[k]=q;g.add(q)}
 const s=new THREE.Shape([[0,-.34],[.3,0],[0,.34],[0,.13],[-.0,-.13]].slice(0,3).map(p=>new THREE.Vector2(...p))),pg=new THREE.ShapeGeometry(s);pg.rotateX(-Math.PI/2);const pn=[-1,1].map(e=>{const m=new THREE.Mesh(pg,mt('#ffc526')),q=new THREE.Mesh(pg,mt('#05090b',.4)),h=new THREE.Group;q.scale.setScalar(1.36);q.position.set(-.05,-.003,0);q.renderOrder=2;m.renderOrder=3;h.add(q,m);h.rotation.y=e<0?Math.PI:0;g.add(h);return h});
 const at=new THREE.Group,k1=new THREE.ConeGeometry(.125,.19,4),a1=new THREE.Mesh(k1,mt('#10323c',1,{depthTest:false})),a2=new THREE.Mesh(k1,mt('#ffc526',1,{depthTest:false}));a1.scale.setScalar(1.42);a1.renderOrder=8;a2.renderOrder=9;at.add(a1,a2);at.rotation.x=Math.PI;const ab=new THREE.Group;ab.add(at);milik.push(ab,g);ikut();KS={g,F,pn,at,ab}}
let ksr='';
function gambarKursor(){if(!KS)siapKursor();const M=run.M,c=run.c,on=(st==='lari'||st==='kejar'&&!run.nb?.ph)&&orb<.25&&!run.jbl&&!run.gtg;KS.g.visible=on;KS.ab.visible=on;
 if(on){W(P.x,P.z);KS.g.position.set(WX,.045+(st==='kejar'?AKT.msk.y:0),WZ);KS.g.rotation.y=WR;for(const k in KS.F)KS.F[k].visible=k===c;const lb=M.kend?M.hw+.95:.9,dx=P.tx-P.x,q=1+.05*Math.sin(T*6);KS.F[c].scale.set(q,1,q);KS.pn.forEach((h,i)=>{const e=i?1:-1,a=cl(dx*e*(M.kend?1.2:2.2),0,1),k=(M.kend?1.7:1)*(.82+.5*a);h.position.x=e*(lb+.12*Math.sin(T*6)+a*.22);h.scale.set(k,1,k);h.visible=e>0?P.tx<M.b-.04:P.tx>-M.b+.04});
  const y=(c==='bus'?4.15:c==='van'?2.95:c==='kabin'?1.76:1.78)+.05*Math.sin(T*6)+(c==='bus'?0:Math.max(0,P.y));KS.ab.position.set(WX,y+(st==='kejar'?AKT.msk.y:0),WZ);KS.ab.rotation.y=T*1.8;KS.ab.scale.setScalar(c==='bus'?2:c==='van'?1.45:1)}
 const e=$('#geser'),v=['lari','kejar','turun'].includes(st)?hintOn?2:1:0,x=v?cl(P.tx/M.b,-1,1).toFixed(3):0,k=v+'|'+x+'|'+(pid!=null?1:0);if(k!==ksr){ksr=k;e.className=v?'on'+(pid!=null?' pg':''):'';e.style.setProperty('--x',x)}}
