// Planos de las cinemáticas y del menú.
/* La nave en ruinas, con el órgano entero visto de fuera. En un tubo, a (640, 338), hay luz. */
function fondoNave(){c.fillStyle='#1d1610';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(640,120,20,640,320,820);g.addColorStop(0,'#8d8058');g.addColorStop(.35,'#4f452f');g.addColorStop(.75,'#231b13');g.addColorStop(1,'#0c0806');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.6;c.drawImage(T.mancha,0,0);c.globalAlpha=1}
 // bóveda y pilares
 const nervio=(pts,w)=>{const q=sm(pts,false,14),a=[],b=[];q.forEach(([x,y],i)=>{const[u,v]=q[Math.min(i+1,q.length-1)],[m,n]=q[Math.max(i-1,0)],l=Math.hypot(u-m,v-n)||1,k=w/2;a.push([x-(v-n)/l*k,y+(u-m)/l*k]);b.unshift([x+(v-n)/l*k,y-(u-m)/l*k])});pieza(tiembla([...a,...b],1),{base:'#3d3224',tex:[['mancha',1],['chorro',.7],'grano'],cil:.7,trama:.4,borde:6,tinta:2.4})};
 for(const s of[-1,1])for(const[d,w]of[[330,20],[470,32],[622,48]]){const x=640+s*d;nervio([[x,640],[x,250],[x-s*70,90],[x-s*250,-40]],w);pieza(rec(x-w*.8,592,w*1.6,22,1.4),{base:'#4a3d2c',tex:['mancha','grano'],vol:.4,borde:4,tinta:2.2})}
 // vidriera rota, detrás
 for(const x of[430,850]){const p=tiembla(sm([[x-34,330],[x-34,150],[x,96],[x+34,150],[x+34,330]],true,4),1);c.fillStyle='#a8a07a';c.fill(P(p));halo(x,210,150,'#d8d0a0',.4);tinta(p,3);for(const y of[160,210,262])linea([[x-34,y],[x+34,y+rr(-4,4)]],2);linea([[x,100],[x,328]],2);pieza(tiembla(lin([[x-6,200],[x+20,170],[x+30,226],[x+8,250]]),1),{base:'#1a130c',tex:[],borde:0,tinta:1.6})}
 // rayos
 c.save();c.globalCompositeOperation='screen';c.filter=`blur(${14*S}px)`;for(const[a,b,d,e]of[[404,456,300,440],[824,876,840,1000],[600,680,560,760]]){c.fillStyle='rgba(216,204,150,.13)';c.beginPath();c.moveTo(a,60);c.lineTo(b,60);c.lineTo(e,700);c.lineTo(d,700);c.fill()}c.restore();
 // suelo, bancos caídos
 pieza(rec(-10,604,1300,130,2),{base:'#3a2f22',tex:[['mancha',1],['chorro',.5],'grano'],trama:.4,borde:0,tinta:2.4});for(let i=0;i<9;i++)linea([[640+(i-4)*90,604],[640+(i-4)*260,722]],1.6,.5);
 // caja del órgano
 pieza(rec(392,356,496,256,2),{base:'#4a2f1b',tex:[['veta',1],['mancha',.8],'grano'],vol:.35,trama:.4,borde:9,tinta:3});for(const x of[420,520,640,760,860])pieza(rec(x-34,470,68,120,1.4),{base:'#3a2414',tex:[['veta',1]],borde:6,tinta:2.2});
 pieza(rec(376,342,528,24,1.8),{base:'#6a4826',tex:[['vetaH',1],['mancha',.7]],vol:.3,borde:5,tinta:2.6});
 const torres=[[452,5,150,26],[640,7,214,30],[828,5,150,26]];for(const[x,n,h,w]of torres){for(let i=0;i<n;i++){const k=i-(n-1)/2,q=h-Math.abs(k)*22;tubo(x+k*w,w-3,348-q,348,{base:'#8a8362',tex:[['verdin',.7],['oxido',.6],['mancha',.6],'grano'],cil:1,trama:.25,m:.45,t:1.6,boca:336})}for(const l of[-1,1]){const px=x+l*(n*w/2+5);pieza(rec(px-5,350-h+26,10,h-26,1),{base:'#5b3a22',tex:[['veta',1]],cil:.6,borde:3,tinta:2});pieza(eli(px,350-h+20,9,10,.6),{base:'#8b6a35',tex:[['oxido',.8]],vol:.7,borde:2,tinta:1.9})}}
 for(const s of[-1,1])for(let i=0;i<4;i++)tubo(640+s*(114+i*13),11,232+i*9,348,{base:'#7c7558',tex:[['verdin',.7],'grano'],cil:1,trama:.2,m:.3,t:1.2});
 // consola y taburete
 pieza(rec(588,540,104,70,1.4),{base:'#5a3d22',tex:[['vetaH',1]],vol:.3,borde:4,tinta:2.3});for(let k=0;k<2;k++)pieza(rec(598,552+k*12,84,8,.6),{base:'#cfc096',tex:[['mancha',.5]],borde:1,tinta:1.3});
 // hiedra, cuerdas y escombros
 for(const[x,y,l]of[[392,350,90],[884,352,130],[560,150,60],[706,140,80]])for(let i=0;i<5;i++)linea([[x+i*5,y],[x+rr(-12,20),y+l*.5],[x+rr(-16,22),y+l*rr(.7,1.1)]],1.8,.85,'#4d5a34');
 for(let i=0;i<24;i++)pieza(eli(rr(60,1220),rr(626,712),rr(7,26),rr(5,14),2),{base:'#4a3d2c',tex:['mancha','grano'],vol:.7,borde:2,tinta:1.7});
 for(const[x,y,r]of[[190,650,-.12],[1040,664,.2]]){c.save();c.translate(x,y);c.rotate(r);pieza(rec(-90,-46,180,14,1.6),{base:'#4f3720',tex:[['vetaH',1]],borde:4,tinta:2.3});pieza(rec(-90,-12,180,16,1.6),{base:'#5a4026',tex:[['vetaH',1]],borde:4,tinta:2.3});for(const d of[-80,70])linea([[d,-46],[d,30]],8,1,'#2f1f11');c.restore()}
 // la ventanita
 c.fillStyle='#ffd27a';c.fillRect(637,333,6,9);halo(640,338,40,'#ffc45a',.9);penumbra()}

/* La ciudad entera. Las casas son datos, para que las luces caigan siempre en sus ventanas. */
const CIUDAD=[
 {b:'a',x:150,y:560,w:120,h:150},{b:'a',x:270,y:470,w:96,h:120},{b:'a',x:118,y:350,w:88,h:120},{b:'a',x:356,y:610,w:110,h:120},{b:'a',x:330,y:330,w:84,h:104},{b:'a',x:226,y:220,w:76,h:92},
 {b:'b',x:560,y:640,w:120,h:130},{b:'b',x:700,y:560,w:104,h:120},{b:'b',x:520,y:440,w:88,h:110},{b:'b',x:820,y:660,w:116,h:130},{b:'b',x:760,y:380,w:84,h:104},{b:'b',x:620,y:260,w:72,h:88},
 {b:'c',x:1010,y:580,w:112,h:140},{b:'c',x:1140,y:480,w:96,h:120},{b:'c',x:1000,y:400,w:84,h:104},{b:'c',x:1180,y:650,w:120,h:140},{b:'c',x:1120,y:290,w:80,h:100},{b:'c',x:930,y:220,w:72,h:86},
];
const ventanasCasa=({x,y,w,h})=>{const o=[],n=w>100?3:2,f=h>110?2:1;for(let j=0;j<f;j++)for(let i=0;i<n;i++)o.push([x-w/2+w*(i+.5)/n-w*.075,y-h*.82+j*h*.36,w*.15,h*.2]);return o};
function casita({x,y,w,h},i){const b=['#6d5431','#7d6238','#6b5836','#80663c'][i%4];pieza(rec(x-w/2,y-h,w,h,1.6),{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.5],'grano'],cil:.6,trama:.3,borde:4,tinta:1.9});pieza(tiembla(lin([[x-w*.62,y-h+8],[x-w*.36,y-h-w*.24],[x+w*.36,y-h-w*.27],[x+w*.62,y-h+6]]),1.6),{base:['#6a3a28','#5b3a22','#5a3426'][i%3],tex:[['vetaH',1],'grano'],trama:.4,borde:4,tinta:2});
 for(const v of ventanasCasa({x,y,w,h}))ventana(...v,false);pieza(rec(x-w*.62,y-3,w*1.24,8),{base:'#4a3118',tex:[['vetaH',1]],borde:2,tinta:1.7});for(const s of[-1,1])linea([[x+s*w*.5,y+4],[x+s*w*.2,y+22]],2.6,.9,'#2a1b0e');if(i%3==0){tubo(x+w*.22,w*.14,y-h-w*.5,y-h-w*.12,{base:'#75603a',tex:[['oxido',1]],cil:1,m:.3,t:1.3})}}
function fondoCiudad(){c.fillStyle='#5d5136';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(640,60,20,640,260,860);g.addColorStop(0,'#c9b983');g.addColorStop(.3,'#8f7f55');g.addColorStop(.7,'#463a28');g.addColorStop(1,'#1b1511');c.fillStyle=g;c.fillRect(0,0,W,H)}
 for(let i=0;i<20;i++){const x=i*68+rr(-10,10);tubo(x,rr(34,60),rr(-20,120),720,{base:'#8a7c56',tex:[['mancha',.5],['veta',.3]],cil:.6,trama:.1,m:.5,t:.9,boca:rr(180,520)})}velo('#8f8260',[.35,.5]);halo(640,90,460,'#efe0a8',.45);
 for(const[x,w,y]of[[60,96,-20],[214,74,40],[432,110,-20],[628,64,110],[668,90,300],[880,100,-20],[1066,72,60],[1236,110,-20]])tubo(x,w,y,740,{base:['#6d5a3a','#75603a','#665334'][x%3],tex:[['veta',.8],['oxido',.6],['verdin',.6],['chorro',.7],'grano'],cil:.95,trama:.3,m:.9,boca:y<0?rr(200,460):0,aros:[y+60,y+260]});
 // puentes y escalas
 for(const[a,b]of[[[318,470],[480,440]],[[404,330],[560,262]],[[640,440],[716,382]],[[596,262],[900,222]],[[804,382],[958,400]],[[752,562],[958,582]],[[1042,402],[1096,292]],[[210,560],[302,612]],[[412,612],[500,640]],[[968,222],[1080,290]]]){const n=8;linea([a,[(a[0]+b[0])/2,(a[1]+b[1])/2+14],b],4.6,.95,'#3a2614');for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+14*4*t*(1-t)*.9;linea([[x,y],[x,y-15]],1.3,.8)}linea([[a[0],a[1]-16],[(a[0]+b[0])/2,(a[1]+b[1])/2-3],[b[0],b[1]-16]],1.6,.9)}
 CIUDAD.map((q,i)=>[q,i]).sort((a,b)=>a[0].y-b[0].y).forEach(([q,i])=>casita(q,i));
 cable([20,140],[430,110],50,1.4);cable([430,170],[890,120],80,1.4);cable([880,150],[1260,90],60,1.4);
 // primer término, casi a oscuras
 for(const[x,w]of[[-20,230],[430,150],[1270,260],[900,140]])pieza(tiembla(lin([[x-w/2,730],[x-w*.4,690-w*.12],[x,656-w*.18],[x+w*.4,690-w*.12],[x+w/2,730]]),2),{base:'#1d140d',tex:[['mancha',.6]],borde:4,tinta:2});
 acabar('ciudad')}
const ciudadLuces=b=>()=>{for(const q of CIUDAD.filter(q=>q.b==b)){ventanasCasa(q).forEach((v,i)=>{if((i*7+q.x)%5)ventana(...v,true)});halo(q.x,q.y-q.h*.4,q.w*1.3,'#ffb84a',.3)}};

/* La plaza, antes de todo: un tablado en el centro y la boca de un gran tubo detrás. */
function fondoPlaza(){lejania();
 tubo(640,300,-20,480,{base:'#7d6238',tex:[['oxido',.7],['verdin',.7],['veta',.7],['chorro',.6],'grano'],cil:.95,trama:.25,m:1.1,boca:352,aros:[60,392],t:2.6});
 [{x:90,w:150,y:96,b:'#6d5431',p:20,v:[[-46,160,30,46],[12,168,30,46]],balcon:226},{x:300,w:130,y:180,b:'#7d6238',p:-20,v:[[-34,230,28,42],[8,236,28,42]]},{x:960,w:134,y:170,b:'#6b5836',p:24,v:[[-38,220,28,44],[8,228,28,42]]},{x:1180,w:166,y:80,b:'#80663c',p:-24,v:[[-52,140,32,48],[14,148,32,48]],balcon:210}].forEach(casaTubo);
 pieza(rec(392,338,124,12,1.4),{base:'#7a5530',tex:[['vetaH',1]],borde:4,tinta:2.2});linea([[404,350],[372,398]],6,1,'#4a3118');
 cable([160,120],[560,70],70,1.6);cable([720,70],[1110,120],70,1.6);suelo();
 pieza(tiembla(sm([[520,476],[640,462],[766,476],[790,510],[640,528],[496,510]],true,6),1.4),{base:'#7a5530',tex:[['vetaH',1],['mancha',.7],'grano'],vol:.4,trama:.35,borde:7,tinta:2.7});for(let i=0;i<9;i++)linea([[516+i*31,512],[522+i*30,532]],3,.8,'#3a2614');
 penumbra()}
function plazaLuces(){const g=(a,b,k)=>{for(let i=1;i<14;i++){const t=i/14,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+k*4*t*(1-t)*.97;pieza(eli(x,y+12,7,8,.4),{base:['#ffcf6a','#e8793c','#7fb8a4','#f0e0b0'][i%4],tex:[],vol:.4,borde:1,tinta:1.5});halo(x,y+12,34,'#ffc868',.5)}};g([160,120],[560,70],70);g([720,70],[1110,120],70);
 for(const q of[[90,[[-46,160,30,46],[12,168,30,46]]],[300,[[-34,230,28,42],[8,236,28,42]]],[960,[[-38,220,28,44],[8,228,28,42]]],[1180,[[-52,140,32,48],[14,148,32,48]]]])for(const[dx,y,w,h]of q[1])ventana(q[0]+dx,y,w,h,true);
 halo(640,360,340,'#ffdf9a',.45);halo(640,540,420,'#ffb347',.22)}

/* La casa de la Maestra, de noche: una vela en (262, 402) y el tubo del correo en x = 934. */
function fondoCorreo(){c.fillStyle='#4a3a28';c.fillRect(0,0,W,H);for(let x=-10;x<1290;){const w=rr(62,92);pieza(rec(x,-20,w,520,1.4),{base:['#5a4630','#53402b','#614b33'][R()*3|0],tex:[['veta',.8],['mancha',.8],['chorro',.4],'grano'],trama:.2,borde:3,bb:3,tinta:1.4});x+=w}
 pieza(rec(-10,342,1300,14,1.4),{base:'#3f2b19',tex:[['vetaH',1]],borde:3,tinta:2});halo(262,390,420,'#ffbf68',.6);
 // marcas de altura, junto al tubo
 for(let i=0;i<4;i++)linea([[1064,470-i*26],[1090,469-i*26]],2.6,.9,'#e8d6a8');
 // mesa, vela y diapasones colgados
 suelo();pieza(rec(150,430,236,18,1.6),{base:'#7a5530',tex:[['vetaH',1],'grano'],borde:5,tinta:2.4});for(const x of[172,364])pieza(rec(x-8,446,16,106,1.2),{base:'#5a3d22',tex:[['veta',1]],borde:4,tinta:2.1});pieza(rec(250,406,24,26,.8),{base:'#ead9b0',tex:['grano'],cil:.4,borde:2,tinta:1.8});pieza(tiembla(sm([[262,380],[270,398],[262,408],[254,398]],true,2),.4),{base:'#ffc45a',tex:[],borde:0,tinta:1.3});pieza(eli(262,432,24,5,.4),{base:'#8b6a35',tex:[['oxido',.8]],borde:2,tinta:1.7});
 linea([[196,170],[360,166]],4,1,'#3a2614');for(const[x,e]of[[222,.7],[272,.95],[326,.6]]){linea([[x,168],[x,186]],1.6);c.save();c.translate(x,186+72*e);c.scale(e,e);diapason();c.restore()}
 // cuna pequeña
 pieza(tiembla(sm([[420,556],[410,494],[474,488],[540,494],[530,556]],true,4),1.2),{base:'#6a4826',tex:[['vetaH',1]],vol:.4,trama:.35,borde:5,tinta:2.3});pieza(tiembla(sm([[418,498],[440,482],[500,480],[534,496],[474,506]],true,4),1),{base:'#c2ab74',tex:['mancha'],borde:3,tinta:1.8});
 // tubo del correo: baja del techo y termina en una campana sobre una peana
 for(const s of[-1,1])pieza(rec(934+s*74-9,-10,18,400,1.4),{base:'#8b6a35',tex:[['oxido',.9]],cil:.9,borde:3,tinta:2.1});pieza(rec(866,-10,136,360,1.6),{base:'#6d6a52',tex:[['verdin',.8],['mancha',.6],'grano'],cil:.9,trama:.25,borde:6,tinta:2.6});for(const y of[40,190,330])pieza(rec(850,y,168,17,1.4),{base:'#8b6a35',tex:[['oxido',1]],vol:.3,borde:4,tinta:2.2});
 pieza(tiembla(sm([[866,346],[1002,346],[1030,392],[838,392]],true,3),1),{base:'#a5823f',tex:[['oxido',.8],['verdin',.6]],vol:.6,borde:5,tinta:2.5});pieza(eli(934,390,92,11,.8),{base:'#120a05',tex:[],borde:0,tinta:2.2});
 pieza(rec(842,560,184,16,1.6),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:5,tinta:2.4});
 penumbra();velo('#0f0c1c',[.35,.2])}

/* Años después: la mesa del afinador, lejos de allí. */
function fondoMesa(){c.fillStyle='#3a3430';c.fillRect(0,0,W,H);for(let x=-10;x<1290;){const w=rr(70,104);pieza(rec(x,-20,w,760,1.4),{base:['#544a3c','#4d4437','#5a4f40'][R()*3|0],tex:[['veta',.8],['mancha',.8],'grano'],trama:.2,borde:3,bb:3,tinta:1.4});x+=w}
 halo(330,300,520,'#ffbf68',.6);
 // ventana: fuera, lejísimos, la silueta de la nave
 pieza(rec(888,86,262,216,1.8),{base:'#6a4826',tex:[['veta',1]],borde:7,tinta:2.7});pieza(rec(904,102,230,184,1),{base:'#3f4a5c',tex:[['mancha',.6]],borde:5,tinta:2,dentro(b){const g=c.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,'rgba(20,26,44,.8)');g.addColorStop(1,'rgba(150,150,140,.35)');c.fillStyle=g;c.fillRect(b.x,b.y,b.w,b.h);c.fillStyle='#141720';c.beginPath();c.moveTo(900,290);c.lineTo(900,262);c.lineTo(980,250);c.lineTo(996,204);c.lineTo(1012,186);c.lineTo(1022,150);c.lineTo(1032,186);c.lineTo(1050,204);c.lineTo(1064,250);c.lineTo(1140,266);c.lineTo(1140,290);c.fill();for(let i=0;i<18;i++)punto(rr(910,1130),rr(108,180),rr(.8,1.7),'#d8dcc8')}});linea([[1019,102],[1019,286]],6,1,'#4a3118',false);linea([[904,190],[1134,190]],6,1,'#4a3118',false);
 // herramientas en la pared
 linea([[120,140],[470,134]],5,1,'#2a1b0e');for(const[x,e]of[[160,.9],[222,.7],[430,1]]){linea([[x,138],[x,156]],1.8);c.save();c.translate(x,156+72*e);c.scale(e,e);diapason();c.restore()}
 pieza(rec(-10,600,1300,140,2),{base:'#4a3a28',tex:[['vetaH',1],['mancha',.8]],trama:.4,borde:0,tinta:2.4});
 // mesa grande
 pieza(rec(160,440,520,26,2),{base:'#8a5f34',tex:[['vetaH',1],['mancha',.6],'grano'],vol:.25,borde:7,tinta:2.8});for(const x of[196,644])pieza(rec(x-12,464,24,196,1.6),{base:'#5a3d22',tex:[['veta',1]],borde:5,tinta:2.4});pieza(rec(200,486,440,16,1.4),{base:'#5a3d22',tex:[['vetaH',1]],borde:3,tinta:2});
 pieza(rec(316,322,28,118,1),{base:'#ead9b0',tex:['grano'],cil:.4,borde:3,tinta:2.1});pieza(tiembla(sm([[330,276],[341,302],[330,318],[319,302]],true,2),.4),{base:'#ffc45a',tex:[],borde:0,tinta:1.5});pieza(eli(330,441,40,8,.6),{base:'#8b6a35',tex:[['oxido',.8]],borde:3,tinta:2});
 c.save();c.translate(238,440);c.scale(1.5,1.5);cajaHerramientas();c.restore();for(const[x,y,r]of[[430,434,.2],[486,432,-.4]]){c.save();c.translate(x,y);c.rotate(r);pieza(rec(-24,-5,48,8,.6),{base:'#a58a4c',tex:[['oxido',.6]],borde:2,tinta:1.7});c.restore()}
 penumbra()}

/* El pozo por el que baja la cámara: arriba la ciudad, abajo nada. 1280 x 1500. */
function fondoAbismo(){const h=1500;{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d5136');g.addColorStop(.35,'#2c2320');g.addColorStop(.7,'#120d12');g.addColorStop(1,'#060407');c.fillStyle=g;c.fillRect(0,0,W,h)}
 for(let i=0;i<13;i++){const s=i<6.5?-1:1,d=Math.abs(i-6);if(d<1)continue;const x=640+s*(110+d*92),w=54+d*13,y1=620+d*120+rr(-40,40);tubo(x,w,-20,y1,{base:['#5a4a34','#4f4230','#64533a'][i%3],tex:[['veta',.9],['oxido',.7],['verdin',.6],['chorro',.9],'grano'],cil:1,trama:.35,m:.9,aros:[120+d*20,y1-40],t:2.2});pieza(eli(x,y1,w*.52,8,.8),{base:'#0a0607',tex:[],borde:0,tinta:2.2})}
 for(let i=0;i<14;i++){const x=rr(40,1240),y=rr(300,900);linea([[x,-10],[x+rr(-20,20),y*.5],[x+rr(-30,30),y]],rr(1.6,3.4),.7,'#8f7a52')}
 // hebras rojas que bajan hasta el fondo
 for(const x of[596,640,676])linea([[x,-10],[x+rr(-40,40),400],[x+rr(-30,30),800],[640+rr(-60,60),1180]],3,.9,'#a5321f');
 {const g=c.createLinearGradient(0,300,0,h);g.addColorStop(0,'rgba(6,4,8,0)');g.addColorStop(.6,'rgba(6,4,8,.78)');g.addColorStop(1,'rgba(6,4,8,.96)');c.fillStyle=g;c.fillRect(0,0,W,h)}}
// Ojo del Lobo, abierto. Origen en el centro.
function ojoLobo(){halo(0,0,330,'#ffb347',.5);pieza(tiembla(sm([[-196,10],[-120,-70],[0,-104],[120,-72],[204,-6],[120,62],[0,88],[-116,66]],true,6),1.6),{base:'#e8a83c',tex:[['mancha',.6],'grano'],vol:.75,trama:.3,borde:14,tinta:4,dentro(){for(let i=0;i<54;i++){const t=i/54*6.283;linea([[Math.cos(t)*30,Math.sin(t)*30],[Math.cos(t)*rr(70,104),Math.sin(t)*rr(70,104)]],rr(1.4,3),.4,i%2?'#8a4a12':'#ffe6a0')}}});pieza(tiembla(sm([[0,-88],[24,0],[0,76],[-24,0]],true,4),.8),{base:'#0a0506',tex:[],borde:4,tinta:3});c.fillStyle='rgba(255,246,214,.9)';c.beginPath();c.ellipse(-34,-40,15,10,-.5,0,7);c.fill()}
// Pelo alrededor del ojo, con el hueco en medio. Origen en el centro del ojo.
function pelajeLobo(){c.save();c.filter=`blur(${26*S}px)`;c.fillStyle='#1d1622';c.beginPath();c.ellipse(20,0,520,360,0,0,7);c.ellipse(0,0,236,132,0,0,7,true);c.fill('evenodd');c.restore();
 const al=[];for(let i=0;i<64;i++){const t=i/64*6.283;al.push([Math.cos(t),Math.sin(t)])}
 for(let k=6;k>=0;k--)for(const[x,y]of al){const a=206+k*46+rr(-14,14),b=106+k*42+rr(-12,12),px=x*a,py=y*b;linea([[px,py],[px+x*30+18,py+y*26-10],[px+x*rr(50,90)+40,py+y*rr(40,72)-26]],rr(5,11),.95,['#2c2430','#33293a','#241d29','#3f3448'][(k+(x*50|0)&3)])}
 linea([[-250,-70],[-120,-138],[20,-158],[170,-130],[280,-60]],20,.95,'#1a131e')}
// Párpado cerrado. Origen en el borde de arriba, para que se recoja.
function parpadoLobo(){pieza(tiembla(sm([[-212,96],[-128,18],[0,-14],[128,14],[218,84],[128,166],[0,198],[-124,176]],true,6),1.8),{base:'#2f2638',tex:[['mancha',.8],'grano'],vol:.5,trama:.4,borde:10,tinta:3});for(let i=0;i<60;i++){const x=rr(-180,180),y=rr(14,170);linea([[x,y],[x+16,y+12],[x+34,y+20]],rr(2,4),.7,i%2?'#1c1522':'#453852')}linea([[-196,112],[-90,170],[10,186],[110,164],[206,96]],6,1,'#0c080e')}

// Cápsula del correo. Origen en la base.
const capsula=llena=>()=>{pieza(rec(-46,-150,92,132,1.4),{base:'#3a3a32',tex:[['mancha',.5]],cil:.5,borde:6,tinta:2.4,dentro(){if(!llena)return;halo(0,-90,60,'#ffcf7a',.4);c.save();c.translate(-6,-10);c.scale(1.35,1.35);nino(true);c.restore()}});c.save();c.globalAlpha=.35;c.fillStyle='#fff3d0';c.beginPath();c.moveTo(-36,-146);c.lineTo(-20,-146);c.lineTo(-30,-24);c.lineTo(-40,-24);c.fill();c.restore();
 for(const x of[-46,0,46])linea([[x,-150],[x,-18]],x?6:3,1,'#6d5a30',false);for(const[y,h]of[[-168,24],[-22,24]]){pieza(rec(-56,y,112,h,1.2),{base:'#a5823f',tex:[['oxido',.7],['verdin',.5],'grano'],vol:.6,borde:4,tinta:2.5});for(let i=0;i<5;i++)remache(-42+i*21,y+h/2,2.8)}pieza(tiembla(sm([[-40,-168],[-22,-194],[22,-194],[40,-168]],true,3),.8),{base:'#a5823f',tex:[['oxido',.7]],vol:.7,borde:4,tinta:2.4})};
// Hilo rojo con un retal en la punta. Origen en el retal.
function hilo(){linea([[0,-10],[14,-110],[-12,-240],[10,-380],[-4,-520]],3.4,1,'#a5321f');jiron();linea([[10,8],[34,18],[26,34],[52,40]],2.6,1,'#a5321f')}
// El afinador, sentado a su mesa y de perfil. mira: levanta el retal junto a su bufanda. Origen bajo el taburete.
const sentado=mira=>()=>{c.scale(-1,1);for(const x of[-22,16])linea([[x*.6,-44],[x,0]],6,1,'#3a2614',false);pieza(rec(-30,-52,56,11,1),{base:'#7a5530',tex:[['vetaH',1]],borde:3,tinta:2});c.save();c.translate(14,-46);c.rotate(-1.1);pierna();c.restore();c.save();c.translate(0,-34);c.save();cuerpoAfinador();c.restore();c.save();c.translate(-10,-74);bufanda();c.restore();c.save();c.translate(0,-85);if(!mira)c.rotate(.16);cabezaAfinador();c.restore();
 if(mira){linea([[8,-62],[34,-66],[42,-84]],7,1,'#46523f');pieza(eli(43,-88,5,5,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.4});c.save();c.translate(50,-92);c.scale(.62,.62);jiron();c.restore()}else{linea([[8,-60],[30,-48],[48,-44]],7,1,'#46523f');pieza(eli(51,-44,5,5,.3),{base:'#e0ae7c',tex:[],borde:1,tinta:1.4})}c.restore()};
