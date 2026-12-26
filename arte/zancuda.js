// Zancuda: un metrónomo de madera sobre cuatro patas de alambre. Origen del cuerpo en la cadera.
function zcuerpo(p,base,o={}){pieza(tiembla(p,1.1),{base,tex:[['veta',.9],['mancha',.8],'grano'],vol:.75,trama:.4,sep:4.5,borde:6,tinta:2.5});
 for(const y of o.listones||[-14]){const w=o.w||50;pieza(rec(-w,y-6,w*2,12,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.4,borde:3,tinta:1.7});for(const x of[-w+8,0,w-8])remache(x,y,2.2)}
 if(o.dentro)o.dentro()}
function zcara(x,y,e,boca,ab=1){c.save();c.translate(x,y);c.scale(e,e);for(const[a,b,r]of[[-19,0,17],[20,-4,21]]){c.save();c.translate(a,b);ojo(r);if(ab<1){c.beginPath();c.rect(-r-6,-r-6,2*r+12,(2*r+8)*(1-ab));c.clip();parpado(r)}c.restore()}c.translate(0,42);c.scale(.72,.72);BOCAS[boca]();c.restore()}
const ZC={
 oculto(){zcuerpo(sm([[-50,0],[-40,-78],[-28,-140],[0,-152],[28,-140],[40,-78],[50,0]],true,5),'#7d5f3e');zcara(-6,-92,.8,'silbato',.5)},
 inflarse(){zcuerpo(sm([[-52,2],[-96,-46],[-104,-108],[-62,-164],[0,-182],[62,-164],[104,-108],[96,-46],[52,2]],true,5),'#bd622a',{w:58,dentro(){for(let i=0;i<14;i++){const t=i/14*6.28;linea([[Math.cos(t)*96,-92+Math.sin(t)*80],[Math.cos(t)*78,-92+Math.sin(t)*64]],1.6,.6)}brillo(-52,-140,26,12,-.6)}});zcara(-10,-112,1.05,'silbato')},
 aflojarse(){zcuerpo(sm([[-72,6],[-84,-18],[-58,-44],[-20,-62],[26,-56],[70,-34],[90,-4],[60,8]],true,5),'#3f8c8c',{listones:[],dentro(){for(let i=0;i<9;i++){const x=rr(-60,50),y=rr(-40,-8);linea([[x,y],[x+16,y+7],[x+34,y+3]],1.8,.65)}}});zcara(-14,-34,.72,'mustia',.3)},
 chirriar(){const p=[];const lado=s=>{for(let i=0;i<7;i++){const y=-6-i*27,w=44-i*3.6;p.push([s*w,y],[s*(w+27),y-13])}};lado(1);p.push([14,-206],[0,-190],[-14,-206]);const d=[];for(let i=6;i>=0;i--){const y=-6-i*27,w=44-i*3.6;d.push([-(w+27),y-13],[-w,y])}zcuerpo(lin([...p,...d],true,5),'#c9ac2c',{w:40});zcara(-4,-118,.86,'grito')},
 embestir(){zcuerpo(sm([[-40,6],[-86,-60],[-132,-112],[-60,-126],[10,-122],[44,-70],[52,2]],true,5),'#82508c',{w:42,dentro(){for(let i=0;i<7;i++)linea([[36-i*2,-22-i*14],[-10+rr(-10,10),-18-i*14]],1.6,.5)}});zcara(-48,-84,.86,'silbato',.65)},
 afinada(){zcuerpo(sm([[-52,0],[-44,-80],[-32,-146],[0,-160],[32,-146],[44,-80],[52,0]],true,5),'#d39a3f',{dentro(){brillo(-22,-128,9,20,.2)}});zcara(-6,-96,.84,'sonrisa',0)},
};
// Péndulo con su pesa. Origen en el eje.
function zpendulo(){linea([[0,0],[0,-104]],3.4,1,'#a8915c',false);pieza(tiembla(lin([[-13,-74],[13,-74],[9,-94],[-9,-94]]),.6),{base:'#b08a48',tex:[['oxido',.7]],vol:.7,borde:3,tinta:2});pieza(eli(0,-106,5,5,.3),{base:'#d8b866',tex:[],vol:.6,borde:1,tinta:1.6})}
// Tramo de pata de 150 unidades. Origen en el extremo de arriba.
function zpata(){linea([[0,0],[2,40],[-2,75],[2,112],[0,150]],7,1,'#1a0f07');linea([[0,0],[2,40],[-2,75],[2,112],[0,150]],3.6,1,'#8f7a52');pieza(eli(0,0,5.5,5.5,.3),{base:'#a5823f',tex:[['oxido',.6]],vol:.6,borde:1,tinta:1.7})}
function zpie(){pieza(tiembla(sm([[-16,3],[-15,-7],[-4,-13],[7,-11],[13,-2],[12,4]],true,3),.5),{base:'#5a3b24',tex:['mancha','grano'],vol:.7,borde:3,tinta:1.9})}
// Postura fija, para medallones y viñetas: cadera, giro y pies.
function zancudaFija(g,[cx,cy,giro],pies,dir=1){for(const i of[0,3,1,2]){const hx=cx+[-30,-11,11,30][i],hy=cy,fx=pies[i],dx=fx-hx,dy=-6-hy,d=Math.min(298,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),b=Math.acos(d/300)*(i<2?1:-1)*dir;
  const kx=hx+Math.cos(a+b)*150,ky=hy+Math.sin(a+b)*150;c.save();c.translate(hx,hy);c.rotate(Math.atan2(ky-hy,kx-hx)-1.5708);zpata();c.restore();c.save();c.translate(kx,ky);c.rotate(Math.atan2(-6-ky,fx-kx)-1.5708);zpata();c.restore();c.save();c.translate(fx,0);zpie();c.restore()}
 c.save();c.translate(cx,cy);c.rotate(giro);c.save();c.translate(0,g=='aflojarse'?-40:-120);zpendulo();c.restore();ZC[g]();c.restore()}
const ZRETRATO={inflarse:['#c4602c',.26,0,26],aflojarse:['#2f8488',.34,4,9],chirriar:['#b59d2e',.24,0,28],embestir:['#7f4f88',.32,14,20]};
const zretrato=g=>()=>{const[col,e,x,y]=ZRETRATO[g];medallon(col);c.save();c.beginPath();c.arc(0,0,33,0,7);c.clip();c.translate(x,y);c.scale(e,e);ZC[g]();for(const[a,b]of ZPUPILAS[g]){c.save();c.translate(a,b);pupila();c.restore()}c.restore();tinta(eli(0,0,34,33,.5),2)};
const ZPUPILAS={inflarse:[[-34,-110],[6,-113]],aflojarse:[],chirriar:[[-24,-116],[9,-119]],embestir:[[-68,-81],[-35,-84]]};
