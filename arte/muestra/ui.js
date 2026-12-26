// ---------- interfaz: piezas de taller ----------
const trazo=(pts,w=4.5,cu=true)=>{const col='#f3e2b8';tinta(cu?sm(pts,false):lin(pts,false),w+3.5,false,.85,'#1a0f07',1);tinta(cu?sm(pts,false):lin(pts,false),w,false,1,col,1)};
const relleno=p=>{c.fillStyle='#f0dcae';c.fill(P(p));tinta(p,2.2)};
const IC={
 mazo(){trazo([[-24,30],[8,-6]],6,false);relleno(tiembla(lin([[-12,-20],[8,-38],[34,-8],[14,10]]),.7))},
 cuerda(){trazo([[-34,0],[-22,0],[-15,-13],[-6,13],[4,-13],[13,13],[21,0],[34,0]],4,false);relleno(tiembla(lin([[-46,0],[-31,-11],[-31,11]]),.5));relleno(tiembla(lin([[46,0],[31,-11],[31,11]]),.5))},
 silencio(){relleno(tiembla(lin([[-36,-9],[-20,-9],[2,-28],[2,28],[-20,9],[-36,9]]),.7));trazo([[14,-13],[36,13]],5,false);trazo([[36,-13],[14,13]],5,false)},
 palanca(){trazo([[0,22],[18,-18]],6,false);relleno(tiembla(lin([[-30,20],[30,20],[34,33],[-34,33]]),.6));relleno(eli(20,-24,10,10,.4));trazo([[-30,2],[-24,-14],[-8,-25]],3.5);relleno(tiembla(lin([[-40,-2],[-20,2],[-33,14]]),.4))},
 oreja(){trazo([[-20,2],[-24,-18],[-8,-36],[16,-30],[22,-10],[8,8],[4,24],[-8,32],[-18,24]],5);trazo([[-9,-6],[-8,-20],[6,-20],[8,-8],[-1,2]],4)}
};
function placa(x,y,r,col,ic){c.save();c.translate(x,y);c.save();c.filter=`blur(${6*S}px)`;c.fillStyle='rgba(8,4,1,.75)';c.beginPath();c.arc(3,7,r+3,0,7);c.fill();c.restore();
 pieza(eli(0,0,r+8,r+7,1.6),{base:'#8f6d35',tex:[['oxido',1],['verdin',1],'grano'],vol:.9,trama:.35,borde:6,tinta:2.4});
 pieza(eli(0,0,r-5,r-6,1.2),{base:col,tex:[['mancha',.8],['chorro',.4],['oxido',.25],'grano'],vol:.75,trama:.35,borde:8,tinta:2});
 for(let i=0;i<4;i++){const t=i/4*6.283+.78;remache(Math.cos(t)*(r+1.5),Math.sin(t)*(r+1),3)}IC[ic]();c.restore()}
function ui(){
 [['#b4562a','mazo'],['#2f7d80','cuerda'],['#a8922c','silencio'],['#77497f','palanca']].forEach(([k,i],n)=>placa(712+n*156,630,60,k,i));placa(112,630,60,'#5d4a30','oreja');
 // usos de escuchar: conos sobre alambre
 linea([[50,542],[112,547],[176,541]],1.8);for(let i=0;i<4;i++){const x=70+i*28,on=i<3;pieza(eli(x,552,8,8,.5),{base:on?'#f0cf85':'#3a2a1a',tex:['grano'],vol:.8,borde:2,tinta:1.5});if(on)halo(x,552,20,'#ffc85a',.4)}
 // temple: clavijas en un liston
 pieza(rec(28,34,232,15,1.6),{base:'#6a4826',tex:[['vetaH',1],'grano'],vol:.3,trama:.3,borde:4,tinta:2});for(let i=0;i<5;i++){const x=56+i*44;pieza(rec(x-3.5,44,7,20,.5),{base:'#a5823f',tex:[['oxido',.7]],cil:.8,borde:2,tinta:1.3});pieza(tiembla(sm([[x-5,63],[x+5,63],[x+15,74],[x+12,90],[x,84],[x-12,90],[x-15,74]],true,3),.5),{base:'#dd7440',tex:['grano'],vol:.9,trama:.35,sep:4,borde:4,tinta:1.9})}
 // cadena: campanas colgadas
 linea([[556,0],[560,30]],2);linea([[828,0],[824,30]],2);pieza(rec(540,28,304,12,1.5),{base:'#7f6232',tex:[['oxido',1],['verdin',.8]],vol:.3,borde:3,tinta:1.9});for(let i=0;i<3;i++){const x=600+i*92,on=i<1;linea([[x,40],[x,50]],2.4);pieza(tiembla(sm([[x-6,50],[x+6,50],[x+14,70],[x+23,86],[x,91],[x-23,86],[x-14,70]],true,3),.6),{base:on?'#f0bd4e':'#5c4a2e',tex:on?[['mancha',.3],'grano']:[['oxido',1],['verdin',1],'grano'],vol:.9,trama:.3,sep:4,borde:4,tinta:2});pieza(eli(x,93,5,5,.3),{base:on?'#ffe2a0':'#3a2a18',tex:[],vol:.6,borde:1,tinta:1.4});if(on){halo(x,70,80,'#ffb63e',.65);linea([[x-36,62],[x-42,74],[x-37,86]],1.8,.8,'#ffe2a0');linea([[x+36,62],[x+42,74],[x+37,86]],1.8,.8,'#ffe2a0')}}
 // acciones
 for(let i=0;i<2;i++){const x=300+i*38,y=318;linea([[x,y-20],[x,y-9]],2);pieza(eli(x,y,10,11,.5),{base:i?'#3a2c1c':'#ffdf94',tex:['grano'],vol:.6,borde:3,tinta:1.8});pieza(rec(x-6,y-15,12,7,.5),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.3});if(!i)halo(x,y,34,'#ffc65a',.6)}
}
