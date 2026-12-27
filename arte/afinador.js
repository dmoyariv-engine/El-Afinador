// El protagonista. Origen entre las botas; el brazo y la bufanda tienen el suyo en la articulación.
const E1=f=>()=>{c.scale(1.22,1.22);f()};
const cajaHerramientas=E1(()=>{c.rotate(-.04);pieza(rec(-27,-34,54,33,1.2),{base:'#74502b',tex:[['vetaH',1],'mancha','grano'],vol:.5,trama:.4,borde:4,tinta:1.9});linea([[-27,-22],[27,-23]],1.6);for(const x of[-22,22])pieza(rec(x-4,-35,8,35,.6),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.1});pieza(rec(-5,-27,10,10,.6),{base:'#b08a48',tex:[['oxido',.6]],borde:2,tinta:1.1});linea([[-13,-34],[-11,-44],[11,-44],[13,-34]],2.6)});
const cuerpoSolo=E1(()=>{
 pieza(tiembla(sm([[-9,-62],[10,-62],[17,-40],[21,-14],[10,-11],[2,-15],[-8,-10],[-19,-13],[-15,-40]],true,4),.8),{base:'#5b6a55',tex:[['mancha',.9],['cuero',.5],'grano'],vol:.8,trama:.5,sep:4,borde:4,tinta:1.9});
 linea([[3,-58],[5,-36],[3,-15]],1.2);remache(8,-46,1.4);remache(9,-35,1.4);pieza(rec(-12,-31,11,9,.6),{base:'#7c5a3a',tex:['grano'],borde:2,tinta:1})});
// Manga con su mano. Origen en el hombro.
const manga=(pts,mano=true)=>{linea(pts,6.6,.95,'#1d120a');linea(pts,4.6,1,'#4c5a45');if(mano){const[x,y]=pts[pts.length-1];pieza(eli(x,y,3.7,3.7,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.1})}};
const manoCadera=E1(()=>manga([[0,0],[-13,12],[-6,21]]));
const manoAlta=E1(()=>manga([[0,0],[-13,-9],[-8,-27],[-1,-35]]));
const manoCara=E1(()=>manga([[0,0],[-2,10],[12,4],[23,-13]]));
const cuerpoAfinador=()=>{cuerpoSolo();c.save();c.translate(-11,-66);manoCadera();c.restore()};
// Ojos: hacia dónde miran (de -1 a 1) y cuánto baja el párpado (de 0 a 1).
const ojosAfinador=(dx,dy,parpado=0)=>{for(const[x,r]of[[2.6,3.8],[10,4.2]]){c.save();const o=P(eli(x,-83.5,r,r+.3,.2));c.fillStyle='#fff3d8';c.fill(o);c.clip(o);c.fillStyle='#1a0f07';c.beginPath();c.arc(x+dx*1.9,-83.5+dy*1.9,1.9,0,7);c.fill();if(parpado){c.fillStyle='#d9a574';c.fillRect(x-6,-90,12,1.5+parpado*9)}c.restore();tinta(eli(x,-83.5,r,r+.3,.2),.9,true,.8);if(parpado)linea([[x-r,-88+parpado*9],[x+r,-88.3+parpado*9]],1.2)}};
const ojosCerrados=k=>{for(const[x,r]of[[2.4,2.6],[10.4,3]])linea([[x-r,-83+(k>0?1.5:-1)],[x,-83-k*2.4],[x+r,-83+(k>0?1.5:-1)]],1.5,.95)};
const colorete=(col,al)=>{c.save();c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.ellipse(-1,-74.5,3.4,2.4,0,0,7);c.fill();c.restore()};
/* Cabeza sin gorro, que va aparte para poder quitárselo. Origen en el cuello. */
const caraDe=(ojos,boca,piel='#eebf8c')=>E1(()=>{pieza(tiembla(sm([[-11,3],[12,3],[13,11],[-12,12]],true,3),.6),{base:'#b04a28',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.5});c.translate(0,70);
 for(const a of[-.5,-.1,.3])linea([[1,-95],[1+Math.sin(a)*9,-96-Math.cos(a)*8]],1.5);
 pieza(eli(2,-81,13.8,15,.6),{base:piel,tex:['grano'],vol:.45,trama:.15,sep:4,borde:3,tinta:1.7});ojos();pieza(tiembla(sm([[12,-81],[23,-79],[25,-74],[14,-73]],true,2),.3),{base:'#dd8f62',tex:['grano'],vol:.5,borde:2,tinta:1.3});boca();pieza(eli(-9,-79,4,5,.3),{base:'#dfa878',tex:[],borde:1,tinta:1.2})});
const bocaRecta=()=>linea([[4,-70],[10,-69.4]],1.3);
const CARAS={
 normal:caraDe(()=>ojosAfinador(.7,.1),bocaRecta),
 parpado:caraDe(()=>ojosCerrados(-1),bocaRecta),
 arriba:caraDe(()=>ojosAfinador(.5,-1),()=>linea([[4,-69.5],[9,-70]],1.3)),
 atras:caraDe(()=>ojosAfinador(-1,.1),bocaRecta),
 feliz:caraDe(()=>ojosCerrados(1),()=>{colorete('#e0704a',.4);linea([[2,-72.5],[6,-68.5],[12,-71]],1.6)}),
 asombro:caraDe(()=>ojosAfinador(0,0),()=>pieza(eli(7,-69,2.5,2.8,.2),{base:'#2a140c',tex:[],borde:0,tinta:1})),
 harto:caraDe(()=>ojosAfinador(-.1,.2,.45),()=>linea([[4,-68.6],[7.5,-70.4],[11,-68.4]],1.5)),
 bosteza:caraDe(()=>ojosCerrados(1),()=>pieza(eli(6,-69,4.6,5.2,.3),{base:'#3a1610',tex:[],borde:0,tinta:1.4})),
 peste:caraDe(()=>{for(const[x,k]of[[2.6,1],[10,-1]]){linea([[x-3*k,-86],[x+2*k,-83.4]],1.6,1,undefined,false);linea([[x+2*k,-83.4],[x-3*k,-81]],1.6,1,undefined,false)}},()=>{colorete('#7f9a4a',.5);linea([[2,-69],[5,-71],[8,-69],[11,-71]],1.4,1,undefined,false)},'#d6c68a'),
 sopla:caraDe(()=>ojosCerrados(-1),()=>{colorete('#e0704a',.5);pieza(eli(12,-70,2.2,2,.2),{base:'#2a140c',tex:[],borde:0,tinta:1.2})}),
};
const cabezaAfinador=()=>{c.save();CARAS.normal();c.restore();c.save();gorro();c.restore()};
const bufanda=E1(()=>pieza(tiembla(sm([[2,-3],[-12,0],[-26,-6],[-28,1],[-12,7],[4,3]],true,3),.7),{base:'#b04a28',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.4}));
const brazoMazo=E1(()=>{c.translate(-11,54);linea([[11,-54],[24,-50],[33,-60]],6.6,.95,'#1d120a');linea([[11,-54],[24,-50],[33,-60]],4.6,1,'#4c5a45');c.save();c.translate(35,-62);c.rotate(.42);pieza(rec(-1.8,-34,3.6,44,.5),{base:'#8a6536',tex:[['veta',1]],borde:1,tinta:1.1});pieza(rec(-12,-46,24,14,.9),{base:'#9a7540',tex:[['vetaH',1]],vol:.6,borde:2,tinta:1.5});c.restore();pieza(eli(34,-60,3.6,3.6,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.1})});

// Pierna suelta, para caminar. Origen en la cadera.
const pierna=E1(()=>{linea([[0,-2],[0,17]],4,1,'#2b2018');pieza(tiembla(sm([[-5,15],[4,15],[11,21],[10,24],[-6,24]],true,3),.4),{base:'#3b271a',tex:['grano'],vol:.7,borde:2,tinta:1.2})});
