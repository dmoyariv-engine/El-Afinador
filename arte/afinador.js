// El protagonista. Origen entre las botas; el brazo y la bufanda tienen el suyo en la articulación.
const E1=f=>()=>{c.scale(1.22,1.22);f()};
const cajaHerramientas=E1(()=>{c.rotate(-.04);pieza(rec(-27,-34,54,33,1.2),{base:'#74502b',tex:[['vetaH',1],'mancha','grano'],vol:.5,trama:.4,borde:4,tinta:1.9});linea([[-27,-22],[27,-23]],1.6);for(const x of[-22,22])pieza(rec(x-4,-35,8,35,.6),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.1});pieza(rec(-5,-27,10,10,.6),{base:'#b08a48',tex:[['oxido',.6]],borde:2,tinta:1.1});linea([[-13,-34],[-11,-44],[11,-44],[13,-34]],2.6)});
const cuerpoAfinador=E1(()=>{
 pieza(tiembla(sm([[-9,-62],[10,-62],[17,-40],[21,-14],[10,-11],[2,-15],[-8,-10],[-19,-13],[-15,-40]],true,4),.8),{base:'#5b6a55',tex:[['mancha',.9],['cuero',.5],'grano'],vol:.8,trama:.5,sep:4,borde:4,tinta:1.9});
 linea([[3,-58],[5,-36],[3,-15]],1.2);remache(8,-46,1.4);remache(9,-35,1.4);pieza(rec(-12,-31,11,9,.6),{base:'#7c5a3a',tex:['grano'],borde:2,tinta:1});linea([[-9,-54],[-22,-42],[-15,-33]],5,1,'#46523f')});
const cabezaAfinador=E1(()=>{
 pieza(tiembla(sm([[-11,3],[12,3],[13,11],[-12,12]],true,3),.6),{base:'#a34a2a',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.5});
 c.translate(0,70);pieza(eli(2,-79,13.5,13,.6),{base:'#eebf8c',tex:['grano'],vol:.45,trama:.15,sep:4,borde:3,tinta:1.7});pieza(tiembla(sm([[10,-81],[21,-79],[23,-74],[12,-73]],true,2),.3),{base:'#dd8f62',tex:['grano'],vol:.5,borde:2,tinta:1.3});
 c.fillStyle='#1a0f07';c.beginPath();c.arc(9.5,-83,1.8,0,7);c.arc(3,-83,1.7,0,7);c.fill();linea([[5,-70],[10,-69]],1.1);pieza(eli(-9,-79,4,5,.3),{base:'#dfa878',tex:[],borde:1,tinta:1.2});
 pieza(tiembla(sm([[-16,-88],[-13,-100],[-15,-114],[-8,-126],[4,-122],[8,-108],[15,-98],[17,-89],[2,-86]],true,3),.8),{base:'#6d4a30',tex:[['mancha',.9],['cuero',.6],'grano'],vol:.75,trama:.5,sep:4,borde:4,tinta:1.9});pieza(tiembla(sm([[-19,-91],[0,-88],[20,-92],[21,-86],[0,-82],[-19,-85]],true,3),.5),{base:'#3f2a1c',tex:['grano'],borde:2,tinta:1.5});linea([[-6,-125],[-12,-134],[-8,-139]],1.6)});
const bufanda=E1(()=>pieza(tiembla(sm([[2,-3],[-12,0],[-26,-6],[-28,1],[-12,7],[4,3]],true,3),.7),{base:'#9a4426',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.4}));
const brazoMazo=E1(()=>{c.translate(-11,54);linea([[11,-54],[24,-50],[33,-60]],5,1,'#46523f');c.save();c.translate(35,-62);c.rotate(.42);pieza(rec(-1.8,-34,3.6,44,.5),{base:'#8a6536',tex:[['veta',1]],borde:1,tinta:1.1});pieza(rec(-12,-46,24,14,.9),{base:'#9a7540',tex:[['vetaH',1]],vol:.6,borde:2,tinta:1.5});c.restore();pieza(eli(34,-60,3.6,3.6,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.1})});

// Pierna suelta, para caminar. Origen en la cadera.
const pierna=E1(()=>{linea([[0,-2],[0,17]],4,1,'#2b2018');pieza(tiembla(sm([[-5,15],[4,15],[11,21],[10,24],[-6,24]],true,3),.4),{base:'#3b271a',tex:['grano'],vol:.7,borde:2,tinta:1.2})});
