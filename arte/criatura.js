// Carcoma: fuelle de cuero remendado con máscara de madera. Cada gesto tiene su propio cuerpo;
// la cara, las patas, los tubos y las antenas son piezas comunes que el juego coloca y anima.
// En los cuerpos, el origen está en el suelo.
function cuero(pts,base,{cx,cy,rx,ry,costuras=[-.82,-.45,.05,.5,.84],parches=[],antes,dentro,hilo='#ead0a0'}){
 pieza(tiembla(pts,1.6),{base,tex:[['cuero',1],['mancha',.9],['oxido',.35],'grano'],vol:1.05,trama:.5,sep:5,borde:10,bb:9,tinta:2.6,dentro(){
  antes?.();
  for(const k of costuras){const q=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI;q.push([cx+k*rx*Math.sin(t),cy-Math.cos(t)*ry])}linea(q,2,.75);
   c.save();c.globalAlpha=.4;c.filter=`blur(${3*S}px)`;c.strokeStyle='#ffce85';c.lineWidth=4;c.stroke(P(q.map(([a,b])=>[a-6,b]),false));c.restore();
   const n=Math.max(5,ry/6);for(let i=1;i<n;i++){const t=i/n*Math.PI,x=cx+k*rx*Math.sin(t),y=cy-Math.cos(t)*ry;linea([[x-5,y-2],[x+5,y+2]],1.5,.9,hilo,false)}}
  for(const[x,y,w,h,a,b]of parches){c.save();c.translate(x,y);c.rotate(a);pieza(rec(-w/2,-h/2,w,h,3),{base:b,tex:[['cuero',1],'mancha','grano'],trama:.4,borde:4});for(let i=0;i<5;i++){const u=-w/2+w*(i+.5)/5;linea([[u,-h/2-5],[u+1,-h/2+5]],1.5,.9,hilo,false);linea([[u,h/2-5],[u+1,h/2+5]],1.5,.9,hilo,false)}c.restore()}
  dentro?.()}})}
const brillo=(x,y,a,b,r)=>{c.save();c.globalCompositeOperation='screen';c.filter=`blur(${9*S}px)`;c.fillStyle='rgba(255,215,150,.35)';c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill();c.restore()};
const valvula=(x,y)=>{pieza(eli(x,y,17,16,.6),{base:'#8c6b32',tex:[['oxido',1]],vol:1,borde:3});linea([[x-10,y],[x+10,y]],3,.9);linea([[x,y-10],[x,y+10]],3,.9)};
const CUERPOS={
 oculto(){cuero(sm([[-112,-104],[-96,-168],[-44,-206],[26,-208],[88,-176],[118,-112],[104,-48],[60,-16],[-4,-12],[-66,-18],[-104,-52]],true,5),'#8d6b47',{cx:2,cy:-110,rx:114,ry:98,parches:[[64,-70,40,34,.25,'#6b5a3c']]});brillo(-54,-168,30,14,-.6)},
 inflarse(){cuero(sm([[-176,-128],[-164,-198],[-104,-250],[-10,-268],[92,-252],[164,-198],[184,-122],[158,-58],[92,-24],[0,-14],[-96,-24],[-156,-62]],true,5),'#bd622a',{cx:4,cy:-142,rx:178,ry:126,parches:[[-112,-82,50,40,-.2,'#7d6a45'],[112,-196,44,36,.3,'#94492a']],dentro(){for(let i=0;i<26;i++){const t=rr(0,6.28),r=rr(.8,.95);linea([[4+Math.cos(t)*178*r,-140+Math.sin(t)*124*r],[4+Math.cos(t+.05)*178*(r-.14),-140+Math.sin(t+.05)*124*(r-.14)]],1,.5)}}});brillo(-78,-208,44,20,-.55);valvula(18,-62)},
 // Vacío: un charco de cuero con pliegues.
 aflojarse(){cuero(sm([[-222,-16],[-196,-58],[-138,-84],[-70,-72],[-6,-94],[62,-74],[122,-88],[184,-56],[226,-18],[206,4],[96,2],[-20,8],[-120,2],[-206,6]],true,5),'#3f8c8c',{cx:2,cy:-40,rx:205,ry:46,costuras:[-.7,.45],hilo:'#dfe0bb',parches:[[104,-44,46,30,.2,'#5f6f58']],dentro(){for(let i=0;i<15;i++){const x=rr(-190,180),y=rr(-58,-22),w=rr(34,80);linea([[x,y],[x+w*.3,y+rr(7,15)],[x+w*.7,y+rr(7,15)],[x+w,y+rr(-4,6)]],rr(1.4,2.8),.7)}}})},
 // Agudo: el cuero estirado en púas, con un muelle en cada punta.
 chirriar(){const p=[],n=11;for(let i=0;i<n;i++){const t=(i+.5)/n*6.2832+Math.PI/2,u=t+3.1416/n,r=172+(i%2)*24;p.push([Math.cos(t)*r,Math.min(-4,-138+Math.sin(t)*r*.92)],[Math.cos(u)*98,Math.min(-14,-138+Math.sin(u)*92)])}
  cuero(lin(p,true,5),'#c9ac2c',{cx:0,cy:-138,rx:96,ry:92,costuras:[-.5,.5],parches:[[46,-86,36,30,-.3,'#8c7a3a']],hilo:'#6a4a1c',dentro(){for(let i=0;i<n;i++){const[x,y]=p[i*2];linea([[x*.94,-138+(y+138)*.94],[x*.6,-138+(y+138)*.6]],1.6,.7)}}});
  for(let i=0;i<n;i++){const[x,y]=p[i*2];if(y>-30)continue;remache(x,y,4.5)}},
 // Cuña lanzada hacia el afinador.
 embestir(){cuero(sm([[-236,-74],[-206,-136],[-120,-172],[0,-194],[104,-172],[150,-108],[126,-40],[30,-14],[-120,-16],[-210,-34]],true,5),'#82508c',{cx:-40,cy:-100,rx:180,ry:84,costuras:[-.3,.2,.62],parches:[[62,-86,42,36,.3,'#5f4a68']],dentro(){for(let i=0;i<9;i++){const y=-160+i*16;linea([[130-i*3,y],[60+rr(-20,20),y+4]],1.6,.5)}}});brillo(-60,-158,60,14,-.15)},
 // Afinada: redonda, tibia y tranquila.
 afinada(){cuero(sm([[-126,-110],[-108,-178],[-50,-220],[28,-222],[98,-186],[130,-114],[112,-50],[64,-18],[-4,-13],[-72,-20],[-114,-54]],true,5),'#d39a3f',{cx:2,cy:-116,rx:126,ry:103,parches:[[70,-72,42,36,.25,'#a8622e']]});brillo(-56,-180,38,17,-.6);valvula(8,-50)},
};
// Origen en el centro de la máscara.
function mascara(){c.translate(55,178);pieza(tiembla(sm([[-118,-196],[-104,-232],[-58,-244],[-8,-238],[12,-206],[8,-158],[-14,-122],[-56,-110],[-98,-128],[-118,-162]],true,4),1.3),{base:'#96733f',tex:[['veta',1],['mancha',.6],'grano'],vol:.75,trama:.45,borde:6,tinta:2.3,dentro(){linea([[-62,-244],[-58,-226],[-64,-214]],1.6);linea([[-20,-126],[-28,-140],[-24,-150]],1.5)}});for(const[x,y]of[[-104,-222],[-4,-226],[-100,-136],[-8,-140]])remache(x,y,2.6)}
function ojo(r){pieza(eli(0,0,r+7,r+7,.8),{base:'#a07c3a',tex:[['oxido',.9],['verdin',.8]],vol:1,borde:3,tinta:1.9});pieza(eli(0,0,r,r,.5),{base:'#f4dfa8',tex:[['mancha',.2]],vol:.35,borde:4,bb:3,tinta:1.4});for(let i=0;i<6;i++){const t=i/6*6.28+.3;remache(Math.cos(t)*(r+4),Math.sin(t)*(r+4),1.2)}}
function pupila(){c.fillStyle='#1a0f07';c.beginPath();c.arc(0,0,8,0,7);c.fill();c.fillStyle='rgba(255,255,240,.95)';c.beginPath();c.arc(-3,-3.5,2.6,0,7);c.fill()}
// Persiana de latón que cierra el ojo. Se recorta por abajo según la apertura.
function parpado(r){pieza(eli(0,0,r,r,.3),{base:'#8a6a34',tex:[['oxido',.7],'grano'],vol:.8,borde:3,tinta:1.6,dentro(){for(let y=-r+6;y<r;y+=6)linea([[-r,y],[r,y+rr(-1,1)]],1.2,.7)}})}
const BOCAS={
 silbato(){pieza(tiembla(sm([[-18,-14],[14,-18],[20,2],[6,14],[-16,8]],true,3),.6),{base:'#8c6b32',tex:[['oxido',.9]],vol:.9,borde:3});pieza(eli(0,-2,9,8,.5),{base:'#120904',tex:[],borde:0,tinta:1.4})},
 grito(){pieza(eli(0,8,33,31,1),{base:'#8c6b32',tex:[['oxido',.9]],vol:.9,borde:3,tinta:2});pieza(eli(0,9,25,24,.8),{base:'#150a05',tex:[],borde:0,tinta:1.6});pieza(tiembla(sm([[-7,33],[-9,8],[0,2],[9,8],[7,33]],true,3),.5),{base:'#c08a3a',tex:['grano'],cil:.8,borde:2,tinta:1.4});linea([[0,6],[0,30]],1.2)},
 mustia(){linea([[-22,8],[-10,0],[8,1],[22,10]],4.5,.95);linea([[-15,8],[-14,20]],2,.5,'#9cc4b8')},
 sonrisa(){linea([[-24,-6],[-12,6],[8,8],[24,-6]],4.5,.95);linea([[-28,-8],[-21,-10]],2.4,.9);linea([[20,-10],[28,-7]],2.4,.9)},
};
function antenas(){linea([[-29,0],[-45,-36],[-73,-48],[-85,-36]],2.4,.95);linea([[11,-4],[9,-46],[-11,-68],[-25,-60]],2.4,.95);remache(-85,-35,4);remache(-25,-59,4)}
// Origen abajo, donde el tubo se mete en el cuero.
function tuboLomo(w,h,b){pieza(rec(-w/2,-h,w,h+34,1),{base:b,tex:[['oxido',.9],['verdin',1],'grano'],cil:1,borde:3,trama:.4,ang:1.4});pieza(rec(-w/2-4,-h-2,w+8,11,1),{base:b,tex:[['oxido',1]],cil:1,borde:2});pieza(eli(0,-h-2,w/2+3,5,.4),{base:'#150c06',tex:[],borde:0,tinta:1.4});pieza(rec(-w/2-3,-h*.5,w+6,8,1),{base:'#6d5427',tex:[['oxido',1]],cil:1,borde:2,tinta:1.1})}
function pata(){pieza(tiembla(sm([[-7,-46],[7,-46],[7,-10],[-6,-10]],true,4),.6),{base:'#6b4a2a',tex:[['veta',1]],cil:.8,borde:3});pieza(tiembla(sm([[-10,-14],[9,-14],[11,1],[-20,2],[-20,-6]],true,4),.6),{base:'#33241a',tex:['grano'],vol:.8,borde:3})}
// Origen en el hombro; la mano queda a la izquierda.
function bracito(){linea([[0,0],[-32,12],[-44,-8]],4.4,.95);linea([[-44,-8],[-54,-16]],2.6);linea([[-44,-8],[-46,-21]],2.6);linea([[-44,-8],[-57,-6]],2.6)}
// Bocanada de polvo: mancha blanda con unos trazos de remolino encima.
function nube(){c.filter=`blur(${5*S}px)`;for(const[x,y,r,k]of[[-26,2,20,'#a8946c'],[24,4,20,'#a8946c'],[0,8,20,'#8f7c58'],[-10,-12,20,'#d6c49a'],[14,-12,18,'#cdb98d'],[-30,-4,13,'#cdb98d'],[34,-4,12,'#c2ae82']]){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.filter='none';c.globalCompositeOperation='source-atop';c.globalAlpha=.8;c.drawImage(T.grano,0,0,200,160,-60,-50,120,90);c.globalAlpha=1;c.globalCompositeOperation='source-over';for(const[x,y,r]of[[-14,-4,13],[16,0,11]]){const q=[];for(let i=0;i<=14;i++){const t=i/14*7.5;q.push([x+Math.cos(t)*r*(1-i/18),y+Math.sin(t)*r*.8*(1-i/18)])}linea(q,1.3,.45)}}
function vapor(){c.filter=`blur(${6*S}px)`;c.fillStyle='rgba(255,240,205,.8)';for(const[x,y,r]of[[-6,3,13],[7,4,12],[1,-7,13]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.filter='none'}
function chirridos(){for(const l of[-1,1])for(let i=0;i<3;i++){const x=l*(212+i*20),h=26+i*14;linea([[x,-h],[x+l*9,-h/2],[x-l*3,-h/6],[x+l*9,h/4],[x-l*2,h/2],[x+l*4,h]],3-i*.5,.9,'#f0d56a',false)}}
function sombraSuelo(){sombra(0,0,150,13,.8)}
