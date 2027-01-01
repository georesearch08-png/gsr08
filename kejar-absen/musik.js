"use strict";
/* ================= musik dan bunyi =================
   Semua alat musik disusun dari rumus di HP (tanpa berkas): kendang, bas, gitar, kecrek, suling, gambang.
   Tiap lagu punya pola kendang sendiri. Lapisan alatnya nambah menurut suasana dan sejauh mana pemain sudah jalan.
   Bunyi langkah dan kain dipicu tepat di gambar waktu kaki atau badan menyentuh bendanya. */
const IN={},LP={},RU={};let MF=null,mKini='home',lpK='';
const bufS=(d,f,sr=AC.sampleRate)=>{const n=d*sr|0,b=AC.createBuffer(1,n,sr),a=b.getChannelData(0);f(a,n,sr);return b};
const puncak=(a,v=.9)=>{let m=1e-6;for(const x of a)m=Math.max(m,Math.abs(x));for(let i=0;i<a.length;i++)a[i]*=v/m};
/* kulit kendang: beberapa nada selaput yang mereda sendiri-sendiri, tingginya bisa meluncur */
const kulit=(d,f0,f1,lj,M,nz,nr_)=>bufS(d,(a,n,sr)=>{const ph=M.map(()=>0);for(let i=0;i<n;i++){const t=i/sr,f=f1+(f0-f1)*Math.exp(-t*lj);let v=0;M.forEach(([r,g,e],j)=>{ph[j]+=TAU*f*r/sr;v+=Math.sin(ph[j])*g*Math.exp(-t*e)});a[i]=v+(R()*2-1)*nz*Math.exp(-t*nr_)}puncak(a)});
/* senar dipetik (Karplus-Strong) */
const senar=(f,d,tp,rd)=>bufS(d,(a,n,sr)=>{const N=Math.round(sr/f),b=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l+=((R()*2-1)-l)*tp;b[i]=l}let p=0;for(let i=0;i<n;i++){const q=(p+1)%N,v=b[p];a[i]=v;b[p]=(v*(1-rd)+b[q]*rd)*.9965;p=q}for(let i=0;i<n;i++)a[i]*=Math.min(1,(n-i)/(sr*.05));puncak(a)});
/* langkah: hentakan pendek ditambah ciri lantainya */
const langkahB=(hz,e,gr,ge,M=[])=>bufS(.16,(a,n,sr)=>{let l=0,ph=0;const q=M.map(()=>0),c=1-Math.exp(-TAU*hz/sr);for(let i=0;i<n;i++){const t=i/sr;l+=((R()*2-1)-l)*c;ph+=TAU*(70+60*Math.exp(-t*60))/sr;let v=l*2.4*Math.exp(-t*e)+Math.sin(ph)*.7*Math.exp(-t*48)+(R()*2-1)*gr*Math.exp(-Math.abs(t-.028)*ge);M.forEach(([f,g,x],j)=>{q[j]+=TAU*f/sr;v+=Math.sin(q[j])*g*Math.exp(-t*x)});a[i]=v}puncak(a)});
/* gaung ruangan: pantulan awal dari dinding, lalu ekor yang makin redup */
const gaung=(d,e,lp,A,k)=>{const sr=AC.sampleRate,n=d*sr|0,b=AC.createBuffer(2,n,sr);for(let c=0;c<2;c++){const a=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/sr;l+=((R()*2-1)-l)*lp;a[i]=l*k*Math.exp(-t*e)*Math.min(1,t/.012)}for(const[ms,g]of A){const j=(ms*(c?1.13:.94)/1000*sr)|0;if(j<n)a[j]+=g*(c?-1:1)}}return b};
const BANGUN=[
 ()=>{IN.D=kulit(.42,122,96,18,[[1,1,8],[2,.42,13],[3.1,.16,24]],.5,240)},
 ()=>{IN.u=kulit(.4,86,172,20,[[1,1,8.5],[2,.4,13]],.35,300)},
 ()=>{IN.t=kulit(.22,250,214,40,[[1,1,15],[1.59,.45,24],[2.14,.25,34]],.5,260);IN.T=kulit(.13,455,410,60,[[1,.8,36],[1.59,.7,42],[2.14,.5,50],[2.65,.35,60]],1.1,85)},
 ()=>{IN.k=kulit(.07,380,350,60,[[1,.6,70],[1.59,.5,80]],.9,120);IN.c=bufS(.12,(a,n,sr)=>{let p=0,w=0;for(let i=0;i<n;i++){const t=i/sr,x=R()*2-1,y=x-p;p=x;w=y-.4*w;a[i]=w*(Math.exp(-t*60)+.55*Math.exp(-Math.abs(t-.03)*90))+Math.sin(TAU*6400*t)*.3*Math.exp(-t*50)}puncak(a)})},
 /* bas: nada dasar tebal dengan beberapa nada atas yang cepat hilang, plus gesekan jari */
 ()=>{IN.bas=bufS(1,(a,n,sr)=>{const A=[1,.78,.46,.3,.17,.1,.06],E_=[3,3.8,5.5,8,12,17,24];let l=0;for(let i=0;i<n;i++){const t=i/sr;let v=0;for(let k=0;k<7;k++)v+=A[k]*Math.sin(TAU*110*(k+1)*t*(1+.00012*k*k))*Math.exp(-t*E_[k]);l+=((R()*2-1)-l)*.18;a[i]=(v+l*1.6*Math.exp(-t*130))*Math.min(1,t/.003)*Math.min(1,(1-t)/.06)}puncak(a)})},
 ()=>{IN.gtr=senar(220,1.0,.3,.47)},
 ()=>{IN.slg=bufS(1.5,(a,n,sr)=>{let ph=0,l=0,m=0;for(let i=0;i<n;i++){const t=i/sr,vb=Math.min(1,Math.max(0,t-.22)/.3),f=880*(1-.03*Math.exp(-t*38))*(1+.0075*vb*Math.sin(TAU*5.3*t));ph+=TAU*f/sr;const x=R()*2-1;l+=(x-l)*.35;m+=(l-m)*.08;a[i]=(Math.sin(ph)+.3*Math.sin(2*ph+.4)+.09*Math.sin(3*ph))*Math.min(1,t/.045)*(1+.12*vb*Math.sin(TAU*5.3*t+1))+(l-m)*(.22+.9*Math.exp(-t*30))*.6}puncak(a)})},
 ()=>{IN.gbg=kulit(.42,440,440,1,[[1,1,9],[3.93,.45,30],[9.2,.18,70]],.25,300)},
 /* gitar listrik: dua senar berjarak lima nada, dipecahkan supaya garang */
 ()=>{const A=senar(110,.7,.5,.42).getChannelData(0),B=senar(164.8,.7,.5,.42).getChannelData(0);IN.dis=bufS(.7,(a,n,sr)=>{let l=0,m=0;for(let i=0;i<n;i++){const x=Math.tanh((A[i]+.8*B[i])*6)*.7;l+=(x-l)*.34;m+=(l-m)*.34;a[i]=m*Math.min(1,(n-i)/(sr*.05))}puncak(a)})},
 ()=>{IN.gant=langkahB(2400,70,.25,60,[[1240,.5,30],[1890,.4,38],[3120,.25,50]])},
 /* klakson dua nada, decit ban, kambing, bebek */
 ()=>{IN.tin=bufS(.2,(a,n,sr)=>{let l=0;for(let i=0;i<n;i++){const t=i/sr,x=Math.tanh(3*Math.sin(TAU*440*t))+.8*Math.tanh(3*Math.sin(TAU*659.3*t));l+=(x-l)*.42;a[i]=l*Math.min(1,t/.008)*Math.min(1,(.2-t)/.04)}puncak(a)});
  IN.decit=bufS(.55,(a,n,sr)=>{let p=0,q=0,l=0;for(let i=0;i<n;i++){const t=i/sr,f=1240-420*t+60*Math.sin(t*61);p+=TAU*f/sr;q+=TAU*f*1.51/sr;const x=R()*2-1;l+=(x-l)*.5;a[i]=(Math.sin(p+l*1.9)*.7+Math.sin(q+l*2.3)*.4+(x-l)*.25)*Math.min(1,t/.03)*Math.pow(Math.max(0,1-t/.55),1.3)}puncak(a)})},
 ()=>{IN.mbek=bufS(.75,(a,n,sr)=>{let p=0;const r=Math.exp(-TAU*170/sr),F=[[720,1],[1250,.6]].map(([f,g])=>[2*r*Math.cos(TAU*f/sr),g,0,0]);for(let i=0;i<n;i++){const t=i/sr;p+=(330-60*t+26*Math.sin(TAU*9.5*t))/sr;p-=p|0;const e=(.35+.65*Math.pow(.5+.5*Math.sin(TAU*9.5*t),1.4))*Math.min(1,t/.05)*Math.min(1,(.75-t)/.16),x=(p*2-1)*e;let v=0;for(const q of F){const y=x+q[0]*q[2]-r*r*q[3];q[3]=q[2];q[2]=y;v+=y*q[1]}a[i]=v}puncak(a)});
  IN.kwek=bufS(.14,(a,n,sr)=>{let p=0;const r=Math.exp(-TAU*220/sr),k=2*r*Math.cos(TAU*1150/sr);let y1=0,y2=0;for(let i=0;i<n;i++){const t=i/sr;p+=(430-900*t)/sr;p-=p|0;const x=(p<.22?1:-.25)*Math.min(1,t/.008)*Math.exp(-t*17),y=x+k*y1-r*r*y2;y2=y1;y1=y;a[i]=y}puncak(a)})},
 /* alat musim hujan: suling Sunda, kacapi, gong */
 ()=>{IN.sls=bufS(2.2,(a,n,sr)=>{let ph=0,l=0,m=0;for(let i=0;i<n;i++){const t=i/sr,vb=Math.min(1,Math.max(0,t-.28)/.45),f=880*(1+.058*Math.exp(-t*30)-.02*Math.exp(-t*9))*(1+.0115*vb*Math.sin(TAU*5.1*t));ph+=TAU*f/sr;const x=R()*2-1;l+=(x-l)*.42;m+=(l-m)*.1;a[i]=(Math.sin(ph)+.16*Math.sin(2*ph+.5)+.2*Math.sin(3*ph)*Math.exp(-t*2.5))*Math.min(1,t/.06)*(1+.2*vb*Math.sin(TAU*5.1*t+.8))+(l-m)*(.42+.9*Math.exp(-t*22))}puncak(a)})},
 ()=>{IN.kcp=(()=>{const A=senar(220,1.7,.85,.16).getChannelData(0),B=senar(440,1.7,.9,.12).getChannelData(0);return bufS(1.7,(a,n,sr)=>{for(let i=0;i<n;i++)a[i]=(A[i]+.35*B[i]*Math.exp(-i/sr*5))*Math.min(1,(n-i)/(sr*.1));puncak(a)})})()},
 ()=>{IN.gong=kulit(2.6,98,96,3,[[1,1,1.3],[1.5,.35,2.2],[2.02,.4,2.4],[2.76,.2,4],[3.6,.12,6]],.06,60)},
 /* tanjidor: terompet, trombon, tuba, klarinet, bedug, tambur, simbal */
 ()=>{const tiup=(f0,d,N_,tr,nk,vb)=>bufS(d,(a,n,sr)=>{const ph=new Float32Array(N_);let l=0;for(let i=0;i<n;i++){const t=i/sr,e=Math.min(1,t/.035)*(.78+.22*Math.exp(-t*9))*Math.min(1,(d-t)/.05),f=f0*(1-.045*Math.exp(-t*55))*(1+vb*Math.min(1,Math.max(0,t-.2)/.25)*Math.sin(TAU*5.6*t));let v=0;for(let k=0;k<N_;k++){ph[k]+=TAU*f*(k+1)/sr;if(f0*(k+1)>sr*.42)break;v+=Math.sin(ph[k]+k*.3)*Math.pow(k+1,-tr)*Math.pow(e,1+k*.24)}const x=R()*2-1;l+=(x-l)*.3;a[i]=Math.tanh(v*1.15)*e+l*nk*Math.exp(-t*32)}puncak(a)});IN.trp=tiup(466.16,1.25,14,.62,.5,.006);IN.tbn=tiup(233.08,1.35,15,.78,.45,.004)},
 ()=>{IN.tba=bufS(.95,(a,n,sr)=>{const A=[1,.95,.7,.46,.28,.17,.1,.06],ph=A.map(()=>0);for(let i=0;i<n;i++){const t=i/sr,e=Math.min(1,t/.03)*Math.exp(-t*1.7)*Math.min(1,(.95-t)/.08);let v=0;A.forEach((g,k)=>{ph[k]+=TAU*116.54*(k+1)*(1-.03*Math.exp(-t*40))/sr;v+=Math.sin(ph[k])*g*Math.pow(e,1+k*.2)});a[i]=Math.tanh(v*.8)}puncak(a)});
  IN.klr=bufS(1.1,(a,n,sr)=>{const ph=[0,0,0,0,0,0];let l=0;for(let i=0;i<n;i++){const t=i/sr,e=Math.min(1,t/.045)*Math.min(1,(1.1-t)/.06),f=466.16*(1+.004*Math.min(1,t/.4)*Math.sin(TAU*5*t));let v=0;[1,3,5,7,2,9].forEach((h,k)=>{ph[k]+=TAU*f*h/sr;v+=Math.sin(ph[k])*[1,.52,.3,.16,.07,.09][k]});const x=R()*2-1;l+=(x-l)*.4;a[i]=v*e+l*.16*Math.exp(-t*18)}puncak(a)})},
 ()=>{IN.bdg=kulit(.55,128,82,22,[[1,1,7],[1.59,.5,12],[2.3,.25,18]],.3,180);IN.snr=bufS(.2,(a,n,sr)=>{let p=0,w=0,q=0;for(let i=0;i<n;i++){const t=i/sr,x=R()*2-1;w=.72*w+.28*(x-p);p=x;q+=TAU*(205+80*Math.exp(-t*60))/sr;a[i]=(x-w)*.75*Math.exp(-t*19)+Math.sin(q)*.7*Math.exp(-t*34)}puncak(a)});IN.smb=bufS(1.3,(a,n,sr)=>{const F=[2117,3093,3581,4421,5229,6323,7411,8803].map(f=>[f*(1+R()*.02),R()*6]);let p=0;for(let i=0;i<n;i++){const t=i/sr,x=R()*2-1;let v=(x-p)*.5;p=x;for(const q of F){q[1]+=TAU*q[0]/sr;v+=Math.sign(Math.sin(q[1]))*.13}a[i]=v*Math.exp(-t*3.6)*Math.min(1,t/.002)}puncak(a)})},
 ()=>{IN.siap=1},/* alat musik lengkap, lagunya sudah bisa mulai; bunyi lain menyusul */
 ()=>{IN.l_cor=langkahB(900,44,.28,120);IN.l_paving=langkahB(1700,60,.5,90);IN.l_ubin=langkahB(2600,90,.2,160,[[1850,.5,75],[2750,.3,95]])},
 ()=>{IN.l_baja=langkahB(1500,60,.15,150,[[610,.55,26],[930,.45,30],[1470,.35,38]]);IN.l_karet=langkahB(620,52,.12,140);IN.l_basah=langkahB(3200,30,1.1,34)},
 /* kain berkibar: angin yang putus-putus makin lambat */
 ()=>{IN.kain=bufS(.62,(a,n,sr)=>{let l=0,m=0,p=0;for(let i=0;i<n;i++){const t=i/sr;p+=TAU*(21-16*t)/sr;const x=R()*2-1;l+=(x-l)*.3;m+=(l-m)*.05;a[i]=(l-m)*Math.pow(Math.max(0,Math.sin(p)),3)*Math.exp(-t*5.2)+(l-m)*.25*Math.exp(-t*12)}puncak(a)})},
 /* hujan: cipratan, ketukan air di atap seng, angin, geledek */
 ()=>{IN.cip=bufS(.6,(a,n,sr)=>{let l=0,m=0,y1=0,y2=0;const D=[];for(let q=0;q<9;q++)D.push([.04+R()*.34,900+R()*1900,R()]);for(let i=0;i<n;i++){const t=i/sr,x=R()*2-1,c=.55*Math.exp(-t*9)+.06;l+=(x-l)*c;m+=(l-m)*.03;let v=(l-m)*1.5*Math.min(1,t/.008)*Math.exp(-t*8.5);for(const[t0,f,g]of D)if(t>t0)v+=Math.sin(TAU*(f*(t-t0)+f*2.2*(t-t0)*(t-t0)))*.22*g*Math.exp(-(t-t0)*46);a[i]=v}puncak(a)})},
 ()=>{const sr=22050,d=3.2;IN.seng=bufS(d,(a,n)=>{for(let q=0;q<520;q++){const t0=R()*n|0,f=[640,910,1330,1780,2450,3300][R()*6|0]*(1+(R()-.5)*.12),g=.08+Math.pow(R(),5),e=42+R()*60,m=.09*sr|0;for(let i=0;i<m;i++){const t=i/sr;a[(t0+i)%n]+=g*Math.exp(-t*e)*(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*1.63*t)+(R()-.5)*1.3*Math.exp(-t*500))}}puncak(a,.8)},sr)},
 ()=>{IN.angin=bufS(1.9,(a,n,sr)=>{let y1=0,y2=0;for(let i=0;i<n;i++){const t=i/sr,u=t/1.9,f=420+620*Math.sin(Math.PI*u)+120*Math.sin(t*9),r=.965,k=2*r*Math.cos(TAU*f/sr),x=R()*2-1,y=x+k*y1-r*r*y2;y2=y1;y1=y;a[i]=y*Math.pow(Math.sin(Math.PI*u),1.5)}puncak(a)},24000)},
 ()=>{IN.gntr=bufS(3.6,(a,n,sr)=>{let l=0,m=0,g=1,q=0;for(let i=0;i<n;i++){const t=i/sr;if(!(i%(sr*.07|0)))q=Math.pow(R(),1.6);g+=(q-g)*.0016;const x=R()*2-1,c=.03+.5*Math.exp(-t*16);l+=(x-l)*c;m+=(l-m)*.0045;a[i]=(l-m)*(2.2*Math.exp(-t*15)+(.35+1.5*g)*Math.min(1,t/.05)*Math.exp(-t*1.25)*2.6)*Math.min(1,(3.6-t)/.3)}for(let i=0;i<n;i++)a[i]=Math.tanh(a[i]*1.7);puncak(a)},22050)},
 /* bab akhir: jangkrik, ayam jago, detak jantung, napas, letusan */
 ()=>{const sr=22050,d=3;IN.jkr=bufS(d,(a,n)=>{for(const[f,r,ph,g]of[[4150,2.0,0,.8],[4620,2.667,.3,.5],[3870,1.667,.55,.35],[5150,3.333,.1,.25]])for(let i=0;i<n;i++){const t=i/sr,u=(t*r+ph)%1,c=u<.42?Math.pow(Math.max(0,Math.sin(Math.PI*((u/.42*5)%1))),2):0;a[i]+=Math.sin(TAU*f*t)*c*g*(.8+.2*Math.sin(t*2.1+f))}puncak(a,.8)},sr)},
 ()=>{IN.ayj=bufS(1.75,(a,n,sr)=>{const T_=[[0,.14,520,640],[.2,.16,690,760],[.42,.2,800,930],[.66,.98,960,600]];let p=0;for(let i=0;i<n;i++){const t=i/sr;let f=0,e=0;for(const[t0,d,a_,b]of T_)if(t>=t0&&t<t0+d){const u=(t-t0)/d;f=a_+(b-a_)*Math.pow(u,1.4)+22*Math.sin(t*78)*u;e=Math.min(1,u*9)*Math.min(1,(1-u)*5)}if(!e)continue;p+=f/sr;let v=0;for(let k=1;k<9;k++)v+=Math.sin(TAU*p*k)*[0,.7,1,.8,.5,.34,.2,.12,.07][k];a[i]=Math.tanh(v*(1+.3*Math.sin(t*310)))*e}puncak(a)},24000)},
 ()=>{IN.jtg=bufS(.5,(a,n,sr)=>{for(const[t0,g,f]of[[0,1,92],[.19,.72,112]]){let p=0;for(let i=t0*sr|0;i<n;i++){const t=i/sr-t0;p+=TAU*(f+70*Math.exp(-t*38))/sr;a[i]+=(Math.sin(p)+.55*Math.sin(2*p)+.25*Math.sin(3*p))*g*Math.min(1,t/.006)*Math.exp(-t*19)}}puncak(a)});IN.npas=bufS(.58,(a,n,sr)=>{let y1=0,y2=0,l=0;for(let i=0;i<n;i++){const t=i/sr,u=t/.58,f=u<.45?1500+900*u:1300-500*u,r=.94,k=2*r*Math.cos(TAU*f/sr),x=R()*2-1,y=x+k*y1-r*r*y2;y2=y1;y1=y;a[i]=y*(u<.42?Math.sin(Math.PI*u/.42)*.6:u>.5?Math.sin(Math.PI*(u-.5)/.5):0)}puncak(a)},24000)},
 ()=>{IN.dor=bufS(1.1,(a,n,sr)=>{let l=0,p=0;for(let i=0;i<n;i++){const t=i/sr,x=R()*2-1;l+=(x-l)*(.06+.8*Math.exp(-t*40));p+=TAU*(60+150*Math.exp(-t*30))/sr;a[i]=Math.tanh((l*2.4*Math.exp(-t*9)+Math.sin(p)*Math.exp(-t*12)+(R()<.004?x*1.6:0)*Math.exp(-t*3)*Math.min(1,t/.08))*1.6)}puncak(a)},24000)},
 ()=>{IN.kring=bufS(1.1,(a,n,sr)=>{for(let i=0;i<n;i++){const t=i/sr,g=Math.exp(-((t*27)%1)*3.2);a[i]=(Math.sin(TAU*2090*t)+.8*Math.sin(TAU*2637*t)+.35*Math.sin(TAU*5270*t))*g*Math.min(1,(1.1-t)/.12)}puncak(a)})},
 /* riuh orang: belasan suara samar yang bergumam dengan irama masing-masing */
 ...[0,1,2,3,4,5].map(u=>()=>{const n=64000,sr=16000,a=RU.a||(RU.a=new Float32Array(n));for(let j=0;j<2;j++){const f0=rnd(105,255),sy=Math.round(rnd(3,5.4)*4)/4,f1=Math.round(rnd(420,760)),p0=R()*6;let ph=0,y1=0,y2=0;const r=Math.exp(-TAU*130/sr),k=2*r*Math.cos(TAU*f1/sr);for(let i=0;i<n;i++){const t=i/sr;ph+=f0*(1+.07*Math.sin(TAU*sy*.25*t+p0))/sr;ph-=ph|0;const e=Math.pow(Math.max(0,Math.sin(TAU*sy*t+p0)),1.6)*(.5+.5*Math.sin(TAU*.5*t+p0*2)),x=(ph<.12?1:-.12)*e,y=x+k*y1-r*r*y2;y2=y1;y1=y;a[i]+=y}}if(u===5)IN.riuh=bufS(4,b=>{b.set(a);puncak(b,.8);RU.a=null},sr)}),
 ()=>{RU.b={gang:gaung(.34,13,.5,[[11,.42],[19,-.36],[31,.26],[44,-.18]],.5),peron:gaung(HEMAT?.8:1.5,3.6,.34,[[23,.3],[41,-.26],[67,.2]],.55),kabin:gaung(.2,24,.24,[[5,.5],[9,-.42],[14,.3]],.6),lobi:gaung(HEMAT?.9:1.9,2.9,.42,[[29,.28],[53,-.24],[88,.2]],.5)};ruang(ruKini||'luar',1)}];
function siapMusik(){MF=AC.createBiquadFilter();MF.type='lowpass';MF.frequency.value=19000;for(const k of['kd','bs','gt','kc','sl','gb','lg','kp']){LP[k]=AC.createGain();LP[k].gain.value=0;LP[k].connect(MG)}RU.in=AC.createGain();RU.in.gain.value=1;FG.connect(RU.in);RU.m=AC.createGain();RU.m.gain.value=.16;MG.connect(RU.m);RU.m.connect(RU.in);
 const A=BANGUN.slice(),j=()=>{if(!A.length||!AC)return;try{A.shift()()}catch(e){console.error(e)}setTimeout(j,12)};j();return MF}
/* mainkan contoh bunyi: t waktu, v keras, r tinggi nada, o keluaran, d lama */
function main_(b,t,v,r=1,o=FG,d=0){if(!b||!AC||!S.snd)return null;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(o);s.start(t);if(d){g.gain.setValueAtTime(v,t+Math.max(.02,d-.06));g.gain.exponentialRampToValueAtTime(.0008,t+d+.03);s.stop(t+d+.05)}return s}
/* keluaran di kiri atau kanan: x -1..1 */
const sisiB=x=>{if(!AC?.createStereoPanner)return FG;const p=AC.createStereoPanner();p.pan.value=cl(x,-1,1);p.connect(FG);return p};
/* ---------------- ruangan ---------------- */
let ruKini='';const RUK={luar:0,gang:.34,peron:.42,kabin:.5,lobi:.6};
function ruang(k,paksa){if(!AC||!RU.in||k===ruKini&&!paksa)return;ruKini=k;const t=AC.currentTime;if(!RU.b)return;for(const n in RU.b)if(RU[n]){const q=RU[n];q.g.gain.setTargetAtTime(n===k?RUK[k]:0,t,.16);clearTimeout(q.m);if(n!==k&&q.on)q.m=setTimeout(()=>{if(ruKini!==n){try{RU.in.disconnect(q.c)}catch{}q.on=0}},1400)}
 if(!RUK[k])return;if(!RU[k]){const c=AC.createConvolver(),g=AC.createGain();c.normalize=true;c.buffer=RU.b[k];g.gain.value=0;c.connect(g);g.connect(RU.ke);RU[k]={c,g,on:0,m:0}}const q=RU[k];if(!q.on){RU.in.connect(q.c);q.on=1}q.g.gain.setTargetAtTime(RUK[k],t,.16)}
const ruangKini=()=>st==='home'||st==='hasil'||st==='muat'?'luar':run.M?.kend?'luar':run.c==='kabin'?'kabin':run.k==='absen'?'lobi':run.k==='akt'||run.k==='jak'?(run.tema==='gang'||run.tema==='kali'?'gang':'luar'):'peron';
/* ---------------- lagu ---------------- */
/* k: pola kendang 16 ketuk. D dung, u dut (meluncur naik), T tak, t tung, k ket. f: isian tiap bar keempat.
   bs: bas, angka setengah nada dari akor. gt: gitar, 1 petik akor, 2 satu senar. */
const _=null,PK=s=>[...s];
const SONG={
 home:{b:104,r:110,sw:.16,ch:[0,0,5,7],k:PK('D..kT..kD.uDT.kk'),f:PK('D..kT.uDuuTTt.tT'),bs:[0,_,_,0,_,_,7,_,0,_,_,12,10,_,7,_],gt:[_,_,1,_,_,_,1,_,_,_,1,_,_,_,1,2],ld:[12,_,15,17,_,19,17,15,12,_,10,12,_,_,7,_, 12,_,15,17,19,_,22,19,17,_,15,17,15,12,_,_]},
 van:{rg:[0,_,0,_,_,0,_,3,_,_,0,_,5,_,3,_, 0,_,0,_,_,0,_,3,_,5,_,7,_,5,3,_],b:126,r:123.5,sw:.06,ch:[0,5,0,7],k:PK('DukTkuDkTkDuTkTT'),f:PK('DuDuTTDuDuTTttTT'),bs:[0,_,0,_,7,_,0,_,0,_,0,7,_,10,7,_],gt:[_,_,1,_,_,1,_,_,_,_,1,_,_,1,_,2],ld:[12,12,_,15,_,17,15,_,19,_,17,15,12,_,10,_, 7,_,10,12,_,15,12,_,17,15,12,_,10,12,_,_]},
 tj:{rg:[0,0,_,0,0,_,3,_,0,0,_,0,5,_,3,_, 0,0,_,0,0,_,3,_,7,_,5,_,3,_,0,_],b:134,r:98,sw:0,ch:[0,0,3,5],k:PK('D.kTD.uTD.kTDuTu'),f:PK('D.kTDuTuttTTDDTT'),bs:[0,0,_,0,_,0,7,_,0,0,_,0,_,10,12,_],gt:[1,_,_,1,_,_,1,_,1,_,_,1,_,2,1,_],ld:[19,_,17,15,_,12,15,_,17,_,19,22,_,19,17,_, 24,_,22,19,_,17,19,_,15,17,15,12,_,10,12,_]},
 krl:{rg:[0,_,_,0,_,0,_,_,0,_,_,3,_,5,_,_, 0,_,_,0,_,0,_,_,7,_,5,_,3,_,_,_],b:116,r:110,sw:.1,ch:[0,3,5,7],k:PK('D..TkkD.uD.TkkTu'),f:PK('D..TkkDuDuTTkkTT'),bs:[0,_,_,7,_,_,0,_,_,0,_,7,_,_,10,_],gt:[2,_,2,_,1,_,2,_,2,_,2,_,1,_,2,_],ld:[15,_,12,_,15,17,_,12,_,10,12,_,7,_,_,_, 15,_,17,_,19,17,_,15,_,12,10,_,12,_,_,_]},
 mrt:{rg:[0,_,_,_,0,_,3,_,_,_,0,_,_,_,5,_, 0,_,_,_,0,_,3,_,7,_,_,5,_,_,3,_],b:112,r:130.8,sw:0,ch:[0,7,5,5],k:PK('D...T...D.uDT..k'),f:PK('D...T.kkDu.DTtTT'),bs:[0,_,_,_,0,_,_,7,_,_,0,_,12,_,_,7],gt:[2,_,_,2,_,_,2,_,_,2,_,_,2,_,2,_],ld:[12,_,_,19,_,_,17,_,15,_,_,12,_,_,10,_, 12,_,_,19,_,_,22,_,24,_,_,19,_,_,17,_]},
 lrt:{rg:[0,_,_,0,_,_,3,_,0,_,_,5,_,_,3,_, 0,_,_,0,_,_,3,_,7,_,_,5,_,3,_,_],b:96,r:116.5,sw:.14,ch:[0,5,3,7],k:PK('D..tT..tDu.tT.tk'),f:PK('D..tT..tDuDutTtT'),bs:[0,_,_,0,_,_,7,_,0,_,_,0,_,_,10,7],gt:[1,_,_,1,_,_,1,_,_,1,_,_,1,_,2,_],ld:[19,_,_,17,15,_,17,_,_,12,_,_,15,_,_,_, 17,_,_,19,22,_,19,_,_,17,15,_,12,_,_,_]}
};
/* koplo kencang buat bab jalanan: kl = klakson yang ikut nada lagu */
SONG.koplo={b:150,r:123.5,sw:.03,ch:[0,0,5,7],k:PK('DtkTutkTDtuTutTT'),f:PK('TTtTDDtTDuDuTTTT'),bs:[0,_,0,7,_,0,_,7,0,_,0,12,_,10,7,_],gt:[_,_,1,_,_,_,1,_,_,_,1,_,_,1,1,_],kl:[_,_,_,_,_,_,_,_,_,_,_,_,0,_,0,_, _,_,_,_,_,_,_,_,0,_,_,0,_,_,0,_],ld:[12,_,12,15,_,17,_,15,12,_,10,12,_,_,7,_, 17,_,17,19,_,22,_,19,17,15,17,_,15,12,_,_]};
/* musim hujan: laras degung, pelan. kp = petikan kacapi, su = suling Sunda, tr = akor terang, gg = gong tiap empat bar */
SONG.hujan={b:86,r:110,sw:.06,su:1,pj:8,tr:[0,4,7],gg:1,ch:[0,0,5,0],k:PK('D.....t.u..tD.k.'),f:PK('D..tu.t.DuT.TtT.'),bs:[0,_,_,_,_,_,7,_,0,_,_,_,_,_,-1,_],gt:[_,_,_,_,1,_,_,_,_,_,_,_,1,_,_,_],
 kp:[0,7,12,16,19,16,12,7, 0,7,11,16,19,23,19,16, 0,7,12,17,19,17,12,7, -1,7,11,16,19,16,11,7],ld:[19,_,_,_,_,23,24,_,23,_,_,_,19,_,_,_, 17,_,16,_,_,_,12,_,16,_,_,_,_,_,_,_]};
SONG.angin={...SONG.hujan,b:102,k:PK('D..tu.T.D.utT.kk'),f:PK('D.utTuT.DuTtTuTT'),bs:[0,_,_,0,_,_,7,_,0,_,_,0,_,12,7,_],ld:[24,_,23,_,19,_,_,_,23,_,24,_,_,28,_,_, 24,_,23,_,19,_,17,_,16,_,_,_,12,_,_,_]};
SONG.badai={b:116,r:98,sw:.04,su:1,pj:6,ch:[0,0,-4,-2],gg:1,k:PK('D.uTD.uTDkuTDuTT'),f:PK('DuTTDuTTtuTtTTTT'),bs:[0,_,0,_,0,_,7,_,0,_,0,_,10,_,7,_],gt:[_,_,1,_,_,_,1,_,_,_,1,_,_,_,1,_],rg:[0,_,0,_,0,0,_,0,0,_,0,_,3,_,1,_, 0,_,0,_,0,0,_,0,7,_,5,_,3,_,1,_],
 kp:[0,7,12,15,19,15,12,7, 0,7,12,15,19,20,19,15, 0,7,12,15,19,15,12,7, 1,7,12,15,19,15,12,7],ld:[19,_,_,_,20,_,19,_,15,_,_,_,12,_,13,_, 15,_,_,_,19,_,24,_,_,_,20,_,19,_,_,_]};
/* tanjidor Betawi: barisan terompet, trombon, tuba, klarinet, bedug dan tambur. kt = ganti nama pukulan, ld2 = klarinet */
const KTJ={D:'bdg',u:'bdg',T:'snr',k:'snr',t:'smb'},KVJ={D:.85,u:.85,T:.42,k:.2,t:.16};
SONG.tanjidor={b:122,r:116.54,sw:.05,pj:6,tr:[0,4,7],kt:KTJ,kv:KVJ,bi:'tba',gi:'tbn',li:'trp',ch:[0,5,0,0],k:PK('u.kkT.k.D.kkTkTk'),f:PK('u.T.TkTkD.TTT.T.'),bs:[0,_,_,_,-5,_,_,_,0,_,_,_,-5,_,-3,-1],gt:[_,_,1,_,_,_,1,_,_,_,1,_,_,_,1,_],
 ld:[7,_,7,9,12,_,_,_,9,_,7,_,4,_,_,_, 5,_,5,7,9,_,_,_,7,_,5,_,2,_,_,_, 4,_,5,7,12,_,14,_,16,_,14,12,9,_,_,_, 7,_,9,7,5,_,4,_,2,_,7,_,0,_,_,_],
 ld2:[12,_,12,12,16,_,_,_,12,_,12,_,7,_,_,_, 9,_,9,12,14,_,_,_,12,_,9,_,5,_,_,_, 7,_,9,12,16,_,17,_,19,_,17,16,12,_,_,_, 12,_,12,12,9,_,7,_,5,_,11,_,4,_,_,_]};
SONG.subuh={...SONG.tanjidor,b:94,k:PK('D.......k.k.D...'),f:PK('D...k...D.k.T.k.'),gt:[_,_,_,_,1,_,_,_,_,_,_,_,1,_,_,_]};
SONG.kejar={...SONG.tanjidor,b:142,ch:[0,5,7,0],k:PK('D.TkTkTkDkTkTkTT'),f:PK('u.TTTkTTDTTTTTTT'),ld:[12,_,12,_,14,16,_,14,12,_,9,_,7,_,9,_, 9,_,9,_,12,14,_,12,9,_,7,_,5,_,7,_, 11,_,11,_,14,16,_,14,11,_,9,_,7,_,9,11, 12,_,16,_,14,_,12,_,7,_,9,11,12,_,_,_]};
const laguKini=()=>run.lvl>=16&&run.lvl<20?[['subuh','subuh','tanjidor','tanjidor','tanjidor'][Math.min(4,run.si|0)],'tanjidor',(run.si|0)<2?'subuh':'kejar',['subuh','tanjidor','tanjidor','kejar','kejar','kejar'][Math.min(5,run.si|0)]][run.lvl-16]:run.lvl>=12&&run.lvl<16?['hujan','angin','hujan','badai'][run.lvl-12]:run.rs.kp&&(run.k==='tj'||run.k==='jak'||run.k==='akt')&&run.s?.j==='nk'?'koplo':{krl:'krl',mrt:'mrt',lrt:'lrt',tj:'tj',jak:'van',akt:'van',absen:'tj'}[run.k];
const KRS={D:.6,u:.58,t:.5,T:.6,k:.27},ACC=[1,.72,.85,.75,.95,.72,.85,.75,1,.72,.85,.75,.95,.72,.88,.8];
/* alat musik mana yang bunyi sekarang. Berangkat pertama cuma kendang dan bas, sisanya masuk satu-satu */
function lapisan(){const l=run?.lvl,hs=st==='home'||st==='hasil';let a={kd:1,bs:1,gt:1,kc:.8,sl:1,gb:.7,lg:0};if(!hs&&l!=null&&l<4){const s=run.si|0,ab=run.k==='absen';a=[{kd:1,bs:1,kc:s>1?.8:0,gt:0,sl:ab?1:0,gb:0,lg:0},{kd:1,bs:1,gt:1,kc:s>1?.8:0,sl:ab?1:0,gb:0,lg:0},{kd:1,bs:1,gt:1,kc:.8,sl:s>0?1:0,gb:0,lg:0},{kd:1,bs:1,gt:1,kc:.8,sl:1,gb:s>1?.8:0,lg:0}][l]}
 /* gitar listrik masuk; waktu gelap lagunya tinggal bas dan rel waktu gelap */
 if(!hs&&l>=4&&l<8){const ab=run.k==='absen';a={kd:1,bs:1,gt:1,kc:.8,lg:1,sl:ab||l>4&&run.si%2===0?1:0,gb:l>5?.8:0};if(run.glt>.5)a={...a,kd:.55,gt:0,lg:0,sl:0,kc:0,gb:1}}
 if(!hs&&l>=8&&l<12){const jr=mKini==='koplo';a={kd:1,bs:1,gt:1,kc:1,sl:1,gb:jr?.9:0,lg:jr?1:0}}
 /* musim hujan: di awal cuma kacapi, suling dan hujannya; kendang balik waktu sudah di jalan */
 if(!hs&&l>=12&&l<16){const nk=run.s?.j==='nk',aw=(run.si|0)===0;a={kp:1,sl:1,kd:aw&&l<14?0:1,bs:aw&&l<14?0:1,gt:nk?.8:0,kc:l===13||l===15?.7:0,gb:0,lg:l===15?nk?1:.7:0}}
 /* bab akhir: tanjidor masuk satu-satu; menjelang mesin absen semuanya hening */
 if(!hs&&l>=16){const s_=run.si|0,sb=mKini==='subuh';a={kd:sb?.6:1,bs:1,gt:sb&&!s_?0:.9,gb:1,sl:sb&&!s_?0:1,kc:0,lg:0};if(akK>.04||st==='selesai')for(const n in a)a[n]=0}
 if(hs)a={...a,kd:.8,gb:.8};if(run?.kombo>4&&!a.kc)a.kc=.7;return a}
/* mesin mengalah sama musik di jalanan; pas sirene lewat, mesin dan musik sama-sama mengalah */
const mesinK=()=>musimHujan()?.34:diJalan()&&mKini==='koplo'?.55:1;let srS=0;
function kalahSirene(k){if(!AC||!ED||!S.snd)return;const t=AC.currentTime,a=mesinK();srS=t+1.3;for(const[g,x,y]of[[ED.gain,a*lerp(.6,.22,k),a],[MG.gain,.62*lerp(.9,.55,k),.62]]){g.cancelScheduledValues(t);g.setTargetAtTime(x,t,.14);g.setTargetAtTime(y,t+1.3,.45)}}
function aturMusik(){const a=lapisan(),k=Object.values(a).join()+mesinK()+(WK<.8?'p':'');if(k!==lpK){lpK=k;const t=AC.currentTime;if(t>=srS)ED.gain.setTargetAtTime(mesinK(),t,.3);for(const n in a)LP[n].gain.setTargetAtTime(a[n],t,.35);MF.frequency.setTargetAtTime(WK<.8?620:19000,t,WK<.8?.05:.25)}ruang(ruangKini())}
function seq(){
 if(!AC)return;if(!S.snd||document.hidden||tirai||!IN.siap){mNext=AC.currentTime+.1;return}
 aturMusik();if(mNext<AC.currentTime-.5)mNext=AC.currentTime+.05;
 while(mNext<AC.currentTime+.22){
  const i=mStep%16;if(!i&&mKini!==mSong){mKini=mSong;mStep=0;main_(IN.c,mNext,.7,.55,LP.kd)}
  const s=SONG[mKini]||SONG.home,q4=60/s.b/4/(mCepat?1.18:st==='lari'&&(P.ngebut>0||run.gas>0)?1.1:1),bar=mStep/16|0,ch=s.ch[bar%4],t=mNext+(i%2?q4*s.sw:0),h=()=>1+(R()-.5)*.02,g=ACC[i]*(.94+R()*.12),a=lapisan();
  const kd=(bar%4===3?s.f:s.k)[i],ki=s.kt?.[kd]||kd;if(IN[ki])main_(IN[ki],t,(s.kv||KRS)[kd]*g,h(),LP.kd);if(s.kt&&kd==='u')main_(IN.smb,t,.17,1,LP.kd);
  if((i===0||i===8)&&st==='lari'&&run.c==='kabin'&&!run.turun&&(dn?.laju??1)>.25)jegleg((run.k==='krl'?1:.5)*(run.lvl>3?1.15:.9),t);
  if(a.lg&&s.rg){const n=s.rg[i+16*(bar%2)];if(n!=null)main_(IN.dis,t,(a.lg>.9?.2:.16)*g,N(s.r,ch+n)/110,LP.lg,q4*(s.rg[(i+16*(bar%2)+1)%32]==null?1.9:.9))}
  if(s.kl){const n=s.kl[i+16*(bar%2)];if(n!=null)main_(IN.tin,t,.2,N(s.r*4,ch+n)/440,LP.lg)}
  if(a.bs){const n=s.bs[i];if(n!=null)main_(IN[s.bi||'bas'],t,.42*g,N(s.r,ch+n)/(s.bi?116.54:110),LP.bs,q4*2.6)}
  if(a.gt){const q=s.gt[i];if(q===1)(s.tr||[0,3,7]).forEach((n,j)=>main_(IN[s.gi||'gtr'],t+j*.011,(s.gi?.13:.25)*g,N(s.r*2,ch+n)/(s.gi?233.08:220),LP.gt,q4*1.5));else if(q===2)main_(IN.gtr,t,.31*g,N(s.r*2,ch+[7,12,10,15][(i/2|0)%4])/220,LP.gt,q4*2.4)}
  if(a.kp&&s.kp){const n=s.kp[mStep%32];if(n!=null)main_(IN.kcp,t,.3*g,N(s.r*2,ch+n)/220,LP.kp,q4*5)}if(s.gg&&!i&&bar%4===0)main_(IN.gong,t,.34,N(s.r,ch)/98*.98,LP.kp);
  if(a.kc&&i%2===0)main_(IN.c,t,(i%8===4?.55:.3)*g,h()*(i%4?1.06:.96),LP.kc);
  if(s.ld2&&a.gb&&bar%8>3){const n=s.ld2[mStep%64];if(n!=null){let d=1;while(d<6&&s.ld2[(mStep+d)%64]==null)d++;main_(IN.klr,t,.13,N(s.r*4,n)/466.16,LP.gb,q4*(d-.15))}}
  const NL=s.ld.length,l=s.ld[mStep%NL];if(l!=null&&(bar%8<6||NL>32)){let d=1;while(d<(s.pj||4)&&s.ld[(mStep+d)%NL]==null)d++;if(s.li){if(a.sl)main_(IN[s.li],t,.2*(.9+.1*g),N(s.r*4,l)/466.16,LP.sl,q4*(d-.12))}else{if(a.sl)main_(s.su?IN.sls:IN.slg,t,s.su?.2:.16,N(s.r*4,l)/880,LP.sl,q4*(d+.1));if(a.gb)main_(IN.gbg,t,.24*g,N(s.r*2,l)/440,LP.gb)}}
  mStep++;mNext+=q4;
 }
}
/* ---------------- langkah kaki: tepat waktu telapak menyentuh lantai ---------------- */
const NPK={mlari:[0,.5],flari:[0,.476],mcepat:[.35,.86],fcepat:[.18,.66],mjalan:[.02,.52],fjalan:[.02,.52]};
const lantaiK=()=>run.hujan?'basah':run.c==='kabin'||run.M.kend?'karet':run.k==='tj'?'baja':run.k==='akt'||run.k==='jak'?(run.tema==='gang'||run.tema==='kali'?'cor':'paving'):run.s?.j==='nk'?'cor':'ubin';
let npF=0,npS=1;
function napak(o,p0){const c=o.kl,K=NPK[o.s+o.nm];if(!K||!c||P.y>.02||!(st==='lari'||st==='kejar'||st==='turun'))return;const f=(o.t/c.d%1+1)%1;if(K.some(k=>p0<=f?k>p0&&k<=f:k>p0||k<=f)){npS=-npS;if(AC&&IN.siap)main_(IN['l_'+lantaiK()],AC.currentTime,.15+R()*.05,.93+R()*.14,sisiB(npS*.16))}}
/* riuh peron dan kicau pagi */
let rhS=null,kcT=2;
let jkS=null,ajT=3;
/* subuh: jangkrik dan ayam jago, makin terang makin hilang */
function subuhBunyi(dt){const on=diAkhir()&&AKT?.sk?.fj&&fajarKini()<.6&&run.c!=='kabin'&&st==='lari'?(run.M?.kend?.055:.15):0;if(!jkS&&on&&IN.jkr){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=IN.jkr;s.loop=true;g.gain.value=0;s.connect(g);g.connect(FG);s.start();jkS={g,v:0}}if(jkS&&jkS.v!==on){jkS.v=on;jkS.g.gain.setTargetAtTime(on,AC.currentTime,.6)}if(on&&(ajT-=dt)<0){ajT=rnd(6,13);main_(IN.ayj,AC.currentTime,rnd(.1,.2),rnd(.9,1.12),sisiB(rnd(-.85,.85)))}}
function suasanaBunyi(dt){if(!AC||!IN.siap||!S.snd)return;subuhBunyi(dt);const on=st==='lari'&&(run.s?.j==='st'&&!['akt','jak'].includes(run.k)||run.c==='kabin')?(run.c==='kabin'?.1:.17)*(run.lvl>1?1.5:1):0;if(on&&!rhS&&IN.riuh){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=IN.riuh;s.loop=true;g.gain.value=0;s.connect(g);g.connect(FG);s.start();rhS={g,v:-1}}if(rhS&&rhS.v!==on){rhS.v=on;rhS.g.gain.setTargetAtTime(on,AC.currentTime,.5)}
 if(st==='lari'&&run.s?.j==='st'&&['akt','jak'].includes(run.k)&&!run.hujan&&(kcT-=dt)<0){kcT=rnd(.9,2.8);const o=sisiB(rnd(-.9,.9)),f=rnd(2900,4300),n=2+R()*3|0;for(let i=0;i<n;i++)tone(f*(1+R()*.1),.055,'sine',.028,f*rnd(.72,1.3),AC.currentTime+i*rnd(.07,.1),o)}}
