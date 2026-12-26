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
function penumbra(){c.save();{const g=c.createRadialGradient(640,330,260,640,360,860);g.addColorStop(0,'rgba(20,10,4,0)');g.addColorStop(1,'rgba(14,7,2,.86)');c.fillStyle=g;c.fillRect(0,0,W,H)}c.restore();}
function fondo(){
c.fillStyle='#a8935c';c.fillRect(0,0,W,H);
{const g=c.createRadialGradient(560,210,20,600,300,820);g.addColorStop(0,'#f0dca0');g.addColorStop(.3,'#c2a868');g.addColorStop(.7,'#74603a');g.addColorStop(1,'#35281a');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.7;c.drawImage(T.mancha,0,0);c.globalAlpha=1}
// lejos
for(let i=0;i<17;i++){const x=i*82+rr(-12,12),w=rr(42,72);tubo(x,w,rr(-20,130)*(Math.abs(i-7)<4?1:.2),470,{base:'#b09a62',tex:[['mancha',.5],['veta',.35]],cil:.55,trama:.1,m:.5,t:.9,boca:rr(250,370),aros:[rr(160,220)]})}
for(let i=0;i<9;i++)ventana(rr(60,1200),rr(120,330),9,16,R()<.7);
velo('#d9c284',[.55,.3]);halo(560,190,420,'#ffe9b0',.55);
// medio: casas en los tubos
const M=[[40,96,-10,'#6d5431'],[150,78,-10,'#7d6238'],[262,104,40,'#6b5836'],[384,72,-10,'#80663c'],[912,84,-10,'#7b6038'],[1018,110,30,'#6a5433'],[1138,82,-10,'#7a5e36'],[1246,106,-10,'#5f4828']];
for(const[x,w,y,b]of M)tubo(x,w,y,500,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,boca:x==262||x==1018?0:rr(330,400),aros:[rr(70,120),rr(215,240)]});
{c.save();const lum=[[262,130],[1018,130]];for(const[x,y]of lum){ventana(x-24,y+30,18,30);ventana(x+6,y+34,18,30,false);
 // tejadillo y balcon
 pieza(tiembla(lin([[x-68,y+18],[x-50,y-6],[x+52,y-10],[x+70,y+16]]),1.4),{base:'#5b3a22',tex:[['vetaH',1],'grano'],trama:.4,borde:4});
 pieza(rec(x-64,y+86,128,9),{base:'#5a4022',tex:[['vetaH',1],'grano'],borde:3});for(let i=0;i<8;i++)linea([[x-60+i*17,y+86],[x-60+i*17+rr(-2,2),y+66]],1.5,.9);linea([[x-64,y+66],[x,y+68],[x+64,y+65]],2);
 // puerta
 pieza(tiembla(sm([[x-20,300],[x-20,262],[x,240],[x+20,262],[x+20,300]].map(([a,b])=>[a,b]),true,4),.8),{base:'#3d2916',tex:[['veta',1]],borde:4});remache(x+12,278,2)}
 c.restore()}
cable([300,60],[930,40],70);cable([330,150],[1000,120],60,1.2);cable([0,200],[250,170],35,1.3);cable([1060,210],[1280,170],30,1.3);
velo('#c9a964',[.2,.05]);
// escaleras de mano y reloj de presion
{const e=(x0,y0,x1,y1,n)=>{linea([[x0,y0],[x1,y1]],3,.95,'#2c1b0e',false);linea([[x0+22,y0],[x1+24,y1]],3,.95,'#2c1b0e',false);for(let i=1;i<n;i++){const t=i/n;linea([[x0+(x1-x0)*t-2,y0+(y1-y0)*t],[x0+(x1-x0)*t+25,y0+(y1-y0)*t+rr(-2,2)]],2.6,.9,'#3b2614',false)}};e(158,180,196,478,15);e(948,238,930,478,12);
 pieza(eli(404,205,23,23,.7),{base:'#8b6a35',tex:[['oxido',1],['verdin',.8]],vol:.9,borde:4});pieza(eli(404,205,16,16,.4),{base:'#ead7a4',tex:[['mancha',.4]],borde:3,tinta:1.2});linea([[404,206],[412,196]],2);for(let i=0;i<9;i++){const t=2.4+i*.55;linea([[404+Math.cos(t)*12,205+Math.sin(t)*12],[404+Math.cos(t)*15,205+Math.sin(t)*15]],1.1,.9,undefined,false)}}
suelo();
// caja de engranajes y tuberia derecha
pieza(sm([[1130,500],[1128,430],[1140,404],[1210,398],[1290,402],[1290,506]],true),{base:'#5a4a2e',tex:[['oxido',1],['verdin',.8],'grano'],vol:.8,trama:.5});
c.save();c.filter=`blur(${5*S}px)`;c.fillStyle='#0f0804';c.beginPath();c.moveTo(-20,-20);c.lineTo(70,-20);c.bezierCurveTo(30,120,46,300,-20,420);c.fill();c.beginPath();c.moveTo(1300,-20);c.lineTo(1215,-20);c.bezierCurveTo(1262,90,1236,240,1300,360);c.fill();c.lineWidth=16;c.strokeStyle='#0f0804';c.beginPath();c.moveTo(1010,-20);c.bezierCurveTo(1080,60,1200,40,1300,110);c.stroke();c.restore();
penumbra();
}

// Colgada de su propio cable: el origen está en el techo, para que se balancee.
function lampara(){linea([[0,0],[1,118]],1.5);pieza(tiembla(lin([[-7,118],[7,118],[25,138],[-25,138]]),.8),{base:'#4f4a35',tex:[['oxido',1],'grano'],vol:.6,borde:3});pieza(eli(0,141,9,8,.3),{base:'#3a2c1c',tex:['grano'],vol:.5,borde:1,tinta:1.2})}
// Bombilla encendida, sobre la apagada. Origen en su centro.
function bombillaLuz(){c.fillStyle='#ffe7a6';c.beginPath();c.ellipse(0,-1,9.5,8.5,0,0,7);c.fill()}
const prenda=(base,i)=>pieza(tiembla(sm([[-9,0],[9,0],[12+i,28],[2,24],[-11,30]],true,4),1),{base,tex:['mancha','grano'],trama:.4,borde:3,tinta:1.2});
function rayos(){c.filter=`blur(${16*S}px)`;for(const[a,b,d,e,al]of[[470,600,520,900,.2],[610,660,760,900,.18],[330,390,240,400,.13]]){c.fillStyle=`rgba(255,214,130,${al})`;c.beginPath();c.moveTo(a,-30);c.lineTo(b,-30);c.lineTo(e,600);c.lineTo(d,600);c.fill()}c.filter='none'}
function destello(){const g=c.createRadialGradient(0,0,0,0,0,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-64,-64,128,128)}
