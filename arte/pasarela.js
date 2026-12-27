// Pantalla 4, abajo: el puente roto y la balanza. Arriba: el puente donde espera Zancuda.
function abismo(){c.save();c.beginPath();c.rect(0,470,W,260);c.clip();const v=c.createLinearGradient(0,470,0,720);v.addColorStop(0,'rgba(60,44,24,0)');v.addColorStop(.5,'rgba(48,34,18,.62)');v.addColorStop(1,'rgba(10,6,3,.96)');c.fillStyle=v;c.fillRect(0,470,W,260);c.restore()}
// Suelo solo en los tramos [x0, x1].
function sueloEn(...tramos){c.save();c.beginPath();for(const[x0,x1]of tramos)c.rect(x0,0,x1-x0,H);c.clip();suelo();c.restore()}
// Canto astillado de un suelo que se acaba. s = 1 si el vacío queda a la derecha.
function rotura(x,s){for(const[y,h,l]of[[478,16,30],[494,22,12],[516,30,40],[546,42,18],[588,58,34],[646,80,10]])pieza(tiembla(lin([[x-s*2,y],[x+s*l,y],[x+s*(l-9),y+h*.4],[x+s*(l+7),y+h*.6],[x+s*(l-4),y+h],[x-s*2,y+h]]),1),{base:'#53391f',tex:[['vetaH',1],['mancha',.8],'grano'],trama:.2,borde:0,tinta:0}),linea([[x+s*l*.4,y],[x+s*l,y],[x+s*(l-9),y+h*.4],[x+s*(l+7),y+h*.6],[x+s*(l-4),y+h],[x+s*l*.4,y+h]],2.2,.9,undefined,false)}
function fondoPasarela(){lejania();
 for(const[x,w,y,b]of[[36,88,-10,'#6d5431'],[204,74,-10,'#7d6238'],[1090,96,-10,'#6a5433'],[1236,86,-10,'#7a5e36']])tubo(x,w,y,760,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,aros:[70+rr(-20,20),340+rr(-20,20)],boca:x==204?420:0});
 abismo();sueloEn([0,1010]);rotura(1010,1);
 for(const[x0,y0,x1,y1]of[[1028,500,1090,560],[1040,486,1114,512]])linea([[x0,y0],[(x0+x1)/2,y1+14],[x1,y1]],2.6);
 // pasarela de arriba: su suelo está en y = 226
 for(const x of[430,640,850,1060,1240])linea([[x,-10],[x+rr(-4,4),226]],2.4);
 pieza(rec(268,226,1030,17,2),{base:'#6a4826',tex:[['vetaH',1],['mancha',.8],'grano'],trama:.4,borde:5,tinta:2.5});for(let i=0;i<13;i++)linea([[290+i*78,227],[288+i*78+rr(-4,4),242]],1.7);
 for(let i=0;i<12;i++)linea([[372+i*82,226],[372+i*82+rr(-3,3),176]],2.4,.95);linea([[372,178],[800,173],[1290,180]],3);
 pieza(tiembla(sm([[846,174],[872,176],[880,214],[866,252],[858,222],[846,240],[838,204]],true,3),.9),{base:'#a5321f',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.9});
 arco(74,500);
 // poste de la balanza
 pieza(tiembla(sm([[516,506],[534,470],[546,380],[574,380],[588,470],[606,506]],true,4),1.2),{base:'#6a4826',tex:[['veta',1],['oxido',.4],'grano'],vol:.6,trama:.45,borde:6,tinta:2.6});
 penumbra()}
// Brazo de la balanza. Origen en el eje; los extremos quedan a 225 unidades.
function viga(){pieza(tiembla(lin([[-238,-9],[0,-17],[238,-9],[238,9],[0,17],[-238,9]]),1.2),{base:'#7f6232',tex:[['oxido',1],['verdin',.8],'grano'],vol:.4,trama:.4,borde:5,tinta:2.5});for(const x of[-225,-150,-75,75,150,225])remache(x,0,4);pieza(eli(0,0,22,22,.8),{base:'#a5823f',tex:[['oxido',.8]],vol:.8,borde:4,tinta:2.4});linea([[-10,0],[10,0]],2.4)}
// Plato. Origen en su articulación, justo debajo.
function plato(){pieza(rec(-6,-22,12,24,.8),{base:'#8b6a35',tex:[['oxido',1]],cil:.6,borde:2,tinta:1.9});pieza(tiembla(sm([[-88,-40],[88,-40],[74,-24],[30,-17],[-30,-17],[-74,-24]],true,3),1),{base:'#a07a38',tex:[['oxido',1],['verdin',.8],'grano'],vol:.5,trama:.35,borde:4,tinta:2.4});pieza(eli(0,-40,88,8,.7),{base:'#5c4622',tex:[['oxido',.8]],borde:3,tinta:2})}
// Barril de corcho. Origen en el centro de la base.
function barril(){pieza(tiembla(sm([[-34,0],[-45,-34],[-44,-62],[-34,-94],[34,-94],[44,-62],[45,-34],[34,0]],true,4),1),{base:'#b98f58',tex:[['mancha',1],['cuero',.8],'grano'],cil:.7,trama:.35,borde:5,tinta:2.4});for(let i=0;i<26;i++){c.fillStyle='rgba(60,34,14,.55)';c.beginPath();c.ellipse(rr(-34,34),rr(-88,-6),rr(1.5,4),rr(1,2.4),rr(0,3),0,7);c.fill()}for(const y of[-74,-22])pieza(rec(-46,y,92,10,1),{base:'#75603a',tex:[['oxido',1]],cil:.8,borde:3,tinta:2});pieza(eli(0,-94,33,7,.6),{base:'#8c6838',tex:['mancha'],borde:2,tinta:2})}
function fondoPuente(){c.fillStyle='#b39d64';c.fillRect(0,0,W,H);const g=c.createRadialGradient(700,190,20,690,300,820);g.addColorStop(0,'#f4e2ac');g.addColorStop(.35,'#c6ad70');g.addColorStop(.75,'#77633d');g.addColorStop(1,'#3a2c1b');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<13;i++){const x=i*104+rr(-20,20);tubo(x,rr(40,70),rr(120,300),760,{base:'#b7a26a',tex:[['mancha',.5],['veta',.3]],cil:.5,trama:.1,m:.6,t:.9,boca:rr(360,430)})}velo('#dcc78c',[.4,.5]);halo(700,190,400,'#fff0c4',.5);
 for(const[x,w,b]of[[60,120,'#6d5431'],[210,66,'#7d6238'],[1230,110,'#6a5433']])tubo(x,w,-10,760,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,aros:[120+rr(-20,20),380+rr(-20,20)]});
 cable([0,120],[1280,70],90);cable([120,210],[1200,150],70,1.3);
 abismo();sueloEn([0,944],[1112,W]);rotura(944,1);rotura(1112,-1);
 // postes y cuerdas del puente
 for(const x of[930,1126]){pieza(rec(x-11,340,22,166,1.2),{base:'#6a4826',tex:[['veta',1],'grano'],cil:.6,trama:.4,borde:4,tinta:2.3});pieza(eli(x,336,14,12,.6),{base:'#a5823f',tex:[['oxido',.9]],vol:.7,borde:3,tinta:2})}
 arco(1208,500);
 pieza(tiembla(sm([[1160,262],[1186,266],[1192,300],[1180,334],[1172,304],[1162,322],[1154,288]],true,3),.9),{base:'#a5321f',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.7});
 penumbra()}
// Tablero levadizo. Origen en la bisagra izquierda.
function puente(){pieza(rec(-6,-7,206,16,1.4),{base:'#7a5530',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:4,tinta:2.4});for(let i=0;i<8;i++)linea([[18+i*24,-6],[17+i*24,8]],1.7);for(const x of[4,188])remache(x,1,3.2)}
// Vecinos que cruzan. Origen entre los pies.
const paseante=(col,gorra)=>()=>{linea([[-4,-18],[-9,-1]],3.4);linea([[4,-18],[10,-1]],3.4);pieza(tiembla(sm([[-10,-48],[10,-48],[15,-15],[-15,-15]],true,3),.7),{base:col,tex:['mancha','grano'],vol:.5,trama:.4,borde:3,tinta:2.1});linea([[8,-38],[17,-24]],3.4);pieza(eli(1,-59,12,12,.5),{base:'#d8a878',tex:['grano'],vol:.4,borde:2,tinta:2});pieza(tiembla(sm([[8,-60],[19,-57],[9,-54]],true,2),.3),{base:'#cf8f62',tex:[],borde:1,tinta:1.6});pieza(tiembla(sm([[-13,-62],[-9,-74],[8,-75],[14,-63]],true,3),.6),{base:gorra,tex:['mancha'],borde:2,tinta:2});c.fillStyle='#1a0f07';c.beginPath();c.arc(6,-60,1.7,0,7);c.fill()};
// Saco de contrapeso que cae sobre quien embiste. Origen en el nudo.
function saco(){linea([[0,-150],[0,0]],3);pieza(tiembla(sm([[-8,0],[8,0],[30,28],[38,66],[22,88],[-22,88],[-38,66],[-30,28]],true,4),1),{base:'#9a7b4a',tex:[['cuero',.8],['mancha',1],'grano'],vol:.8,trama:.4,borde:5,tinta:2.4});linea([[-10,2],[10,3]],4);linea([[-20,40],[-6,46],[10,38]],1.7)}
const vinetaZQueda=()=>marco(()=>{const g=c.createLinearGradient(0,-140,0,130);g.addColorStop(0,'#e6cf94');g.addColorStop(.6,'#a98f5a');g.addColorStop(1,'#1a1008');c.fillStyle=g;c.fillRect(-200,-150,400,300);for(let i=0;i<6;i++)tubo(-170+i*68,rr(24,38),rr(-150,-60),140,{base:'#a8925c',tex:[['mancha',.5]],cil:.5,trama:.1,m:.5,t:1});halo(0,-60,170,'#fff0c0',.5);
 for(const[x,w]of[[-200,98],[102,98]])pieza(rec(x,76,w,80,1.5),{base:'#5e452a',tex:[['vetaH',1],['mancha',.8],'grano'],trama:.3,borde:4,tinta:2.2});
 c.save();c.translate(0,80);c.scale(.52,.52);zancudaFija('afinada',[0,-196,0],[-236,-205,205,236]);c.restore();pieza(rec(-108,72,216,10,1),{base:'#7a5530',tex:[['vetaH',1],'grano'],borde:3,tinta:2});
 for(const[x,col,s]of[[-132,'#8c3d22',1],[-58,'#4d6a62',-1],[6,'#6a4c5c',1],[66,'#7a6a2c',-1]]){c.save();c.translate(x,72);c.scale(1.05,1.05);linea([[-3,-14],[-8*s,0]],2.6);linea([[3,-14],[8*s,0]],2.6);linea([[5,-28],[15,-38]],2.4);pieza(tiembla(sm([[-7,-34],[7,-34],[10,-12],[-10,-12]],true,3),.6),{base:col,tex:['grano'],borde:2,tinta:1.7});pieza(eli(1,-42,8,8,.4),{base:'#d8a878',tex:[],borde:1,tinta:1.7});c.restore()}});
const vinetaZAcompana=()=>marco(()=>{const g=c.createLinearGradient(0,-140,0,90);g.addColorStop(0,'#8c7446');g.addColorStop(1,'#e2c582');c.fillStyle=g;c.fillRect(-200,-150,400,240);for(let i=0;i<6;i++)tubo(-170+i*70,rr(26,40),rr(-150,-40),92,{base:'#a8925c',tex:[['mancha',.5]],cil:.5,trama:.1,m:.5,t:1});halo(130,-10,170,'#fff0c0',.7);sueloVineta();
 c.save();c.translate(-66,110);c.scale(-.66,.66);zancudaFija('afinada',[0,-192,.06],[-128,-20,60,150]);c.restore();
 c.save();c.translate(104,112);c.scale(1.05,1.05);sombra(0,2,30,5,.5);for(const x of[-6,10]){c.save();c.translate(x,-26);c.rotate(x<0?.45:-.4);pierna();c.restore()}c.save();cuerpoAfinador();c.restore();c.save();c.translate(-10,-74);bufanda();c.restore();c.translate(0,-85);cabezaAfinador();c.restore();
 for(const[x,y]of[[20,-96],[62,-108],[146,-74]]){linea([[x,y],[x+7,y-3],[x+8,y-26],[x+19,y-20]],2.8,1,'#3a1c0c');pieza(eli(x+1,y,7,5.4,.4,-.3),{base:'#3a1c0c',tex:[],borde:0,tinta:1.2})}});

// Pesas de hierro. Los agujeros dicen cuánto pesan. Origen en la base.
const pesa=n=>()=>{const k=n==3?1.14:.94;c.scale(k,k);pieza(eli(0,-66,14,14,.7),{base:'#5a5648',tex:[['oxido',1]],vol:.6,borde:3,tinta:2.3});pieza(eli(0,-66,6.5,6.5,.4),{base:'#1a1008',tex:[],borde:0,tinta:1.7});pieza(tiembla(sm([[-36,0],[-26,-46],[-14,-56],[14,-56],[26,-46],[36,0],[0,3]],true,4),1),{base:'#6f6a58',tex:[['oxido',1],['mancha',.8],'grano'],vol:.8,trama:.4,borde:5,tinta:2.6});for(let i=0;i<n;i++)pieza(eli((i-(n-1)/2)*17,-22,6,6.5,.4),{base:'#e8cf90',tex:[],vol:.4,borde:1,tinta:2})};
