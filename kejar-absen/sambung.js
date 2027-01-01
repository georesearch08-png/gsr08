"use strict";
/* ================= perjalanan nyambung =================
   Semua babak dirakit di awal, lalu disusun berderet: ujung babak satu menempel ke awal babak berikutnya.
   Pintunya digambar seperti jendela: isi babak depan dulu, baru babak tempat kamera berada.
   Tiap babak punya grup sendiri (c.G) dengan koordinat lurus sendiri; P, E, dn, mb, JL selalu milik babak aktif. */
const BDG=['si','s','k','tuju','c','M','lv','tt','bip','umum','desak','jual','tap','lalu','rit','sisa0','pr','lgt','tema','Lz','V','pil','hujan','hjn','drs','tdh','tny','airY','kbt','drn','mct','bum','tg','pn','ev','rem','gl','glt','basah','cin','gagal','lok','lok_','ar','hi0','si0','tm','ant','nb','turun','dw','lb','jbl','gtg','ol','bf'];
let AKT=null,CT=[];
function simpanC(c){for(const f of BDG)c.r[f]=run[f];c.E=E;c.dn=dn;c.mb=mb;c.JL=JL}
function pakaiC(c){for(const f of BDG)run[f]=c.r[f];E=c.E;dn=c.dn;mb=c.mb;JL=c.JL;AKT=c}
/* kerjakan sesuatu di babak lain sebentar */
function dalam(c,f){const a=AKT;if(!a||a===c)return f();const p={...P},s=st;simpanC(a);pakaiC(c);try{return f()}finally{simpanC(c);pakaiC(a);Object.assign(P,p);st=s}}
function buangC(c){if(!c||c.mati)return;c.mati=1;if(c===AKT){bersih()}else dalam(c,bersih);c.G.removeFromParent();for(const m of milik)if(m.parent===c.G)m.removeFromParent();buang(c.G)}
/* benda yang ikut pemain ke babak mana pun */
const milik=[];
const ikut=()=>{for(const m of milik)if(m.parent!==AKT.G)AKT.G.add(m)};
/* ---------------- letak: matriks tempat di jalur ---------------- */
const letak=(z,y,J,m)=>{W(0,z,J);return m.makeRotationY(WR).setPosition(WX,y,WZ)},_mA=new THREE.Matrix4,_mB=new THREE.Matrix4;
function susunDeret(a,b){a.next=b;b.prev=a;const e=a.kel,i=b.msk;letak(e.z,e.y,a.JL,_mA).premultiply(a.G.matrix);letak(i.z,i.y,b.JL,_mB).invert();b.G.matrix.multiplyMatrices(_mA,_mB);b.G.matrixAutoUpdate=false;b.G.updateMatrixWorld(true);
 const q=new THREE.Mesh(new THREE.PlaneGeometry(e.w,e.h),new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide,fog:false}));q.renderOrder=-100;q.frustumCulled=false;W(0,e.z,a.JL);q.position.set(WX,e.y+e.h/2,WZ);q.rotation.y=WR;q.visible=false;q.awet=0;a.G.add(q);e.q=q}
const YAW=c=>Math.atan2(c.G.matrix.elements[8],c.G.matrix.elements[10]);
/* ---------------- bangunan sambungan ---------------- */
/* buntut kereta di ujung peron, pintunya terbuka lebar searah lari */
function ekor(g,k,tuju,L){const z=-L-1.1,b=new Bd,gl=new Bd,d=new Bd,p=LVR[k],w=3.3,h=2.72,W_=5.5,H=3.72,D=17;
 for(const s of[-1,1]){const x=(w/2+W_/2)/2,t=W_/2-w/2;b.rb(s*x,-.1,z-.35,t,H-.1,.7,.16,p.b);b.box(s*(W_/2-.09),-.1,z-D/2,.18,H-.25,D,p.b);b.box(s*(W_/2+.005),.72,z-D/2,.03,.28,D,p.a);b.box(s*(W_/2+.005),.54,z-D/2,.03,.1,D,p.a2);b.box(s*(W_/2+.006),1.35,z-D/2-.5,.03,1.05,D-2,'#1b2428');
  b.box(s*x,.72,z+.012,t-.06,.28,.03,p.a);b.box(s*x,.54,z+.012,t-.06,.1,.03,p.a2);b.rb(s*x,1.45,z,t-.3,1.0,.06,.08,'#1b2428');b.rb(s*x,.98,z+.01,.44,.2,.06,.05,'#2a3033');gl.box(s*(x-.1),1.02,z+.045,.14,.12,.02,'#ff3524');gl.box(s*(x+.1),1.02,z+.045,.14,.12,.02,'#fff4d6');b.box(s*(w/2+.04),0,z-.4,.1,h,.9,'#8f999c');gl.box(s*(w/2+.05),0,z+.03,.1,h+.1,.05,'#ffc526');b.box(s*(W_/2-.25),0,z+.35,.05,1.9,.05,'#d9b02c')}
 b.rb(0,h,z-.35,W_,H-h,.7,.14,p.b);b.box(0,H-.12,z-D/2,W_-.3,.16,D,'#b9c1c3');b.box(0,H,z-5,2.4,.24,4.4,'#aeb6b8');b.box(0,H,z-11,2.4,.24,4,'#aeb6b8');gl.box(0,h+.02,z+.03,w+.2,.1,.05,'#ffc526');b.box(0,h+.14,z+.02,3.5,.62,.05,'#0f0d0a');b.box(0,H-.2,z+.01,W_-.5,.12,.03,p.a);
 b.box(0,-.09,z-D/2,W_-.4,.08,D,'#4a5356');d.box(0,.012,z+.62,w-.2,.02,1.1,'#ffc526');
 const s=papanLED('ke '+tuju,3.3,.5);s.position.set(0,h+.45,z+.06);g.add(s);const m=b.mesh(MCAT());m.castShadow=true;g.add(m,gl.mesh(GLOW),d.mesh(GLOW));return{z:z-.3,y:0,w,h,dw:2.9,pl:s}}
/* gerbang ujung halte: tembus ke dermaga bus */
function gerbangHalte(g,tuju,L){const z=-L-.35,b=new Bd,gl=new Bd,kc=new Bd,w=3.8,h=2.86,no={'M.H. Thamrin':'1','Patra Kuningan':'6',Pluit:'9',PIK:'1A'}[tuju];
 for(const s of[-1,1]){b.box(s*3.28,0,z,.18,3.7,.2,'#dfe4e4');b.box(s*(w/2+.1),0,z,.2,h+.1,.24,'#dfe4e4');kc.box(s*2.63,.1,z,1.1,2.6,.04,'#b9d8de');b.box(s*2.63,1.05,z,1.1,.07,.08,'#c3cacc');b.box(s*2.63,0,z,1.2,.12,.14,'#8f9a9d');gl.box(s*(w/2+.02),0,z+.13,.09,h,.04,'#ffc526')}
 b.box(0,h,z,6.7,.9,.3,'#14609c');b.box(0,h+.86,z,6.9,.12,.8,'#e6e8e6');b.box(0,h-.02,z+.02,6.7,.09,.3,'#e4701e');gl.box(0,h-.1,z+.13,w,.08,.04,'#ffc526');gl.box(0,.012,z+.8,w-.3,.02,1.1,'#ffc526');
 const s=papan((no?no+'  ':'')+'ke '+tuju,'tj',5.2,.72);s.position.set(0,h+.44,z+.17);g.add(s);const m=b.mesh();m.castShadow=true;g.add(m,gl.mesh(GLOW),kc.mesh(KACA));return{z:z-.05,y:0,w,h,dw:3.4,pl:s}}
/* gapura kampung */
function gapura(g,z,t,J,wd=6.2){const o=new THREE.Group,b=new Bd,gl=new Bd,h=4.05,c1='#efe9db',c2='#b5342c',x=wd/2+.55;W(0,z,J);o.position.set(WX,0,WZ);o.rotation.y=WR;
 for(const s of[-1,1]){b.box(s*x,0,0,1.1,.7,1.1,'#7d786c');b.box(s*x,.7,0,.84,h-.7,.84,c1);for(let i=0;i<4;i++)b.box(s*x,1.0+i*.78,.0,.9,.14,.9,i%2?'#d6b13a':c2);b.box(s*x,h,0,1.16,.2,1.16,c2);b.box(s*x,h+.2,0,.8,.5,.8,c1);b.g(gCyl(.05,4),s*x,h+1.0,0,c2,.62,.62,.62,0,Math.PI/4);b.cyl(s*(x+.62),0,.3,.03,.03,5.6,'#d9dcd9',5);b.box(s*(x+.62)-.42,4.7,.3,.82,.28,.02,'#d32a25');b.box(s*(x+.62)-.42,4.42,.3,.82,.28,.02,'#f4f2ec')}
 b.box(0,h,0,wd+.2,1.0,.5,c1);b.box(0,h-.02,0,wd+.3,.14,.6,c2);b.box(0,h+.96,0,wd+.4,.14,.64,c2);for(const s of[-1,1])b.g(gBox,s*wd*.24,h+1.36,0,'#a4472f',wd*.54,.12,1.2,0,0,-s*.3);
 const p=papanDaerah(t,wd-.5,.74,'#1d6b45','#ffffff');p.position.set(0,h+.5,.27);o.add(p);const m=b.mesh();m.castShadow=m.receiveShadow=true;o.add(m);g.add(o);return{z:z-.1,y:0,w:wd,h,dw:4.6}}
/* muka stasiun, halte atau kantor di ujung jalan raya */
function mukaStasiun(g,z,k,t,J){const o=new THREE.Group,b=new Bd,gl=new Bd,kc=new Bd,w=6.4,h=4.3,W_=12.4,H=7,D=5,c=k==='absen'?INK:MODE[k].c,ab=k==='absen',w2=(W_-w)/2,x=w/2+w2/2;W(0,z,J);o.position.set(WX,0,WZ);o.rotation.y=WR;const tb=ab?'#8f938f':'#e8e6de';
 for(const s of[-1,1]){b.box(s*x,0,-D/2,w2,H,D,tb);b.rb(s*x,.9,.02,w2-.7,2.9,.12,.06,'#39464d');kc.box(s*x,.95,.1,w2-.8,2.8,.03,'#9cc0cc');for(let i=1;i<3;i++)b.box(s*(w/2+.35+i*(w2-.7)/3),.9,.1,.06,2.9,.08,'#d4d8d6');b.box(s*x,4.5,.03,w2-.5,1.5,.1,ab?'#6f7674':'#d3d0c6');b.box(s*(w/2+.12),0,-D/2,.26,h,D+.3,ab?'#30383c':'#c9ccc8');gl.box(s*(w/2-.03),.2,-D/2,.04,h-.5,.1,'#fff3cf');b.cyl(s*(w/2+.55),0,2.3,.13,.13,h+.25,'#d9dcda',10);b.rb(s*(x+.4),0,1.5,1.9,.55,.9,.08,'#9a9488');for(let i=0;i<4;i++)semakO.push([s*(x-.2+i*.38),.45,1.5,.42])}
 b.box(0,h,-D/2,w+.4,H-h,D,tb);b.box(0,H,-D/2,W_+.6,.3,D+.8,'#aeb2ae');b.box(0,h+.12,1.5,W_-1.6,.26,3.4,'#d6d9d6');b.box(0,h+.02,3.16,W_-1.6,.42,.12,c);b.box(0,h+.44,.06,W_-.2,.24,.1,c);gl.box(0,h+.02,1.4,w*.8,.05,.2,'#fff8e4');for(const zz of[-1.2,-3])gl.box(0,h-.04,zz,w*.7,.04,.22,'#fff8e4');
 gl.box(0,.014,.3,w-1.4,.02,1.2,'#ffc526');const s=papan(t,ab?'x':k,7.6,1.12);s.position.set(0,h+1.62,.1);o.add(s);const m=b.mesh();m.castShadow=m.receiveShadow=true;o.add(m,gl.mesh(GLOW),kc.mesh(KACA));g.add(o);
 const c_=Math.cos(WR),n_=Math.sin(WR);for(const[a,y,q,r]of semakO.splice(0))semak(WX+a*c_+q*n_,y,WZ-a*n_+q*c_,r,4);return{z:z-D+.4,y:0,w,h,dw:4.8}}
const semakO=[];
/* dermaga kecil tempat loncat ke bus */
function dermaga(g,J){const o=new THREE.Group,b=new Bd,gl=new Bd,z0=17,z1=6.6,m=(z0+z1)/2,l=z0-z1,y=1.12;W(0,m,J);o.position.set(WX,0,WZ);o.rotation.y=WR;const q=z=>z-m;b.box(0,0,0,5.4,y-.06,l,'#aaa79c');b.box(0,y-.06,0,5.6,.06,l+.1,'#8f9699');for(const s of[-1,1]){b.box(s*2.6,y,0,.1,.12,l,'#14609c');for(let i=0;i<5;i++)b.box(s*2.6,y,q(z0-.3-i*(l-.6)/4),.08,1.1,.08,'#dfe4e4');b.box(s*2.6,y+1.06,0,.08,.08,l,'#e4701e');b.box(s*2.6,y+.55,0,.05,.05,l,'#c3cacc')}gl.box(0,y+.004,q(z1+.35),4.8,.012,.5,'#ffc526');for(let i=0;i<3;i++)b.g(gBox,0,y+.006,q(z1+2+i*1.6),'#ffc526',.5,.012,.5,0,Math.PI/4);const me_=b.mesh();me_.castShadow=me_.receiveShadow=true;o.add(me_,gl.mesh(GLOW));g.add(o);return y}
/* ujung babak jalan kaki: sambungan ke kendaraan */
function ujungRata(g,k,tuju,L){const e=k==='tj'?gerbangHalte(g,tuju,L):k==='jak'||k==='akt'?gapura(g,-L-.6,k==='jak'?'Hati-hati di jalan':'Selamat jalan',null,6):ekor(g,k,tuju,L);return{dw:e.dw,pl:e.pl,kd:new THREE.Group,buka(){},rata:e}}
/* ---------------- urutan babak: rakit semua di balik layar peta ---------------- */
const jedaS=()=>new Promise(r=>setTimeout(r,0));
async function siapkanSemua(r,lapor){const ks=[...new Set(r.sg.map((_,i)=>adegan(r,i)).filter(Boolean))],bt=ms=>new Promise(q=>setTimeout(q,ms));let n=0;await Promise.race([Promise.all(ks.map(k=>ambilKota(k).then(()=>lapor(.3*++n/ks.length)))),bt(9000)]);
 for(const c of CT)buangC(c);CT=[];if(AKT)buangC(AKT);AKT=null;dn=mb=null;E=[];run=r;if(bygN&&byg){byg=bygN=0;sun.castShadow=false}await jedaS();
 for(let i=0;i<r.sg.length;i++){const c=rakit(i);CT.push(c);if(i)susunDeret(CT[i-1],c);else{ikut();gambarT();gambarKursor();if(musimHujan())hangatHujan()}await jedaS();hangatkan(c);lapor(.3+.7*(i+1)/r.sg.length);await jedaS()}
 sisihkan()}
/* gambar sekali supaya bentuk dan bahannya sudah masuk ke kartu grafis sebelum dilewati */
function hangatkan(c){const z=(c.msk?.z||0)+4;W(0,z,c.JL);_c.set(WX,2.6,WZ).applyMatrix4(c.G.matrix);W(0,z-12,c.JL);_l.set(WX,1.4,WZ).applyMatrix4(c.G.matrix);cam.position.copy(_c);cam.lookAt(_l);cam.updateProjectionMatrix();cam.updateMatrixWorld();dome.position.copy(cam.position);for(const q of CT)tampakC(q,q===c?1:0);pakaiSk(c.sk,c,0);const v=[];c.G.traverse(o=>{if(!o.visible){v.push(o);o.visible=true}});ren.autoClear=true;ren.render(scn,cam);for(const o of v)o.visible=false;tampakC(c,0)}
/* ---------------- pindah babak tanpa berhenti ---------------- */
let KO=null;/* sisa selisih kamera yang memudar */
const lamaL=new THREE.Vector3;
const geserKam=(t=1)=>{KO={c:cam.position.clone(),l:lamaL.clone(),t:0,T:t,b:1}};
function sambung(){const a=AKT,b=a.next;if(!b)return;hint(0);tutupT();if(run.s.j==='nk')run.skor+=200;else if(run.s.j==='st'){const ny=run.pil?.nyasar;run.skor+=150;if(ny||!b.kend)pop(ny?'Putar balik! +'+NYASAR+' menit':pick(['Dapat! +150','Masuk! +150','Sip! +150']),ny?'#ff8a7d':'#8ff0b4',2,27);if(ny)run.telat+=NYASAR;else fx.good()}
 const lebih=a.kel.z-P.z,x=P.x,tx=P.tx,v=P.v,ng=P.ngebut;geserKam(.95);simpanC(a);pakaiC(b);run.par+=b.par;Object.assign(P,{x,tx,z:b.msk.z-lebih,v,y:0,vy:0,rot:0,ngebut:ng,kebal:.5,stun:0});ikut();b.lwt=0;mulaiBabak(b);if(b.next)b.next.siap=0}
/* tampilan dan suara begitu pemain masuk babak */
function mulaiBabak(c){run.tt=0;$('#lok').textContent=run.lok||'';$('#osm').style.display=run.lok_?'block':'none';mSong=laguKini();run.bt=null;run.gas=0;run.gs=0;
 if(c.kend){/* mulai jalan kaki, kendaraannya sudah nunggu di depan */run.c='kaki';run.M=MD.kaki;run.nb={x:0,z:0,v:0,ph:0,t:0,j:0};if(mb.org)mb.org.g.visible=false;me.g.visible=true;st='kejar'}
 else{run.c=c.r.c;run.M=MD[run.c];me.g.visible=true;st='lari';if(run.c==='kabin'){fx.doors();if(run.k==='krl')fx.horn();else tone(180,.9,'sine',.1,520)}else fx.doors()}hudUp(1)}
/* mengejar lalu loncat masuk lewat kaca belakang */
function kejarUp(dt){const n=run.nb,M=MD[AKT.kend],bus=AKT.kend==='bus',blk=M.hl+.35,y0=AKT.msk.y;run.dur+=dt;run.tt+=dt;n.t+=dt;munculin(M.jd);
 if(!n.ph){const j=P.z-(n.z+blk);kemudi(dt,cl((j-1)/6,0,1)*1.5+.45);P.v=lerp(P.v,9.4,1-Math.exp(-dt*3));P.z-=P.v*dt;P.ph+=P.v*dt*1.42;
  if(j<11&&!n.j){n.j=1;if(bus)fx.horn();else tone(70,.8,'sawtooth',.05,130);pop(pick(bus?['Loncat, bro!','Kejar busnya!']:['Loncat, Bang!','Kejar angkotnya!']),'#ffc526',bus?3.6:2.5,28)}
  if(n.j)n.v=Math.min(bus?5.2:4.8,n.v+dt*5);n.z-=n.v*dt;if(j<2.7){n.ph=1;n.l=0;n.z0=P.z;n.x0=P.x;fx.whoosh()}}
 else{n.v+=dt*6;n.z-=n.v*dt;n.l=Math.min(1,n.l+dt/.6);const u=n.l;P.z=lerp(n.z0,n.z+mb.z,u);P.x=lerp(n.x0,0,halus(u*1.3));P.tx=P.x;P.y=lerp(0,mb.y+.02-y0,u)+(bus?1.0:1.12)*4*u*(1-u);P.jungkir=-1.34*halus(u*1.9);if(u>.86)me.g.visible=false;P.ph+=dt*9;
  if(u>=1)naikDapat()}
 gerakE(dt);hudUp()}
function naikDapat(){const n=run.nb;geserKam(1.25);run.c=AKT.kend;run.M=MD[run.c];Object.assign(P,{x:0,tx:0,z:n.z,v:Math.max(n.v,7),y:0,vy:0,jungkir:0,lean:0,kebal:.6,ph:0});run.nb=null;me.g.visible=false;if(mb.org)mb.org.g.visible=true;st='lari';run.tt=0;fx.doors();fx.good();pop('Naik! +150','#8ff0b4',2.2,30);if((S.main|0)<2&&!run.hintK){run.hintK=1}if(diJalan()&&!S.pbt){hintAtas(1,'Sentak ke samping buat banting setir');$('#hint').classList.remove('naik');setTimeout(()=>{if(hintU&&run.M.kend)hintAtas(0)},4200)}}
/* turun sambil jalan: loncat dari pintu kiri, kendaraannya minggir ke kanan dan ngerem */
function mulaiTurun(){const M=run.M,bus=run.c==='bus';tutupT();geserKam(1.15);run.skor+=200;run.nb={x:P.x,z:P.z,v:P.v,ph:9,t:0,x0:P.x};run.turun=1;for(let i=E.length-1;i>=0;i--)if(E[i].z<P.z+6){lepasin(E[i]);E.splice(i,1)}run.ant=[];run.pn=[];run.c='kaki';run.M=MD.kaki;if(mb.org)mb.org.g.visible=false;me.g.visible=true;Object.assign(P,{x:P.x-M.hw-.4,z:P.z-(bus?.6:.4),y:bus?.75:.5,vy:4.9,v:cl(P.v*.62,9.5,14),kebal:1,kdp:0,stun:0,ngebut:0,lean:0,rot:0});P.tx=P.x-(bus?1.5:.9);st='turun';hiss(.6,.3,1500);fx.whoosh();pop(run.k==='tj'?'Turun!':'Kiri, Bang!','#ffc526',3.3,30)}
function nbUp(dt){const n=run.nb;if(!n||n.ph!==9)return;n.t+=dt;n.v*=Math.exp(-dt*3.3);n.z-=n.v*dt;n.x=lerp(n.x0,Math.min(n.x0+2.6,AKT.kend==='bus'?3.5:2.7),halus(n.t/1.1))}
function turunUp(dt){run.dur+=dt;nbUp(dt);kemudi(dt,2.5);P.v=lerp(P.v,9,1-Math.exp(-dt*2));P.z-=P.v*dt;P.ph+=P.v*dt*1.42;P.vy-=15*dt;P.y=Math.max(0,P.y+P.vy*dt);P.jungkir=P.y>0?-.35*Math.sin(cl(run.nb.t/.6,0,1)*Math.PI):0;gerakE(dt);if(P.y<=0&&run.nb.t>.3){P.y=0;P.vy=0;P.jungkir=0;st='lari';fx.land()}hudUp()}
/* setir pemain waktu jalan kaki di luar aturan biasa */
function kemudi(dt,u){const m=run.M;P.tx+=((kd.ArrowRight?1:0)-(kd.ArrowLeft?1:0))*dt*m.g*.85;P.tx=cl(P.tx,-u,u);const ox=P.x;P.x+=(P.tx-P.x)*(1-Math.exp(-dt*m.s));P.x=cl(P.x,ox-m.lat*dt,ox+m.lat*dt);P.lean=lerp(P.lean,cl((P.x-ox)/dt*-.045,-.36,.36),1-Math.exp(-dt*12))}
/* babak depan dihidupkan begitu pintunya kelihatan */
function depanUp(dt){const a=AKT,b=a?.next;if(a?.prev&&!a.prev.mati&&a.lwt){a.lwt+=dt;if(a.lwt>1.2)buangC(a.prev)}
 if(!b||b.mati)return;const e=a.kel;if(e.tutup){const v=st==='lari'&&run.pr>.6&&(dn.laju??1)<.16?1:0;if(v&&!e.bk){fx.doors();toast('')}e.bk=cl(e.bk+(v?dt/.55:0),0,1);dn.pintuD(halus(e.bk))}const d=P.z-e.z,jr=(a.kend&&!run.turun?150:64)*(irit?.55:1);e.buka=e.tutup?e.bk>.02:true;b.siap=d<jr&&e.buka;if(b.siap)dalam(b,()=>{st='lihat';P.z=b.msk.z;P.x=0;munculin(MD[b.kend||run.c].jd);kamL(b);gerakE(dt);dn.tik?.(dt,0,false)})}
/* ---------------- kamera di koordinat lokal babak ---------------- */
const KL={x:0,y:0,z:0,fx:0,fz:-1},_iv=new THREE.Matrix4,_kv=new THREE.Vector3;
function kamL(c){_iv.copy(c.G.matrix).invert();_kv.copy(cam.position).applyMatrix4(_iv);KL.x=_kv.x;KL.y=_kv.y;KL.z=_kv.z;const e=cam.matrixWorld.elements;_kv.set(-e[8],0,-e[10]).transformDirection(_iv);KL.fx=_kv.x;KL.fz=_kv.z}
/* batas tinggi kamera di dekat pintu */
function batasY(z){let l=99;const f=(p,d)=>{if(p)l=Math.min(l,p.y+(p.h||d)-.5+Math.max(0,Math.abs(z-p.z)-1.3)*.42)};const a=AKT;if(a.next)f(a.kel);if(a.prev&&!a.prev.mati&&a.msk)f({z:a.msk.z,y:a.msk.y,h:a.prev.kel.h});return l}
/* ---------------- gambar dua babak sekaligus ---------------- */
const _p4=new THREE.Vector4,_q4=new THREE.Vector4,_pl=new THREE.Plane,_nr=new THREE.Vector3,_pt=new THREE.Vector3,_mv=new THREE.Matrix4;
/* potong bidang dekat tepat di pintu, supaya benda babak depan yang ada di sebelah sini tidak ikut */
function miring(n,p){_pl.setFromNormalAndCoplanarPoint(n,p).applyMatrix4(cam.matrixWorldInverse);_p4.set(_pl.normal.x,_pl.normal.y,_pl.normal.z,_pl.constant);const e=cam.projectionMatrix.elements;_q4.set((Math.sign(_p4.x)+e[8])/e[0],(Math.sign(_p4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);_p4.multiplyScalar(2/_p4.dot(_q4));e[2]=_p4.x;e[6]=_p4.y;e[10]=_p4.z+1;e[14]=_p4.w}
/* babak yang tidak digambar juga tidak dihitung letaknya */
function tampakC(c,v){c.G.visible=c.G.matrixWorldAutoUpdate=!!v}
function lukis(){let U=AKT,D=null,e=null;const a=AKT;
 const jarak=(c,p)=>{letak(p.z,p.y,c.JL,_mv).premultiply(c.G.matrix);_nr.set(-_mv.elements[8],0,-_mv.elements[10]).normalize();_pt.set(_mv.elements[12],_mv.elements[13],_mv.elements[14]);return _nr.dot(_kv.copy(cam.position).sub(_pt))};
 if(a.prev&&!a.prev.mati&&!a.lwt){if(jarak(a.prev,a.prev.kel)<-cam.near*1.7){U=a.prev;D=a;e=a.prev.kel}else{a.lwt=.001}}
 else if(a.next&&!a.next.mati&&a.next.siap){if(jarak(a,a.kel)<0){D=a.next;e=a.kel}}
 for(const c of CT)tampakC(c,0);tampakC(a,0);for(const c of CT)if(c.kel?.q)c.kel.q.visible=false;
 cam.updateMatrixWorld();const w=stage.clientWidth,h=stage.clientHeight,rp=()=>{ren.setScissorTest(false);ren.setViewport(0,0,w,h)};
 if(D){/* badan pemain yang sedang melewati pintu tetap utuh */const dkt=!run.M.kend&&Math.abs(P.z-(D===a?a.msk.z:e.z))<1.3,gs=U===a&&dkt?.75:0,wk=gs?1.4:1;W(0,e.z-gs,U.JL);e.q.position.x=WX;e.q.position.z=WZ;e.q.scale.set(wk,1,1);/* kotak layar yang ditutup pintu */let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,pn=0;_mv.elements&&jarak(U,e);for(const[p,q]of[[-1,0],[1,0],[1,1],[-1,1]]){_kv.set(p*e.w/2*wk,q*e.h,0).applyMatrix4(_mv).applyMatrix4(cam.matrixWorldInverse);if(_kv.z>-.3){pn=1;break}_kv.applyMatrix4(cam.projectionMatrix);x0=Math.min(x0,_kv.x);x1=Math.max(x1,_kv.x);y0=Math.min(y0,_kv.y);y1=Math.max(y1,_kv.y)}
  if(pn){x0=y0=-1;x1=y1=1}x0=cl(x0,-1,1);x1=cl(x1,-1,1);y0=cl(y0,-1,1);y1=cl(y1,-1,1);const X=Math.floor((x0*.5+.5)*w)-1,Y=Math.floor((y0*.5+.5)*h)-1,W2=Math.ceil((x1-x0)*.5*w)+3,H2=Math.ceil((y1-y0)*.5*h)+3;
  if(x1>x0&&y1>y0&&W2>4){const pm=cam.projectionMatrix.clone();if(D===a&&dkt)_pt.addScaledVector(_nr,-.75);miring(_nr,_pt);tampakC(D,1);pakaiSk(D.sk,D,D===a?run.gl:0);tandaV(D);ren.setScissorTest(true);ren.setScissor(X,Y,W2,H2);ren.autoClear=true;const s=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.render(scn,cam);ren.shadowMap.autoUpdate=s;tampakC(D,0);cam.projectionMatrix.copy(pm);ren.clearDepth();rp();
   tampakC(U,1);e.q.visible=true;pakaiSk(U.sk,U,U===a?run.gl:0);tandaV(U);ren.autoClear=false;/* di luar pintu dibersihkan oleh langit */if(U.sk.gelap)bersihLuar(X,Y,W2,H2,w,h);ren.clearDepth();ren.render(scn,cam);ren.autoClear=true;e.q.visible=false;return}}
 rp();tampakC(U,1);pakaiSk(U.sk,U,U===a?run.gl:0);tandaV(U);ren.autoClear=true;ren.render(scn,cam)}
/* di bawah tanah tidak ada kubah langit: isi warna di sekeliling pintu */
function bersihLuar(X,Y,W2,H2,w,h){ren.setScissorTest(true);for(const[x,y,p,q]of[[0,0,w,Y],[0,Y+H2,w,h-Y-H2],[0,Y,X,H2],[X+W2,Y,w-X-W2,H2]])if(p>0&&q>0){ren.setScissor(x,y,p,q);ren.clearColor()}ren.setScissorTest(false)}
function tandaV(c){const t=c===AKT?dn.tanda:c.dn?.tanda;if(!t)return;kamL(c);for(const q of t)q.visible=q.position.z<KL.z-(q.userData.m||3.2)}
/* ---------------- jam berjalan: satu waktu dari rumah sampai kantor ---------------- */
let jamA=0;
function jamKini(){const tw=run.rs.tw,L=run.L,n=run.sg.length;let s=0;for(let i=run.si;i<n;i++){const q=run.sg[i],m=(q.j==='nk'?L[q.i][2]:3)*tw;s+=m*(i===run.si?1-(run.pr||0):1)}const pd=run.par-(AKT.par||0)*(1-(run.pr||0)),lb=(run.dur-pd)*.9+run.telat;const bs=538-(run.lo|0);jamA=Math.max(jamA,bs+lb-s);return[jamA,bs+lb]}
