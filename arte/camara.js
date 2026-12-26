// Cámara del registro: el tubo mayor, el tirador atascado y el nido escondido detrás.
function fondoCamara(){c.fillStyle='#8a7448';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(700,220,20,680,300,820);g.addColorStop(0,'#f0dca0');g.addColorStop(.35,'#b89c5e');g.addColorStop(.75,'#665230');g.addColorStop(1,'#2e2214');c.fillStyle=g;c.fillRect(0,0,W,H)}
 for(let i=0;i<13;i++){const a=Math.abs(i-6.6);tubo(100+i*94,78,-20+a*8,486,{base:['#a4854a','#927441'][i%2],tex:[['oxido',.6],['verdin',.6],['mancha',.6],'grano'],cil:.9,trama:.2,m:.8,t:1.2,boca:330-a*12,aros:[60+a*10]})}
 velo('#c9ab68',[.35,.15]);halo(700,210,420,'#fff0c0',.45);
 // tubo mayor, con la boca abierta donde está el nido
 tubo(1010,190,-20,500,{base:'#8c6a34',tex:[['oxido',1],['verdin',.9],['mancha',.8],'grano'],cil:1,trama:.35,aros:[60,196,452],t:2.8});
 pieza(tiembla(sm([[936,404],[942,300],[972,250],[1010,236],[1048,250],[1078,300],[1084,404],[1010,414]],true,5),1.2),{base:'#150c06',tex:[],borde:0,tinta:3,dentro(){halo(1010,380,110,'#ffb347',.45)}});
 pieza(tiembla(lin([[922,400],[1098,400],[1088,420],[932,420]]),1.2),{base:'#a5823f',tex:[['oxido',1],['verdin',.7]],vol:.4,borde:4,tinta:2.4});
 suelo();arco(74,500);
 // tablero del registro
 pieza(rec(236,300,168,206,2),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:7,tinta:2.8});pieza(rec(224,288,192,18,1.6),{base:'#7a5530',tex:[['vetaH',1],'grano'],borde:4,tinta:2.4});for(const[x,y]of[[250,316],[390,316],[250,490],[390,490]])remache(x,y,3.4);
 pieza(eli(320,390,46,45,1),{base:'#8f6d35',tex:[['oxido',1],['verdin',.7]],vol:.8,borde:5,tinta:2.5});pieza(eli(320,390,30,29,.8),{base:'#120a05',tex:[],borde:0,tinta:2});
 cano(404,326,930,326,20);for(const x of[470,640,810])pieza(rec(x,312,14,28,1),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.8});
 penumbra()}
// El gran tirador, de frente y a medio sacar. Origen en el centro del hueco.
function registro(){linea([[0,0],[-6,14]],30,1,'#1a0f07',false);linea([[0,0],[-6,14]],22,1,'#a5823f',false);pieza(eli(-8,20,40,39,1),{base:'#e4d2a0',tex:[['mancha',.8],['cuero',.5],'grano'],vol:.8,trama:.3,borde:5,tinta:2.8});c.save();c.translate(-8,20);SG.sol();c.restore()}
function telaRegistro(){pieza(tiembla(sm([[-46,-30],[-10,-44],[36,-34],[50,0],[36,40],[44,92],[22,74],[4,112],[-14,66],[-38,84],[-44,30],[-56,4]],true,4),1.6),{base:'#a5321f',tex:[['mancha',1],'grano'],vol:.5,trama:.5,sep:3.5,borde:5,tinta:2.6});for(let i=0;i<8;i++){const x=rr(-34,34);linea([[x,-28],[x+rr(-8,8),10],[x+rr(-10,10),50]],1.6,.6)}}
function reja(){for(let i=0;i<5;i++){const x=-44+i*22;linea([[x,-206+Math.abs(i-2)*14],[x,0]],7.5,1,'#1a0f07',false);linea([[x,-206+Math.abs(i-2)*14],[x,0]],4.2,1,'#8f7a52',false)}for(const y of[-30,-104,-160])pieza(rec(-52,y,104,10,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.3,borde:3,tinta:2})}
// Cajetín con el eje donde encaja la manivela.
function cajetin(){pieza(rec(-24,-30,48,60,1.2),{base:'#6b5232',tex:[['oxido',1],['verdin',.8],'grano'],vol:.5,trama:.3,borde:4,tinta:2.4});pieza(eli(0,0,14,14,.5),{base:'#a5823f',tex:[['oxido',1]],vol:.7,borde:3,tinta:2.1});pieza(rec(-5,-5,10,10,.3),{base:'#120a05',tex:[],borde:0,tinta:1.6})}
const enVineta=(x,y,e,f)=>{c.save();c.translate(x,y);c.scale(e,Math.abs(e));f();c.restore()};
const lechuza=()=>GC.afinada();
const nidada=()=>{for(const x of[-24,2,27])enVineta(x,-22,1,polluelo);nido()};
const campanaGrande=()=>{pieza(tiembla(sm([[-26,-150],[26,-150],[54,-112],[62,-50],[92,0],[0,10],[-92,0],[-62,-50],[-54,-112]],true,5),1.2),{base:'#c9a24e',tex:[['oxido',.8],['verdin',.8],'grano'],vol:.9,trama:.35,borde:6,tinta:2.7});pieza(tiembla(sm([[-40,-6],[-36,-60],[0,-86],[36,-60],[40,-6]],true,4),1),{base:'#1a0f07',tex:[],borde:0,tinta:2.3,dentro(){halo(0,-20,60,'#ffb347',.6)}});linea([[0,-152],[0,-240]],5,1,'#2a1b0e',false)};
const vinetaCampana=()=>marco(()=>{paisajeVineta('#a98f5a','#e2c582');for(let i=0;i<6;i++)tubo(-170+i*68,40,-150+Math.abs(i-2.5)*14,92,{base:'#a08048',tex:[['mancha',.5],['verdin',.5]],cil:.7,trama:.15,m:.6,t:1.2,boca:-10});halo(-60,-20,170,'#fff0c0',.6);sueloVineta();enVineta(-70,70,.92,campanaGrande);enVineta(-70,64,.62,nidada);enVineta(92,112,.74,lechuza)});
const vinetaViaje=()=>marco(()=>{paisajeVineta('#8c7446','#e2c582');for(let i=0;i<6;i++)tubo(-170+i*70,rr(26,40),rr(-150,-40),92,{base:'#a8925c',tex:[['mancha',.5]],cil:.5,trama:.1,m:.5,t:1});halo(130,-10,170,'#fff0c0',.7);sueloVineta();enVineta(-108,112,.68,lechuza);enVineta(6,112,1.05,()=>{c.save();c.translate(0,-54);c.scale(.62,.62);nidada();c.restore();cajaHerramientas()});
 enVineta(112,112,1.1,()=>{sombra(0,2,30,5,.5);for(const x of[-6,10]){c.save();c.translate(x,-26);c.rotate(x<0?.45:-.4);pierna();c.restore()}c.save();cuerpoAfinador();c.restore();c.save();c.translate(-10,-74);bufanda();c.restore();c.translate(0,-85);cabezaAfinador()})});
const vinetaTubo=()=>marco(()=>{paisajeVineta('#4a3c26','#8a7044');for(const[x,w,y]of[[-150,54,-150],[150,62,-150]])tubo(x,w,y,92,{base:'#5f4a2c',tex:[['veta',.8],['mancha',.7],'grano'],cil:.8,trama:.25,m:.7});tubo(0,170,-150,92,{base:'#8c6a34',tex:[['oxido',1],['verdin',.9],'grano'],cil:1,trama:.35,aros:[-120],t:2.4});pieza(tiembla(sm([[-62,66],[-58,-36],[-30,-82],[0,-92],[30,-82],[58,-36],[62,66]],true,5),1.2),{base:'#1a0f07',tex:[],borde:0,tinta:2.8,dentro(){halo(0,20,90,'#ffb347',.6)}});sueloVineta();enVineta(0,62,.46,lechuza);enVineta(0,72,.8,nidada);
 enVineta(-124,-60,.8,()=>{trazo([[0,-8],[8,-11],[9,-38],[21,-31]],4);trazo([[-22,-40],[34,2]],5,false)})});
// Plaza ante el gran órgano, para los finales.
function fondoFinal(){lejania();
 for(let i=0;i<11;i++){const a=Math.abs(i-5);tubo(330+i*62,54,20+a*24,400,{base:['#b08a48','#a4763a','#8f7236'][i%3],tex:[['oxido',.6],['verdin',.6],['mancha',.5],'grano'],cil:.95,trama:.25,m:.9,t:1.9,boca:300-a*2,aros:[60+a*24]})}
 pieza(rec(280,392,720,30,2),{base:'#7a5530',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:5,tinta:2.6});pieza(rec(300,420,680,88,2),{base:'#5b3f22',tex:[['veta',1],['mancha',.8],'grano'],trama:.4,borde:6,tinta:2.5});for(let i=0;i<9;i++)pieza(tiembla(sm([[326+i*74,500],[326+i*74,452],[350+i*74,434],[374+i*74,452],[374+i*74,500]],true,4),.8),{base:'#3a2815',tex:[['veta',1]],borde:4,tinta:1.9});
 for(const[x,w]of[[90,150],[1190,150]]){tubo(x,w,60,500,{base:'#6b5836',tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:1,aros:[96,330],t:2.2});pieza(tiembla(lin([[x-w*.62,72],[x-w*.36,26],[x+w*.34,22],[x+w*.62,70]]),1.8),{base:'#5b3a22',tex:[['vetaH',1],'grano'],trama:.4,borde:5,tinta:2.4});for(const[dx,dy]of[[-46,130],[10,140],[-46,230],[10,238]])pieza(rec(x+dx,dy,38,54,1),{base:'#1c1109',tex:[],borde:4,tinta:2.2});pieza(tiembla(sm([[x-26,498],[x-26,420],[x,392],[x+26,420],[x+26,498]],true,4),1),{base:'#3d2916',tex:[['veta',1]],borde:5,tinta:2.2})}
 cable([165,90],[1115,90],80);
 suelo();penumbra()}
function ventanaLuz(){ventana(-19,-27,38,54)}
const medallaFinal=(ic,col)=>()=>{medallon(col);IC2[ic]()};
const nota=(x,y,e=1)=>{c.save();c.translate(x,y);c.scale(e,e);trazo([[4,8],[4,-20],[18,-14]],3.6);relleno(eli(-1,9,7,5.4,.3,-.3));c.restore()};
const IC2={concierto(){for(const[x,h]of[[-18,20],[-6,32],[6,32],[18,20]])relleno(rec(x-4.5,-h/2-2,9,h+4,.4));},banda(){nota(-10,4);nota(12,-2,.8)},silencio(){nota(0,2);trazo([[-22,-20],[22,20]],4.4,false)}};
