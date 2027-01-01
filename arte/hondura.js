// Lo hondo del barrio: la mina de polvo, el aljibe y la garganta de Bostezo.
// Salas y galerías de la mina, en el mismo sitio que en src/logica/mina.ts.
const SALAS_MINA=[[110,600],[290,610],[270,440],[110,370],[170,190],[370,240],[470,540],[460,390],[610,250],[650,610],[640,440],[800,330],[840,520],[850,170],[1010,610],[1000,400],[1170,500],[1150,300],[1070,160]];
const GALERIAS_MINA=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[2,7],[6,7],[6,9],[7,10],[8,10],[9,12],[10,11],[11,13],[12,14],[12,15],[14,16],[15,11],[16,17],[17,18]];
function fondoMina(){c.fillStyle='#2a1c13';c.fillRect(0,0,W,H);c.globalAlpha=.9;c.drawImage(T.mancha,0,0);c.drawImage(T.cuero,0,0);c.globalAlpha=1;
 // vetas de carbón y piedras
 for(let i=0;i<46;i++){const x=rr(0,1280),y=rr(0,720);pieza(eli(x,y,rr(14,44),rr(8,24),3,rr(-.6,.6)),{base:['#1a110c','#3a2a1c','#241811'][i%3],tex:['mancha','grano'],vol:.5,borde:3,tinta:1.4})}
 const tramos=[...GALERIAS_MINA.map(([a,b])=>[SALAS_MINA[a],SALAS_MINA[b]]),[[-30,606],SALAS_MINA[0]],[[610,-20],SALAS_MINA[8]],[SALAS_MINA[16],[1320,506]],[SALAS_MINA[13],[934,206]],[SALAS_MINA[17],[1066,264]]];
 const camino=([[x0,y0],[x1,y1]],k)=>{const mx=(x0+x1)/2+(y1-y0)*.08*(k%2?1:-1),my=(y0+y1)/2+(x1-x0)*.05*(k%3?1:-1);return sm([[x0,y0],[mx,my],[x1,y1]],false,8)};
 const trazar=(w,col)=>{c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.fillStyle=col;tramos.forEach((t,k)=>{c.lineWidth=w;c.stroke(P(camino(t,k),false))});for(const[x,y]of SALAS_MINA){c.beginPath();c.ellipse(x,y,w*.98,w*.72,0,0,7);c.fill()}c.restore()};
 trazar(74,'#120a06');trazar(66,'#6a4c30');trazar(54,'#7d5c3b');
 // suelo pisado y sombras de las galerías
 tramos.forEach((t,k)=>{const p=camino(t,k);linea(p.map(([x,y])=>[x,y+20]),3,.5,'#3a2614',false);linea(p.map(([x,y])=>[x,y-22]),2.4,.45,'#2a1a0e',false);if(k%2==0){const q=p[p.length>>1],r=p[(p.length>>1)+1]||q,a=Math.atan2(r[1]-q[1],r[0]-q[0]);if(Math.abs(Math.sin(a))<.75)for(const s of[-26,26]){const x=q[0]+s,y=q[1]+s*Math.tan(a);linea([[x,y-30],[x,y+26]],7,1,'#1a0f07',false);linea([[x,y-30],[x,y+26]],4,1,'#7a5a34',false)}if(Math.abs(Math.sin(a))<.75){linea([[q[0]-34,q[1]-31-34*Math.tan(a)*.9],[q[0]+34,q[1]-31+34*Math.tan(a)*.9]],8,1,'#1a0f07',false);linea([[q[0]-34,q[1]-31-34*Math.tan(a)*.9],[q[0]+34,q[1]-31+34*Math.tan(a)*.9]],5,1,'#8a6a3e',false)}}});
 for(const[x,y]of SALAS_MINA){for(let i=0;i<5;i++)pieza(eli(x+rr(-46,46),y+rr(24,36),rr(5,11),rr(4,7),1),{base:'#1e130d',tex:['grano'],vol:.6,borde:1,tinta:1.4})}
 // galería hundida: quedan los dos muñones, y en medio, el hueco
 for(const[x,y,s]of[[930,206,1],[1070,264,-1]]){linea([[x-6*s,y-30],[x+20*s,y-6],[x+4*s,y+30]],9,.9,'#0c0604');linea([[x-30*s,y+22],[x+30*s,y+30+4*s]],8,1,'#1a0f07',false);linea([[x-30*s,y+22],[x+30*s,y+30+4*s]],5,1,'#8a6a3e',false);linea([[x-24*s,y-34],[x+16*s,y-16]],7,1,'#1a0f07',false);linea([[x-24*s,y-34],[x+16*s,y-16]],4,1,'#7a5a34',false);for(const[dx,dy,a]of[[2,20,9],[12,30,7],[-10,28,8]])pieza(eli(x+dx*s,y+dy,a,a*.7,1.4),{base:'#2c1d13',tex:['grano'],vol:.7,borde:2,tinta:1.6})}
 for(const[x,y,a]of[[978,300,.5],[1012,324,-.3],[994,352,.9]]){c.save();c.translate(x,y);c.rotate(a);pieza(rec(-20,-4,40,8,1),{base:'#5a4022',tex:[['veta',1]],borde:2,tinta:1.6});c.restore()}
 // escalas de las bocas
 for(const x of[598,622])linea([[x,-10],[x,226]],5,1,'#a07a48',false);for(let y=6;y<220;y+=22)linea([[598,y],[622,y]],4,1,'#8a6438',false);
 linea([[-10,612],[60,618]],6,1,'#8a6438',false);
 // luz del día que entra por la boca de la plaza
 halo(610,0,240,'#e8a860',.5);halo(0,600,170,'#ff9a4c',.45);halo(1280,506,150,'#c96a4a',.4);
 trama({x:0,y:0,w:W,h:H},-.8,9,.3,()=>.3);acabar('mina')}
// Gancho de hierro donde cuelga una vela. Origen en el gancho.
function gancho(){pieza(rec(-13,-24,26,12,.8),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.9});linea([[0,-14],[0,-2],[9,5],[2,13],[-6,7]],5.5,1,'#1a0f07');linea([[0,-14],[0,-2],[9,5],[2,13],[-6,7]],3,1,'#c9ac6a')}
// Vela encendida en un plato. Origen en la llama.
function vela(){halo(0,0,60,'#ffc868',.7);linea([[-16,34],[-10,-22],[10,-22],[16,34]],2.2,.9,'#a08850',false);pieza(rec(-6,10,12,24,.6),{base:'#ead9b0',tex:['grano'],cil:.4,borde:2,tinta:1.8});pieza(tiembla(sm([[0,-12],[6,2],[0,10],[-6,2]],true,2),.3),{base:'#ffd062',tex:[],borde:0,tinta:1.3});pieza(eli(0,36,18,5,.4),{base:'#8b6a35',tex:[['oxido',.8]],borde:2,tinta:1.8})}
// El gran farol de la mina, que alumbraba el barrio. Origen en la base.
const faro=on=>()=>{if(on)halo(0,-92,220,'#ffcf74',.7);pieza(tiembla(sm([[-58,0],[-46,-26],[46,-26],[58,0]],true,4),1),{base:'#6b5232',tex:[['oxido',1],['mancha',.8],'grano'],vol:.6,borde:5,tinta:2.6});
 pieza(tiembla(sm([[-42,-26],[-60,-66],[-52,-128],[-28,-150],[28,-150],[52,-128],[60,-66],[42,-26]],true,5),1.2),{base:on?'#ffdc90':'#453a2a',tex:[['mancha',.4],'grano'],vol:.55,borde:6,tinta:2.8,dentro(){if(on){const g=c.createRadialGradient(0,-90,4,0,-90,60);g.addColorStop(0,'#fff9e2');g.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=g;c.fillRect(-70,-160,140,140)}}});
 for(const x of[-30,0,30])linea([[x*.8,-148],[x*1.7,-90],[x*1.1,-28]],4,1,'#6b5232');for(const y of[-120,-60])linea([[-56,y],[0,y+5],[56,y]],4,1,'#6b5232');pieza(tiembla(sm([[-44,-148],[-22,-176],[22,-176],[44,-148]],true,4),1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.7,borde:5,tinta:2.6});pieza(eli(0,-184,13,11,.6),{base:'#a5823f',tex:[['oxido',.7]],vol:.8,borde:3,tinta:2.2})};
// Nido de Pío con cachivaches robados. Origen en la base.
function nidoPio(){for(let i=0;i<26;i++){const x=rr(-44,44);linea([[x-22,-6+rr(-8,6)],[x,-2+rr(-4,8)],[x+22,-8+rr(-8,6)]],rr(1.8,3.2),1,['#8f7a52','#6b4a28','#a08850'][i%3])}for(const[x,y,col]of[[-30,-14,'#c9b26e'],[34,-12,'#a5321f'],[24,-18,'#7fb8a4']])pieza(eli(x,y,6,6,.5),{base:col,tex:[],vol:.7,borde:1,tinta:1.6})}
// Oscuridad con un hueco en medio. Origen en el centro; el hueco mide 100 de radio.
function tiniebla(){const g=c.createRadialGradient(0,0,30,0,0,320);g.addColorStop(0,'rgba(8,5,8,0)');g.addColorStop(.18,'rgba(8,5,8,0)');g.addColorStop(.42,'rgba(8,5,8,1)');g.addColorStop(1,'rgba(8,5,8,1)');c.fillStyle=g;c.fillRect(-320,-320,640,640)}
// Minero: menudo, con casco y barba de carbonilla. Origen entre los pies.
function minero(){sombra(0,1,30,6,.5);for(const x of[-9,9]){linea([[x,-20],[x,-3]],5,1,'#2b2018');pieza(eli(x+3,-3,10,5,.4),{base:'#2b1c12',tex:[],vol:.5,borde:1,tinta:1.6})}
 pieza(tiembla(sm([[-18,-66],[18,-66],[28,-36],[24,-12],[-24,-12],[-28,-36]],true,4),1),{base:'#54605e',tex:[['mancha',1],['cuero',.5],'grano'],vol:.75,trama:.5,borde:5,tinta:2.2});for(const s of[-1,1])linea([[s*12,-64],[s*9,-34]],3.4,1,'#6a4826');pieza(rec(-12,-38,24,22,.8),{base:'#6a4826',tex:['cuero'],borde:2,tinta:1.6});
 linea([[-20,-56],[-36,-36],[-26,-22]],6.5,1,'#46504e');linea([[20,-56],[36,-42],[34,-26]],6.5,1,'#46504e');pieza(eli(34,-23,6,6,.3),{base:'#d8a878',tex:[],borde:1,tinta:1.5});linea([[34,-2],[34,-66]],4,1,'#7a5a34',false);linea([[12,-60],[34,-68],[56,-58]],5.5,1,'#1a0f07');linea([[12,-60],[34,-68],[56,-58]],3,1,'#a09880');
 pieza(eli(2,-82,17,16,.7),{base:'#c99a70',tex:['grano',['mancha',.7]],vol:.5,borde:3,tinta:2});for(const x of[-4,10]){punto(x,-86,4.6,'#fff3d8');punto(x+1,-86,2)}pieza(eli(16,-80,7,6,.4),{base:'#b8704a',tex:[],vol:.5,borde:1,tinta:1.5});
 pieza(tiembla(sm([[-14,-80],[-10,-70],[4,-74],[18,-70],[14,-56],[2,-46],[-10,-54]],true,3),1),{base:'#2a221c',tex:['veta'],vol:.4,borde:2,tinta:1.9});
 pieza(tiembla(sm([[-24,-88],[-18,-106],[2,-114],[20,-106],[28,-88],[2,-94]],true,4),.8),{base:'#a5823f',tex:[['oxido',.9],'grano'],vol:.85,borde:3,tinta:2.2});halo(14,-104,22,'#ffd27a',.8);pieza(eli(14,-104,6,6,.3),{base:'#ffe7a6',tex:[],borde:1,tinta:1.7})}

/* ---------- Aljibe ---------- */
const POZOS_AGUA=[400,540,680,820];
function fondoColumnas(){c.fillStyle='#3a3a34';c.fillRect(0,0,W,H);for(let y=-6,f=0;y<620;y+=38,f++)for(let x=-40+(f%2)*42;x<1290;x+=84)pieza(rec(x,y,81,35,2),{base:['#4f4c40','#464439','#575245'][R()*3|0],tex:[['mancha',.9],['verdin',.8],['chorro',.7],'grano'],trama:.25,borde:4,bb:3,tinta:1.4});
 halo(610,130,520,'#9cc4c0',.35);
 // bóveda de cañas
 for(const[x,w,b]of[[180,64,'#5f6a58'],[1010,58,'#6a5e3c']])tubo(x,w,-10,520,{base:b,tex:[['oxido',.8],['verdin',1],['chorro',.8],'grano'],cil:1,trama:.3,m:.8,aros:[60,300]});
 cano(210,120,1290,120,30,'#6b6a48');cano(930,120,930,318,30,'#6b6a48');for(const x of[260,470,610,750,1080])pieza(rec(x-9,100,18,40,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],borde:2,tinta:1.9});pieza(rec(906,300,48,26,1.2),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:3,tinta:2.2});
 // pasarela de las llaves
 pieza(rec(420,356,380,15,1.6),{base:'#5a4a32',...MADERA,trama:.4,borde:4,tinta:2.3});for(const x of[440,780])linea([[x,126],[x,356]],3,.95,'#2a1b0e',false);for(const x of[470,610,750])cano(x,372,x,668,9,'#7d6a3a');
 // foso con sus cuatro huecos
 pieza(rec(322,540,576,200,1.6),{base:'#1a1c1a',tex:[['mancha',.6]],borde:14,tinta:3});
 for(let i=0;i<5;i++){const x=330+i*140;pieza(rec(x-9,548,18,190,1.4),{base:'#5f5c4a',tex:[['verdin',1],['oxido',.6],'grano'],cil:.6,borde:3,tinta:2.2})}
 // orillas
 for(const[x0,x1]of[[-20,332],[888,1300]]){c.save();c.beginPath();c.rect(x0,0,x1-x0,H);c.clip();suelo();c.fillStyle='rgba(40,70,66,.32)';c.fillRect(x0,470,x1-x0,260);c.restore()}rotura(332,1);rotura(888,-1);
 // escala que sube a la sala de los Entonadores
 for(const x of[1201,1261])linea([[x,-10],[x+3,250],[x-2,506]],9,1,'#1d120a');for(const x of[1201,1261])linea([[x,-10],[x+3,250],[x-2,506]],5,1,'#a07a48');for(let y=20;y<500;y+=31)pieza(rec(1192,y,78,9,1),{base:'#9a7040',...MADERA,borde:2,tinta:1.9});halo(1230,0,170,'#ffe0a0',.5);
 // hueco de la pared por el que asoma cuero
 pieza(tiembla(sm([[1000,508],[996,390],[1034,330],[1090,312],[1146,332],[1182,390],[1178,508]],true,6),2),{base:'#1a120c',tex:[],borde:0,tinta:3});
 arco(74,500);acabar('columnas');velo('#16302e',[.16,.3])}
// Costado de cuero que respira en el hueco de la pared. Origen en el centro de la base.
function costado(){pieza(tiembla(sm([[-78,0],[-88,-80],[-56,-148],[0,-168],[58,-146],[90,-78],[80,0]],true,6),1.6),{base:'#8a5236',...CUERO,vol:.9,trama:.4,borde:9,tinta:2.8});costura([[-60,-100],[-10,-120],[46,-108]],'#d8bf8a',7);for(let i=0;i<3;i++)linea([[-74+i*8,-30-i*24],[0,-40-i*26],[74-i*8,-28-i*24]],2.2,.5)}
// Agua de una columna. Origen arriba, en el centro; mide 200 de alto.
function agua(){const g=c.createLinearGradient(0,0,0,200);g.addColorStop(0,'#5f9a98');g.addColorStop(.25,'#3f7476');g.addColorStop(1,'#1c3c40');c.fillStyle=g;c.fillRect(-60,0,120,200);c.globalAlpha=.35;c.drawImage(T.chorro,0,0,500,600,-60,0,120,200);c.globalAlpha=1;for(let i=0;i<5;i++)linea([[-58,14+i*36],[-20,10+i*36],[20,17+i*36],[58,12+i*36]],1.6,.4,'#cfe6e0');linea([[-60,2],[-20,-1],[20,4],[60,1]],4,.9,'#d6ece6')}
// Tabla que flota. Origen en el centro de arriba.
function flotador(){pieza(rec(-63,0,126,22,1.6),{base:'#8a6134',...MADERA,vol:.25,trama:.3,borde:5,tinta:2.6});for(const x of[-42,42]){pieza(eli(x,28,16,11,.7),{base:'#c29a62',tex:[['mancha',1],'grano'],vol:.6,borde:3,tinta:2});remache(x,10,3)}}
// Compuerta pequeña entre dos columnas. Origen en el centro.
const paso=on=>()=>{pieza(rec(-15,-19,30,38,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.5]],vol:.4,borde:3,tinta:2.3});if(on){pieza(eli(0,0,10,13,.4),{base:'#1c3c40',tex:[],borde:0,tinta:2});linea([[-6,3],[0,-1],[6,3]],2.4,1,'#9cd0ca')}else{linea([[-9,-12],[9,12]],5,1,'#2a180c',false);linea([[9,-12],[-9,12]],5,1,'#2a180c',false)}};
// Chorro de una fuga. Origen en la boca.
function chorro(){c.save();c.filter=`blur(${1.4*S}px)`;for(const[w,col]of[[26,'rgba(150,200,196,.55)'],[14,'rgba(214,236,230,.85)']]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,90,0,250);c.stroke()}c.restore();for(let i=0;i<16;i++){const t=rr(0,6.283);pieza(eli(Math.cos(t)*rr(14,44),244+Math.sin(t)*14,rr(2,5),rr(2,5),.4),{base:'#d6ece6',tex:[],borde:0,tinta:1})}}
// Aguadora: alta, con cántaro a la cabeza y botas de goma. Origen entre los pies.
function aguadora(){sombra(0,1,30,6,.5);for(const x of[-8,9]){linea([[x,-34],[x,-8]],6,1,'#2b2018');pieza(tiembla(sm([[x-7,-24],[x+7,-24],[x+12,-2],[x-7,0]],true,3),.5),{base:'#3f5a56',tex:['mancha'],vol:.7,borde:2,tinta:1.8})}
 pieza(tiembla(sm([[-14,-104],[14,-104],[22,-66],[28,-26],[0,-20],[-26,-26],[-20,-66]],true,5),1),{base:'#4d7a78',tex:[['mancha',.8],['cuero',.4],'grano'],vol:.75,trama:.45,borde:5,tinta:2.2});linea([[-24,-40],[0,-34],[25,-40]],3,.9,'#d6ece6');linea([[-14,-96],[-34,-116],[-22,-146]],6,1,'#c99a70');linea([[14,-96],[32,-72],[26,-50]],6,1,'#c99a70');
 pieza(eli(2,-120,15,16,.7),{base:'#c99a70',tex:['grano'],vol:.5,trama:.2,borde:3,tinta:2});for(const x of[-2,9])punto(x,-123,2);linea([[1,-111],[9,-112]],1.8);pieza(tiembla(sm([[14,-122],[25,-117],[14,-114]],true,2),.3),{base:'#b8704a',tex:[],borde:1,tinta:1.5});pieza(tiembla(sm([[-15,-112],[-18,-132],[-2,-140],[16,-134],[12,-128],[-6,-126]],true,3),.7),{base:'#d6cba8',tex:['mancha'],borde:3,tinta:1.9});
 pieza(tiembla(sm([[-16,-138],[-26,-160],[-16,-180],[-9,-186],[-12,-196],[14,-196],[11,-186],[18,-180],[28,-160],[18,-138]],true,4),.9),{base:'#a8632f',tex:[['mancha',.8],['veta',.3],'grano'],vol:.85,trama:.35,borde:4,tinta:2.3});linea([[-24,-164],[0,-160],[26,-164]],2.4,.8,'#3a1c0c')}

/* ---------- Garganta ---------- */
const BALCON=(col,fila)=>[290+col*140,236+fila*140];
function fondoGarganta(){c.fillStyle='#6a3f2a';c.fillRect(0,0,W,H);
 // la cara, tan grande que no cabe
 pieza(tiembla(sm([[-60,760],[-60,-60],[1340,-60],[1340,760]],true,8),2),{base:'#8a5236',...CUERO,vol:.4,trama:.35,borde:0,tinta:0});{const g=c.createRadialGradient(640,240,60,640,340,860);g.addColorStop(0,'rgba(255,210,140,.34)');g.addColorStop(.5,'rgba(60,28,14,.1)');g.addColorStop(1,'rgba(20,8,4,.86)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 for(let i=0;i<9;i++)linea([[-20,70+i*62],[320,50+i*62+i*5],[640,44+i*62+i*7],[960,50+i*62+i*5],[1300,70+i*62]],2.6,.3);
 costura([[150,40],[220,120],[200,220]],'#d8bf8a',10);costura([[1040,34],[1120,60],[1220,40]],'#d8bf8a',10);pieza(rec(1050,90,130,84,3),{base:'#a0683f',...CUERO,vol:.3,borde:6,tinta:2.4});costura([[1058,98],[1172,98],[1172,164],[1058,164],[1058,98]],'#d8bf8a',6);
 // párpados cerrados, uno a cada lado
 // orificios de la nariz, arriba
 for(const x of[566,716]){pieza(eli(x,34,48,26,1.6),{base:'#1a0d06',tex:[],borde:0,tinta:3});linea([[x-60,2],[x,-12],[x+60,4]],4,.6)}
 // pasarela
 pieza(rec(-10,584,1300,150,2),{base:'#5e452a',...MADERA,borde:0,tinta:2.6});let y=584;for(const h of[18,30,46,60]){c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,220,150,.18)');g.addColorStop(.2,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,4,.55)');c.fillStyle=g;c.fillRect(0,y,W,h);c.restore();y+=h;linea([[0,y],[420,y+rr(-3,3)],[860,y+rr(-3,3)],[1280,y]],2.4);for(let i=0;i<5;i++){const x=rr(0,1280);linea([[x,y-h],[x+rr(-5,5),y]],1.6)}}
 for(const s of[0,1]){c.save();if(s){c.translate(1280,0);c.scale(-1,1)}c.translate(0,84);arco(74,500);c.restore()}
 acabar('garganta')}
// Párpado de la cara. Origen en el centro.
const parpadoCara=abierto=>()=>{if(abierto){pieza(eli(0,0,74,52,1.6),{base:'#f4e6bc',tex:[['mancha',.3]],vol:.4,borde:6,tinta:3.2});punto(8,6,24);punto(0,-4,7,'#fff6dc')}else pieza(tiembla(sm([[-84,0],[-60,-42],[0,-58],[60,-42],[84,0],[50,30],[0,40],[-50,30]],true,6),1.6),{base:'#96603c',...CUERO,vol:.8,trama:.35,borde:7,tinta:2.8});if(!abierto){linea([[-82,2],[-44,24],[0,32],[44,24],[82,2]],6,1,'#2a120a');for(const x of[-48,-16,16,48])linea([[x,24+(48-Math.abs(x))*.16],[x*1.14,44+(48-Math.abs(x))*.16]],3.4,1,'#2a120a')}linea([[-92,-52],[0,-84],[92,-52]],10,1,'#4a2614')};
// Boca abierta. Origen en el labio de arriba.
function fauces(){pieza(tiembla(sm([[-290,30],[-250,0],[-110,-16],[0,-20],[110,-16],[250,0],[290,30],[262,130],[150,196],[0,212],[-150,196],[-262,130]],true,8),2),{base:'#1c0a06',tex:[],borde:0,tinta:4,dentro(){halo(0,250,260,'#c9583a',.6);pieza(tiembla(sm([[-200,230],[-150,130],[0,104],[150,130],[200,230]],true,6),1.6),{base:'#b05a44',tex:['mancha','grano'],vol:.6,borde:6,tinta:2.6});linea([[0,112],[0,214]],3,.6)}});for(let i=0;i<9;i++){const x=-216+i*54,y=-4-Math.cos((i-4)/4*1.4)*10;pieza(tiembla(lin([[x-19,y],[x+19,y],[x+13,y+40-Math.abs(i-4)*3],[x-13,y+40-Math.abs(i-4)*3]]),1),{base:'#e8d8ac',tex:[['mancha',.5]],vol:.4,borde:3,tinta:2.2})}linea([[-298,28],[-250,-8],[-110,-24],[0,-28],[110,-24],[250,-8],[298,28]],9,1,'#5a2a18')}
function bocaCerrada(){linea([[-300,26],[-200,2],[-60,14],[60,6],[200,16],[300,24]],10,1,'#3a1a10');linea([[-316,10],[-300,26],[-312,44]],5,.8);linea([[316,8],[300,24],[312,42]],5,.8);for(const x of[-120,90])pieza(tiembla(lin([[x,10],[x+26,9],[x+15,36]]),.8),{base:'#e8d8ac',tex:[],borde:2,tinta:2.1})}
// Andamio con los balcones de los vecinos. Origen en la esquina de la pantalla.
function andamio(){const usados=[[1,0],[5,1],[5,2],[4,0],[3,1],[3,2],[2,1],[2,0],[4,1]];for(const x of[220,360,500,640,780,920,1060]){linea([[x,96],[x+rr(-3,3),586]],10,1,'#1d120a',false);linea([[x,96],[x,586]],6,1,'#7a5a34',false)}for(const[y,a,b]of[[236,350,930],[376,350,1070],[516,630,1070]]){pieza(rec(a,y,b-a,14,1.8),{base:'#7a5530',...MADERA,vol:.2,trama:.3,borde:4,tinta:2.4})}
 for(const[a,b]of[[[360,376],[500,516]],[[500,516],[360,586]],[[640,586],[500,516]],[[920,236],[1060,376]]])linea([a,b],4,.95,'#5a3d22',false);
 for(const[col,fila]of usados){const[x,y]=BALCON(col,fila);pieza(rec(x-54,y-3,108,17,1.4),{base:'#93683a',...MADERA,vol:.25,borde:4,tinta:2.3})}
 // pilares que no dejan ver
 for(const[col,fila]of[[5,0],[0,1]]){const[x,y]=BALCON(col,fila);pieza(rec(x-32,y-118,64,136,1.8),{base:'#6d5431',tex:[['veta',1],['mancha',.8],'grano'],cil:.9,trama:.35,borde:6,tinta:2.7});for(const v of[y-124,y+4])pieza(rec(x-42,v,84,16,1.4),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:4,tinta:2.3})}
 // escala hasta el púlpito del afinador
 for(const x of[412,448]){linea([[x,238],[x,590]],7,1,'#1d120a',false);linea([[x,238],[x,590]],4,1,'#a07a48',false)}for(let y=256;y<586;y+=26)linea([[412,y],[448,y]],5,1,'#8a6438',false)}
// Farolero: largo, con chistera y una pértiga con luz. Origen entre los pies.
function farolero(){sombra(0,1,26,5,.5);for(const x of[-6,7]){linea([[x,-44],[x,-4]],4.6,1,'#2b2018');pieza(eli(x+4,-3,9,4.6,.4),{base:'#2b1c12',tex:[],borde:1,tinta:1.6})}
 pieza(tiembla(sm([[-12,-102],[12,-102],[17,-68],[22,-32],[4,-40],[-4,-30],[-20,-36],[-15,-68]],true,4),.9),{base:'#3f4a5c',tex:[['mancha',.8],['cuero',.4],'grano'],vol:.7,trama:.5,borde:4,tinta:2.1});for(let i=0;i<3;i++)remache(2,-92+i*16,2);linea([[-12,-96],[-24,-74],[-14,-60]],5,1,'#33405a');linea([[12,-96],[28,-86],[34,-104]],5,1,'#33405a');pieza(eli(35,-107,5,5,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.5});linea([[36,-10],[36,-170]],3.4,1,'#6a4826',false);halo(36,-180,40,'#ffd27a',.8);pieza(eli(36,-180,8,9,.4),{base:'#ffe7a6',tex:[],borde:1,tinta:2});
 pieza(eli(2,-116,12,14,.6),{base:'#e2b088',tex:['grano'],vol:.45,borde:3,tinta:1.9});punto(6,-119,1.9);punto(-2,-119,1.8);pieza(tiembla(sm([[10,-118],[24,-112],[10,-110]],true,2),.3),{base:'#cf8f62',tex:[],borde:1,tinta:1.5});pieza(tiembla(sm([[-8,-108],[2,-111],[12,-107],[2,-105]],true,2),.4),{base:'#5a4a3a',tex:[],borde:0,tinta:1.4});
 pieza(rec(-12,-162,24,34,.8),{base:'#2f2a30',tex:['mancha'],cil:.4,borde:3,tinta:2});pieza(rec(-20,-131,40,7,.8),{base:'#2f2a30',tex:['mancha'],borde:2,tinta:2});linea([[-12,-138],[12,-139]],3.4,1,'#a5321f')}
// Línea de la mirada, hacia la derecha. Origen en los ojos.
function mirada(){for(let i=0;i<4;i++)trazo([[26+i*19,0],[36+i*19,0]],4.6,false);relleno(tiembla(lin([[100,-11],[118,0],[100,11]]),.4))}
// Bostezo que se contagia: tres ondas con una burbuja. Origen en el centro.
function bostecillo(){for(const r of[13,23,33]){const p=[];for(let i=0;i<=8;i++){const t=-.75+i/8*1.5;p.push([Math.cos(t)*r-14,Math.sin(t)*r])}trazo(p,3.4)}relleno(eli(-14,0,6,8,.3))}

/* ---------- Siesta ---------- */
// Mancha de color, sin contorno.
const color=(p,base)=>pieza(p,{base,tex:['mancha'],borde:0,tinta:0});
// Lechera de lata, con su tapa, su asa y una gota de leche pintada. Origen en el suelo.
function lechera(){const lata={base:'#b9bcb4',tex:[['mancha',.5],['oxido',.3],'grano'],cil:.9,trama:.3,borde:4,tinta:2.4};sombra(0,2,30,6,.5);linea([[-22,-56],[-31,-84],[0,-106],[31,-84],[22,-56]],3.6,1,'#4f4a40',false);
 pieza(tiembla(sm([[-26,0],[-27,-42],[-15,-58],[-15,-68],[15,-68],[15,-58],[27,-42],[26,0]],true,5),.8),lata);for(const y of[-8,-41])linea([[-26,y],[0,y+3],[26,y]],2.2,.7,'#6a675c');
 for(const x of[-27,27])pieza(eli(x,-50,5,7,.3),{base:'#8a7a55',tex:[['oxido',.6]],vol:.6,borde:2,tinta:1.8});
 pieza(rec(-20,-75,40,9,.6),{base:'#9da199',tex:[['oxido',.3]],vol:.6,borde:3,tinta:2.2});pieza(tiembla(sm([[-16,-75],[-10,-85],[10,-85],[16,-75]],true,4),.5),{base:'#c6c9c0',tex:[['mancha',.4]],vol:.7,borde:3,tinta:2.2});pieza(eli(0,-88,5,4,.3),{base:'#8a7a55',tex:[],vol:.6,borde:1,tinta:1.8});
 color(tiembla(sm([[0,-35],[9,-20],[0,-11],[-9,-20]],true,5),.3),'#fbf6e6');linea([[0,-36],[10,-20],[0,-10],[-10,-20],[0,-36]],1.8,.9);
 color(tiembla(sm([[8,-66],[14,-66],[13,-54],[10,-50],[8,-55]],true,4),.3),'#fbf6e6')}
// Cachorro de lobo, sentado y mirando a la izquierda: hocico largo, orejas de punta y cola espesa. Origen en el suelo.
const cachorro=abierto=>()=>{halo(0,-60,120,'#ffb347',.2);const claro='#9a8ca4',pelaje='#40354b',oscuro='#2f2638',cara='#4f4260';
 pelo([[40,-16],[66,-24],[82,-50],[88,-84],[102,-70],[104,-38],[86,-10],[58,-1]],oscuro,18,7,-1.2);pelo([[84,-66],[88,-86],[101,-72],[97,-54]],claro,5,6,-1.2);
 pelo([[-34,0],[-40,-40],[-28,-78],[12,-82],[46,-56],[62,-24],[56,0]],pelaje,30,5,-1.3);
 pelo([[14,-1],[12,-32],[36,-44],[58,-24],[56,0]],cara,9,4,-1.3);
 pelo([[-44,-28],[-46,-58],[-28,-74],[-10,-54],[-18,-20]],claro,10,6,-1.4);
 for(const x of[-32,-10])pelo([[x-8,-34],[x+8,-34],[x+7,-8],[x+9,0],[x-12,0],[x-8,-9]],pelaje,5,3,-1.3);for(const x of[-38,-16])for(const d of[0,5])linea([[x+d,-5],[x+d-1,-1]],1.6,.8);
 pelo([[-34,-108],[-36,-146],[-12,-118]],oscuro,6,4,-1.3);pelo([[8,-114],[28,-150],[40,-104]],oscuro,8,4,-1.3);color(tiembla(sm([[17,-114],[27,-138],[33,-108]],true,3),.4),'#7a5a66');
 pelo([[-40,-98],[-30,-114],[2,-122],[34,-110],[46,-88],[58,-66],[36,-62],[30,-50],[6,-52],[-16,-50],[-40,-58]],cara,30,7,-1.3);
 pelo([[-44,-92],[-64,-84],[-86,-78],[-86,-68],[-70,-60],[-40,-56],[-18,-62],[-22,-82]],claro,8,3,-1.3,.4);linea([[-44,-94],[-62,-86],[-80,-80]],3,.7,'#2a2033');
 pieza(eli(-85,-77,7.5,6,.4),{base:'#140c12',tex:[],vol:.6,borde:0,tinta:1.6});linea([[-82,-68],[-66,-64],[-46,-66],[-36,-72]],2.6);
 for(const[x,y,r]of[[-46,-96,.72],[-14,-92,1]]){if(abierto){pieza(eli(x,y,11*r,12.5*r,.4),{base:'#f0b244',tex:['mancha'],vol:.5,borde:2,tinta:2.2});punto(x-2,y+1,5.4*r);punto(x-4,y-4,2.1*r,'#fff6dc')}else linea([[x-11*r,y],[x,y+6],[x+11*r,y]],3.4,1,'#120a14')}
 for(const[x,y]of[[-44,-110],[-10,-109]])color(eli(x,y,5,3,.3),claro)};
// La cabeza del Lobo, grande como una casa, asomando desde lo oscuro. cerrados: los ojos. Origen entre los ojos.
function cabezaLobo(){const pel='#2f2638',os='#211a29';for(const s of[-1,1]){pelo([[s*120,-60],[s*196,-214],[s*236,-20]],os,26,26,s*-1.2);color(tiembla(sm([[s*152,-64],[s*192,-172],[s*210,-40]],true,5),1),'#3d2a38')}
 pelo([[-262,60],[-284,10],[-232,-44],[-150,-84],[0,-104],[150,-84],[232,-44],[284,10],[262,60],[150,96],[0,110],[-150,96]],pel,210,30,-1.2);
 pelo([[-58,-36],[0,-64],[58,-36],[76,60],[60,112],[-60,112],[-76,60]],'#4a3e58',60,16,-1.2);pieza(eli(0,92,36,22,.8),{base:'#140c12',tex:[],vol:.6,borde:0,tinta:2.4});
 for(const s of[-1,1]){color(tiembla(sm([[s*84,-46],[s*128,-60],[s*164,-40],[s*128,-34]],true,5),1),'#6a5c78');linea([[s*72,8],[s*104,26],[s*142,28],[s*180,2]],9,1,'#0c080e');linea([[s*78,20],[s*110,36],[s*146,36]],3,.6,'#e8a83c');linea([[s*66,-22],[s*112,-14],[s*170,-32]],6,.9,'#15101a')}}
// Cuenco. Origen en el suelo.
const cuenco=lleno=>()=>{sombra(0,2,40,6,.5);pieza(tiembla(sm([[-38,-22],[-26,0],[26,0],[38,-22]],false,5).concat([[38,-22]]),.8),{base:'#8b6a35',tex:[['mancha',.8],'grano'],vol:.7,trama:.4,borde:4,tinta:2.4});pieza(eli(0,-22,38,8,.6),{base:lleno?'#f4ecd8':'#4a3622',tex:[],borde:2,tinta:2.2})};
