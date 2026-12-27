// Reparto del juego completo. Cada figura tiene su origen en el suelo, entre los pies, salvo que se diga.
const punto=(x,y,r,col='#1a0f07')=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const pelo=(p,base,n,l,a,ab=.5,col='#1d120a')=>{pieza(tiembla(sm(p,true,5),1.6),{base,tex:[['mancha',.9],['cuero',.6],'grano'],vol:.75,trama:.5,sep:4,borde:8,tinta:0});
 const z=sm(p,true,9);for(let i=0;i<z.length;i+=2){const[x,y]=z[i],[u,v]=z[(i+1)%z.length];const t=Math.atan2(v-y,u-x)+a+rr(-ab,ab),k=l*rr(.6,1.3);linea([[x,y],[x+Math.cos(t)*k*.5,y+Math.sin(t)*k*.5+2],[x+Math.cos(t)*k,y+Math.sin(t)*k]],rr(1.6,3),.95,R()<.25?'#4a3222':col)}
 const b=caja(p);c.save();c.clip(P(sm(p,true,5)));for(let i=0;i<n;i++){const x=rr(b.x,b.x+b.w),y=rr(b.y,b.y+b.h);linea([[x,y],[x+rr(4,10),y+rr(6,12)],[x+rr(8,20),y+rr(10,22)]],rr(.9,2),.55,col)}c.restore()};

// La Maestra: alta, moño de clavijas y una capa roja que se va quedando en hilos. capa: de 0 a 1.
function maestra(capa=1,mira=1){c.save();c.scale(mira,1);
 sombra(0,2,44,8,.5);for(const x of[-7,8])linea([[x,-30],[x,-3]],5,1,'#2b2018');for(const x of[-7,8])pieza(eli(x+4,-3,10,5,.4),{base:'#3b271a',tex:['grano'],vol:.6,borde:2,tinta:1.6});
 // vestido
 pieza(tiembla(sm([[-12,-150],[12,-150],[20,-96],[30,-22],[0,-16],[-28,-22],[-18,-96]],true,5),1),{base:'#4d5a55',tex:[['mancha',.9],['cuero',.5],'grano'],vol:.7,trama:.5,sep:4,borde:5,tinta:2.1});for(let i=0;i<4;i++)remache(3,-136+i*20,1.8);
 linea([[12,-140],[36,-110],[44,-84]],7,1,'#46523f');pieza(eli(45,-80,5,5,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.4});
 // diapasón grande, de bastón
 linea([[46,-4],[46,-118]],8,1,'#1a0f07',false);linea([[34,-180],[34,-134],[46,-118],[58,-134],[58,-180]],9,1,'#1a0f07');linea([[46,-6],[46,-118]],4.5,1,'#a58a4c',false);linea([[34,-178],[34,-134],[46,-118],[58,-134],[58,-178]],5,1,'#d8b45e');
 // capa
 const b=[];for(let i=0;i<=8;i++)b.push([-46+i*9.5,-22-(1-capa)*90*((i*37%10)/10)-(i%2?8:0)]);
 pieza(tiembla(lin([[-14,-154],[14,-156],[20,-130],[26,-70-(1-capa)*30],...b.reverse(),[-34,-90],[-24,-136]],true,5),1.2),{base:'#a5321f',tex:[['mancha',.9],['cuero',.4],'grano'],vol:.6,trama:.5,sep:4,borde:5,tinta:2.2});
 for(let i=0;i<(1-capa)*14;i++){const x=rr(-44,16);linea([[x,-60-rr(0,40)],[x+rr(-8,8),-30],[x+rr(-16,12),rr(-14,6)]],1.6,.9,'#8c2a1a')}
 // cabeza
 pieza(tiembla(sm([[-7,-152],[8,-152],[7,-166],[-6,-166]],true,3),.4),{base:'#dcae84',tex:[],borde:1,tinta:1.4});
 pieza(eli(2,-180,15,18,.7),{base:'#e6bd92',tex:['grano'],vol:.45,trama:.2,borde:3,tinta:2});pieza(tiembla(sm([[14,-184],[29,-176],[15,-172]],true,2),.4),{base:'#d99b72',tex:[],vol:.4,borde:1,tinta:1.6});
 punto(6,-184,2);linea([[1,-191],[11,-193]],1.8);linea([[6,-168],[13,-168]],1.4);linea([[-2,-176],[2,-172]],1,.5);
 pieza(tiembla(sm([[-16,-176],[-18,-196],[-6,-206],[10,-203],[16,-192],[2,-194],[-8,-184]],true,3),.7),{base:'#c9c2b0',tex:['veta','grano'],vol:.4,borde:3,tinta:1.9});
 pieza(eli(-8,-212,14,12,.8),{base:'#c9c2b0',tex:['veta'],vol:.5,borde:3,tinta:1.9});for(const a of[-.9,-.2,.6]){c.save();c.translate(-8,-212);c.rotate(a);linea([[0,0],[0,-24]],3,1,'#6a4826');pieza(eli(0,-27,5.5,4,.3),{base:'#a5823f',tex:[['oxido',.6]],borde:1,tinta:1.4});c.restore()}
 c.restore()}

// El afinador de niño: la misma nariz, sin gorro y con la caja más grande que él. bufanda: ya la lleva.
function nino(bufandaPuesta=false){sombra(0,1,24,5,.5);for(const x of[-5,6]){linea([[x,-16],[x,-3]],3.6,1,'#2b2018');pieza(eli(x+3,-3,7,4,.3),{base:'#3b271a',tex:[],borde:1,tinta:1.4})}
 pieza(tiembla(sm([[-9,-42],[10,-42],[16,-12],[-14,-12]],true,3),.7),{base:'#5b6a55',tex:['mancha','grano'],vol:.6,trama:.4,borde:3,tinta:1.9});linea([[-8,-36],[-17,-26],[-12,-20]],4,1,'#46523f');linea([[9,-36],[18,-28],[16,-20]],4,1,'#46523f');
 pieza(eli(2,-57,15,14.5,.6),{base:'#eebf8c',tex:['grano'],vol:.45,trama:.15,borde:3,tinta:1.9});pieza(tiembla(sm([[13,-59],[24,-56],[25,-51],[14,-51]],true,2),.3),{base:'#dd8f62',tex:[],vol:.4,borde:1,tinta:1.5});punto(9,-60,2);punto(2,-60,1.9);linea([[5,-48],[10,-47]],1.2);
 for(const a of[-.7,-.35,0,.35])linea([[-2,-70],[-2+Math.sin(a)*12,-71-Math.cos(a)*11]],2.2);pieza(eli(-10,-56,4,5,.3),{base:'#dfa878',tex:[],borde:1,tinta:1.3});
 if(bufandaPuesta){pieza(tiembla(sm([[-13,-46],[13,-47],[14,-38],[-13,-37]],true,3),.6),{base:'#a5321f',tex:['mancha','grano'],trama:.5,borde:3,tinta:1.7});pieza(tiembla(sm([[-10,-42],[-30,-36],[-50,-44],[-52,-34],[-32,-26],[-9,-34]],true,3),.8),{base:'#a5321f',tex:['mancha','grano'],trama:.5,borde:3,tinta:1.7})}}

// Corcho: una criatura asustadiza metida en un traje de tapones. Origen entre los pies.
function corcho(asoma=true){sombra(0,1,26,5,.5);for(const x of[-8,8])pieza(eli(x,-3,8,5,.4),{base:'#5a3b24',tex:[],borde:1,tinta:1.6});
 pieza(tiembla(sm([[-24,-6],[-27,-50],[-22,-84],[0,-92],[22,-84],[27,-50],[24,-6]],true,4),1),{base:'#c29a62',tex:[['mancha',1],['cuero',.7],'grano'],cil:.6,trama:.35,borde:5,tinta:2.2});for(let i=0;i<18;i++){c.fillStyle='rgba(70,40,16,.55)';c.beginPath();c.ellipse(rr(-20,20),rr(-80,-10),rr(1.2,3.4),rr(1,2),rr(0,3),0,7);c.fill()}
 pieza(rec(-28,-32,56,7,.8),{base:'#75603a',tex:[['oxido',1]],cil:.7,borde:2,tinta:1.6});pieza(eli(2,-60,17,13,.6),{base:'#1c1109',tex:[],borde:0,tinta:2});
 if(asoma){pieza(eli(3,-58,12,10,.4),{base:'#e6b48a',tex:['grano'],vol:.3,borde:2,tinta:1.4});for(const x of[-2,8]){punto(x,-61,3.6,'#fff3d8');punto(x+1,-61,1.8)}linea([[1,-53],[6,-53]],1.4)}
 for(const s of[-1,1])pieza(rec(s*27-7,-72,14,12,.8),{base:'#9a7340',tex:['mancha'],borde:2,tinta:1.7});linea([[0,-92],[-3,-104],[5,-108]],2.4)}

// El Regidor: gobierna los registros desde su palco. Peluca de virutas y chaqueta de tiradores.
function regidor(){sombra(0,2,50,8,.5);for(const x of[-14,14]){linea([[x,-34],[x,-4]],7,1,'#e2d6b4');pieza(eli(x+4,-4,13,6,.4),{base:'#2b1c12',tex:[],vol:.5,borde:2,tinta:1.8})}
 pieza(tiembla(sm([[-22,-118],[22,-118],[44,-70],[40,-32],[0,-24],[-40,-32],[-46,-70]],true,5),1),{base:'#5a3146',tex:[['mancha',.8],['cuero',.5],'grano'],vol:.8,trama:.45,borde:6,tinta:2.4});for(const s of[-1,1])for(let i=0;i<4;i++){linea([[s*8,-104+i*18],[s*18,-104+i*18]],2,1,'#a5823f');pieza(eli(s*22,-104+i*18,4.6,4.6,.3),{base:'#e2d6b4',tex:[],vol:.5,borde:1,tinta:1.4})}
 pieza(tiembla(sm([[-14,-120],[14,-120],[18,-104],[4,-88],[-2,-96],[-12,-90],[-18,-106]],true,3),.8),{base:'#e8dcbc',tex:['mancha'],trama:.3,borde:3,tinta:1.7});
 linea([[-30,-104],[-58,-84],[-50,-62]],8,1,'#4a2838');linea([[30,-104],[56,-110],[66,-132]],8,1,'#4a2838');pieza(eli(68,-137,7,7,.4),{base:'#e0ae7c',tex:[],borde:1,tinta:1.7});linea([[68,-120],[74,-190]],4,1,'#6a4826',false);pieza(eli(74,-194,9,8,.5),{base:'#e2d6b4',tex:[],vol:.6,borde:2,tinta:1.9});
 pieza(eli(2,-140,21,22,.8),{base:'#e2b088',tex:['grano'],vol:.5,trama:.2,borde:3,tinta:2.1});pieza(tiembla(sm([[10,-142],[38,-148],[42,-138],[12,-132]],true,2),.4),{base:'#d08a62',tex:[],vol:.5,borde:2,tinta:1.8});
 linea([[-5,-152],[5,-148]],2.6);linea([[22,-153],[11,-148]],2.6);punto(2,-144,2);punto(13,-144,2);pieza(tiembla(sm([[-2,-127],[6,-131],[18,-126],[8,-123]],true,2),.4),{base:'#7a4a30',tex:[],borde:0,tinta:1.4});
 // peluca de virutas
 for(const[x,y,r]of[[-24,-122,10],[-27,-138,11],[-24,-156,12],[-12,-170,13],[4,-176,13],[20,-168,11],[28,-126,8],[-30,-108,8]]){pieza(eli(x,y,r,r*.9,.8),{base:'#dcc288',tex:[['vetaH',.8],'grano'],vol:.6,borde:3,tinta:1.7});const p=[];for(let i=0;i<14;i++){const t=i/2.4,q=r*(1-i/15);p.push([x+Math.cos(t)*q,y+Math.sin(t)*q*.9])}linea(p,1.3,.7)}
 for(const s of[-1])pieza(rec(-26,-146,12,11,.6),{base:'#b98a56',tex:['mancha'],borde:2,tinta:1.6})}

// Los Entonadores: tres hermanos que dan aire al órgano, y ninguno al mismo compás.
const entonador=(x,h,w,col,g)=>{c.save();c.translate(x,0);sombra(0,1,w+4,5,.5);for(const s of[-1,1]){linea([[s*w*.35,-20],[s*w*.4,-3]],5,1,'#2b2018');pieza(eli(s*w*.4+3,-3,9,5,.4),{base:'#3b271a',tex:[],borde:1,tinta:1.6})}
  pieza(tiembla(sm([[-w*.6,-h+30],[w*.6,-h+30],[w,-h*.42],[w*.75,-14],[-w*.75,-14],[-w,-h*.42]],true,4),1),{base:col,tex:[['cuero',.8],'mancha','grano'],vol:.8,trama:.45,borde:5,tinta:2.2});linea([[-w*.4,-h+34],[-w*.2,-20]],2.4,.9,'#5a3b24');linea([[w*.4,-h+34],[w*.2,-20]],2.4,.9,'#5a3b24');
  linea([[-w*.7,-h+42],[-w-10,-h*.55],[-w-2,-h*.32]],7,1,'#d8a878');linea([[w*.7,-h+42],[w+12,-h*.7],[w+16,-h-4]],7,1,'#d8a878');
  pieza(eli(0,-h+14,w*.62,18,.8),{base:'#d8a878',tex:['grano'],vol:.5,trama:.2,borde:3,tinta:2});for(const s of[-1,1]){punto(s*6+2,-h+12,2);pieza(eli(s*w*.62,-h+14,4,6,.3),{base:'#cf9a6a',tex:[],borde:1,tinta:1.5})}pieza(eli(3,-h+18,6,5,.3),{base:'#cf7f56',tex:[],vol:.5,borde:1,tinta:1.5});linea([[-7,-h+27],[3,-h+25+g*3],[12,-h+27]],2.2);
  pieza(tiembla(sm([[-w*.62,-h+6],[-w*.4,-h-12],[w*.4,-h-13],[w*.64,-h+6],[0,-h+1]],true,3),.6),{base:'#6a4a34',tex:['cuero'],borde:2,tinta:1.9});c.restore()};
const HERMANO={mediano:[84,20,'#8a6a34',1],mayor:[118,24,'#6b5b4a',-1],pequeno:[70,26,'#7a4a34',0]};
function entonadores(){linea([[-104,-108],[108,-96]],7,1,'#6a4826',false);entonador(-72,84,20,'#8a6a34',1);entonador(0,118,24,'#6b5b4a',-1);entonador(70,70,26,'#7a4a34',0)}

// La Carota: la cabeza barbuda que cuelga bajo el órgano y abre la boca al pisar un pedal. Origen en la barbilla. ab: boca.
function carota(ab=1){const m=ab*30;pieza(tiembla(sm([[-70,-150],[-78,-84],[-66,-34],[0,-22],[66,-34],[78,-84],[70,-150],[0,-176]],true,5),1.4),{base:'#a87448',tex:[['veta',1],['mancha',.8],'grano'],vol:.8,trama:.4,borde:8,tinta:2.8});
 pieza(tiembla(sm([[-46,-56],[46,-56],[40,-28+m*.6],[0,-20+m],[-40,-28+m*.6]],true,4),.8),{base:'#1a0d06',tex:[],borde:0,tinta:2.4});for(let i=0;i<6;i++)pieza(rec(-36+i*12.5,-57,10,11,.7),{base:'#e8d8ac',tex:[],borde:1,tinta:1.5});
 c.save();c.translate(0,m);pieza(tiembla(sm([[-56,-48],[-40,-26],[0,-18],[40,-26],[56,-48],[66,-10],[40,44],[14,30],[0,62],[-16,32],[-42,46],[-66,-8]],true,5),1.6),{base:'#5a3a24',tex:[['veta',1],['cuero',.8],'grano'],vol:.6,trama:.5,borde:6,tinta:2.6});for(let i=0;i<13;i++){const x=-52+i*8.6;linea([[x,-22+Math.abs(x)*-.2],[x+rr(-6,6),8],[x*.8+rr(-4,4),34-Math.abs(x)*.3]],2,.8)}c.restore();
 for(const s of[-1,1])pieza(tiembla(sm([[0,-62],[s*20,-68],[s*46,-58],[s*58,-72],[s*50,-50],[s*22,-52]],true,3),.8),{base:'#5a3a24',tex:['veta'],borde:3,tinta:2});
 pieza(tiembla(sm([[-13,-112],[12,-112],[22,-76],[0,-68],[-22,-76]],true,3),.8),{base:'#b67c4e',tex:['veta','grano'],vol:.9,trama:.4,borde:4,tinta:2.3});
 for(const s of[-1,1]){pieza(eli(s*32,-112,17,15,.7),{base:'#f0e2b4',tex:[],vol:.4,borde:3,tinta:2.3});punto(s*32+4,-110,6);linea([[s*14,-132],[s*32,-140],[s*54,-128]],6)}
 // turbante
 pieza(tiembla(sm([[-80,-146],[-60,-190],[0,-208],[60,-190],[80,-146],[0,-160]],true,5),1.4),{base:'#8c3d22',tex:['mancha','cuero','grano'],vol:.8,trama:.5,borde:6,tinta:2.6});for(const p of[[[-76,-150],[-20,-176],[30,-204]],[[-52,-154],[10,-168],[58,-188]],[[-10,-160],[40,-162],[78,-152]]])linea(p,2.4,.8);pieza(eli(0,-176,11,12,.5),{base:'#d8a43c',tex:[['oxido',.5]],vol:.9,borde:3,tinta:2.2})}

// Las Polillas: una nube que se come el cuero y el fieltro. Origen en el centro.
function polilla(e,a,col='#b9a884'){c.save();c.rotate(a);c.scale(e,e);for(const s of[-1,1]){c.save();c.scale(s,1);pieza(tiembla(sm([[2,-4],[22,-26],[38,-20],[34,-2],[18,8],[3,4]],true,3),.8),{base:col,tex:[['mancha',.9],['cuero',.7],'grano'],trama:.4,borde:3,tinta:1.8});pieza(tiembla(sm([[2,2],[20,8],[24,22],[12,26],[2,10]],true,3),.7),{base:'#8c7a58',tex:['mancha'],borde:2,tinta:1.6});punto(25,-14,5,'#3a2614');punto(26,-14,2,'#e6c878');linea([[1,-12],[7,-24],[12,-25]],1.5);c.restore()}
 pieza(eli(0,2,4.5,14,.5),{base:'#5a4430',tex:['cuero'],vol:.6,borde:2,tinta:1.6});for(const s of[-1,1])punto(s*2.6,-9,1.7,'#ffd27a');c.restore()}
function polillas(){for(const[x,y,e,a]of[[-70,-20,.7,-.5],[60,-50,.8,.4],[-24,-84,.6,.2],[86,14,.55,.9],[-92,38,.5,-1],[20,52,.6,2.4],[0,-10,1.5,.05]]){c.save();c.translate(x,y);polilla(e,a);c.restore()}for(let i=0;i<20;i++)punto(rr(-110,110),rr(-90,80),rr(.8,2),'rgba(230,205,140,.6)')}

// Bostezo: el pulmón que da aire a la ciudad. Tan grande que se le confunde con el suelo. Origen en la base.
function bostezo(){sombra(0,4,150,14,.6);pieza(tiembla(sm([[-150,0],[-160,-46],[-120,-96],[-50,-124],[40,-122],[116,-92],[158,-40],[146,0]],true,6),1.8),{base:'#8a5236',tex:[['cuero',1],['mancha',.9],'grano'],vol:.95,trama:.45,borde:10,tinta:3,dentro(){for(let i=0;i<7;i++)linea([[-150+i*14,-8-i*2],[-60+i*12,-26-i*13],[60+i*8,-24-i*13],[152-i*12,-6-i*2]],3,.75)}});
 for(let i=0;i<7;i++){const x=-108+i*36;pieza(rec(x,-6,15,10,.8),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.7})}
 for(const[x,y,w]of[[-70,-108,10],[-20,-120,13],[36,-118,9]]){linea([[x,y+8],[x-2,y-24]],w,1,'#1a1008');linea([[x,y+8],[x-2,y-24]],w-4,1,'#8f7236');pieza(eli(x-2,y-26,w*.8,4,.4),{base:'#1a0d06',tex:[],borde:0,tinta:1.7})}
 pieza(tiembla(sm([[56,-46],[86,-64],[124,-54],[132,-28],[104,-14],[66,-20]],true,4),1),{base:'#230f0a',tex:[],borde:0,tinta:2.8});pieza(tiembla(sm([[74,-22],[100,-34],[122,-24],[104,-15]],true,3),.8),{base:'#b05a44',tex:['mancha'],vol:.4,borde:2,tinta:1.7});for(const x of[72,88,104])pieza(tiembla(lin([[x,-60],[x+12,-61],[x+7,-50]]),.5),{base:'#e8d8ac',tex:[],borde:1,tinta:1.5});
 for(const x of[62,112]){pieza(eli(x,-78,10,8,.5),{base:'#d8b080',tex:['cuero'],vol:.5,borde:2,tinta:2});linea([[x-9,-77],[x,-73],[x+9,-77]],2.4)}for(const[x,y,e]of[[150,-66,9],[170,-84,6],[184,-98,4]])pieza(eli(x,y,e,e*.8,.6),{base:'#d9cba4',tex:[],borde:1,tinta:1.4})}

// Trompetón: guardia de la Trompetería. Un tubo de lengüeta que solo sabe gritar. Origen entre las botas.
function trompeton(){sombra(0,2,56,9,.6);for(const s of[-1,1]){linea([[s*14,-40],[s*18,-8]],8,1,'#2b2018');pieza(tiembla(sm([[s*8,-14],[s*30,-14],[s*38,0],[s*8,2]],true,3),.6),{base:'#33231a',tex:['cuero'],vol:.8,borde:3,tinta:2})}
 pieza(tiembla(sm([[-28,-104],[28,-104],[36,-66],[26,-32],[-26,-32],[-36,-66]],true,4),1),{base:'#a5823f',tex:[['oxido',.8],['verdin',.9],'grano'],vol:.95,trama:.35,borde:6,tinta:2.5});for(let i=0;i<4;i++)remache(0,-94+i*17,2.8);for(const s of[-1,1]){pieza(tiembla(sm([[s*20,-108],[s*50,-104],[s*46,-88],[s*22,-92]],true,3),.8),{base:'#8c3d22',tex:['mancha'],vol:.6,borde:3,tinta:2});for(let i=0;i<4;i++)linea([[s*(26+i*6),-92],[s*(27+i*6),-82]],2.4,1,'#d8a43c')}
 linea([[-46,-94],[-60,-62],[-44,-44]],8,1,'#7a5a2c');linea([[46,-94],[64,-66],[52,-44]],8,1,'#7a5a2c');
 // cabeza: pabellón que mira de lado
 pieza(tiembla(sm([[-26,-108],[22,-108],[24,-140],[86,-184],[98,-142],[100,-126],[96,-104],[30,-118]],true,4),1),{base:'#c99a45',tex:[['oxido',.7],['verdin',.6],'grano'],vol:.8,trama:.35,borde:5,tinta:2.5});
 pieza(tiembla(sm([[-28,-106],[-30,-150],[-4,-164],[26,-152],[28,-110]],true,4),1),{base:'#b98d40',tex:[['oxido',.8],['verdin',.8],'grano'],vol:.8,trama:.35,borde:5,tinta:2.4});
 pieza(eli(94,-145,11,42,.8),{base:'#1a0d06',tex:[],borde:0,tinta:2.8});pieza(tiembla(sm([[72,-148],[104,-150],[106,-141],[72,-140]],true,3),.5),{base:'#e0b85a',tex:[],vol:.6,borde:2,tinta:1.9});
 for(const x of[-12,10]){pieza(eli(x,-138,8,8,.4),{base:'#f0e2b4',tex:[],borde:1,tinta:1.9});punto(x+3,-137,3)}linea([[-22,-152],[-4,-145]],4);linea([[20,-152],[4,-145]],4);pieza(tiembla(sm([[-22,-122],[-6,-128],[2,-124],[10,-129],[24,-123],[2,-116]],true,2),.5),{base:'#3a2416',tex:['veta'],borde:0,tinta:1.6});
 pieza(rec(-22,-180,40,20,1),{base:'#4d3a28',tex:['cuero'],vol:.6,borde:3,tinta:2.1});linea([[-2,-180],[-6,-206],[6,-216]],4,1,'#a5321f')}

// Eco: vive en la caja que lo repite todo. Es tu silueta, un momento después. Origen entre los pies.
function ecoFigura(){for(let i=3;i>=0;i--){c.save();c.globalAlpha=i?.16:.95;c.translate(-i*20,-i*2);c.scale(1+i*.03,1+i*.03);const q={base:'#5f7f86',tex:[['mancha',.8],['chorro',.6]],vol:.7,trama:i?0:.55,sep:4,borde:4,tinta:i?.8:2.1};
 pieza(tiembla(sm([[-14,-112],[14,-112],[26,-60],[34,-6],[16,-14],[4,0],[-10,-12],[-26,-2],[-24,-60]],true,5),1.2),q);pieza(eli(2,-130,22,21,.8),q);pieza(tiembla(sm([[-24,-140],[-14,-168],[-4,-190],[12,-164],[26,-138],[0,-146]],true,4),1),q);c.restore()}
 for(const x of[-5,12]){pieza(eli(x,-132,6,8,.3),{base:'#10191c',tex:[],borde:0,tinta:1});punto(x+1,-133,2.2,'#d6f0ee')}for(const r of[30,44,58]){const p=[];for(let i=0;i<=8;i++){const t=-.6+i/8*1.2;p.push([10+Math.cos(t)*r,-96+Math.sin(t)*r])}linea(p,2.6,.75-r/110,'#cfe6e2')}linea([[14,-104],[36,-92],[46,-104]],7,.95,'#4a666c')}

// El Lobo: la nota que nadie quiso. Pelo de cuerdas rotas y dientes de tecla. Origen entre las patas.
function lobo(){sombra(0,6,170,16,.7);
 for(const[x,k]of[[-104,1],[-66,.94],[74,1],[108,.94]]){pelo([[x-16,-86],[x+16,-86],[x+13,-34],[x+18,-4],[x-14,-2],[x-12,-40]],'#2c2430',6,12,1.2);for(let i=0;i<3;i++)pieza(tiembla(lin([[x-10+i*9,-6],[x-2+i*9,-6],[x-7+i*9,8]]),.4),{base:'#d8cba4',tex:[],borde:0,tinta:1.5})}
 pelo([[-150,-70],[-120,-128],[-40,-150],[40,-168],[110,-170],[138,-120],[120,-66],[30,-52],[-80,-50]],'#33293a',70,24,-1.4,.6);
 pelo([[-146,-84],[-190,-120],[-226,-176],[-206,-190],[-176,-150],[-136,-122]],'#2c2430',14,20,-1.2);
 // cabeza
 pelo([[84,-176],[96,-214],[84,-262],[122,-228],[150,-228],[178,-266],[174,-214],[196,-176],[248,-150],[252,-128],[206,-112],[150,-108],[104,-128]],'#3a2f42',34,16,-1.4,.5);
 pieza(tiembla(sm([[168,-126],[252,-134],[246,-116],[206,-98],[166,-102]],true,4),.8),{base:'#160b0a',tex:[],borde:0,tinta:2.4});for(let i=0;i<6;i++)pieza(rec(176+i*12,-131+i*-.6,10,i%2?11:17,.5),{base:i%2?'#1a120c':'#ece0ba',tex:[],borde:0,tinta:1.5});
 pieza(eli(250,-146,8,6,.4),{base:'#120a0a',tex:[],vol:.5,borde:0,tinta:1.6});halo(156,-180,46,'#ffc45a',.75);pieza(eli(156,-180,14,11,.5),{base:'#ffd56e',tex:[],vol:.3,borde:1,tinta:2.4});punto(159,-179,4.6);linea([[134,-198],[156,-198],[176,-188]],5);
 // cuerdas rotas del lomo
 for(let i=0;i<9;i++){const x=-110+i*26,y=-134-i*4;linea([[x,y],[x+rr(-10,6),y-22],[x+rr(-4,26),y-40-rr(0,16)],[x+rr(10,34),y-34]],1.8,.95,'#c9ac6a')}
 // argolla
 pieza(eli(96,-116,12,42,.8),{base:'#7a6238',tex:[['oxido',1]],vol:.7,borde:3,tinta:2.4});for(let i=0;i<5;i++)pieza(eli(92-i*20,-70+i*15,12,7,.6,.5+(i%2)*1.4),{base:'#5a4a2e',tex:[['oxido',1]],borde:2,tinta:2.2})}
// El Lobo cuando nadie le pide que se calle: cabe en un regazo.
function lobezno(){sombra(0,2,36,6,.5);for(const x of[-18,-6,12,22])pelo([[x-5,-22],[x+5,-22],[x+4,-2],[x-4,-1]],'#4a3d52',2,5,1.2);pelo([[-34,-22],[-28,-44],[0,-48],[26,-42],[30,-22],[0,-14]],'#4a3d52',18,10,-1.4);pelo([[-32,-32],[-50,-44],[-54,-62],[-42,-56]],'#4a3d52',4,8,-1.2);
 pelo([[12,-40],[14,-60],[10,-80],[26,-68],[40,-68],[54,-82],[52,-60],[56,-46],[36,-32]],'#574760',10,7,-1.4);for(const x of[28,44]){pieza(eli(x,-54,5.5,6,.3),{base:'#ffd56e',tex:[],borde:0,tinta:1.7});punto(x+1,-53,2.6)}pieza(eli(37,-44,4,3,.2),{base:'#120a0a',tex:[],borde:0,tinta:1.2});linea([[31,-39],[37,-37],[43,-39]],1.6)}
