"use strict";
/* Peta rute: bentuk jalur KRL, MRT, LRT dan TransJakarta yang sebenarnya, satuan 10 m.
   rute[i] = [kira-kira?, km, x, z, x, z, ...]. Garis putus-putus = lintasan perkiraan. */
let PT=null;
const muatPeta=()=>fetch('peta.json?v=b040ce45').then(r=>r.ok?r.json():null).then(d=>{PT=d}).catch(()=>{});
const ruteP=(id,i)=>PT?.rute[PT.jalan[id]?.[i]];
function petaKm(id,i){if(!PT)return '';const L=PT.jalan[id]||[],k=i==null?L.slice(0,-1).reduce((a,j)=>a+PT.rute[j][1],0):ruteP(id,i)?.[1]||0;return k.toFixed(k<10?1:0).replace('.',',')}
function ukurPeta(c){const r=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(w&&(c.width!==Math.round(w*r)||c.height!==Math.round(h*r))){c.width=Math.round(w*r);c.height=Math.round(h*r)}}
function gambarPeta(c,id,akt,t){
 const x=c.getContext('2d'),W_=c.width,H=c.height,r=W_/(c.clientWidth||W_);if(!W_)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W_,H);x.fillStyle='#eaf0ef';x.beginPath();x.roundRect(0,0,W_,H,18*r);x.fill();if(!PT)return;x.save();x.clip();
 const J=PT.jalan[id],kt=J[J.length-1],Lg=RT[S.o][S.d],seg=Lg.map((l,i)=>({m:l[0],n:l[1],a:PT.rute[J[i]]})),fok=akt>=0?[seg[akt]]:seg;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const s of fok)for(let i=2;i<s.a.length;i+=2){x0=Math.min(x0,s.a[i]);x1=Math.max(x1,s.a[i]);y0=Math.min(y0,s.a[i+1]);y1=Math.max(y1,s.a[i+1])}
 const mn=akt>=0?90:300,cx=(x0+x1)/2,cy=(y0+y1)/2,bw=Math.max(mn,x1-x0),bh=Math.max(mn,y1-y0),px=54*r,py=44*r,k=Math.min((W_-px*2)/bw,(H-py*2)/bh),X=v=>W_/2+(v-cx)*k,Y=v=>H/2+(v-cy)*k;
 x.lineCap=x.lineJoin='round';const gr=(a,o,w,c2,d,q=1)=>{x.setLineDash(d||[]);x.strokeStyle=c2;x.lineWidth=w*r;x.beginPath();let L=0,T=0;if(q<1){for(let i=o+2;i<a.length;i+=2)L+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);L*=q}let p=[a[o],a[o+1]];x.moveTo(X(p[0]),Y(p[1]));for(let i=o+2;i<a.length;i+=2){const l=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);if(q<1&&T+l>=L){const f=l?(L-T)/l:0;p=[a[i-2]+(a[i]-a[i-2])*f,a[i-1]+(a[i+1]-a[i-1])*f];x.lineTo(X(p[0]),Y(p[1]));break}T+=l;p=[a[i],a[i+1]];x.lineTo(X(p[0]),Y(p[1]))}x.stroke();x.setLineDash([]);return p};
 for(const l of PT.latar)gr(l,1,l[0]==='tj'?1.4:2.6,l[0]==='tj'?'#d3dfde':'#bccccb');
 const wr=m=>m==='akt'?'#23713a':MODE[m].c;seg.forEach((s,i)=>gr(s.a,2,akt>=0&&i!==akt?3:5,akt>=0&&i!==akt?wr(s.m)+'66':wr(s.m),s.a[0]?[2*r,9*r]:null));
 let p;if(akt>=0)p=gr(seg[akt].a,2,8,wr(seg[akt].m),seg[akt].a[0]?[2*r,11*r]:null,cl(t,0,1));else{const n=seg.length,q=cl(t,0,1)*n,i=Math.min(n-1,q|0);p=gr(seg[i].a,2,5,wr(seg[i].m),seg[i].a[0]?[2*r,9*r]:null,q-i)}
 const bk=[],tl=(tx_,a,b,f=13)=>{x.font=`800 ${f*r}px "Plus Jakarta Sans",sans-serif`;const w=x.measureText(tx_).width+12*r,h=(f+8)*r;let A=cl(X(a)-w/2,6*r,W_-w-6*r);for(const B of [Y(b)-h-11*r,Y(b)+11*r,Y(b)-h*2-13*r,Y(b)+h+13*r]){if(B<4*r||B+h>H-4*r||bk.some(q=>A<q[0]+q[2]&&A+w>q[0]&&B<q[1]+q[3]&&B+h>q[1]))continue;bk.push([A,B,w,h]);x.fillStyle='#ffffff';x.beginPath();x.roundRect(A,B,w,h,6*r);x.fill();x.fillStyle='#10323c';x.textBaseline='middle';x.fillText(tx_,A+6*r,B+h/2+r*.5);break}};
 const ttk=(a,b)=>{x.fillStyle='#fff';x.strokeStyle='#10323c';x.lineWidth=3*r;x.beginPath();x.arc(X(a),Y(b),5*r,0,7);x.fill();x.stroke()},aw=s=>[s.a[2],s.a[3]],ak=s=>[s.a[s.a.length-2],s.a[s.a.length-1]];
 if(akt>=0){const s=seg[akt];ttk(...aw(s));ttk(...ak(s));tl(s.n,...ak(s),15);tl(akt?HALTE[s.m+'|'+seg[akt-1].n]||seg[akt-1].n:HOME[S.o],...aw(s))}else{ttk(...aw(seg[0]));seg.forEach(s=>ttk(...ak(s)));tl(HOME[S.o],...aw(seg[0]),15);tl(OFFICE[S.d],...ak(seg[seg.length-1]),15);seg.slice(0,-1).forEach(s=>tl(s.n,...ak(s),12))}
 x.fillStyle='#ffc526';x.strokeStyle='#10323c';x.lineWidth=4*r;x.beginPath();x.arc(X(p[0]),Y(p[1]),8*r,0,7);x.fill();x.stroke();x.restore()}
