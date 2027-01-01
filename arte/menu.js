// Menú, pausa y mapa: rótulos, panel, iconos y miniaturas.
const rotuloTexto=(t,s,a='left',i='')=>()=>texto(t,0,0,s,{a,i});
// Tablón de los ajustes. Origen en el centro.
function panel(){pieza(tiembla(lin([[-452,-262],[-150,-272],[180,-264],[454,-270],[446,262],[120,272],[-200,264],[-458,270]]),2.6),{base:'#5b3f22',tex:[['vetaH',1],['mancha',.8],['verdin',.25],'grano'],vol:.35,trama:.35,borde:11,tinta:3});
 for(const y of[-138,-46,46,138])linea([[-430,y+rr(-3,3)],[0,y+rr(-3,3)],[430,y+rr(-3,3)]],1.6,.45);for(const[x,y]of[[-430,-244],[430,-246],[-432,244],[426,240]])remache(x,y,6)}
Object.assign(IC,{
 mas(){trazo([[0,-24],[0,24]],9,false);trazo([[-24,0],[24,0]],9,false)},
 menos(){trazo([[-24,0],[24,0]],9,false)},
 pantalla(){for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]])trazo([[x*26,y*9],[x*26,y*24],[x*10,y*24]],7,false)},
 saltar(){for(const x of[-26,2])relleno(tiembla(lin([[x,-26],[x,26],[x+28,0]]),.7))},
 nueva(){trazo([[-6,20],[-6,-30],[18,-22]],6,false);relleno(tiembla(eli(-15,22,12,9,.4,-.3),.3));trazo([[24,2],[24,26]],6,false);trazo([[12,14],[36,14]],6,false)},
});
/* Reduce un dibujo grande a una miniatura. region: [x, y, ancho, alto] del original. */
const mini=(fn,region=[0,0,1280,720],w=186,h=105)=>()=>{const de=c,[x,y,rw,rh]=region,k=document.createElement('canvas');k.width=rw*S;k.height=rh*S;c=k.getContext('2d');c.scale(S,S);c.translate(-x,-y);fn();c=de;c.imageSmoothingQuality='high';c.drawImage(k,-w/2,-h/2,w,h)};
// Recuerdo aún sin ver: una tela roja lo tapa.
function recuerdoTapado(){pieza(rec(-124,-72,248,144,1.6),{base:'#2a1c10',tex:[['mancha',.8]],borde:7,tinta:2.4});
 pieza(tiembla(sm([[-116,-66],[-40,-72],[50,-68],[116,-64],[120,30],[92,58],[60,40],[24,64],[-20,44],[-64,66],[-96,46],[-120,54]],true,5),1.6),{base:'#8c2a1a',tex:[['mancha',.9],['cuero',.4],'grano'],vol:.6,trama:.5,sep:5,borde:7,tinta:2.4});
 for(const x of[-84,-30,26,80])linea([[x,-62],[x+8,-10],[x-4,44]],2,.6)}

// Icono con el que se instala en el móvil. Ocupa de 0 a 200.
function icono(){const g=c.createRadialGradient(100,86,10,100,100,150);g.addColorStop(0,'#c98a3a');g.addColorStop(.5,'#7a4a20');g.addColorStop(1,'#23140a');c.fillStyle=g;c.fillRect(0,0,200,200);
 for(const[x,w,y]of[[-2,34,40],[34,28,70],[140,28,70],[170,34,40]])tubo(x,w,y,210,{base:'#a5823f'});
 pieza(eli(100,112,62,60,1),{base:'#c39a48',tex:[['oxido',.7],['verdin',.5],'grano'],vol:.9,trama:.3,borde:6,tinta:3});pieza(eli(100,112,50,48,1),{base:'#1a0d06',tex:[],borde:0,tinta:2.6});halo(100,112,60,'#ffb347',.6);
 c.save();c.translate(92,140);c.scale(1.22,1.22);cabezaAfinador();c.restore();
 c.save();c.beginPath();c.rect(30,150,140,60);c.clip();pieza(eli(100,112,62,60,1),{base:'#c39a48',tex:[['oxido',.7],['verdin',.5],'grano'],vol:.9,trama:.3,borde:6,tinta:3});c.restore()}
