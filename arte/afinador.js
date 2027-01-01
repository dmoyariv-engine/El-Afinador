// El protagonista ya puesto en una postura, para viñetas, iconos y cinemáticas. Las piezas están en
// protagonista.js y quien las coloca es el mismo títere del juego: generar.cjs lo trae de src/graficos/titere.ts.
const lienzosAf={};
function lienzoAf(nombre){return lienzosAf[nombre]??=(()=>{const[[x0,y0,x1,y1],dibujar]=PROTAGONISTA.piezas[nombre],k=document.createElement('canvas'),de=c,antes=sem,d=PROTAGONISTA.detalle;k.width=(x1-x0)*d;k.height=(y1-y0)*d;c=k.getContext('2d');c.scale(d,d);c.translate(-x0,-y0);sem=semillaDe(nombre);dibujar();c=de;sem=antes;return k})()}
/* postura: canales de titere.ts. cosas: lo que lleva y cómo tiene la cara. solo: qué piezas se pintan. */
function afinadorPuesto(postura={},cosas={},solo=()=>true){const t=new Titere();Object.assign(t,{bolsillo:true,...cosas});for(let i=0;i<150;i++)t.fijar(postura).paso(1/60);
 for(const[n,x,y,a,sx,sy,lejos]of t.piezas()){if(!solo(n)||!PROTAGONISTA.piezas[n])continue;const[[x0,y0,x1,y1]]=PROTAGONISTA.piezas[n];c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);if(lejos)c.filter='brightness(.68)';c.imageSmoothingQuality='high';c.drawImage(lienzoAf(n),x0,y0,x1-x0,y1-y0);c.restore()}}
/* De pie, con su sombra y el maletín en la mano. */
const afinadorEn=(x,y,e,postura,cosas,solo)=>{c.save();c.translate(x,y);c.scale(e,e);sombra(-4,1,30,5,.5);afinadorPuesto(postura,cosas,solo);c.restore()};
const ANDANDO={p0x:-17,p0y:-3.5,p0a:.5,p1x:15,p1a:-.22,tr:.12,hy:2.5,m1x:-2,m1y:-44,ojx:.8};
// Solo la cabeza, con su gorro. Origen en el cuello.
const DE_LA_CABEZA=/^(cabeza|ojo|pupila|boca|nariz|ceja|gorro|cuello|cola)/;
const cabezaAfinador=()=>{c.save();c.translate(-2,76.5);afinadorPuesto({tr:0},{},n=>DE_LA_CABEZA.test(n));c.restore()};
const maletinSolo=()=>{const[[x0,y0,x1,y1]]=PROTAGONISTA.piezas.maletin;c.save();c.imageSmoothingQuality='high';c.drawImage(lienzoAf('maletin'),x0,y0-34.6,x1-x0,y1-y0);c.restore()};
