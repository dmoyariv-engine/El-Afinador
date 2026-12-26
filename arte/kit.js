// Herramientas de dibujo a mano: ruido, texturas, trazo de tinta, tramas y piezas pintadas.
// Todo es determinista: la misma semilla da siempre el mismo dibujo.
let sem=7;const R=()=>{sem=(sem+0x6d2b79f5)|0;let t=Math.imul(sem^(sem>>>15),1|sem);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*R();
const W=1280,H=720,S=1.5;
let c;
const h2=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);const p=h2(i,j,s),q=h2(i+1,j,s),r=h2(i,j+1,s),t=h2(i+1,j+1,s);return p+(q-p)*a+(r-p)*b+(p-q-r+t)*a*b};
const fbm=(x,y,o,s)=>{let v=0,a=.5,t=0;for(let k=0;k<o;k++){v+=a*vn(x,y,s+k);t+=a;a*=.5;x*=2.03;y*=2.03}return v/t};
function tex(w,h,f){const k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d'),d=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const p=f(x,y);d.data[i]=p[0];d.data[i+1]=p[1];d.data[i+2]=p[2];d.data[i+3]=p[3]*255}g.putImageData(d,0,0);return k}
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const T={
 grano:tex(1400,800,(x,y)=>{const n=h2(x,y,3)*.6+vn(x/2,y/2,5)*.4;return[25,15,5,n*.22]}),
 mancha:tex(1400,800,(x,y)=>{const n=fbm(x/90,y/70,5,11);return[45,26,10,ss(.45,.75,n)*.6]}),
 veta:tex(1400,800,(x,y)=>{const w=fbm(x/60,y/200,2,9)*6;const n=fbm(x/5+w,y/130,4,21);return[35,18,6,ss(.42,.72,n)*.75]}),
 vetaH:tex(1400,800,(x,y)=>{const w=fbm(x/200,y/60,2,9)*6;const n=fbm(x/130,y/4+w,4,22);return[35,18,6,ss(.42,.72,n)*.75]}),
 oxido:tex(1400,800,(x,y)=>{const n=fbm(x/38,y/48,6,31),m=vn(x/3,y/3,2);return[150-m*60,72-m*25,28,ss(.5,.62,n)*.85]}),
 verdin:tex(1400,800,(x,y)=>{const n=fbm(x/30,y/60,6,41);return[92,150,128,ss(.54,.68,n)*.6]}),
 chorro:tex(1400,800,(x,y)=>{const n=fbm(x/7,y/260,3,51)*fbm(x/50,y/80,3,52)*2;return[20,12,6,ss(.5,.85,n)*.7]}),
 cuero:tex(1400,800,(x,y)=>{const n=Math.abs(fbm(x/14,y/14,4,61)-.5)*2;return[50,20,8,(1-ss(.0,.13,n))*.4]}),
};
const sm=(p,cerr=true,paso=5)=>{const n=p.length,o=[];const g=i=>cerr?p[(i+n)%n]:p[cl(i,0,n-1)];for(let i=0;i<(cerr?n:n-1);i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);const L=Math.max(2,Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/paso));for(let k=0;k<L;k++){const t=k/L,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(d[q]-a[q])*t+(2*a[q]-5*b[q]+4*d[q]-e[q])*t2+(3*b[q]-a[q]-3*d[q]+e[q])*t3)))}}if(!cerr)o.push(p[n-1]);return o};
const lin=(p,cerr=true,paso=6)=>{const o=[],n=p.length;for(let i=0;i<(cerr?n:n-1);i++){const a=p[i],b=p[(i+1)%n],L=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/paso));for(let k=0;k<L;k++)o.push([a[0]+(b[0]-a[0])*k/L,a[1]+(b[1]-a[1])*k/L])}if(!cerr)o.push(p[n-1]);return o};
const tiembla=(p,j=1.2)=>{const s=R()*999|0;return p.map(([x,y])=>[x+(vn(x/17,y/17,s)-.5)*2*j,y+(vn(x/17,y/17,s+7)-.5)*2*j])};
const rec=(x,y,w,h,j=1.5)=>tiembla(lin([[x+rr(-j,j),y+rr(-j,j)],[x+w+rr(-j,j),y+rr(-j,j)],[x+w+rr(-j,j),y+h+rr(-j,j)],[x+rr(-j,j),y+h+rr(-j,j)]]),j*.7);
const eli=(x,y,a,b,j=1,r=0)=>{const n=Math.max(14,(a+b)/3|0),o=[];for(let i=0;i<n;i++){const t=i/n*6.2832,u=Math.cos(t)*a,v=Math.sin(t)*b;o.push([x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r)])}return tiembla(o,j)};
const P=(p,cerr=true)=>{const k=new Path2D();p.forEach((q,i)=>i?k.lineTo(q[0],q[1]):k.moveTo(q[0],q[1]));if(cerr)k.closePath();return k};
const caja=p=>{let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);d=Math.max(d,x);e=Math.max(e,y)}return{x:a,y:b,w:d-a,h:e-b}};
let TINTA='#1d120a';
function tinta(p,w=1.6,cerr=true,al=.85,col=TINTA,pas=2){c.save();c.strokeStyle=col;c.lineCap='round';for(let q=0;q<pas;q++){const z=tiembla(p,q?1.3:.5),s=R()*999|0;c.globalAlpha=q?al*.4:al;const n=z.length;for(let i=0;i<(cerr?n:n-1);i++){const a=z[i],b=z[(i+1)%n];c.lineWidth=Math.max(.35,w*(q?.5:1)*(.45+1.1*vn(i/9,q,s)));c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}c.restore()}
const linea=(pts,w=1.4,al=.8,col,curva=true)=>tinta(curva?sm(pts,false):lin(pts,false),w,false,al,col);
function trama(b,ang,sep,al,f=()=>1,col=TINTA){c.save();c.strokeStyle=col;const L=Math.hypot(b.w,b.h),cx=b.x+b.w/2,cy=b.y+b.h/2,co=Math.cos(ang),si=Math.sin(ang);for(let d=-L/2;d<L/2;d+=sep*rr(.7,1.3)){for(let t=-L/2;t<L/2;){const l=rr(10,34),x=cx+co*(t+l/2)-si*d,y=cy+si*(t+l/2)+co*d;const k=f((x-b.x)/b.w,(y-b.y)/b.h);if(R()<k){c.globalAlpha=al*rr(.4,1);c.lineWidth=rr(.5,1.1);c.beginPath();c.moveTo(cx+co*t-si*d,cy+si*t+co*d);c.quadraticCurveTo(x+rr(-1,1),y+rr(-1,1),cx+co*(t+l)-si*d,cy+si*(t+l)+co*d);c.stroke()}t+=l*rr(.8,1.2)}}c.restore()}
/* pieza pintada: base, texturas, volumen, trama y contorno */
function pieza(p,o={}){const k=P(p),b=caja(p);c.save();c.clip(k);c.fillStyle=o.base||'#7a6240';c.fill(k);
 for(const t of o.tex||['mancha','grano']){const[n,al]=Array.isArray(t)?t:[t,1];c.globalAlpha=al;const ox=rr(0,Math.max(0,1400-b.w-10)),oy=rr(0,Math.max(0,800-b.h-10));c.drawImage(T[n],ox,oy,Math.min(1390,b.w+4),Math.min(790,b.h+4),b.x-2,b.y-2,b.w+4,b.h+4)}c.globalAlpha=1;
 if(o.cil){const g=c.createLinearGradient(b.x,0,b.x+b.w,0);const m=o.cil;g.addColorStop(0,`rgba(15,8,3,${.55*m})`);g.addColorStop(.28,`rgba(255,225,160,${.28*m})`);g.addColorStop(.5,'rgba(60,35,15,0)');g.addColorStop(1,`rgba(12,6,3,${.78*m})`);c.fillStyle=g;c.fillRect(b.x,b.y,b.w,b.h)}
 if(o.vol){const g=c.createRadialGradient(b.x+b.w*.36,b.y+b.h*.28,0,b.x+b.w*.45,b.y+b.h*.42,Math.max(b.w,b.h)*.68);g.addColorStop(0,`rgba(255,230,170,${.42*o.vol})`);g.addColorStop(.4,'rgba(255,220,150,0)');g.addColorStop(.72,`rgba(40,16,8,${.35*o.vol})`);g.addColorStop(1,`rgba(15,6,4,${.85*o.vol})`);c.fillStyle=g;c.fillRect(b.x,b.y,b.w,b.h)}
 if(o.trama)trama(b,o.ang??-.9,o.sep??5,o.trama,o.tf||((u,v)=>ss(.35,1,u*.6+v*.55)));
 if(o.borde!==0){c.filter=`blur(${(o.bb||5)*S}px)`;c.strokeStyle='rgba(18,9,3,.8)';c.lineWidth=o.borde||6;c.stroke(k);c.filter='none'}
 if(o.dentro)o.dentro(b);c.restore();if(o.tinta!==0)tinta(p,o.tinta||1.7,true,o.ta||.85)}
function velo(col,al,y0=0,y1=H){c.save();const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,col+(al[0]*255|0).toString(16).padStart(2,'0'));g.addColorStop(1,col+(al[1]*255|0).toString(16).padStart(2,'0'));c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
function halo(x,y,r,col,al,op='screen'){c.save();c.globalCompositeOperation=op;c.globalAlpha=al;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.25,col+'99');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
const sombra=(x,y,a,b,al=.6)=>{c.save();c.filter=`blur(${7*S}px)`;c.fillStyle=`rgba(12,6,2,${al})`;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill();c.restore()};
const remache=(x,y,r=2.4)=>{c.save();c.fillStyle='#2a190c';c.beginPath();c.arc(x+.6,y+.8,r+.6,0,7);c.fill();c.fillStyle='#b08a4e';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='rgba(255,235,180,.7)';c.beginPath();c.arc(x-r*.3,y-r*.35,r*.35,0,7);c.fill();c.restore()};
