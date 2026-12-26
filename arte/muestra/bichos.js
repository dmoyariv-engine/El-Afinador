// ---------- criatura: carcoma-fuelle, pose "inflarse" ----------
function criatura(X,Y){c.save();c.translate(X,Y);
 sombra(6,2,200,20,.75);
 // patas de madera con botas
 for(const[x,d]of[[-74,-14],[-28,-4],[34,5],[80,16]]){pieza(tiembla(sm([[x-7,-46],[x+7,-46],[x+7+d*.6,-10],[x-6+d*.6,-10]],true,4),.6),{base:'#6b4a2a',tex:[['veta',1]],cil:.8,borde:3});pieza(tiembla(sm([[x-10+d,-14],[x+9+d,-14],[x+11+d,1],[x-20+d,2],[x-20+d,-6]],true,4),.6),{base:'#33241a',tex:['grano'],vol:.8,borde:3})}
 // tubos del lomo
 for(const[x,y,w,h,a,b]of[[96,-262,26,92,.32,'#8f7236'],[60,-296,32,112,.16,'#a07a38'],[14,-318,24,84,.02,'#7f6a3c']]){c.save();c.translate(x,y+h);c.rotate(a);pieza(rec(-w/2,-h,w,h+40,1),{base:b,tex:[['oxido',.9],['verdin',1],'grano'],cil:1,borde:3,trama:.4,ang:1.4});pieza(rec(-w/2-4,-h-2,w+8,11,1),{base:b,tex:[['oxido',1]],cil:1,borde:2});pieza(eli(0,-h-2,w/2+3,5,.4),{base:'#150c06',tex:[],borde:0,tinta:1.4});pieza(rec(-w/2-3,-h*.45,w+6,8,1),{base:'#6d5427',tex:[['oxido',1]],cil:1,borde:2,tinta:1.1});c.restore()}
 // vapor
 c.save();c.filter=`blur(${7*S}px)`;for(let i=0;i<26;i++){const t=i/26;c.fillStyle=`rgba(255,238,200,${.22*(1-t)})`;c.beginPath();c.arc(62+Math.sin(t*7)*18+t*50,-322-t*120,9+t*24,0,7);c.fill()}c.restore();
 // vientre de cuero inflado
 const vi=sm([[-176,-128],[-164,-198],[-104,-250],[-10,-268],[92,-252],[164,-198],[184,-122],[158,-58],[92,-24],[0,-14],[-96,-24],[-156,-62]],true,5);
 pieza(tiembla(vi,1.6),{base:'#b4602c',tex:[['cuero',1],['mancha',.9],['oxido',.35],'grano'],vol:1.05,trama:.5,sep:5,borde:10,bb:9,tinta:2.6,dentro(){
  // costuras: meridianos del globo
  for(const k of[-.82,-.45,.05,.5,.84]){const q=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI;q.push([4+k*178*Math.sin(t),-142-Math.cos(t)*126])}linea(q,2,.75);
   c.save();c.globalAlpha=.4;c.filter=`blur(${3*S}px)`;c.strokeStyle='#ffce85';c.lineWidth=4;c.stroke(P(q.map(([a,b])=>[a-6,b]),false));c.restore();
   for(let i=1;i<12;i+=.55){const t=i/12*Math.PI,x=4+k*178*Math.sin(t),y=-142-Math.cos(t)*126;linea([[x-5,y-2],[x+5,y+2]],1.5,.9,'#ead0a0',false)}}
  // parches
  for(const[x,y,w,h,a,b]of[[-112,-82,50,40,-.2,'#7d6a45'],[112,-196,44,36,.3,'#94492a']]){c.save();c.translate(x,y);c.rotate(a);pieza(rec(-w/2,-h/2,w,h,3),{base:b,tex:[['cuero',1],'mancha','grano'],trama:.4,borde:4});for(let i=0;i<5;i++){const u=-w/2+w*(i+.5)/5;linea([[u,-h/2-5],[u+1,-h/2+5]],1.5,.9,'#e8d2a2',false);linea([[u,h/2-5],[u+1,h/2+5]],1.5,.9,'#e8d2a2',false)}c.restore()}
  // arrugas de tension
  for(let i=0;i<26;i++){const t=rr(0,6.28),r=rr(.8,.95);linea([[4+Math.cos(t)*178*r,-140+Math.sin(t)*124*r],[4+Math.cos(t+.05)*178*(r-.14),-140+Math.sin(t+.05)*124*(r-.14)]],1,.5)}
 }});
 c.save();c.globalCompositeOperation='screen';c.filter=`blur(${9*S}px)`;c.fillStyle='rgba(255,215,150,.35)';c.beginPath();c.ellipse(-78,-208,44,20,-.55,0,7);c.fill();c.restore();
 // valvula de la tripa
 pieza(eli(18,-62,17,16,.6),{base:'#8c6b32',tex:[['oxido',1]],vol:1,borde:3});linea([[8,-62],[28,-62]],3,.9);linea([[18,-72],[18,-52]],3,.9);
 // mascara de madera
 pieza(tiembla(sm([[-118,-196],[-104,-232],[-58,-244],[-8,-238],[12,-206],[8,-158],[-14,-122],[-56,-110],[-98,-128],[-118,-162]],true,4),1.3),{base:'#96733f',tex:[['veta',1],['mancha',.6],'grano'],vol:.75,trama:.45,borde:6,tinta:2.3,dentro(){linea([[-62,-244],[-58,-226],[-64,-214]],1.6);linea([[-20,-126],[-28,-140],[-24,-150]],1.5)}});
 for(const[x,y]of[[-104,-222],[-4,-226],[-100,-136],[-8,-140]])remache(x,y,2.6);
 // ojos: lentes desiguales
 const ojo=(x,y,r,px,py)=>{pieza(eli(x,y,r+7,r+7,.8),{base:'#a07c3a',tex:[['oxido',.9],['verdin',.8]],vol:1,borde:3,tinta:1.9});pieza(eli(x,y,r,r,.5),{base:'#f1dca6',tex:[['mancha',.3]],vol:.5,borde:5,bb:3,tinta:1.4});c.save();c.fillStyle='#1a0f07';c.beginPath();c.arc(x+px,y+py,r*.3,0,7);c.fill();c.fillStyle='rgba(255,255,240,.95)';c.beginPath();c.arc(x-r*.35,y-r*.4,r*.17,0,7);c.fill();c.restore();halo(x,y,r*2.6,'#ffcf70',.28);for(let i=0;i<6;i++){const t=i/6*6.28+.3;remache(x+Math.cos(t)*(r+4),y+Math.sin(t)*(r+4),1.2)}};
 ojo(-84,-188,20,-6,3);ojo(-28,-192,26,-8,4);
 // parpados/cejas
 linea([[-108,-216],[-88,-222],[-68,-214]],4,.95);linea([[-58,-226],[-28,-234],[2,-222]],4.4,.95);
 // boca-silbato
 pieza(tiembla(sm([[-74,-146],[-44,-150],[-38,-132],[-52,-120],[-72,-126]],true,3),.6),{base:'#8c6b32',tex:[['oxido',.9]],vol:.9,borde:3});pieza(eli(-58,-135,9,8,.5),{base:'#120904',tex:[],borde:0,tinta:1.4});
 // antenas de alambre
 linea([[-84,-240],[-100,-276],[-128,-288],[-140,-276]],2.2);linea([[-44,-244],[-46,-286],[-66,-308],[-80,-300]],2.2);remache(-140,-275,4);remache(-80,-299,4);
 // bracitos
 linea([[-160,-104],[-192,-92],[-204,-112]],4,.95);linea([[-204,-112],[-214,-120]],2.4);linea([[-204,-112],[-206,-124]],2.4);linea([[170,-104],[204,-96],[214,-116]],4,.95);linea([[214,-116],[224,-124]],2.4);linea([[214,-116],[212,-129]],2.4);
 c.restore()}
// ---------- afinador ----------
function afinador(X,Y){c.save();c.translate(X,Y);c.scale(1.22,1.22);sombra(-14,1,58,8,.7);
 // caja de herramientas
 c.save();c.translate(-50,0);c.rotate(-.04);pieza(rec(-27,-34,54,33,1.2),{base:'#74502b',tex:[['vetaH',1],'mancha','grano'],vol:.5,trama:.4,borde:4,tinta:1.9});linea([[-27,-22],[27,-23]],1.6);for(const x of[-22,22]){pieza(rec(x-4,-35,8,35,.6),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.1});}pieza(rec(-5,-27,10,10,.6),{base:'#b08a48',tex:[['oxido',.6]],borde:2,tinta:1.1});linea([[-13,-34],[-11,-44],[11,-44],[13,-34]],2.6);
 // diapason y fuelle asomando
 linea([[-16,-36],[-20,-60]],2.2,1,'#a8915c');linea([[-26,-76],[-25,-62],[-20,-60],[-15,-63],[-15,-78]],2.4,1,'#a8915c');c.restore();
 // piernas y botas
 for(const x of[-5,8]){linea([[x,-22],[x+rr(-1,1),-5]],4,1,'#2b2018');pieza(tiembla(sm([[x-5,-7],[x+4,-7],[x+11,-1],[x+10,2],[x-6,2]],true,3),.4),{base:'#3b271a',tex:['grano'],vol:.7,borde:2,tinta:1.2})}
 // abrigo largo
 pieza(tiembla(sm([[-9,-62],[10,-62],[17,-40],[21,-14],[10,-11],[2,-15],[-8,-10],[-19,-13],[-15,-40]],true,4),.8),{base:'#5b6a55',tex:[['mancha',.9],['cuero',.5],'grano'],vol:.8,trama:.5,sep:4,borde:4,tinta:1.9});
 linea([[3,-58],[5,-36],[3,-15]],1.2);remache(8,-46,1.4);remache(9,-35,1.4);pieza(rec(-12,-31,11,9,.6),{base:'#7c5a3a',tex:['grano'],borde:2,tinta:1});
 // brazos: uno con maza al hombro, otro señalando
 linea([[-9,-54],[-22,-42],[-15,-33]],5,1,'#46523f');linea([[11,-54],[24,-50],[33,-60]],5,1,'#46523f');
 c.save();c.translate(35,-62);c.rotate(.42);pieza(rec(-1.8,-34,3.6,44,.5),{base:'#8a6536',tex:[['veta',1]],borde:1,tinta:1.1});pieza(rec(-12,-46,24,14,.9),{base:'#9a7540',tex:[['vetaH',1]],vol:.6,borde:2,tinta:1.5});c.restore();pieza(eli(34,-60,3.6,3.6,.3),{base:'#d8b48a',tex:[],borde:1,tinta:1.1});
 // bufanda
 pieza(tiembla(sm([[-11,-67],[12,-67],[13,-59],[-12,-58]],true,3),.6),{base:'#a34a2a',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.5});pieza(tiembla(sm([[-10,-63],[-24,-60],[-38,-66],[-40,-59],[-24,-53],[-8,-57]],true,3),.7),{base:'#9a4426',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.4});
 // cabeza, nariz, gafas
 pieza(eli(2,-79,13.5,13,.6),{base:'#eebf8c',tex:['grano'],vol:.45,trama:.15,sep:4,borde:3,tinta:1.7});pieza(tiembla(sm([[10,-81],[21,-79],[23,-74],[12,-73]],true,2),.3),{base:'#dd8f62',tex:['grano'],vol:.5,borde:2,tinta:1.3});
 c.fillStyle='#1a0f07';c.beginPath();c.arc(9.5,-83,1.8,0,7);c.arc(3,-83,1.7,0,7);c.fill();linea([[5,-70],[10,-69]],1.1);pieza(eli(-9,-79,4,5,.3),{base:'#cfa47a',tex:[],borde:1,tinta:1.2});
 // gorro alto, torcido
 pieza(tiembla(sm([[-16,-88],[-13,-100],[-15,-114],[-8,-126],[4,-122],[8,-108],[15,-98],[17,-89],[2,-86]],true,3),.8),{base:'#6d4a30',tex:[['mancha',.9],['cuero',.6],'grano'],vol:.75,trama:.5,sep:4,borde:4,tinta:1.9});pieza(tiembla(sm([[-19,-91],[0,-88],[20,-92],[21,-86],[0,-82],[-19,-85]],true,3),.5),{base:'#3f2a1c',tex:['grano'],borde:2,tinta:1.5});linea([[-6,-125],[-12,-134],[-8,-139]],1.6);
 c.restore()}
