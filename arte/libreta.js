// La libreta del afinador, abierta encima de la mesa. En sus hojas escribe el juego.
Object.assign(IC,{
 libreta(){relleno(tiembla(lin([[-32,-24],[-2,-18],[-2,28],[-32,22]]),.6));relleno(tiembla(lin([[32,-24],[2,-18],[2,28],[32,22]]),.6));c.strokeStyle='#3a2815';c.lineWidth=2.6;for(const y of[-10,0,10])for(const s of[-1,1]){c.beginPath();c.moveTo(s*27,y-3);c.lineTo(s*8,y+1);c.stroke()}
  c.fillStyle='#a5321f';c.fill(P(lin([[16,-21],[23,-22.5],[23,-4],[19.5,-8],[16,-3]])))},
});
function fondoLibreta(){
 pieza(rec(-20,-20,1320,760,0),{base:'#3a2616',tex:[['vetaH',1],['mancha',.9],'grano'],vol:.5,trama:.25,borde:0,tinta:0});
 for(const y of[150,352,566])linea([[-10,y+rr(-3,3)],[640,y+rr(-4,4)],[1290,y+rr(-3,3)]],2.6,.7);
 // Tapas de cuero y, encima, el taco de hojas.
 c.save();c.filter=`blur(${12*S}px)`;c.fillStyle='rgba(8,4,2,.7)';c.fillRect(46,40,1206,676);c.restore();
 pieza(tiembla(lin([[36,30],[630,20],[650,20],[1244,30],[1250,696],[650,706],[630,706],[30,696]]),2),{base:'#6e2f22',tex:[['cuero',.9],['mancha',.8],'grano'],vol:.5,trama:.4,borde:9,tinta:3});
 const PAPEL={tex:[['mancha',.16],['cuero',.1],['grano',.7]],borde:10,tinta:2.2};
 for(const[d,col]of[[12,'#b79c66'],[6,'#cdb37c']]){
  pieza(tiembla(lin([[56-d,44+d*.4],[640,36+d*.4],[640,688+d*.6],[52-d,680+d*.7]]),1.4),{...PAPEL,base:col});
  pieza(tiembla(lin([[640,36+d*.4],[1224+d,44+d*.4],[1228+d,680+d*.7],[640,688+d*.6]]),1.4),{...PAPEL,base:col})}
 pieza(tiembla(lin([[58,42],[300,36],[640,42],[640,686],[300,678],[54,680]]),1.4),{...PAPEL,base:'#f0e0b4'});
 pieza(tiembla(lin([[640,42],[980,36],[1222,42],[1226,680],[980,678],[640,686]]),1.4),{...PAPEL,base:'#eedcae'});
 // El lomo hunde las hojas.
 const g=c.createLinearGradient(560,0,720,0);g.addColorStop(0,'rgba(60,34,12,0)');g.addColorStop(.46,'rgba(60,34,12,.5)');g.addColorStop(.5,'rgba(30,14,4,.8)');g.addColorStop(.54,'rgba(60,34,12,.5)');g.addColorStop(1,'rgba(60,34,12,0)');c.fillStyle=g;c.fillRect(560,40,160,645);
 for(const y of[110,250,390,530,640]){linea([[634,y-8],[646,y+8]],3,.9,'#d9c48e',false)}
 // El hilo rojo de la capa, de señal.
 linea([[628,38],[622,200],[627,420],[619,600],[612,704]],5,.95,'#a5321f',false);linea([[612,700],[604,716]],3,.9,'#a5321f',false);linea([[613,700],[618,718]],3,.9,'#a5321f',false);
 // Cercos de taza y borrones: la ha llevado a todas partes.
 c.save();c.globalAlpha=.2;c.strokeStyle='#7a4a1c';c.lineWidth=7;c.beginPath();c.arc(1150,604,54,.4,6);c.stroke();c.lineWidth=2;c.beginPath();c.arc(1152,602,62,1,5);c.stroke();c.restore();
 for(const[x,y,r]of[[96,640,5],[110,652,3],[700,76,4],[1186,96,6],[1174,110,3]]){c.save();c.globalAlpha=.45;punto(x,y,r,'#3a2614');c.restore()}
}
