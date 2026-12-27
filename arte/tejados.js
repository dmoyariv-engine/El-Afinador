// Tejados: 2280 de ancho, de noche. El cielo es la ciudad, que va aparte y se mueve más despacio.
const ANCHO_TEJADOS=2280;
const tejas=(x,y,w,h,b='#6a3a28')=>pieza(tiembla(lin([[x-w/2,y],[x-w*.32,y-h],[x+w*.32,y-h-4],[x+w/2,y]]),2),{base:b,tex:[['mancha',.9],['chorro',.5],'grano'],trama:.35,borde:7,tinta:2.5,dentro(){for(let j=0;j<h/20;j++){const p=[];for(let i=0;i<=w/22;i++)p.push([x-w/2+i*22,y-j*20-(i%2)*7]);linea(p,1.7,.7)}}});
function fondoTejados(){
 // casas de detrás
 for(const[x,w,y,h,b]of[[150,300,480,190,'#5f3626'],[640,340,480,150,'#6d4029'],[1120,250,480,210,'#5a3426'],[1760,330,480,170,'#643a2a']]){pieza(rec(x-w*.38,y-60,w*.76,60,1.6),{base:'#5b4227',tex:[['veta',1],['mancha',.8],'grano'],trama:.35,borde:6,tinta:2.2});tejas(x,y-46,w,h,b)}
 for(const[x,y]of[[96,392],[186,396],[604,418],[1124,384],[1716,404],[1800,402]])ventana(x,y-12,26,38,false);
 // remiendos de otros tejados: cada tormenta se llevó algo y cada vecino puso lo que tenía
 for(const[x,y,w,h,col]of[[92,380,66,44,'#3f6a6a'],[196,330,48,36,'#a5702c'],[552,386,76,40,'#7a4a6a'],[716,350,54,40,'#3f6a6a'],[1068,372,52,40,'#a5702c'],[1184,330,58,44,'#7a4a6a'],[1660,384,70,42,'#a5702c'],[1868,398,60,36,'#3f6a6a'],[1742,304,48,34,'#7a4a6a'],[1372,34,60,36,'#3f6a6a'],[1466,84,52,34,'#a5702c']]){pieza(tiembla(lin([[x-w/2,y+h/2],[x-w/2+5,y-h/2],[x+w/2-3,y-h/2-3],[x+w/2,y+h/2+2]]),1.4),{base:col,tex:[['mancha',.8],['chorro',.4],'grano'],trama:.3,vol:.3,borde:4,tinta:2,dentro(){for(let j=1;j<h/15;j++)linea([[x-w/2,y+h/2-j*15],[x,y+h/2-j*15-3],[x+w/2,y+h/2-j*15]],1.6,.7)}});for(const s of[-1,1])remache(x+s*(w/2-7),y-h/2+6,2)}
 // chimenea ancha: aquí se pinta el segundo signo
 pieza(rec(1086,150,92,170,1.8),{base:'#6b4a38',tex:[['mancha',1],['chorro',.6],'grano'],trama:.4,borde:6,tinta:2.5});for(let i=0;i<6;i++)linea([[1087,176+i*26],[1177,178+i*26]],1.5,.6);pieza(rec(1076,138,112,18,1.4),{base:'#7a5a40',tex:[['mancha',.8]],borde:4,tinta:2.2});
 // la torre de la cámara del registro
 pieza(tiembla(lin([[1306,500],[1318,120],[1522,120],[1534,500]]),2),{base:'#54402a',tex:[['veta',1],['mancha',.9],['chorro',.8],'grano'],vol:.35,trama:.4,borde:9,tinta:3});for(let i=1;i<6;i++)linea([[1312+i*37,128],[1310+i*38,480]],1.6,.6);
 for(const y of[132,300,430])pieza(rec(1304-(y>200?6:0),y,232+(y>200?12:0),15,1.6),{base:'#8b6a35',tex:[['oxido',1]],vol:.3,borde:4,tinta:2.1});
 for(const[x,y,w]of[[1340,330,60],[1440,360,70],[1360,404,80],[1450,452,64]])pieza(rec(x,y,w,17,1.4),{base:['#7a5a3a','#5f6a5a','#7a4a4a','#6a5a6a'][(x/10|0)%4],tex:[['vetaH',1],['mancha',.6]],borde:3,tinta:1.9});tejas(1420,122,300,118,'#4d2c22');linea([[1420,2],[1420,-20]],5);
 for(const x of[1372,1468])pieza(eli(x,212,43,43,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.8],'grano'],vol:.7,borde:5,tinta:2.6});for(const x of[1372,1468])pieza(eli(x,212,33,33,.7),{base:'#0f0906',tex:[],borde:0,tinta:2.2});
 pieza(tiembla(lin([[1406,250],[1434,250],[1420,286]]),1),{base:'#8a5a2c',tex:[['veta',1]],vol:.4,borde:3,tinta:2.2});
 // pasarela sobre los tejados, cortada al final
 c.save();c.beginPath();c.rect(0,0,2010,H);c.clip();sueloAncho(0,2010);c.restore();rotura(2010,1);
 // antepecho, para no caerse
 for(let x=30;x<1980;x+=94)if(x<760||x>1010)linea([[x,480],[x+rr(-3,3),440]],3.4,.9,'#2a1b0e');linea([[20,442],[400,438],[752,441]],3.4,.95,'#2a1b0e');linea([[1014,441],[1500,437],[1976,442]],3.4,.95,'#2a1b0e');
 // el desván, al otro lado del vacío
 pieza(tiembla(lin([[2150,720],[2154,300],[2300,170],[2300,720]]),2),{base:'#5f4a2c',tex:[['vetaH',1],['mancha',.8],'grano'],trama:.35,borde:8,tinta:2.8});linea([[2132,322],[2300,158]],16,1,'#3a2414',false);pieza(eli(2222,432,50,58,1),{base:'#6a4826',tex:[['veta',1]],borde:5,tinta:2.4});pieza(eli(2222,434,38,46,.7),{base:'#120a05',tex:[],borde:0,tinta:2,dentro(){halo(2222,460,60,'#ffb347',.6)}});pieza(rec(2140,494,150,16,1.4),{base:'#7a5530',tex:[['vetaH',1]],borde:4,tinta:2.3});
 // boca de la escala por la que se sube
 pieza(tiembla(lin([[60,520],[190,520],[206,556],[44,556]]),1.4),{base:'#3f2b17',tex:[['vetaH',1]],borde:4,tinta:2.4});pieza(tiembla(lin([[74,526],[176,526],[188,550],[62,550]]),1),{base:'#0f0804',tex:[],borde:0,tinta:2});for(const x of[104,146])linea([[x,470],[x+1,548]],5.5,1,'#6b4a28',false);for(const y of[486,506,528])linea([[104,y],[147,y]],4.4,1,'#7a5530',false);
 c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,14,34,.2)';c.fillRect(0,0,ANCHO_TEJADOS,H);c.restore();acabar('tejados',()=>penumbraAncha(ANCHO_TEJADOS))}
// Las dos ventanas redondas de la torre, encendidas. Origen entre las dos.
function torreOjos(){for(const s of[-1,1]){halo(s*48,0,92,'#ffc45a',.6);pieza(eli(s*48,0,33,33,.6),{base:'#ffd56e',tex:[['mancha',.35]],vol:.35,borde:3,tinta:2.4});for(let i=0;i<8;i++){const t=i/8*6.283;linea([[s*48+Math.cos(t)*18,Math.sin(t)*18],[s*48+Math.cos(t)*31,Math.sin(t)*31]],1.5,.45)}punto(s*48,0,13,'#2a1608')}}
// Chimenea de lata: suena si se la golpea. Origen en la base.
function lata(){pieza(rec(-27,-150,54,152,1.4),{base:'#7f7a68',tex:[['oxido',1],['verdin',.5],['mancha',.6],'grano'],cil:.95,trama:.3,borde:5,tinta:2.5});for(const y of[-140,-76,-16])pieza(rec(-31,y,62,11,1),{base:'#8f8a74',tex:[['oxido',.9]],cil:.9,borde:2,tinta:1.9});for(const s of[-1,1])linea([[s*20,-150],[s*22,-170]],3);pieza(tiembla(lin([[-44,-168],[0,-194],[44,-168]]),1),{base:'#8f8a74',tex:[['oxido',1],'grano'],vol:.5,borde:4,tinta:2.4})}
// Chimenea larguísima, que al caer hace de puente. Origen en su esquina derecha de abajo.
function chimenea(){pieza(rec(-46,-262,48,264,1.6),{base:'#6d5431',tex:[['veta',1],['oxido',.6],['mancha',.8],'grano'],cil:.9,trama:.35,borde:6,tinta:2.6});for(const y of[-254,-180,-96,-14])pieza(rec(-51,y,58,13,1.2),{base:'#8b6a35',tex:[['oxido',1]],cil:.8,borde:3,tinta:2})}
// Zancuda dormida: parece un campanario con cuatro cables que bajan a la calle. Origen en el alero.
function veleta(){for(const[x,k]of[[-120,-34],[-44,-12],[44,12],[120,34]]){linea([[k,-60],[x*.8,-30],[x,60]],11,1,'#1a0f07');linea([[k,-60],[x*.8,-30],[x,60]],6.6,1,'#6f5a38')}
 c.save();c.translate(0,-46);c.scale(1.42,1.42);ZC.afinada();c.restore();
 c.save();c.translate(0,34);
 linea([[0,-292],[0,-338]],5,1,'#2a1b0e');linea([[-34,-322],[34,-322]],4,1,'#2a1b0e');relleno(tiembla(lin([[34,-331],[52,-322],[34,-313]]),.6));
 pieza(tiembla(sm([[-26,-292],[-20,-306],[22,-306],[28,-292]],true,3),1.4),{base:'#8a6a3a',tex:[['veta',1]],borde:3,tinta:2});for(let i=0;i<9;i++)linea([[-24+i*6,-292],[-28+i*7,-306]],1.6,.8);c.restore();
 c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,14,34,.34)';c.fillRect(-400,-400,800,600);c.restore()}
// Raya de tiza: dice qué lugar ocupa cada signo. Origen en el centro.
function palote(){tinta([[0,-15],[1,0],[-1,15]],6,false,.95,'#f0e4c0',2)}
