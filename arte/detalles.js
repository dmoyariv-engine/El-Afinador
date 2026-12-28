// La vida de la ciudad: el color de cada zona y todo lo que sus vecinos dejaron por el camino.
// Las piezas de este archivo se dibujan con su origen en la base, salvo que se diga otra cosa.
const en=(x,y,e,f,g=0)=>{c.save();c.translate(x,y);c.scale(e,Math.abs(e));if(g)c.rotate(g);f();c.restore()};
const MAD={tex:[['vetaH',1],['mancha',.8],'grano']},HIE={tex:[['oxido',1],['verdin',.6],'grano']},TEL={tex:[['mancha',.8],['cuero',.35],'grano']},PAP={tex:[['mancha',.9],['cuero',.3],'grano']};

/* ---------- Color ---------- */
// tono y al: hacia dónde vira todo y cuánto; luz: lo que tiñe lo claro; sombra: el color que asoma en lo oscuro;
// oscuro: el de las esquinas.
const ZONA={
 llegada:{tono:'#7c9a58',al:.26,luz:'#fdf6d2',sombra:'#0a2012',oscuro:'5,13,7'},
 calle:{tono:'#4f8f92',al:.26,luz:'#fff2dc',sombra:'#07222b',oscuro:'5,12,16'},
 calleLejos:{tono:'#7fb3a8',al:.5,luz:'#f7f4dc',sombra:'#0a2226',oscuro:'6,14,16'},
 taller:{tono:'#a4553c',al:.16,luz:'#fff0d8',sombra:'#200b0c',oscuro:'18,6,5'},
 galeria:{tono:'#3f9a90',al:.3,luz:'#f3f8e2',sombra:'#062524',oscuro:'3,14,14'},
 sotano:{tono:'#4a6fa0',al:.3,luz:'#fff0dc',sombra:'#0a1730',oscuro:'5,8,18'},
 tejados:{tono:'#8a5a96',al:.24,luz:'#ffeede',sombra:'#150d24',oscuro:'10,6,20',velo:'rgba(26,16,48,.3)'},
 ciudad:{tono:'#b0668c',al:.3,luz:'#ffeadb',sombra:'#1d1030',oscuro:'14,7,20'},
 desvan:{tono:'#8a6ea0',al:.24,luz:'#fff1e6',sombra:'#170f28',oscuro:'10,6,16'},
 pasarela:{tono:'#6aa6b4',al:.36,luz:'#f8f8e8',sombra:'#0a222c',oscuro:'5,12,17'},
 puente:{tono:'#d59a34',al:.3,luz:'#fff2c4',sombra:'#241206',oscuro:'18,9,2'},
 camara:{tono:'#3f8a5c',al:.3,luz:'#fbf6d4',sombra:'#061d12',oscuro:'3,13,8'},
 pozo:{tono:'#4f8a6a',al:.3,luz:'#fff4d0',sombra:'#071d17',oscuro:'3,12,9'},
 plaza:{tono:'#c4705c',al:.2,luz:'#fff0dc',sombra:'#1c0f1c',oscuro:'16,7,9'},
 plazaLejos:{tono:'#d98a78',al:.3,luz:'#fff0dc',sombra:'#22121c',oscuro:'16,7,9'},
 curtiduria:{tono:'#c79a2c',al:.2,luz:'#fff3cc',sombra:'#1c1024',oscuro:'14,8,12'},
 entonadores:{tono:'#4f6fb0',al:.26,luz:'#fff1dc',sombra:'#0a1430',oscuro:'5,8,20'},
 mina:{tono:'#6a4f9a',al:.3,luz:'#fff0e4',sombra:'#150b26',oscuro:'8,4,16'},
 columnas:{tono:'#2f9aa0',al:.2,luz:'#f2fbf2',sombra:'#05202a',oscuro:'2,12,16'},
 zancos:{tono:'#6aa6b4',al:.3,luz:'#f8f8e8',sombra:'#0a1c24',oscuro:'6,12,16'},
 acecho:{tono:'#3f8a5c',al:.24,luz:'#fbf6d4',sombra:'#061c12',oscuro:'4,13,8'},
 enjambre:{tono:'#c79a2c',al:.14,luz:'#fff3cc',sombra:'#1c1028',oscuro:'14,8,14'},
 pulmones:{tono:'#c4506a',al:.18,luz:'#fff0e4',sombra:'#220a1c',oscuro:'18,5,12'},
 muralla:{tono:'#6f93b8',al:.34,luz:'#fff6dc',sombra:'#0a1a34',oscuro:'6,12,24'},
 patio:{tono:'#b8563c',al:.18,luz:'#fff0d4',sombra:'#160c1c',oscuro:'14,8,14'},
 patioLejos:{tono:'#7fa0c0',al:.34,luz:'#fff4d8',sombra:'#101a34',oscuro:'8,12,24'},
 banda:{tono:'#9a3a58',al:.26,luz:'#fff0d8',sombra:'#1e0a1a',oscuro:'18,5,12'},
 palomar:{tono:'#8fb0b8',al:.36,luz:'#fffaea',sombra:'#0c1c26',oscuro:'8,14,20'},
 fundicion:{tono:'#d0702c',al:.22,luz:'#fff0d0',sombra:'#04161e',oscuro:'10,6,8'},
 torre:{tono:'#4a5fa8',al:.36,luz:'#fff6d0',sombra:'#080f2c',oscuro:'5,7,20'},
 bastion:{tono:'#a08a4c',al:.2,luz:'#fff6de',sombra:'#14121a',oscuro:'10,9,12'},
 rebote:{tono:'#b8483a',al:.2,luz:'#fff2d8',sombra:'#160a1c',oscuro:'14,6,14'},
 fuera:{tono:'#6f8fc0',al:.3,luz:'#fff2d6',sombra:'#0a1230',oscuro:'6,8,22'},
 garganta:{tono:'#c4506a',al:.22,luz:'#fff0e4',sombra:'#220a18',oscuro:'18,5,10',velo:'rgba(60,20,26,.2)'},
};
let OSCURO='14,7,2';
/** Vira los colores de lo ya dibujado sin salirse de ello. El suelo cambia menos: la madera sigue siendo madera. */
function matiz({tono,al,luz,sombra,suelo=.4}){const l=c.canvas,k=document.createElement('canvas');k.width=l.width;k.height=l.height;k.getContext('2d').drawImage(l,0,0);
 c.save();c.setTransform(1,0,0,1,0,0);const todo=(modo,col,a)=>{const g=c.createLinearGradient(0,0,0,l.height),t=q=>col+Math.round(q*255).toString(16).padStart(2,'0');g.addColorStop(0,t(a));g.addColorStop(.6,t(a));g.addColorStop(.72,t(a*suelo));g.addColorStop(1,t(a*suelo));c.globalCompositeOperation=modo;c.fillStyle=g;c.fillRect(0,0,l.width,l.height)};
 todo('color',tono,al*.4);todo('soft-light',tono,al*.9);todo('multiply',luz,.9);todo('screen',sombra,.8);c.globalCompositeOperation='destination-in';c.drawImage(k,0,0);c.restore()}
/** Último paso de un fondo: su color, sus detalles y las esquinas en sombra. */
function acabar(zona,cierre=penumbra){const z=ZONA[zona];matiz(z);DETALLES[zona]?.();if(z.velo){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=z.velo;c.fillRect(0,0,4000,H);c.restore()}OSCURO=z.oscuro;cierre();OSCURO='14,7,2'}

/* ---------- Verde ---------- */
const VERDES=['#6f7f3c','#5d7340','#7f8a46','#56683a'];
const hojita=(x,y,l,a,col)=>{c.save();c.translate(x,y);c.rotate(a);pieza(tiembla(sm([[0,0],[l*.42,-l*.32],[l,0],[l*.42,l*.32]],true,3),.4),{base:col,tex:[['mancha',.6],'grano'],borde:1.2,bb:1.4,tinta:1});linea([[0,0],[l*.8,0]],.7,.5);c.restore()};
/** Enredadera a lo largo de una línea. */
function enredadera(pts,verdes=VERDES,talla=13,paso=11){linea(pts,2.6,.9,'#2c2612');const z=sm(pts,false,paso);z.forEach(([x,y],i)=>{const[u,v]=z[Math.min(z.length-1,i+1)],t=Math.atan2(v-y,u-x)||1.5;hojita(x,y,talla*rr(.7,1.25),t+(i%2?1:-1)*rr(.6,1.3),verdes[R()*verdes.length|0])})}
const liana=(x,y,l,v=VERDES,talla=12)=>enredadera([[x,y],[x+rr(-7,7),y+l*.35],[x+rr(-9,9),y+l*.7],[x+rr(-5,5),y+l]],v,talla);
function helecho(col='#5d7340',n=7,l=64){for(let i=0;i<n;i++){const a=-1.571+(i-(n-1)/2)*(2.1/n)+rr(-.08,.08),q=l*rr(.8,1.15),cae=Math.cos(a)*q*.3;const p=[];for(let k=0;k<=5;k++){const t=k/5;p.push([Math.cos(a)*q*t+cae*t*t,Math.sin(a)*q*t*1.12+Math.abs(Math.cos(a))*q*.42*t*t])}linea(p,1.7,.9,'#2c2612');const z=sm(p,false,6);for(let k=2;k<z.length-1;k++){const[x,y]=z[k],[u,v]=z[k+1],t=Math.atan2(v-y,u-x),m=(1-k/z.length)*13+3;for(const s of[-1,1])hojita(x,y,m,t+s*1.05,col)}}}
function mata(col='#7f8a46',n=9,l=26){for(let i=0;i<n;i++){const x=rr(-14,14),a=rr(-.5,.5)+x*.025,q=l*rr(.55,1.1);linea([[x,1],[x+a*q*.4,-q*.6],[x+a*q,-q]],rr(1.6,2.8),.95,'#2c2612');linea([[x,1],[x+a*q*.4,-q*.6],[x+a*q,-q]],rr(.9,1.6),1,col)}}
/** Hierba que sale por las juntas del suelo. */
const hierba=(x0,x1,n,col,l=22)=>{for(let i=0;i<n;i++)en(rr(x0,x1),[494,516,546,588][R()*4|0]+rr(-1,1),rr(.6,1.15),()=>mata(col,6,l))};
/** Musgo sobre un canto: (x, y) es su extremo izquierdo. */
function musgo(x,y,w,col='#6d7d3e'){const p=[[x,y+3]];for(let u=0;u<=w;u+=9)p.push([x+u,y-rr(3,9)*Math.sin(Math.PI*Math.min(1,Math.max(.12,u/w)))]);p.push([x+w,y+3]);for(let u=w-6;u>6;u-=16)p.push([x+u,y+rr(3,9)]);pieza(tiembla(sm(p,true,4),.9),{base:col,tex:['mancha',['verdin',.7],'grano'],trama:.4,sep:3,borde:3,bb:2,tinta:1.1,ta:.6})}
const flor=(x,y,l,col)=>{linea([[x,y],[x+rr(-3,3),y-l*.5],[x+rr(-4,4),y-l]],1.6,.95,'#3c4420');for(let i=0;i<5;i++){const t=i/5*6.283+.3;pieza(eli(x+Math.cos(t)*4,y-l+Math.sin(t)*4,3.2,3.2,.3),{base:col,tex:['grano'],borde:1,bb:1,tinta:.9})}pieza(eli(x,y-l,2.4,2.4,.2),{base:'#e8b84a',tex:[],borde:0,tinta:.8})};
/** Seta. brillo: color de su luz, si la tiene. */
function seta(col='#a5583a',e=1,brillo){c.save();c.scale(e,e);if(brillo)halo(0,-20,46,brillo,.55);pieza(tiembla(sm([[-5,1],[-4,-18],[4,-18],[6,1]],true,3),.5),{base:'#d8c8a0',tex:['mancha','grano'],cil:.6,borde:2,tinta:1.5});pieza(tiembla(sm([[-21,-15],[-14,-31],[0,-37],[14,-31],[21,-15],[0,-11]],true,4),.7),{base:col,tex:['mancha','grano'],vol:.7,trama:.25,borde:3,tinta:1.9});for(const[x,y]of[[-9,-24],[2,-30],[10,-21]])pieza(eli(x,y,2.6,2,.2),{base:brillo||'#ead9ac',tex:[],borde:0,tinta:.7});c.restore()}
const setas=(col,brillo)=>()=>{en(-18,0,.8,()=>seta(col,1,brillo),-.12);en(14,2,.62,()=>seta(col,1,brillo),.16);en(0,4,1,()=>seta(col,1,brillo))};
function maceta(planta,col='#a5583a'){planta?.();pieza(tiembla(lin([[-17,-26],[17,-26],[12,0],[-12,0]]),.7),{base:col,tex:['mancha',['chorro',.6],'grano'],cil:.6,trama:.3,borde:3,tinta:1.8});pieza(rec(-20,-32,40,9,.7),{base:col,tex:['mancha','grano'],cil:.6,borde:2,tinta:1.6})}
const conHelecho=(col,n=6,l=44)=>()=>en(0,-30,1,()=>helecho(col,n,l));
const conFlores=(col,n=5)=>()=>{for(let i=0;i<n;i++)flor(-12+i*24/(n-1),-28,rr(20,38),col);en(0,-28,.8,()=>mata('#6f7f3c',7,20))};
/** Pabellón de trompeta vieja, con tierra y una planta dentro. */
function trompeta(planta,col='#b08a48'){planta?.();pieza(tiembla(sm([[-34,-62],[-16,-46],[-7,-24],[-5,-2],[5,-2],[7,-24],[16,-46],[34,-62],[0,-56]],true,4),.7),{base:col,tex:[['oxido',.8],['verdin',.9],'grano'],vol:.7,trama:.3,borde:4,tinta:2.1});pieza(eli(0,-61,34,7,.5),{base:'#3a2a18',tex:['grano'],borde:2,tinta:1.7});linea([[0,-2],[2,8],[16,9],[17,-10],[8,-14]],5,1,'#1a0f07');linea([[0,-2],[2,8],[16,9],[17,-10],[8,-14]],3,1,col)}

/* ---------- Cosas que alguien dejó ---------- */
function arcon(w=64,h=46,col='#7a5a34'){pieza(rec(-w/2,-h,w,h,1.4),{base:col,...MAD,vol:.35,trama:.35,borde:5,tinta:2.1});linea([[-w/2,-h*.52],[w/2,-h*.5]],1.6);for(const s of[-1,1]){pieza(rec(s*(w/2-6)-4,-h,8,h,.7),{base:col,...MAD,borde:2,tinta:1.5});for(const y of[-h*.8,-h*.2])remache(s*(w/2-6),y,1.6)}}
function saco(col='#a08a5c'){pieza(tiembla(sm([[-24,1],[-28,-24],[-16,-46],[-8,-52],[10,-52],[17,-44],[27,-22],[24,1]],true,5),1.1),{base:col,tex:[['cuero',.8],['mancha',.8],'grano'],vol:.7,trama:.4,borde:5,tinta:2});linea([[-13,-46],[0,-43],[14,-46]],2.4,.9,'#4a3418');linea([[-6,-51],[-13,-62]],2,.8);linea([[6,-52],[11,-63]],2,.8)}
const botella=(col='#5f8a6a',h=34)=>{pieza(tiembla(sm([[-8,0],[-9,-h*.6],[-3,-h*.75],[-3,-h],[3,-h],[3,-h*.75],[9,-h*.6],[8,0]],true,3),.4),{base:col,tex:['grano'],vol:.8,borde:2,tinta:1.6});linea([[-5,-h*.5],[-5,-6]],1.6,.6,'#f3ecd0');pieza(rec(-3.6,-h-5,7.2,6,.3),{base:'#c29a62',tex:[],borde:1,tinta:1.1})};
const frasco=(col,h=26,w=20)=>{pieza(tiembla(sm([[-w/2,0],[-w/2,-h*.8],[-w*.32,-h],[w*.32,-h],[w/2,-h*.8],[w/2,0]],true,3),.4),{base:col,tex:['grano'],vol:.8,borde:2,tinta:1.6});linea([[-w*.3,-h*.72],[-w*.3,-h*.2]],1.8,.6,'#f3ecd0');pieza(rec(-w*.4,-h-6,w*.8,7,.4),{base:'#8b6a35',tex:[],borde:1,tinta:1.2})};
function cubo(col='#6f7a78'){linea([[-15,-28],[0,-46],[15,-28]],1.8,.9);pieza(tiembla(lin([[-17,-28],[17,-28],[12,0],[-12,0]]),.8),{base:col,...HIE,cil:.8,borde:3,tinta:2});pieza(eli(0,-28,17,4,.4),{base:'#1a1410',tex:[],borde:0,tinta:1.6})}
function regadera(col='#5f7f7a'){linea([[12,-20],[34,-34]],6,1,'#1a0f07',false);linea([[12,-20],[34,-34]],4,1,col,false);pieza(tiembla(lin([[31,-42],[42,-34],[34,-27]]),.4),{base:col,...HIE,borde:1,tinta:1.4});pieza(tiembla(lin([[-15,-26],[14,-26],[17,0],[-18,0]]),.8),{base:col,...HIE,cil:.7,borde:3,tinta:2});linea([[-14,-24],[-28,-22],[-26,-6],[-17,-4]],2.6)}
function zapato(col='#6a3a2a'){pieza(tiembla(sm([[-15,0],[-16,-17],[-4,-18],[0,-10],[13,-7],[17,0]],true,3),.6),{base:col,...TEL,vol:.6,borde:3,tinta:1.8});linea([[-14,-2],[16,-1]],2.2,.9);for(const x of[-3,1,5])linea([[x-1,-13+x*.55],[x+5,-10+x*.5]],1.2,.9,'#d8c8a0')}
/** Las botas de una estatua: del resto no quedó nada. */
function estatua(){pieza(rec(-66,-52,132,52,1.6),{base:'#8c8672',tex:[['mancha',1],['chorro',.9],['verdin',.6],'grano'],vol:.35,trama:.4,borde:6,tinta:2.4});pieza(rec(-74,-62,148,14,1.4),{base:'#9a9480',tex:[['mancha',1],['verdin',.5],'grano'],borde:3,tinta:2.1});pieza(rec(-32,-42,64,26,1),{base:'#a5823f',...HIE,vol:.4,borde:3,tinta:1.7});for(const[x,h]of[[-18,9],[-8,14],[2,11],[12,16]])linea([[x,-22],[x,-22-h]],2.2,.9);
 for(const s of[-1,1])pieza(tiembla(sm([[s*18-11,-62],[s*18-11,-92],[s*18-5,-98],[s*18+3,-93],[s*18+9,-97],[s*18+10,-78],[s*18+24,-70],[s*18+25,-62]],true,4),1),{base:'#8c8672',tex:[['mancha',1],['chorro',.8],['verdin',.8],'grano'],vol:.6,trama:.4,borde:4,tinta:2.2});linea([[-52,-50],[-40,-30],[-46,-12]],1.6,.7)}
function silla(col='#6a4a2c'){for(const[a,b]of[[[-16,-34],[-19,0]],[[15,-34],[18,-8]],[[-9,-34],[-10,-3]],[[9,-34],[11,0]]])linea([a,b],4.4,1,'#1d120a',false),linea([a,b],2.6,1,col,false);for(const x of[-16,-3])linea([[x,-34],[x-4,-78]],4.4,1,'#1d120a',false),linea([[x,-34],[x-4,-78]],2.6,1,col,false);for(const y of[-74,-60])pieza(rec(-24,y,24,7,.8),{base:col,...MAD,borde:2,tinta:1.5});pieza(tiembla(lin([[-20,-40],[18,-40],[20,-33],[-22,-33]]),.7),{base:col,...MAD,borde:2,tinta:1.8})}
function monociclo(){linea([[0,-36],[4,-88]],5,1,'#1a0f07',false);linea([[0,-36],[4,-88]],3,1,'#8b6a35',false);pieza(tiembla(sm([[-14,-90],[-6,-97],[12,-95],[22,-89],[4,-84]],true,3),.5),{base:'#7a3a2a',...TEL,vol:.6,borde:2,tinta:1.8});pieza(eli(0,-32,32,32,.8),{base:'rgba(0,0,0,0)',tex:[],borde:0,tinta:4.4});tinta(eli(0,-32,28,28,.6),1.4);for(let i=0;i<6;i++){const t=i/6*3.14+.2;linea([[-Math.cos(t)*29,-32-Math.sin(t)*29],[Math.cos(t)*29,-32+Math.sin(t)*29]],1,.7,undefined,false)}pieza(eli(0,-32,5,5,.3),{base:'#8b6a35',tex:[],vol:.6,borde:1,tinta:1.4});linea([[0,-32],[13,-22],[20,-22]],3.4,1)}
function caballito(){linea([[-44,-8],[-20,1],[20,1],[44,-8]],6,1,'#1d120a');linea([[-44,-8],[-20,1],[20,1],[44,-8]],3.6,1,'#a5502c');for(const x of[-20,18])linea([[x,-2],[x*.7,-30]],6,1,'#1d120a',false),linea([[x,-2],[x*.7,-30]],4,1,'#8c6a42',false);pieza(tiembla(sm([[-30,-30],[-26,-50],[14,-50],[22,-72],[40,-78],[46,-62],[34,-58],[28,-32],[0,-26]],true,5),1),{base:'#a98a5c',tex:[['mancha',.9],'grano'],vol:.6,trama:.3,borde:4,tinta:2.1});linea([[-30,-46],[-42,-38],[-40,-22]],4,.95,'#4a3018');linea([[20,-74],[8,-60],[10,-48]],5,.95,'#4a3018');punto(36,-70,1.8);pieza(tiembla(sm([[-14,-53],[8,-53],[6,-38],[-12,-38]],true,3),.5),{base:'#8c3d2a',...TEL,borde:2,tinta:1.4})}
function peonza(col='#4d7a78'){pieza(tiembla(sm([[-13,-18],[0,-24],[13,-18],[2,0],[-1,0]],true,3),.4),{base:col,...MAD,vol:.7,borde:2,tinta:1.7});linea([[0,-22],[0,-30]],2.6);linea([[-11,-15],[0,-12],[11,-15]],1.6,.9,'#e8c878')}
function muneco(){pieza(tiembla(sm([[-10,0],[-12,-20],[0,-26],[12,-20],[10,0]],true,3),.6),{base:'#6a5a8a',...TEL,vol:.5,borde:2,tinta:1.7});pieza(eli(0,-33,10,10,.6),{base:'#d8b488',...TEL,vol:.4,borde:2,tinta:1.7});for(const s of[-1,1]){linea([[s*10,-18],[s*20,-8]],3.6,.95);linea([[s*3-3,-36],[s*3+1,-32]],1.3,1,undefined,false);linea([[s*3+1,-36],[s*3-3,-32]],1.3,1,undefined,false)}linea([[-4,-28],[4,-28]],1.1);for(const a of[-.6,0,.6])linea([[0,-42],[Math.sin(a)*10,-42-Math.cos(a)*8]],2,.9,'#8c3d2a')}
function atril(){for(const x of[-17,17,0])linea([[0,-30],[x,0]],3,1,'#1a1410',false);linea([[0,-24],[0,-84]],3.6,1,'#1a1410',false);c.save();c.translate(0,-98);c.transform(1,0,-.12,1,0,0);pieza(rec(-30,-22,60,40,.8),{base:'#4a4438',...HIE,borde:3,tinta:1.9});partitura(.86);c.restore()}
/** Hoja de música arrancada. Origen en el centro. */
function partitura(e=1,col='#dccfa4'){c.save();c.scale(e,e);pieza(tiembla(lin([[-22,-17],[20,-18],[23,14],[9,16],[-1,13],[-21,17]]),1.1),{base:col,...PAP,borde:3,tinta:1.3});for(let r=0;r<3;r++)for(let i=0;i<3;i++)linea([[-17,-12+r*9+i*2.2],[17,-12+r*9+i*2.2]],.6,.55,undefined,false);for(let i=0;i<7;i++){const x=-15+i*5,y=-10+(i%3)*9+rr(-2,2);punto(x,y,1.5);linea([[x+1.4,y],[x+1.4,y-5]],.8,.8,undefined,false)}c.restore()}
/** Papeles por el suelo. */
const papeles=(...lugares)=>{for(const[x,y,g]of lugares){c.save();c.translate(x,y);c.scale(1,.42);c.rotate(g);partitura(.95);c.restore()}};
/** Cartel despegado de la pared, solo con dibujos. Origen en el centro. */
function cartel(que,col='#cdb888',w=62,h=84){pieza(tiembla(lin([[-w/2,-h/2],[w/2,-h/2+2],[w/2-1,h/2-12],[w*.2,h/2-4],[-w*.12,h/2+3],[-w/2+1,h/2-6]]),1.5),{base:col,...PAP,trama:.2,borde:5,tinta:1.7});CARTEL[que](w,h);pieza(tiembla(lin([[w/2-15,-h/2+1],[w/2+1,-h/2+17],[w/2-17,-h/2+15]]),.7),{base:'#9a875c',tex:['mancha'],borde:2,tinta:1.3});for(const x of[-w/2+7])punto(x,-h/2+7,2,'#3a2614')}
const CARTEL={
 concierto(){for(let i=0;i<5;i++)pieza(rec(-20+i*8.4,-26+Math.abs(i-2)*6,6,34-Math.abs(i-2)*6,.4),{base:'#8c3d2a',tex:['mancha'],borde:1,tinta:1.1});linea([[-22,12],[22,12]],2.4,.9);for(const x of[-14,0,14])punto(x,24,3.4,'#3f6a68')},
 luna(){pieza(tiembla(sm([[8,-28],[-10,-20],[-14,-4],[-4,10],[12,12],[0,2],[-3,-10]],true,3),.5),{base:'#4a5f8a',tex:['mancha'],borde:1,tinta:1.3});for(const[x,y]of[[14,-14],[18,4],[-18,20],[4,26]])punto(x,y,2,'#4a5f8a')},
 ojo(){pieza(tiembla(sm([[-24,-6],[0,-22],[24,-6],[0,9]],true,3),.5),{base:'#ead9ac',tex:[],borde:1,tinta:1.7});pieza(eli(0,-7,8,8,.3),{base:'#3f6a48',tex:[],borde:1,tinta:1.3});punto(0,-7,3.4);linea([[-20,20],[20,20]],2,.8);linea([[-14,28],[14,28]],2,.8)},
 zapato(){en(-2,6,1.25,()=>zapato('#8c3d2a'));linea([[-18,20],[18,20]],2,.8)},
 nota(){linea([[-8,12],[-8,-22],[14,-28],[14,6]],3.4,.95,undefined,false);pieza(eli(-13,13,7,5,.3),{base:'#8c3d2a',tex:[],borde:0,tinta:1.2});pieza(eli(9,7,7,5,.3),{base:'#8c3d2a',tex:[],borde:0,tinta:1.2});linea([[-20,28],[20,28]],2,.8)},
 calla(){pieza(eli(0,-8,17,18,.5),{base:'#d8a878',tex:['mancha'],borde:1,tinta:1.6});linea([[0,14],[0,-6]],5,.95);linea([[-9,-12],[-4,-12]],1.8);linea([[4,-12],[9,-12]],1.8);linea([[-18,28],[18,28]],2,.8)},
};
/** Retrato enmarcado. Origen en el centro. */
function retrato_(quien,w=54,h=66,marco='#8b6a35'){pieza(rec(-w/2-6,-h/2-6,w+12,h+12,1.2),{base:marco,tex:[['oxido',.8],['veta',.6],'grano'],vol:.5,borde:4,tinta:2});c.save();const p=rec(-w/2,-h/2,w,h,.8);pieza(p,{base:'#5a4a34',tex:['mancha','grano'],borde:6,tinta:1.4,dentro(){en(0,h/2,.52,quien)}});c.restore()}
/** Reloj de pared sin agujas; las suyas van aparte. Origen en el centro. */
function relojPared(col='#7a5530'){pieza(tiembla(sm([[-34,-30],[0,-52],[34,-30],[36,36],[22,84],[-22,84],[-36,36]],true,5),1),{base:col,tex:[['veta',1],['mancha',.7],'grano'],vol:.4,trama:.35,borde:5,tinta:2.3});pieza(eli(0,0,27,27,.6),{base:'#e0d0a2',tex:['mancha','grano'],borde:4,tinta:2});for(let i=0;i<12;i++){const t=i/12*6.283;linea([[Math.cos(t)*21,Math.sin(t)*21],[Math.cos(t)*24,Math.sin(t)*24]],i%3?1.2:2.4,.9,undefined,false)}pieza(rec(-15,38,30,40,.8),{base:'#17100a',tex:[],borde:0,tinta:1.7})}
function buzon(col='#a5432c'){pieza(rec(-5,-60,10,60,.8),{base:'#4a3a28',...HIE,borde:2,tinta:1.8});pieza(tiembla(sm([[-24,-58],[-24,-92],[-14,-106],[14,-106],[24,-92],[24,-58]],true,4),.8),{base:col,...HIE,vol:.6,trama:.3,borde:4,tinta:2.2});pieza(rec(-14,-90,28,5,.4),{base:'#160c06',tex:[],borde:0,tinta:1.4});en(4,-88,.5,()=>partitura(.8),.3);remache(0,-74,2)}
function telarana(x,y,s,e=1){for(let i=0;i<5;i++)linea([[x,y],[x+s*(74-i*17)*e,y+(4+i*19)*e]],.9,.55,'#e6dcc0');for(const k of[.3,.5,.72,1])linea([[x+s*74*k*e,y+4*k*e],[x+s*48*k*e,y+30*k*e],[x+s*6*k*e,y+80*k*e]],.8,.5,'#e6dcc0')}
/** Pared pelada: asoma el ladrillo. Origen en el centro. */
function desconchon(w,h,col='#8a5a42'){const p=[];for(let i=0;i<14;i++){const t=i/14*6.283,k=rr(.7,1.1);p.push([Math.cos(t)*w/2*k,Math.sin(t)*h/2*k])}pieza(tiembla(sm(p,true,5),1.4),{base:'#4a3426',tex:['mancha'],borde:5,tinta:1.6,ta:.6,dentro(){for(let y=-h/2,f=0;y<h/2;y+=13,f++)for(let x=-w/2-14*(f%2);x<w/2;x+=29)pieza(rec(x,y,27,11,.9),{base:col,tex:['mancha','grano'],borde:2,bb:2,tinta:1})}})}
const grietaPared=(pts,w=2)=>{linea(pts,w,.75);const z=sm(pts,false,24);for(let i=1;i<z.length-1;i+=2){const[x,y]=z[i];linea([[x,y],[x+rr(-16,16),y+rr(4,18)]],w*.6,.6)}};
/** Repisa con lo que se le ponga encima. Origen en el centro del canto superior. */
function repisa(w,cosas,col='#6a4826'){pieza(rec(-w/2,0,w,9,1),{base:col,...MAD,borde:3,tinta:1.9});for(const s of[-1,1])linea([[s*(w/2-10),9],[s*(w/2-18),24]],3,1,'#2a1b0e',false);cosas.forEach(([x,f])=>en(x,0,1,f))}
/** Rayuela de tiza en el suelo, en perspectiva. */
function rayuela(x,y,e=1){c.save();c.translate(x,y);c.scale(e,e*.5);const q=(a,b)=>tinta(lin([[a,b],[a+44,b],[a+44,b+44],[a,b+44]]),2.6,true,.6,'#e8dfc4',2);for(const[a,b]of[[0,0],[46,-24],[46,22],[92,0],[138,-24],[138,22],[184,0]])q(a,b);tinta(eli(250,22,24,24,1),2.6,true,.6,'#e8dfc4',2);c.restore()}
/** Dibujo de tiza de un niño: una familia de la mano. */
function tiza(col='#e8dfc4'){const t=(p,w=2)=>tinta(sm(p,false),w,false,.62,col,1);for(const[x,h]of[[-30,30],[0,38],[28,22]]){tinta(eli(x,-h-7,6,6,.5),2,true,.62,col,1);t([[x,-h],[x,-h*.4]]);t([[x,-h*.4],[x-6,0]]);t([[x,-h*.4],[x+6,0]]);t([[x-14,-h*.62],[x,-h*.8],[x+14,-h*.62]])}for(let i=0;i<5;i++)t([[52+i*7,0],[52+i*7,-20-Math.abs(i-2)*-4-14]],2.4);tinta(eli(-58,-52,9,9,.6),2,true,.62,col,1);for(let i=0;i<7;i++){const a=i/7*6.283;t([[-58+Math.cos(a)*13,-52+Math.sin(a)*13],[-58+Math.cos(a)*19,-52+Math.sin(a)*19]])}}
const ROPA={
 camisa:(col='#b85a44')=>{pieza(tiembla(sm([[-12,0],[12,0],[30,14],[25,27],[14,20],[15,52],[-15,52],[-14,20],[-25,27],[-30,14]],true,3),.9),{base:col,...TEL,vol:.3,trama:.35,borde:3,tinta:1.9});linea([[0,3],[0,50]],1,.6);for(const y of[14,28,42])punto(2,y,1.3)},
 calcetin:(col='#c9983f')=>{pieza(tiembla(sm([[-7,0],[7,0],[7,26],[20,34],[18,42],[2,41],[-7,32]],true,3),.6),{base:col,...TEL,trama:.3,borde:2,tinta:1.7});for(const y of[7,14,21])linea([[-7,y],[7,y]],2.4,.75,'#8c3d2a')},
 sabana:(col='#c8c0a4')=>{pieza(tiembla(sm([[-44,0],[44,1],[42,58],[22,64],[0,57],[-22,65],[-43,58]],true,5),1.4),{base:col,...TEL,trama:.3,borde:4,tinta:1.9});for(const x of[-24,2,26])linea([[x,4],[x+3,30],[x-2,56]],1.4,.5);pieza(rec(10,26,16,15,.8),{base:'#7a8a8c',...TEL,borde:1,tinta:1.2})},
 pantalon:(col='#4d6a86')=>pieza(tiembla(sm([[-15,0],[15,0],[18,56],[5,56],[1,22],[-4,56],[-17,56]],true,3),.8),{base:col,...TEL,vol:.3,trama:.35,borde:3,tinta:1.9}),
 vestido:(col='#6f8f6a')=>{pieza(tiembla(sm([[-10,0],[10,0],[12,22],[28,62],[0,66],[-28,62],[-12,22]],true,3),1),{base:col,...TEL,vol:.3,trama:.35,borde:3,tinta:1.9});linea([[-12,23],[12,23]],2.4,.9,'#8c3d2a');for(const[x,y]of[[-10,40],[6,36],[14,52],[-4,54]])punto(x,y,1.8,'#ead9ac')},
};
/** Cuerda con ropa. ropas: [prenda, color]. */
function tendedero(a,b,k,ropas,e=1){cable(a,b,k,1.6);ropas.forEach(([q,col],i)=>{const t=(i+1)/(ropas.length+1),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+k*4*t*(1-t)*.97;en(x,y,e,()=>{ROPA[q](col);for(const s of[-6,6])pieza(rec(s-1.6,-5,3.2,9,.2),{base:'#c9a062',tex:[],borde:0,tinta:.9})},rr(-.06,.06))})}
/** Banderines de una fiesta que ya pasó. */
function banderines(a,b,k,cols=['#a5432c','#3f7a78','#c99a3c','#7a5a86']){cable(a,b,k,1.4);const n=Math.round((b[0]-a[0])/34);for(let i=1;i<n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+k*4*t*(1-t)*.97;if(R()<.14)continue;pieza(tiembla(lin([[x-9,y],[x+9,y+1],[x+rr(-3,3),y+22]]),.6),{base:cols[i%cols.length],...TEL,trama:.25,borde:2,tinta:1.4})}}
/** Tubería de adorno con sus abrazaderas. */
function canoViejo(pts,w=14,col='#7d6232'){linea(pts,w+4,1,'#1a1008');linea(pts,w,1,col);linea(pts.map(([x,y])=>[x-w*.18,y-w*.18]),w*.22,.5,'#e8d6a0');const z=lin(pts,false,90);for(let i=1;i<z.length-1;i++)pieza(rec(z[i][0]-w*.72,z[i][1]-w*.72,w*1.44,w*1.44,.8),{base:'#8b6a35',...HIE,borde:2,tinta:1.4})}
/** Charco que refleja la luz. Origen en el centro. */
function charco(w,h=9,col='#3f5a66',luz='#ffd79a'){pieza(eli(0,0,w,h,1.6),{base:col,tex:[['mancha',.4]],borde:4,tinta:1.4,ta:.7,dentro(){halo(-w*.2,-h*.2,w*.7,luz,.4)}});linea([[-w*.5,-h*.2],[-w*.1,-h*.35]],1.2,.6,'#f3ecd0')}
/** Alfombra gastada. Origen en el centro. */
function alfombra(w,h,col='#8c3426',borde_='#c99a4c'){pieza(eli(0,0,w,h,1.4),{base:col,...TEL,trama:.35,borde:6,tinta:2.2});tinta(eli(0,0,w*.86,h*.8,1),2.6,true,.75,borde_,1);tinta(eli(0,0,w*.42,h*.42,1),2.2,true,.7,borde_,1);for(let i=0;i<26;i++){const t=i/26*6.283;linea([[Math.cos(t)*w,Math.sin(t)*h],[Math.cos(t)*(w+7),Math.sin(t)*(h+3)]],1.6,.8,borde_)}}
/** Pasillo de tela sobre el suelo, de un punto a otro. */
function pasillo(x0,x1,y,h,col,ribete){pieza(tiembla(lin([[x0+10,y],[x1-10,y],[x1+12,y+h],[x0-12,y+h]]),1.4),{base:col,...TEL,trama:.35,borde:7,tinta:2.2});for(const k of[.16,.84])linea([[x0+10-22*k,y+h*k],[x1-10+22*k,y+h*k]],2.4,.7,ribete,false);for(let x=x0+40;x<x1-20;x+=74)pieza(tiembla(lin([[x,y+h*.5],[x+15,y+h*.28],[x+30,y+h*.5],[x+15,y+h*.72]]),.6),{base:ribete,...TEL,borde:1,tinta:1.2,ta:.6})}
/** Hojas secas o virutas por el suelo. */
const broza=(x0,x1,n,cols,l=9,y0=500,y1=640)=>{for(let i=0;i<n;i++){const y=rr(y0,y1);c.save();c.translate(rr(x0,x1),y);c.scale(1,.55);hojita(0,0,l*rr(.7,1.3)*(.7+(y-y0)/(y1-y0)*.6),rr(0,6.28),cols[R()*cols.length|0]);c.restore()}};
/** Zócalo de madera pintada, con la pintura saltada. */
function zocalo(x0,x1,y0,y1,col,tabla=46){for(let x=x0;x<x1;){const w=Math.min(x1-x,tabla*rr(.85,1.15));pieza(rec(x,y0,w,y1-y0,1.2),{base:col,tex:[['veta',.8],['mancha',.8],['chorro',.5],'grano'],trama:.22,borde:4,bb:3,tinta:1.4});x+=w}for(let i=0;i<(x1-x0)/52;i++){const x=rr(x0+10,x1-20),y=rr(y0+8,y1-14),k=rr(5,14);pieza(tiembla(sm([[x-k,y],[x,y-k*.6],[x+k,y+2],[x+k*.2,y+k*.8]],true,3),1),{base:'#7a5c3a',tex:[['veta',1]],borde:1,bb:1,tinta:.8,ta:.5})}pieza(rec(x0,y0-9,x1-x0,11,1.2),{base:col,...MAD,vol:.2,borde:3,tinta:1.8})}
/** Toldo a rayas sobre una puerta. Origen en el centro del canto superior. */
function toldillo(w,col='#b0523c',claro='#d8c49a',l=30){const n=Math.max(4,Math.round(w/16)),q=w/n;for(let i=0;i<n;i++){const x=-w/2+i*q;pieza(tiembla(sm([[x*.9,0],[(x+q)*.9,0],[x+q,l],[x+q*.5,l+6],[x,l]],true,4),.4),{base:i%2?claro:col,...TEL,trama:.25,borde:2,bb:2,tinta:1.3})}linea([[-w*.45,0],[w*.45,0]],3.4)}
/** Jardinera de ventana. Origen en el centro. */
function jardinera(w,cols=['#c9604a','#d8a040']){for(let i=0;i<w/9;i++)flor(-w/2+6+i*(w-12)/(w/9-1),2,rr(10,20),cols[i%cols.length]);en(-w*.25,2,.62,()=>mata('#6f7f3c',8,20));en(w*.25,2,.62,()=>mata('#5d7340',8,20));pieza(rec(-w/2,0,w,13,1),{base:'#7a5230',...MAD,borde:3,tinta:1.7})}
/** Letrero de una tienda, con su dibujo. Origen donde se clava a la pared. */
function muestra(que,s=1,col='#8b6a35'){linea([[0,0],[s*52,0]],4,1,'#1a1008',false);linea([[0,18],[s*22,0]],2.4,.95);for(const x of[18,46])linea([[s*x,0],[s*x,12]],1.4,.95);c.save();c.translate(s*32,34);pieza(eli(0,0,25,23,1),{base:col,...MAD,vol:.4,borde:4,tinta:2});c.scale(.62,.62);({zapato:()=>zapato('#c08a4a'),nota:()=>{linea([[-4,12],[-4,-20],[14,-14]],4,.95,'#efe2b8',false);pieza(eli(-10,13,8,6,.3),{base:'#efe2b8',tex:[],borde:0,tinta:1.2})},taza:()=>{pieza(sm([[-16,-14],[12,-14],[8,12],[-11,12]],true,3),{base:'#efe2b8',tex:[],borde:1,tinta:1.6});linea([[12,-8],[22,-6],[10,6]],3);linea([[-6,-20],[-2,-28]],1.8,.8);linea([[4,-20],[8,-28]],1.8,.8)},pez:()=>{pieza(sm([[-22,0],[-4,-13],[14,0],[26,-11],[24,11],[14,0],[-4,13]],true,3),{base:'#efe2b8',tex:[],borde:1,tinta:1.6});punto(-10,-3,2.2)},llave:()=>{tinta(eli(-12,0,9,9,.4),4,true,.95,'#efe2b8');linea([[-3,0],[22,0],[22,9]],4,.95,'#efe2b8',false);linea([[14,0],[14,7]],4,.95,'#efe2b8',false)}})[que]();c.restore()}
/** Puerta pintada encima de la de siempre. (x, y) es el centro de su base. */
const pintada=(x,y,w,h,col)=>{c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.75;c.fillStyle=col;c.fill(P(sm([[x-w/2,y],[x-w/2,y-h*.6],[x,y-h],[x+w/2,y-h*.6],[x+w/2,y]],true,4)));c.globalCompositeOperation='color';c.globalAlpha=.55;c.fill(P(sm([[x-w/2,y],[x-w/2,y-h*.6],[x,y-h],[x+w/2,y-h*.6],[x+w/2,y]],true,4)));c.restore()};
/** Farola de calle rota, con el nido de algún pájaro. */
function farolaRota(){linea([[0,0],[0,-150],[14,-176],[34,-176]],7,1,'#17100a',true);linea([[0,0],[0,-150],[14,-176],[34,-176]],4.4,1,'#5f6a62');pieza(rec(-12,-14,24,14,1),{base:'#5f6a62',...HIE,borde:3,tinta:1.9});pieza(tiembla(lin([[24,-172],[46,-172],[54,-146],[18,-146]]),.7),{base:'#7a6a42',...HIE,borde:3,tinta:1.9});for(let i=0;i<16;i++)linea([[rr(14,30),-146+rr(-2,3)],[rr(36,58),-146+rr(-3,6)]],1.2,.9,['#6a4a24','#a5703a','#c99a5a'][i%3])}
/** Baldosas gastadas en el suelo, en perspectiva: cada fila es más alta que la anterior. Faltan algunas. */
function losetas(x0,x1,y0,filas,cols,falta=.16){let y=y0,h=11;const cx=(x0+x1)/2;for(let f=0;f<filas;f++){const e=y-478,k=1+e/420,k2=1+(e+h)/420,n=Math.round((x1-x0)/52);for(let i=0;i<n;i++){if(R()<falta+(i==0||i==n-1?.4:0))continue;const q=t=>[cx+((x0+(x1-x0)*t)-cx)*k,cx+((x0+(x1-x0)*t)-cx)*k2],[a,b]=q(i/n),[d,e2]=q((i+1)/n);pieza(tiembla(lin([[a+1,y+1],[d-1,y+1],[e2-1,y+h-1],[b+1,y+h-1]]),.7),{base:cols[(i+f)%cols.length],tex:[['mancha',.9],['chorro',.4],'grano'],trama:.2,borde:3,bb:2,tinta:1.2,ta:.7})}y+=h;h*=1.32}}
/** Baúl abierto con cosas dentro. */
function baul(col='#6a3f2a',dentro){dentro?.();pieza(tiembla(sm([[-46,-44],[-50,-82],[-40,-94],[40,-94],[50,-82],[46,-44]],true,4),1),{base:col,...MAD,vol:.4,borde:5,tinta:2.2});pieza(tiembla(sm([[-36,-48],[-38,-76],[38,-76],[36,-48]],true,4),.8),{base:'#2a1810',tex:['mancha'],borde:4,tinta:1.4});for(const[x,y,q]of[[-20,-50,'#8c3d2a'],[4,-56,'#4d7a78'],[22,-49,'#c99a3c']])pieza(tiembla(sm([[x-16,y+10],[x-12,y-6],[x,y-10],[x+13,y-5],[x+16,y+10]],true,3),.9),{base:q,...TEL,trama:.3,borde:2,tinta:1.4});arcon(92,46,col);pieza(rec(-8,-42,16,18,.7),{base:'#a5823f',...HIE,borde:2,tinta:1.5})}
/** Pila de libros. */
const libros=(n=5,cols=['#8c3d2a','#4d6a86','#5f7a4a','#c99a3c','#6a4a6a'])=>{let y=0;for(let i=0;i<n;i++){const w=rr(34,46),h=rr(7,11),d=rr(-5,5);pieza(rec(d-w/2,y-h,w,h,.8),{base:cols[i%cols.length],...TEL,vol:.3,borde:2,tinta:1.5});linea([[d-w/2+4,y-h/2],[d-w/2+4,y-h/2+3]],1,.6,'#ead9ac');y-=h}};
/** Espejo de pie, roto. */
function espejo(){linea([[-26,0],[-22,-30]],4,1,'#1d120a',false);linea([[26,0],[22,-30]],4,1,'#1d120a',false);pieza(eli(0,-78,34,54,.8),{base:'#8b6a35',...HIE,vol:.5,borde:3,tinta:2.2});pieza(eli(0,-78,26,45,.7),{base:'#8a9aa0',tex:[['mancha',.4]],vol:.5,borde:4,tinta:1.6});linea([[-12,-110],[2,-84],[-8,-66],[10,-44]],1.3,.9);linea([[2,-84],[22,-92]],1.1,.9);linea([[-14,-94],[-6,-104]],2,.6,'#f3f0dc')}
/** Puesto de mercado abandonado. */
function puesto(col='#b0523c',fruta=['#c9604a','#d8a040','#7a8a3c']){for(const x of[-72,72])linea([[x,0],[x*.96,-150]],6,1,'#1d120a',false),linea([[x,0],[x*.96,-150]],3.8,1,'#7a5630',false);pieza(rec(-84,-58,168,12,1.4),{base:'#7a5630',...MAD,borde:3,tinta:2});for(let i=0;i<8;i++)pieza(rec(-76+i*19,-46,18,38,1),{base:i%2?'#6a4826':'#76522c',...MAD,borde:2,tinta:1.3});for(const[x,q]of[[-52,0],[0,1],[52,2]]){for(let i=0;i<9;i++)pieza(eli(x-15+(i%5)*7.5+(i>4?3.7:0),-72-(i>4?7:0),5,5,.4),{base:fruta[q],tex:['grano'],vol:.7,borde:1,tinta:1.2});pieza(rec(x-22,-70,44,13,.9),{base:'#8c6a42',...MAD,borde:2,tinta:1.6})}en(0,-164,1,()=>toldillo(176,col,'#e0cc9c',34))}
/** Banco de calle. */
function banco(col='#7a5a34'){for(const x of[-46,46])linea([[x-4,0],[x,-26],[x+3,-62]],5,1,'#17100a',false);for(const y of[-62,-48])pieza(rec(-60,y,120,10,1),{base:col,...MAD,borde:3,tinta:1.8});pieza(rec(-64,-30,128,9,1),{base:col,...MAD,borde:3,tinta:1.9})}
/** Cometa enganchada. Origen en su centro. */
function cometa(){linea([[0,34],[8,56],[-6,76],[6,98]],1.4,.9);for(const[x,y]of[[8,56],[-6,76],[6,98]])pieza(lin([[x-8,y-4],[x+8,y+4],[x+8,y-4],[x-8,y+4]]),{base:'#d8a040',...TEL,borde:1,tinta:1.1});pieza(tiembla(lin([[0,-38],[26,-8],[0,36],[-26,-8]]),.8),{base:'#b0506a',...TEL,trama:.3,borde:3,tinta:1.9});linea([[0,-38],[0,36]],1.4);linea([[-26,-8],[26,-8]],1.4);for(const s of[-1,1])punto(s*8,-14,2,'#ead9ac')}
/** Tumbona de azotea. */
function tumbona(col='#b0506a'){linea([[-44,0],[30,-46]],5,1,'#1d120a',false);linea([[-26,-14],[-46,-56]],5,1,'#1d120a',false);linea([[34,0],[-10,-30]],5,1,'#1d120a',false);pieza(tiembla(sm([[-50,-58],[-40,-62],[-22,-26],[28,-50],[34,-44],[-20,-12]],true,4),.8),{base:col,...TEL,trama:.3,borde:3,tinta:1.9});for(const t of[.25,.5,.75])linea([[-46+24*t,-60+36*t],[-52+30*t,-56+42*t]],2.6,.8,'#ead9ac',false)}
const pico=()=>{linea([[0,0],[14,-92]],6,1,'#1d120a',false);linea([[0,0],[14,-92]],4,1,'#8c6a42',false);pieza(tiembla(sm([[-24,-78],[-4,-96],[14,-100],[34,-92],[52,-72],[32,-82],[14,-88],[-4,-84]],true,3),.6),{base:'#6f7a78',...HIE,vol:.5,borde:2,tinta:1.9})};
const pala=()=>{linea([[0,-24],[-10,-104]],6,1,'#1d120a',false);linea([[0,-24],[-10,-104]],4,1,'#8c6a42',false);pieza(tiembla(sm([[-13,-34],[12,-37],[17,-8],[4,2],[-10,-5]],true,3),.6),{base:'#6f7a78',...HIE,vol:.5,borde:2,tinta:1.9})};
/** Montón de carbón o de piedras. */
const monton=(w,h,col='#2a2a30')=>{for(let i=0;i<w*h/90;i++){const t=R(),x=rr(-1,1)*w/2*(1-t*.8);pieza(eli(x,-t*h+rr(-2,2),rr(7,12),rr(6,10),1),{base:col,tex:['grano',['mancha',.6]],vol:.7,borde:2,bb:2,tinta:1.5})}};
/** Casco de minero colgado. Origen en el gancho. */
const casco=(col='#b0803a')=>{linea([[0,0],[0,8]],2);pieza(tiembla(sm([[-20,26],[-16,10],[0,4],[16,10],[20,26]],true,3),.6),{base:col,...HIE,vol:.7,borde:3,tinta:1.9});pieza(rec(-25,24,50,6,.6),{base:col,...HIE,borde:2,tinta:1.6});pieza(eli(0,15,6,6,.3),{base:'#e8d8a0',tex:[],borde:1,tinta:1.4})};
/** Esfera de presión; la aguja va aparte. */
function esfera(r=20){pieza(eli(0,0,r+4,r+4,.6),{base:'#a5823f',...HIE,vol:.6,borde:3,tinta:2});pieza(eli(0,0,r,r,.5),{base:'#e6dab2',tex:['mancha'],borde:3,tinta:1.5});for(let i=0;i<7;i++){const t=2.5+i/6*4.4;linea([[Math.cos(t)*r*.66,Math.sin(t)*r*.66],[Math.cos(t)*r*.86,Math.sin(t)*r*.86]],1.6,.9,i>4?'#a5321f':undefined,false)}}
/** Nido con plumas. */
const nidoViejo=()=>{for(let i=0;i<34;i++){const a=rr(-.5,.5),x=rr(-26,26),y=rr(-14,0);linea([[x-Math.cos(a)*14,y-Math.sin(a)*8],[x+Math.cos(a)*14,y+Math.sin(a)*8]],rr(1.2,2.2),.95,['#5a3e1e','#8a6430','#b08a4e'][i%3])}};
const pluma=(col='#a5432c',l=26)=>{linea([[0,0],[l*.5,-l*.18],[l,-l*.1]],1.4,.9);pieza(tiembla(sm([[l*.15,-1],[l*.5,-l*.42],[l*1.1,-l*.2],[l*.6,l*.06]],true,3),.5),{base:col,...TEL,trama:.4,ang:.4,borde:1,tinta:1.2})};
/** Parche cosido. Origen en el centro. */
function parcheColor(w,h,col){pieza(rec(-w/2,-h/2,w,h,3),{base:col,...TEL,trama:.35,borde:5,tinta:2.1});for(let x=-w/2+9;x<w/2-4;x+=15)for(const y of[-h/2,h/2])linea([[x,y-7],[x+rr(-2,2),y+7]],1.9,.95,'#e6d6a4');for(let y=-h/2+9;y<h/2-4;y+=15)for(const x of[-w/2,w/2])linea([[x-7,y],[x+7,y+rr(-2,2)]],1.9,.95,'#e6d6a4')}
/** Carrete de hilo. */
function carrete(col='#b0432c'){for(const y of[-6,-36])pieza(rec(-15,y-1,30,7,.8),{base:'#a07a48',...MAD,borde:2,tinta:1.6});pieza(rec(-11,-31,22,25,.8),{base:col,...TEL,cil:.7,borde:2,tinta:1.6});for(let y=-28;y<-8;y+=4)linea([[-10,y],[10,y+1.5]],1,.5);linea([[10,-12],[24,-4],[38,-1]],1.4,.95,col)}
function jarro(col='#4f8a94',h=44){linea([[12,-h*.8],[27,-h*.72],[24,-h*.36],[14,-h*.3]],3.4,.95);pieza(tiembla(sm([[-11,0],[-18,-h*.42],[-10,-h*.8],[-12,-h],[12,-h],[10,-h*.8],[18,-h*.42],[11,0]],true,4),.7),{base:col,tex:['mancha',['chorro',.6],'grano'],vol:.7,borde:3,tinta:1.9});linea([[-17,-h*.46],[0,-h*.4],[17,-h*.46]],2.4,.8,'#e6dab2')}
/** Tela teñida que se seca. Origen en el centro del canto superior. */
function tenida(w,h,col){const g=pieza(tiembla(sm([[-w/2,0],[w/2,0],[w/2+3,h*.5],[w/2-2,h],[w*.2,h-8],[-w*.1,h+4],[-w/2+2,h-5],[-w/2-3,h*.5]],true,6),1.3),{base:col,...TEL,trama:.35,borde:5,tinta:2,dentro(){c.save();c.globalAlpha=.5;const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(240,225,180,.65)');q.addColorStop(.4,'rgba(240,225,180,0)');q.addColorStop(1,'rgba(20,8,24,.6)');c.fillStyle=q;c.fillRect(-w,0,2*w,h+10);c.restore()}});for(const t of[-.28,0,.27])linea([[w*t,6],[w*t+rr(-3,3),h*.5],[w*t+rr(-2,2),h-10]],1.4,.5);for(const x of[-w/2+7,w/2-7])pieza(rec(x-2,-6,4,11,.3),{base:'#c9a062',tex:[],borde:0,tinta:1})}
/** Mancha de tinte en el suelo. */
const mancha=(w,col)=>{const p=[];for(let i=0;i<13;i++){const t=i/13*6.283,k=rr(.65,1.1);p.push([Math.cos(t)*w*k,Math.sin(t)*w*.17*k])}c.save();c.globalAlpha=.75;pieza(sm(p,true,5),{base:col,tex:['mancha','grano'],borde:3,tinta:1,ta:.4});c.restore()};
/** Mano pintada en la pared. */
const manoPintada=(col)=>{c.save();c.globalAlpha=.7;c.fillStyle=col;const f=(x,y,a,b,r)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};f(0,0,7,8,0);for(const[x,y,r]of[[-7,-10,-.35],[-2,-14,-.1],[3,-14,.12],[8,-10,.35]])f(x,y,2,6,r);f(-9,2,2,5.5,-1.1);c.restore()};
/** Cristales que salen de la roca. */
function cristales(col='#8a6ad0',luz='#b8a0ff'){halo(0,-16,54,luz,.4);for(const[x,h,a]of[[-14,26,-.4],[13,30,.34],[0,44,-.03]]){c.save();c.translate(x,0);c.rotate(a);pieza(tiembla(lin([[-7,2],[-8,-h*.7],[0,-h],[8,-h*.72],[7,2]]),.5),{base:col,tex:['grano'],vol:.8,borde:2,tinta:1.7});linea([[-1,-h],[1,0]],1,.6,'#e8e0ff');c.restore()}}
/** Una trompeta que la montaña se tragó. */
function fosil(){c.save();c.globalAlpha=.85;linea([[-60,6],[-20,2],[24,-2]],9,.9,'#3a2c3c');linea([[-60,6],[-20,2],[24,-2]],5,.9,'#8a7a72');linea([[-40,4],[-44,26],[-4,28],[0,4]],6,.9,'#3a2c3c');linea([[-40,4],[-44,26],[-4,28],[0,4]],3.4,.9,'#8a7a72');pieza(tiembla(sm([[18,-8],[44,-18],[62,-34],[66,2],[60,30],[44,12],[18,5]],true,4),1),{base:'#8a7a72',tex:[['mancha',1],['cuero',.7],'grano'],vol:.6,borde:4,tinta:2});for(const x of[-30,-20,-10])linea([[x,2],[x,-10]],4,.9,'#6a5a58');c.restore()}
/** Vagoneta volcada. */
function vagoneta(col='#6f6a7a'){pieza(tiembla(lin([[-34,-46],[34,-46],[24,-12],[-24,-12]]),1),{base:col,...HIE,vol:.4,trama:.35,borde:4,tinta:2.2});for(const x of[-15,15])pieza(eli(x,-7,8,8,.5),{base:'#3a3440',tex:['grano'],vol:.6,borde:2,tinta:1.8});for(let i=0;i<9;i++)pieza(eli(rr(-26,26),-48-rr(0,7),rr(6,9),rr(5,8),.8),{base:'#4a4454',tex:['grano'],vol:.6,borde:2,tinta:1.4})}
/** Raíces que asoman por arriba. */
const raices=(x,y,l,col='#4a3a30')=>{for(let i=0;i<4;i++){const d=rr(-26,26);linea([[x+d*.3,y],[x+d*.6+rr(-6,6),y+l*.5],[x+d+rr(-8,8),y+l*rr(.7,1.1)]],rr(2,4.4),.95,col)}};
/** Cenefa de azulejos con peces. */
function cenefa(x0,x1,y,h=44,claro='#c8d0b8',azul='#3a8a94',coral='#c9704f'){let i=0;for(let x=x0;x<x1-6;x+=h,i++){if(R()<.12)continue;pieza(rec(x+1,y,Math.min(h,x1-x)-2,h-2,.9),{base:i%2?claro:azul,tex:[['mancha',.8],['chorro',.5],'grano'],borde:3,bb:2,tinta:1.3});c.save();c.translate(x+h/2,y+h/2);if(i%2){const q=i%4==1?coral:azul;pieza(sm([[-12,0],[-2,-7],[8,0],[14,-6],[13,6],[8,0],[-2,7]],true,3),{base:q,tex:['grano'],borde:1,tinta:1.1});punto(-6,-2,1.2)}else{for(const k of[-6,2,10])linea([[-14,k],[-7,k-5],[0,k],[7,k-5],[14,k]],1.7,.8,claro)}c.restore()}}
/** Tres perchas con tres gorras: la grande, la mediana y la pequeña. */
const gorras=()=>{linea([[-64,0],[64,0]],5,1,'#3a2a1c');for(const[x,e,q]of[[-42,1.25,'#4f6fb0'],[2,1,'#b06a3c'],[40,.76,'#5f8a94']]){linea([[x,0],[x,8]],2.4);en(x,30*e,e,()=>{pieza(tiembla(sm([[-20,0],[-18,-15],[0,-23],[18,-15],[20,0]],true,3),.6),{base:q,...TEL,vol:.5,borde:3,tinta:1.8});pieza(tiembla(sm([[2,-2],[24,-1],[30,5],[4,5]],true,3),.5),{base:q,...TEL,borde:2,tinta:1.6})})}};
/** Taza de lata. */
const taza=(col='#4f7a9a')=>{linea([[8,-14],[16,-11],[8,-4]],2.4);pieza(rec(-8,-17,16,17,.7),{base:col,...HIE,cil:.7,borde:2,tinta:1.6})};
/** Color de una casa entera: tiñe lo que ya está pintado dentro de un contorno. */

/* ---------- Cosas del regimiento ---------- */
/** Cesta de mimbre volcada. */
function cesta_(){pieza(tiembla(sm([[-34,-30],[34,-30],[27,0],[-27,0]],true,4),1),{base:'#a5803f',...MAD,vol:.5,trama:.4,borde:4,tinta:2});for(let i=0;i<4;i++)linea([[-33+i*1.6,-25+i*7],[33-i*1.6,-25+i*7]],1.4,.6);linea([[-28,-30],[-16,-58],[16,-58],[28,-30]],3.4,1,'#7a5a34')}
/** Jaula abierta: aquí no se encierra a nadie. */
function jaula_(){for(let i=0;i<7;i++){const x=-27+i*9;linea([[x,-2],[x*1.05,-44],[x*.3,-70]],1.9,.95,'#6f7a78')}pieza(rec(-32,-6,64,9,.8),{base:'#6f7a78',...HIE,borde:2,tinta:1.7});linea([[-30,-34],[30,-34]],1.8,.9,'#6f7a78');linea([[0,-70],[0,-80]],2.4);pieza(rec(30,-38,3,32,.5),{base:'#6f7a78',tex:[],borde:0,tinta:1.3})}
function tenaza_(){for(const s of[-1,1]){linea([[s*3,0],[s*9,44],[s*3,70],[s*6,92]],5.4,1,'#1a1210');linea([[s*3,0],[s*9,44],[s*3,70],[s*6,92]],2.8,1,'#7a766c')}remache(0,62,3)}
function martillo_(){pieza(rec(-4,0,8,70,.8),{base:'#8a6236',...MAD,borde:2,tinta:1.8});pieza(rec(-22,62,44,22,1.2),{base:'#6a665e',...HIE,vol:.5,borde:3,tinta:2.1})}
function cazoColgado_(){pieza(rec(-3.4,0,7,60,.6),{base:'#6a665e',...HIE,borde:2,tinta:1.7});pieza(tiembla(sm([[-24,58],[24,58],[19,82],[0,92],[-19,82]],true,4),.9),{base:'#6a665e',...HIE,vol:.7,trama:.3,borde:3,tinta:2.1})}
/** Catalejo en su trípode, apuntando a donde no hay nada que vigilar. */
function telescopio_(){for(const x of[-34,2,36])linea([[0,-84],[x,0]],5,1,'#5a3d22',false);c.save();c.translate(0,-92);c.rotate(-.5);for(const[x,w,h]of[[-52,40,16],[-14,44,22],[28,46,28]])pieza(rec(x,-h/2,w,h,.8),{base:'#a5823f',...HIE,vol:.4,borde:3,tinta:2});pieza(eli(75,0,5,14,.5),{base:'#cfe0e6',tex:[],borde:1,tinta:1.7});c.restore();remache(0,-86,4)}
