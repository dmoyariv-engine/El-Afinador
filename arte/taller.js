// Pantalla 2: el taller de Carcoma. El centro queda despejado, porque ahí también se combate.
function fondoTaller(){c.fillStyle='#6f5733';c.fillRect(0,0,W,H);
 for(let x=-10;x<1290;){const w=rr(58,86);pieza(rec(x,-20,w,510,1.4),{base:['#7c6239','#735a34','#84693e'][R()*3|0],tex:[['veta',.8],['mancha',.7],['chorro',.35],'grano'],trama:.16,borde:3,bb:3,tinta:1.4});if(R()<.7)remache(x+w/2,rr(60,440),2.2);x+=w}
 halo(640,180,560,'#ffe0a0',.5);
 // vigas
 for(const[x,y,w,h]of[[-10,-6,1300,24],[-10,352,1300,14]])pieza(rec(x,y,w,h,1.6),{base:'#4f3720',tex:[['vetaH',1],'grano'],trama:.4,borde:4,tinta:2});
 zocalo(0,1280,364,478,'#3a6658',50);
 mural();
 suelo();
 // puerta de la llegada, a la izquierda
 arco(74,500);
 // cajonera: los cajones son piezas aparte
 pieza(rec(222,300,176,206,1.6),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:6,tinta:2.6});pieza(rec(212,288,196,18,1.4),{base:'#7a5530',tex:[['vetaH',1],'grano'],borde:4,tinta:2.3});
 for(let i=0;i<3;i++)pieza(rec(238,318+i*60,144,50,.8),{base:'#160d06',tex:[],borde:0,tinta:2});
 pieza(rec(244,262,16,26,.8),{base:'#8b6a35',tex:[['oxido',1]],cil:.8,borde:2,tinta:1.7});linea([[252,262],[248,240],[258,226]],2);
 pieza(tiembla(sm([[318,287],[322,262],[348,256],[372,268],[376,287]],true,3),.8),{base:'#7f8c5e',tex:[['oxido',1],['verdin',.8]],vol:.7,borde:3,tinta:2});
 // herramientas colgadas
 linea([[196,150],[430,146]],3);for(const[x,l]of[[226,52],[262,72],[300,46],[340,64],[384,56]]){linea([[x,149],[x+rr(-2,2),149+l]],4.5,1,'#6b4a28');pieza(rec(x-11,149+l,22,rr(12,22),1),{base:'#75684a',tex:[['oxido',1],['verdin',.6]],vol:.5,borde:2,tinta:1.7})}
 // fragua con chimenea
 tubo(1010,58,-10,330,{base:'#6b5a3a',tex:[['oxido',1],['verdin',.7],['chorro',.8],'grano'],cil:.9,trama:.35,aros:[60,210],t:2});
 pieza(tiembla(sm([[938,506],[934,372],[962,326],[1010,310],[1058,326],[1086,372],[1082,506]],true,5),1.4),{base:'#5a4a36',tex:[['mancha',1],['oxido',.8],'grano'],vol:.6,trama:.5,borde:7,tinta:2.7});
 for(let y=348;y<500;y+=27)linea([[942,y+rr(-3,3)],[1010,y+rr(-3,3)],[1078,y+rr(-3,3)]],1.3,.55);
 pieza(tiembla(sm([[972,486],[972,424],[1010,394],[1048,424],[1048,486]],true,4),1),{base:'#120a05',tex:[],borde:0,tinta:2.6});for(let i=0;i<9;i++)pieza(eli(982+i*7,rr(476,484),7,6,.8),{base:'#33241a',tex:['grano'],vol:.6,borde:1,tinta:1.3});
 arco(1196,500);
 // jirón de tela roja en el dintel de la salida
 pieza(tiembla(sm([[1152,264],[1180,268],[1186,300],[1176,336],[1168,308],[1158,326],[1150,292]],true,3),.9),{base:'#a5321f',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.7});
 acabar('taller')}
function arco(x,y){pieza(tiembla(sm([[x-74,y],[x-76,y-150],[x-50,y-220],[x,y-244],[x+50,y-220],[x+76,y-150],[x+74,y]],true,5),1.4),{base:'#5b4326',tex:[['veta',1],['mancha',.8],'grano'],vol:.4,trama:.5,borde:6,tinta:2.6});
 pieza(tiembla(sm([[x-52,y-2],[x-54,y-144],[x-34,y-194],[x,y-210],[x+34,y-194],[x+54,y-144],[x+52,y-2]],true,5),1),{base:'#150c06',tex:[],borde:0,tinta:2.4,dentro(){halo(x,y-60,120,'#ffb347',.34)}})}
// Pintado en la pared: el barrio cuando el órgano sonaba, con todos bailando.
function mural(){const x0=470,y0=112,w=440,h=222;c.save();pieza(tiembla(sm([[x0,y0+14],[x0+120,y0],[x0+w-90,y0+6],[x0+w,y0+20],[x0+w-6,y0+h-16],[x0+w-130,y0+h],[x0+90,y0+h-6],[x0+6,y0+h-20]],true,5),3),{base:'#cdb27a',tex:[['mancha',1],['chorro',.6],'grano'],trama:.12,borde:9,tinta:1.6});c.globalAlpha=.86;
 for(let i=0;i<9;i++){const a=Math.abs(i-4);tubo(x0+92+i*32,24,y0+30+a*13,y0+150,{base:['#a4763a','#8f8a58','#b0572f'][i%3],tex:['mancha','grano'],cil:.5,trama:.2,m:.5,boca:y0+122,t:1.4})}
 for(let i=0;i<5;i++){const x=x0+70+i*76,y=y0+44-Math.abs(i-2)*3;linea([[x,y],[x+7,y-3],[x+8,y-22],[x+18,y-17]],2.2,.85,'#7a2f1c');pieza(eli(x+2,y,6,4.5,.4,-.3),{base:'#7a2f1c',tex:[],borde:0,tinta:1})}
 for(let i=0;i<8;i++){const x=x0+44+i*50,y=y0+194,s=i%2?1:-1,col=['#8c3d22','#4d6a62','#7a6a2c','#6a4c5c'][i%4];linea([[x-3,y-16],[x-8*s,y+2]],2.4);linea([[x+3,y-16],[x+11*s,y-6]],2.4);linea([[x-6,y-30],[x-17,y-42*(s>0?1:.7)]],2.4);linea([[x+6,y-30],[x+17,y-42*(s>0?.7:1)]],2.4);
  pieza(tiembla(sm([[x-6,y-36],[x+6,y-36],[x+10,y-14],[x-10,y-14]],true,3),.6),{base:col,tex:['grano'],borde:2,tinta:1.5});pieza(eli(x+s*2,y-43,7,7,.4),{base:'#d8a878',tex:[],borde:1,tinta:1.5})}
 c.restore()}
// Cajón de frente. Origen en su centro.
function cajon(){pieza(rec(-71,-24,142,48,1),{base:'#84602f',tex:[['vetaH',1],['mancha',.7],'grano'],vol:.4,trama:.35,borde:4,tinta:2.2});pieza(eli(0,2,10,9,.5),{base:'#b08a48',tex:[['oxido',.7]],vol:.8,borde:2,tinta:1.8});for(const x of[-60,60])remache(x,-14,2.2)}
function diapason(){c.lineCap='round';for(const[w,col]of[[10,'#1a0f07'],[5.5,'#c9b26e']]){linea([[0,0],[0,-26]],w,1,col);linea([[-11,-64],[-11,-38],[0,-26],[11,-38],[11,-64]],w,1,col)}pieza(eli(0,0,5,5,.3),{base:'#c9b26e',tex:[],vol:.6,borde:1,tinta:1.8})}
// Llamas. Origen en la base.
function fuego(){c.filter=`blur(${1.2*S}px)`;for(const[k,col]of[[1,'#e0641c'],[.7,'#ffb23c'],[.4,'#fff0b0']]){c.fillStyle=col;c.fill(P(tiembla(sm([[-34*k,0],[-30*k,-24*k],[-18*k,-36*k],[-14*k,-60*k],[0,-42*k],[8*k,-72*k],[18*k,-40*k],[30*k,-34*k],[34*k,0]],true,3),1)))}c.filter='none'}
// Viñetas de la decisión: qué pasa con Carcoma. Origen en el centro.
function carcomaEntera(){c.save();for(const x of[-74,-28,34,80]){c.save();c.translate(x,0);pata();c.restore()}for(const[x,y,g,w,h,b]of[[34,-200,0,24,88,'#7f6a3c'],[68,-188,.12,32,98,'#a07a38'],[98,-164,.26,26,74,'#8f7236']]){c.save();c.translate(x,y);c.rotate(g);tuboLomo(w,h,b);c.restore()}CUERPOS.afinada();c.translate(-30,-132);c.save();c.translate(0,-62);antenas();c.restore();c.save();mascara();c.restore();for(const[x,y,r]of[[-29,-10,20],[27,-14,26]]){c.save();c.translate(x,y);ojo(r);parpado(r);c.restore()}c.translate(-2,43);BOCAS.sonrisa();c.restore()}
function marco(dibujo){const p=tiembla(lin([[-176,-128],[172,-134],[178,126],[-172,132]]),2);sombra(4,10,170,124,.7);pieza(tiembla(lin([[-190,-142],[186,-148],[192,140],[-186,146]]),2),{base:'#6a4826',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:6,tinta:2.8});
 c.save();c.clip(P(p));c.fillStyle='#a98f5a';c.fillRect(-200,-150,400,300);dibujo();const g=c.createRadialGradient(0,0,90,0,0,250);g.addColorStop(0,'rgba(20,10,4,0)');g.addColorStop(1,'rgba(14,7,2,.75)');c.fillStyle=g;c.fillRect(-200,-150,400,300);c.restore();tinta(p,2.6)}
const sueloVineta=()=>pieza(rec(-200,86,400,70,1.5),{base:'#5e452a',tex:[['vetaH',1],['mancha',.8],'grano'],trama:.3,borde:4,tinta:2});
const vinetaQueda=()=>marco(()=>{for(const[x,w,y]of[[-150,54,-150],[-88,40,-110],[-30,48,-150],[30,40,-120],[150,70,-150]])tubo(x,w,y,92,{base:'#84693e',tex:[['veta',.8],['mancha',.7],'grano'],cil:.8,trama:.25,m:.7});for(const[x,y]of[[-160,-60],[-98,-30],[-40,-80],[22,-50],[-154,10]])ventana(x,y,17,27);
 for(const x of[-120,-10]){linea([[x,-150],[x,-104]],1.8);halo(x,-94,70,'#ffcf70',.8);pieza(eli(x,-94,9,10,.5),{base:'#ffe7a8',tex:[],borde:1,tinta:1.7})}
 sueloVineta();pieza(tiembla(sm([[88,104],[86,20],[108,-12],[136,-20],[180,-10],[190,104]],true,4),1),{base:'#5a4a36',tex:[['mancha',1],['oxido',.8],'grano'],vol:.5,trama:.4,borde:5,tinta:2.3});pieza(tiembla(sm([[104,92],[104,48],[134,26],[164,48],[164,92]],true,4),.8),{base:'#120a05',tex:[],borde:0,tinta:2});c.save();c.translate(134,92);c.scale(.8,.8);fuego();c.restore();halo(134,70,110,'#ff9a3c',.7);
 c.save();c.translate(-34,106);c.scale(-.62,.62);carcomaEntera();c.restore();for(let i=0;i<3;i++)linea([[52,18+i*14],[70+i*3,20+i*14],[92,24+i*12]],2.4,.9,'#f3e2b8')});
const vinetaAcompana=()=>marco(()=>{const g=c.createLinearGradient(0,-140,0,90);g.addColorStop(0,'#8c7446');g.addColorStop(1,'#e2c582');c.fillStyle=g;c.fillRect(-200,-150,400,240);for(let i=0;i<6;i++)tubo(-170+i*70,rr(26,40),rr(-150,-40),92,{base:'#a8925c',tex:[['mancha',.5]],cil:.5,trama:.1,m:.5,t:1});halo(130,-10,170,'#fff0c0',.7);sueloVineta();
 c.save();c.translate(-62,108);c.scale(-.6,.6);carcomaEntera();c.restore();
 c.save();c.translate(98,112);c.scale(1.05,1.05);sombra(0,2,30,5,.5);for(const x of[-6,10]){c.save();c.translate(x,-26);c.rotate(x<0?.45:-.4);pierna();c.restore()}c.save();cuerpoAfinador();c.restore();c.save();c.translate(-10,-74);bufanda();c.restore();c.translate(0,-85);cabezaAfinador();c.restore();
 for(const[x,y]of[[8,-74],[46,-98],[128,-84]]){linea([[x,y],[x+7,y-3],[x+8,y-26],[x+19,y-20]],2.8,1,'#3a1c0c');pieza(eli(x+1,y,7,5.4,.4,-.3),{base:'#3a1c0c',tex:[],borde:0,tinta:1.2})}});
// Viñeta de pensamiento. Origen en la punta, junto a la cabeza del afinador.
function pensamiento(){const f={base:'#ecd9a6',tex:[['mancha',.4],'grano'],vol:.25,trama:.12,borde:5,tinta:2.4};pieza(eli(4,-8,6,5,.4),f);pieza(eli(16,-26,10,8,.6),f);const p=[];for(let i=0;i<13;i++){const t=i/13*6.283,k=i%2?1.05:.95;p.push([30+Math.cos(t)*142*k,-104+Math.sin(t)*66*k])}pieza(tiembla(sm(p,true,4),1.4),f)}
function salida(){trazo([[-34,0],[14,0]],9,false);relleno(tiembla(lin([[8,-26],[44,0],[8,26]]),.8))}

// Rayas de altura en la pared, con una casi borrada por año. Origen a ras de suelo.
function marcas(){linea([[-22,0],[-22,-150]],2.6,.8,'#e8d6a8');for(let i=0;i<6;i++){const y=-46-i*18;linea([[-26,y],[4+i%2*4,y+rr(-2,2)]],3,.95,'#f0e0b4');linea([[12,y-5],[13,y+5]],2,.7,'#f0e0b4')}pieza(eli(26,-138,6,6,.5),{base:'#a5321f',tex:[],borde:1,tinta:1.4})}
// Tela roja clavada sobre medio mural. Origen en el centro del borde de arriba.
function muralTela(){pieza(tiembla(sm([[-150,-4],[-50,-10],[60,-6],[152,-10],[158,70],[140,112],[112,88],[74,120],[30,92],[-20,118],[-66,90],[-110,114],[-152,84]],true,5),1.8),{base:'#a5321f',tex:[['mancha',.9],['cuero',.4],'grano'],vol:.6,trama:.5,sep:5,borde:7,tinta:2.6});for(const x of[-110,-50,14,70,124])linea([[x,0],[x+9,50],[x-3,96]],2.2,.65);for(const x of[-140,0,142])remache(x,-1,4)}
