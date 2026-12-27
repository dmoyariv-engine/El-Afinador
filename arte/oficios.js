// Curtiduría y sala de los Entonadores, con sus objetos.
// Piel colgada de una vara. Origen arriba, en el centro.
function pielColgada(e=1,base='#96603c',agujeros=0){c.save();c.scale(e,e);pieza(tiembla(sm([[-46,0],[-20,-6],[24,-5],[46,0],[60,34],[44,60],[50,120],[72,150],[40,146],[14,168],[-6,196],[-22,164],[-48,150],[-70,156],[-50,118],[-46,62],[-60,34]],true,5),1.6),{base,...CUERO,vol:.45,trama:.35,borde:6,tinta:2.4});
 for(let i=0;i<agujeros;i++)pieza(eli(rr(-32,32),rr(24,126),rr(6,12),rr(6,11),1.6),{base:'#1a0f08',tex:[],borde:0,tinta:1.9});for(const x of[-34,0,34]){linea([[x,-12],[x,6]],3.4,1,'#3a2614');}c.restore()}
function fondoCurtiduria(){c.fillStyle='#4f3825';c.fillRect(0,0,W,H);for(let x=-10;x<1290;){const w=rr(66,98);pieza(rec(x,-20,w,520,1.4),{base:['#5f4430','#573d2a','#694c34'][R()*3|0],tex:[['veta',.8],['mancha',.9],['chorro',.6],'grano'],trama:.25,borde:4,bb:3,tinta:1.5});x+=w}
 // alcoba oscura, tras la cortina
 pieza(tiembla(sm([[150,500],[146,250],[186,152],[300,110],[414,152],[454,250],[450,500]],true,6),1.6),{base:'#7a5530',tex:[['veta',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:7,tinta:2.8});pieza(tiembla(sm([[176,500],[172,256],[206,176],[300,138],[394,176],[428,256],[424,500]],true,6),1.2),{base:'#1a1009',tex:[['mancha',.5]],borde:0,tinta:2.4});
 linea([[344,146],[344,196]],3,1,'#6b5630',false);linea([[344,196],[352,210],[342,218],[334,210]],4,1,'#a08850');
 // claraboya del techo
 pieza(tiembla(lin([[566,-14],[784,-14],[762,66],[588,66]]),1.6),{base:'#6a4826',...MADERA,borde:6,tinta:2.7});pieza(tiembla(lin([[588,-14],[762,-14],[744,52],[606,52]]),1),{base:'#f2d79a',tex:[],borde:0,tinta:2.2});for(const x of[640,676,710])linea([[x,-14],[x*.92+54,52]],3.4,1,'#5a3d22',false);
 // vigas y varas de secar
 pieza(rec(-10,84,150,18,1.8),{base:'#5a3d22',...MADERA,trama:.4,borde:5,tinta:2.4});pieza(rec(470,112,830,18,1.8),{base:'#5a3d22',...MADERA,trama:.4,borde:5,tinta:2.4});for(const x of[500,860,1060])linea([[x,-10],[x,114]],3,.95,'#2a1b0e',false);
 for(const[x,y,e,b,a]of[[62,104,.86,'#8a5236',3],[532,132,.8,'#a0683f',4],[1000,132,.9,'#8a5236',5],[1116,132,.76,'#7a4630',2]]){c.save();c.translate(x,y);pielColgada(e,b,a);c.restore()}
 suelo();
 // cubas de tinte
 for(const[x,q,col]of[[522,58,'#7a2a1a'],[96,50,'#54603a']]){pieza(tiembla(lin([[x-q,430],[x+q,430],[x+q*.86,512],[x-q*.86,512]]),1.2),{base:'#7a5530',tex:[['veta',1],['mancha',.8],'grano'],cil:.6,trama:.3,borde:5,tinta:2.5});for(const y of[446,490])pieza(rec(x-q*.98,y,q*1.96,9,1),{base:'#75603a',tex:[['oxido',1]],cil:.7,borde:2,tinta:1.9});pieza(eli(x,430,q,12,.8),{base:col,tex:[['mancha',.6]],vol:.4,borde:4,tinta:2.4})}
 // mesa de corte
 pieza(rec(624,416,336,22,1.8),{base:'#8a5f34',...MADERA,vol:.25,borde:6,tinta:2.7});for(const x of[648,936])pieza(rec(x-10,438,20,94,1.4),{base:'#5a3d22',tex:[['veta',1]],borde:4,tinta:2.3});pieza(rec(652,478,284,13,1.4),{base:'#5a3d22',...MADERA,borde:3,tinta:2});
 pieza(tiembla(sm([[650,414],[668,398],[760,402],[880,396],[924,412],[930,432],[902,448],[880,430],[700,432],[676,452]],true,5),1.4),{base:'#a0683f',...CUERO,trama:.3,borde:4,tinta:2.3});for(const[x,y]of[[716,414],[790,412],[846,418]])pieza(eli(x,y,12,5,.8),{base:'#4a2c18',tex:[],borde:0,tinta:1.7});
 // máquina de coser cuero
 pieza(rec(1008,430,110,14,1.4),{base:'#7a5530',...MADERA,borde:4,tinta:2.3});for(const s of[-1,1])linea([[1063+s*46,444],[1063+s*34,532]],8,1,'#3a3226',false);linea([[1020,500],[1106,500]],5,1,'#3a3226',false);pieza(tiembla(sm([[1022,428],[1022,364],[1040,346],[1096,350],[1106,372],[1090,384],[1054,384],[1050,428]],true,4),1),{base:'#3f4a48',tex:[['oxido',.6],'grano'],vol:.8,trama:.3,borde:5,tinta:2.5});linea([[1096,380],[1096,428]],4,1,'#c9c2b0',false);pieza(eli(1026,378,19,19,.7),{base:'#a5823f',tex:[['oxido',.8]],vol:.7,borde:3,tinta:2.2});remache(1026,378,4);
 arco(1206,500);acabar('curtiduria')}
// Hoja de la claraboya. Origen en la bisagra de la izquierda.
function trampaLuz(){pieza(tiembla(lin([[0,-10],[176,-10],[158,62],[18,62]]),1.4),{base:'#6a4826',...MADERA,vol:.3,trama:.4,borde:5,tinta:2.6});for(const x of[44,132])linea([[x,-8],[x*.96+4,58]],3,.8,'#2a1b0e',false);pieza(eli(92,30,9,9,.5),{base:'#a5823f',tex:[['oxido',.8]],vol:.7,borde:2,tinta:2})}
// Cordón con un tirador. Origen arriba.
function cordon(){linea([[0,0],[2,90],[-1,176]],3.4,1,'#1d120a');linea([[0,0],[2,90],[-1,176]],2,1,'#c9ac6a');pieza(tiembla(sm([[-8,176],[8,176],[12,200],[0,212],[-12,200]],true,3),.6),{base:'#a5321f',tex:['mancha','grano'],vol:.6,borde:3,tinta:2.2})}
// Candil colgado de su cadena. Origen arriba.
const candil=on=>()=>{linea([[0,0],[0,60]],3.6,1,'#1a0f07',false);for(let y=6;y<58;y+=11)pieza(eli(0,y,3.4,5,.2),{base:'#a08850',tex:[],borde:0,tinta:1.3});if(on)halo(0,96,110,'#ffc868',.6);
 pieza(tiembla(lin([[-15,60],[15,60],[25,74],[-25,74]]),.7),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:3,tinta:2.2});pieza(tiembla(sm([[-20,74],[20,74],[26,96],[18,120],[-18,120],[-26,96]],true,4),.7),{base:on?'#ffdc90':'#4a4030',tex:['grano'],vol:.6,borde:3,tinta:2.3});if(on)pieza(tiembla(sm([[0,82],[8,100],[0,113],[-8,100]],true,2),.4),{base:'#fff3cf',tex:[],borde:0,tinta:1.4});for(const x of[-9,9])linea([[x,75],[x*1.3,97],[x,119]],2);pieza(rec(-19,118,38,9,.7),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:2});linea([[0,127],[0,138]],2.4)};
// Cortina de polillas quietas, ala con ala. Parece una tela parda. Origen arriba, en el centro.
function cortinaPolillas(){pieza(tiembla(sm([[-136,0],[0,-10],[136,0],[144,150],[134,318],[86,304],[44,322],[0,306],[-46,322],[-88,304],[-134,320],[-144,150]],true,7),2),{base:'#75654a',tex:[['cuero',1],['mancha',1],'grano'],vol:.4,trama:.4,borde:8,tinta:2.6});
 for(let f=0;f<9;f++)for(let i=0;i<7;i++){const x=-114+i*38+(f%2)*10+rr(-5,5),y=20+f*33+rr(-5,5);c.save();c.translate(x,y);polilla(rr(.6,.78),rr(-.35,.35),['#a3926c','#b9a884','#8f7e5c'][(f+i)%3]);c.restore()}for(const x of[-90,-20,60])linea([[x,6],[x+8,150],[x-4,306]],3,.5)}
// Curtidora: ancha, con mandil, gafas y una aguja por horquilla. Origen entre los pies.
function curtidora(){sombra(0,2,46,8,.5);for(const x of[-13,13]){linea([[x,-28],[x,-4]],6,1,'#2b2018');pieza(eli(x+4,-4,12,6,.4),{base:'#3b271a',tex:[],vol:.5,borde:2,tinta:1.7})}
 pieza(tiembla(sm([[-22,-108],[22,-108],[40,-70],[44,-18],[0,-10],[-44,-18],[-40,-70]],true,5),1),{base:'#5c6a5a',tex:[['mancha',.9],['cuero',.4],'grano'],vol:.75,trama:.45,borde:6,tinta:2.3});
 pieza(tiembla(sm([[-20,-92],[20,-92],[32,-60],[34,-14],[0,-6],[-34,-14],[-32,-60]],true,4),1),{base:'#a0683f',...CUERO,vol:.4,trama:.35,borde:4,tinta:2.2});linea([[-20,-92],[-14,-110]],3.4,1,'#5a3b24');linea([[20,-92],[14,-110]],3.4,1,'#5a3b24');pieza(rec(-16,-52,32,24,1),{base:'#8a5236',...CUERO,borde:3,tinta:1.8});linea([[4,-54],[8,-74]],3.4,1,'#c9c2b0');linea([[8,-74],[4,-80]],2);
 linea([[-34,-96],[-56,-66],[-38,-42]],9,1,'#d8a878');linea([[34,-96],[58,-72],[50,-44]],9,1,'#d8a878');for(const[x,y]of[[-38,-42],[50,-44]])pieza(eli(x,y,8,7,.4),{base:'#d8a878',tex:[],borde:1,tinta:1.7});
 pieza(eli(2,-130,23,22,.8),{base:'#d8a878',tex:['grano'],vol:.5,trama:.2,borde:3,tinta:2.1});pieza(eli(20,-126,9,7,.5),{base:'#cf7f56',tex:[],vol:.5,borde:1,tinta:1.7});for(const x of[-5,12]){pieza(eli(x,-136,8,8,.4),{base:'#d6e2cf',tex:[],vol:.3,borde:1,tinta:2});punto(x+1,-135,2)}linea([[-2,-117],[8,-114],[16,-117]],2.2);
 pieza(tiembla(sm([[-24,-126],[-26,-148],[-8,-160],[16,-156],[26,-140],[4,-146],[-12,-138]],true,3),.8),{base:'#7a3a24',tex:['veta','grano'],vol:.5,borde:3,tinta:2});pieza(eli(-10,-164,15,13,.8),{base:'#7a3a24',tex:['veta'],vol:.6,borde:3,tinta:2.1});linea([[-34,-178],[14,-152]],3.6,1,'#c9c2b0',false);pieza(eli(-36,-179,4,4,.2),{base:'#c9c2b0',tex:[],borde:1,tinta:1.4})}

/* ---------- Corte de la piel, visto de cerca ---------- */
const CASILLA=84;
// Piel extendida sobre la mesa: siete por cinco casillas y los agujeros de las polillas. Origen en la esquina de la primera.
const AGUJEROS_PIEL=[[2,0],[4,0],[5,0],[0,1],[1,1],[5,1],[0,2],[6,2],[0,3],[6,3],[0,4],[2,4],[6,4]];
function pielMesa(){const w=7*CASILLA,h=5*CASILLA;pieza(rec(-60,-54,w+120,h+108,3),{base:'#6a4826',...MADERA,vol:.25,trama:.3,borde:12,tinta:3.2});
 pieza(tiembla(sm([[-14,6],[60,-18],[w*.5,-10],[w-60,-20],[w+16,8],[w+10,h*.4],[w+22,h*.7],[w+8,h+10],[w*.6,h+16],[w*.3,h+10],[10,h+20],[-20,h-10],[-10,h*.6],[-20,h*.3]],true,8),2),{base:'#a87048',...CUERO,vol:.3,trama:.2,borde:9,tinta:3});
 c.save();c.globalAlpha=.5;for(let i=1;i<7;i++)linea([[i*CASILLA,4],[i*CASILLA,h-4]],1.8,.8,'#f0d8a8',false);for(let i=1;i<5;i++)linea([[4,i*CASILLA],[w-4,i*CASILLA]],1.8,.8,'#f0d8a8',false);c.restore();
 for(const[x,y]of AGUJEROS_PIEL){const X=(x+.5)*CASILLA,Y=(y+.5)*CASILLA,q=[];for(let i=0;i<11;i++){const t=i/11*6.283,r=rr(28,39);q.push([X+Math.cos(t)*r,Y+Math.sin(t)*r])}pieza(tiembla(sm(q,true,5),1.6),{base:'#24140b',tex:[['mancha',.5]],borde:0,tinta:2.7});for(let i=0;i<7;i++){const t=rr(0,6.283);linea([[X+Math.cos(t)*36,Y+Math.sin(t)*36],[X+Math.cos(t)*rr(40,46),Y+Math.sin(t)*rr(40,46)]],1.6,.7)}}}
/* Patrón de papel: casillas respecto a la primera, que es su origen. */
const PATRONES=[[[0,0],[-1,0],[1,0],[1,1],[0,-1]],[[0,0],[0,-1],[0,-2],[0,1],[1,1]],[[0,0],[-1,0],[0,1],[1,1]]];
const patronPapel=(i,cuero)=>()=>{const q=PATRONES[i],hay=(x,y)=>q.some(([a,b])=>a===x&&b===y),K=CASILLA,m=K/2,k=new Path2D();for(const[x,y]of q)k.rect(x*K-m-.6,y*K-m-.6,K+1.2,K+1.2);
 c.save();c.clip(k);c.fillStyle=cuero?'#8a5236':'#e2cf9e';c.fillRect(-3*K,-3*K,6*K,6*K);c.globalAlpha=cuero?1:.55;c.drawImage(cuero?T.cuero:T.mancha,0,0,600,600,-3*K,-3*K,6*K,6*K);c.drawImage(T.grano,100,40,600,600,-3*K,-3*K,6*K,6*K);c.globalAlpha=1;c.restore();
 for(const[x,y]of q){const X=x*K,Y=y*K;for(const[dx,dy,a,b]of[[0,-1,[-m,-m],[m,-m]],[1,0,[m,-m],[m,m]],[0,1,[m,m],[-m,m]],[-1,0,[-m,m],[-m,-m]]]){const de=[X+a[0],Y+a[1]],hasta=[X+b[0],Y+b[1]];if(hay(x+dx,y+dy))c.save(),c.globalAlpha=.4,linea([de,hasta],1.6,.7,'#8a6a34',false),c.restore();else{linea([de,hasta],4,1,'#1d120a',false);const e=11;linea([[de[0]-dx*e,de[1]-dy*e],[hasta[0]-dx*e,hasta[1]-dy*e]],2,.85,cuero?'#d8bf8a':'#a5321f',false)}}}
 pieza(eli(0,0,9,9,.4),{base:'#a5321f',tex:[],vol:.7,borde:1,tinta:2})};
// Sombra de una casilla donde cabría el patrón. Origen en el centro.
function casillaLuz(){c.fillStyle='rgba(255,236,170,.6)';c.fill(P(rec(-38,-38,76,76,1)));tinta(rec(-38,-38,76,76,1),2.6,true,.9,'#fff3cf',1)}

/* ---------- Sala de los Entonadores ---------- */
const PUESTO_HERMANO=[230,500,770];
function fondoEntonadores(){c.fillStyle='#4a3524';c.fillRect(0,0,W,H);for(let x=-10;x<1290;){const w=rr(80,120);pieza(rec(x,-20,w,520,1.4),{base:['#5a4130','#523a2a','#634834'][R()*3|0],tex:[['veta',.8],['mancha',.9],['chorro',.5],'grano'],trama:.25,borde:4,bb:3,tinta:1.5});x+=w}
 halo(520,150,560,'#f0b870',.4);
 pieza(rec(-10,50,1300,18,2),{base:'#4d3420',...MADERA,trama:.4,borde:5,tinta:2.4});for(const x of[118,372,640,910])pieza(rec(x-13,-10,26,500,1.6),{base:'#5a3d22',tex:[['veta',1],['mancha',.7]],cil:.4,trama:.3,borde:5,tinta:2.4});
 // el conducto de cada hermano hasta la compuerta: unos dan más vuelta que otros
 conducto([[230,300],[230,96],[1060,96],[1060,186]],20,'#8a6c38');conducto([[500,300],[500,258],[960,258]],20,'#a8632f');conducto([[770,300],[770,140],[640,140],[640,36],[1180,36],[1180,250],[1140,250]],20,'#5f8a78');
 // compuerta
 pieza(tiembla(sm([[952,500],[952,218],[984,184],[1060,172],[1132,184],[1160,218],[1160,500]],true,5),1.4),{base:'#7a5e36',tex:[['oxido',1],['verdin',.7],['mancha',.6],'grano'],vol:.6,trama:.35,borde:8,tinta:2.8});pieza(rec(982,300,148,196,1.4),{base:'#140b06',tex:[],borde:0,tinta:2.5});for(const x of[966,1146])for(const y of[214,300,390,476])remache(x,y,3.6);
 suelo();
 // soportes de los fuelles
 for(const x of PUESTO_HERMANO){pieza(rec(x-92,486,184,18,1.6),{base:'#6a4826',...MADERA,vol:.3,borde:5,tinta:2.5});pieza(rec(x-20,276,40,28,1.2),{base:'#8b6a35',tex:[['oxido',1]],cil:.7,borde:3,tinta:2.2})}
 // escalera que baja al aljibe
 pieza(tiembla(lin([[1176,520],[1276,520],[1300,566],[1190,566]]),1.6),{base:'#6a4826',...MADERA,borde:5,tinta:2.6});pieza(tiembla(lin([[1188,527],[1268,527],[1286,558],[1202,558]]),1),{base:'#0f0804',tex:[],borde:0,tinta:2.1});for(let i=0;i<3;i++)linea([[1196+i*3,532+i*9],[1272+i*5,532+i*9]],4,1,'#6b4a28',false);halo(1236,540,80,'#7fb8c8',.35);
 arco(74,500);acabar('entonadores')}
// Fuelle grande, sin tapa de arriba. Origen abajo: al apretar se encoge en vertical.
function fuelleAlto(){pliegues(0,-164,150,164,5,'#8a5236',false);pieza(rec(-86,-8,172,16,1.4),{base:'#7a5530',...MADERA,vol:.3,borde:4,tinta:2.3})}
function tapaFuelle(){pieza(rec(-88,-10,176,20,1.6),{base:'#8a5f34',...MADERA,vol:.35,trama:.3,borde:5,tinta:2.5});for(const x of[-74,74])remache(x,0,4)}
// Roto por el que se escapa el aire, y el remiendo. Origen en el centro.
function roto(){const q=[];for(let i=0;i<12;i++){const t=i/12*6.283,r=i%2?17:34;q.push([Math.cos(t)*r*1.1,Math.sin(t)*r])}pieza(tiembla(lin(q),1.4),{base:'#160c07',tex:[],borde:0,tinta:2.6})}
function remiendoFuelle(){pieza(tiembla(sm([[-46,-30],[0,-38],[44,-32],[48,28],[4,36],[-46,30]],true,4),1.2),{base:'#b67c4e',...CUERO,vol:.4,trama:.3,borde:4,tinta:2.5});costura([[-38,-24],[0,-31],[37,-26],[41,22],[4,29],[-39,24],[-38,-24]],'#e8d6a8',5)}
// Ruedas de madera de tres tamaños. Origen en el eje.
const ruedaDientes=(r,n,base)=>()=>{const p=[];for(let i=0;i<n*4;i++){const t=i/(n*4)*6.283,q=i%4<2?r:r-10;p.push([Math.cos(t)*q,Math.sin(t)*q])}pieza(tiembla(lin(p,true,3),.7),{base,tex:[['vetaH',1],['mancha',.7],'grano'],vol:.7,trama:.3,borde:5,tinta:2.5});for(let i=0;i<n;i++){const t=(i+.25)/n*6.283;if(n<8)pieza(eli(Math.cos(t)*r*.55,Math.sin(t)*r*.55,r*.13,r*.13,.5),{base:'#1a0f07',tex:[],borde:0,tinta:1.8})}
 if(n>=8)for(let i=0;i<6;i++){const t=i/6*6.283;pieza(eli(Math.cos(t)*r*.55,Math.sin(t)*r*.55,r*.17,r*.17,.6),{base:'#1a0f07',tex:[],borde:0,tinta:1.9})}pieza(eli(0,0,13,13,.5),{base:'#a5823f',tex:[['oxido',.8]],vol:.8,borde:3,tinta:2.3});remache(0,0,4)};
function ejeSolo(){pieza(eli(0,0,20,20,.7),{base:'#6b5b42',tex:[['oxido',1]],vol:.7,borde:3,tinta:2.4});pieza(rec(-7,-7,14,14,.6),{base:'#a5823f',tex:[['oxido',.6]],borde:2,tinta:2})}
// Hoja de la compuerta. Origen arriba, en el centro.
function hojaCompuerta(){pieza(rec(-74,0,148,196,1.6),{base:'#6b5b42',tex:[['oxido',1],['verdin',.5],['mancha',.8],'grano'],vol:.4,trama:.35,borde:6,tinta:2.7});for(const y of[44,100,156])pieza(rec(-74,y-6,148,12,1),{base:'#8b6a35',tex:[['oxido',1]],borde:3,tinta:2});for(const x of[-62,62])for(const y of[14,72,128,182])remache(x,y,3.4);pieza(eli(0,100,22,22,.8),{base:'#a5823f',tex:[['oxido',.8]],vol:.8,borde:4,tinta:2.4})}
// Bocanada que viaja por un tubo. Origen en el centro.
function bocanada(){halo(0,0,34,'#fff0c4',.95);pieza(eli(0,0,13,12,1),{base:'#f4e6c0',tex:[],vol:.4,borde:2,tinta:2})}

/* ---------- Objetos ---------- */
// Farol de mano. Origen en el centro.
function farolMano(encendido=true){linea([[-18,-34],[-12,-54],[12,-54],[18,-34]],4,1,'#1a0f07');linea([[-18,-34],[-12,-54],[12,-54],[18,-34]],2,1,'#a08850');pieza(tiembla(lin([[-18,-36],[18,-36],[25,-26],[-25,-26]]),.7),{base:'#8b6a35',tex:[['oxido',1]],vol:.4,borde:3,tinta:2.2});if(encendido)halo(0,2,64,'#ffc868',.6);pieza(rec(-20,-26,40,48,.9),{base:encendido?'#ffd98a':'#5a5140',tex:['grano'],vol:.5,borde:3,tinta:2.3});if(encendido)pieza(tiembla(sm([[0,-18],[9,2],[0,16],[-9,2]],true,2),.4),{base:'#fff3cf',tex:[],borde:0,tinta:1.5});for(const x of[-9,9])linea([[x,-26],[x,22]],2,1,undefined,false);pieza(rec(-25,20,50,11,.8),{base:'#8b6a35',tex:[['oxido',1]],borde:3,tinta:2.2})}
// Plantilla de papel con el dibujo del parche. Origen en el centro.
function patronObjeto(){pieza(tiembla(sm([[-36,-26],[0,-32],[36,-27],[33,4],[37,28],[0,31],[-34,28],[-38,2]],true,4),1),{base:'#e2cf9e',tex:[['mancha',.6],'grano'],vol:.3,borde:4,tinta:2.3});for(const p of[[[-20,-14],[2,-18],[20,-12],[20,12],[-2,18],[-20,12],[-20,-14]]]){const z=lin(p,false,9);for(let i=0;i<z.length-1;i+=2)linea([z[i],z[i+1]],2.6,1,'#a5321f',false)}pieza(eli(28,-22,4,4,.3),{base:'#1a0f07',tex:[],borde:0,tinta:1.3})}
function parcheObjeto(){c.save();c.scale(.82,.82);remiendoFuelle();c.restore()}
function retalObjeto(){pieza(tiembla(sm([[-32,-12],[-8,-26],[24,-20],[34,4],[14,22],[-14,18],[-34,14]],true,4),1.2),{base:'#a0683f',...CUERO,vol:.5,trama:.35,borde:4,tinta:2.4});for(const[x,y]of[[-10,-6],[12,2]])pieza(eli(x,y,4,4,.4),{base:'#2a180d',tex:[],borde:0,tinta:1.5});linea([[20,14],[32,26],[26,34],[38,38]],2.4,1,'#d8bf8a')}
function ruedaObjeto(){ruedaDientes(34,6,'#a07a48')()}
Object.assign(IC,{farol(){enIcono(.95,0,8,farolMano)},patron(){enIcono(.98,0,0,patronObjeto)},parche(){enIcono(.98,0,0,parcheObjeto)},retal(){enIcono(1.02,0,-2,retalObjeto)},rueda(){enIcono(1.06,0,0,ruedaObjeto)},tapon(){enIcono(1.05,0,22,tapon)},
 bostezar(){relleno(eli(0,0,34,33,.6));for(const s of[-1,1])linea([[s*8,-13],[s*15,-17],[s*22,-12]],3.4);c.fillStyle='#3a1a10';c.fill(P(eli(0,10,13,15,.4)));tinta(eli(0,10,13,15,.4),2)},
 palmada(){for(const s of[-1,1])trazo([[s*14,-26],[s*26,-34]],4,false);trazo([[0,-30],[0,-42]],4,false);relleno(tiembla(sm([[-26,30],[-32,4],[-22,-4],[-16,-18],[-6,-20],[0,-18],[8,-20],[14,-14],[22,-10],[28,6],[24,30]],true,3),.6));for(const x of[-7,3,13])linea([[x,-16],[x,0]],2.2)}});
