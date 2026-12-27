// Pantalla 1: la boca del tubo caído, el portón y los tres tubos que lo abren.
function lejania(){c.fillStyle='#a08c5a';c.fillRect(0,0,W,H);
 const g=c.createRadialGradient(610,200,20,620,300,820);g.addColorStop(0,'#ecd79a');g.addColorStop(.3,'#b9a064');g.addColorStop(.7,'#6c5a38');g.addColorStop(1,'#33271a');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<16;i++){const x=i*86+rr(-12,12),w=rr(44,74);tubo(x,w,rr(-20,150)*(Math.abs(i-7)<4?1:.2),480,{base:'#ae9860',tex:[['mancha',.5],['veta',.35]],cil:.55,trama:.1,m:.6,t:.9,boca:rr(300,400)})}
 for(let i=0;i<8;i++)ventana(rr(420,900),rr(120,320),9,16,R()<.4);
 velo('#d6bf82',[.55,.3]);halo(610,200,420,'#ffe9b0',.5)}
// Casa de la vecina: el hueco de la ventana queda oscuro; la vecina y la luz van aparte.
function fondoLlegada(){lejania();
 for(const[x,w,y,b]of[[262,92,-10,'#6d5431'],[372,128,70,'#6b5836'],[1240,96,-10,'#715a34'],[1000,64,-10,'#7b6038']])tubo(x,w,y,500,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,aros:[y+34,300+rr(-10,30)],boca:x==262?410:0});
 pieza(tiembla(lin([[294,88],[318,58],[428,54],[450,86]]),1.6),{base:'#5b3a22',tex:[['vetaH',1],'grano'],trama:.4,borde:5});
 pieza(rec(296,252,152,11),{base:'#5a4022',tex:[['vetaH',1],'grano'],borde:3});for(let i=0;i<9;i++)linea([[302+i*17.5,252],[302+i*17.5+rr(-2,2),228]],1.7,.9);linea([[298,228],[446,227]],2.2);
 pieza(tiembla(sm([[342,482],[342,400],[370,366],[398,400],[398,482]],true,4),1),{base:'#3d2916',tex:[['veta',1]],borde:5});remache(388,434,2.6);
 pieza(rec(334,132,76,88,1.2),{base:'#1c1109',tex:['grano'],borde:6,tinta:2.4});
 cable([420,40],[1000,60],80);cable([436,150],[980,170],60,1.2);cable([1010,110],[1280,90],30,1.3);
 suelo();
 // portón: marco y paso oscuro; la hoja es una pieza aparte
 pieza(tiembla(sm([[1010,500],[1008,300],[1036,226],[1110,196],[1184,226],[1212,300],[1210,500]],true,5),1.6),{base:'#5a4a2e',tex:[['oxido',1],['verdin',.9],'grano'],vol:.6,trama:.5,borde:7,tinta:2.6});
 for(const[x,y]of[[1022,470],[1020,390],[1024,310],[1052,246],[1110,212],[1168,246],[1196,310],[1200,390],[1198,470]])remache(x,y,3.6);
 {const p=tiembla(sm([[1038,498],[1038,316],[1060,256],[1110,232],[1160,256],[1182,316],[1182,498]],true,5),.8);pieza(p,{base:'#140c06',tex:[],borde:8,tinta:2.2,dentro(){halo(1110,470,150,'#ffb347',.5);for(let i=0;i<5;i++)linea([[1052+i*4,498-i*14],[1168-i*4,498-i*14]],1.6,.6)}})}
 // jirón de la tela roja, enganchado en lo alto
 pieza(tiembla(sm([[1150,214],[1172,220],[1188,250],[1180,286],[1170,262],[1160,280],[1152,246]],true,3),.9),{base:'#a5321f',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.7});
 // pedestal de los tres tubos y conducto hasta el portón
 pieza(tiembla(lin([[656,500],[664,470],[930,468],[938,500]]),1.2),{base:'#5d4a2c',tex:[['oxido',1],['verdin',.6],'grano'],vol:.5,trama:.4,borde:5,tinta:2.2});for(let i=0;i<6;i++)remache(680+i*46,485,2.6);
 linea([[930,484],[970,488],[985,440],[1012,424]],9,1,'#1a1008');linea([[930,484],[970,488],[985,440],[1012,424]],5.5,1,'#7d6232');
 // boca del tubo por el que llega el afinador
 pieza(tiembla(sm([[-60,250],[60,262],[150,330],[178,430],[150,528],[70,592],[-60,606]],true,5),1.6),{base:'#7a5e36',tex:[['oxido',.9],['verdin',.8],['mancha',.8],'grano'],vol:.6,trama:.5,borde:8,tinta:2.8});
 pieza(tiembla(sm([[-60,290],[46,300],[118,356],[138,430],[116,506],[50,556],[-60,566]],true,5),1.2),{base:'#120a05',tex:[],borde:0,tinta:2.4});
 for(let i=0;i<9;i++){const t=-1.45+i*.36;remache(-8+Math.cos(t)*168,430+Math.sin(t)*152,4)}
 acabar('llegada')}
// Hoja del portón. Origen en el centro del borde inferior: sube al abrirse.
function hoja(){pieza(tiembla(sm([[-70,0],[-70,-180],[-50,-238],[0,-262],[50,-238],[70,-180],[70,0]],true,5),1),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:6,tinta:2.4});
 for(const x of[-36,0,36])linea([[x,-3],[x,x?-236:-256]],1.9,.8);for(const y of[-44,-168]){pieza(rec(-69,y,138,16,1),{base:'#8b6a35',tex:[['oxido',1],'grano'],vol:.3,borde:3,tinta:1.7});for(let i=0;i<5;i++)remache(-54+i*27,y+8,2.6)}
 pieza(eli(0,-104,26,26,.7),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.8,borde:4});for(let i=0;i<3;i++)pieza(eli(-12+i*12,-104,3.4,3.4+i*2.4,.2),{base:'#1a0f07',tex:[],borde:0,tinta:1})}
// Tubos del puzle. Origen en la base, para que tiemblen desde ella.
const tuboPuzle=(w,h,b)=>()=>{tubo(0,w,-h,0,{base:b,tex:[['oxido',.8],['verdin',.7],['mancha',.7],'grano'],cil:.9,trama:.35,aros:[-h-2,-14],boca:-h*.36,t:2});pieza(eli(0,-h-2,w*.52,7,.5),{base:'#150c06',tex:[],borde:0,tinta:2})};
// Bulto tapado. Origen en el suelo.
function tela(){pieza(tiembla(sm([[-62,2],[-54,-40],[-34,-92],[-8,-118],[22,-112],[42,-76],[56,-34],[66,2],[40,-6],[18,4],[-8,-5],[-34,5]],true,4),1.4),{base:'#a5321f',tex:[['mancha',.9],['cuero',.5],'grano'],vol:.8,trama:.55,sep:4,borde:5,tinta:2.4});
 for(const p of[[[-8,-112],[-22,-70],[-30,-10]],[[6,-110],[8,-60],[2,-8]],[[24,-104],[34,-56],[44,-14]],[[-20,-94],[-42,-50],[-50,-12]]])linea(p,1.7,.7);pieza(rec(14,-52,22,20,1),{base:'#7a2a1c',tex:['cuero','grano'],trama:.5,borde:2,tinta:1.4})}
// Pájaro mecánico: peana y cuerpo; la cabeza gira aparte.
function pajaro(){pieza(tiembla(lin([[-34,2],[-26,-16],[26,-16],[34,2]]),.8),{base:'#5a4022',tex:[['vetaH',1],'grano'],borde:3,tinta:2});linea([[-6,-16],[-5,-38]],2.8);linea([[7,-16],[6,-38]],2.8);
 pieza(tiembla(sm([[-52,-66],[-30,-76],[-6,-88],[22,-78],[30,-56],[16,-36],[-10,-34],[-32,-48]],true,3),.8),{base:'#7f8c5e',tex:[['oxido',.9],['verdin',1],'grano'],vol:.85,trama:.4,sep:4,borde:4,tinta:2.2});
 pieza(tiembla(sm([[-34,-62],[-12,-72],[8,-62],[0,-48],[-18,-46]],true,3),.6),{base:'#a5823f',tex:[['oxido',.8],'grano'],vol:.5,borde:3,tinta:1.7});for(const x of[-22,-10,0])remache(x,-58,1.8);
 linea([[-42,-68],[-56,-80],[-62,-74]],2.2)}
function pajaroCabeza(){linea([[-4,6],[-2,-4]],6,1,'#4b3a20');pieza(eli(2,-14,18,17,.7),{base:'#8f9a66',tex:[['oxido',.8],['verdin',.8],'grano'],vol:.8,trama:.3,sep:4,borde:3,tinta:2.1});
 pieza(tiembla(sm([[16,-22],[46,-12],[16,-5]],true,3),.5),{base:'#c9983f',tex:[['oxido',.5]],vol:.5,borde:2,tinta:1.9});pieza(eli(5,-18,7.5,7.5,.3),{base:'#f0e0b0',tex:[],borde:1,tinta:1.8});c.fillStyle='#160c05';c.beginPath();c.arc(7.5,-18,3,0,7);c.fill();
 for(const a of[-.5,0,.5])linea([[-2,-30],[-2+Math.sin(a)*16,-31-Math.cos(a)*13]],2);remache(-8,-10,2)}
// La vecina asomada, y el postigo que cierra. Origen en el centro de la ventana.
function vecina(){pieza(tiembla(sm([[-24,44],[-22,8],[0,-4],[22,8],[24,44]],true,3),.7),{base:'#6a4c5c',tex:['mancha','grano'],vol:.5,trama:.4,borde:3,tinta:2});pieza(eli(0,-8,17,18,.7),{base:'#d8a878',tex:['grano'],vol:.5,borde:3,tinta:2});
 pieza(tiembla(sm([[-18,-12],[-14,-32],[4,-38],[18,-24],[18,-10],[6,-22],[-8,-20]],true,3),.6),{base:'#8b8478',tex:['veta','grano'],borde:3,tinta:1.9});pieza(eli(4,-40,8,7,.4),{base:'#8b8478',tex:['veta'],borde:2,tinta:1.7});
 for(const x of[-6,7]){linea([[x-4,-9],[x+3,-11]],1.8)}pieza(eli(1,2,4,5,.3),{base:'#2a140c',tex:[],borde:0,tinta:1.3});for(const s of[-1,1]){linea([[s*20,26],[s*29,6],[s*18,-8]],6,1,'#54394a');pieza(eli(s*17,-8,6,7,.3),{base:'#d8a878',tex:[],borde:2,tinta:1.7})}}
function postigo(){pieza(rec(0,-46,38,92,1),{base:'#5b3f22',tex:[['veta',1],['mancha',.6],'grano'],trama:.4,borde:4,tinta:2.1});for(const y of[-30,24])pieza(rec(1,y,35,8,.6),{base:'#4a3018',tex:[['vetaH',1]],borde:2,tinta:1.3});linea([[19,-22],[19,22]],1.3)}
