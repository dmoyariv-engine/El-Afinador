// Láminas de diseño: el mapa de la ciudad y el reparto. No forman parte del juego.
const texto=(t,x,y,s=20,o={})=>{c.save();c.font=`${o.i?'italic ':''}700 ${s}px Caladea`;c.textAlign=o.a||'center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='rgba(20,11,5,.92)';c.lineWidth=s*.26;c.strokeText(t,x,y);c.fillStyle=o.col||'#f3dca6';c.fillText(t,x,y);c.restore()};
const metal=['#8f7a45','#7c7f5e','#a5823f','#6f7a62'];
function laminaMapa(){
 // la nave en ruinas
 c.fillStyle='#2a1d12';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(300,60,20,520,300,900);g.addColorStop(0,'#a98f58');g.addColorStop(.3,'#6b5635');g.addColorStop(.7,'#35271a');g.addColorStop(1,'#140d08');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.7;c.drawImage(T.mancha,0,0);c.globalAlpha=1}
 for(const x of[-40,200,1080,1320]){linea([[x,720],[x,220],[x+90,40],[x+200,-40]],16,.35,'#1a0f07');linea([[x,720],[x,220],[x-90,40],[x-200,-40]],16,.35,'#1a0f07')}
 // caja del órgano, abierta
 pieza(tiembla(lin([[120,664],[120,150],[180,112],[420,112],[446,60],[640,22],[834,60],[860,112],[1080,112],[1140,150],[1140,664]]),2),{base:'#3f2b19',tex:[['veta',1],['mancha',.8],'grano'],vol:.3,trama:.35,borde:12,tinta:3.4});
 // contras: tubos gigantes a los lados
 for(const x of[166,1094])tubo(x,72,128,676,{base:'#4a3a26',tex:[['veta',.9],['chorro',1],['mancha',.9],'grano'],cil:1,trama:.4,m:.8,boca:560,aros:[190,420,640],t:2.4});
 // I. Madera
 pieza(rec(212,136,226,250,2),{base:'#8c7446',tex:[['mancha',.8],'grano'],borde:8,tinta:2.4});halo(320,240,130,'#ffdf9a',.5);
 [[232,30,210],[266,36,160],[304,30,190],[340,40,146],[380,32,176],[414,34,204]].forEach(([x,w,y],i)=>{tubo(x,w,y,384,{base:i%2?'#7d6238':'#6d5431',tex:[['veta',.9],['mancha',.8],['verdin',.5],'grano'],cil:.9,trama:.25,m:.5,t:1.5,aros:[y+14,330],boca:i%2?0:y+92});if(i%2){ventana(x-9,y+40,8,13);ventana(x+3,y+42,8,13,i==3);ventana(x-5,y+82,8,13);pieza(tiembla(lin([[x-w*.8,y+6],[x-w*.4,y-12],[x+w*.4,y-13],[x+w*.8,y+6]]),1),{base:'#5b3a22',tex:[['vetaH',1]],borde:3,tinta:1.6});pieza(rec(x-w*.75,y+62,w*1.5,5),{base:'#5a4022',tex:[],borde:1,tinta:1.3})}});
 cable([228,214],[418,200],24,1.3);cable([262,280],[384,270],18,1.1);pieza(rec(212,378,226,12,1),{base:'#5e452a',tex:[['vetaH',1]],borde:3,tinta:2});
 // III. Trompetería
 pieza(rec(842,136,226,250,2),{base:'#5f5636',tex:[['mancha',.8],['verdin',.6],'grano'],borde:8,tinta:2.4});halo(960,340,120,'#ff8a3a',.55);
 [[862,28,200],[894,32,168],[930,36,142],[968,32,164],[1002,30,188],[1040,34,206]].forEach(([x,w,y],i)=>tubo(x,w,y,384,{base:metal[i%4],tex:[['oxido',.8],['verdin',.9],'grano'],cil:1,trama:.25,m:.5,t:1.5,aros:[y+10,340],boca:y+90+i%3*12}));
 pieza(tiembla(sm([[930,384],[930,350],[950,330],[978,330],[998,350],[998,384]],true,4),1),{base:'#4a3a2a',tex:[['oxido',1]],borde:4,tinta:2});halo(964,366,34,'#ff9a3c',.95);punto(964,368,9,'#ffc45a');
 for(const[y,l]of[[214,150],[252,176],[290,160]]){pieza(tiembla(sm([[1052,y-5],[1052+l*.6,y-9],[1052+l,y-26],[1052+l+4,y],[1052+l,y+26],[1052+l*.6,y+9],[1052,y+5]],true,4),.8),{base:'#c99a45',tex:[['oxido',.7],['verdin',.5],'grano'],vol:.7,trama:.3,borde:4,tinta:2.3});pieza(eli(1052+l+2,y,7,26,.6),{base:'#1a0d06',tex:[],borde:0,tinta:2})}
 pieza(rec(842,378,226,12,1),{base:'#5e452a',tex:[['vetaH',1]],borde:3,tinta:2});
 // IV. Caja de Ecos
 pieza(tiembla(lin([[474,96],[640,52],[806,96],[806,268],[474,268]]),1.6),{base:'#4a2f22',tex:[['veta',1],['mancha',.8],'grano'],trama:.4,borde:8,tinta:2.8});pieza(rec(496,112,288,142,1.4),{base:'#e8b75c',tex:[['mancha',.5]],borde:8,tinta:2});halo(640,190,170,'#ffd27a',.6);
 c.save();c.beginPath();c.rect(496,112,288,142);c.clip();for(const[x,h]of[[572,46],[612,34],[668,50],[712,40]]){c.fillStyle='rgba(40,18,10,.75)';c.beginPath();c.ellipse(x,254,14,h,0,0,7);c.fill();c.beginPath();c.arc(x,254-h-6,10,0,7);c.fill()}c.restore();
 for(let i=0;i<8;i++)pieza(tiembla(lin([[494,108+i*20],[786,108+i*20],[786,119+i*20],[494,119+i*20]]),.9),{base:'#5b3a26',tex:[['vetaH',1],'grano'],vol:.4,borde:3,tinta:1.7});
 for(const s of[-1,1])pieza(tiembla(sm([[640+s*150,106],[640+s*110,108],[640+s*122,170],[640+s*138,258],[640+s*152,258]],true,4),1.2),{base:'#8c2a1a',tex:['mancha','grano'],trama:.5,borde:4,tinta:2});
 // consola
 pieza(rec(500,300,280,84,1.6),{base:'#5a3d22',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.3,trama:.35,borde:6,tinta:2.5});for(let k=0;k<2;k++){pieza(rec(540,322+k*24,200,17,.8),{base:'#ead9ac',tex:[['mancha',.5]],borde:2,tinta:1.7});for(let i=1;i<20;i++){linea([[540+i*10,323+k*24],[540+i*10,338+k*24]],1,.7,undefined,false);if([1,2,4,5,6].includes(i%7))pieza(rec(537+i*10,322+k*24,6,10,.3),{base:'#1a110a',tex:[],borde:0,tinta:.8})}}
 for(const s of[0,1])for(let i=0;i<6;i++){const x=s?752+i%2*14:514+i%2*14,y=316+(i>>1)*22;pieza(eli(x,y,5,5,.3),{base:'#e2d6b4',tex:[],vol:.6,borde:1,tinta:1.4})}
 // II. Fuelles
 pieza(rec(212,412,330,226,2),{base:'#3a2a1a',tex:[['mancha',1],['chorro',.7],'grano'],borde:9,tinta:2.4});halo(300,560,110,'#ff9a3c',.4);
 for(const[x,y,w,h]of[[232,440,140,96],[386,440,140,96],[232,546,140,80]]){pieza(tiembla(lin([[x,y],[x+w,y+14],[x+w,y+h-6],[x,y+h]]),1),{base:'#8a5236',tex:[['cuero',1],['mancha',.8],'grano'],vol:.6,trama:.4,borde:6,tinta:2.4});for(let i=1;i<5;i++)linea([[x,y+h*i/5],[x+w*.5,y+h*i/5+(i%2?8:-6)],[x+w,y+14+(h-20)*i/5]],2.4,.85);pieza(tiembla(lin([[x-6,y-8],[x+w+4,y+6],[x+w+4,y+16],[x-6,y+3]]),.8),{base:'#7a5530',tex:[['vetaH',1]],borde:3,tinta:2})}
 rueda(456,588,34,12,'#8d6a34');rueda(504,560,20,9,'#75603a');for(const[x,y]of[[404,628],[424,628],[528,628]]){c.fillStyle='#1a0f07';c.beginPath();c.ellipse(x,y-9,5,9,0,0,7);c.fill();c.beginPath();c.arc(x,y-21,4.5,0,7);c.fill()}
 // V. Secreto
 pieza(rec(566,412,504,226,2),{base:'#150e0b',tex:[['mancha',.6]],borde:10,tinta:2.6});halo(870,540,170,'#5a4a72',.35);
 for(let i=0;i<9;i++){const x=592+i*56;pieza(rec(x,412,26,30,1),{base:'#6a4826',tex:[['veta',1]],cil:.6,borde:3,tinta:1.8});linea([[x+13,442],[x+13,462+i%3*10]],2,.8,'#8f7a52');pieza(eli(x+13,466+i%3*10,8,4,.4),{base:'#8b6a35',tex:[['oxido',1]],borde:1,tinta:1.4})}
 c.save();c.translate(800,634);c.scale(.78,.78);lobo();c.restore();
 // el hilo rojo
 linea([[60,226],[150,250],[232,300],[330,330],[420,360],[454,420],[430,500],[520,520],[560,398],[700,392],[850,350],[960,300],[860,230],[790,180],[640,150],[470,210],[452,392],[556,404],[640,480],[760,520],[850,470]],3.4,.95,'#c8371e');
 // la boca de llegada
 pieza(tiembla(sm([[20,190],[92,196],[118,228],[92,262],[20,268]],true,4),1),{base:'#7a5e36',tex:[['oxido',.9],['verdin',.8],'grano'],vol:.6,trama:.4,borde:5,tinta:2.4});pieza(eli(104,229,15,30,.7),{base:'#120a05',tex:[],borde:0,tinta:2});c.save();c.translate(64,190);c.scale(.4,.4);c.save();cuerpoAfinador();c.restore();c.translate(0,-85);cabezaAfinador();c.restore();
 for(const[t,s,x,y]of[['I','Barrio de la Madera',325,402],['II','Los Fuelles',378,652],['III','La Trompetería',955,402],['IV','La Caja de Ecos',640,284],['V','El Secreto',818,652]]){texto(t,x,y-0,0);texto(`${t}. ${s}`,x,y,21,{i:1})}
 texto('La consola',640,398,16,{i:1});texto('Las Contras',166,694,16,{i:1});texto('Las Contras',1094,694,16,{i:1});texto('La boca',70,286,16,{i:1});
 penumbra()}

const FICHAS=[
 ['La Maestra','Te crió. Desapareció',()=>{c.translate(-6,0);c.scale(.84,.84);maestra(1)},1],
 ['Corcho','Le asusta el ruido',()=>{c.scale(1.7,1.7);corcho()},1],
 ['Pío','Ayuda, y también roba',()=>{c.scale(1.7,1.7);pajaro();c.translate(26,-76);pajaroCabeza()},1],
 ['El Regidor','Gobierna los registros',()=>{regidor()},1],
 ['Los Entonadores','Tres ritmos distintos',()=>{c.scale(1.18,1.18);entonadores()},1],
 ['La Carota','Una cabeza que es puerta',()=>{c.translate(0,-62);c.scale(.74,.74);carota(1)},1],
 ['Las Polillas','Van hacia la luz',()=>{c.translate(0,-88);polillas()},2],
 ['Bostezo','Creías que era el suelo',()=>{c.translate(-8,-14);c.scale(.94,.94);bostezo()},2],
 ['Trompetón','Grita, y su grito rebota',()=>{c.translate(-22,0);c.scale(.94,.94);trompeton()},2],
 ['Eco','Repite lo que haces',()=>{c.translate(14,0);ecoFigura()},2],
 ['El Lobo','La nota que nadie quiso',()=>{c.translate(-22,-6);c.scale(.6,.6);lobo()},3],
];
function laminaReparto(){
 c.fillStyle='#8c7446';c.fillRect(0,0,W,H);{const g=c.createRadialGradient(560,240,40,640,360,900);g.addColorStop(0,'#dcc48a');g.addColorStop(.5,'#9d8450');g.addColorStop(1,'#3a2a18');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.6;c.drawImage(T.mancha,0,0);c.globalAlpha=1}
 FICHAS.forEach(([n,s,f,t],i)=>{const fila=i<4?0:i<8?1:2,cols=fila==2?3:4,col=fila==0?i:fila==1?i-4:i-8,x=1280/cols*(col+.5),y=214+fila*236;
  pieza(rec(x-1280/cols/2+24,y-2,1280/cols-48,12,1.4),{base:'#5e452a',tex:[['vetaH',1],'grano'],borde:3,tinta:2});c.save();c.translate(x,y);c.scale(.9,.9);f();c.restore();
  texto(n,x,y-0+18,19,{i:1,col:t==1?'#f3dca6':t==2?'#f2b88a':'#d6c2f0'})});
 penumbra()}
