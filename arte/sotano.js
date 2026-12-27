// Sótano: la caldera que daba aire al órgano, la pared de cañerías y un montacargas.
// Caño recto entre dos puntos.
const cano=(x0,y0,x1,y1,w,base='#7d6232')=>{const a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0);c.save();c.translate(x0,y0);c.rotate(a);pieza(rec(0,-w/2,l,w,.8),{base,tex:[['oxido',.9],['verdin',.6],'grano'],borde:3,tinta:2.1,dentro(){const g=c.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'rgba(15,8,3,.35)');g.addColorStop(.3,'rgba(255,225,160,.32)');g.addColorStop(1,'rgba(12,6,3,.7)');c.fillStyle=g;c.fillRect(0,-w/2,l,w)}});c.restore()};
function fondoSotano(){c.fillStyle='#4a3a26';c.fillRect(0,0,W,H);
 for(let y=-6,f=0;y<486;y+=34,f++)for(let x=-40+(f%2)*36;x<1290;x+=72)pieza(rec(x,y,70,32,2),{base:['#5f4c33','#57442d','#66523a'][R()*3|0],tex:[['mancha',.9],['chorro',.4],'grano'],trama:.22,borde:4,bb:3,tinta:1.3});
 halo(640,240,620,'#f0c880',.6);
 for(const[x,w,b]of[[250,50,'#6d5431']])tubo(x,w,-10,500,{base:b,tex:[['oxido',1],['chorro',.8],['verdin',.8],'grano'],cil:.95,trama:.3,m:.8,aros:[70,300]});
 // tablero de las cañerías: cinco por tres huecos de 100
 pieza(rec(562,84,526,330,2),{base:'#4d3a24',tex:[['vetaH',1],['mancha',.9],'grano'],trama:.3,borde:9,tinta:2.7});for(let i=1;i<3;i++)linea([[566,84+i*110],[1084,85+i*110]],1.6,.5);for(const[x,y]of[[576,98],[1074,98],[576,400],[1074,400]])remache(x,y,5);
 cano(420,200,420,60,40);cano(250,46,420,46,28);cano(530,250,578,250,40);
 // la salida de las casas sube al techo; la del órgano entra en el montacargas
 cano(1072,150,1104,150,40);cano(1104,168,1104,-10,38);cano(1072,350,1112,350,40);
 for(const[x,y]of[[1104,150]])pieza(eli(x,y,27,27,.8),{base:'#8b6a35',tex:[['oxido',1],['verdin',.5]],vol:.7,borde:4,tinta:2.3});for(const x of[548,1090])for(const y of x<600?[250]:[350])pieza(rec(x-8,y-27,16,54,1),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.9});
 suelo();
 // caldera
 pieza(tiembla(sm([[288,504],[282,300],[312,214],[420,182],[528,214],[558,300],[552,504]],true,6),1.6),{base:'#6b5232',tex:[['oxido',1],['verdin',.9],['mancha',.8],'grano'],vol:.8,trama:.5,borde:9,tinta:3});
 for(const y of[262,404]){pieza(rec(280,y,280,16,1.6),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.3,borde:4,tinta:2.1});for(let i=0;i<9;i++)remache(296+i*31,y+8,3.2)}
 pieza(tiembla(sm([[356,496],[352,390],[384,340],[420,330],[456,340],[488,390],[484,496]],true,5),1.2),{base:'#8b6a35',tex:[['oxido',1],'grano'],vol:.6,borde:5,tinta:2.4});
 pieza(tiembla(sm([[372,488],[370,398],[392,360],[420,352],[448,360],[470,398],[468,488]],true,5),1),{base:'#0f0804',tex:[],borde:0,tinta:2.6});
 for(let i=0;i<13;i++)pieza(eli(378+i*7,rr(474,486),8,7,.8),{base:'#2c1f16',tex:['grano'],vol:.6,borde:1,tinta:1.4});
 for(let i=0;i<26;i++)pieza(eli(rr(208,286),rr(476,504),rr(7,13),rr(6,10),1),{base:'#221813',tex:['grano'],vol:.7,borde:2,tinta:1.5});
 // escala de mano a la galería
 for(const x of[72,122])linea([[x,-10],[x+3,250],[x-2,506]],9,1,'#1d120a');for(const x of[72,122])linea([[x,-10],[x+3,250],[x-2,506]],5,1,'#a07a48');for(let y=20;y<500;y+=38)pieza(rec(64,y,68,9,1),{base:'#9a7040',tex:[['vetaH',1],'grano'],borde:2,tinta:1.9});
 halo(98,0,170,'#ffe0a0',.55);
 // base de la llave de paso
 pieza(rec(946,690,108,26,1.4),{base:'#5a4022',tex:[['vetaH',1]],vol:.3,borde:5,tinta:2.3});pieza(rec(978,687,44,9,.8),{base:'#120a05',tex:[],borde:0,tinta:1.8});
 // hueco del montacargas
 pieza(rec(1086,176,176,330,2),{base:'#5a4022',tex:[['veta',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:6,tinta:2.7});pieza(rec(1106,196,136,300,1.4),{base:'#120a05',tex:[],borde:0,tinta:2.4});for(const x of[1122,1226])linea([[x,196],[x,496]],3,1,'#4a3a20',false);
 acabar('sotano')}
// Manómetro, sin aguja. La zona buena está arriba, entre dos rojas. Origen en el eje.
function manometro(){pieza(eli(0,0,46,45,1.2),{base:'#8f6d35',tex:[['oxido',1],['verdin',.8],'grano'],vol:.9,trama:.3,borde:5,tinta:2.5});pieza(eli(0,0,36,35,.7),{base:'#ead7a4',tex:[['mancha',.5]],borde:4,tinta:1.9});
 for(const[a0,a1,col]of[[-2.75,-1.95,'#b0402a'],[-1.95,-1.19,'#4f8a4a'],[-1.19,-.39,'#b0402a']]){c.save();c.beginPath();c.arc(0,0,28,a0+.05,a1-.05);c.lineWidth=9;c.strokeStyle=col;c.globalAlpha=.85;c.stroke();c.restore()}
 // el verde también lleva una marca, para no depender del color
 relleno(tiembla(sm([[-6,13],[0,19],[8,8],[1,14]],true,2),.2));for(let i=0;i<7;i++){const t=-2.75+i*.393;linea([[Math.cos(t)*22,Math.sin(t)*22],[Math.cos(t)*33,Math.sin(t)*33]],1.6,.9,undefined,false)}}
function aguja(){pieza(tiembla(lin([[-4,7],[4,7],[1.5,-29],[-1.5,-29]]),.2),{base:'#1d120a',tex:[],borde:0,tinta:1.2});pieza(eli(0,0,6,6,.3),{base:'#c9a24e',tex:[],vol:.7,borde:1,tinta:1.6})}
// Palanca. Origen en el eje, a ras del banco.
const tirador=()=>{linea([[0,4],[0,-70]],11,1,'#1a0f07',false);linea([[0,4],[0,-70]],6.5,1,'#a08850',false);pieza(eli(0,-78,15,15,.8),{base:'#b0522c',tex:[['mancha',.6],'grano'],vol:.8,borde:3,tinta:2.3})};
function montacargas(){pieza(rec(-62,-190,124,190,1.6),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],vol:.3,trama:.35,borde:5,tinta:2.5});pieza(rec(-48,-176,96,160,1.2),{base:'#20140b',tex:[],borde:0,tinta:2});for(let i=-2;i<=2;i++)linea([[i*22,-176],[i*22,-16]],3.2,1,'#6b5630',false);linea([[-48,-96],[48,-96]],3.4,1,'#6b5630',false);linea([[0,-190],[0,-460]],4,1,'#2a1b0e',false)}
// Trampilla en el suelo de la galería. Origen en el centro.
function trampilla(){pieza(tiembla(lin([[-74,-20],[74,-20],[92,22],[-92,22]]),1.4),{base:'#3f2b17',tex:[['vetaH',1],'grano'],borde:4,tinta:2.4});pieza(tiembla(lin([[-60,-14],[60,-14],[74,15],[-74,15]]),1),{base:'#0f0804',tex:[],borde:0,tinta:2});linea([[-24,-14],[-26,14]],4.6,1,'#5a3d20',false);linea([[24,-14],[26,14]],4.6,1,'#5a3d20',false);for(const y of[-6,5])linea([[-24,y],[25,y]],4,1,'#6b4a28',false);halo(0,2,70,'#ffb347',.35)}
// Escala de cuerda. Origen en el gancho de arriba.
function escala(){for(const x of[-20,20])linea([[x,0],[x+3,110],[x-3,220],[x,338]],6,1,'#1d120a');for(const x of[-20,20])linea([[x,0],[x+3,110],[x-3,220],[x,338]],3,1,'#8a6a3a');for(let y=22;y<336;y+=31)pieza(rec(-25,y,50,8,1),{base:'#7a5530',tex:[['vetaH',1],'grano'],borde:2,tinta:1.8})}
const paisajeVineta=(a,b)=>{const g=c.createLinearGradient(0,-140,0,130);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-200,-150,400,300)};
const nubecilla=(x,y,e=1)=>{c.save();c.translate(x,y);c.scale(e,e);vapor();c.restore()};
const vinetaCasas=()=>marco(()=>{paisajeVineta('#8c7446','#d8b872');for(const[x,w,y]of[[-138,66,-150],[-46,58,-96],[52,62,-150],[142,60,-110]])tubo(x,w,y,92,{base:'#7d6238',tex:[['veta',.8],['mancha',.7],'grano'],cil:.8,trama:.25,m:.7});for(const[x,y]of[[-156,-70],[-128,-10],[-60,-40],[34,-80],[60,-20],[126,-50]])ventana(x,y,22,32);nubecilla(-46,-116,.8);nubecilla(-30,-136,.6);nubecilla(142,-128,.8);sueloVineta();
 for(const[x,col,g]of[[-92,'#8c3d22','#4a3524'],[-6,'#4d6a62','#8a6a34'],[92,'#6a4c5c','#5b6a55']]){c.save();c.translate(x,112);c.scale(1.15,1.15);paseante(col,g)();c.restore()}});
const vinetaOrgano=()=>marco(()=>{paisajeVineta('#5f4c2e','#b99a5a');halo(0,-40,190,'#ffe0a0',.7);for(let i=0;i<7;i++){const a=Math.abs(i-3);tubo(-120+i*40,34,-122+a*20,92,{base:['#b08a48','#8f7236'][i%2],tex:[['oxido',.6],['verdin',.5],'grano'],cil:.95,trama:.25,m:.7,boca:20});nubecilla(-120+i*40,-134+a*20,.55)}for(const[x,y]of[[-158,-70],[146,-84],[-80,-118],[86,-120]]){linea([[x,y],[x+8,y-3],[x+9,y-30],[x+21,y-23]],3.2,1,'#3a1c0c');pieza(eli(x+1,y,8,6,.4,-.3),{base:'#3a1c0c',tex:[],borde:0,tinta:1.2})}sueloVineta()});

// Tramos de cañería, sobre un hueco de 100 x 100. La recta va de arriba abajo; el codo, de arriba a la derecha.
const brida=(x,y,vertical)=>{pieza(vertical?rec(x-7,y-26,14,52,1):rec(x-26,y-7,52,14,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.4]],vol:.3,borde:2,tinta:1.9})};
function canoRecta(){cano(0,-50,0,50,36,'#8a6c38');brida(0,-42,false);brida(0,42,false)}
function canoCodo(){const q=[];for(let i=0;i<=10;i++){const t=Math.PI+i/10*-Math.PI/2;q.push([50+Math.cos(t)*68,-50+Math.sin(t)*68])}const r=[];for(let i=10;i>=0;i--){const t=Math.PI+i/10*-Math.PI/2;r.push([50+Math.cos(t)*32,-50+Math.sin(t)*32])}
 pieza(tiembla(lin([...q,...r]),.8),{base:'#8a6c38',tex:[['oxido',.9],['verdin',.6],'grano'],borde:4,tinta:2.2,dentro(){c.lineWidth=9;c.strokeStyle='rgba(255,225,160,.28)';c.filter=`blur(${3*S}px)`;c.beginPath();c.arc(50,-50,56,Math.PI/2,Math.PI);c.stroke();c.lineWidth=12;c.strokeStyle='rgba(12,6,3,.45)';c.beginPath();c.arc(50,-50,36,Math.PI/2,Math.PI);c.stroke();c.filter='none'}});brida(0,-42,false);brida(42,0,true)}
// Costra de óxido que no deja girar un tramo. Origen en el centro.
function costra(){for(let i=0;i<26;i++){const t=rr(0,6.283),d=rr(0,30);pieza(eli(Math.cos(t)*d,Math.sin(t)*d,rr(5,13),rr(4,10),1.4),{base:['#a4561f','#8a3f1a','#b8692c'][i%3],tex:[['mancha',1],'grano'],vol:.6,borde:1,tinta:1.4})}linea([[-34,-20],[-6,4],[30,24]],2.4,.9)}
// boca de la rampa del carbón, a ras de suelo; origen: su centro
function carbonera(){pieza(tiembla(lin([[-76,-44],[-64,-60],[64,-60],[76,-44],[76,40],[-76,40]]),1.3),{base:'#5d5540',tex:[['oxido',1],['mancha',.8],'grano'],vol:.4,borde:5,tinta:2.7});pieza(tiembla(lin([[-58,-36],[-50,-46],[50,-46],[58,-36],[58,36],[-58,36]]),1),{base:'#0c0705',tex:[],borde:0,tinta:2.3});linea([[-40,34],[-8,-30]],3,.6,'#3f2b17',false);linea([[44,34],[14,-30]],3,.6,'#3f2b17',false);for(const[x,y]of[[-68,-46],[68,-46],[-68,32],[68,32]])remache(x,y,3.4);for(let i=0;i<11;i++)pieza(eli(rr(-50,50),36+rr(-3,8),rr(7,12),rr(5,9),1),{base:'#221813',tex:['grano'],vol:.7,borde:2,tinta:1.5})}
