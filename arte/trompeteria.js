// Barrio de La Trompetería: la muralla de fuera, el patio de armas, la banda, el palomar, la fundición, la
// torre de señales y el bastión. Chapa remachada, ladrillo y latón, con la luz que entra del mundo de fuera.
const LATON={tex:[['oxido',.7],['verdin',.6],'grano']};
// Pared de chapas remachadas.
function chapas(x0,x1,y0,y1,w,h,cols){pieza(rec(x0,y0,x1-x0,y1-y0,1),{base:'#1c140e',tex:[],borde:0,tinta:0});c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();for(let y=y0,f=0;y<y1;y+=h,f++)for(let x=x0-(f%2)*w/2;x<x1;x+=w){pieza(rec(x+1,y+1,w-2,h-2,1.4),{base:cols[R()*cols.length|0],tex:[['oxido',.75],['mancha',.8],['chorro',.7],'grano'],trama:.22,borde:7,bb:5,tinta:1.7});for(const[a,b]of[[9,9],[w-9,9],[9,h-9],[w-9,h-9]])remache(x+a,y+b,2.2)}c.restore()}
// Pared de ladrillo, con las hiladas a la vista.
function ladrillos(x0,x1,y0,y1,cols,w=46,h=20){pieza(rec(x0,y0,x1-x0,y1-y0,1),{base:'#3c2018',tex:['mancha'],borde:0,tinta:0});c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();for(let y=y0,f=0;y<y1;y+=h,f++)for(let x=x0-(f%2)*w/2;x<x1;x+=w)if(R()>.02)pieza(rec(x+1.2,y+1.2,w-2.4,h-2.4,1.1),{base:cols[R()*cols.length|0],tex:[['mancha',.9],'grano'],borde:2.4,bb:2,tinta:.9});c.restore()}
// Boca de trompeta que mira de frente. r: radio.
function pabellon(x,y,r,base='#b98d40'){pieza(eli(x,y,r,r*.94,1.2),{base,...LATON,vol:.75,trama:.3,borde:5,tinta:2.7});pieza(eli(x,y,r*.84,r*.78,.8),{base:'#8c6428',...LATON,vol:.3,borde:4,tinta:1.7});
 pieza(eli(x+r*.02,y+r*.03,r*.62,r*.57,.7),{base:'#1c1008',tex:[],borde:0,tinta:2.2,dentro(){const g=c.createRadialGradient(x+r*.1,y+r*.12,r*.05,x,y,r*.62);g.addColorStop(0,'#0a0503');g.addColorStop(.55,'#24140a');g.addColorStop(1,'#6a4a20');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}});
 c.save();c.globalAlpha=.55;c.strokeStyle='#ffe9b0';c.lineWidth=2.2;c.beginPath();c.ellipse(x,y,r*.93,r*.87,0,3.5,4.9);c.stroke();c.restore()}
// Trompeta larga, vista de lado. Sale de (x, y) hacia el ángulo a. l: largo; r: radio de la boca.
function trompetaLarga(x,y,a,l,r,base='#b98d40'){c.save();c.translate(x,y);c.rotate(a);const g=r*.2;pieza(tiembla(sm([[0,-g],[l*.55,-g*1.3],[l*.8,-r*.42],[l*.94,-r*.8],[l,-r],[l*1.015,0],[l,r],[l*.94,r*.8],[l*.8,r*.42],[l*.55,g*1.3],[0,g]],true,5),.9),{base,...LATON,borde:4,tinta:2.4,dentro(){const q=c.createLinearGradient(0,-r,0,r);q.addColorStop(0,'rgba(20,10,4,.4)');q.addColorStop(.32,'rgba(255,232,170,.5)');q.addColorStop(.6,'rgba(60,30,10,.1)');q.addColorStop(1,'rgba(10,5,2,.75)');c.fillStyle=q;c.fillRect(0,-r,l*1.1,2*r)}});
 pieza(eli(l,0,r*.24,r,.6),{base:'#1c1008',tex:[],borde:0,tinta:2.3});for(const t of[.16,.42])pieza(rec(l*t-5,-g*1.6,10,g*3.2,.7),{base:'#8b6a35',...LATON,borde:2,tinta:1.6});c.restore()}
// Banderola larga que cuelga de una vara.
function banderola(x,y,w,l,col,signo){linea([[x-w/2-8,y],[x+w/2+8,y]],4.4,1,'#2a1b0e',false);for(const s of[-1,1])punto(x+s*(w/2+9),y,4,'#b08a4e');
 pieza(tiembla(sm([[x-w/2,y+2],[x+w/2,y+2],[x+w/2+3,y+l*.5],[x+w/2-2,y+l],[x,y+l-w*.45],[x-w/2+2,y+l],[x-w/2-3,y+l*.5]],true,6),1.2),{base:col,tex:[['cuero',.8],['mancha',.8],'grano'],trama:.35,borde:5,tinta:2,dentro(){for(let i=0;i<4;i++){const q=x-w/2+w*(i+.5)/4;linea([[q,y+4],[q+3,y+l*.5],[q-2,y+l]],1.6,.4)}}});
 if(signo)en(x,y+l*.4,w/60,signo)}
const signoNota=()=>{punto(-8,12,8,'#e8d6a0');linea([[-1,12],[-1,-18],[14,-12]],4,1,'#e8d6a0',false)};
const signoTrompeta=()=>{linea([[-20,8],[4,0]],6,1,'#e8d6a0',false);c.fillStyle='#e8d6a0';c.beginPath();c.moveTo(2,2);c.lineTo(20,-16);c.lineTo(24,10);c.fill()};
// Rosetón de fuera: el sol de esta gente. Origen en el centro.
function roseton(r=150,al=1){halo(0,0,r*3,'#ffe6b0',.8*al);pieza(eli(0,0,r*1.1,r*1.1,2),{base:'#3a3446',tex:[['mancha',.8]],vol:.4,borde:5,tinta:2.2});const cs=['#e8a04a','#6aa8c8','#c95a4a','#e8d080','#7a9a5a','#9a7ab0'];
 for(let k=0;k<12;k++){const a=k/12*6.2832;for(const[d,e,l,q]of[[.76,.17,.2,0],[.44,.1,.17,3]]){c.save();c.rotate(a+(q?.26:0));const p=tiembla(sm([[r*(d-l),0],[r*d,-r*e],[r*(d+l*.9),0],[r*d,r*e]],true,5),.8);c.fillStyle=cs[(k+q)%6];c.fill(P(p));tinta(p,2,true,.9,'#241c2c');c.restore()}}
 pieza(eli(0,0,r*.2,r*.2,1),{base:'#ffe9a8',tex:[],borde:0,tinta:2.4});halo(0,0,r*1.25,'#ffe9b8',.6*al)}
// Rayos de sol con polvo. De (x, y) hacia abajo.
function rayosSol(x,y,ds,al=.16){c.save();c.globalCompositeOperation='screen';for(const[a,b,d,l]of ds){const g=c.createLinearGradient(x,y,x+d,y+l);g.addColorStop(0,`rgba(255,232,176,${al})`);g.addColorStop(1,'rgba(255,232,176,0)');c.fillStyle=g;c.beginPath();c.moveTo(x+a,y);c.lineTo(x+b,y);c.lineTo(x+d+(b-a)*1.9,y+l);c.lineTo(x+d-(b-a)*.9,y+l);c.fill()}c.restore()}

/* ---------- La muralla, por fuera ---------- */
const PASO_MURALLA=127.5,SITIO_MURALLA=i=>130+i*PASO_MURALLA;
function fondoMuralla(){
 // el vacío: muy abajo, las losas de fuera
 {const g=c.createLinearGradient(0,560,0,H);g.addColorStop(0,'#39475a');g.addColorStop(1,'#8fa6b8');c.fillStyle=g;c.fillRect(0,540,W,H-540)}for(let f=0;f<6;f++){const y=640+f*f*3.4+f*2,h=3+f*5;for(let i=0;i<40;i++)if((i+f)%2){const k=.5+f*.14,x=640+(i-20)*46*k;c.fillStyle=`rgba(40,50,70,${.24+f*.05})`;c.beginPath();c.moveTo(x,y);c.lineTo(x+46*k,y);c.lineTo(640+(i-19)*46*(k+.14),y+h);c.lineTo(640+(i-20)*46*(k+.14),y+h);c.fill()}}
 // la fachada
 chapas(-10,1300,-10,556,160,95,['#7a6a48','#6f6246','#80704c','#73664c']);
 // tubos de adorno, detrás de la reja
 for(const[x,w]of[[236,46],[290,56],[352,64],[422,56],[482,46],[798,46],[854,56],[918,64],[988,56],[1046,46]])tubo(x,w,-20,330,{base:'#a5823f',...LATON,cil:1,trama:.28,m:.6,t:1.8,boca:236+Math.abs(x-640)*.08});
 pieza(rec(196,322,888,26,1.6),{base:'#6a4a2a',...MADERA,vol:.3,borde:5,tinta:2.4});for(let x=214;x<1080;x+=36)remache(x,335,3);
 // el conducto que las une a todas
 for(const i of[1,2,3,5,6,7])cano(SITIO_MURALLA(i),392,SITIO_MURALLA(i),470,30,'#a08038');
 cano(196,392,1084,392,38,'#a5823f');for(const i of[1,2,3,4,5,6,7])pieza(rec(SITIO_MURALLA(i)-27,366,54,52,1.4),{base:'#8b6a35',...LATON,vol:.5,borde:4,tinta:2.3}),remache(SITIO_MURALLA(i)-18,376,2.4),remache(SITIO_MURALLA(i)+18,376,2.4),remache(SITIO_MURALLA(i)-18,408,2.4),remache(SITIO_MURALLA(i)+18,408,2.4);
 // garitas: la de en medio y las torres de los lados
 const garita=(x,w)=>{pieza(rec(x-w/2,250,w,320,1.6),{base:'#d0bc8c',tex:[['veta',.8],['mancha',.8],'grano'],trama:.2,borde:7,tinta:2.5,dentro(){for(let k=-6;k<12;k++){c.save();c.globalAlpha=.85;c.fillStyle='#9a3a2c';c.beginPath();const y=250+k*46;c.moveTo(x-w,y);c.lineTo(x+w,y-w*.7);c.lineTo(x+w,y-w*.7+23);c.lineTo(x-w,y+23);c.fill();c.restore()}const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'rgba(20,10,4,.5)');g.addColorStop(.3,'rgba(255,230,180,.2)');g.addColorStop(1,'rgba(10,5,2,.6)');c.fillStyle=g;c.fillRect(x-w/2,250,w,320)}});
  pieza(tiembla(sm([[x-w*.33,570],[x-w*.33,410],[x-w*.2,356],[x,340],[x+w*.2,356],[x+w*.33,410],[x+w*.33,570]],true,6),1.2),{base:'#171018',tex:[],borde:0,tinta:2.5});
  pieza(tiembla(lin([[x-w*.62,256],[x-w*.4,206],[x,168],[x+w*.4,206],[x+w*.62,256]]),1.4),{base:'#4f6a80',tex:[['vetaH',.8],['chorro',.7],'grano'],vol:.4,trama:.35,borde:6,tinta:2.6});linea([[x,170],[x,128]],4,1,'#2a1b0e',false);punto(x,126,6,'#d8a43c')};
 garita(640,150);
 for(const[x,s]of[[60,1],[1220,-1]]){pieza(rec(x-74,-10,148,580,2),{base:'#8a5a44',tex:[['mancha',1],['chorro',.6],'grano'],cil:.5,trama:.3,borde:9,tinta:2.8,dentro(){for(let y=0,f=0;y<570;y+=26,f++){linea([[x-80,y],[x+80,y+rr(-1,1)]],1.4,.5,undefined,false);for(let k=0;k<4;k++)linea([[x-74+k*44+(f%2)*22,y],[x-74+k*44+(f%2)*22,y+26]],1.2,.45,undefined,false)}}});pieza(rec(x-84,232,168,24,1.6),{base:'#6a4a2a',...MADERA,vol:.3,borde:5,tinta:2.3});for(const y of[60,150])ventana(x-15,y,30,50,true)}
 // la cornisa por la que se anda
 pieza(rec(-20,556,1320,86,2),{base:'#6b5436',...MADERA,trama:.25,borde:6,tinta:2.6});for(const y of[575,598,624])linea([[0,y],[400,y+2],[900,y-2],[1280,y]],1.8,.75);for(let x=30;x<1280;x+=84)linea([[x+rr(-14,14),558+(x%3)*16],[x+rr(-14,14),576+(x%3)*18]],1.5,.7);
 pieza(rec(-20,636,1320,16,1.6),{base:'#8b6a35',...LATON,vol:.3,borde:4,tinta:2.4});for(let x=20;x<1290;x+=62)remache(x,644,2.8);
 for(let x=90;x<1280;x+=220){pieza(tiembla(lin([[x-9,650],[x+9,650],[x+9,694],[x-34,694],[x-9,676]]),1.2),{base:'#5a3d22',...MADERA,borde:3,tinta:2.1})}
 arco(60,560);arco(1220,560);
 acabar('muralla')}

/* ---------- El patio de armas ---------- */
const ANCHO_PATIO=1920;
// Lo que asoma por encima de los muros: tejados de chapa, trompetas al cielo y, detrás, la luz de fuera.
function fondoPatioLejos(){const w=1600,bruma=(col,a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},${b})`);c.fillStyle=g;c.fillRect(0,-10,w,H+400)};{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5f7f9c');g.addColorStop(.3,'#c0b48c');g.addColorStop(1,'#7a6448');c.fillStyle=g;c.fillRect(0,0,w,H)}
 // pilares colosales, desvaídos: la sala donde cabe el órgano
 for(const[x,q]of[[60,120],[430,100],[1190,104],[1540,130]]){pieza(rec(x-q/2,-20,q,760,2),{base:'#93a0a4',tex:[['mancha',.5],['chorro',.4]],cil:.5,borde:3,tinta:1.2,ta:.4});pieza(rec(x-q*.65,-20,q*1.3,30,2),{base:'#9aa6a8',tex:['mancha'],borde:3,tinta:1.1,ta:.4})}
 c.save();c.translate(0,-166);en(812,262,1,()=>roseton(120));rayosSol(812,300,[[-60,-20,-420,470],[-10,40,-90,480],[60,110,300,470]],.22);bruma('216,205,164',.1,.34);
 for(const[x,l,a,r]of[[120,210,-1.05,46],[300,250,-1.3,52],[560,190,-1.15,42],[1040,220,-1.95,48],[1280,260,-1.8,54],[1460,200,-2.05,44]])trompetaLarga(x,480,a,l,r,'#b99a58');
 for(const[x,q,y]of[[30,150,360],[230,130,392],[420,170,346],[640,120,400],[980,150,372],[1160,120,396],[1360,170,352],[1560,140,384]]){pieza(rec(x-q/2,y,q,180,2),{base:'#8c6a58',tex:[['mancha',.9],['chorro',.5]],trama:.2,borde:5,tinta:1.7});pieza(tiembla(lin([[x-q*.58,y+4],[x-q*.3,y-40],[x+q*.3,y-42],[x+q*.58,y+4]]),1.5),{base:'#5f7484',tex:[['chorro',.8],['oxido',.5]],trama:.2,borde:4,tinta:1.7});for(const d of[-.24,.2])ventana(x+d*q-9,y+34,18,30,R()<.6)}
 c.restore();bruma('205,184,138',.05,.3);acabar('patioLejos',()=>{})}
function fondoPatio(){const w=ANCHO_PATIO;
 // muro del cuartel: ladrillo bajo, con almenas
 ladrillos(-10,1240,236,500,['#8c4e3a','#7f4432','#96563f','#86493a']);ladrillos(1500,1940,120,500,['#8c4e3a','#7f4432','#96563f','#86493a']);
 for(let x=0;x<1230;x+=92)pieza(rec(x,198,54,44,1.6),{base:'#96705a',tex:[['mancha',1],['chorro',.6],'grano'],trama:.25,borde:5,tinta:2.2});pieza(rec(-10,234,1252,16,1.6),{base:'#6a5038',...MADERA,borde:4,tinta:2.1});
 for(let x=1500;x<1920;x+=92)pieza(rec(x,82,54,44,1.6),{base:'#96705a',tex:[['mancha',1],['chorro',.6],'grano'],trama:.25,borde:5,tinta:2.2});pieza(rec(1490,118,440,16,1.6),{base:'#6a5038',...MADERA,borde:4,tinta:2.1});
 // tramo de muro del bastión, el agrietado: lo que se verá caer
 ladrillos(1240,1500,150,500,['#7c6a5c','#70604f','#867364'],52,24);for(const x of[1240,1500])pieza(rec(x-13,130,26,372,1.8),{base:'#6d5a48',tex:[['mancha',1],['chorro',.7],'grano'],cil:.4,borde:5,tinta:2.5});pieza(rec(1222,136,296,18,1.6),{base:'#6a5038',...MADERA,borde:4,tinta:2.1});
 // barracones: cajas de juguetes puestas de pie
 for(const[x,b]of[[250,'#3f6a80'],[404,'#a5763a'],[1010,'#3f6a80'],[1156,'#7a4a5a']]){pieza(rec(x-62,286,124,206,2),{base:b,tex:[['veta',1],['mancha',.8],'grano'],trama:.3,borde:7,tinta:2.6});pieza(rec(x-48,302,96,186,1.6),{base:'#1a1016',tex:[],borde:0,tinta:2.2});for(const y of[362,424])pieza(rec(x-48,y,96,9,1),{base:'#5a3d22',...MADERA,borde:2,tinta:1.7});pieza(tiembla(lin([[x-74,288],[x-56,262],[x+56,260],[x+74,288]]),1.4),{base:'#8b6a35',...LATON,borde:4,tinta:2.2})}
 // quiosco de la música y escalera de caracol a la banda
 pieza(rec(556,-10,320,510,2),{base:'#7a4a44',tex:[['veta',1],['mancha',.8],['chorro',.6],'grano'],trama:.3,borde:9,tinta:2.7});for(let i=1;i<6;i++)linea([[556+i*54,0],[557+i*54,490]],1.5,.5);
 pieza(tiembla(sm([[624,500],[622,330],[650,268],[716,238],[782,268],[810,330],[808,500]],true,6),1.4),{base:'#a5823f',...LATON,vol:.4,trama:.3,borde:6,tinta:2.6});pieza(tiembla(sm([[644,500],[642,338],[664,288],[716,260],[768,288],[790,338],[788,500]],true,6),1.1),{base:'#170d10',tex:[],borde:0,tinta:2.3,dentro(){halo(716,330,130,'#ffb866',.5)}});
 for(let i=0;i<8;i++){const y=488-i*27,a=i*.8,q=62-i*2.6;pieza(rec(716-q+Math.sin(a)*8,y,q*2,11,1.2),{base:'#8a6236',...MADERA,borde:3,tinta:2})}linea([[716,494],[716,268]],7,1,'#2a1b0e',false);linea([[716,494],[716,268]],3.6,1,'#a5823f',false);
 en(716,150,2.1,()=>trompeta(null,'#c09a48'));pieza(rec(620,196,192,34,1.6),{base:'#8c3226',...MADERA,vol:.3,borde:5,tinta:2.3});for(const[x,g]of[[660,0],[696,.2],[732,-.1],[768,.15]])en(x,213,.62,signoNota,g);
 // puerta de la fundición
 pieza(tiembla(sm([[1634,500],[1630,300],[1664,222],[1746,184],[1828,222],[1862,300],[1858,500]],true,7),1.6),{base:'#6a6a64',tex:[['oxido',.9],['mancha',.9],'grano'],vol:.4,trama:.35,borde:8,tinta:2.8});for(let i=0;i<13;i++){const a=3.14159+i/12*3.14159;remache(1746+Math.cos(a)*103,302+Math.sin(a)*100,3.6)}for(const y of[340,390,440])for(const x of[1643,1849])remache(x,y,3.6);
 pieza(tiembla(sm([[1658,500],[1654,306],[1682,244],[1746,212],[1810,244],[1838,306],[1834,500]],true,7),1.1),{base:'#150b0a',tex:[],borde:0,tinta:2.4,dentro(){halo(1746,470,190,'#ff8a3a',.6)}});
 for(const[x,h]of[[1580,190],[1910,170]])tubo(x,40,-20,h,{base:'#6a5a44',tex:[['oxido',1],'grano'],cil:.9,m:.8});
 sueloAncho(0,w);
 // losas pintadas para que cada soldado sepa cuál es la suya
 for(let i=0;i<7;i++){const x=330+i*82;c.save();c.globalAlpha=.5;linea([[x-26,530],[x+24,530],[x+30,556],[x-32,556],[x-26,530]],2.4,.9,'#e0cfa0',false);c.restore()}
 arco(74,500);acabar('patio',()=>penumbraAncha(w))}

/* ---------- La banda ---------- */
function fondoBanda(){
 pieza(rec(-10,-10,1300,512,2),{base:'#7a4a34',tex:[['veta',1],['mancha',.9],['chorro',.4],'grano'],trama:.25,borde:0,tinta:0});for(let i=0;i<23;i++)linea([[i*58,-10],[i*58+rr(-2,2),490]],1.7,.6,undefined,false);
 // concha de la orquesta: gajos de madera que abren hacia arriba
 for(let i=0;i<9;i++){const a=3.14159+(i)/9*3.14159,b=3.14159+(i+1)/9*3.14159,p=(q,t)=>[640+Math.cos(t)*q*1.16,512+Math.sin(t)*q];pieza(tiembla(lin([p(470,a),p(484,(a+b)/2),p(470,b),p(150,b),p(150,a)]),1.6),{base:['#b07a42','#9c6a38'][i%2],...MADERA,trama:.25,borde:9,tinta:2.4});const[x,y]=p(480,a);remache(x,y,4)}
 pieza(eli(640,512,176,150,2),{base:'#3a1c20',tex:['mancha','cuero'],borde:9,tinta:2.6});halo(640,430,300,'#ffcf86',.38);
 // telones recogidos
 for(const s of[-1,1]){const x=640+s*560;pieza(tiembla(sm([[x-s*92,-20],[x+s*90,-20],[x+s*86,500],[x+s*6,504],[x-s*6,330],[x-s*52,210],[x-s*96,90]],true,7),1.6),{base:'#8c2c3c',tex:[['cuero',1],['mancha',.8],'grano'],trama:.35,borde:10,tinta:2.8,dentro(){for(let i=0;i<8;i++){const q=x-s*84+s*i*24;linea([[q,-20],[q+s*14,120],[x+s*(18+i*8),300],[x+s*(22+i*9),500]],3.4,.5,'#3a0c18')}}});pieza(rec(x-34,300,76,17,1.4),{base:'#d0a04a',...LATON,borde:3,tinta:2.1});for(let i=0;i<6;i++)linea([[x-26+i*12,317],[x-26+i*12,342]],3,1,'#d0a04a')}
 pieza(rec(-10,-10,1300,38,2),{base:'#8c2c3c',tex:['cuero','mancha'],trama:.3,borde:6,tinta:2.4});for(let i=0;i<33;i++)linea([[i*40+6,26],[i*40+6,44]],4,1,'#d0a04a');
 suelo();
 // tarima
 pieza(tiembla(lin([[206,500],[1074,500],[1118,546],[162,546]]),1.6),{base:'#8a5a32',...MADERA,trama:.25,borde:7,tinta:2.6});pieza(rec(162,546,956,22,1.4),{base:'#5a3420',...MADERA,borde:4,tinta:2.3});for(let i=0;i<14;i++)linea([[206+i*66.8,501],[162+i*73.5,546]],1.4,.6);
 for(let i=0;i<8;i++){const x=196+i*126;pieza(eli(x,558,10,6,.6),{base:'#d8a43c',...LATON,vol:.6,borde:2,tinta:1.7});halo(x,536,54,'#ffd58a',.22)}
 arco(74,500);
 // escala al palomar
 for(const x of[1128,1190]){linea([[x,-10],[x,508]],12,1,'#1d120a',false);linea([[x,-10],[x,508]],7.4,1,'#9a7040',false)}for(let y=30;y<500;y+=42)linea([[1126,y],[1192,y+rr(-2,2)]],7,1,'#7a5530',false);
 acabar('banda')}

/* ---------- El palomar ---------- */
const HUECOS=[0,1,2,3,4,5,6,7,8].map(i=>[420+i%3*200,150+(i/3|0)*138]),TUBOS_PALOMAR=[[0,1],[0,4],[0,3],[1,2],[1,4],[2,4],[3,7],[3,6],[4,7],[5,8],[5,7],[6,7],[7,8]];
function fondoPalomar(){
 pieza(rec(-10,-10,1300,512,2),{base:'#c9bf9c',tex:[['veta',1],['mancha',.9],['chorro',.7],'grano'],trama:.2,borde:0,tinta:0});for(let i=0;i<18;i++)linea([[i*76,-10],[i*76+rr(-3,3),490]],2,.65,undefined,false);
 // vigas y tejado a dos aguas
 for(const s of[-1,1])pieza(tiembla(lin([[640,-60],[640+s*700,150],[640+s*700,196],[640,-14]]),1.5),{base:'#7a5a3a',...MADERA,trama:.3,borde:7,tinta:2.6});
 for(const x of[250,1030])pieza(rec(x-15,60,30,440,1.6),{base:'#7a5a3a',tex:[['veta',1],['mancha',.8],'grano'],cil:.4,borde:6,tinta:2.5});
 // la torre por dentro: el tablero de los nidos, con sus tubos
 pieza(rec(300,70,680,424,2.4),{base:'#a8895c',tex:[['veta',1],['mancha',1],'grano'],trama:.25,borde:12,tinta:3});
 const f=k=>[HUECOS[k][0],HUECOS[k][1]];for(const[a,b]of TUBOS_PALOMAR){const[x0,y0]=f(a),[x1,y1]=f(b);cano(x0,y0,x1,y1,34,'#8fa4a0');const l=Math.hypot(x1-x0,y1-y0),t=74/l;for(const q of[t,1-t]){c.save();c.translate(x0+(x1-x0)*q,y0+(y1-y0)*q);c.rotate(Math.atan2(y1-y0,x1-x0));pieza(rec(-6,-22,12,44,.8),{base:'#6f8480',...LATON,borde:2,tinta:1.7});c.restore()}}
 for(const[x,y]of HUECOS){pieza(eli(x,y,62,58,1.6),{base:'#b98d5a',tex:[['veta',.9],['mancha',.6],'grano'],vol:.5,borde:5,tinta:2.7});pieza(eli(x,y,48,45,1.2),{base:'#120b0a',tex:[],borde:0,tinta:2.4})}
 // ventana por la que entra el cielo de fuera
 pieza(tiembla(sm([[1070,360],[1070,250],[1112,196],[1154,250],[1154,360]],true,6),1.2),{base:'#a9cde0',tex:[],borde:5,tinta:2.8});halo(1112,280,170,'#fff2cc',.6);linea([[1112,200],[1112,360]],4,1,'#5a3d22',false);linea([[1070,286],[1154,286]],4,1,'#5a3d22',false);pieza(rec(1054,358,116,15,1.2),{base:'#7a5530',...MADERA,borde:3,tinta:2.2});
 rayosSol(1112,240,[[-34,-6,-620,480],[2,34,-430,480]],.17);
 suelo();
 // trampilla de la escala que baja a la banda
 pieza(tiembla(lin([[92,534],[252,534],[270,584],[70,584]]),1.4),{base:'#5a3d22',...MADERA,borde:5,tinta:2.6});pieza(tiembla(lin([[106,541],[238,541],[252,577],[86,577]]),1),{base:'#0e0806',tex:[],borde:0,tinta:2.2});for(const x of[142,196]){linea([[x,474],[x,574]],9,1,'#1d120a',false);linea([[x,474],[x,574]],5.4,1,'#9a7040',false)}for(const y of[496,528,558])linea([[142,y],[196,y]],5.6,1,'#7a5530',false);
 acabar('palomar')}

/* ---------- La fundición ---------- */
// Paletas de la colada: [x, y] del eje. Se ven los canales que bajan de una a otra.
const PALETAS=[[560,196],[720,196],[480,286],[640,286],[800,286],[560,376],[720,376]],MOLDE=[640,474];
function fondoFundicion(){
 ladrillos(-10,1290,-10,500,['#6a4236','#5e3a30','#754a3a','#644036']);
 for(const x of[318,964]){pieza(rec(x-17,-10,34,512,1.8),{base:'#5a5650',tex:[['oxido',1],['mancha',.8],'grano'],cil:.6,borde:6,tinta:2.6});for(let y=30;y<490;y+=58){remache(x-9,y,3);remache(x+9,y,3)}}
 pieza(rec(-10,58,1300,26,1.8),{base:'#5a5650',tex:[['oxido',1],'grano'],borde:5,tinta:2.5});for(let x=20;x<1280;x+=52)remache(x,71,3);
 // chimenea y horno
 pieza(rec(150,-10,96,250,1.8),{base:'#7a4a38',tex:[['mancha',1],['chorro',.9],'grano'],cil:.7,borde:7,tinta:2.6});
 pieza(tiembla(sm([[76,500],[70,350],[96,262],[150,214],[246,214],[300,262],[326,350],[320,500]],true,7),2),{base:'#8a5038',tex:[['mancha',1],['chorro',.7],'grano'],vol:.55,trama:.35,borde:11,tinta:3.1,dentro(){for(let y=230,k=0;y<500;y+=26,k++){linea([[60,y],[336,y+rr(-2,2)]],1.7,.6,undefined,false);for(let q=0;q<8;q++)linea([[64+q*40+(k%2)*20,y],[64+q*40+(k%2)*20,y+26]],1.4,.5,undefined,false)}}});
 for(const y of[262,452]){pieza(tiembla(sm([[72,y],[198,y+14],[326,y],[326,y+16],[198,y+30],[70,y+16]],true,7),1),{base:'#55524c',tex:[['oxido',1],'grano'],borde:3,tinta:2.3});for(let i=0;i<7;i++)remache(90+i*36,y+13+Math.sin(i/6*3.14)*10,3)}
 pieza(tiembla(sm([[128,462],[124,366],[150,318],[198,300],[246,318],[272,366],[268,462]],true,6),1.4),{base:'#170b08',tex:[],borde:0,tinta:3});
 // la mesa de la colada: chapa vertical con sus canales
 pieza(rec(420,120,440,378,2),{base:'#6f6a60',tex:[['oxido',.8],['mancha',.9],['chorro',.5],'grano'],trama:.25,borde:10,tinta:3});for(const x of[432,848])for(let y=140;y<490;y+=48)remache(x,y,3);
 const canal=(a,b,w=20)=>{const l=(q,col)=>{c.save();c.lineCap='round';c.strokeStyle=col;c.lineWidth=q;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore()};l(w+7,'#1a1210');l(w+2,'#8b7a5a');l(w-6,'#2a1c16')};
 const L=PALETAS;for(const[a,b]of[[0,2],[0,3],[1,3],[1,4],[2,5],[3,5],[3,6],[4,6]])canal(L[a],L[b]);canal(L[5],MOLDE);canal(L[6],MOLDE);canal([560,120],L[0]);canal([720,120],L[1]);
 // lo que se pierde va por fuera a los cubos
 canal(L[2],[446,330]);canal([446,330],[446,470]);canal(L[5],[446,430]);canal(L[4],[834,330]);canal([834,330],[834,470]);canal(L[6],[834,430]);
 for(const[x,y]of L)pieza(eli(x,y,27,27,1),{base:'#8b7a5a',tex:[['oxido',.8],'grano'],vol:.5,borde:3,tinta:2.4});
 // el banco del limador
 pieza(rec(992,420,178,18,1.6),{base:'#8a6236',...MADERA,vol:.3,borde:4,tinta:2.5});for(const x of[1004,1142])pieza(rec(x,436,18,66,1.2),{base:'#6a4826',...MADERA,borde:3,tinta:2.1});
 // escala a la torre
 for(const x of[1202,1260]){linea([[x,-10],[x,508]],12,1,'#1d120a',false);linea([[x,-10],[x,508]],7.4,1,'#77736a',false)}for(let y=20;y<500;y+=42)linea([[1200,y],[1262,y]],7,1,'#5a5650',false);
 suelo();arco(40,500);
 acabar('fundicion')}

/* ---------- La torre de señales ---------- */
const TORRE_X=i=>361+i*93,TORRE_Y=j=>94+j*80;
function fondoTorre(){{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#26325c');g.addColorStop(.6,'#5a6a96');g.addColorStop(1,'#3a3a5a');c.fillStyle=g;c.fillRect(0,0,W,H)}
 // el mundo de fuera, de noche: pilares y el rosetón apagándose
 for(const[x,q]of[[70,110],[1216,120]])pieza(rec(x-q/2,-20,q,560,2),{base:'#6a7a9a',tex:[['mancha',.6],['chorro',.4]],cil:.6,borde:3,tinta:1.3,ta:.5});en(168,150,.52,()=>roseton(150,.8));velo('#4a5a8a',[.25,.35]);
 for(let i=0;i<16;i++)ventana(rr(20,250),rr(330,470),8,13,R()<.6);for(let i=0;i<10;i++)ventana(rr(1070,1260),rr(300,460),8,13,R()<.6);
 // paredes de la torre abiertas en corte
 pieza(rec(290,20,700,470,2.2),{base:'#5f5a68',tex:[['mancha',1],['chorro',.6],'grano'],trama:.3,borde:14,tinta:3.2});
 pieza(rec(314,46,652,410,2),{base:'#2a2838',tex:[['mancha',.8],['veta',.6],'grano'],trama:.2,borde:10,tinta:2.6});
 // rejilla de vigas: cada cruce es un sitio
 c.save();c.globalAlpha=.55;for(let i=0;i<7;i++)linea([[TORRE_X(i),50],[TORRE_X(i),452]],3,.8,'#6a6478',false);for(let j=0;j<5;j++)linea([[318,TORRE_Y(j)],[962,TORRE_Y(j)]],3,.8,'#6a6478',false);c.restore();
 // la claraboya por la que entra el rayo
 pieza(tiembla(sm([[578,46],[592,8],[640,-8],[688,8],[702,46]],true,5),1.2),{base:'#8b6a35',...LATON,vol:.5,borde:5,tinta:2.6});pieza(rec(618,14,44,36,1),{base:'#ffe9a8',tex:[],borde:0,tinta:2.2});halo(640,30,120,'#ffe9a8',.6);
 pieza(tiembla(lin([[262,24],[306,-26],[974,-26],[1018,24]]),1.6),{base:'#4f6a80',tex:[['vetaH',.8],['chorro',.8],'grano'],trama:.35,borde:6,tinta:2.7});
 pieza(rec(618,-6,44,58,1),{base:'#ffe9a8',tex:[],borde:0,tinta:2.4});halo(640,24,130,'#ffe9a8',.7);
 suelo();
 // trampilla que baja a la fundición, y arco a la muralla
 pieza(tiembla(lin([[92,534],[252,534],[270,584],[70,584]]),1.4),{base:'#5a5650',tex:[['oxido',1],'grano'],borde:5,tinta:2.6});pieza(tiembla(lin([[106,541],[238,541],[252,577],[86,577]]),1),{base:'#0e0806',tex:[],borde:0,tinta:2.2,dentro(){halo(170,590,90,'#ff9a4a',.6)}});for(const x of[142,196]){linea([[x,474],[x,574]],9,1,'#1d120a',false);linea([[x,474],[x,574]],5.4,1,'#77736a',false)}for(const y of[496,528,558])linea([[142,y],[196,y]],5.6,1,'#5a5650',false);
 arco(1206,500);acabar('torre')}

/* ---------- El bastión: el patio visto desde la muralla ---------- */
const BASTION_X=i=>388+i*84,BASTION_Y=j=>128+j*78;
function fondoBastion(){{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8a8256');g.addColorStop(1,'#4a4430');c.fillStyle=g;c.fillRect(0,0,W,H)}
 ladrillos(-10,1290,-10,500,['#8c5a42','#7f4f3a','#96634a']);
 // las losas: ocho por cinco
 pieza(rec(340,82,680,404,2),{base:'#5e543c',tex:['mancha'],borde:8,tinta:3});for(let j=0;j<5;j++)for(let i=0;i<8;i++){const x=BASTION_X(i),y=BASTION_Y(j);pieza(rec(x-40,y-37,80,74,1.8),{base:(i+j)%2?'#a89a72':'#97895f',tex:[['mancha',1],['chorro',.4],'grano'],trama:.2,borde:5,bb:3,tinta:1.7});if(R()<.3)linea([[x+rr(-30,0),y-34],[x+rr(-10,10),y],[x+rr(0,30),y+34]],1.4,.7)}
 // muros de los lados
 for(const[x,q]of[[300,44],[1016,44]])pieza(rec(x-2,58,q,452,2),{base:'#8c5a42',tex:[['mancha',1],['chorro',.7],'grano'],trama:.3,borde:7,tinta:2.8,dentro(){for(let y=60,k=0;y<510;y+=24,k++){linea([[x-6,y],[x+q+4,y]],1.4,.55,undefined,false);linea([[x+(k%2?14:28),y],[x+(k%2?14:28),y+24]],1.2,.5,undefined,false)}}});
 pieza(rec(298,52,764,32,2),{base:'#96634a',tex:[['mancha',1],'grano'],trama:.3,borde:6,tinta:2.7});
 // el adarve desde el que se mira
 pieza(rec(-10,486,1300,250,2),{base:'#7a6a52',tex:[['mancha',1],['chorro',.4],'grano'],trama:.25,borde:9,tinta:2.8});for(let y=520,k=0;y<730;y+=44,k++){linea([[-5,y],[640,y+rr(-3,3)],[1290,y]],2,.6);for(let i=0;i<12;i++)linea([[i*118+(k%2)*58,y],[i*118+(k%2)*58+rr(-3,3),y+44]],1.6,.55)}
 for(let i=0;i<9;i++)pieza(rec(20+i*150-24,452,66,54,2),{base:'#96705a',tex:[['mancha',1],['chorro',.6],'grano'],trama:.3,borde:6,tinta:2.5});
 for(const s of[-1,1]){const x=640+s*566;pieza(rec(x-92,-20,184,520,2),{base:'#7f4f3a',tex:[['mancha',1],['chorro',.7],'grano'],cil:.4,trama:.3,borde:10,tinta:2.9,dentro(){for(let y=0,k=0;y<510;y+=26,k++)for(let q=0;q<5;q++)linea([[x-92+q*44+(k%2)*22,y],[x-92+q*44+(k%2)*22,y+26]],1.2,.4,undefined,false),q||linea([[x-96,y],[x+96,y]],1.4,.5,undefined,false)}})}
 arco(74,500);acabar('bastion')}

/* ---------- Combate de Trompetón: la sala de ensayo del bastión ---------- */
const REBOTE_X=i=>340+i*120,REBOTE_Y=j=>198+j*104;
function fondoRebote(){
 pieza(rec(-10,-10,1300,200,2),{base:'#5a3a3a',tex:[['veta',1],['mancha',.9],'grano'],trama:.3,borde:0,tinta:0});ladrillos(-10,1290,-10,176,['#6a4038','#5e3830','#74483c']);
 // hueco de la vidriera
 pieza(tiembla(sm([[356,132],[356,58],[430,14],[640,2],[850,14],[924,58],[924,132]],true,7),1.6),{base:'#8b6a35',...LATON,vol:.4,borde:6,tinta:2.8});pieza(tiembla(sm([[372,122],[372,64],[438,28],[640,16],[842,28],[908,64],[908,122]],true,7),1.2),{base:'#cfe0e6',tex:[],borde:4,tinta:2.4});halo(640,70,360,'#ffe6b0',.45);
 // suelo de tablas y tablero de losas, algo inclinado
 pieza(rec(-10,146,1300,590,2),{base:'#5e452a',tex:[['vetaH',1],['mancha',.9],'grano'],borde:0,tinta:2});for(let y=176,k=0;y<730;y+=44+k*3,k++)linea([[-5,y],[420,y+rr(-3,3)],[860,y+rr(-3,3)],[1290,y]],2,.7);
 pieza(rec(262,138,756,450,2.4),{base:'#3a2820',...MADERA,borde:10,tinta:3.2});
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=REBOTE_X(i),y=REBOTE_Y(j);pieza(rec(x-57,y-49,114,98,1.8),{base:(i+j)%2?'#a3875c':'#8f7450',tex:[['mancha',1],['vetaH',.5],'grano'],trama:.2,borde:6,bb:4,tinta:1.8})}
 for(const[x,y]of[[274,150],[1006,150],[274,576],[1006,576]])remache(x,y,5);
 rayosSol(640,60,[[-220,-120,-330,560],[-60,40,-60,560],[110,200,260,560]],.12);
 for(const s of[-1,1]){const x=640+s*590;pieza(tiembla(sm([[x-s*70,-20],[x+s*70,-20],[x+s*70,430],[x+s*4,440],[x-s*4,300],[x-s*38,180],[x-s*74,80]],true,7),1.6),{base:'#8c2c2c',tex:[['cuero',1],['mancha',.8],'grano'],trama:.35,borde:9,tinta:2.7,dentro(){for(let i=0;i<6;i++){const q=x-s*62+s*i*24;linea([[q,-20],[q+s*12,120],[x+s*(18+i*8),270],[x+s*(22+i*9),440]],3,.5,'#3a0c10')}}});pieza(rec(x-26,268,64,15,1.4),{base:'#d0a04a',...LATON,borde:3,tinta:2})}
 acabar('rebote')}

/* ---------- Desde fuera: el órgano entero ---------- */
const ALTO_FUERA=1500;
function fondoFuera(){const h=ALTO_FUERA;{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a4a6a');g.addColorStop(.5,'#6a7a92');g.addColorStop(1,'#2c2a36');c.fillStyle=g;c.fillRect(0,0,W,h)}
 // la nave: pilares que se pierden arriba y vidrieras altas
 for(const[x,q,k]of[[40,150,1],[1240,150,1],[190,70,.7],[1090,70,.7]]){c.save();c.globalAlpha=k;pieza(rec(x-q/2,-20,q,h+40,2),{base:'#7a8aa4',tex:[['mancha',.6],['chorro',.4]],cil:.75,borde:6,tinta:1.6,ta:.5});for(const d of[-.3,0,.3])linea([[x+d*q,-20],[x+d*q+2,h]],2,.35,'#2a3448',false);c.restore()}
 rayosSol(1010,-20,[[-60,40,-720,1100],[90,150,-520,1200],[-190,-140,-860,900]],.2);
 // la caja: madera tallada, con sus torres de tubos
 pieza(tiembla(lin([[250,1442],[250,470],[214,430],[214,360],[1066,360],[1066,430],[1030,470],[1030,1442]]),2),{base:'#5a3d28',tex:[['veta',1],['mancha',.9],'grano'],trama:.3,borde:14,tinta:3.2});
 const torre=(x,y,w,n,alto)=>{pieza(rec(x-w*.54,y-6,w*1.08,alto,2),{base:'#2e2018',...MADERA,borde:8,tinta:2.6});for(let i=0;i<n;i++){const q=w/n,px=x-w/2+q*(i+.5),d=Math.abs(i-(n-1)/2)/(n/2);tubo(px,q*.86,y+34+d*46,y+alto,{base:'#a8935c',...LATON,cil:1,trama:.2,m:.5,t:1.4,boca:y+alto-56+d*18})}for(const s of[-1,1])pieza(rec(x+s*w*.55-6,y-10,12,alto+4,1.2),{base:'#7a5636',tex:[['veta',1],'grano'],cil:.6,borde:3,tinta:2.1});pieza(rec(x-w*.62,y-24,w*1.24,24,1.6),{base:'#7a5636',...MADERA,borde:4,tinta:2.4});pieza(tiembla(sm([[x-w*.54,y-24],[x-w*.34,y-54],[x,y-78],[x+w*.34,y-54],[x+w*.54,y-24]],true,6),1.6),{base:'#6a4a30',...MADERA,vol:.4,trama:.3,borde:6,tinta:2.6});punto(x,y-86,7,'#d8a43c');pieza(rec(x-w*.6,y+alto-6,w*1.2,20,1.6),{base:'#7a5636',...MADERA,borde:4,tinta:2.2})};
 torre(640,110,190,7,420);torre(330,250,150,5,330);torre(950,250,150,5,330);torre(484,330,100,6,230);torre(796,330,100,6,230);
 // la ciudad de dentro: ventanitas encendidas por las rendijas
 for(let i=0;i<54;i++)ventana(rr(262,1010),rr(590,1040),5,9,R()<.75);
 pieza(rec(236,566,808,24,1.8),{base:'#7a5636',...MADERA,vol:.3,borde:5,tinta:2.6});
 // la trompetería de batalla: asoma en horizontal, hacia quien mira
 for(let i=0;i<13;i++){const x=290+i*58.4,d=Math.abs(i-6)/6;trompetaLarga(x+(640-x)*.1,700,1.5708+(x-640)*-.00062,150-d*44,29,'#c09a4a')}
 pieza(rec(250,676,780,30,1.8),{base:'#7a5636',...MADERA,vol:.3,borde:5,tinta:2.6});
 // teclados y registros, abajo, sin nadie
 pieza(rec(420,1010,440,190,2),{base:'#2a1a14',tex:['mancha'],borde:8,tinta:2.8});for(let f=0;f<3;f++){const y=1070+f*34,x0=470-f*10,w=340+f*20;pieza(rec(x0,y,w,26,1),{base:'#e6d9b4',tex:['mancha'],borde:3,tinta:2});const n=30;for(let i=1;i<n;i++)linea([[x0+w*i/n,y],[x0+w*i/n,y+26]],.9,.7,undefined,false);for(let i=0;i<n;i++)if(![2,6].includes(i%7))pieza(rec(x0+w*(i+.72)/n,y,w/n*.55,14,.4),{base:'#1a120e',tex:[],borde:0,tinta:.8})}
 for(const s of[-1,1])for(let i=0;i<9;i++)pieza(eli(640+s*(196+i%3*8),1034+(i/3|0)*0+i*17,6,6,.5),{base:'#d8c9a0',tex:[],vol:.6,borde:1,tinta:1.3});
 // atril, sin partitura, y una vela apagada hace mucho
 pieza(tiembla(lin([[570,1056],[710,1056],[722,1004],[558,1004]]),1),{base:'#6a4a30',...MADERA,borde:4,tinta:2.2});
 // pedales y banqueta
 pieza(rec(486,1204,308,104,2),{base:'#1a110c',tex:['mancha'],borde:6,tinta:2.4});
 for(let i=0;i<15;i++)pieza(tiembla(lin([[520+i*17,1214],[530+i*17,1214],[518+i*18.6,1290],[504+i*18.6,1290]]),.6),{base:i%7===2||i%7===6?'#8a6a42':'#6a4a30',...MADERA,borde:2,tinta:1.4});
 pieza(rec(486,1306,308,30,2),{base:'#7a5636',...MADERA,vol:.4,borde:6,tinta:2.7});for(const x of[502,758])pieza(rec(x,1334,22,120,1.6),{base:'#5a3d28',...MADERA,borde:4,tinta:2.3});
 // losas de la nave
 pieza(rec(-10,1440,1300,70,2),{base:'#5a6276',tex:[['mancha',.8]],borde:6,tinta:2});for(let i=0;i<14;i++)linea([[i*100-20,1442],[i*112-90,1510]],1.6,.5);
 matiz(ZONA.fuera);c.save();const g=c.createRadialGradient(640,760,360,640,760,1050);g.addColorStop(0,'rgba(6,8,22,0)');g.addColorStop(1,'rgba(6,8,22,.72)');c.fillStyle=g;c.fillRect(0,0,W,h);c.restore()}
