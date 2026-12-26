// Pantalla 3: la galería de cinco tubos altos.
function fondoGaleria(){lejania();velo('#8d7a4c',[.25,.45]);
 for(const[x,w,b]of[[190,70,'#6d5431'],[1010,62,'#6b5836'],[1100,74,'#7b6038']])tubo(x,w,-10,500,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,aros:[90+rr(-20,20),330+rr(-20,20)]});
 cable([150,70],[1130,50],60);cable([230,250],[1000,230],36,1.2);
 // galería superior con barandilla
 pieza(rec(150,150,900,13,1.8),{base:'#5a4022',tex:[['vetaH',1],'grano'],borde:4,tinta:2.1});for(let i=0;i<38;i++)linea([[158+i*24,150],[158+i*24+rr(-2,2),112]],1.8,.85);linea([[150,112],[600,108],[1050,113]],2.8);
 suelo();
 // canal del que nacen los tubos
 pieza(tiembla(lin([[262,506],[270,474],[990,472],[998,506]]),1.4),{base:'#5d4a2c',tex:[['oxido',1],['verdin',.7],'grano'],vol:.4,trama:.4,borde:6,tinta:2.4});for(let i=0;i<14;i++)remache(290+i*52,490,2.8);
 arco(74,500);arco(1200,500);
 // cañería que corta la salida
 linea([[1290,96],[1240,100],[1226,130],[1224,236]],24,1,'#1a1008');linea([[1290,96],[1240,100],[1226,130],[1224,236]],18,1,'#7d6232');pieza(rec(1206,228,36,15,1),{base:'#8b6a35',tex:[['oxido',1]],cil:.7,borde:3,tinta:2});
 pieza(tiembla(sm([[1142,262],[1166,266],[1172,300],[1160,332],[1154,304],[1144,322],[1138,288]],true,3),.9),{base:'#a5321f',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.7});
 penumbra()}
// Tubo alto. Origen en la base, desde donde vibra. La boca queda en y = -286.
const tuboAlto=b=>()=>{tubo(0,98,-560,0,{base:b,tex:[['veta',.6],['oxido',.8],['verdin',.8],['mancha',.8],'grano'],cil:1,trama:.35,aros:[-430,-226,-14],boca:-286,t:2.3})};
// Rueda de la válvula. Origen en su eje.
function valvulaRueda(){pieza(rec(-7,-4,14,34,.6),{base:'#6b5a3a',tex:[['oxido',1]],cil:.7,borde:2,tinta:1.7});rueda(0,0,31,9,'#b0522c');pieza(eli(0,0,8,8,.4),{base:'#d0a550',tex:[['oxido',.5]],vol:.7,borde:2,tinta:1.8})}
// Una onda; se colocan tantas como indique el tubo. Origen en el centro de su círculo.
function ondaArco(){const p=[];for(let i=0;i<=12;i++){const t=-.75+i/12*1.5;p.push([Math.cos(t)*40,Math.sin(t)*40])}trazo(p,6)}
// Vecino indignado, con corchos en los oídos. Origen en el cuello.
function vecino(){pieza(tiembla(sm([[-30,24],[-24,2],[0,-6],[24,2],[30,24]],true,3),.7),{base:'#4d6a62',tex:['mancha','grano'],vol:.5,trama:.4,borde:3,tinta:2});pieza(eli(0,-24,21,23,.8),{base:'#d8a878',tex:['grano'],vol:.5,trama:.2,borde:3,tinta:2.2});
 for(const s of[-1,1])pieza(rec(s*24-7,-31,14,13,.8),{base:'#b98a56',tex:[['mancha',1],'grano'],borde:2,tinta:1.8});linea([[-14,-34],[-4,-29]],3);linea([[15,-34],[5,-29]],3);c.fillStyle='#1a0f07';c.beginPath();c.arc(-7,-25,2.4,0,7);c.arc(8,-25,2.4,0,7);c.fill();
 pieza(tiembla(sm([[-16,-15],[-4,-20],[0,-16],[5,-20],[17,-15],[8,-9],[-7,-9]],true,2),.5),{base:'#6a4a30',tex:['veta'],borde:1,tinta:1.7});linea([[-9,-46],[-4,-56],[2,-47],[7,-55]],2)}
// Jaula colgada, sin su contenido. Origen en la argolla.
function jaula(){linea([[0,-2],[0,16]],3.4);pieza(eli(0,16,9,7,.5),{base:'#a5823f',tex:[['oxido',.8]],vol:.6,borde:2,tinta:1.8});const q=[[-52,142],[-54,70],[-38,36],[0,20],[38,36],[54,70],[52,142]];for(let i=-2;i<=2;i++)linea([[i*3,22],[i*17,44],[i*25,76],[i*24,142]],i%2?3:3.8,1,'#4a3a20');linea(q,4,1,'#5d4a2a');for(const y of[72,142]){const a=y>100?54:55;linea([[-a,y],[0,y+7],[a,y]],4,1,'#6b5630')}
 pieza(rec(-60,142,120,13,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.8]],vol:.4,borde:4,tinta:2.2})}
// Fuelle de mano. Origen en el centro; sopla hacia la derecha.
function fuelle(){pieza(tiembla(lin([[24,-6],[58,-3],[58,4],[24,8]]),.4),{base:'#b08a48',tex:[['oxido',.6]],vol:.5,borde:2,tinta:2});pieza(tiembla(sm([[-32,-20],[-4,-28],[26,-8],[26,10],[-4,28],[-32,20]],true,3),.6),{base:'#8c3d22',tex:['cuero','grano'],vol:.7,trama:.4,borde:4,tinta:2.2});for(const x of[-22,-10,2,13])linea([[x,-22+Math.abs(x+8)*.3],[x+3,0],[x,22-Math.abs(x+8)*.3]],1.8);
 for(const s of[-1,1])pieza(tiembla(sm([[28,s*8],[0,s*31],[-34,s*26],[-60,s*17],[-60,s*11],[-34,s*18],[0,s*22]],true,3),.5),{base:'#7a5530',tex:[['vetaH',1],'grano'],vol:.4,borde:3,tinta:2.1});remache(27,1,3)}
// Gorro que sale volando y la cabeza que deja al aire. Mismo origen que la cabeza.
const gorro=E1(()=>{c.translate(0,70);pieza(tiembla(sm([[-16,-88],[-13,-100],[-15,-114],[-8,-126],[4,-122],[8,-108],[15,-98],[17,-89],[2,-86]],true,3),.8),{base:'#6d4a30',tex:[['mancha',.9],['cuero',.6],'grano'],vol:.75,trama:.5,sep:4,borde:4,tinta:1.9});pieza(tiembla(sm([[-19,-91],[0,-88],[20,-92],[21,-86],[0,-82],[-19,-85]],true,3),.5),{base:'#3f2a1c',tex:['grano'],borde:2,tinta:1.5});linea([[-6,-125],[-12,-134],[-8,-139]],1.6)});
const cabezaPelona=E1(()=>{pieza(tiembla(sm([[-11,3],[12,3],[13,11],[-12,12]],true,3),.6),{base:'#a34a2a',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.5});c.translate(0,70);pieza(eli(2,-81,13.5,15,.6),{base:'#eebf8c',tex:['grano'],vol:.45,trama:.15,sep:4,borde:3,tinta:1.7});pieza(tiembla(sm([[10,-81],[21,-79],[23,-74],[12,-73]],true,2),.3),{base:'#dd8f62',tex:['grano'],vol:.5,borde:2,tinta:1.3});
 c.fillStyle='#fff3d8';for(const[x,r]of[[9.5,4],[2.5,3.6]]){c.beginPath();c.arc(x,-84,r,0,7);c.fill()}c.fillStyle='#1a0f07';c.beginPath();c.arc(10,-84,1.8,0,7);c.arc(3,-84,1.7,0,7);c.fill();pieza(eli(7,-69,2.4,2.6,.2),{base:'#2a140c',tex:[],borde:0,tinta:1});pieza(eli(-9,-79,4,5,.3),{base:'#dfa878',tex:[],borde:1,tinta:1.2});for(const a of[-.5,-.1,.3])linea([[1,-95],[1+Math.sin(a)*9,-96-Math.cos(a)*8]],1.5)});
