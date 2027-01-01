// El afinador, pieza a pieza: lo mueve src/graficos/titere.ts, que sabe dónde va cada una. Mira a la derecha, y
// cada pieza tiene el origen en su articulación y cuelga hacia abajo. Su pincel es aparte del de kit.js: el
// trazo varía de grosor sin cortes y las sombras tienen forma. Va todo dentro de una función porque los
// archivos de arte/ comparten nombres.
const PROTAGONISTA=(()=>{
 // Píxeles por unidad al pintar: los desenfoques dependen de ellos. Luego se reduce a lo que pide la hoja.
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
 const C={abrigo:'#5d7360',abrigoO:'#465a4b',chaleco:'#b8863a',camisa:'#d8c49a',pantalon:'#86674b',bota:'#62412a',piel:'#ecb983',nariz:'#df8d5f',bufanda:'#b5472a',crema:'#e3c98f',gorro:'#7a5233',cuero:'#6a4427',guante:'#7d5531'};

 /* ---------- cabeza: origen en el cuello ---------- */
 const mechon=(x,y,r,l,w=3)=>{const co=Math.cos(r),si=Math.sin(r),g=(u,v)=>[x+u*co-v*si,y+u*si+v*co];forma([[...g(0,-w/2),1],g(l*.5,-w*.55),[...g(l,rr(-.5,.5)),1],g(l*.5,w*.5),[...g(0,w/2),1]],{base:'#8d7a5f',tex:[['grano',.8]],borde:.6,canto:.3,tinta:.7,j:.15})};
 function cabeza(calva=false){
  // pelo que asoma por la nuca
  for(const[y,r,l]of[[-22,2.75,6],[-18,2.95,7.5],[-14,3.2,8],[-10,3.45,7],[-7,3.75,5.5]])mechon(-12,y,r,l,4);
  const p=forma([[-8,1],[-13,-7],[-15,-17],[-13,-28],[-3,-34],[9,-33],[16,-26],[17,-18],[17.5,-10],[14,-3],[8,1.5],[0,3]],{base:C.piel,tex:[['mancha',.25,.4],['grano',.8]],vol:.9,rayado:.34,ang:-1.1,sep:1.3,rf:(x,y)=>ss(6,-12,x)*.5*ss(-32,-8,y)+ss(-8,1,y)*.8,tinta:1.35,dentro:()=>{
   if(calva)mancha2([[-8,-33],[2,-34],[4,-29],[-6,-27]],'#fff0cf',.6,1.4); // la calva brilla
   else mancha2([[-15,-34],[17,-34],[18,-26],[2,-24],[-15,-25]],'#5a2a16',.55,1.6); // sombra del ala
   mancha2([[2,-12],[10,-13],[12,-7],[6,-4],[0,-7]],'#e06a44',.5,1.6); // rubor
   mancha2([[13,-14],[18,-14],[18,-6],[14,-7]],'#7a3a22',.45,1); // sombra de la nariz
   for(let i=0;i<46;i++){const x=rr(-2,15),y=rr(-7,1.5);c.save();c.globalAlpha=.34;c.fillStyle='#3a2416';c.beginPath();c.arc(x,y,rr(.14,.27),0,7);c.fill();c.restore()} // barba de tres días
  }});
  // oreja
  forma([[-7.5,-20],[-4,-21.5],[-1.6,-18],[-2.2,-13],[-5,-10.5],[-7.5,-12.5],[-8.4,-16]],{base:'#e2a673',tex:[['grano',.8]],borde:1,canto:.5,tinta:1,j:.2,dentro:()=>mancha2([[-6,-18.5],[-3.4,-18],[-3.6,-14],[-5.6,-13]],'#8a4426',.6,.5)});
  raya([[-6.2,-17.8],[-4.2,-18.9],[-3.3,-16.6],[-4.6,-14.6],[-4.5,-12.8]],.6);
  // patilla
  mechon(-1.6,-21,1.25,8,3.6);mechon(.4,-22,1.15,6.5,3);
  // lo que le queda bajo el gorro
  if(calva){for(const[x,y,r,l]of[[-12.5,-25,-2.6,7],[-10.5,-28.5,-2.2,7.5]])mechon(x,y,r,l,3.4);for(const[x,a,l]of[[-3,-.5,8],[0,-.1,10],[3,.35,8]])raya([[x,-33],[x+a*5,-33-l*.6],[x+a*14,-33-l]],.9,{punta:.5})}
 }
 // Nariz aparte: va por delante de los ojos y se mueve un poco con cada gesto. Origen en el entrecejo.
 function nariz(){forma([[-3,-2],[3,-3.4],[10,-1.6],[17.5,1.6],[21,5.2],[20,9.2],[15.5,10.4],[10,8.6],[4,8.6],[-1.5,7.4],[-3.6,3]],{base:C.nariz,tex:[['mancha',.3,.3],['grano',.8]],vol:1,tinta:1.3,rayado:.4,ang:.25,sep:1.1,rf:(x,y)=>ss(4,9,y),dentro:()=>{mancha2([[15,1],[21,4],[20,9],[15,9]],'#c04a30',.55,1.2);mancha2([[4,-2],[13,0],[17,3],[10,2]],'#ffe3b8',.6,.8)}});
  raya([[13.6,9.8],[14.6,7.6],[17,7.9]],.7);raya([[-2.8,1],[-1.2,-.8]],.5,{al:.6})}
 const ojoBlanco=(r)=>{forma(redondo(0,0,r,r*1.08),{base:'#fbeed0',tex:[['grano',.35]],vol:.45,borde:1.2,canto:.7,tinta:1.05,j:.15});raya([[-r*.95,r*.75],[0,r*1.5],[r*.95,r*.8]],.55,{al:.65})};
 function pupila2(){c.save();c.fillStyle='#4a2a14';c.beginPath();c.arc(0,0,2.5,0,7);c.fill();c.fillStyle='#120904';c.beginPath();c.arc(0,0,1.75,0,7);c.fill();c.fillStyle='#fff7e2';c.beginPath();c.arc(-.8,-.9,.72,0,7);c.fill();c.globalAlpha=.6;c.beginPath();c.arc(.8,.8,.3,0,7);c.fill();c.restore()}
 // Párpados: media esfera de piel que baja sobre el ojo. El borde de las pestañas va abajo.
 const parpadoDe=(r,k)=>{const y=-r*1.1+k*r*2.2;forma([[-r*1.12,Math.min(y,0)*.9,1],[-r*.8,-r*.85],[0,-r*1.22],[r*.8,-r*.85],[r*1.12,Math.min(y,0)*.9,1],[r*.55,y+r*.14],[-r*.55,y+r*.14]],{base:'#dba070',tex:[['grano',.7]],vol:.5,borde:.8,canto:.5,tinta:.9,j:.1})};
 const ojoCerrado=(r,risa)=>{forma(redondo(0,0,r*1.05,r*1.1),{base:'#e3aa78',tex:[['grano',.7]],vol:.4,borde:.6,canto:.6,tinta:0});raya(risa?[[-r,r*.5],[-r*.4,-r*.35],[r*.4,-r*.35],[r,r*.5]]:[[-r,-r*.1],[-r*.4,r*.45],[r*.4,r*.45],[r,-r*.1]],1.15);raya([[-r*.7,r*.95],[0,r*1.25],[r*.7,r*.95]],.45,{al:.5})};
 // Apretado de asco: el pico mira a la nariz. El otro ojo es su reflejo.
 const ojoApretado=r=>{forma(redondo(0,0,r*1.05,r*1.1),{base:'#dca06f',tex:[['grano',.7]],vol:.4,borde:.6,canto:.6,tinta:0});raya([[-r*.9,-r*.75],[r*.75,0,1],[-r*.9,r*.7]],1.25,{punta:.3});raya([[-r*1.1,-r*.1],[-r*.2,0]],.5,{al:.5})};
 function ceja(){forma([[-5.4,1,1],[-3,-1.4],[1.5,-2.2],[5.6,-.4,1],[2.4,.8],[-2,1.1]],{base:'#b09c7c',tex:[['grano',.9]],borde:.7,canto:.4,tinta:1,j:.2});for(let x=-3.6;x<4.4;x+=1.3)raya([[x,.7],[x+1.1,-1.3]],.35,{al:.55})}
 const BOCA={
  recta(){raya([[-4,.4],[-.5,-.1],[3.4,.3]],.95);raya([[3.4,.3],[4.2,-.7]],.6)},
  sonrisa(){raya([[-5,-1.4],[-2,1.3],[2,1.4],[4.6,-1.2]],1.05);raya([[-5.8,-.5],[-4.8,-2.2]],.6)},
  esfuerzo(){forma([[-4.6,-.9],[0,-1.8],[4.6,-1],[4.4,1.5],[0,2],[-4.4,1.4]],{base:'#f3e4c2',tex:[['grano',.3]],vol:.3,borde:.6,tinta:.9,j:.1});raya([[-4,.2],[4,.1]],.5);for(const x of[-2.3,0,2.2])raya([[x,-1.3],[x,1.5]],.35)},
  oh(){forma(redondo(0,.4,2.2,2.7),{base:'#3a1610',tex:[],borde:.5,tinta:.95,j:.15})},
  bosteza(){forma([[-4.4,-3],[0,-5],[4.6,-3.4],[5.4,2],[3,6.4],[-2,6.6],[-4.8,2.6]],{base:'#3a1610',tex:[],borde:.8,tinta:1.2,j:.15,dentro:()=>mancha2([[-3,3.6],[3,3],[3.4,7],[-3,7]],'#c0553f',.9,.5)})},
  torcida(){raya([[-4.6,.9],[-2.2,-1],[.2,.8],[2.4,-.9],[4.4,.5]],1)},
  sopla(){forma(redondo(2.2,0,1.7,1.5),{base:'#3a1610',tex:[],borde:.4,tinta:1.1,j:.1});raya([[-1.6,-2],[-.4,0],[-1.6,2]],.6)},
 };

 /* ---------- bufanda ---------- */
 // Punto de media: uves en filas a lo largo de (ang).
 const punto=(b,ang,al=.5,e=1.75)=>{const L=Math.hypot(b.w,b.h),cx=b.x+b.w/2,cy=b.y+b.h/2,co=Math.cos(ang),si=Math.sin(ang),g=(u,v)=>[cx+u*co-v*si,cy+u*si+v*co];c.save();c.lineCap='round';for(let u=-L/2;u<L/2;u+=e)for(let v=-L/2;v<L/2;v+=e*.95){const[a,b2]=g(u,v),[d,f]=g(u+e*.42,v+e*.5),[h,i]=g(u+e*.84,v);c.globalAlpha=al*rr(.6,1);c.strokeStyle='#3a100a';c.lineWidth=.36;c.beginPath();c.moveTo(a,b2);c.lineTo(d,f);c.lineTo(h,i);c.stroke();c.globalAlpha=al*.35;c.strokeStyle='#ffb080';c.lineWidth=.28;c.beginPath();c.moveTo(a,b2-.4);c.lineTo(d,f-.4);c.stroke()}c.restore()};
 const LANA={base:C.bufanda,tex:[['mancha',.55,.4],['grano',.7]],borde:1.4,canto:.8};
 function cuello(){ // origen en el cuello
  forma([[-15,-3],[-13,-8],[-2,-6.5],[9,-7.5],[16,-4.5],[18,.5],[14,5.5],[4,8],[-7,7.5],[-15,4]],{...LANA,vol:1,tinta:1.35,rayado:.35,sep:1.6,dentro:b=>{punto(b,.06);mancha2([[-15,-9],[16,-9],[15,-5.5],[2,-3.5],[-14,-5]],'#3a0f08',.7,1);}});
  raya([[-14.4,.2],[-5,2.2],[6,1.6],[17,-1.2]],.95);raya([[-10,5.9],[-1,5],[8,5.6]],.6,{al:.7});
  // nudo
  forma([[-17,-3],[-12,-5],[-8,-1],[-8.5,4.5],[-13,6],[-18,3]],{...LANA,vol:1,tinta:1.25,dentro:b=>punto(b,.9)})}
 const colaDe=(crema)=>()=>forma([[-4.6,-2.5],[0,-3.4],[4.6,-2.5],[5.1,4],[5,9.5],[0,11],[-5,9.5],[-5.1,4]],{...LANA,vol:.8,lx:0,ly:.2,sx:1,sy:.5,tinta:1.25,dentro:b=>{if(crema){c.save();c.fillStyle=C.crema;c.fillRect(-7,1.4,14,2.3);c.fillRect(-7,5,14,2.3);c.restore()}punto(b,0,crema?.45:.5)}});
 function colaFin(){for(const[x,r]of[[-3.9,.16],[-2,.06],[0,-.03],[2,-.08],[3.9,-.2]])forma([[x-.9,7,1],[x+.9,7,1],[x+1+Math.sin(r)*-5,12],[x-Math.sin(r)*7,14.2],[x-1-Math.sin(r)*5,12]],{...LANA,tinta:.8,borde:.6,canto:.3,j:.2});
  forma([[-4.6,-2.5],[0,-3.4],[4.6,-2.5],[5.4,4],[5.3,8],[0,9],[-5.3,8],[-5.4,4]],{...LANA,vol:.8,lx:0,ly:.2,sx:1,sy:.5,tinta:1.25,dentro:b=>{c.save();c.fillStyle=C.crema;c.fillRect(-7,4.4,14,2.2);c.restore();punto(b,0)}})}

 /* ---------- gorro: tres tramos de fieltro. Origen del primero en la coronilla ---------- */
 const FIELTRO={base:C.gorro,tex:[['mancha',.8,.4],['cuero',.5,.3],['grano',1]],vol:1.05,tinta:1.35};
 function gorroBase(){
  forma([[-15.5,0],[-15.5,-8],[-14,-17],[-11.5,-25],[-6,-28.5],[2,-28],[8.5,-27],[12,-20],[15,-10],[16,0]],{...FIELTRO,rayado:.4,ang:1.25,sep:1.5,rf:(x,y)=>ss(0,15,x)*.9+.08,filo:.35,dentro:()=>{
   mancha2([[-16,-9],[16,-10],[16,-4],[-16,-3]],'#1c0c06',.5,1.3);
   mancha2([[-13,-26],[6,-28],[9,-23],[-2,-20],[-12,-21]],'#2a1208',.55,1.2)}});
  raya([[-12.5,-20],[-6,-17.6],[1,-18.4]],.75);raya([[12.4,-18.5],[7,-15.4],[3,-15.6]],.65);raya([[-13.5,-13.5],[-8,-12.4]],.5,{al:.7});
  // remiendo
  forma([[4,-16.5,1],[11,-15,1],[11.4,-8.6,1],[4.6,-9.6,1]],{base:'#5d7360',tex:PANO,vol:.5,borde:.7,canto:.4,tinta:.75,j:.25});grapas([[4,-16.5],[7.5,-15.8],[11,-15]]);grapas([[11,-15],[11.2,-12],[11.4,-8.6]]);grapas([[4,-16.5],[4.3,-13],[4.6,-9.6]]);
  // cinta con hebilla
  forma([[-16,-7.2],[-6,-5.2],[5,-5.2],[16,-7.4],[16.6,-1.6],[5,.8],[-6,.8],[-16.4,-1.4]],{base:'#3b2315',tex:[['cuero',.8,.3],['grano',.8]],vol:.7,tinta:1,borde:1,canto:.5});costura([[-15.6,-5.8],[-5,-3.9],[6,-3.9],[15.6,-6]],'#b98a4a',1.8,.36,.65);
  forma([[-8.6,-5.6,1],[-2.6,-4.8,1],[-2.8,.9,1],[-8.8,.3,1]],{...LATON,j:.15});forma([[-7.3,-4,1],[-4,-3.6,1],[-4.1,-.5,1],[-7.4,-.9,1]],{base:'#2a170c',tex:[],vol:0,borde:0,tinta:.6,j:.1});raya([[-5.6,-3.8],[-5.5,.2]],.8,{col:'#d9ac58'});
  // ala: más ancha por delante, ondulada
  const ala=forma([[-23,-.5],[-17,-3.4],[-6,-.6],[5,-.4],[16,-3.6],[25,-3.2],[27,-.6],[20,3.2],[6,5.8],[-7,5.9],[-18,4],[-24,1.8]],{...FIELTRO,base:'#5e3c23',vol:.9,ly:-.2,rayado:.35,ang:.1,sep:1.3,rf:(x,y)=>ss(1,5,y),filo:.3});
  raya([[-21,1.2],[-8,3.4],[6,3.2],[23,-.6]],.5,{al:.6})}
 function gorroMedio(){ // origen en su base
  forma([[-10.5,4],[-11,-3],[-9,-11],[-7.4,-18.5],[-1,-20.5],[5,-18.5],[8,-10],[10,-2],[10,4],[0,6.5]],{...FIELTRO,rayado:.4,ang:1.2,sep:1.4,rf:(x,y)=>ss(-1,9,x)*.9+.08,filo:.35,dentro:()=>mancha2([[-9,-18],[4,-19],[6,-14],[-8,-13]],'#2a1208',.55,1)});
  raya([[-9.5,-8],[-4,-5.4],[1,-6]],.7);raya([[7.6,-11],[3,-8.4]],.6);costura([[-2,-18],[-1,-8],[-1.5,3]],'#c79a5c',2,.38,.7)}
 function gorroPunta(){
  raya([[-2,-15],[-5,-20],[-3.4,-24],[-6.6,-27],[-9.4,-25.2]],.95,{punta:.3});
  forma([[-6.6,3],[-7.2,-4],[-6,-11],[-2.6,-16.6],[1,-16],[3.6,-9],[6,-3],[6,3],[0,5]],{...FIELTRO,rayado:.4,ang:1.2,sep:1.3,rf:(x,y)=>ss(-1,6,x)*.9+.08,filo:.35});
  raya([[-6,-5],[-2,-2.8],[1,-3.4]],.6);raya([[4,-7],[1,-5.6]],.5)}

 /* ---------- tronco: origen en la cadera ---------- */
 const PANA={base:C.abrigo,tex:PANO};
 function tronco(diapason=false){
  // chaleco y camisa, que asoman por delante
  forma([[2,-41],[10,-40],[15.5,-31],[18.5,-19],[18,-7],[15,3],[4,3]],{base:C.chaleco,tex:[['mancha',.5,.4],['grano',1]],vol:1,tinta:1.3,rayado:.3,ang:1.4,sep:1.3,dentro:()=>{
    c.save();c.globalAlpha=.34;c.strokeStyle='#5a2c10';c.lineWidth=.7;for(let x=4;x<19;x+=2.5){c.beginPath();c.moveTo(x,-42);c.quadraticCurveTo(x+4,-20,x,4);c.stroke()}c.restore();
    mancha2([[3,-42],[9,-40],[11,-20],[9,3],[3,3]],'#2a1006',.65,1.6)}});
  forma([[3,-41.5],[11,-40.5],[13.6,-34.5],[10,-30],[6.5,-34]],{base:C.camisa,tex:[['grano',.9]],vol:.6,borde:.8,canto:.5,tinta:.95});
  raya([[15.2,-32],[17,-19],[14.8,2]],.6);for(const[x,y]of[[14.9,-26],[16,-19],[15.8,-12]])chincheta(x,y,1.05);
  // leontina del reloj
  c.save();c.strokeStyle='#e0b25a';c.lineWidth=.55;c.setLineDash([.9,.45]);c.beginPath();c.moveTo(15.6,-15.6);c.quadraticCurveTo(13,-8,10.4,-11);c.stroke();c.restore();
  // abrigo
  forma([[5,-41.5],[-2,-43],[-9,-40.5],[-14,-33],[-16,-21],[-15.4,-9],[-14.6,3],[0,4.6],[11.5,3.4],[11.2,-7],[12.6,-18],[11,-29],[7.5,-37]],{...PANA,vol:1.1,tinta:1.45,rayado:.42,sep:1.45,ang:-1.05,rf:(x,y)=>ss(-4,12,x)*.55+ss(-14,2,y)*.5,dentro:()=>{
    mancha2([[-10,-43],[6,-43],[9,-36],[-2,-35],[-12,-36]],'#150c08',.6,1.6); // sombra de la bufanda
    mancha2([[-14,-33],[-9,-34],[-9,-16],[-14,-12]],'#cfe0b8',.3,1.8)}});
  // canesú, costuras y solapa
  raya([[-13.6,-30],[-4,-27.6],[5,-29]],.65,{al:.75});costura([[-13.4,-28.6],[-4,-26.2],[5,-27.6]],'#c7c79a',1.8,.34,.6);
  forma([[6,-41,1],[11,-32],[13.6,-23,1],[9.4,-19.6,1],[7.6,-27,1],[4.2,-26.4,1],[3.2,-35],[4,-41,1]],{...PANA,base:'#6d8470',vol:.9,borde:1,canto:.5,tinta:1});costura([[6.4,-38],[10.4,-30],[12.3,-23.4]],'#c7c79a',1.6,.32,.6);
  raya([[9.2,-19.6],[10.6,-9],[10.4,3]],.5,{al:.55});for(const y of[-15,-9])chincheta(8,y,1.15);
  // bolsillo con el lápiz y, cuando lo tiene, el diapasón
  if(diapason){c.save();c.translate(-5,-20);c.rotate(-.12);
   trazo2(curva([[-1.9,-8.6],[-1.9,-3],[0,-1],[1.9,-3],[1.9,-8.6]],false),2,{punta:0});trazo2(curva([[-1.9,-8.4],[-1.9,-3],[0,-1],[1.9,-3],[1.9,-8.4]],false),1.05,{col:'#e8c987',al:1,punta:0,nervio:.2});
  c.restore();}
  c.save();c.translate(-.6,-20.5);c.rotate(.2);forma([[-.9,-6,1],[0,-8.4,1],[.9,-6,1],[.9,2,1],[-.9,2,1]],{base:'#c98a2e',tex:[['grano',.5]],borde:.4,canto:.3,tinta:.7,j:.05});c.restore();
  forma([[-9.6,-20.6,1],[1,-19.4,1],[1,-12],[-1.6,-10],[-7.6,-10.8],[-9.8,-13]],{...PANA,base:'#566b58',vol:.7,borde:1,canto:.5,tinta:1});forma([[-10.2,-21.4,1],[1.6,-20,1],[1.5,-17,1],[-4.4,-15.6],[-10.2,-18.2,1]],{...PANA,base:'#64795f',vol:.7,borde:.8,canto:.4,tinta:.95});chincheta(-4.4,-17.6,.75);
  // cinturón con hebilla y faltriquera
  forma([[-15.6,-5.4],[-2,-2.6],[12,-4.8],[18,-6.4],[17.6,-1.6],[12,.2],[-2,2.4],[-15.2,-.4]],{base:C.cuero,tex:[['cuero',.8,.3],['mancha',.5,.4],['grano',.8]],vol:.8,tinta:1.1,borde:1,canto:.5});
  forma([[8.6,-5.8,1],[14.4,-7,1],[14.7,-.5,1],[8.9,.7,1]],{...LATON});forma([[10,-4.3,1],[13.1,-5,1],[13.3,-1.9,1],[10.2,-1.1,1]],{base:'#4a2c17',tex:[],vol:0,borde:0,tinta:.55,j:.05});
 }
 const faldon=(pts,o={})=>forma(pts,{...PANA,vol:1,lx:.1,ly:-.3,sx:.8,sy:1.1,tinta:1.4,rayado:.42,sep:1.4,ang:1.35,rf:(x,y)=>ss(6,20,y)*.75+.08,...o});
 function faldonAtras(){ // origen en la cintura
  faldon([[-14,-1,1],[-17,9],[-21.5,21],[-20,24.4],[-13,23.4],[-7,25],[-1,23.4,1],[2,10],[3,-1,1]],{dentro:()=>{mancha2([[-10,2],[-12,24],[-9,25],[-6,4]],'#150c08',.5,.9);mancha2([[-17,10],[-15,10],[-18,23],[-21,22]],'#cfe0b8',.25,1)}});
  raya([[-9,4],[-12,14],[-13,23]],.65);costura([[-20,21.8],[-13,21],[-7,22.5],[-2,21.2]],'#c7c79a',1.7,.34,.6)}
 function faldonDelante(){
  faldon([[-9,-1,1],[-9.5,8],[-10.5,19.5],[-4,21.5],[4,20.4],[11,21.4],[14.6,18],[13,8],[11.5,-1,1]],{dentro:()=>mancha2([[-10,-2],[12,-2],[12,3],[-10,4]],'#150c08',.6,1.2)});
  raya([[4,3],[3.6,12],[5,20.4]],.55,{al:.6});costura([[-9.6,17.8],[-4,19.6],[4,18.4],[11,19.4],[13.4,17]],'#c7c79a',1.7,.34,.6);
  forma([[-6.6,5.4,1],[2.4,6.6,1],[2,10.4],[-2.4,11.6],[-6.8,9.6]],{...PANA,base:'#64795f',vol:.6,borde:.8,canto:.4,tinta:.9});chincheta(-2.4,9.4,.7);
  // remiendo ocre
  forma([[5.6,11.4,1],[11.2,11,1],[11.6,16.4,1],[6.2,17,1]],{base:'#a8763a',tex:PANO,vol:.4,borde:.7,canto:.4,tinta:.7,j:.25});grapas([[5.6,11.4],[8.4,11.1],[11.2,11]],C.crema,1.8);grapas([[5.6,11.4],[5.9,14],[6.2,17]],C.crema,1.8);grapas([[6.2,17],[9,16.8],[11.6,16.4]],C.crema,1.8)}

 /* ---------- piernas ---------- */
 const TELA={base:C.pantalon,tex:[['mancha',.6,.4],['grano',1]],vol:1,lx:0,ly:.3,sx:1,sy:.6,tinta:1.25};
 const rayitas=(x0,x1,y0,y1)=>{c.save();c.globalAlpha=.4;c.strokeStyle='#2c170c';c.lineWidth=.6;for(let x=x0;x<=x1;x+=2.1){c.beginPath();c.moveTo(x,y0);c.quadraticCurveTo(x+.8,(y0+y1)/2,x*.9,y1);c.stroke()}c.restore()};
 function muslo(){forma([[-6,-4],[0,-6],[6,-4],[6,4],[5.2,11],[4.8,16],[0,18.6],[-4.8,16],[-5.4,10],[-6.2,3]],{...TELA,rayado:.35,ang:1.4,sep:1.2,dentro:()=>rayitas(-5,6,-6,18)})}
 function canilla(){forma([[-4.8,-2],[0,-4.6],[4.8,-2],[4.6,4],[5.8,9],[5.8,12.6],[1,14.6],[-5.2,13],[-6,9.6],[-5,3]],{...TELA,rayado:.35,ang:1.4,sep:1.2,dentro:()=>{rayitas(-5,6,-5,14);mancha2([[-6,9],[6,9],[6,11],[-6,11.4]],'#1c0c06',.5,.6)}});raya([[-5,8.4],[-1,10],[5,8.4]],.65);raya([[-3.4,-.6],[0,1],[3.2,-.4]],.5,{al:.7});
  // rodillera
  forma([[-.6,-2.8,1],[4,-2.2,1],[4,3,1],[-.2,3.2,1]],{base:'#54663f',tex:PANO,vol:.4,borde:.6,canto:.3,tinta:.65,j:.2});grapas([[-.6,-2.8],[1.8,-2.5],[4,-2.2]],C.crema,1.5,.7);grapas([[-.2,3.2],[2,3.1],[4,3]],C.crema,1.5,.7)}
 function bota(){ // origen en el tobillo; la suela, 7,4 más abajo
  const B={base:C.bota,tex:[['cuero',.8,.3],['mancha',.5,.4],['grano',.8]],vol:1.1,tinta:1.25};
  forma([[-5,-6.4,1],[4.6,-6.8,1],[5,-1],[10,.6],[14.4,3],[14.6,6.6],[4,7],[-6.2,6.6],[-6.6,2],[-5.4,-1]],{...B,dentro:()=>mancha2([[7,0],[13,2.4],[11,4],[6,2.4]],'#ffe2b0',.5,.8)});
  forma([[8.4,.2],[13,1.8],[15.4,4.6],[14.6,6.9],[8.6,7]],{...B,base:'#6b4528',borde:.8,canto:.4,tinta:.95}); // puntera
  forma([[-7,5.8,1],[4,6.2],[15.4,6,1],[15.6,8.2],[4,8.6],[2,7.8],[-2,7.8],[-2.4,9],[-7,8.8]],{base:'#2a180d',tex:[['grano',.6]],vol:.4,borde:.6,canto:.3,tinta:.95,j:.15});
  for(const y of[-3.6,-1.2])raya([[1.2,y-.5],[5,y+.3]],.85,{col:'#d3b27a',punta:.2});raya([[3.4,-4.4],[6.4,-6],[7,-3.8],[4.2,-3.4]],.6,{col:'#d3b27a',punta:.2});
  forma([[-5.8,-8,1],[5.2,-8.4,1],[5.4,-5,1],[-5.6,-4.4,1]],{...B,base:'#8a5f38',borde:.7,canto:.4,tinta:1});raya([[-5.6,-1],[-1,0],[0,5.6]],.5,{al:.6})}

 /* ---------- brazos: origen en el hombro, el codo y la muñeca ---------- */
 function brazo(){forma([[-6,-1],[-3.6,-5.6],[2,-6],[6,-2],[6.2,5],[5.2,12],[4.4,17],[0,19],[-4.4,17],[-5.2,11]],{...PANA,base:'#62785f',vol:1.15,lx:0,ly:.1,sx:1,sy:.7,tinta:1.35,rayado:.4,ang:1.3,sep:1.3,rf:(x,y)=>ss(-1,6,x)*.7});raya([[-5,12],[-1,13.6],[4.6,12]],.6,{al:.8});raya([[-5.6,2],[-2,.4],[3,1.4]],.45,{al:.5});
  forma([[-3,12.6],[1.6,12],[3,15.4],[1,18.2],[-2.6,17.6]],{base:C.cuero,tex:[['cuero',.8,.3],['grano',.7]],vol:.5,borde:.7,canto:.4,tinta:.75,j:.2})}
 function antebrazo(){forma([[-4.6,-2],[0,-4.6],[4.6,-2],[4.8,5],[5.4,11],[0,13],[-5.4,11],[-4.9,5]],{...PANA,base:'#62785f',vol:1.1,lx:0,ly:.1,sx:1,sy:.7,tinta:1.35,rayado:.4,ang:1.3,sep:1.3,rf:(x,y)=>ss(-1,6,x)*.7});raya([[-4.4,2],[-1,3.4],[3.4,2.2]],.55,{al:.7});
  forma([[-5.8,8.4],[0,10],[5.8,8.4],[6,12.6],[0,14.6],[-6,12.6]],{base:C.chaleco,tex:PANO,vol:.9,lx:0,ly:.2,sx:1,sy:.6,borde:.9,canto:.5,tinta:1.1});chincheta(-3,11.4,.75)}
 const DEDO={base:C.piel,tex:[['grano',.6]],vol:.7,borde:.6,canto:.35,tinta:.9,j:.1};
 const GUANTE={base:C.guante,tex:[['cuero',.7,.3],['grano',.8]],vol:.9,borde:.9,canto:.5,tinta:1.1,j:.2};
 function mano(){ // abierta y relajada
  for(const[x,l,r]of[[-2.4,8.6,.12],[-.4,9.6,.04],[1.6,9.2,-.06]]){c.save();c.translate(x,4);c.rotate(r);forma([[-1.25,0],[1.25,0],[1.35,l*.55],[0,l*.62],[-1.3,l*.55]],DEDO);c.restore()}
  forma([[-3.6,-1],[0,-2],[3.6,-1],[4.2,3.4],[3.2,6],[-3.4,6],[-4,3]],GUANTE);
  c.save();c.translate(3.2,1.4);c.rotate(-.55);forma([[-1.2,-.6],[1.3,-.4],[1.4,4.4],[0,5.6],[-1.3,4.2]],DEDO);c.restore();raya([[-2.2,3.2],[-.4,3.8],[1.6,3.2]],.4,{al:.6})}
 function puno(){ // cerrada alrededor de algo
  forma([[-4,-1.2],[0,-2.4],[4,-1.2],[4.9,2.4],[4.4,5.8],[0,7],[-4.4,5.8],[-4.9,2.4]],GUANTE);
  for(const x of[-3.2,-1.05,1.1,3.2])forma([[x-1.15,3.4],[x+1.15,3.4],[x+1.2,6.6],[x,7.7],[x-1.2,6.6]],DEDO);
  forma([[-4.4,1.6],[-1.6,1],[2,2.6],[2.4,4.4],[-1,4.3],[-4,4]],DEDO)}
 function manoDorso(){ // agarrada a un travesaño, vista por detrás; el travesaño pasa por el origen
  for(const x of[-3.3,-1.1,1.1,3.3])forma([[x-1.2,1],[x-1.15,-1.8],[x,-2.9],[x+1.15,-1.8],[x+1.2,1]],DEDO);
  forma([[-4.6,.2],[0,-.6],[4.6,.2],[4.7,4],[3.4,8],[0,9],[-3.4,8],[-4.7,4]],GUANTE);for(const x of[-2.2,0,2.2])raya([[x,.6],[x*.9,3]],.4,{al:.6})}

 /* ---------- de espaldas ---------- */
 function espalda(){
  forma([[0,-43],[-8,-41.6],[-15.5,-35],[-17,-22],[-15.6,-9],[-15.4,3],[0,4.6],[15.4,3],[15.6,-9],[17,-22],[15.5,-35],[8,-41.6]],{...PANA,vol:1.1,tinta:1.45,rayado:.42,sep:1.45,ang:-1.05,rf:(x,y)=>ss(0,16,x)*.6+ss(-12,2,y)*.5,dentro:()=>{mancha2([[-10,-44],[10,-44],[10,-37],[-10,-37]],'#150c08',.6,1.6);mancha2([[-15,-33],[-10,-34],[-9,-14],[-14,-12]],'#cfe0b8',.28,1.8)}});
  raya([[-15.6,-30],[-6,-27.4],[0,-27],[6,-27.4],[15.6,-30]],.7);costura([[-15.4,-28.6],[-6,-26],[0,-25.6],[6,-26],[15.4,-28.6]],'#c7c79a',1.8,.34,.6);
  raya([[0,-27],[.3,-14],[0,4]],.7);costura([[1.4,-26],[1.6,-14],[1.4,-5]],'#c7c79a',1.8,.34,.55);
  forma([[-12.4,-21,1],[-5.4,-20,1],[-5.8,-13,1],[-12.2,-13.8,1]],{base:'#a8763a',tex:PANO,vol:.4,borde:.7,canto:.4,tinta:.75,j:.25});grapas([[-12.4,-21],[-9,-20.5],[-5.4,-20]],C.crema);grapas([[-5.4,-20],[-5.6,-16],[-5.8,-13]],C.crema);grapas([[-12.2,-13.8],[-9,-13.3],[-5.8,-13]],C.crema);
  forma([[-16,-5],[0,-2.6],[16,-5],[15.8,-.4],[0,2.2],[-15.8,-.4]],{base:C.cuero,tex:[['cuero',.8,.3],['mancha',.5,.4],['grano',.8]],vol:.8,tinta:1.1,borde:1,canto:.5});for(const x of[-5,5])chincheta(x,-.9,1)}
 function faldonEspalda(){ // mitad izquierda; la otra es su reflejo
  faldon([[1,-1,1],[1.6,10],[1,22.4,1],[-7,24],[-14,22.6],[-19.4,21],[-17,9],[-15,-1,1]],{dentro:()=>mancha2([[-16,-2],[2,-2],[2,3],[-16,3]],'#150c08',.6,1.2)});raya([[-8,4],[-10,14],[-10.6,22.6]],.6);costura([[0,20.6],[-7,22],[-14,20.6],[-18.4,19]],'#c7c79a',1.7,.34,.6)}
 function nuca(){
  for(const s of[-1,1])forma([[s*13,-19],[s*17,-20.5],[s*18.6,-16.5],[s*17,-11.5],[s*13.5,-11]],{base:'#e2a673',tex:[['grano',.8]],borde:1,canto:.5,tinta:1.1,j:.2});
  forma([[-9,1],[-14,-8],[-15,-18],[-13,-28],[0,-34],[13,-28],[15,-18],[14,-8],[9,1],[0,3]],{base:C.piel,tex:[['mancha',.25,.4],['grano',.8]],vol:.9,tinta:1.35,dentro:()=>mancha2([[-15,-34],[15,-34],[16,-20],[-16,-20]],'#5a2a16',.55,1.6)});
  for(const[x,y,r,l]of[[-11,-22,1.9,11],[-7,-22,1.75,14],[-3,-22,1.65,15.5],[1,-22,1.55,16],[5,-22,1.42,15],[9,-22,1.3,13],[12,-22,1.2,10],[-9,-17,1.8,11],[-1,-17,1.6,13],[7,-17,1.4,11]])mechon(x,y,r,l,5.4)}
 function cuelloEspalda(){forma([[-16,-3],[-10,-8],[0,-9],[10,-8],[16,-3],[16,3],[8,7.4],[0,8.4],[-8,7.4],[-16,3]],{...LANA,vol:1,tinta:1.35,rayado:.35,sep:1.6,dentro:b=>{punto(b,0);mancha2([[-15,-10],[15,-10],[14,-6],[0,-5.4],[-14,-6]],'#3a0f08',.6,1)}});raya([[-15.6,.6],[-5,2.6],[6,2.6],[15.6,.6]],.9);forma([[-5,-4],[2,-5.6],[6,-1],[4,6],[-3,6.6],[-6.6,2]],{...LANA,vol:1,tinta:1.25,dentro:b=>punto(b,.5)})}
 function botaDetras(){const B={base:C.bota,tex:[['cuero',.8,.3],['mancha',.5,.4],['grano',.8]],vol:1.1,tinta:1.25};
  forma([[-5,-6.4,1],[5,-6.4,1],[5.4,0],[6,5],[5,7.4],[-5,7.4],[-6,5],[-5.4,0]],B);raya([[0,-5],[.3,6]],.7);forma([[-6.2,5.8,1],[6.2,5.8,1],[6,9,1],[-6,9,1]],{base:'#2a180d',tex:[['grano',.6]],vol:.4,borde:.6,canto:.3,tinta:.95,j:.15});
  forma([[-5.8,-8.4,1],[5.8,-8.4,1],[5.8,-4.8,1],[-5.8,-4.8,1]],{...B,base:'#8a5f38',borde:.7,canto:.4,tinta:1})}

 /* ---------- sus cosas ---------- */
 function maletin(){ // origen en el centro del asa; el cuerpo cuelga de y=6 a y=34
  // lo que asoma: una partitura enrollada
  c.save();c.translate(12,7);c.rotate(.24);forma([[-2.6,-7,1],[2.6,-7,1],[2.6,6,1],[-2.6,6,1]],{base:'#e6d3a2',tex:[['mancha',.4,.4],['grano',.8]],vol:.9,lx:0,ly:.5,sx:1,sy:.5,borde:.8,canto:.5,tinta:1});forma(redondo(0,-7,2.6,1.1),{base:'#c9b07a',tex:[],borde:.4,tinta:.8,j:.1});raya([[.9,-7],[0,-6.5],[-.9,-7],[.2,-7.5]],.4);c.restore();
  forma([[-22.5,8.4],[-20,6.4],[0,5.6],[20,6.4],[22.5,8.4],[23,20],[22.6,32.4],[20.4,34.2],[0,34.6],[-20.4,34.2],[-22.6,32.4],[-23,20]],{base:'#84552c',tex:[['vetaH',1,.3],['mancha',.7,.4],['grano',.8]],vol:1,tinta:1.55,rayado:.42,sep:1.5,ang:-.9,filo:.3});
  raya([[-22.6,14.6],[0,13.6],[22.6,14.6]],1.05);raya([[-22.4,24],[-8,24.6]],.45,{al:.5});raya([[6,25],[22.4,24.2]],.45,{al:.5});
  // correas
  for(const x of[-13,13]){forma([[x-2.7,5.8,1],[x+2.7,5.8,1],[x+2.8,34.4,1],[x-2.8,34.4,1]],{base:'#5a3820',tex:[['cuero',.9,.3],['grano',.8]],vol:.8,lx:0,ly:.3,sx:1,sy:.6,borde:.9,canto:.5,tinta:1.05,j:.15});costura([[x-1.8,7],[x-1.8,33]],'#c79a5c',1.7,.33,.7);costura([[x+1.8,7],[x+1.8,33]],'#c79a5c',1.7,.33,.7);forma([[x-3.5,15.6,1],[x+3.5,15.6,1],[x+3.5,20.6,1],[x-3.5,20.6,1]],LATON);forma([[x-2,16.9,1],[x+2,16.9,1],[x+2,19.3,1],[x-2,19.3,1]],{base:'#4a2c17',tex:[],vol:0,borde:0,tinta:.5,j:.05})}
  // cantoneras
  for(const[x,y,a,b]of[[-22.6,7,1,1],[22.6,7,-1,1],[-22.6,34,1,-1],[22.6,34,-1,-1]]){forma([[x,y,1],[x+a*6,y,1],[x+a*3.4,y+b*3.4],[x,y+b*6,1]],{...LATON,tinta:.9});chincheta(x+a*1.9,y+b*1.9,.55)}
  // cerradura
  forma([[-4,11,1],[4,11,1],[4.2,18],[2,20.6],[-2,20.6],[-4.2,18]],{...LATON,tinta:1});c.save();c.fillStyle='#1c0e06';c.beginPath();c.arc(0,15,1.15,0,7);c.fill();c.beginPath();c.moveTo(-.6,15.4);c.lineTo(.6,15.4);c.lineTo(1,18.4);c.lineTo(-1,18.4);c.fill();c.restore();
  // sello con una nota
  c.save();c.translate(-.4,27.6);c.rotate(-.08);forma(redondo(0,0,5,4.2),{base:'#d9c08a',tex:[['mancha',.5,.3],['grano',.8]],vol:.4,borde:.6,canto:.4,tinta:.75,j:.2});raya([[.8,1.6],[.8,-2.6],[2.6,-1.4]],.7,{punta:.1,col:'#7a2c18'});c.fillStyle='#7a2c18';c.beginPath();c.ellipse(-.1,1.7,1.25,.9,-.4,0,7);c.fill();c.restore();
  // asa
  for(const x of[-8,8])forma([[x-1.9,4.4,1],[x+1.9,4.4,1],[x+1.9,7.4,1],[x-1.9,7.4,1]],{...LATON,tinta:.85});
  const as=curva([[-8,5],[-7.6,1.4],[-4.6,-.3],[0,-.6],[4.6,-.3],[7.6,1.4],[8,5]],false);trazo2(as,3.3,{punta:0,nervio:.15});trazo2(as,1.9,{punta:0,nervio:.15,col:'#8a5a30',al:1});trazo2(as.map(([x,y])=>[x-.2,y-.45]),.5,{col:'#e0b27a',al:.7})}
 function correas(){for(const s of[-1,1]){const p=curva([[s*8,-39],[s*10.6,-33],[s*10.8,-22]],false);trazo2(p,4.4,{punta:0,nervio:.1});trazo2(p,2.9,{punta:0,nervio:.1,col:'#6b4327',al:1});costura(p.filter((_,i)=>i%6===0),'#c79a5c',1.6,.34,.7)}}
 function mazo(){ // origen en el agarre; la cabeza queda arriba
  forma([[-1.7,10],[0,10.8],[1.7,10],[1.5,-10],[1.7,-28,1],[-1.7,-28,1],[-1.5,-10]],{base:'#9a6c38',tex:[['veta',.9,.3],['grano',.8]],vol:.9,lx:0,ly:.5,sx:1,sy:.5,borde:.8,canto:.4,tinta:1.1,j:.15});
  for(const y of[2,4,6,8])raya([[-1.9,y-.4],[1.9,y+.4]],.75,{col:'#3a2012',punta:.1});
  forma([[-12.6,-37.6],[-10.4,-39],[10.4,-39],[12.6,-37.6],[13,-31],[12.6,-25.4],[10.4,-24],[-10.4,-24],[-12.6,-25.4],[-13,-31]],{base:'#a87a40',tex:[['vetaH',1,.3],['mancha',.5,.4],['grano',.8]],vol:1.05,tinta:1.4,rayado:.4,sep:1.4,filo:.35});
  for(const x of[-9.4,9.4]){forma([[x-1.8,-39.4,1],[x+1.8,-39.4,1],[x+1.8,-23.6,1],[x-1.8,-23.6,1]],{...LATON,lx:.2,ly:0,sx:.8,sy:1});for(const y of[-36,-27])chincheta(x,y,.6)}
  raya([[-5,-35],[1,-35.6],[5,-34.6]],.45,{al:.6});raya([[-4,-28],[2,-28.4]],.45,{al:.6});forma(redondo(0,-31.4,2.2,2),{base:'#6d4523',tex:[['grano',.8]],vol:.4,borde:.5,canto:.3,tinta:.7,j:.1})}
 // Fuelle de mano, visto de canto. Origen en la bisagra, con la boca hacia la derecha.
 function fuelleBoca(){forma([[3,-2.6],[10,-1.9],[19,-1.3],[20.6,-2,1],[20.8,2,1],[19,1.3],[10,1.9],[3,2.6]],{...LATON,tinta:1.1,lx:.3,ly:0,sx:.6,sy:1});forma([[-5,-4.6],[2,-4.4],[5.4,-2.8],[5.4,2.8],[2,4.4],[-5,4.6]],{base:'#7a4f2a',tex:[['vetaH',.9,.3],['grano',.8]],vol:1,tinta:1.2,lx:.2,ly:0,sx:.6,sy:1});chincheta(-1.6,0,1.25);raya([[3.6,-3.2],[3.6,3.2]],.6)}
 function fuellePala(){ // tabla de arriba; la de abajo es su reflejo
  forma([[0,-2.2],[-8,-3.4],[-22,-3.8],[-33,-3.4],[-37,-2.4],[-46,-2.6],[-49.6,-1],[-49.4,1.4],[-46,2],[-37,1.2],[-22,1.2],[-8,.9],[0,.6]],{base:'#8f6233',tex:[['vetaH',1,.3],['grano',.8]],vol:.9,lx:.4,ly:0,sx:.5,sy:1,tinta:1.25,borde:1,canto:.5,filo:.3});for(const x of[-7,-15,-23,-31])chincheta(x,-.4,.7);raya([[-42,-1.4],[-47,-1]],.4,{al:.5})}
 function fuelleCuero(){ // abierto 40 grados; se estira en vertical según lo abierto que esté
  const a=.35,X=-34,g=(t,k)=>{const r=-X*t;return[-r*Math.cos(a*k),r*Math.sin(a*k)]};
  const arr=[],ab=[];for(let i=1;i<=6;i++){const t=i/6;arr.push(g(t,-1));ab.push(g(t,1))}
  forma([[0,-1.2,1],...arr.slice(0,-1),[...arr[5],1],[X-4.5,-6],[X-5.4,0],[X-4.5,6],[...ab[5],1],...ab.slice(0,-1).reverse(),[0,1.2,1]],{base:'#8f3a22',tex:[['cuero',1,.3],['mancha',.6,.4],['grano',.9]],vol:1,lx:.4,ly:0,sx:.6,sy:1,tinta:1.2,dentro:()=>{for(let i=1;i<=6;i++){const r=-X*(i/6.2)+1;mancha2([[-r,-16],[-r+2,-16],[-r+1,0],[-r+2,16],[-r,16],[-r-1.2,0]],'#1e0905',.55,.6);mancha2([[-r-3,-16],[-r-2,-16],[-r-3,0],[-r-2,16],[-r-3,16],[-r-4,0]],'#ffb183',.28,.5)}}});
  for(let i=1;i<=6;i++){const r=-X*(i/6.2)+1,h=Math.tan(a)*r*.93;raya([[-r,-h],[-r-1.6,0],[-r,h]],.85,{punta:.2})}}

 // Diapasón. Origen en el mango.
 function diapason(){const u=curva([[-3.4,-21],[-3.4,-9],[-2.4,-5.6],[0,-4.4],[2.4,-5.6],[3.4,-9],[3.4,-21]],false),m=curva([[0,-4.4],[0,5]],false);for(const q of[u,m])trazo2(q,2.9,{punta:0,nervio:.1});for(const q of[u,m])trazo2(q,1.5,{punta:0,nervio:.1,col:'#e8c987',al:1});trazo2(u.map(([x,y])=>[x-.35,y]),.4,{col:'#fff3cf',al:.8})}
 /* Caja en unidades [x0,y0,x1,y1] alrededor del origen, y dibujo. */
 const piezas={
  cabeza:[[-24,-38,22,8],()=>cabeza()],cabeza_calva:[[-24,-46,22,8],()=>cabeza(true)],nariz:[[-6,-6,24,13],nariz],ojo_a:[[-8,-9,8,11],()=>ojoBlanco(5.3)],ojo_b:[[-8,-9,8,11],()=>ojoBlanco(5)],pupila:[[-4,-4,4,4],pupila2],
  parpado_1:[[-8,-9,8,9],()=>parpadoDe(5.3,.3)],parpado_2:[[-8,-9,8,9],()=>parpadoDe(5.3,.55)],cerrado:[[-8,-9,8,10],()=>ojoCerrado(5.3,false)],risa:[[-8,-9,8,10],()=>ojoCerrado(5.3,true)],prieto:[[-8,-9,8,10],()=>ojoApretado(5.3)],ceja:[[-8,-5,8,4],ceja],
  ...Object.fromEntries(Object.entries(BOCA).map(([k,f])=>['boca_'+k,[[-9,-8,8,10],f]])),
  cuello:[[-22,-12,22,12],cuello],cola:[[-8,-6,8,14],colaDe(false)],cola_crema:[[-8,-6,8,14],colaDe(true)],cola_fin:[[-8,-6,8,18],colaFin],
  gorro_base:[[-28,-32,31,10],gorroBase],gorro_medio:[[-15,-25,14,10],gorroMedio],gorro_punta:[[-14,-32,10,8],gorroPunta],
  tronco:[[-20,-47,23,8],()=>tronco()],tronco_diapason:[[-20,-47,23,8],()=>tronco(true)],faldon_atras:[[-26,-5,7,29],faldonAtras],faldon_delante:[[-15,-5,19,26],faldonDelante],
  muslo:[[-10,-10,10,22],muslo],canilla:[[-10,-9,10,19],canilla],bota:[[-11,-13,20,13],bota],
  brazo:[[-10,-10,10,23],brazo],antebrazo:[[-10,-9,10,18],antebrazo],mano:[[-9,-6,10,15],mano],puno:[[-9,-6,9,12],puno],mano_dorso:[[-9,-7,9,13],manoDorso],
  espalda:[[-22,-47,22,9],espalda],faldon_espalda:[[-24,-5,6,28],faldonEspalda],nuca:[[-23,-38,23,8],nuca],cuello_espalda:[[-20,-13,20,12],cuelloEspalda],bota_detras:[[-10,-13,10,13],botaDetras],
  maletin:[[-27,-5,27,39],maletin],correas:[[-16,-44,16,-16],correas],mazo:[[-17,-43,17,14],mazo],
  diapason:[[-7,-25,7,9],diapason],
  fuelle_boca:[[-9,-8,24,8],fuelleBoca],fuelle_pala:[[-54,-8,4,6],fuellePala],fuelle_cuero:[[-44,-18,4,18],fuelleCuero],
 };
 return {piezas,detalle:D};
})();
