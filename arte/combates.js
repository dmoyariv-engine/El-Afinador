// Combate 2: debajo de Zancuda. Siete tablas vistas desde un poco más arriba que el suelo.
const TABLA=i=>190+i*150;
function fondoZancos(){c.fillStyle='#b39d64';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(640,240,20,640,320,820);g.addColorStop(0,'#f6e6b4');g.addColorStop(.35,'#c6ad70');g.addColorStop(.75,'#6f5b38');g.addColorStop(1,'#33271a');c.fillStyle=g;c.fillRect(0,0,W,H)}
 for(let i=0;i<14;i++){const x=i*98+rr(-20,20);tubo(x,rr(36,66),rr(-20,240),760,{base:'#b7a26a',tex:[['mancha',.5],['veta',.3]],cil:.5,trama:.1,m:.6,t:.9,boca:rr(330,440)})}
 for(let i=0;i<8;i++)ventana(rr(60,1200),rr(180,430),9,16,R()<.7);velo('#dcc78c',[.45,.6]);halo(640,250,420,'#fff0c4',.5);
 for(const[x,w,b]of[[28,120,'#6d5431'],[1252,118,'#6a5433']])tubo(x,w,-10,760,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,aros:[140+rr(-20,20),390+rr(-20,20)]});
 cable([60,150],[1240,120],60);
 // vacío bajo la pasarela
 {const v=c.createLinearGradient(0,520,0,720);v.addColorStop(0,'rgba(60,44,24,0)');v.addColorStop(.45,'rgba(40,28,15,.75)');v.addColorStop(1,'rgba(8,5,2,.98)');c.fillStyle=v;c.fillRect(0,520,W,200)}
 for(const x of[70,1210]){pieza(rec(x-13,392,26,230,1.6),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],cil:.6,trama:.4,borde:5,tinta:2.5});pieza(eli(x,388,17,14,.8),{base:'#a5823f',tex:[['oxido',.9]],vol:.7,borde:3,tinta:2.2})}
 cable([70,404],[1210,404],52,3);for(let i=0;i<8;i++){const x=115+i*150,t=(x-70)/1140;linea([[x,404+4*52*t*(1-t)],[x+rr(-4,4),548]],1.8,.9)}
 // viga que las sujeta, y las tablas con su canto
 pieza(rec(60,618,1160,20,2),{base:'#3f2b17',tex:[['vetaH',1],'grano'],trama:.4,borde:4,tinta:2.4});
 for(let i=0;i<7;i++){const x=TABLA(i),k=(x-640)*.05;pieza(tiembla(lin([[x-66-k,546],[x+66-k,546],[x+71,612],[x-71,612]]),1.4),{base:['#8a6134','#7d5730','#93683a'][i%3],tex:[['vetaH',1],['mancha',.7],'grano'],vol:.3,trama:.2,borde:5,tinta:2.4});
  pieza(rec(x-71,612,142,17,1.2),{base:'#54391f',tex:[['vetaH',1],'grano'],borde:3,tinta:2.3});for(const s of[-1,1]){remache(x+s*54,558,2.6);remache(x+s*58,601,3)}}
 penumbra()}
// Luz sobre una tabla. Origen en el centro de la tabla.
function tablaLuz(){c.filter=`blur(${5*S}px)`;c.fillStyle='rgba(255,226,150,.85)';c.fill(P(lin([[-58,-26],[58,-26],[62,26],[-62,26]])));c.filter='none'}
// Aviso de dónde va a pisar: la sombra del pie y su cerco.
function pisada(){c.save();c.filter=`blur(${5*S}px)`;c.fillStyle='rgba(10,5,2,.8)';c.beginPath();c.ellipse(0,0,46,17,0,0,7);c.fill();c.restore();for(const[w,col,al]of[[8,'#1a0f07',.9],[4.4,'#e8733a',1]]){for(let i=0;i<8;i++){const a=i/8*6.283+.08,p=[];for(let k=0;k<=5;k++){const t=a+k/5*.58;p.push([Math.cos(t)*54,Math.sin(t)*21])}tinta(p,w,false,al,col,1)}}
 relleno(tiembla(lin([[-15,-13],[15,-13],[0,9]]),.4))}
// Tramo largo de zanco. Origen arriba.
function zanco(){linea([[0,0],[3,75],[-3,150],[3,225],[0,300]],11,1,'#1a0f07');linea([[0,0],[3,75],[-3,150],[3,225],[0,300]],6.4,1,'#8f7a52');for(const y of[70,150,232])pieza(rec(-7,y,14,9,.6),{base:'#8b6a35',tex:[['oxido',.9]],borde:1,tinta:1.7});pieza(eli(0,0,10,10,.5),{base:'#a5823f',tex:[['oxido',.6]],vol:.7,borde:2,tinta:2})}
function zancoPie(){pieza(tiembla(sm([[-32,5],[-30,-12],[-10,-24],[14,-21],[27,-6],[26,7]],true,4),.7),{base:'#5a3b24',tex:['mancha','grano'],vol:.7,borde:4,tinta:2.3})}
// Mariposa que tensa la pata. Origen en su eje.
const mariposa=on=>()=>{for(const s of[-1,1])pieza(tiembla(sm([[s*6,-4],[s*20,-26],[s*36,-22],[s*36,-4],[s*20,5],[s*6,5]],true,3),.6),{base:on?'#f0bd4e':'#7d6a45',tex:on?[['mancha',.3],'grano']:[['oxido',1],'grano'],vol:.8,trama:.3,borde:3,tinta:2.3});pieza(eli(0,0,13,13,.5),{base:on?'#ffdf94':'#8f6d35',tex:[['oxido',on?.2:.9]],vol:.8,borde:3,tinta:2.3});linea([[-7,0],[7,0]],2.4)};
// Combate 3: la Guardiana, en su percha. Cada tubo cruza el techo y sale por el otro lado.
const PUESTO=i=>130+i*170;
const FLOJO=[['oxido',1],['mancha',.6],'grano'];
function conducto(pts,w,base){const p=lin(pts,false,8);c.save();c.lineJoin='round';c.lineCap='butt';const k=P(p,false);for(const[a,col]of[[w+5,'#1a0f07'],[w,base]]){c.lineWidth=a;c.strokeStyle=col;c.stroke(k)}c.lineWidth=w*.28;c.strokeStyle='rgba(255,232,170,.4)';c.translate(-w*.18,-w*.18);c.stroke(k);c.translate(w*.42,w*.42);c.lineWidth=w*.3;c.strokeStyle='rgba(20,10,4,.4)';c.stroke(k);c.restore();
 for(let i=1;i<pts.length-1;i++)pieza(eli(pts[i][0],pts[i][1],w*.78,w*.78,.8),{base,tex:FLOJO,vol:.8,borde:3,tinta:2})}
function bocina(x,y,s,base){pieza(tiembla(sm([[x-s*10,y-15],[x+s*30,y-20],[x+s*78,y-54],[x+s*88,y],[x+s*78,y+54],[x+s*30,y+20],[x-s*10,y+15]],true,4),1),{base,tex:FLOJO,vol:.8,trama:.35,borde:5,tinta:2.5});pieza(eli(x+s*80,y,13,50,.9),{base:'#1a0f07',tex:[],borde:0,tinta:2.3})}
const COBRE='#a8632f',VERDIN='#5f8a78';
function fondoAcecho(){c.fillStyle='#5b4930';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(640,210,20,640,320,820);g.addColorStop(0,'#c9ab6c');g.addColorStop(.35,'#8a7146');g.addColorStop(.75,'#4c3c24');g.addColorStop(1,'#1d150c');c.fillStyle=g;c.fillRect(0,0,W,H)}
 for(let i=0;i<13;i++){const a=Math.abs(i-6);tubo(76+i*94,80,-20+a*6,560,{base:['#80673a','#735c34'][i%2],tex:[['oxido',.6],['verdin',.6],['mancha',.6],'grano'],cil:.9,trama:.25,m:.8,t:1.2,boca:400-a*9,aros:[70+a*8]})}
 velo('#5a4628',[.5,.35]);halo(640,170,330,'#ffe7b0',.35);
 suelo();c.save();c.globalAlpha=.55;c.fillStyle='#150c06';c.fillRect(0,478,W,242);c.restore();
 // cada tubo, de su boca al techo y al otro lado: se puede seguir con el dedo
 conducto([[PUESTO(1)-62,560],[PUESTO(1)-62,74],[1180,74],[1180,214]],24,COBRE);
 conducto([[PUESTO(5)+62,560],[PUESTO(5)+62,34],[100,34],[100,214]],24,VERDIN);
 c.save();c.translate(1180,214);c.rotate(1.9);bocina(0,0,1,COBRE);c.restore();c.save();c.translate(100,214);c.rotate(-1.9);bocina(0,0,-1,VERDIN);c.restore();
 // percha
 for(const s of[-1,1]){linea([[640+s*150,-10],[640+s*132,292]],7,1,'#1a0f07',false);linea([[640+s*150,-10],[640+s*132,292]],4,1,'#7b6236',false)}
 pieza(rec(490,290,300,20,1.8),{base:'#6a4826',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:5,tinta:2.7});for(const x of[508,772])remache(x,300,4);
 // pedestal del nido
 pieza(tiembla(sm([[566,632],[580,600],[596,560],[684,560],[700,600],[714,632]],true,5),1.2),{base:'#6b5232',tex:[['mancha',1],['oxido',.6],'grano'],vol:.6,trama:.4,borde:6,tinta:2.6});pieza(rec(556,546,168,18,1.4),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.4,borde:4,tinta:2.4});
 penumbra()}
// Columna tras la que se esconde. Origen en el centro de la base.
function columna(){pieza(rec(-50,-318,100,318,2),{base:'#6d5431',tex:[['veta',1],['mancha',.8],['chorro',.6],'grano'],cil:.9,trama:.35,borde:7,tinta:2.8});pieza(rec(-64,-24,128,26,1.6),{base:'#5b3f22',tex:[['vetaH',1],'grano'],vol:.4,borde:5,tinta:2.6});pieza(rec(-60,-334,120,24,1.6),{base:'#5b3f22',tex:[['vetaH',1],'grano'],vol:.4,borde:5,tinta:2.6});for(const y of[-250,-120])pieza(rec(-54,y,108,13,1.2),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],cil:.7,borde:3,tinta:2})}
// Boca donde se golpea para que el ruido salga por la bocina. Origen en el centro.
const golpeador=(base,on)=>()=>{pieza(eli(0,0,33,33,1),{base,tex:FLOJO,vol:.9,trama:.3,borde:4,tinta:2.5});pieza(eli(0,0,20,20,.7),{base:on?'#e4d2a0':'#2a1b0e',tex:on?[['mancha',.6]]:[],borde:3,tinta:2.1});if(on)for(const a of[-.7,0,.7])linea([[Math.cos(a-1.571)*7,Math.sin(a-1.571)*7],[Math.cos(a-1.571)*15,Math.sin(a-1.571)*15]],2.2);else for(const x of[-8,0,8])linea([[x,-13],[x,13]],2.4,1,'#6b5630',false)};
function jiron(){pieza(tiembla(sm([[-30,-8],[-8,-17],[18,-14],[31,-2],[20,6],[27,13],[4,9],[-10,15],[-22,7]],true,3),1),{base:'#a5321f',tex:[['mancha',1],'grano'],vol:.5,trama:.45,sep:3.5,borde:3,tinta:2.1});for(let i=0;i<4;i++)linea([[-18+i*11,-10],[-16+i*11,4]],1.2,.6)}
// Haz del farol. Origen en los ojos; mide 100 de largo para estirarlo.
function haz(){const g=c.createLinearGradient(0,0,0,480);g.addColorStop(0,'rgba(255,226,150,.95)');g.addColorStop(.6,'rgba(255,214,130,.42)');g.addColorStop(1,'rgba(255,205,120,.3)');c.filter=`blur(${9*S}px)`;c.fillStyle=g;c.beginPath();c.moveTo(-26,0);c.lineTo(26,0);c.lineTo(238,476);c.lineTo(-238,476);c.fill();c.filter='none'}
// Dónde mirará después: un ojo pintado en el suelo.
function avisoMirada(){c.save();c.filter=`blur(${7*S}px)`;c.fillStyle='rgba(255,205,120,.3)';c.beginPath();c.ellipse(0,0,196,26,0,0,7);c.fill();c.restore();trazo([[-30,0],[-15,-13],[0,-17],[15,-13],[30,0],[15,12],[0,15],[-15,12],[-30,0]],4);relleno(eli(0,-1,8,8,.4))}
function ondaElegir(){trazo([[-34,-22],[-44,0],[-34,22]],5);trazo([[34,-22],[44,0],[34,22]],5);trazo([[-18,-13],[-23,0],[-18,13]],4.4);trazo([[18,-13],[23,0],[18,13]],4.4);relleno(eli(0,0,8,8,.4))}
Object.assign(IC,{
 esperar(){trazo([[-20,-32],[20,-32]],6,false);trazo([[-20,32],[20,32]],6,false);relleno(tiembla(lin([[-15,-27],[15,-27],[3,0],[15,27],[-15,27],[-3,0]]),.4));c.fillStyle='#a5521f';c.fill(P(lin([[-10,24],[10,24],[0,9]])));c.fill(P(lin([[-7,-16],[7,-16],[1,-3],[-1,-3]])))},
 pausa(){for(const x of[-14,14])relleno(rec(x-7,-26,14,52,.7))},
 ajustes(){const p=[];for(let i=0;i<32;i++){const t=i/32*6.283,r=i%4<2?34:25;p.push([Math.cos(t)*r,Math.sin(t)*r])}relleno(tiembla(lin(p,true,3),.4));pieza(eli(0,0,11,11,.4),{base:'#3a2815',tex:[],borde:2,tinta:2})},
 recuerdos(){relleno(tiembla(lin([[-34,-26],[34,-26],[34,26],[-34,26]]),.7));for(const y of[-19,19])for(let i=0;i<4;i++){c.fillStyle='#3a2815';c.fillRect(-29+i*16,y-4,9,8)}c.fillStyle='#a5321f';c.fill(P(lin([[-8,-10],[-8,10],[11,0]])))},
 nueva(){relleno(tiembla(sm([[0,-34],[16,-10],[17,12],[0,24],[-17,12],[-16,-10]],true,3),.5));trazo([[-9,-1],[-2,6],[5,-2],[11,5]],3.2,false);trazo([[-30,34],[30,34]],5,false)},
 casa(){relleno(tiembla(lin([[-34,-2],[0,-34],[34,-2]]),.6));relleno(rec(-22,-2,44,32,.6));c.fillStyle='#3a2815';c.fillRect(-7,8,14,22)},
 cerrar(){trazo([[-20,-20],[20,20]],8,false);trazo([[20,-20],[-20,20]],8,false)},
 si(){trazo([[-24,0],[-7,18],[26,-20]],8,false)},
});
