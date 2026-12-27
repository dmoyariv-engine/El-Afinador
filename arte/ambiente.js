// Lo que se mueve sin que nadie lo toque: mecanismos, ropa al viento, bichos y el primer término.
const notaSuelta=doble=>()=>{const t=(p,w)=>{linea(p,w+3,1,'#1d120a',false);linea(p,w,1,'#efe2b8',false)};if(doble){t([[-9,10],[-9,-14],[11,-19],[11,5]],2.6);for(const[x,y]of[[-13,11],[7,6]])pieza(eli(x,y,6,4.6,.3,-.3),{base:'#efe2b8',tex:[],borde:0,tinta:1.7})}else{t([[3,8],[3,-18],[13,-9]],2.6);pieza(eli(-2,9,6.6,5,.3,-.3),{base:'#efe2b8',tex:[],borde:0,tinta:1.7})}};
const gotita=()=>pieza(sm([[0,-13],[6,0],[4,7],[-4,7],[-6,0]],true,3),{base:'#8fc4d0',tex:[],vol:.6,borde:1,tinta:1.4});
const hojaSuelta=()=>hojita(-8,0,17,0,'#a08a4a');
/** Rueda dentada maciza. */
function engranaje(r,n,col){const p=[];for(let i=0;i<n*4;i++){const t=i/(n*4)*6.283,k=(i%4<2)?r:r*.84;p.push([Math.cos(t)*k,Math.sin(t)*k])}pieza(tiembla(lin(p,true,5),.6),{base:col,...HIE,vol:.6,trama:.35,borde:5,tinta:2.3});pieza(eli(0,0,r*.62,r*.62,.6),{base:'#20160e',tex:[],borde:0,tinta:1.7});for(let i=0;i<5;i++){const t=i/5*6.283;linea([[0,0],[Math.cos(t)*r*.66,Math.sin(t)*r*.66]],r*.15+3,1,'#1d120a',false);linea([[0,0],[Math.cos(t)*r*.66,Math.sin(t)*r*.66]],r*.15,1,col,false)}pieza(eli(0,0,r*.2,r*.2,.4),{base:'#b08a4e',...HIE,vol:.8,borde:2,tinta:1.8})}
/** Rejilla redonda de ventilación; las aspas van aparte. */
function boca(){pieza(eli(0,0,50,50,.8),{base:'#7a6a48',...HIE,vol:.5,trama:.3,borde:4,tinta:2.4});pieza(eli(0,0,41,41,.6),{base:'#120d0a',tex:[],borde:0,tinta:1.9});for(let i=0;i<8;i++){const t=i/8*6.283+.2;remache(Math.cos(t)*45.5,Math.sin(t)*45.5,2)}}
function aspas(){for(let i=0;i<4;i++){c.save();c.rotate(i*1.571);pieza(tiembla(sm([[2,-3],[14,-13],[34,-12],[37,2],[18,4]],true,3),.6),{base:'#8a8468',...HIE,vol:.5,borde:2,tinta:1.7});c.restore()}pieza(eli(0,0,8,8,.3),{base:'#b08a4e',tex:[],vol:.8,borde:1,tinta:1.7})}
const agujaReloj=(l,w)=>()=>{linea([[0,4],[0,-l]],w+1.6,1,'#1d120a',false);linea([[0,4],[0,-l]],w,1,'#3a2614',false)};
const pendulo=()=>{linea([[0,0],[0,34]],3,1,'#1d120a',false);linea([[0,0],[0,34]],1.6,1,'#b08a4e',false);pieza(eli(0,38,8,8,.3),{base:'#c99a4c',...HIE,vol:.8,borde:2,tinta:1.6})};
const agujaPresion=()=>{linea([[0,3],[0,-13]],2.4,1,'#8c2a1a',false);punto(0,0,2.6)};
/** Tizne: vive en los tubos, es toda pelo y ojos, y se esconde en cuanto la miran. */
function tizne(){for(let i=0;i<64;i++){const t=i/64*6.283,k=rr(20,29);linea([[Math.cos(t)*13,Math.sin(t)*12-20],[Math.cos(t+rr(-.2,.2))*k,Math.sin(t)*k*.86-20]],rr(1.4,2.6),.95,['#2a211c','#3a2f28','#4a3d33'][i%3])}pieza(eli(0,-20,18,16,1.4),{base:'#33291f',tex:['grano'],vol:.5,borde:3,tinta:0});for(const s of[-1,1]){pieza(eli(s*8,-22,7,8,.3),{base:'#f3ecd0',tex:[],borde:0,tinta:1.5});punto(s*7,-21,3)}for(const s of[-1,1])linea([[s*8,-4],[s*9,1]],2.4,.95,'#2a211c')}
/** Dos ojos en lo oscuro. */
const ojillos=()=>{for(const s of[-1,1]){halo(s*11,0,20,'#ffd98a',.35);pieza(eli(s*11,0,7,8.6,.3),{base:'#f6e8b8',tex:[],borde:0,tinta:0});punto(s*10,1,3)}};
/** Ratón de sótano, mirando a la derecha. */
function raton(){linea([[-22,-6],[-38,-10],[-48,-2],[-60,-6]],2.6,.95,'#8a6a5a');pieza(tiembla(sm([[-24,0],[-22,-15],[-4,-20],[12,-15],[26,-5],[12,0]],true,3),.6),{base:'#7a6e62',tex:['mancha','grano'],vol:.6,trama:.3,borde:3,tinta:1.9});pieza(eli(6,-19,7,8,.4),{base:'#9a7a6a',tex:['grano'],borde:2,tinta:1.6});punto(16,-10,2);punto(27,-5,2.4,'#3a1c16');for(const y of[-4,-2])linea([[22,y-1],[32,y+1]],.8,.7);for(const x of[-14,4])linea([[x,-1],[x+3,2]],2.4)}
/** Caracol: su casa es una trompa. */
function caracol(){pieza(tiembla(sm([[-30,0],[-16,-7],[14,-8],[24,-20],[34,-20],[34,-6],[24,0]],true,3),.5),{base:'#a89a6a',tex:['mancha','grano'],vol:.4,borde:2,tinta:1.7});for(const[a,b]of[[[29,-19],[33,-31]],[[33,-18],[41,-27]]]){linea([a,b],1.8);punto(b[0],b[1],2.4)}pieza(tiembla(sm([[-24,-6],[-26,-26],[-10,-38],[8,-30],[12,-12],[2,-5]],true,4),.6),{base:'#b08a48',...HIE,vol:.8,trama:.25,borde:3,tinta:2});linea([[-14,-10],[-18,-22],[-8,-30],[2,-22],[-4,-14],[-9,-20]],2,.9);pieza(tiembla(sm([[-22,-26],[-40,-38],[-34,-46],[-14,-34]],true,3),.5),{base:'#b08a48',...HIE,vol:.6,borde:2,tinta:1.7})}
/** Pajarito de alambre y trapo, mirando a la derecha. */
function pajarito(){linea([[-3,-6],[-4,0]],1.6);linea([[3,-6],[4,0]],1.6);pieza(tiembla(sm([[-18,-16],[-6,-24],[8,-24],[14,-14],[4,-5],[-8,-6]],true,3),.5),{base:'#4f7a8a',...TEL,vol:.6,trama:.3,borde:2,tinta:1.7});linea([[-16,-15],[-28,-21]],3.4,.95,'#8c3d2a');pieza(sm([[13,-19],[24,-15],[13,-12]],true,3),{base:'#e0a03c',tex:[],borde:1,tinta:1.3});punto(8,-18,1.9);pieza(tiembla(sm([[-12,-14],[0,-18],[4,-11],[-6,-8]],true,3),.4),{base:'#3a5a6a',...TEL,borde:1,tinta:1.3})}
/** Pez de hojalata. Origen en el centro, mirando a la derecha. */
function pez(){pieza(tiembla(sm([[22,0],[4,-12],[-14,-2],[-28,-12],[-25,0],[-28,12],[-14,3],[4,12]],true,3),.5),{base:'#c9704f',...HIE,vol:.7,borde:2,tinta:1.8});for(const x of[-4,3])linea([[x,-8],[x-4,0],[x,8]],1.2,.7);punto(13,-3,2.2)}
/** Cubo colgado de una cuerda. Origen arriba de la cuerda. */
const cuboColgado=()=>{linea([[0,0],[0,126]],2.6,.95,'#8a6a42',false);en(0,172,1,()=>cubo('#5f7a86'))};
/** Móvil de tubitos. Origen en el gancho. */
function campanillas(){linea([[0,0],[0,12]],2);pieza(rec(-26,11,52,8,.8),{base:'#7a5630',...MAD,borde:2,tinta:1.7});[[-20,34],[-10,46],[0,56],[10,44],[20,30]].forEach(([x,l],i)=>{linea([[x,19],[x,27]],1.2);pieza(rec(x-3.6,27,7.2,l,.4),{base:['#b08a48','#6f9a8c','#b0704a','#8a9aa0','#c9a45a'][i],...HIE,cil:.8,borde:1,tinta:1.4})})}
/** Farolillo de papel. Origen en el gancho. */
const lampion=(col,luz)=>()=>{linea([[0,0],[0,10]],1.8);halo(0,36,58,luz,.5);pieza(tiembla(sm([[-11,14],[11,14],[25,36],[11,58],[-11,58],[-25,36]],true,4),.6),{base:col,tex:[['mancha',.4]],vol:.3,borde:3,tinta:1.8,dentro(){halo(0,38,26,luz,.9)}});for(const k of[-.5,0,.5])linea([[k*20,15],[k*46,36],[k*20,57]],1,.55);pieza(rec(-9,9,18,6,.4),{base:'#4a3420',tex:[],borde:1,tinta:1.4});linea([[0,58],[0,70]],1.8,.9,col)};
/** Molinillo de papel. Las aspas giran en su centro. */
const molinillo=()=>{for(let i=0;i<4;i++){c.save();c.rotate(i*1.571);pieza(tiembla(sm([[0,0],[5,-24],[22,-20],[14,-6]],true,3),.4),{base:i%2?'#e0b04a':'#c0604a',...TEL,borde:1,tinta:1.4});c.restore()}punto(0,0,3,'#3a2614')};
/** Veleta con forma de clave. Origen en el pie. */
const veletaPie=()=>{linea([[0,0],[0,-72]],5,1,'#17100a',false);linea([[0,0],[0,-72]],2.6,1,'#6a5a4a',false);linea([[-20,-34],[20,-34]],2.6);linea([[-14,-24],[14,-44]],1.8,.7)};
const veletaGiro=()=>{linea([[-46,0],[46,0]],4.6,1,'#17100a',false);linea([[-46,0],[46,0]],2.4,1,'#8a7a5a',false);pieza(lin([[40,-10],[60,0],[40,10]]),{base:'#8a7a5a',...HIE,borde:1,tinta:1.7});pieza(tiembla(sm([[-46,0],[-60,-16],[-34,-20],[-14,-8],[4,-34],[18,-34],[14,-18],[24,-4],[6,-2]],true,4),.7),{base:'#7a5a4a',...HIE,vol:.5,borde:3,tinta:2})};
/** Ascensor de los tubos lejanos, con un vecino dentro. */
function ascensor(){linea([[0,-400],[0,-54]],1.8,.7,'#4a3a28',false);pieza(rec(-22,-54,44,54,.8),{base:'#7a6a4a',tex:[['mancha',.5]],vol:.3,borde:3,tinta:1.6});pieza(rec(-15,-46,30,30,.6),{base:'#ffd58a',tex:[],borde:2,tinta:1.2});pieza(sm([[-7,-16],[-8,-28],[0,-38],[8,-28],[7,-16]],true,3),{base:'#4a3a28',tex:[],borde:0,tinta:0})}
/** Globo remendado que cruza a lo lejos. */
function globo(){for(const x of[-14,14])linea([[x*2,-52],[x,-10]],1.3,.9);pieza(tiembla(sm([[0,-150],[44,-128],[52,-90],[30,-56],[-30,-56],[-52,-90],[-44,-128]],true,5),.9),{base:'#b06a4a',...TEL,vol:.5,borde:4,tinta:1.9,dentro(){for(const[x,q]of[[-36,'#4f8a8c'],[4,'#d8b060'],[38,'#4f8a8c']])pieza(sm([[x*.2,-152],[x-8,-110],[x*.8-6,-54],[x*.8+8,-54],[x+10,-110]],true,4),{base:q,...TEL,borde:2,tinta:1.1})}});pieza(rec(-16,-12,32,20,.9),{base:'#8c6a42',...MAD,borde:2,tinta:1.6});punto(-5,-16,4,'#3a2a1c');punto(6,-15,3.4,'#5a3a2a')}
/** Papel que se lleva el viento. */
const papelSuelto=()=>partitura(.8);
/** Lienzo de niebla que pasa despacio entre un plano y otro. */
const bruma=()=>{const g=c.createRadialGradient(0,0,0,0,0,300);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');c.save();c.scale(1,.24);c.fillStyle=g;c.beginPath();c.arc(0,0,300,0,7);c.fill();c.restore()};
/** Haz de luz que baja en diagonal. */
const rayo=()=>{const g=c.createLinearGradient(0,0,0,460);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');c.save();c.filter=`blur(${9*S}px)`;c.fillStyle=g;c.beginPath();c.moveTo(-26,0);c.lineTo(26,0);c.lineTo(96,460);c.lineTo(-96,460);c.closePath();c.fill();c.restore()};

/* ---------- Primer término ---------- */
/** Dibuja algo muy cerca de quien mira: casi a contraluz y desenfocado. */
const frente=(dibujo,oscuro='rgba(10,8,8,.7)',b=2.2)=>()=>{const l=c,k=document.createElement('canvas');k.width=l.canvas.width;k.height=l.canvas.height;c=k.getContext('2d');c.setTransform(l.getTransform());dibujo();c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle=oscuro;c.fillRect(0,0,k.width,k.height);c.restore();c=l;c.save();c.setTransform(1,0,0,1,0,0);c.filter=`blur(${b*S}px)`;c.drawImage(k,0,0);c.restore()};
const FRENTE={
 helecho:frente(()=>{en(-70,20,2.1,()=>helecho('#6f8a46',8,74));en(80,24,1.8,()=>helecho('#5d7a40',8,74));en(0,16,2.3,()=>helecho('#6a8444',9,74))}),
 ramas:frente(()=>{for(const[x,l]of[[10,250],[52,190],[100,120],[150,150],[204,84],[258,50]])liana(x,-14,l,V.musgo,27);linea([[-20,2],[120,8],[300,-10]],16,1,'#3a2a1a')}),
 tubo:frente(()=>{canoViejo([[-30,20],[-30,-150],[0,-190],[60,-190],[250,-190]],52,'#7a6238');en(-30,-60,1.5,()=>engranaje(44,9,'#a5523a'))}),
 engranaje:frente(()=>engranaje(150,18,'#8a6a40')),
 cadena:frente(()=>{for(let i=0;i<9;i++)tinta(i%2?eli(0,i*31,5,18,.4):eli(0,i*31,12,19,.5),7,true,1,'#6a5a48');linea([[0,268],[2,296],[22,310],[34,292]],10,1,'#6a5a48')}),
 tela:frente(()=>{pieza(tiembla(sm([[-30,-20],[330,-20],[300,30],[250,10],[216,96],[170,30],[120,170],[70,60],[20,210],[-30,190]],true,6),2),{base:'#a5432c',...TEL,trama:.3,borde:8,tinta:3})}),
 tarros:frente(()=>{en(-110,8,3,()=>frasco('#c98a3a',34,26));en(-20,8,3.4,()=>frasco('#8a4a6a',26,24));en(66,8,3,()=>botella('#5f7aa0',44));en(136,8,2.8,()=>frasco('#a5432c',24,26))}),
 setas:frente(()=>{en(-70,14,3,()=>seta('#a5583a'),-.14);en(80,16,2.4,()=>seta('#a5583a'),.16);en(4,14,3.8,()=>seta('#b0663a'))}),
 baranda:frente(()=>{linea([[-340,-84],[340,-92]],20,1,'#6a4a2c',false);linea([[-340,-20],[340,-24]],12,1,'#6a4a2c',false);for(let x=-300;x<=300;x+=100){linea([[x,20],[x+2,-88]],13,1,'#6a4a2c',false)}en(120,-92,1.5,()=>enredadera([[-90,0],[-40,8],[10,-4],[80,6]],V.agua,20))}),
 libros:frente(()=>{en(-70,8,2.8,()=>libros(5));en(66,8,2.5,()=>baul('#6a4a5a'))}),
 juncos:frente(()=>{for(let i=0;i<22;i++){const x=rr(-150,150),a=rr(-.25,.25),l=rr(110,210);linea([[x,20],[x+a*l*.4,-l*.6],[x+a*l,-l]],rr(5,10),1,V.agua[i%4]);if(i%4==0)pieza(eli(x+a*l,-l-8,7,20,.6,a),{base:'#7a4a2c',tex:['grano'],borde:2,tinta:2})}}),
 rocas:frente(()=>{for(const[x,y,a,b]of[[-130,10,90,60],[10,24,110,76],[140,14,84,54]])pieza(tiembla(eli(x,y,a,b,4),3),{base:'#5a4a6a',tex:['mancha','grano'],vol:.6,borde:8,tinta:3});en(-52,-28,2.2,()=>cristales());en(96,-26,1.6,setas('#3a7a94','#7fe8dc'))},'rgba(8,5,14,.6)'),
};
