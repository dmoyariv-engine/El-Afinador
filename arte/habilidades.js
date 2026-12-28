// Lo que aprende el afinador, a quién lleva con él y lo que encuentra sin hacerle falta.
const COLOR_HABILIDAD={oreja:'#b4562a',zancada:'#2f7d80',quieto:'#6f5f94',chispa:'#b98a22',aguante:'#a04f5c'};
Object.assign(IC,{
 zancada(){trazo([[-34,14],[-26,-12],[-4,-28],[18,-18],[28,4]],5.5);relleno(tiembla(lin([[18,2],[38,0],[31,20]]),.4));linea([[-46,24],[-22,24]],4,1,'#f0dcae',false);linea([[20,30],[44,30]],4,1,'#f0dcae',false)},
 quieto(){relleno(tiembla(lin([[-20,20],[20,20],[24,34],[-24,34]]),.6));relleno(tiembla(sm([[-9,-14],[9,-14],[13,2],[11,20],[-11,20],[-13,2]],true,3),.5));relleno(eli(0,-24,10,10,.4));for(const s of[-1,1]){trazo([[s*24,-26],[s*30,-10],[s*24,6]],3.5)}},
 chispa(){const p=[];for(let i=0;i<16;i++){const t=i/16*6.283-1.57,r=i%2?12:(i%4?22:36);p.push([Math.cos(t)*r,Math.sin(t)*r])}relleno(tiembla(lin(p,true,3),.5));for(const[x,y]of[[30,-30],[-31,28],[33,26]])relleno(eli(x,y,3.4,3.4,.2))},
 aguante(){relleno(eli(-4,2,25,26,.5));trazo([[-16,-4],[-10,-7],[-5,-4]],3);trazo([[3,-4],[9,-7],[13,-4]],3);relleno(eli(18,12,11,10,.4));linea([[30,8],[37,3]],3.4,1,'#f3e2b8',false);linea([[31,16],[40,17]],3.4,1,'#f3e2b8',false);linea([[-31,-18],[-38,-26]],3.4,1,'#f3e2b8',false)},
 aceite(){enIcono(1.15,0,4,aceiteObjeto)},
 hierro(){enIcono(1.05,0,24,cunaHierro)},
 pano(){enIcono(1,0,0,panoObjeto)},
 vela(){enIcono(1,0,2,()=>vela())},
});
// Lo que le enseñan las criaturas se distingue de lo que lleva en la caja por su orla de esmalte.
const placaHabilidad=h=>()=>{c.save();pieza(eli(0,0,72,71,1.2),{base:COLOR_HABILIDAD[h],tex:[['mancha',.5],'grano'],vol:.7,trama:.3,borde:5,tinta:2.4});c.scale(.86,.86);placa(60,'#3b2c1e',h)();c.restore()};
// Lo que hace cada compañero en un combate: hacer de escudo, llevar en volandas, girar cosas, llenar de aire, alumbrar.
Object.assign(IC,{
 oficio_tapa(){relleno(tiembla(sm([[0,-36],[30,-26],[28,6],[0,36],[-28,6],[-30,-26]],true,4),.5));linea([[0,-26],[0,24]],4,1,'#3b2c1e',false)},
 oficio_lleva(){trazo([[-34,22],[-22,-14],[4,-26],[24,-8]],6);relleno(tiembla(lin([[12,-6],[38,-12],[28,16]]),.4));linea([[-44,34],[-22,34]],5,1,'#f0dcae',false);linea([[18,34],[42,34]],5,1,'#f0dcae',false)},
 oficio_gira(){trazo([[-26,10],[-24,-16],[2,-28],[24,-14]],6);trazo([[26,-8],[24,18],[-2,29],[-24,16]],6);relleno(tiembla(lin([[14,-10],[36,-22],[34,2]]),.4));relleno(tiembla(lin([[-14,12],[-36,24],[-34,0]]),.4))},
 oficio_llena(){relleno(eli(-14,16,12,11,.4));relleno(eli(4,8,16,15,.4));relleno(eli(22,18,11,10,.4));linea([[2,-10],[2,-30]],6,1,'#f0dcae',false);relleno(tiembla(lin([[-12,-20],[2,-40],[16,-20]]),.4))},
 oficio_alumbra(){relleno(eli(0,4,14,15,.4));for(let i=0;i<8;i++){const a=i*.785;linea([[Math.cos(a)*23,4+Math.sin(a)*23],[Math.cos(a)*36,4+Math.sin(a)*36]],5,1,'#f3e2b8',false)}},
});
const oficio=h=>()=>{c.save();c.scale(.48,.48);placa(60,'#4a3520','oficio_'+h)();c.restore()};
// Chapa del gorro. Origen en el centro.
const chapa=h=>()=>{pieza(eli(0,0,5.4,5.3,.2),{base:'#d8b25e',tex:[],vol:.8,borde:1,tinta:1.4});pieza(eli(0,0,3.6,3.5,.15),{base:COLOR_HABILIDAD[h],tex:[],vol:.7,borde:0,tinta:.9});c.fillStyle='rgba(255,245,215,.85)';c.beginPath();c.arc(-1.2,-1.3,1,0,7);c.fill()};

// Retrato de quien le acompaña, dentro de un aro de latón.
const RETRATO_COMPANERO={
 carcoma(){c.translate(16,64);c.scale(.36,.36);carcomaEntera()},
 zancuda(){c.translate(0,52);c.scale(.56,.56);ZC.afinada()},
 guardiana(){c.translate(0,70);c.scale(.5,.5);GC.afinada()},
 polillas(){for(const[x,y,e,a]of[[-24,16,.6,-.5],[26,20,.55,.6],[0,-16,.9,.05]]){c.save();c.translate(x,y);polilla(e,a);c.restore()}},
};
const placaCompanero=q=>()=>{c.save();c.save();c.filter=`blur(${6*S}px)`;c.fillStyle='rgba(8,4,1,.75)';c.beginPath();c.arc(1,5,63,0,7);c.fill();c.restore();
 pieza(eli(0,0,68,67,1.6),{base:'#c39a48',tex:[['oxido',.7],['mancha',.5],'grano'],vol:.9,trama:.3,borde:6,tinta:2.6});
 pieza(eli(0,0,55,54,1.2),{base:'#d9c08a',tex:[['mancha',.8],'grano'],vol:.4,trama:.15,borde:8,tinta:2});
 c.save();c.beginPath();c.arc(0,0,53,0,7);c.clip();RETRATO_COMPANERO[q]();c.restore();tinta(eli(0,0,55,54,.6),2.6);
 for(let i=0;i<4;i++){const t=i/4*6.283+.78;remache(Math.cos(t)*61.5,Math.sin(t)*61,3)}c.restore()};

/* ---------- Hallazgos ---------- */
// Frasco de aceite de lámpara. Origen en el centro.
function aceiteObjeto(){pieza(tiembla(sm([[-7,-26],[7,-26],[8,-14],[22,-2],[24,20],[14,30],[-14,30],[-24,20],[-22,-2],[-8,-14]],true,3),.7),{base:'#7f8f74',tex:['grano'],vol:.6,trama:.2,borde:4,tinta:2.3});pieza(tiembla(sm([[-19,4],[0,1],[19,5],[21,19],[12,27],[-12,27],[-21,19]],true,3),.5),{base:'#d99a32',tex:[],vol:.9,borde:2,tinta:1.2});pieza(rec(-8,-36,16,12,.8),{base:'#9a7044',tex:[['mancha',.8],'grano'],borde:2,tinta:1.9});linea([[-13,-2],[-15,14]],3,.7,'#f4ecd0')}
// Cuña forjada. Origen en la punta, como la de madera.
function cunaHierro(){pieza(tiembla(lin([[-22,-52],[20,-54],[8,6],[-4,8]]),1),{base:'#59656c',tex:[['oxido',.35],['mancha',.6],'grano'],vol:.8,trama:.4,borde:5,tinta:2.6});pieza(rec(-26,-60,50,13,1),{base:'#748088',tex:[['oxido',.3],'grano'],vol:.6,borde:3,tinta:2.2});linea([[-12,-44],[-3,-4]],2.4,.7,'#c3d0d4')}
// Paño rojo doblado, con la cenefa del nido. Origen en el centro.
function panoObjeto(){pieza(tiembla(sm([[-36,-14],[-12,-26],[18,-22],[37,-10],[34,18],[8,28],[-20,24],[-37,12]],true,4),1),{base:'#a5321f',tex:[['cuero',.5],['mancha',.5],'grano'],vol:.6,trama:.4,borde:4,tinta:2.4});linea([[-35,-2],[-8,10],[36,0]],2.2);for(const x of[-22,-6,12,26])pieza(eli(x,14-Math.abs(x)*.08,3.4,3.4,.3),{base:'#e8c878',tex:[],borde:0,tinta:1.2})}
// Cubo que baja la Aguadora. Origen en el asa.
function cuboAguadora(){linea([[-24,26],[-14,4],[0,0],[14,4],[24,26]],3);pieza(tiembla(lin([[-28,24],[28,24],[21,66],[-21,66]]),1),{base:'#7a5a34',tex:[['veta',1],['mancha',.6],'grano'],vol:.7,cil:.6,trama:.3,borde:5,tinta:2.6});for(const y of[32,56])linea([[-27+(y-24)*.17,y],[27-(y-24)*.17,y]],4.2,1,'#3f3a30',false)}
// Agua que lleva el cubo cuando está lleno. Mismo origen.
function cuboLleno(){pieza(eli(0,25,26,6,.4),{base:'#5f9aa6',tex:[],vol:.6,borde:2,tinta:1.8});linea([[-14,24],[-2,26],[10,23]],1.8,.8,'#dff0ee')}

// Tabla suelta del zócalo del taller, con la que está detrás a la vista. Origen en el centro.
function tablonHueco(){sombra(2,44,40,8,.7);pieza(rec(-35,-42,70,84,1.6),{base:'#8a6236',tex:[['veta',1],['mancha',.7],'grano'],vol:.5,trama:.3,borde:4,tinta:2.4});linea([[-30,-14],[2,-17],[31,-13]],1.6,.6);linea([[-31,16],[-4,13],[30,18]],1.6,.6);linea([[14,-41],[10,-26],[16,-12]],2.2);remache(-26,-32,2.6);remache(26,33,2.6);linea([[-24,40],[-40,46]],2,.5)}
// Racha de aire que baja y se riza. Origen en el centro.
function racha(){const l=(p,w,a)=>linea(sm(p,false,8),w,a,'#eef6e6',false);l([[0,-78],[7,-34],[-3,8],[3,44],[17,60],[29,50],[23,38],[14,43]],4.2,.85);l([[-17,-50],[-12,-16],[-19,18],[-16,40]],3,.6);l([[18,-62],[23,-30],[17,2]],2.6,.5)}
