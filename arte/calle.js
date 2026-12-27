// Calle de los Corchos: 2560 de ancho. Lo lejano va aparte, para que se mueva más despacio.
const ANCHO_CALLE=2560;
function sueloAncho(x0,x1){const sy=478,w=x1-x0;pieza(rec(x0-10,sy,w+20,260,1),{base:'#5e452a',tex:[['vetaH',1],['mancha',.9],'grano'],borde:0,tinta:2});
 let y=sy;for(const h of[16,22,30,42,58,80]){c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,220,150,.16)');g.addColorStop(.2,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,4,.5)');c.fillStyle=g;c.fillRect(x0,y,w,h);c.restore();y+=h;const p=[];for(let x=x0;x<=x1;x+=w/Math.round(w/320))p.push([x,y+rr(-3,3)]);linea(p,2.4);for(let i=0;i<w/320;i++){const x=rr(x0,x1);linea([[x,y-h],[x+rr(-6,6),y]],1.6);if(h>35){remache(x-8,y-h*.5,1.8);remache(x+8,y-h*.5,1.8)}}}
 trama({x:x0,y:sy,w,h:242},.03,7,.3,(u,v)=>.2+.3*v)}
// Oscurece los bordes de una pantalla ancha sin manchar el centro.
function penumbraAncha(w){c.save();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${OSCURO},.5)`);g.addColorStop(.25,`rgba(${OSCURO},0)`);g.addColorStop(.72,`rgba(${OSCURO},0)`);g.addColorStop(1,`rgba(${OSCURO},.66)`);c.fillStyle=g;c.globalCompositeOperation='source-atop';c.fillRect(0,0,w,H);for(const[a,b]of[[0,260],[w,w-260]]){const q=c.createLinearGradient(a,0,b,0);q.addColorStop(0,`rgba(${OSCURO},.7)`);q.addColorStop(1,`rgba(${OSCURO},0)`);c.fillStyle=q;c.fillRect(Math.min(a,b),0,260,H)}c.restore()}
/* Casa hecha en un tubo. v: ventanas [dx, y, ancho, alto]; p: dx de la puerta. */
const CASAS_CALLE=[
 {x:300,w:158,y:86,b:'#6d5431',p:26,v:[[-44,150,30,46],[14,158,30,46],[-40,270,28,42]],balcon:216},
 {x:520,w:118,y:190,b:'#7d6238',p:-16,v:[[-30,236,26,40],[10,300,24,36]]},
 {x:742,w:166,y:58,b:'#6b5836',p:34,v:[[-52,116,32,48],[16,122,32,48],[-50,236,30,46],[10,300,28,42]],balcon:184},
 {x:985,w:128,y:158,b:'#80663c',p:-20,v:[[-34,206,28,42],[10,214,26,42],[8,308,26,38]]},
 {x:1232,w:172,y:36,b:'#6a5433',p:-38,v:[[-56,94,34,50],[18,100,34,50],[-50,222,30,46],[22,226,30,46]],balcon:164},
 {x:1482,w:128,y:172,b:'#7b6038',p:22,v:[[-34,220,28,44],[10,226,26,42],[-34,318,26,38]]},
 {x:1722,w:164,y:80,b:'#715a34',p:-30,v:[[-50,138,32,48],[16,146,32,48],[14,266,30,46]],balcon:206},
 {x:1952,w:120,y:204,b:'#7a5e36',p:18,v:[[-30,252,26,40],[8,258,26,40]]},
];
function casaTubo({x,w,y,b,p,v,balcon}){tubo(x,w,y,500,{base:b,tex:[['veta',.9],['mancha',.8],['chorro',.7],['verdin',.5],'grano'],cil:.9,trama:.3,m:.9,aros:[y+20,392+rr(-8,8)]});
 pieza(tiembla(lin([[x-w*.64,y+12],[x-w*.42,y-20],[x+w*.42,y-24],[x+w*.64,y+10]]),1.6),{base:'#5b3a22',tex:[['vetaH',1],'grano'],trama:.4,borde:5,tinta:2.2});
 for(const[dx,vy,vw,vh]of v)ventana(x+dx,vy,vw,vh,false);
 if(balcon){pieza(rec(x-w*.56,balcon,w*1.12,10),{base:'#5a4022',tex:[['vetaH',1],'grano'],borde:3,tinta:1.9});for(let i=0;i<9;i++)linea([[x-w*.54+i*w*.135,balcon],[x-w*.54+i*w*.135+rr(-2,2),balcon-24]],1.6,.9);linea([[x-w*.56,balcon-24],[x+w*.56,balcon-25]],2.2)}
 pieza(tiembla(sm([[x+p-24,488],[x+p-24,428],[x+p,402],[x+p+24,428],[x+p+24,488]],true,4),1),{base:'#3d2916',tex:[['veta',1]],borde:5,tinta:2.1});remache(x+p+14,450,2.4);
 // tapones clavados en la puerta: aquí nadie quiere oír nada
 for(const[a,d]of[[-9,440],[6,462]])pieza(eli(x+p+a,d,5,4.4,.4),{base:'#c29a62',tex:['mancha'],vol:.5,borde:1,tinta:1.4})}
function fondoCalle(){
 for(const casa of CASAS_CALLE)casaTubo(casa);
 for(const[a,b,k]of[[[380,128],[668,120],44],[[822,150],[1150,140],58],[[1316,120],[1644,150],52],[[1800,170],[2200,120],60],[[596,250],[660,236],10]])cable(a,b,k,1.6);
 // el taller, al fondo de la calle: balcón a la altura de la cesta
 pieza(rec(2196,-20,380,520,2),{base:'#6a4d2c',tex:[['veta',1],['mancha',.8],['chorro',.5],'grano'],trama:.3,borde:8,tinta:2.6});for(let i=1;i<7;i++)linea([[2196+i*54,-10],[2197+i*54,480]],1.5,.6);
 pieza(tiembla(sm([[2318,264],[2318,146],[2362,96],[2406,146],[2406,264]],true,5),1.2),{base:'#8b6a35',tex:[['oxido',.8],'grano'],vol:.5,borde:5,tinta:2.4});pieza(tiembla(sm([[2332,264],[2332,154],[2362,116],[2392,154],[2392,264]],true,5),.8),{base:'#140c06',tex:[],borde:0,tinta:2.1,dentro(){halo(2362,250,80,'#ffb347',.5)}});
 pieza(rec(2176,262,330,16,1.6),{base:'#7a5530',tex:[['vetaH',1],['mancha',.7],'grano'],trama:.3,borde:5,tinta:2.4});for(const x of[2196,2480])linea([[x,276],[x+18,340]],7,1,'#4a3118');for(let i=0;i<7;i++){const x=2270+i*36;if(x<2318||x>2410)linea([[x,262],[x+rr(-2,2),214]],2.6,.95)}linea([[2414,216],[2500,214]],3);
 // muestra: un diapasón de hierro
 linea([[2466,96],[2540,92]],5,1,'#2a1b0e');linea([[2504,94],[2504,112]],2);c.save();c.translate(2504,190);c.scale(1.05,1.05);diapason();c.restore();
 // ventana baja del taller, cegada con tablas
 ventana(2300,336,58,78,false);for(const[y,g]of[[352,.1],[378,-.08],[400,.05]]){c.save();c.translate(2329,y);c.rotate(g);pieza(rec(-42,-7,84,13,1),{base:'#7a5530',tex:[['vetaH',1]],borde:2,tinta:1.7});c.restore()}
 sueloAncho(0,ANCHO_CALLE);arco(74,500);
 // la tubería por la que bajan los ronquidos, medio hundida en el suelo
 cano(2436,-10,2436,470,34,'#7b6238');cano(2436,470,2436,545,34,'#7b6238');cano(1000,548,2452,548,30,'#7b6238');for(const x of[1020,1220,1500,1780,1900,2010,2250,2400])pieza(rec(x-8,530,16,36,1),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.8});for(const y of[60,300,420])pieza(rec(2415,y,42,14,1),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.8});
 pieza(tiembla(sm([[2092,546],[2098,528],[2162,528],[2168,546]],true,4),.8),{base:'#8b6a35',tex:[['oxido',1],['verdin',.6]],vol:.6,borde:3,tinta:2.2});pieza(eli(2130,528,32,8,.5),{base:'#120a05',tex:[],borde:0,tinta:1.9});
 acabar('calle',()=>penumbraAncha(ANCHO_CALLE))}
function fondoCalleLejos(){const w=1920;c.fillStyle='#a08c5a';c.fillRect(0,0,w,H);{const g=c.createRadialGradient(900,180,20,930,320,1100);g.addColorStop(0,'#ecd79a');g.addColorStop(.3,'#b49a5e');g.addColorStop(.7,'#6c5a38');g.addColorStop(1,'#33271a');c.fillStyle=g;c.fillRect(0,0,w,H)}
 for(let i=0;i<24;i++){const x=i*84+rr(-12,12),q=rr(46,78);tubo(x,q,rr(-20,190),520,{base:'#ac955c',tex:[['mancha',.5],['veta',.35]],cil:.55,trama:.1,m:.6,t:.9,boca:rr(320,420)})}
 for(let i=0;i<16;i++)ventana(rr(60,1860),rr(110,330),9,16,R()<.45);
 // puentes entre los tubos
 for(const[x0,y0,x1,y1]of[[120,250,560,236],[700,180,1180,196],[1260,270,1800,250]]){linea([[x0,y0],[(x0+x1)/2,(y0+y1)/2+16],[x1,y1]],5,.7,'#4a3620');for(let i=0;i<=14;i++){const t=i/14,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+16*4*t*(1-t)*.9;linea([[x,y],[x,y-20]],1.4,.6)}linea([[x0,y0-20],[(x0+x1)/2,(y0+y1)/2-4],[x1,y1-20]],1.8,.7)}
 velo('#d6bf82',[.5,.35]);c.save();c.fillStyle='rgba(214,191,130,.42)';c.fillRect(1280,0,w-1280,H);c.restore();halo(900,180,520,'#ffe9b0',.5);acabar('calleLejos',()=>{})}
// Las mismas ventanas, encendidas, y guirnaldas: aparece al despertar el barrio.
function calleLuces(){for(const{x,p,v}of CASAS_CALLE){for(const[dx,y,w,h]of v)ventana(x+dx,y,w,h,true);halo(x+p,470,70,'#ffb347',.35)}
 const guirnalda=(a,b,k)=>{const n=Math.round((b[0]-a[0])/34);for(let i=1;i<n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+k*4*t*(1-t)*.97;linea([[x,y],[x,y+7]],1.4);pieza(eli(x,y+13,6,7,.4),{base:['#ffcf6a','#e8793c','#7fb8a4','#f0e0b0'][i%4],tex:[],vol:.4,borde:1,tinta:1.5});halo(x,y+13,26,'#ffc868',.45)}};
 guirnalda([380,128],[668,120],44);guirnalda([822,150],[1150,140],58);guirnalda([1316,120],[1644,150],52);guirnalda([1800,170],[2200,120],60);
 halo(2362,200,120,'#ffb347',.4)}
// Rejilla del suelo por la que se escapan los ronquidos. Origen en el centro.
function rejilla(){pieza(eli(0,0,58,21,1),{base:'#8b6a35',tex:[['oxido',1],['verdin',.9],'grano'],vol:.6,borde:4,tinta:2.4});pieza(eli(0,-1,43,13,.6),{base:'#0f0804',tex:[],borde:0,tinta:2.1});for(const s of[-1,1]){linea([[s*40,-4],[s*26,-8],[s*20,-15]],3.6,1,'#1a0f07');linea([[s*40,-4],[s*26,-8],[s*20,-15]],1.8,1,'#a08850')}for(let i=0;i<8;i++){const t=i/8*6.283;remache(Math.cos(t)*51,Math.sin(t)*17,2.4)}}
// Corcho suelto o metido en la rejilla. Origen en la base.
function tapon(){pieza(tiembla(sm([[-25,-2],[-30,-40],[-22,-46],[22,-46],[30,-40],[25,-2],[0,2]],true,4),.8),{base:'#c29a62',tex:[['mancha',1],['cuero',.7],'grano'],cil:.7,trama:.35,borde:4,tinta:2.3});pieza(eli(0,-44,26,7,.5),{base:'#d6b27c',tex:['mancha'],borde:2,tinta:1.9});for(let i=0;i<12;i++){c.fillStyle='rgba(70,40,16,.55)';c.beginPath();c.ellipse(rr(-20,20),rr(-34,-6),rr(1.2,3),rr(1,2),rr(0,3),0,7);c.fill()}}
// Farola altísima: su final no se ve. Tiene pie de bota y una mariposa a media altura. Origen en el pie.
function farolaPoste(){sombra(0,2,56,10,.5);pieza(rec(-8,-660,16,626,1.2),{base:'#6f5a38',tex:[['veta',.7],['oxido',.6],['mancha',.7],'grano'],cil:.95,trama:.25,borde:4,tinta:2.4});
 for(const y of[-120,-250,-430,-560])pieza(rec(-14,y,28,14,.8),{base:'#8b6a35',tex:[['oxido',1]],cil:.7,borde:2,tinta:1.9});
 for(let y=-150;y>-640;y-=62)linea([[-24,y],[24,y+rr(-2,2)]],4,1,'#3a2614',false);
 c.save();c.translate(0,-372);c.scale(.8,.8);mariposa(false)();c.restore();
 pieza(tiembla(sm([[-60,4],[-58,-20],[-24,-44],[16,-44],[50,-18],[56,4]],true,5),1),{base:'#5a3b24',tex:[['cuero',.8],['mancha',.8],'grano'],vol:.8,trama:.35,borde:5,tinta:2.6});linea([[-54,-4],[0,-9],[52,-5]],2.2,.8);for(const x of[-34,-12,12,32])remache(x,-26+Math.abs(x)*.2,2.6);
 linea([[0,-322],[40,-334],[56,-320]],7,1,'#1a0f07');linea([[0,-322],[40,-334],[56,-320]],4,1,'#8b6a35')}
// Farolillo que cuelga de la farola. Origen en el gancho.
const farolilloCalle=on=>()=>{linea([[0,0],[0,14]],2.4);if(on)halo(0,38,70,'#ffc868',.6);pieza(tiembla(lin([[-14,16],[14,16],[19,24],[-19,24]]),.6),{base:'#8b6a35',tex:[['oxido',1]],borde:2,tinta:1.9});pieza(tiembla(sm([[-15,24],[15,24],[18,40],[11,56],[-11,56],[-18,40]],true,3),.6),{base:on?'#ffd98a':'#4a4030',tex:['grano'],vol:.6,borde:2,tinta:2});for(const x of[-6,6])linea([[x,25],[x*1.15,40],[x*.9,55]],1.6);pieza(rec(-12,55,24,6,.5),{base:'#8b6a35',tex:[['oxido',1]],borde:1,tinta:1.7})};
// Cesta de mimbre. Origen en el centro de la base; las cuerdas suben hasta la argolla, a 196.
function cesta(){for(const x of[-66,0,66])linea([[x,-66],[x*.5,-136],[0,-196]],2.4);pieza(tiembla(sm([[-62,0],[-78,-68],[78,-68],[62,0],[0,5]],true,5),1.2),{base:'#a5793f',tex:[['cuero',.6],['mancha',.8],'grano'],vol:.6,trama:.3,borde:5,tinta:2.4});
 for(let y=-56;y<-4;y+=13)linea([[-74+(-y<30?6:0),y],[-30,y+6],[0,y],[34,y+6],[74-(-y<30?6:0),y]],1.9,.8);for(let x=-56;x<=56;x+=16)linea([[x*1.18,-66],[x,-3]],1.5,.6);pieza(rec(-82,-76,164,13,1),{base:'#8a5f2e',tex:[['vetaH',1]],vol:.4,borde:3,tinta:2.2});pieza(eli(0,-198,7,7,.4),{base:'#8b6a35',tex:[],borde:1,tinta:2})}
// Toldo remendado que recoge el aire. Origen abajo, en la argolla.
function toldo(){const q=['#a5321f','#c9a24e','#54736a','#8c5a34'];pieza(tiembla(sm([[-10,0],[-108,-36],[-122,-64],[-78,-112],[0,-128],[78,-112],[122,-64],[108,-36],[10,0]],true,5),1.4),{base:'#8c5a34',tex:[['mancha',.9],['cuero',.5],'grano'],vol:.85,trama:.35,borde:6,tinta:2.6,dentro(){for(let i=0;i<4;i++){c.save();c.globalAlpha=.62;c.fillStyle=q[i];c.beginPath();c.moveTo(0,-134);c.lineTo(-124+i*62,-40);c.lineTo(-62+i*62,-40);c.closePath();c.fill();c.restore()}}});
 for(const x of[-62,0,62])linea([[0,-126],[x*.9,-90],[x*1.05,-22]],2,.75);linea([[-116,-56],[-60,-34],[0,-28],[60,-34],[116,-56]],2.2,.8);for(const x of[-100,-50,50,100])linea([[x,-40],[0,0]],1.7);pieza(rec(-46,-96,24,22,1),{base:'#c2ab74',tex:['cuero'],borde:2,tinta:1.7});for(let i=0;i<4;i++)linea([[-48+i*8,-98],[-46+i*8,-91]],1.4)}
