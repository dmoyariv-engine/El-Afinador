// Desván: bajo el tejado, cuatro campanas con un signo cada una y los restos de un nido.
function fondoDesvan(){c.fillStyle='#5f4a2c';c.fillRect(0,0,W,H);
 for(let i=0;i<15;i++)pieza(rec(-10,i*36-10,1300,37,1.6),{base:['#6b5230','#735a36','#634b2b'][i%3],tex:[['vetaH',1],['mancha',.8],'grano'],trama:.18,borde:3,bb:3,tinta:1.4});
 halo(640,190,560,'#ffe0a0',.5);halo(1050,90,300,'#fff0c0',.55);
 // vertientes del tejado
 for(const s of[-1,1]){c.save();c.translate(640,0);c.scale(s,1);pieza(tiembla(lin([[360,-10],[650,-10],[650,360]]),2),{base:'#3a2815',tex:[['veta',1],'grano'],trama:.4,borde:8,tinta:2.8});pieza(tiembla(lin([[338,-10],[366,-10],[652,334],[652,372]]),1.6),{base:'#6a4826',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:5,tinta:2.6});c.restore()}
 pieza(rec(120,118,1040,24,2),{base:'#5b3f22',tex:[['vetaH',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:5,tinta:2.6});
 for(const x of[250,1010])pieza(rec(x-14,136,28,372,1.8),{base:'#5b3f22',tex:[['veta',1],['mancha',.8],'grano'],cil:.6,trama:.4,borde:5,tinta:2.5});
 // telarañas y trastos
 for(const[x,y,s]of[[264,144,1],[996,144,-1]]){for(let i=0;i<4;i++)linea([[x,y],[x+s*(60-i*18),y+4+i*20]],.9,.5,'#e0cfa0');for(const k of[.4,.7,1])linea([[x+s*60*k,y+4],[x+s*36*k,y+26*k],[x+s*6,y+64*k]],.8,.5,'#e0cfa0')}
 for(const[x,y,w,h,b]of[[1090,430,96,76,'#6a4826'],[1150,384,74,52,'#75603a'],[300,452,70,52,'#6b4a28']]){pieza(rec(x-w/2,y,w,h,1.6),{base:b,tex:[['vetaH',1],['mancha',.8],'grano'],vol:.4,trama:.4,borde:5,tinta:2.4});linea([[x-w/2,y+h*.4],[x+w/2,y+h*.4]],1.8)}
 tubo(560,54,300,500,{base:'#7d6238',tex:[['oxido',1],['verdin',.8],'grano'],cil:.9,trama:.3,m:.8,aros:[330]});tubo(840,44,350,500,{base:'#6d5431',tex:[['oxido',1],['verdin',.8],'grano'],cil:.9,trama:.3,m:.8,aros:[380]});
 suelo();
 // boca del montacargas y de la escala
 pieza(rec(46,262,150,244,2),{base:'#5a4022',tex:[['veta',1],['mancha',.8],'grano'],vol:.3,trama:.4,borde:6,tinta:2.6});pieza(rec(64,282,114,218,1.4),{base:'#120a05',tex:[],borde:0,tinta:2.3,dentro(){halo(121,470,110,'#ffb347',.4)}});
 // repisa del nido viejo
 pieza(rec(268,250,130,12,1.6),{base:'#7a5530',tex:[['vetaH',1],'grano'],borde:4,tinta:2.2});linea([[282,262],[256,300]],5,1,'#4a3118');
 pieza(tiembla(sm([[336,248],[384,250],[392,290],[372,326],[362,290],[346,312],[340,276]],true,3),1),{base:'#a5321f',tex:['mancha','grano'],trama:.5,sep:3,borde:3,tinta:1.9});
 acabar('desvan')}
// Signos de las campanas y del mural. Origen en el centro.
const SG={sol(){relleno(eli(0,0,11,11,.5));for(let i=0;i<8;i++){const t=i/8*6.283;trazo([[Math.cos(t)*16,Math.sin(t)*16],[Math.cos(t)*23,Math.sin(t)*23]],3.4,false)}},
 luna(){relleno(tiembla(sm([[6,-21],[-12,-14],[-18,2],[-10,17],[8,21],[-2,10],[-5,0],[-1,-12]],true,3),.4))},
 gota(){relleno(tiembla(sm([[0,-24],[9,-6],[14,8],[0,21],[-14,8],[-9,-6]],true,3),.4))},
 estrella(){const p=[];for(let i=0;i<10;i++){const t=i/10*6.283-1.571,r=i%2?10:24;p.push([Math.cos(t)*r,Math.sin(t)*r])}relleno(tiembla(lin(p),.4))}};
// Campana con su signo. Origen en el gancho. e: tamaño.
const campanaSigno=(s,e,b)=>()=>{linea([[0,0],[0,40]],5,1,'#2a1b0e',false);c.save();c.translate(0,34);c.scale(e,e);pieza(eli(0,6,9,9,.5),{base:'#8f6d35',tex:[['oxido',1]],vol:.6,borde:2,tinta:2});pieza(eli(0,118,11,11,.5),{base:'#5a4526',tex:[['oxido',1]],vol:.7,borde:2,tinta:2});
 pieza(tiembla(sm([[-16,12],[16,12],[34,34],[42,76],[62,108],[0,116],[-62,108],[-42,76],[-34,34]],true,5),1.2),{base:b,tex:[['oxido',.9],['verdin',1],['mancha',.6],'grano'],vol:.9,trama:.35,borde:6,tinta:2.7});linea([[-50,96],[0,103],[50,96]],2,.8);c.translate(0,64);SG[s]();c.restore()};
const signo=s=>()=>{pieza(eli(0,0,33,32,1),{base:'#6f5a34',tex:[['oxido',.8],['verdin',.8],'grano'],vol:.7,trama:.3,borde:4,tinta:2.2});SG[s]()};
// Claraboya vista desde dentro. Origen en la bisagra de arriba.
function claraboya(){pieza(tiembla(lin([[-58,0],[58,0],[58,92],[-58,92]]),1.4),{base:'#6a4826',tex:[['vetaH',1],'grano'],vol:.3,borde:5,tinta:2.5});for(const[x,y]of[[-46,12],[5,12],[-46,50],[5,50]])pieza(rec(x,y,41,32,.8),{base:'#8c7a4c',tex:[['mancha',1]],borde:4,tinta:1.7})}
function claraboyaHueco(){pieza(rec(-66,-8,132,108,1.6),{base:'#4a3118',tex:[['vetaH',1],'grano'],borde:4,tinta:2.4});pieza(rec(-54,4,108,86,1),{base:'#f4e2ac',tex:[],borde:6,tinta:2});halo(0,46,130,'#fff0c0',.8)}
// Manivela. Origen en el cubo.
function manivela(){linea([[0,0],[34,-4]],11,1,'#1a0f07',false);linea([[0,0],[34,-4]],6.5,1,'#a08850',false);linea([[34,-4],[37,-30]],8,1,'#1a0f07',false);linea([[34,-4],[37,-30]],4.5,1,'#a08850',false);pieza(rec(29,-50,16,24,.8),{base:'#b0522c',tex:[['veta',1],'grano'],vol:.5,borde:3,tinta:2});rueda(0,0,15,7,'#a5823f')}
function aceitera(){pieza(tiembla(sm([[-24,26],[-22,4],[-8,-8],[8,-8],[22,4],[24,26]],true,4),.7),{base:'#6f7a4e',tex:[['oxido',.9],['mancha',.6],'grano'],vol:.8,trama:.3,borde:4,tinta:2.3});pieza(rec(-8,-16,16,10,.6),{base:'#8f6d35',tex:[['oxido',1]],borde:2,tinta:1.8});linea([[2,-14],[14,-26],[36,-38]],6,1,'#1a0f07');linea([[2,-14],[14,-26],[36,-38]],3,1,'#b08a48');linea([[-22,6],[-38,2],[-36,20],[-23,20]],4,1,'#4a3a20')}
// Ascua dentro de un farolillo. Origen en el centro.
function ascua(){linea([[-14,-20],[0,-36],[14,-20]],3,1,'#4a3a20');pieza(rec(-18,-22,36,8,.8),{base:'#8f6d35',tex:[['oxido',1]],borde:2,tinta:2});pieza(rec(-16,-14,32,34,.8),{base:'#2a160b',tex:[],borde:0,tinta:2.2});halo(0,6,34,'#ff8a2c',1);pieza(tiembla(sm([[-10,14],[-7,1],[3,-4],[11,4],[9,15]],true,3),.6),{base:'#ff7a24',tex:[['mancha',.5]],vol:.6,borde:1,tinta:1.7});for(const x of[-16,0,16])linea([[x,-14],[x,20]],2.4,1,'#4a3a20',false);pieza(rec(-20,20,40,8,.8),{base:'#8f6d35',tex:[['oxido',1]],borde:2,tinta:2})}
// Ventana redonda que da a los tejados: al fondo, de noche, la torre que mira. Origen en el centro.
function ventanuco(){pieza(eli(0,0,50,50,1),{base:'#6a4826',tex:[['veta',1],['mancha',.6]],vol:.5,borde:5,tinta:2.5});pieza(eli(0,0,38,38,.7),{base:'#2a2740',tex:[],borde:0,tinta:2.1,dentro(){halo(4,-6,44,'#6d6690',.5);c.fillStyle='#17131f';c.fillRect(-2,-22,22,60);c.fillRect(-40,14,80,30);c.beginPath();c.moveTo(-8,-20);c.lineTo(9,-36);c.lineTo(26,-20);c.fill();for(const x of[4,14]){halo(x,-8,12,'#ffc45a',.9);punto(x,-8,3,'#ffd98a')}}});linea([[-38,0],[38,1]],3.4,1,'#4a3118',false);linea([[0,-38],[1,38]],3.4,1,'#4a3118',false)}
