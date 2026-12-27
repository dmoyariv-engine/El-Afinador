// Barrio de los Fuelles: el pozo del viento, la plaza, la curtiduría y la sala de los Entonadores.
const CUERO={tex:[['cuero',1],['mancha',.9],'grano']},MADERA={tex:[['vetaH',1],['mancha',.8],'grano']};
// Fuelle de acordeón: n pliegues de cuero entre dos tapas de madera. x: centro; y: arriba.
function pliegues(x,y,w,h,n,base='#8a5236',tapas=true){const a=Math.min(16,w*.08),L=[],D=[];for(let i=0;i<=2*n;i++){const v=y+h*i/(2*n),d=i%2?a:0;L.push([x-w/2-d,v]);D.push([x+w/2+d,v])}
 pieza(tiembla(lin([...L,...D.reverse()]),1.2),{base,...CUERO,vol:.35,trama:.25,borde:6,tinta:2.4,dentro(){for(let i=0;i<n;i++){const v=y+h*i/n,g=c.createLinearGradient(0,v,0,v+h/n);g.addColorStop(0,'rgba(12,6,3,.6)');g.addColorStop(.5,'rgba(255,220,160,.22)');g.addColorStop(1,'rgba(12,6,3,.6)');c.fillStyle=g;c.fillRect(x-w,v,w*2,h/n)}}});
 for(let i=1;i<2*n;i++)linea([[x-w/2-(i%2?a:0),y+h*i/(2*n)],[x,y+h*i/(2*n)+(i%2?3:-2)],[x+w/2+(i%2?a:0),y+h*i/(2*n)]],i%2?1.4:2.4,.85);
 if(tapas)for(const v of[y-13,y+h-3])pieza(rec(x-w/2-10,v,w+20,16,1.4),{base:'#7a5530',...MADERA,vol:.3,borde:4,tinta:2.3})}
// Costura de puntadas gruesas a lo largo de una línea.
const costura=(p,col='#d8bf8a',l=6)=>{linea(p,1.4,.8);const z=sm(p,false,16);for(let i=1;i<z.length-1;i++){const[x,y]=z[i],[u,v]=z[i+1],t=Math.atan2(v-y,u-x)+1.35;linea([[x-Math.cos(t)*l,y-Math.sin(t)*l],[x+Math.cos(t)*l,y+Math.sin(t)*l]],2,.95,col,false)}};
// Casa hecha con un fuelle viejo, con su chimenea.
function casaFuelle(x,y,w,h,n,base){pieza(rec(x-w*.28,y-52,20,50,1),{base:'#6b5232',tex:[['oxido',1]],cil:.8,borde:3,tinta:2});pieza(eli(x-w*.28+10,y-52,15,5,.5),{base:'#1a0f07',tex:[],borde:0,tinta:1.8});pliegues(x,y,w,h,n,base);
 pieza(tiembla(lin([[x-w*.62,y-8],[x-w*.5,y-34],[x+w*.5,y-36],[x+w*.62,y-8]]),1.6),{base:'#4d3420',...MADERA,trama:.4,borde:5,tinta:2.3})}
// Polea del techo.
function polea(x,y,r=26){linea([[x,-10],[x,y]],6,1,'#2a1b0e',false);pieza(eli(x,y,r,r,.8),{base:'#7a5e36',tex:[['oxido',1],'grano'],vol:.8,borde:4,tinta:2.4});pieza(eli(x,y,r*.62,r*.62,.6),{base:'#4a3820',tex:[['oxido',.8]],borde:3,tinta:1.7});remache(x,y,4)}

/* ---------- Pozo del viento ---------- */
const POZO_Y=n=>230+n*130;
function fondoPozo(){{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7d6a45');g.addColorStop(.35,'#4a3a28');g.addColorStop(1,'#21160f');c.fillStyle=g;c.fillRect(0,0,W,H)}
 // tubos de viento, al fondo del pozo
 for(let i=0;i<8;i++){const x=372+i*78;tubo(x,58,-20,760,{base:['#5f4a30','#54412a','#66502f'][i%3],tex:[['veta',.8],['mancha',.9],['verdin',.5],['chorro',.7],'grano'],cil:.95,trama:.3,m:.7,t:1.5,boca:i%2?190+i*30:470-i*18,aros:[60+i%3*40,560-i%2*60]})}
 halo(640,-30,420,'#ffe2a0',.75);{const g=c.createLinearGradient(0,60,0,H);g.addColorStop(0,'rgba(20,12,8,0)');g.addColorStop(.6,'rgba(20,12,8,.55)');g.addColorStop(1,'rgba(16,9,6,.72)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 // cuerdas viejas, comidas
 for(const[x,y]of[[452,250],[500,130],[804,196],[846,330]]){linea([[x,-10],[x+3,y*.5],[x-2,y]],3.4,.95,'#8f7a52');for(let i=0;i<4;i++)linea([[x-2,y-2],[x+rr(-9,7),y+rr(8,20)]],1.4,.9,'#8f7a52')}
 // paredes en corte: piedra a los lados, con una repisa y un caño de aceite en cada nivel
 for(const s of[-1,1]){const x0=s<0?-20:950,p=s<0?[[-20,-20],[318,-20],[330,140],[316,300],[334,460],[320,620],[330,740],[-20,740]]:[[1300,-20],[962,-20],[950,120],[966,290],[948,450],[962,610],[950,740],[1300,740]];
  pieza(tiembla(sm(p,true,8),2),{base:'#4d3d2a',tex:[['mancha',1],['chorro',.6],'grano'],trama:.3,borde:12,tinta:3,dentro(){for(let y=-6,f=0;y<730;y+=40,f++)for(let x=x0-40+(f%2)*44;x<x0+380;x+=88)pieza(rec(x,y,85,37,2),{base:['#5f4c33','#57442d','#66523a'][R()*3|0],tex:[['mancha',.9],['chorro',.4],'grano'],trama:.25,borde:4,bb:3,tinta:1.4})}})}
 // depósito del aceite, arriba, y sus caños
 pieza(tiembla(sm([[1108,36],[1108,120],[1140,140],[1230,140],[1260,120],[1260,36]],true,5),1),{base:'#7a5e36',tex:[['oxido',1],['verdin',.6],'grano'],vol:.8,trama:.35,borde:6,tinta:2.6});for(const y of[58,112])pieza(rec(1102,y,164,11,1),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.8});
 cano(1184,138,1184,700,14,'#7d6232');cano(96,20,1110,20,12,'#7d6232');cano(96,20,96,640,14,'#7d6232');
 for(const[n,s]of[[0,-1],[1,1],[2,-1],[3,1]]){const y=POZO_Y(n)-10,x=s<0?250:1030;cano(s<0?96:1184,y-40,x,y-40,12,'#7d6232');pieza(rec(x-64,y,128,15,1.6),{base:'#6a4826',...MADERA,vol:.3,borde:5,tinta:2.4});linea([[x-46,y+14],[x-46+s*30,y+46]],6,1,'#3a2614',false);linea([[x+46,y+14],[x+46+s*30,y+46]],6,1,'#3a2614',false)}
 // el fondo: algo de cuero, cosido, que sube y baja
 pieza(rec(300,676,680,60,2),{base:'#3a2416',tex:['mancha'],borde:6,tinta:2});
 // brocal de arriba y polea
 pieza(rec(334,-12,612,24,2),{base:'#6a4826',...MADERA,vol:.3,borde:6,tinta:2.6});polea(640,56,30);
 acabar('pozo')}
// Cuerpo de cuero que asoma en el fondo del pozo. Origen en el centro de la base.
function lomoPozo(){pieza(tiembla(sm([[-318,40],[-300,-6],[-170,-34],[0,-42],[170,-34],[300,-6],[318,40]],true,6),1.4),{base:'#8a5236',...CUERO,vol:.7,trama:.35,borde:8,tinta:2.8});costura([[-250,-8],[-90,-22],[60,-24],[240,-10]]);for(const x of[-200,120])pieza(rec(x,-22,56,40,1.6),{base:'#a0683f',...CUERO,vol:.4,borde:3,tinta:2})}
// Lámpara de aceite de pared. Origen en el pie, sobre su repisa.
const quinque=on=>()=>{if(on)halo(0,-52,120,'#ffc868',.55);pieza(tiembla(sm([[-24,0],[-28,-20],[-14,-32],[14,-32],[28,-20],[24,0]],true,4),.8),{base:'#a5823f',tex:[['oxido',.8],['verdin',.5],'grano'],vol:.85,trama:.3,borde:4,tinta:2.3});
 pieza(rec(-10,-40,20,10,.7),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.7});if(on){pieza(tiembla(sm([[0,-78],[9,-58],[0,-42],[-9,-58]],true,2),.4),{base:'#ffd062',tex:[],borde:0,tinta:1.5});c.fillStyle='#fff6d6';c.beginPath();c.ellipse(0,-52,3.4,7,0,0,7);c.fill()}else linea([[0,-40],[1,-48]],3,1,'#1a0f07');
 c.save();c.globalAlpha=on?.42:.5;pieza(tiembla(sm([[-13,-40],[-19,-62],[-12,-92],[12,-92],[19,-62],[13,-40]],true,3),.6),{base:on?'#ffe9b0':'#7c7a64',tex:[],vol:.5,borde:0,tinta:0});c.restore();tinta(tiembla(sm([[-13,-40],[-19,-62],[-12,-92],[12,-92],[19,-62],[13,-40]],true,3),.6),2);linea([[-9,-80],[-13,-60]],2.4,.7,'#fff3d8')};
// Polilla suelta: alas abiertas o a medio cerrar. Origen en el centro.
const polillaSuelta=abierta=>()=>{if(abierta)polilla(1,0);else{for(const s of[-1,1]){pieza(tiembla(sm([[s*2,-4],[s*11,-28],[s*19,-24],[s*17,-2],[s*9,10],[s*3,6]],true,3),.7),{base:'#a3926c',tex:[['mancha',.9],['cuero',.7],'grano'],trama:.4,borde:3,tinta:1.8});linea([[s*1,-12],[s*7,-24],[s*12,-25]],1.5)}pieza(eli(0,2,4.5,14,.5),{base:'#5a4430',tex:['cuero'],vol:.6,borde:2,tinta:1.6});for(const s of[-1,1])punto(s*2.6,-9,1.7,'#ffd27a')}};

/* ---------- Plaza de los Fuelles ---------- */
const ANCHO_PLAZA=2200;
function fondoFuellesLejos(){const w=1740;c.fillStyle='#8a6a44';c.fillRect(0,0,w,H);{const g=c.createRadialGradient(820,230,20,860,340,1040);g.addColorStop(0,'#e8bd78');g.addColorStop(.3,'#a87a48');g.addColorStop(.7,'#5e4029');g.addColorStop(1,'#2a1a10');c.fillStyle=g;c.fillRect(0,0,w,H)}
 // fuelles gigantes, uno tras otro, hasta el techo
 for(const[x,y,q,h,n,b]of[[90,60,190,460,8,'#a47a52'],[330,150,150,370,6,'#ad845a'],[540,20,210,500,9,'#a0764e'],[800,120,160,400,7,'#b08a60'],[1030,40,200,480,8,'#a47a52'],[1290,140,170,380,6,'#ad845a'],[1510,30,210,490,9,'#a0764e'],[1700,150,140,370,6,'#ad845a']])pliegues(x,y,q,h,n,b);
 const bruma=(a,b,col)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},${b})`);c.fillStyle=g;c.fillRect(0,0,w,H)};bruma(.35,.6,'201,154,98');
 for(const[x,y,r,n]of[[200,470,64,18],[690,440,84,22],[930,482,46,14],[1420,450,76,20]])rueda(x,y,r,n,'#8d6a40');
 // correas y cables
 for(const[a,b,k]of[[[0,110],[620,80],60],[[560,90],[1200,60],70],[[1150,120],[1740,90],56]])cable(a,b,k,2.4);
 for(let i=0;i<14;i++)ventana(rr(60,1680),rr(120,360),9,15,R()<.4);bruma(.2,.12,'216,168,104');halo(820,240,480,'#ffdf9a',.4);acabar('plazaLejos',()=>{})}
function fondoFuelles(){const w=ANCHO_PLAZA;
 // casas de fuelle, torre del Regidor y edificio de los Entonadores
 casaFuelle(850,214,150,276,6,'#5f8272');casaFuelle(1440,186,166,304,7,'#a05e66');casaFuelle(1660,262,124,228,5,'#66789a');
 for(const[x,y]of[[826,300],[862,376],[1412,268],[1456,268],[1430,372],[1650,330]])ventana(x-14,y,30,42,false);
 for(const x of[866,1486]){pieza(tiembla(sm([[x-22,488],[x-22,434],[x,410],[x+22,434],[x+22,488]],true,4),1),{base:'#3d2916',tex:[['veta',1]],borde:5,tinta:2.1});remache(x+13,454,2.4)}
 tubo(1150,190,-20,500,{base:'#6d5431',tex:[['veta',.9],['mancha',.8],['chorro',.7],'grano'],cil:.9,trama:.3,m:.9,aros:[34,396]});
 pieza(tiembla(sm([[1096,214],[1096,120],[1150,70],[1204,120],[1204,214]],true,5),1.2),{base:'#8b6a35',tex:[['oxido',.8],'grano'],vol:.5,borde:5,tinta:2.4});pieza(tiembla(sm([[1110,214],[1110,126],[1150,88],[1190,126],[1190,214]],true,5),.8),{base:'#1c1009',tex:[],borde:0,tinta:2.1,dentro(){halo(1150,200,90,'#ffb347',.45)}});
 pieza(rec(1040,212,220,18,1.6),{base:'#5a3146',tex:[['vetaH',1],['mancha',.7],'grano'],trama:.3,borde:5,tinta:2.4});for(const x of[1056,1244])linea([[x,228],[x+(x<1150?34:-34),292]],8,1,'#3a2030');for(let i=0;i<9;i++)linea([[1050+i*25,212],[1050+i*25,176]],3,.95,'#a5823f');linea([[1044,176],[1256,176]],4.4,1,'#a5823f');for(const x of[1046,1254])pieza(eli(x,172,8,8,.4),{base:'#a5823f',tex:[],vol:.7,borde:2,tinta:1.9});
 for(const[a,b,k]of[[[920,240],[1066,150],30],[[1240,150],[1370,220],30],[[1520,240],[1640,280],24]])cable(a,b,k,2);
 // ropa tendida: retales de cuero
 for(const[x,y]of[[952,262],[996,262],[1290,212],[1330,226]])pieza(tiembla(sm([[x-14,y-22],[x+14,y-22],[x+17,y+20],[x+2,y+26],[x-15,y+19]],true,3),1),{base:['#8a5236','#a0683f'][x&1],...CUERO,trama:.4,borde:3,tinta:1.8});
 // guías del pozo: por aquí baja la cesta
 for(const x of[240,420]){linea([[x,-10],[x,500]],13,1,'#1d120a',false);linea([[x,-10],[x,500]],8,1,'#7a5a34',false)}for(let y=30;y<470;y+=88){pieza(rec(232,y,196,11,1.4),{base:'#5a3d22',...MADERA,borde:3,tinta:2});linea([[244,y+10],[416,y+86]],3,.5,'#3a2614',false)}halo(330,20,220,'#ffe2a0',.45);
 // castillete de la mina
 for(const s of[-1,1]){linea([[590+s*92,506],[590+s*34,150]],16,1,'#1d120a',false);linea([[590+s*92,506],[590+s*34,150]],10,1,'#6a4826',false)}for(const[y,q]of[[230,46],[330,64],[430,82]])pieza(rec(590-q-8,y,q*2+16,13,1.4),{base:'#5a3d22',...MADERA,borde:3,tinta:2.1});rueda(590,140,46,16,'#8d6a34');linea([[590,170],[590,500]],3,1,'#2a1b0e',false);
 // casa de los Entonadores
 pieza(rec(1890,-20,340,520,2),{base:'#5d3c28',tex:[['veta',1],['mancha',.8],['chorro',.5],'grano'],trama:.3,borde:8,tinta:2.6});for(let i=1;i<6;i++)linea([[1890+i*56,-10],[1891+i*56,480]],1.5,.6);for(const x of[1950,2060])pliegues(x+20,30,86,130,4,'#8a5236');
 pieza(tiembla(sm([[2040,500],[2036,340],[2060,270],[2122,240],[2184,270],[2210,340],[2210,500]],true,5),1.4),{base:'#6a4826',tex:[['veta',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:6,tinta:2.7});pieza(tiembla(sm([[2058,500],[2054,346],[2076,288],[2124,260],[2170,288],[2194,346],[2194,500]],true,5),1),{base:'#140c06',tex:[],borde:0,tinta:2.2});
 // suelo: tablas a los lados y, en medio, cuero. Nadie se ha preguntado por qué.
 sueloAncho(0,w);
 pieza(tiembla(sm([[730,480],[900,470],[1240,466],[1620,470],[1850,480],[1880,560],[1862,660],[1890,740],[700,740],[726,650],[704,560]],true,8),2),{base:'#7a4630',...CUERO,vol:.3,trama:.35,borde:12,tinta:3,dentro(){for(const y of[486,520,566,626,690]){linea([[690,y+rr(-4,4)],[1000,y+rr(-7,7)],[1300,y+rr(-7,7)],[1600,y+rr(-7,7)],[1900,y+rr(-4,4)]],2,.5)}}});
 costura([[716,560],[748,610],[728,690]],'#d8bf8a',9);costura([[1872,560],[1846,620],[1868,700]],'#d8bf8a',9);costura([[900,640],[1040,652],[1210,640],[1360,656]],'#d8bf8a',8);costura([[1500,590],[1610,602],[1730,592]],'#d8bf8a',8);
 for(const[x,y,q,h]of[[1130,668,96,40],[1600,650,110,46],[820,556,76,30]])pieza(rec(x,y,q,h,2),{base:'#96603c',...CUERO,vol:.3,borde:4,tinta:2.1}),costura([[x+5,y+4],[x+q-5,y+4]],'#d8bf8a',4);
 // brocal de la mina
 pieza(eli(590,552,96,30,1.4),{base:'#6a4826',tex:[['mancha',1],['vetaH',.8],'grano'],vol:.5,borde:6,tinta:2.7});pieza(eli(590,548,74,20,1),{base:'#0c0704',tex:[],borde:0,tinta:2.2});for(const x of[572,606])linea([[x,532],[x-1,566]],5,1,'#7a5a34',false);for(const y of[540,554])linea([[572,y],[606,y]],4,1,'#7a5a34',false);
 // base de la gran palanca del viento
 pieza(rec(1930,560,120,24,1.6),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.4,borde:5,tinta:2.5});pieza(rec(1964,556,52,10,.8),{base:'#120a05',tex:[],borde:0,tinta:1.9});
 arco(74,500);acabar('plaza',()=>penumbraAncha(w))}
// Luces de la plaza, cuando vuelve el aire.
function fuellesLuces(){for(const[x,y]of[[826,300],[862,376],[1412,268],[1456,268],[1430,372],[1650,330]])ventana(x-14,y,30,42,true);for(const x of[866,1486])halo(x,450,80,'#ffb347',.4);
 for(const[a,b,k]of[[[920,240],[1066,150],30],[[1240,150],[1370,220],30],[[1520,240],[1640,280],24]]){const n=Math.round((b[0]-a[0])/26);for(let i=1;i<n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+k*4*t*(1-t)*.97;pieza(eli(x,y+10,6,7,.4),{base:['#ffcf6a','#e8793c','#7fb8a4','#f0e0b0'][i%4],tex:[],vol:.4,borde:1,tinta:1.5});halo(x,y+10,24,'#ffc868',.45)}}}
// La barriga, que sube y baja. Origen en el centro de la base.
function panza(){pieza(tiembla(sm([[-500,26],[-470,-22],[-330,-54],[-120,-68],[120,-68],[330,-54],[470,-22],[500,26],[260,40],[0,44],[-260,40]],true,7),1.6),{base:'#8a5236',...CUERO,vol:.45,trama:.35,borde:9,tinta:2.8,dentro(){for(let i=0;i<5;i++)linea([[-500+i*24,14-i*13],[-200,-6-i*14],[200,-6-i*14],[500-i*24,14-i*13]],2,.45)}});costura([[-420,4],[-200,-16],[0,-20]],'#d8bf8a',7);pieza(rec(210,-34,92,40,2),{base:'#a0683f',...CUERO,vol:.3,borde:4,tinta:2.1});costura([[214,-30],[298,-30]],'#d8bf8a',4);for(const[x,y,w,h,q]of[[-330,-16,84,38,'#4f8a8c'],[392,-8,60,34,'#7a4a7a']])en(x,y,1,()=>parcheColor(w,h,q))}
// Vía de los carros, siete sitios separados 120. Origen en el centro.
function via(){for(let i=0;i<22;i++)pieza(rec(-424+i*40,-7,17,20,1.2),{base:'#4d3420',...MADERA,borde:3,tinta:1.9});for(const y of[-7,6]){linea([[-440,y],[440,y]],7,1,'#1a0f07',false);linea([[-440,y],[440,y]],3.6,1,'#9a8458',false)}for(const s of[-1,1])pieza(tiembla(lin([[s*438,10],[s*438,-34],[s*456,-34],[s*462,10]]),.8),{base:'#7a3a24',...MADERA,vol:.3,borde:4,tinta:2.3})}
// Carro de carbón. Origen entre las ruedas.
function carro(){for(const x of[-28,28]){pieza(eli(x,-12,14,14,.6),{base:'#5c5648',tex:[['oxido',1],'grano'],vol:.8,borde:3,tinta:2.1});remache(x,-12,3)}for(let i=0;i<10;i++)pieza(eli(rr(-38,38),-84-rr(0,8),rr(8,14),rr(6,10),1),{base:'#221813',tex:['grano'],vol:.7,borde:2,tinta:1.5});
 pieza(tiembla(lin([[-54,-84],[54,-84],[42,-22],[-42,-22]]),1.2),{base:'#6b5b42',tex:[['oxido',1],['mancha',.8],'grano'],vol:.5,trama:.4,borde:6,tinta:2.6});pieza(rec(-58,-90,116,11,1),{base:'#8b6a35',tex:[['oxido',1]],vol:.3,borde:3,tinta:2.1});for(const x of[-44,-15,15,44])remache(x,-84,2.6);for(const x of[-22,0,22])linea([[x*1.4,-78],[x,-26]],1.8,.6)}
// Losa que se hunde al pisarla. Origen en el centro.
const losa=on=>()=>{pieza(rec(-46,-9,92,18,1),{base:on?'#d8a43c':'#7c7258',tex:[['oxido',on?.3:.8],['mancha',.6],'grano'],vol:.5,borde:4,tinta:2.4});for(const x of[-34,34])remache(x,0,3);linea([[-14,0],[14,0]],3,.9,on?'#6a4210':'#2a1b0e')};
// Grieta en la que cabe una cuña, y la cuña. Origen en el centro.
function grieta(){pieza(tiembla(lin([[-15,-12],[15,-14],[10,13],[-11,14]]),1),{base:'#120a05',tex:[],borde:0,tinta:2.2});for(const s of[-1,1])linea([[s*15,-10],[s*23,-15],[s*28,-9]],2)}
function cuna(){pieza(tiembla(lin([[-26,6],[26,6],[20,-46],[-20,-46]]),1),{base:'#b0522c',tex:[['vetaH',1],['mancha',.6],'grano'],vol:.5,trama:.35,borde:4,tinta:2.5});pieza(rec(-24,-54,48,13,1),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:3,tinta:2.1})}
// Bulto redondo que asoma en el suelo y ronca. Origen en la base.
function nariz(){pieza(tiembla(sm([[-116,8],[-104,-40],[-52,-84],[10,-94],[66,-78],[108,-34],[118,8]],true,6),1.6),{base:'#96603c',...CUERO,vol:.95,trama:.4,borde:9,tinta:2.9});for(const x of[-30,38]){pieza(eli(x,-24,17,12,.8),{base:'#1a0d06',tex:[],borde:0,tinta:2.3});linea([[x-20,-38],[x,-42],[x+18,-37]],2.4,.8)}costura([[-88,-30],[-60,-60],[-20,-76]],'#d8bf8a',6);linea([[-6,-66],[4,-48],[14,-66]],2,.6)}
// Solapa de cuero que cierra la puerta. Origen arriba, en el centro.
function solapa(){pieza(tiembla(sm([[-72,0],[0,-14],[72,0],[76,130],[70,236],[24,228],[-20,240],[-72,232],[-76,120]],true,6),1.4),{base:'#7a4630',...CUERO,vol:.5,trama:.4,borde:7,tinta:2.7});for(const x of[-40,2,44])linea([[x,8],[x+4,110],[x-3,222]],2.2,.6);costura([[-60,60],[0,66],[62,60]],'#d8bf8a',7);for(const x of[-60,-20,20,60])remache(x,4,4)}
// Palanca grande, con puño de cuero. Origen en el eje.
function palancon(){linea([[0,6],[0,-150]],15,1,'#1a0f07',false);linea([[0,6],[0,-150]],9.5,1,'#a08850',false);pieza(rec(-15,-196,30,54,1.4),{base:'#8c2a1a',...CUERO,cil:.7,borde:4,tinta:2.4});pieza(eli(0,-200,20,18,.8),{base:'#a5823f',tex:[['oxido',.8]],vol:.9,borde:4,tinta:2.4})}
// Lo que ha ido dejando en su piel quien vive encima: remiendos de mil telas, musgo, macetas y dibujos de tiza.
function vecindario(casas){
 for(const[x,y,w,h,q,g]of[[-306,-196,74,64,'#4f8a8c',-.3],[-190,-63,104,48,'#c99a3c',.03],[292,-196,66,80,'#7a4a7a',.25],[252,-66,86,48,'#4f8a8c',-.06],[22,-352,80,44,'#c9704f',.05],[-104,-372,50,40,'#8a9a5a',-.12],[356,-112,44,42,'#c99a3c',.12],[-334,-84,54,50,'#7a4a7a',-.1]])en(x,y,1,()=>parcheColor(w,h,q),g);
 for(const[x,y,g]of[[-356,-268,-1],[-282,-352,-.72],[-176,-414,-.34],[132,-428,.24],[262,-378,.62],[338,-292,.98]])en(x,y,1,()=>{musgo(-44,0,88,'#7a8a4a');mata('#8a9a4a',6,18)},g);
 for(let i=0;i<46;i++){const x=rr(-340,340),y=rr(-330,-30);if(Math.abs(x)>90||y>-120||y<-240)punto(x,y,rr(1.4,3.4),'rgba(70,34,18,.55)')}
 en(-20,-436,.74,()=>helecho('#7a8a4a',8,56));en(180,-414,.8,()=>helecho('#94944c',7,50),.3);
 if(!casas)return;
 // escala para subir a casa, y la repisa donde se seca el sol
 const alto=[-300,-366],bajo=[-388,-6],lado=(t,d)=>[bajo[0]+(alto[0]-bajo[0])*t+d,bajo[1]+(alto[1]-bajo[1])*t];
 for(const[g,q]of[[8,'#1f1108'],[4.6,'#9a7040']]){for(let i=1;i<12;i++)linea([lado(i/12,-15),lado(i/12,15)],g,1,q,false);for(const d of[-15,15])linea([lado(0,d),lado(1,d)],g+1,1,q,false)}
 pieza(rec(286,-268,96,11,1.4),{base:'#7a5530',tex:[['vetaH',1]],borde:3,tinta:2.2});for(const[x,q]of[[306,'#d8607a'],[334,'#f0c878'],[362,'#e08a8a']])en(x,-268,.6,()=>maceta(conFlores(q,4),'#2f8a8c'));
 en(-262,-10,.62,()=>tiza('#e8dfc4'))}
// Bostezo, incorporado al fondo de la plaza y con casas sobre los hombros. Origen en la base.
// Con las casas a la espalda si se queda de pulmón, o solo con sus tubos si se marcha.
const bostezoAlzado=(casas=true)=>()=>{sombra(0,4,420,26,.6);
 for(const s of[-1,1]){pieza(tiembla(sm([[s*250,0],[s*330,-20],[s*420,-120],[s*410,-190],[s*340,-210],[s*270,-140]],true,6),1.6),{base:'#7a4630',...CUERO,vol:.8,trama:.4,borde:9,tinta:2.8})}
 pieza(tiembla(sm([[-380,0],[-400,-130],[-350,-280],[-230,-390],[-70,-436],[90,-434],[240,-386],[350,-276],[400,-130],[380,0]],true,8),2.2),{base:'#8a5236',...CUERO,vol:.8,trama:.4,borde:14,tinta:3.2,dentro(){for(let i=0;i<6;i++)linea([[-420+i*22,-14-i*8],[-160,-30-i*24],[160,-30-i*24],[420-i*22,-14-i*8]],3,.5)}});
 costura([[-330,-150],[-270,-240],[-190,-310]],'#d8bf8a',9);costura([[180,-40],[250,-52],[330,-44]],'#d8bf8a',9);pieza(rec(-250,-92,120,58,2),{base:'#a0683f',...CUERO,vol:.3,borde:5,tinta:2.3});
 // casas y tubos a cuestas
 if(casas){for(const[x,y,w,h,n]of[[-236,-498,92,120,4],[232,-486,100,112,4]])casaFuelle(x,y,w,h,n,x<0?'#5f8272':'#a05e66');for(const[x,y]of[[-248,-450],[222,-440]])ventana(x,y,22,30,true)}
 for(const[x,y,w]of[[-110,-520,30],[-54,-556,36],[8,-572,40],[70,-552,36],[126,-516,30]])tubo(x,w,y,-408,{base:'#8f7236',tex:[['oxido',.7],['verdin',.6],'grano'],cil:.95,trama:.25,m:.7,boca:y+76,t:2});
 vecindario(casas);
 // cara: ojos abiertos, nariz y una sonrisa larga
 for(const s of[-1,1]){pieza(eli(s*128,-250,52,46,1.2),{base:'#d8b080',...CUERO,vol:.5,borde:5,tinta:2.7});pieza(eli(s*128,-246,36,31,.8),{base:'#f4e6bc',tex:[],vol:.3,borde:4,tinta:2.3});punto(s*124,-242,13);punto(s*120-4,-248,4,'#fff6dc');linea([[s*78,-300],[s*128,-316],[s*184,-292]],8,1,'#3a2014')}
 pieza(tiembla(sm([[-74,-160],[-62,-208],[0,-232],[62,-208],[74,-160],[0,-142]],true,5),1.2),{base:'#96603c',...CUERO,vol:.95,trama:.35,borde:7,tinta:2.7});for(const x of[-24,24])pieza(eli(x,-170,13,9,.6),{base:'#1a0d06',tex:[],borde:0,tinta:2.1});
 linea([[-170,-128],[-90,-96],[0,-86],[90,-96],[170,-128]],7,1,'#3a1a10');for(const x of[-60,40])pieza(tiembla(lin([[x,-93],[x+22,-90],[x+12,-70]]),.7),{base:'#e8d8ac',tex:[],borde:1,tinta:1.9})};
// El hueco que deja en la plaza, con un puente de cuerda. Origen en el centro del suelo.
function huecoPlaza(){pieza(tiembla(sm([[-470,-34],[-300,-58],[0,-66],[300,-58],[470,-34],[510,40],[480,96],[250,120],[0,126],[-250,120],[-480,96],[-510,40]],true,8),2),{base:'#0e0806',tex:[],borde:0,tinta:3.4,dentro(){const g=c.createLinearGradient(0,-60,0,120);g.addColorStop(0,'rgba(120,80,44,.6)');g.addColorStop(.35,'rgba(40,24,14,.4)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-520,-70,1040,200);for(let i=0;i<9;i++)linea([[-420+i*104,-50],[-400+i*100,20+i%3*20]],4,.6,'#5e452a')}});
 for(let i=0;i<33;i++){const x=-512+i*32,y=66+Math.sin(i/32*3.14)*20;pieza(rec(x-13,y,27,42,1.6),{base:['#8a6134','#7d5730','#93683a'][i%3],...MADERA,vol:.2,borde:4,tinta:2.1})}for(const d of[0,40])linea([[-520,66+d],[-260,82+d],[0,88+d],[260,82+d],[520,66+d]],4,1,'#c9ac6a')}
