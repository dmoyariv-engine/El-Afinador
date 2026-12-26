// Interfaz: botones de latón, clavijas, campanas y bombillas.
const trazo=(pts,w=4.5,cu=true)=>{const col='#f3e2b8';tinta(cu?sm(pts,false):lin(pts,false),w+3.5,false,.85,'#1a0f07',1);tinta(cu?sm(pts,false):lin(pts,false),w,false,1,col,1)};
const relleno=p=>{c.fillStyle='#f0dcae';c.fill(P(p));tinta(p,2.2)};
const IC={
 diapason(){trazo([[0,36],[0,10]],7,false);trazo([[-17,-36],[-17,-4],[0,10],[17,-4],[17,-36]],7);for(const s of[-1,1])trazo([[s*31,-30],[s*37,-18],[s*31,-6]],3.5)},
 fuelle(){relleno(tiembla(sm([[-26,-20],[-4,-25],[18,-5],[18,5],[-4,25],[-26,20]],true,3),.6));for(const x of[-16,-6,4])linea([[x,-18],[x+2,0],[x,18]],2.4);trazo([[18,0],[30,0]],7,false);trazo([[-26,-18],[-42,-14]],6,false);trazo([[-26,18],[-42,14]],6,false)},
 mazo(){trazo([[-24,30],[8,-6]],6,false);relleno(tiembla(lin([[-12,-20],[8,-38],[34,-8],[14,10]]),.7))},
 cuerda(){trazo([[-34,0],[-22,0],[-15,-13],[-6,13],[4,-13],[13,13],[21,0],[34,0]],4,false);relleno(tiembla(lin([[-46,0],[-31,-11],[-31,11]]),.5));relleno(tiembla(lin([[46,0],[31,-11],[31,11]]),.5))},
 silencio(){relleno(tiembla(lin([[-36,-9],[-20,-9],[2,-28],[2,28],[-20,9],[-36,9]]),.7));trazo([[14,-13],[36,13]],5,false);trazo([[36,-13],[14,13]],5,false)},
 palanca(){trazo([[0,22],[18,-18]],6,false);relleno(tiembla(lin([[-30,20],[30,20],[34,33],[-34,33]]),.6));relleno(eli(20,-24,10,10,.4));trazo([[-30,2],[-24,-14],[-8,-25]],3.5);relleno(tiembla(lin([[-40,-2],[-20,2],[-33,14]]),.4))},
 jugar(){relleno(tiembla(lin([[-20,-32],[-20,32],[34,0]]),1))},
 repetir(){const p=[];for(let i=0;i<=20;i++){const t=.3+i/20*4.7;p.push([Math.cos(t)*27,Math.sin(t)*27])}trazo(p,6);relleno(tiembla(lin([[-2,-42],[24,-26],[-3,-11]]),.6))},
 aceitera(){enIcono(1.05,2,4,aceitera)},
 ascua(){enIcono(1.1,0,4,ascua)},
 manivela(){enIcono(1.05,-14,14,manivela)},
 huevo(){enIcono(1.45,0,4,huevo)},
 mapa(){relleno(tiembla(lin([[-34,-22],[-12,-28],[12,-20],[34,-27],[34,20],[12,27],[-12,19],[-34,25]]),.7));linea([[-12,-28],[-12,19]],2);linea([[12,-20],[12,27]],2);linea([[-26,10],[-16,-4],[-2,6],[10,-8],[22,2]],3,1,'#a5321f');linea([[18,-12],[28,-2]],3.4,1,'#a5321f',false);linea([[28,-12],[18,-2]],3.4,1,'#a5321f',false)},
 sonido(){relleno(tiembla(lin([[-32,-9],[-16,-9],[6,-28],[6,28],[-16,9],[-32,9]]),.7));trazo([[17,-14],[23,0],[17,14]],4);trazo([[29,-23],[38,0],[29,23]],4)},
 mudo(){relleno(tiembla(lin([[-32,-9],[-16,-9],[6,-28],[6,28],[-16,9],[-32,9]]),.7));trazo([[18,-11],[38,11]],5,false);trazo([[38,-11],[18,11]],5,false)},
 oreja(){trazo([[-20,2],[-24,-18],[-8,-36],[16,-30],[22,-10],[8,8],[4,24],[-8,32],[-18,24]],5);trazo([[-9,-6],[-8,-20],[6,-20],[8,-8],[-1,2]],4)}
};
const enIcono=(e,x,y,f)=>{c.save();c.translate(x,y);c.scale(e,e);f();c.restore()};
const placa=(r,col,ic)=>()=>{c.save();c.save();c.filter=`blur(${6*S}px)`;c.fillStyle='rgba(8,4,1,.75)';c.beginPath();c.arc(1,5,r+3,0,7);c.fill();c.restore();
 pieza(eli(0,0,r+8,r+7,1.6),{base:'#8f6d35',tex:[['oxido',1],['verdin',1],'grano'],vol:.9,trama:.35,borde:6,tinta:2.4});
 pieza(eli(0,0,r-5,r-6,1.2),{base:col,tex:[['mancha',.8],['chorro',.4],['oxido',.25],'grano'],vol:.75,trama:.35,borde:8,tinta:2});
 for(let i=0;i<4;i++){const t=i/4*6.283+.78;remache(Math.cos(t)*(r+1.5),Math.sin(t)*(r+1),3)}c.scale(r/60,r/60);IC[ic]();c.restore()};

function liston(){pieza(rec(-116,-7,232,15,1.6),{base:'#6a4826',tex:[['vetaH',1],'grano'],vol:.3,trama:.3,borde:4,tinta:2})}
// Origen donde se clava en el listón.
const clavija=on=>()=>{pieza(rec(-3.5,-4,7,24,.5),{base:on?'#a5823f':'#4d3d24',tex:[['oxido',.7]],cil:.8,borde:2,tinta:1.3});pieza(tiembla(sm([[-5,17],[5,17],[15,28],[12,44],[0,38],[-12,44],[-15,28]],true,3),.5),{base:on?'#dd7440':'#3a2c20',tex:['grano'],vol:.9,trama:.35,sep:4,borde:4,tinta:1.9});if(!on)linea([[-6,22],[1,29],[-3,33],[5,41]],1.6,.9,'#120a05',false)};
function barra(){linea([[-136,-60],[-132,0]],2);linea([[136,-60],[132,0]],2);pieza(rec(-152,-6,304,12,1.5),{base:'#7f6232',tex:[['oxido',1],['verdin',.8]],vol:.3,borde:3,tinta:1.9})}
// Origen en el gancho, para que se balancee.
const campana=on=>()=>{linea([[0,0],[0,12]],2.4);pieza(tiembla(sm([[-6,10],[6,10],[14,30],[23,46],[0,51],[-23,46],[-14,30]],true,3),.6),{base:on?'#f0bd4e':'#5c4a2e',tex:on?[['mancha',.3],'grano']:[['oxido',1],['verdin',1],'grano'],vol:.9,trama:.3,sep:4,borde:4,tinta:2});pieza(eli(0,53,5,5,.3),{base:on?'#ffe2a0':'#3a2a18',tex:[],vol:.6,borde:1,tinta:1.4})};
const bombilla=on=>()=>{linea([[0,-20],[0,-9]],2);pieza(eli(0,0,10,11,.5),{base:on?'#ffdf94':'#3a2c1c',tex:['grano'],vol:.6,borde:3,tinta:1.8});pieza(rec(-6,-15,12,7,.5),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.3})};
const farolillo=on=>()=>pieza(eli(0,0,9,9,.5),{base:on?'#f0cf85':'#3a2a1a',tex:['grano'],vol:.7,borde:2,tinta:1.7});
function alambre(){linea([[-62,-6],[0,-2],[64,-8]],1.8)}
// Título sobre un tablón colgado. Origen en el centro.
function rotulo(){linea([[-230,-170],[-226,-44]],2.6);linea([[230,-170],[226,-44]],2.6);pieza(tiembla(lin([[-300,-52],[-120,-60],[90,-55],[304,-62],[296,54],[60,62],[-140,56],[-306,60]]),2.4),{base:'#7a5430',tex:[['vetaH',1],['mancha',.8],['verdin',.3],'grano'],vol:.45,trama:.4,borde:9,tinta:2.8});linea([[-300,2],[-60,5],[120,0],[298,3]],1.8,.6);for(const[x,y]of[[-280,-38],[282,-44],[-284,42],[278,38]])remache(x,y,5);
 c.font='italic 700 88px Caladea';c.textBaseline='middle';const t='El Afinador',w=[...t].map(l=>c.measureText(l).width*1.03);let x=-w.reduce((a,b)=>a+b)/2;[...t].forEach((l,i)=>{c.save();c.translate(x,rr(-3,3)+4);c.rotate(rr(-.05,.05));c.lineJoin='round';c.strokeStyle='#1a0f07';c.lineWidth=9;c.strokeText(l,0,0);c.fillStyle='#f3dca6';c.fillText(l,0,0);c.restore();x+=w[i]})}
// Fila de pistas: medallones con el retrato de cada gesto.
function medallon(col){pieza(eli(0,0,44,43,1.2),{base:col||'#6f5a34',tex:col?[['mancha',.6],'grano']:[['oxido',1],['verdin',1],'grano'],vol:.8,trama:.3,borde:4,tinta:2.2});pieza(eli(0,0,35,34,.9),{base:'#d9c08a',tex:[['mancha',.8],'grano'],vol:.35,trama:.15,borde:6,tinta:1.8})}
const RETRATOS={inflarse:['#c4602c',.165,[-55,-178],1,'silbato',22],aflojarse:['#2f8488',.15,[-52,-78],.3,'mustia',12],chirriar:['#b59d2e',.155,[-8,-146],1,'grito',22],embestir:['#7f4f88',.155,[-158,-100],.65,'silbato',16]};
const retrato=g=>()=>{const[col,e,m,ap,boca,dy]=RETRATOS[g];medallon(col);c.save();c.beginPath();c.arc(0,0,33,0,7);c.clip();c.translate(g=='embestir'?6:0,dy);c.scale(e,e);CUERPOS[g]();c.translate(...m);c.scale(1.25,1.25);c.save();mascara();c.restore();for(const[x,y,r]of[[-29,-10,20],[27,-14,26]]){c.save();c.translate(x,y);ojo(r);c.save();c.translate(-5,4);c.scale(1.2,1.2);pupila();c.restore();if(ap<1){c.beginPath();c.rect(-r-4,-r-4,2*r+8,(2*r+4)*(1-ap));c.clip();parpado(r)}c.restore()}c.translate(-2,43);BOCAS[boca]();c.restore();tinta(eli(0,0,34,33,.5),2)};
function incognita(){medallon();c.save();c.beginPath();c.arc(0,0,33,0,7);c.clip();c.fillStyle='rgba(40,26,14,.55)';c.fillRect(-40,-40,80,80);c.translate(2,2);c.scale(.72,.72);nube();c.restore();tinta(eli(0,0,34,33,.5),2)}
function flecha(){trazo([[-9,0],[4,0]],3.5,false);relleno(tiembla(lin([[2,-8],[14,0],[2,8]]),.4))}
// Del último gesto se vuelve al primero.
function bucle(){trazo([[110,0],[104,15],[70,21],[0,23],[-70,21],[-104,15],[-109,6]],3.2);relleno(tiembla(lin([[-118,8],[-110,-7],[-101,8]]),.4))}
// Guante que señala hacia abajo a la izquierda. Origen en la punta del dedo.
function mano(){c.rotate(.75);const g={base:'#e6cf9c',tex:[['mancha',.4],'grano'],vol:.5,trama:.25,sep:4,borde:4,tinta:2.4};
 pieza(tiembla(sm([[-7,-4],[0,0],[7,-4],[8,-34],[14,-40],[24,-38],[27,-50],[24,-76],[-12,-78],[-20,-62],[-24,-44],[-18,-38],[-9,-46]],true,3),.7),g);
 linea([[8,-34],[7,-50]],1.7);linea([[17,-39],[15,-54]],1.7);linea([[-9,-46],[-10,-56]],1.7);
 pieza(rec(-17,-94,46,19,1.2),{base:'#a34a2a',tex:[['mancha',.6],'grano'],vol:.4,trama:.4,borde:4,tinta:2.2})}
