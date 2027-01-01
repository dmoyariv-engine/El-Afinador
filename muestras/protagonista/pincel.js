// Pincel de la muestra: se apoya en arte/kit.js y trabaja en unidades de juego, con el lienzo ya escalado a D.
// Diferencias con `pieza` y `tinta`: el trazo varía de grosor sin cortes y las sombras tienen forma.
const D=4;
const ruido=(t,s)=>{const i=Math.floor(t),u=t-i,a=u*u*(3-2*u);return h2(i,s,77)*(1-a)+h2(i+1,s,77)*a};
const temblor=(p,j=.35,l=6)=>{const s=R()*999|0;return p.map(([x,y])=>[x+(vn(x/l+40,y/l+40,s)-.5)*2*j,y+(vn(x/l+40,y/l+40,s+7)-.5)*2*j])};
// Curva suave por unos puntos; un punto con un 1 detrás es una esquina.
const curva=(p,cerr=true,paso=.5)=>{
 if(!p.some(q=>q[2]))return sm(p,cerr,paso);
 const n=p.length,tramos=[];let i0=cerr?p.findIndex(q=>q[2]):0;
 let t=[p[i0]];for(let k=1;k<=(cerr?n:n-1);k++){const q=p[(i0+k)%n];t.push(q);if(q[2]&&t.length>1){tramos.push(t);t=[q]}}
 if(t.length>1)tramos.push(t);
 return tramos.flatMap((t,i)=>{const o=t.length>2?sm(t,false,paso):lin(t,false,paso);return i<tramos.length-1||cerr?o.slice(0,-1):o});
};
/* Trazo de tinta: grosor w que respira; `punta` afila los extremos (0 = nada, 1 = del todo). */
function trazo2(p,w=1,{cerr=false,al=.92,col='#1a0f08',punta=.8,s=R()*9999|0,nervio=.5}={}){
 const q=cerr?[...p,p[0],p[1]]:p,n=q.length;if(n<2)return;let L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
 const T=L[n-1],iz=[],de=[];
 for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
  const pe=cerr?1:1-punta*(1-Math.pow(Math.sin(Math.PI*cl(L[i]/T,.02,.98)),.45));
  const g=w*.5*pe*(1-nervio*.5+nervio*ruido(L[i]/5.5,s)+nervio*.25*(ruido(L[i]/1.3,s+3)-.5));
  iz.push([q[i][0]-dy*g,q[i][1]+dx*g]);de.push([q[i][0]+dy*g,q[i][1]-dx*g])}
 c.save();c.globalAlpha=al;c.fillStyle=col;c.beginPath();
 for(let i=1;i<n;i++){c.moveTo(...iz[i-1]);c.lineTo(...iz[i]);c.lineTo(...de[i]);c.lineTo(...de[i-1]);c.closePath()}
 c.fill('nonzero');
 // los remiendos entre tramos: un punto redondo en cada vértice
 c.beginPath();for(let i=0;i<n;i++){const r=Math.hypot(iz[i][0]-de[i][0],iz[i][1]-de[i][1])/2;c.moveTo(q[i][0]+r,q[i][1]);c.arc(q[i][0],q[i][1],r,0,7)}c.fill();c.restore()}
const raya=(p,w=.7,o={})=>trazo2(temblor(curva(p,false),.15),w,o);
function textura(n,al,b,e=1/D){c.save();c.globalAlpha=al;const w=Math.min(1390,(b.w+2)/e),h=Math.min(790,(b.h+2)/e);c.drawImage(T[n],rr(0,1398-w),rr(0,798-h),w,h,b.x-1,b.y-1,w*e,h*e);c.restore()}
const difuso=(px,f)=>{c.save();c.filter=`blur(${px*D}px)`;f();c.restore()};
/* Mancha de luz o de sombra dentro de una forma ya recortada. */
const mancha2=(p,col,al,px=1.2)=>difuso(px,()=>{c.globalAlpha=al;c.fillStyle=col;c.fill(P(curva(p)))});
/* Tramas que siguen una dirección, solo donde f(x,y) lo permite. */
function rayado(b,ang,sep,al,f,w=.32,lar=[2.5,7]){const co=Math.cos(ang),si=Math.sin(ang),L=Math.hypot(b.w,b.h),cx=b.x+b.w/2,cy=b.y+b.h/2;
 for(let d=-L/2;d<L/2;d+=sep*rr(.75,1.25))for(let t=-L/2;t<L/2;){const l=rr(...lar),x=cx+co*(t+l/2)-si*d,y=cy+si*(t+l/2)+co*d;if(R()<f(x,y)){c.save();c.globalAlpha=al*rr(.5,1);c.strokeStyle='#1a0f08';c.lineCap='round';c.lineWidth=w*rr(.6,1.2);c.beginPath();c.moveTo(cx+co*t-si*d,cy+si*t+co*d);c.quadraticCurveTo(x+rr(-.3,.3),y+rr(-.3,.3),cx+co*(t+l)-si*d,cy+si*(t+l)+co*d);c.stroke();c.restore()}t+=l*rr(.9,1.4)}}
/* Forma pintada. La luz viene de arriba a la izquierda y el canto derecho recibe un filo cálido. */
function forma(pts,o={}){const p=temblor(curva(pts,true,.5),o.j??.3,o.l??6),k=P(p),b=caja(p);
 c.save();c.clip(k);c.fillStyle=o.base;c.fillRect(b.x-1,b.y-1,b.w+2,b.h+2);
 for(const[n,al,e]of o.tex||[['mancha',.7,.5],['grano',.9]])textura(n,al,b,e);
 const v=o.vol??1;
 if(v){const g=c.createLinearGradient(b.x+b.w*(o.lx??.1),b.y+b.h*(o.ly??0),b.x+b.w*(o.sx??.95),b.y+b.h*(o.sy??1));g.addColorStop(0,`rgba(255,232,178,${.34*v})`);g.addColorStop(.42,'rgba(255,220,160,0)');g.addColorStop(.6,'rgba(40,18,10,0)');g.addColorStop(1,`rgba(28,12,8,${.62*v})`);c.fillStyle=g;c.fillRect(b.x-1,b.y-1,b.w+2,b.h+2)}
 o.dentro?.(b,p);
 if(o.rayado)rayado(b,o.ang??-.95,o.sep??1.5,o.rayado,o.rf||((x,y)=>ss(.45,1.05,(x-b.x)/b.w*.6+(y-b.y)/b.h*.6)));
 // oclusión en el borde y filo de luz
 difuso(o.canto??.8,()=>{c.strokeStyle='rgba(22,10,4,.75)';c.lineWidth=o.borde??1.6;c.stroke(k)});
 if(o.filo)difuso(.25,()=>{c.globalCompositeOperation='screen';c.strokeStyle=`rgba(255,206,130,${o.filo})`;c.lineWidth=.9;c.translate(-.75,-.5);c.stroke(k)});
 c.restore();if(o.tinta!==0)trazo2(p,o.tinta??1.25,{cerr:true});return p}
// Costura: puntadas sueltas a lo largo de una curva.
const costura=(pts,col='#d9c08a',paso=1.9,w=.42,al=.8)=>{const p=curva(pts,false,.25);let a=0;for(let i=1;i<p.length;i++){a+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(a>=paso){a=0;const q=p[Math.min(p.length-1,i+4)];c.save();c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[i]);c.lineTo(q[0]+rr(-.1,.1),q[1]+rr(-.1,.1));c.stroke();c.restore();i+=4}}};
// Puntadas en cruz de un remiendo.
const grapas=(pts,col='#e0cb98',paso=2.1,l=.9)=>{const p=curva(pts,false,.25);let a=0;for(let i=2;i<p.length-1;i++){a+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(a>=paso){a=0;let dx=p[i+1][0]-p[i-1][0],dy=p[i+1][1]-p[i-1][1];const m=Math.hypot(dx,dy)||1;c.save();c.strokeStyle=col;c.globalAlpha=.9;c.lineWidth=.45;c.lineCap='round';c.beginPath();c.moveTo(p[i][0]-dy/m*l,p[i][1]+dx/m*l);c.lineTo(p[i][0]+dy/m*l+rr(-.2,.2),p[i][1]-dx/m*l+rr(-.2,.2));c.stroke();c.restore()}}};
const redondo=(x,y,a,b=a,r=0)=>{const o=[];for(let i=0;i<12;i++){const t=i/12*6.2832,u=Math.cos(t)*a,v=Math.sin(t)*b;o.push([x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r)])}return o};
const LATON={base:'#b98a3c',tex:[['oxido',.45,.3],['grano',.6]],borde:1,canto:.5,tinta:.8,j:.12};
const chincheta=(x,y,r=.9)=>{c.save();c.fillStyle='rgba(20,10,4,.75)';c.beginPath();c.arc(x+.2,y+.3,r+.3,0,7);c.fill();const g=c.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);g.addColorStop(0,'#fff0bd');g.addColorStop(.4,'#d3a24c');g.addColorStop(1,'#6e4a1c');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()};
const MADERA2={base:'#8a6134',tex:[['vetaH',.9,.3],['grano',.7]]};
const PANO=[['mancha',.55,.4],['cuero',.35,.3],['grano',1]];
