// Escenario del combate 1: el interior del órgano. Lo que se mueve va en piezas aparte.
const ventana=(x,y,w,h,luz=true)=>{const p=tiembla(sm([[x,y+h],[x,y+h*.35],[x+w*.5,y],[x+w,y+h*.35],[x+w,y+h]],true,3),.6);c.save();c.fillStyle=luz?'#ffd27a':'#22170d';c.fill(P(p));c.restore();if(luz)halo(x+w/2,y+h/2,w*3.2,'#ffb84a',.4);tinta(p,1.2);linea([[x+w/2,y+2],[x+w/2,y+h]],.9,.7,undefined,false);linea([[x,y+h*.55],[x+w,y+h*.55]],.9,.7,undefined,false)};
function tubo(x,w,y0,y1,o={}){const m=o.m||1;
 pieza(rec(x-w/2,y0,w,y1-y0,1.6),{base:o.base,tex:o.tex,cil:o.cil??1,trama:o.trama??.25,sep:o.sep||6,ang:1.45,tf:u=>u>.6?.75:u<.12?.5:.04,borde:4,tinta:o.t||1.5});
 for(const a of o.aros||[]){pieza(rec(x-w/2-4*m,a,w+8*m,11*m,1),{base:o.aro||'#8b6a35',tex:[['oxido',.8],'grano'],cil:1,borde:2,tinta:1.2});if(m>.7)for(let i=0;i<4;i++)remache(x-w/2+w*(i+.5)/4,a+5.5*m,1.7*m)}
 if(o.boca){const b=o.boca,bw=w*.34;const p=tiembla(sm([[x-bw,b],[x-bw*.6,b-w*.42],[x,b-w*.62],[x+bw*.6,b-w*.42],[x+bw,b]],true,4),.8);
  pieza(p,{base:o.base,tex:o.tex,borde:5,trama:.5,ang:1.4,tinta:1.4,dentro(q){const g=c.createLinearGradient(0,q.y,0,q.y+q.h);g.addColorStop(0,'rgba(255,225,160,.32)');g.addColorStop(1,'rgba(12,6,2,.75)');c.fillStyle=g;c.fillRect(q.x,q.y,q.w,q.h)}});
  pieza(tiembla(sm([[x-bw,b+2],[x,b-5],[x+bw,b+2],[x+bw*.9,b+w*.15],[x,b+w*.2],[x-bw*.9,b+w*.15]],true,4),.7),{base:'#120a05',tex:[],borde:0,tinta:1.5})}
}
const cable=(a,b,k,w=1.6)=>linea([a,[(a[0]*3+b[0])/4,(a[1]*3+b[1])/4+k*.75],[(a[0]+b[0])/2,(a[1]+b[1])/2+k],[(a[0]+b[0]*3)/4,(a[1]+b[1]*3)/4+k*.75],b],w,.85);
const rueda=(x,y,r,n,b)=>{const p=[];for(let i=0;i<n*4;i++){const t=i/(n*4)*6.283,q=(i%4<2)?r:r*.84;p.push([x+Math.cos(t)*q,y+Math.sin(t)*q])}pieza(tiembla(lin(p,true,3),.6),{base:b,tex:[['oxido',1],'grano'],vol:.8,borde:3,tinta:1.5});pieza(eli(x,y,r*.45,r*.45,.6),{base:'#20140a',tex:[],borde:0,tinta:1.3});for(let i=0;i<3;i++){const t=i/3*3.14+.3;linea([[x-Math.cos(t)*r*.5,y-Math.sin(t)*r*.5],[x+Math.cos(t)*r*.5,y+Math.sin(t)*r*.5]],4,1,'#7b5c2c')}remache(x,y,4)};
// Tablones hasta el borde inferior; la línea de suelo está en y = 508.
function suelo(){{const sy=478;pieza(rec(-10,sy,1300,260,1),{base:'#5e452a',tex:[['vetaH',1],['mancha',.9],'grano'],borde:0,tinta:2});
 let y=sy;for(const h of[16,22,30,42,58,80]){c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,220,150,.16)');g.addColorStop(.2,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,4,.5)');c.fillStyle=g;c.fillRect(0,y,W,h);c.restore();y+=h;linea([[0,y+rr(-2,2)],[320,y+rr(-3,3)],[640,y+rr(-3,3)],[960,y+rr(-3,3)],[1280,y+rr(-2,2)]],2.4);for(let i=0;i<4;i++){const x=rr(0,1280);linea([[x,y-h],[x+rr(-6,6),y]],1.6);if(h>35){remache(x-8,y-h*.5,1.8);remache(x+8,y-h*.5,1.8)}}}
 trama({x:0,y:sy,w:W,h:242},.03,7,.3,(u,v)=>.12+.4*Math.abs(u-.45)+.3*v)}}
function penumbra(){c.save();{const g=c.createRadialGradient(640,330,260,640,360,860);g.addColorStop(0,'rgba(20,10,4,0)');g.addColorStop(1,`rgba(${OSCURO},.86)`);c.fillStyle=g;c.fillRect(0,0,W,H)}c.restore();}
// Colgada de su propio cable: el origen está en el techo, para que se balancee.
function lampara(){linea([[0,0],[1,118]],1.5);pieza(tiembla(lin([[-7,118],[7,118],[25,138],[-25,138]]),.8),{base:'#4f4a35',tex:[['oxido',1],'grano'],vol:.6,borde:3});pieza(eli(0,141,9,8,.3),{base:'#3a2c1c',tex:['grano'],vol:.5,borde:1,tinta:1.2})}
// Bombilla encendida, sobre la apagada. Origen en su centro.
function bombillaLuz(){c.fillStyle='#ffe7a6';c.beginPath();c.ellipse(0,-1,9.5,8.5,0,0,7);c.fill()}
function destello(){const g=c.createRadialGradient(0,0,0,0,0,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-64,-64,128,128)}
