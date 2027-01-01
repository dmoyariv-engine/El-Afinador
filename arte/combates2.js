// Combates 4 y 5: las Polillas y el interior de Bostezo. Y las viñetas de sus decisiones.
const COLUMNA_P=i=>160+i*160,FILA_P=f=>170+f*125;
function fondoEnjambre(){c.fillStyle='#3a291c';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(640,190,20,640,320,860);g.addColorStop(0,'#a87f4e');g.addColorStop(.35,'#6a4c32');g.addColorStop(.75,'#36241a');g.addColorStop(1,'#140c08');c.fillStyle=g;c.fillRect(0,0,W,H)}c.globalAlpha=.8;c.drawImage(T.mancha,0,0);c.drawImage(T.cuero,0,0);c.globalAlpha=1;
 for(let i=0;i<9;i++){const x=100+i*136+rr(-20,20);tubo(x,rr(46,74),-20,520,{base:['#5f452e','#553d29'][i%2],tex:[['mancha',1],['veta',.7],['chorro',.7],'grano'],cil:.8,trama:.25,m:.7,t:1.3})}velo('#4a3222',[.5,.4]);
 for(let i=0;i<16;i++)pieza(eli(i<8?rr(-10,150):rr(1130,1290),rr(330,500),rr(22,48),rr(16,30),4,rr(-.6,.6)),{base:['#33241a','#4a3424','#2a1c13'][i%3],tex:['mancha','grano'],vol:.5,borde:4,tinta:1.6});halo(640,170,420,'#f0b870',.3);
 // entibado: una viga por fila y un poste entre columnas
 for(const x of[80,1200]){pieza(rec(x-18,-10,36,600,2),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],cil:.5,trama:.4,borde:6,tinta:2.7})}
 pieza(rec(40,42,1200,26,2),{base:'#5a3d22',...MADERA,trama:.4,borde:6,tinta:2.7});for(let i=0;i<7;i++){const x=COLUMNA_P(i);pieza(rec(x-16,36,32,38,1.4),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:3,tinta:2.2})}
 suelo();c.save();c.globalAlpha=.5;c.fillStyle='#150c06';c.fillRect(0,478,W,242);c.restore();for(let i=0;i<34;i++)pieza(eli(rr(0,1280),rr(480,500),rr(8,20),rr(6,13),1.4),{base:'#1e130d',tex:['grano'],vol:.7,borde:2,tinta:1.5});
 for(let i=0;i<7;i++)pieza(rec(COLUMNA_P(i)-58,630,116,16,1.4),{base:['#8a6134','#7d5730','#93683a'][i%3],...MADERA,vol:.3,borde:4,tinta:2.3});
 acabar('enjambre')}
// Farol grande con la trampilla abierta. Origen en el centro de la luz.
const farolGrande=on=>()=>{linea([[0,-150],[0,-66]],6,1,'#1a0f07',false);linea([[0,-150],[0,-66]],3,1,'#a08850',false);if(on)halo(0,0,170,'#ffcf74',.65);pieza(tiembla(sm([[-40,-46],[-20,-70],[20,-70],[40,-46]],true,4),1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.5]],vol:.7,borde:4,tinta:2.5});pieza(tiembla(sm([[-40,-46],[40,-46],[56,0],[40,46],[-40,46],[-56,0]],true,4),1),{base:on?'#ffdc90':'#453a2a',tex:[['mancha',.3],'grano'],vol:.5,borde:5,tinta:2.7});if(on)pieza(tiembla(sm([[0,-26],[13,2],[0,24],[-13,2]],true,3),.5),{base:'#fff6da',tex:[],borde:0,tinta:1.7});for(const x of[-24,24])linea([[x,-45],[x*1.4,0],[x,45]],3.4,1,'#6b5232');pieza(rec(-46,42,92,15,1),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:4,tinta:2.4})};
// Cadena que baja hasta el suelo, con su argolla. Origen en la argolla; sube 200.
function cadena(){for(let y=-14;y>-200;y-=13)pieza(eli(0,y,(y/13&1)?3:5,7.4,.2),{base:'#a08850',tex:[],borde:0,tinta:1.7});pieza(eli(0,0,15,15,.6),{base:'#a5823f',tex:[['oxido',.7]],vol:.7,borde:3,tinta:2.4});pieza(eli(0,0,7.5,7.5,.4),{base:'#2a1b0e',tex:[],borde:0,tinta:1.8})}
// Cuero tendido que hay que proteger. Origen en su centro.
function cueroTendido(){for(const x of[-30,30])linea([[x,-92],[x*.9,-44]],2.4,1,'#2a1b0e',false);c.save();c.translate(0,-46);c.scale(.6,.52);pielColgada(1,'#b06c42');c.restore();costura([[-24,-8],[0,-2],[24,-8]],'#e8d6a8',5)}
// Hacia dónde volará una nube: un rastro de puntos. Origen en el principio; mide 100.
function rastro(){for(let i=0;i<5;i++){c.fillStyle='#1a0f07';c.beginPath();c.arc(14+i*17,0,6.4-i*.5,0,7);c.fill();c.fillStyle='#ffd98a';c.beginPath();c.arc(14+i*17,0,4.4-i*.4,0,7);c.fill()}relleno(tiembla(lin([[92,-11],[112,0],[92,11]]),.4))}
// Aviso de que ese vuelo pasa por el cuero.
function peligro(){trazo([[-17,-17],[17,17]],7,false);trazo([[17,-17],[-17,17]],7,false)}

/* ---------- Dentro de Bostezo ---------- */
const PUERTA_P=[200,520,840],PULMON_P=[360,680,1000];
// Costilla de madera curva, de grosor parejo.
function costilla(pts,w){const k=P(tiembla(sm(pts,false,8),1),false);c.save();c.lineCap='round';for(const[a,col,d]of[[w+6,'#1d0f08',0],[w,'#a07e50',0],[w*.35,'rgba(255,232,180,.4)',-w*.2],[w*.3,'rgba(30,14,6,.4)',w*.55]]){c.lineWidth=a;c.strokeStyle=col;c.save();c.translate(d,0);c.stroke(k);c.restore()}c.restore()}
function fondoPulmones(){c.fillStyle='#4a2418';c.fillRect(0,0,W,H);pieza(rec(-20,-20,1320,760,0),{base:'#5f2f20',...CUERO,trama:.2,borde:0,tinta:0});{const g=c.createRadialGradient(660,300,40,660,340,840);g.addColorStop(0,'rgba(255,170,110,.42)');g.addColorStop(.5,'rgba(90,30,18,.1)');g.addColorStop(1,'rgba(16,4,4,.9)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 // la calle, a la izquierda, por la boca
 pieza(tiembla(sm([[-30,590],[-30,70],[60,90],[116,200],[126,340],[108,500],[70,590]],true,7),2),{base:'#d8a868',tex:[['mancha',.5]],borde:14,tinta:3.2,dentro(){halo(10,300,170,'#fff0c4',.9)}});
 // costillas de madera
 for(let i=0;i<9;i++){const x=240+i*122;if(PUERTA_P.some(p=>Math.abs(p-x)<30))continue;const p=[[x-14,-10],[x-26,160],[x-20,330],[x+8,480]];costilla(p,13)}
 costilla([[120,34],[420,16],[760,14],[1290,34]],20);
 // tabiques de cada compuerta
 for(const x of PUERTA_P){pieza(tiembla(sm([[x-26,40],[x+26,40],[x+20,180],[x+30,330],[x+20,470],[x+34,600],[x-34,600],[x-20,470],[x-30,330],[x-20,180]],true,7),1.6),{base:'#7a3a28',...CUERO,vol:.5,trama:.4,borde:8,tinta:2.9});costura([[x,60],[x+3,150],[x,240]],'#d8bf8a',6);costura([[x,430],[x-3,500],[x,580]],'#d8bf8a',6)}
 // pared del fondo
 pieza(tiembla(sm([[1166,-20],[1150,160],[1140,330],[1152,500],[1178,600],[1300,600],[1300,-20]],true,7),2),{base:'#7a3a28',...CUERO,vol:.4,trama:.4,borde:10,tinta:3});
 suelo();c.save();c.globalAlpha=.42;c.fillStyle='#30100a';c.fillRect(0,478,W,242);c.restore();for(const x of PUERTA_P)pieza(rec(x-62,630,124,16,1.4),{base:'#93683a',...MADERA,vol:.3,borde:4,tinta:2.3});
 acabar('pulmones')}
// Pulmón de cuero. Origen en el gancho de arriba.
function pulmon(){linea([[0,-34],[0,8]],10,1,'#1d0f08',false);linea([[0,-34],[0,8]],6,1,'#a8885a',false);pieza(tiembla(sm([[-14,0],[14,0],[74,40],[112,130],[96,226],[30,262],[0,250],[-30,262],[-96,226],[-112,130],[-74,40]],true,7),1.6),{base:'#a85a3e',...CUERO,vol:.9,trama:.35,borde:9,tinta:2.9,dentro(){for(const s of[-1,1])for(const[a,b]of[[60,44],[110,70],[166,74],[210,54]])linea([[0,a-20],[s*b*.5,a-6],[s*b,a+10]],3,.4,'#5a2214')}});linea([[0,14],[-3,130],[0,248]],3.4,.75);costura([[-70,70],[-88,130],[-80,190]],'#e0c08a',7);costura([[70,70],[88,130],[80,190]],'#e0c08a',7)}
// Válvula entre pulmones. Origen en el centro.
const valva=on=>()=>{pieza(eli(0,0,60,60,1.4),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6],'grano'],vol:.8,trama:.3,borde:6,tinta:2.8});for(let i=0;i<8;i++){const t=i/8*6.283+.3;remache(Math.cos(t)*51,Math.sin(t)*51,3.6)}pieza(eli(0,0,42,42,1),{base:'#1a0a06',tex:[],borde:0,tinta:2.5});if(on){pieza(rec(-42,-6,84,12,1),{base:'#d8a43c',tex:[['oxido',.4]],vol:.4,borde:2,tinta:2.2});c.save();c.globalAlpha=.9;for(const y of[-22,24])trazo([[-18,y],[-6,y-4],[6,y+3],[18,y]],3.4);c.restore()}else{pieza(eli(0,0,40,40,1),{base:'#7a3a24',tex:[['oxido',.9],['mancha',.6],'grano'],vol:.7,trama:.35,borde:5,tinta:2.5});linea([[-24,-24],[24,24]],7,1,'#2a120a',false);linea([[24,-24],[-24,24]],7,1,'#2a120a',false)}};
// Lo que hará al respirar. Dentro: el aire entra hacia el fondo. Origen en el centro.
const aliento=dentro=>()=>{pieza(eli(0,0,45,44,1.2),{base:dentro?'#4d7a78':'#b0522c',tex:[['mancha',.7],'grano'],vol:.75,trama:.3,borde:5,tinta:2.5});c.save();if(!dentro)c.scale(-1,1);for(const y of[-14,14])trazo([[-27,y],[-16,y-4],[-6,y+3],[4,y]],3.6);trazo([[-28,0],[12,0]],6.5,false);relleno(tiembla(lin([[8,-15],[31,0],[8,15]]),.5));c.restore()};
function alientoContenido(){pieza(eli(0,0,45,44,1.2),{base:'#6b5b42',tex:[['mancha',.7],'grano'],vol:.75,trama:.3,borde:5,tinta:2.5});for(const x of[-13,13])trazo([[x,-18],[x,18]],8,false)}
function anilla(){pieza(eli(0,0,58,58,1),{base:'#00000000',tex:[],borde:0,tinta:0});for(let i=0;i<14;i++){const p=[],a=i/14*6.283;for(let k=0;k<=4;k++){const t=a+k/4*.28;p.push([Math.cos(t)*56,Math.sin(t)*56])}tinta(p,7,false,.9,'#1a0f07',1);tinta(p,3.6,false,1,'#ffd98a',1)}}

/* ---------- Viñetas de las decisiones ---------- */
const corro=(x,y,r,n,e)=>{for(let i=0;i<n;i++){const t=i/n*6.283+rr(-.2,.2);c.save();c.translate(x+Math.cos(t)*r*rr(.8,1.2),y+Math.sin(t)*r*rr(.6,.95));polilla(e*rr(.8,1.2),rr(-.6,.6));c.restore()}};
const vinetaPQueda=()=>marco(()=>{paisajeVineta('#4a3424','#a87a48');halo(0,-50,190,'#ffd27a',.8);for(const[x,w,h]of[[-140,70,120],[-66,56,90],[78,58,96],[148,66,130]])pliegues(x,92-h,w,h,4,'#7a4630',false);for(const[x,y]of[[-152,0],[-78,30],[66,24],[136,-6]])ventana(x,y,20,28);pieza(rec(-13,-10,26,104,1.4),{base:'#5a3d22',tex:[['veta',1]],cil:.5,borde:4,tinta:2.3});c.save();c.translate(0,-2);c.scale(.62,.62);faro(true)();c.restore();corro(0,-58,74,9,.42);sueloVineta();c.save();c.translate(-104,112);c.scale(1.05,1.05);paseante('#8c3d22','#4a3524')();c.restore();c.save();c.translate(104,112);c.scale(-1.05,1.05);paseante('#4d6a62','#8a6a34')();c.restore()});
const vinetaPAcompana=()=>marco(()=>{paisajeVineta('#1c1420','#4a3424');for(let i=0;i<6;i++)tubo(-170+i*70,rr(26,40),rr(-150,-60),92,{base:'#3f3228',tex:[['mancha',.6]],cil:.6,trama:.2,m:.5,t:1.2});halo(20,-30,200,'#ffd27a',.85);sueloVineta();c.save();c.translate(35,80);c.scale(.8,.8);farolMano(true);c.restore();afinadorEn(-6,112,1.12,{m1x:37,m1y:-71,ojx:1},{libre:[false,false]});corro(38,-46,92,9,.44)});
const vinetaBPulmon=()=>marco(()=>{paisajeVineta('#8c6a40','#d8a868');halo(0,-60,200,'#ffe0a0',.6);for(let i=0;i<9;i++){const a=Math.abs(i-4);tubo(-152+i*38,30,-150,-20+a*16,{base:['#b08a48','#8f7236'][i%2],tex:[['oxido',.6],['verdin',.5],'grano'],cil:.95,trama:.25,m:.6});}sueloVineta();c.save();c.translate(0,116);c.scale(.42,.42);bostezoAlzado()();c.restore();for(const[x,y]of[[-160,-84],[150,-96],[-96,-112]]){linea([[x,y],[x+8,y-3],[x+9,y-30],[x+21,y-23]],3.2,1,'#3a1c0c');pieza(eli(x+1,y,8,6,.4,-.3),{base:'#3a1c0c',tex:[],borde:0,tinta:1.2})}});
const vinetaBLibre=()=>marco(()=>{paisajeVineta('#e6cf94','#d8b872');halo(96,-60,190,'#fff0c4',.95);for(const[x,w]of[[-160,44],[-112,34],[-70,26]])tubo(x,w,-150,92,{base:'#a8925c',tex:[['mancha',.5]],cil:.5,trama:.1,m:.5,t:1.2});c.save();c.translate(76,72);c.scale(.62,.62);bostezo();c.restore();for(const x of[30,66,104,132])linea([[x,70],[x+4,88]],7,1,'#3a2014');sueloVineta();c.save();c.beginPath();c.restore();pieza(eli(-8,112,62,14,1.2),{base:'#140b07',tex:[],borde:0,tinta:2.4});afinadorEn(-122,118,.86,{m1x:24,m1y:-92,ojx:1,ojy:-.4,cej:.8},{ojos:'risa',boca:'sonrisa'});for(let i=0;i<3;i++)linea([[-78+i*9,8-i*3],[-72+i*9,22-i*3]],2.4,.9,'#3a2614')});
