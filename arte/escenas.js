// Lo que cuenta cada pantalla de quien vivió en ella. Se dibuja sobre el fondo, ya con el color de su zona.
// Las cosas de este archivo no se tocan ni hacen falta: son la ciudad de antes.
const V={musgo:['#6f7f3c','#5d7340','#7f8a46','#56683a'],agua:['#4f7a62','#3f6a5a','#5f8a6a','#467060'],otono:['#a5702c','#8c4a24','#b8883a','#7a5a2a'],malva:['#7a5a72','#8a6a7a','#5f4a62','#94707a']};
const DETALLES={
 // Llegada: la estación a la que ya no llega nadie. Verde musgo.
 llegada(){
  banderines([424,40],[1000,58],70,['#a5432c','#5f8a5a','#c99a3c','#4d7a78']);
  enredadera([[226,-10],[240,90],[222,180],[240,290],[222,390],[232,474]],V.musgo,15);liana(296,86,150,V.musgo,13);liana(308,86,84,V.musgo);liana(1006,-8,150,V.musgo,14);liana(988,-8,96,V.musgo);
  enredadera([[1016,486],[1004,400],[1010,310],[1040,238],[1096,204],[1150,206]],V.musgo,15);en(2,238,1,()=>musgo(0,0,96),.36);musgo(1050,214,92,'#7d8c46');liana(1212,-8,210,V.musgo,15);
  en(983,190,.86,()=>cartel('concierto'),-.05);en(262,300,.62,()=>cartel('ojo','#b8a878'),.07);
  en(1240,520,1,()=>trompeta(()=>{en(0,-60,.95,()=>helecho('#6f8a46',8,58))}));en(436,500,.86,buzon);en(208,506,1,()=>helecho('#5f7a40',8,60));en(270,506,.8,()=>helecho('#6f8a46',7,52));
  en(596,492,.82,saco);en(560,500,.8,()=>arcon(58,40,'#6a5a34'));en(958,516,.8,()=>helecho('#6f8a46',7,54));
  linea([[442,234],[442,286]],2.4,.95,'#4a3420',false);rayuela(690,636,.82);papeles([420,640,.3],[880,600,-.5],[1130,640,.9],[330,570,1.6]);en(990,640,1,()=>zapato());
  hierba(180,1000,20,'#76803e');hierba(640,900,8,'#66793c',16);broza(170,1270,46,V.musgo.concat(V.otono));
 },
 // Calle de los Sopladores: tarde de colada, con toda la ropa olvidada en las cuerdas. Azul verdoso y coral.
 calle(){
  for(const[x,col]of[[327,'#c9604a'],[510,'#3f8a8c'],[775,'#d8a040'],[956,'#7a5a9a'],[1193,'#c9604a'],[1504,'#d8a040'],[1692,'#3f8a8c'],[1969,'#c9604a']])pintada(x,478,56,76,col);
  tendedero([384,232],[458,246],16,[]);tendedero([586,262],[660,250],18,[['calcetin','#d8a848'],['calcetin','#d8a848']],.9);tendedero([836,238],[920,250],16,[['pantalon','#4d7a96']],.8);
  tendedero([1048,250],[1146,236],20,[['calcetin','#c9704f'],['vestido','#5f9a8c']],.76);tendedero([1322,216],[1422,240],20,[]);tendedero([1552,254],[1636,236],16,[['camisa','#d8a040']],.76);tendedero([1808,250],[1892,262],16,[]);
  // los toldos de las tiendas y sus letreros
  en(327,396,1,()=>toldillo(74,'#c0604a'));en(775,398,1,()=>toldillo(78,'#3f8a8c'));en(1193,396,1,()=>toldillo(76,'#d09a3c'));en(1692,396,1,()=>toldillo(78,'#7a5a8a'));
  en(223,300,.95,()=>muestra('zapato',-1));en(828,296,.95,()=>muestra('taza'));en(1052,318,.92,()=>muestra('pez'));en(1808,336,.95,()=>muestra('nota'));
  for(const[x,y,w]of[[273,315,52],[704,286,50],[1006,350,44],[1197,268,52],[1462,358,46],[1932,290,40]])en(x,y,.94,()=>jardinera(w,x%2?['#d8a040','#e0c878']:['#c9604a','#d88a78']));
  en(545,414,.72,()=>cartel('luna'),.05);en(888,360,.9,()=>cartel('concierto'),-.04);en(1270,430,.8,()=>cartel('calla'));en(1562,420,.74,()=>cartel('ojo'),.05);en(2228,420,.8,()=>cartel('concierto'),.06);en(2270,340,.6,()=>cartel('luna','#a5946a'),-.07);
  // hiedra y goteras
  enredadera([[388,478],[380,400],[388,330],[374,270]],V.agua,14);enredadera([[832,478],[826,400],[834,330],[822,200],[828,120]],V.agua,14);liana(2204,276,120,V.agua,14);liana(2230,276,70,V.agua);enredadera([[1800,478],[1812,400],[1802,310],[1812,240]],V.agua,13);liana(1052,176,90,V.agua);liana(666,170,76,V.agua);liana(1424,170,60,V.agua);
  enredadera([[160,480],[150,380],[130,300],[84,258]],V.agua,14);
  // la acera
  en(206,496,.95,()=>maceta(conFlores('#c9604a',4),'#3f7a78'));en(170,506,.85,()=>helecho('#4f7a5a',8,56));en(420,494,.92,()=>silla('#5a6a62'));en(424,460,.62,()=>muneco());en(600,494,.9,()=>maceta(conHelecho('#5f8a6a'),'#b0563c'));en(646,494,.75,()=>maceta(conFlores('#d8a040',4),'#4d6a86'));
  en(884,496,1,farolaRota);en(1346,496,1,estatua);en(1420,500,.8,()=>helecho('#4f7a5a',7,50));en(1602,494,1,()=>monociclo(),.16);en(1846,494,.9,()=>arcon(60,44));en(1846,454,.8,()=>saco('#8a9a86'));en(2056,496,.9,()=>maceta(conHelecho('#5f8a6a'),'#4d6a86'));en(2110,494,1,farolaRota);
  en(2170,494,.9,()=>arcon(56,52,'#5a6a5c'));en(2170,447,.8,()=>{en(-12,0,1,()=>botella('#4f8a7a'));en(12,0,.86,()=>botella('#b0703a'))});en(2500,500,1,()=>arcon(70,56));en(2500,444,.9,()=>frasco('#c98a3a',26));
  c.save();c.translate(700,640);c.scale(1.05,.55);tiza();c.restore();rayuela(1230,640,.8);en(420,618,1,()=>charco(64));en(1530,650,1,()=>charco(80));en(2150,640,1,()=>charco(56));
  papeles([300,600,.3],[980,630,-.4],[1740,614,.8],[2330,650,.2]);en(560,650,1,()=>zapato('#7a4a34'));en(1890,640,1,()=>peonza('#c0604a'),1.35);
  hierba(170,2520,34,'#547a58');broza(170,2540,60,V.agua.concat(V.otono));
 },
 // Taller de la maestra: verde botella y ladrillo. Alguien se fue sin recoger la mesa.
 taller(){
  en(200,190,1,()=>repisa(120,[[-44,()=>frasco('#a5502c',30,22)],[-18,()=>frasco('#5f8a7a',24,18)],[8,()=>frasco('#c9983f',34,22)],[36,()=>botella('#4f6a8a',36)]]));en(200,260,1,()=>repisa(120,[[-40,()=>peonza('#b0523c')],[-10,()=>frasco('#7a5a8a',22,20)],[16,()=>botella('#5f8a6a',30)],[42,()=>frasco('#c98a3a',28,18)]]));
  en(78,150,1,()=>desconchon(120,92,'#9a5038'));en(1210,130,1,()=>desconchon(96,120,'#9a5038'),.1);grietaPared([[1130,40],[1100,110],[1116,170]]);
  en(842,60,.7,()=>retrato_(()=>en(0,6,2.5,muneco),56,60));en(1016,300,.8,()=>cartel('nota'),.05);
  en(700,540,1,()=>alfombra(250,40,'#7a2f26','#c99a4c'));
  en(500,486,.86,atril);en(640,486,.9,()=>silla('#5a3a22'));en(1156,508,1,()=>saco('#8a7a52'));en(1190,520,.9,()=>cubo('#5f7f7a'));en(196,508,.9,()=>maceta(conFlores('#c9604a',4),'#3f5f52'));
  papeles([430,640,.3],[930,600,-.4],[1050,650,.7],[250,620,1.2]);broza(180,1120,40,['#c9a062','#a57a42','#d8b878'],8);liana(1120,20,90);
 },
// Galería de los vecinos: verdín turquesa. Los balcones se llenaron de plantas y el suelo aún guarda sus azulejos.
 galeria(){
  losetas(250,1010,506,5,['#4f9a92','#c9c09a','#3f7a7c','#c9c09a']);
  for(const[x,l]of[[262,150],[400,190],[692,210],[976,110],[1032,190]])liana(x,160,l,V.agua,14);
  for(const[x,q]of[[420,'#c9604a'],[560,'#e0b04a'],[706,'#c9604a'],[850,'#d88a78'],[1002,'#e0b04a']])en(x,158,.8,()=>maceta(conFlores(q,4),'#3f7a78'));
  en(300,104,.8,()=>ROPA.sabana('#b0563c'));en(620,104,.72,()=>ROPA.sabana('#c9983f'));
  enredadera([[1052,478],[1040,400],[1056,300],[1040,200],[1052,90],[1044,-6]],V.agua,15);enredadera([[1142,500],[1128,420],[1134,330],[1160,272],[1210,250]],V.agua,15);enredadera([[150,500],[146,400],[128,310],[92,268]],V.agua,14);
  en(1010,508,.95,()=>maceta(conHelecho('#4f8a72',8,52),'#b0563c'));en(1112,498,.92,()=>silla('#3f6a68'));en(1112,460,.9,()=>regadera('#c9983f'));en(206,508,.9,()=>maceta(conFlores('#e0b04a',5),'#3f7a78'));
  en(262,508,.7,()=>helecho('#4f8a72',7,56));en(1060,506,.7,()=>helecho('#5f9a7c',7,56));
  en(1188,112,.8,()=>cartel('calla'),.06);en(1106,330,.7,()=>cartel('luna'),-.05);
  en(330,650,1,()=>charco(70,9,'#3f7a78'));en(1080,640,1,()=>charco(56,8,'#3f7a78'));papeles([620,650,.4],[200,640,-.3],[1170,600,.8]);
  hierba(170,1130,18,'#4f7458');broza(160,1200,40,V.agua.concat(['#c9604a']));
 },
 // Sótano: carbón azulado y el calor de la caldera. La ropa de faena sigue en los ganchos.
 sotano(){
  en(178,236,1,()=>desconchon(76,120,'#7a4a3c'));en(1180,60,1,()=>desconchon(150,70,'#7a4a3c'));grietaPared([[620,-4],[640,40],[600,86]],2);grietaPared([[430,60],[400,110],[416,150]],1.6);
  en(176,330,1,()=>casco('#c98a3a'));en(212,336,.92,()=>casco('#5f7a9a'));linea([[160,328],[232,332]],3);
  en(178,410,.8,()=>cartel('calla'),-.04);
  en(196,500,1,()=>monton(110,40));en(880,494,1,()=>saco('#5f6a7a'));en(930,496,.9,()=>saco('#6f6a62'));en(1000,494,.95,()=>arcon(74,50,'#4f5666'));en(1000,447,.95,()=>{en(-20,0,1,()=>frasco('#c98a3a'));en(8,0,1,()=>botella('#5f8a9a'))});
  en(1058,496,1,pico,.06);en(630,494,1,pala,.1);en(150,560,.9,()=>cubo('#4f6a86'));
  telarana(292,2,1,.9);telarana(1078,2,-1,.8);liana(1096,110,120,['#4f6a6a','#3f5a62','#5a7a72'],12);
  en(440,560,1,()=>charco(90,10,'#6a4a34','#ff9a4a'));en(800,610,1,()=>charco(60,8,'#33466a','#ffb87a'));broza(140,1260,60,['#2a2c36','#3a3e4a','#4a3a34'],8,506,700);en(1150,606,1,()=>zapato('#4f5666'));papeles([560,640,.4],[250,650,-.3]);
  en(1180,560,.7,()=>monton(80,24));
 },
 // Tejados: atardecer violeta. Aquí subía la gente a mirar la ciudad.
 tejados(){
  for(const[x,y]of[[604,418],[1716,404],[186,396]])ventana(x,y-12,26,38,true);musgo(540,287,120,'#7a7a52');musgo(1082,142,70,'#7a7a52');musgo(1690,267,140,'#7a7a52');musgo(78,247,90,'#7a7a52');
  banderines([200,250],[500,300],40,['#b0506a','#d8a040','#7a5a9a','#4d7a8a']);banderines([800,300],[1070,230],46,['#b0506a','#d8a040','#7a5a9a','#4d7a8a']);
  tendedero([1530,300],[1650,300],16,[['camisa','#c0607a'],['calcetin','#d8a040']],.8);tendedero([266,360],[500,384],26,[['sabana','#b8a8c0'],['vestido','#c0607a'],['pantalon','#5a6a9a']],.86);
  en(700,250,1,cometa,.3);en(620,296,.8,()=>maceta(conFlores('#d8608a',4),'#5a4a7a'));en(100,236,.8,()=>maceta(conHelecho('#7a7a5a',6,38),'#7a4a5a'));
  enredadera([[790,478],[780,430],[764,380],[748,330],[730,300]],V.malva,14);enredadera([[1500,478],[1516,400],[1504,320],[1514,250]],V.malva,14);enredadera([[1240,478],[1226,400],[1210,330],[1200,250]],V.malva,13);liana(1296,142,120,V.malva);liana(1512,142,90,V.malva);
  en(330,496,1,()=>tumbona());en(400,496,.9,()=>arcon(48,34,'#5a4a5a'));en(400,465,.9,()=>botella('#c9704f',30));en(456,496,.9,()=>libros(4));en(846,496,.95,()=>trompeta(()=>en(0,-60,.9,()=>helecho('#8a7a5a',8,54)),'#8a6a5a'));
  en(900,496,.9,()=>maceta(conFlores('#d8608a',5),'#5a4a7a'));en(966,496,.8,()=>maceta(conFlores('#d8a040',4),'#7a4a5a'));en(1270,496,1,()=>banco('#6a4f5a'));en(1900,496,.9,()=>arcon(62,50,'#5a4a5a'));en(1900,450,.85,()=>nidoViejo());en(1964,496,.9,()=>maceta(conHelecho('#7a7a5a',7,46),'#7a4a5a'));
  en(2060,440,.8,()=>cartel('luna'));papeles([260,600,.4],[640,650,-.5],[1130,600,.7],[1500,650,.2],[1800,610,-.3]);rayuela(980,650,.8);hierba(170,1980,20,'#7a7052');broza(160,2000,70,V.malva.concat(['#c0607a','#d8a040']));
 },
 // Desván: polvo malva y luz de luna. Lo que ya nadie bajó a buscar.
 desvan(){
  en(640,560,1,()=>alfombra(270,38,'#5a4470','#c9a062'));
  en(322,494,1,()=>baul('#6a4a5a'));en(790,494,1,espejo);en(900,494,1,()=>libros(6));en(946,494,.9,()=>muneco());en(884,494-54,.9,()=>peonza('#b0506a'),.5);
  en(1080,430,.9,()=>libros(3));en(1140,370,.9,()=>frasco('#8a6ea0',28,22));en(1206,496,1,()=>silla('#5a4456'));en(1206,458,.9,()=>muneco());en(1250,508,.95,()=>arcon(60,52,'#5a4456'));
  en(890,290,.9,()=>retrato_(()=>en(0,6,2.6,muneco),60,70,'#8b6a35'),.05);
  telarana(258,132,1,1.2);telarana(1000,132,-1,1.3);telarana(1108,470,1,-.8);
  liana(1010,-6,110,V.malva);liana(292,-6,90,V.malva);papeles([420,640,.3],[880,620,-.5],[1100,650,.9],[230,590,1.3]);broza(150,1240,40,V.malva,8);en(1000,640,1,()=>zapato('#6a4a5a'));
 },
 // Pasarela: donde siempre sopla aire. Agua pálida y banderas rojas que nadie recogió.
 pasarela(){
  banderines([242,120],[640,140],56,['#b03a2a','#c9553a','#d8c49a']);banderines([640,140],[1040,110],58,['#b03a2a','#c9553a','#d8c49a']);
  for(const[x,l]of[[300,110],[420,70],[1010,80]])liana(x,232,l,V.agua,14);enredadera([[176,478],[186,390],[172,300],[184,200],[172,100],[180,-6]],V.agua,15);enredadera([[1062,520],[1050,420],[1066,320],[1052,250]],V.agua,14);liana(1130,-6,170,V.agua,14);
  en(204,176,.84,()=>cartel('concierto'),.05);en(1080,120,.8,()=>cartel('ojo'),-.05);en(1240,300,.8,()=>cartel('luna'),.04);
  en(282,496,.92,()=>banco('#5a6a62'));en(860,494,.95,farolaRota);en(700,496,.9,()=>trompeta(()=>en(0,-60,.9,()=>helecho('#5f8a72',8,54)),'#8a8a5a'));en(950,498,.9,()=>maceta(conHelecho('#5f8a6a',7,46),'#b0563c'));en(210,508,.9,()=>helecho('#4f7a5a',8,58));
  en(980,210,.7,()=>arcon(56,40));linea([[960,414],[956,470]],2.4,.95,'#4a3420',false);en(420,218,.6,()=>nidoViejo());
  papeles([330,640,.4],[620,650,-.4],[820,640,.9]);en(520,650,1,()=>zapato('#b03a2a'));hierba(160,980,22,'#547a64');broza(150,1000,40,V.agua.concat(V.otono));en(440,630,1,()=>charco(60,8,'#4f7a86'));
 },
 // Puente: la feria del último día, con el oro ya gastado.
 puente(){
  banderines([120,144],[1180,110],84,['#b0432c','#3f7a78','#e0c078','#7a5a86']);banderines([120,212],[1180,176],80,['#e0c078','#b0432c','#5f7a3c','#3f7a78']);
  linea([[426,330],[422,346]],2.4,.95,'#4a3420',false);en(350,498,1,()=>puesto('#b0432c'));en(560,498,.94,()=>puesto('#3f7a78',['#7a5a86','#c99a3c','#b0432c']));en(700,498,1,()=>banco('#8a6430'));en(700,467,.9,()=>muneco());
  en(210,200,.9,()=>cartel('concierto'),-.04);en(60,190,.95,()=>cartel('nota'),.04);en(1216,180,.8,()=>cartel('concierto'),.05);
  enredadera([[226,478],[236,400],[222,300],[234,230]],['#8a8a3c','#a59a3c','#6f7a30'],14);enredadera([[1140,500],[1134,410],[1140,320],[1166,266]],['#8a8a3c','#a59a3c','#6f7a30'],14);liana(116,-6,150,['#8a8a3c','#a59a3c','#6f7a30'],14);
  en(250,508,.9,()=>maceta(conFlores('#e07a4a',5),'#3f7a78'));en(870,500,.9,()=>maceta(conFlores('#e0c060',5),'#b0432c'));en(460,500,.8,()=>saco('#c9a86a'));en(1240,508,.8,()=>helecho('#8a8a3c',7,50));
  for(const[x,y,q]of[[330,620,'#c9604a'],[352,628,'#c9604a'],[590,640,'#7a5a86'],[610,630,'#c99a3c']])pieza(eli(x,y,6,6,.4),{base:q,tex:['grano'],vol:.7,borde:1,tinta:1.4});
  papeles([200,640,.4],[480,650,-.4],[740,620,.9],[860,660,.1]);broza(120,900,90,['#b0432c','#3f7a78','#e0c078','#7a5a86','#d8843c'],6);hierba(130,900,12,'#8a8a3c');
 },
 // Cámara de Buhona: esmeralda. El bosque ha entrado por los tubos.
 camara(){
  for(const[x,l]of[[120,170],[212,110],[430,210],[520,130],[610,90],[860,150],[1130,240],[1206,150]])liana(x,-6,l,V.musgo,15);
  enredadera([[1108,478],[1090,380],[1104,280],[1088,180],[1100,60],[1090,-6]],V.musgo,16);enredadera([[930,478],[922,400],[934,300],[918,200],[930,90]],V.musgo,15);enredadera([[158,500],[150,400],[132,310],[94,262]],V.musgo,15);enredadera([[420,322],[500,314],[600,326],[700,314],[800,326],[900,316]],V.musgo,11);
  musgo(226,290,190,'#5d8a46');musgo(930,412,170,'#5d8a46');musgo(150,482,250,'#5d8a46');musgo(430,482,200,'#6f9a4c');musgo(1110,482,170,'#5d8a46');
  en(1150,500,1,setas('#b0563c'));en(1220,506,1.2,()=>helecho('#5d8a46',9,70));en(196,508,1,()=>helecho('#5d8a46',9,66));en(450,500,.9,()=>helecho('#6f9a4c',8,58));en(516,498,.9,setas('#c98a3a'));en(880,500,1,()=>helecho('#5d8a46',8,62));
  en(1184,420,.8,()=>cartel('luna'),.05);en(1174,250,.76,()=>cartel('ojo'),-.05);en(650,496,.8,()=>nidoViejo());en(1000,408,.9,()=>nidoViejo());
  for(const[x,y,g]of[[560,640,.3],[800,630,-.4],[960,650,.2],[340,650,.6],[1080,560,-.2]])en(x,y,1.05,()=>pluma(x%3?'#a5432c':'#8a7a4a'),g);
  papeles([240,630,.3],[1180,640,-.4]);hierba(160,1240,36,'#527038');broza(150,1260,70,V.musgo.concat(['#a5432c']));
 },
 // Pozo: entre barrio y barrio, por donde bajaba el agua. Verde húmedo y ventanitas ámbar.
 pozo(){
  for(const[x,y]of[[30,120],[276,300],[1236,250],[1150,440],[40,560],[1236,620]]){pieza(tiembla(sm([[x-19,y+26],[x-19,y-10],[x,y-28],[x+19,y-10],[x+19,y+26]],true,4),.8),{base:'#5b4326',tex:[['veta',1],'grano'],borde:3,tinta:2});ventana(x-12,y-19,24,42,true)}
  en(276,330,.9,()=>jardinera(46,['#d88a4a','#e0c078']));en(1150,470,.8,()=>jardinera(46,['#d88a4a','#c9604a']));en(1236,280,.8,()=>jardinera(44,['#e0c078','#d88a4a']));
  tendedero([44,330],[250,316],18,[['calcetin','#d88a4a'],['camisa','#4f8a7a'],['calcetin','#c9604a']],.7);tendedero([990,440],[1130,436],16,[['pantalon','#6a7a9a'],['calcetin','#d8a848']],.62);
  for(const[x,l]of[[326,210],[346,120],[946,170],[968,260],[925,90]])liana(x,18,l,V.agua,15);raices(420,14,70);raices(760,14,50);raices(880,14,90);
  enredadera([[330,690],[322,600],[336,520],[324,430]],V.agua,15);enredadera([[952,690],[962,600],[946,520],[958,420]],V.agua,15);
  musgo(110,176,130,'#4f7a4a');musgo(104,434,130,'#4f7a4a');musgo(1040,306,130,'#4f7a4a');musgo(1040,566,130,'#4f7a4a');musgo(180,484,130,'#5d8a56');
  en(110,690,1,setas('#c98a3a','#ffd27a'));en(1190,684,1,setas('#c98a3a','#ffd27a'));en(40,700,1,()=>helecho('#4f7a5a',8,64));en(1240,700,1,()=>helecho('#4f7a5a',8,64));en(230,700,1,()=>helecho('#5f8a6a',7,50));en(1080,700,1,()=>helecho('#5f8a6a',7,50));
  en(60,262,.76,()=>cartel('luna'),.05);en(1218,430,.8,()=>cartel('calla'),-.05);en(1246,160,.8,()=>nidoViejo());c.save();c.translate(196,610);c.scale(1.05,1.05);tiza();c.restore();
 },
 // Plaza de los Fuelles: casas de colores, toldos turquesa y un tendedero en cada ventana.
 plaza(){
  for(const[x,y,w,h,q,g]of[[860,664,92,46,'#4f8a8c',.04],[1240,676,110,44,'#7a4a7a',-.03],[1660,650,84,48,'#c99a3c',.05],[1010,560,66,34,'#8a9a5a',-.04]])en(x,y,1,()=>parcheColor(w,h,q),g);
  en(866,372,.94,()=>toldillo(76,'#2f8a8c','#e6d2a4'));en(1494,396,.94,()=>toldillo(74,'#2f8a8c','#e6d2a4'));for(const[x,y,w]of[[826,350,54],[1436,310,92],[1650,374,50]])en(x,y,.94,()=>jardinera(w,['#e08a8a','#f0c878','#d8607a']));
  en(762,300,.9,()=>muestra('pez',-1));en(1540,350,.9,()=>muestra('llave'));
  banderines([436,120],[760,150],52,['#2f8a8c','#e6d2a4','#c97a4a','#d8607a']);tendedero([936,296],[1060,290],18,[['camisa','#2f8a8c'],['calcetin','#d8a848']],.76);tendedero([1250,300],[1344,306],16,[]);tendedero([1738,330],[1884,316],20,[['pantalon','#4f7ab0'],['camisa','#e0b060']],.8);
  en(1110,356,.8,()=>cartel('concierto'),-.05);en(1210,366,.76,()=>cartel('ojo'),.06);en(1930,330,.86,()=>cartel('nota'),.05);
  enredadera([[430,478],[418,390],[432,300],[420,200],[430,110],[424,20]],V.otono.concat(['#7a8a4a']),14);enredadera([[1062,470],[1074,400],[1058,330],[1070,250]],['#7a8a4a','#94944c','#6a7a40'],14);enredadera([[1888,474],[1900,400],[1884,320],[1896,230]],['#7a8a4a','#94944c','#6a7a40'],14);enredadera([[152,500],[146,400],[128,310],[90,264]],['#7a8a4a','#94944c','#6a7a40'],14);liana(2010,176,120,['#7a8a4a','#94944c','#6a7a40']);
  en(196,498,.94,()=>maceta(conFlores('#d8607a',5),'#2f8a8c'));en(462,494,.86,()=>banco('#8a5a3a'));en(712,484,.8,()=>saco('#c9a07a'));en(180,508,.8,()=>helecho('#7a8a4a',7,48));
  en(1960,500,.94,()=>arcon(64,50));en(1960,455,.9,()=>{en(-14,0,1,()=>jarro('#2f8a8c',36));en(16,0,1,()=>frasco('#d8a040'))});en(2150,512,.9,()=>maceta(conFlores('#f0c878',4),'#b0563c'));
  papeles([260,640,.4],[470,650,-.4],[1960,650,.6]);en(330,660,1,()=>peonza('#2f8a8c'),1.35);rayuela(170,600,.72);hierba(160,680,14,'#7a7a44');broza(150,690,30,V.otono);broza(1900,2160,16,V.otono);
 },
 // Curtiduría: azafrán, ciruela e índigo. Los tintes siguen en el suelo y en las paredes.
 curtiduria(){
  en(612,120,.9,()=>tenida(56,150,'#d09a2c'));en(478,120,.8,()=>tenida(40,120,'#8a3f6a'));
  en(100,506,1,()=>mancha(96,'#5f7a3a'));en(520,512,1,()=>mancha(110,'#a53a4a'));en(330,560,1,()=>mancha(70,'#d09a2c'));en(720,620,1,()=>mancha(90,'#4f5a9a'));en(1000,600,1,()=>mancha(70,'#8a3f6a'));en(180,640,1,()=>mancha(60,'#4f5a9a'));
  [[560,340,'#a53a4a'],[590,356,'#d09a2c'],[568,384,'#4f5a9a'],[600,400,'#8a3f6a'],[626,360,'#a53a4a'],[640,392,'#5f7a3a']].forEach(([x,y,q],i)=>en(x,y,1.1-i*.05,()=>manoPintada(q),(i%3-1)*.25));
  en(76,372,1,()=>repisa(130,[[-46,()=>frasco('#d09a2c',26,20)],[-22,()=>frasco('#8a3f6a',32,20)],[4,()=>frasco('#4f5a9a',26,22)],[32,()=>frasco('#a53a4a',30,20)]]));
  en(596,508,.9,()=>cubo('#4f5a9a'));en(630,512,.84,()=>cubo('#d09a2c'));en(1140,512,.94,()=>carrete('#a53a4a'));en(1176,516,.84,()=>carrete('#4f5a9a'));en(986,506,.9,()=>carrete('#d09a2c'));en(460,506,.86,()=>saco('#c9a86a'));
  en(900,362,.76,()=>cartel('zapato'),.05);en(1160,250,.8,()=>cartel('luna'),-.05);telarana(2,84,1,.8);telarana(1276,2,-1,1);
  papeles([420,650,.4],[1120,640,-.3]);broza(140,1240,50,['#d09a2c','#8a3f6a','#4f5a9a','#c9a27a','#a53a4a'],8);
 },
 // Sala de los entonadores: azul cobalto y cobre. Tres hermanos, tres gorras, tres tazas.
 entonadores(){
  for(let x=170;x<950;x+=52)if(x%4)pieza(rec(x,440,48,38,.9),{base:x%3?'#3f5f9a':'#c8c4b0',tex:[['mancha',.9],['chorro',.5],'grano'],borde:3,bb:2,tinta:1.2});
  en(330,180,1,gorras);en(546,190,1,()=>repisa(112,[[-36,()=>en(0,0,1.25,()=>taza('#4f6fb0'))],[-2,()=>taza('#b06a3c')],[28,()=>en(0,0,.78,()=>taza('#5f8a94'))]],'#4f4a5a'));en(870,170,.84,()=>retrato_(()=>{en(-15,6,1.5,muneco);en(16,6,1.1,muneco)},76,60,'#b06a3c'),.04);en(720,190,.8,()=>cartel('calla'),-.05);en(176,250,.86,()=>cartel('concierto'),.05);
  en(1232,330,.86,()=>cartel('nota'),-.05);en(1240,506,.9,()=>arcon(64,50,'#4f5670'));en(1240,461,.9,()=>libros(3,['#4f6fb0','#b06a3c','#c8c4b0']));en(960,500,.7,()=>cubo('#b06a3c'));
  en(560,580,1,()=>alfombra(300,34,'#33507a','#c98a4a'));linea([[0,60],[60,90],[130,58]],2);telarana(2,2,1,1.1);telarana(1278,2,-1,1);grietaPared([[420,120],[404,170],[424,220]],1.6);
  en(188,508,.8,()=>saco('#7a7a8a'));papeles([220,650,.4],[840,660,-.3],[1060,640,.6]);broza(150,1240,40,['#b06a3c','#4f6fb0','#5a5a6a'],7);en(1130,620,1,()=>charco(54,8,'#33507a','#ffb87a'));
 },
 // Mina: violeta oscuro, y setas que dan la única luz que no trajo nadie.
 mina(){
  raices(420,-6,70);raices(760,-6,60);raices(1180,-6,80);raices(80,-6,70);
  const luz='#7fe8dc';for(const[x,y,e,g]of[[214,322,.9,0],[372,330,.7,.1],[520,118,.9,-.1],[720,206,.8,.1],[912,500,.8,0],[1040,470,.7,0],[386,502,.8,0],[708,520,.9,0],[60,520,.8,0],[1236,330,.8,.1],[1216,690,.9,0],[180,700,.9,0],[860,690,.8,0],[960,250,.8,0]])en(x,y,e,setas('#3a7a94',luz),g);
  for(const[x,y,e,g]of[[470,60,1,.2],[930,90,.9,-.2],[24,330,.9,.5],[1010,320,.76,0],[330,700,1,0],[720,700,1,.1],[1256,560,.9,-.5],[560,470,.62,0]])en(x,y,e,()=>cristales(),g);
  en(420,110,.7,fosil,-.2);en(1090,660,.7,fosil,.15);en(470,700,.8,vagoneta,.12);en(48,226,.66,()=>casco('#c98a3a'),.3);en(560,700,.7,pico,.9);
  for(const[x,y]of[[260,230],[960,150],[1070,250],[820,480],[640,520],[130,470]])for(let i=0;i<4;i++)pieza(eli(x+rr(-26,26),y+rr(-16,16),rr(3,6),rr(3,5),.5),{base:'#4a3a5a',tex:['grano'],vol:.6,borde:1,tinta:1.1});
 },
 // Aljibe: turquesa, con la cenefa de peces que alicató alguien con mucha paciencia.
 columnas(){
  cenefa(212,330,424,44);cenefa(338,892,424,44);
  for(const[x,l]of[[250,120],[430,70],[560,100],[840,140],[930,60],[1080,110]])liana(x,134,l,V.agua,13);enredadera([[160,478],[176,380],[160,290],[176,190],[164,80],[172,-6]],V.agua,15);enredadera([[1010,320],[1002,230],[1014,140],[1004,20]],V.agua,14);
  musgo(330,470,60,'#4f8a5a');musgo(230,103,120,'#4f8a5a');musgo(620,103,140,'#4f8a5a');musgo(860,103,110,'#4f8a5a');
  en(262,516,1,()=>jarro('#c9704f',56));en(304,510,.8,()=>jarro('#4f8a94',46));en(222,512,.9,()=>cubo('#5f8a94'));en(200,560,.8,()=>saco('#7a9a94'));en(940,520,.9,()=>jarro('#c9704f',50));en(906,508,.66,()=>jarro('#d8b060',46));
  tendedero([286,250],[420,246],18,[['calcetin','#c9704f'],['camisa','#d8c090']],.7);en(700,250,.8,()=>cartel('ojo','#a8b8a4'),.04);en(1110,250,.8,()=>cartel('luna','#a8b8a4'),-.05);en(90,170,.9,()=>desconchon(110,80,'#3f7a7c'));
  en(250,640,1,()=>charco(60,8,'#2f7a86'));en(1040,650,1,()=>charco(84,10,'#2f7a86'));hierba(170,320,8,'#4f8a6a');hierba(890,980,4,'#4f8a6a');hierba(1200,1270,3,'#4f8a6a');broza(150,330,16,V.agua);broza(900,1270,20,V.agua);en(130,640,1,()=>zapato('#c9704f'));papeles([1180,640,.4]);
 },
 // Garganta: carne remendada con telas de todos los colores. Una colcha.
 garganta(){
  for(const[x,y,w,h,q,g]of[[330,130,110,84,'#4f8a8c',.06],[470,240,84,100,'#c99a3c',-.05],[860,110,120,76,'#7a4a7a',.04],[1000,300,96,84,'#4f8a8c',-.07],[250,330,84,76,'#8a9a5a',.08],[700,190,92,70,'#c9704f',.03],[600,360,110,66,'#6a7ab0',-.04],[820,420,88,70,'#c99a3c',.06],[1080,440,70,80,'#7a4a7a',.05],[400,460,92,62,'#c9704f',-.05],[560,90,64,56,'#8a9a5a',.1],[180,240,60,60,'#6a7ab0',-.1]])en(x,y,1,()=>parcheColor(w,h,q),g);
  en(170,612,.9,()=>carrete('#4f8a8c'));en(210,616,.7,()=>carrete('#c99a3c'));en(1130,614,.9,()=>carrete('#7a4a7a'));en(1096,618,.7,()=>cubo('#4f8a8c'));en(1060,616,.8,()=>saco('#c9a07a'));
  linea([[1010,612],[1040,420]],4.4,1,'#1a1410',false);linea([[1010,612],[1040,420]],2.4,1,'#b8b8a8',false);linea([[1040,424],[1066,470],[1030,540],[1060,600]],1.6,.95,'#4f8a8c');
  papeles([300,680,.4],[900,690,-.3]);broza(150,1130,40,['#4f8a8c','#c99a3c','#7a4a7a','#c9704f'],7,620,700);
 },
 // Campos de combate: solo por los bordes, para que se lea bien lo que pasa.
 zancos(){liana(60,-6,190,V.agua,15);liana(28,-6,110,V.agua,14);liana(1222,-6,210,V.agua,15);liana(1256,-6,120,V.agua,14);banderines([90,150],[1190,140],86,['#b03a2a','#c9553a','#d8c49a']);enredadera([[70,700],[58,600],[74,500],[60,410]],V.agua,15);enredadera([[1216,700],[1226,600],[1212,500],[1224,410]],V.agua,15)},
 acecho(){for(const[x,l]of[[24,180],[60,110],[1220,150],[1258,200],[420,90],[860,90]])liana(x,-6,l,V.musgo,15);en(40,700,1.2,()=>helecho('#5d8a46',9,70));en(1240,700,1.2,()=>helecho('#5d8a46',9,70));en(120,712,1,setas('#b0563c'));en(1160,712,1,setas('#c98a3a'));hierba(60,1230,26,'#527038');broza(60,1240,60,V.musgo.concat(['#a5432c']))},
 enjambre(){en(56,150,1,()=>tenida(70,190,'#8a3f6a'));en(1224,150,1,()=>tenida(70,170,'#4f5a9a'));en(150,640,1,()=>mancha(90,'#4f5a9a'));en(1100,650,1,()=>mancha(90,'#8a3f6a'));en(660,670,1,()=>mancha(120,'#d09a2c'));telarana(2,2,1,1);telarana(1278,2,-1,1)},
 pulmones(){for(const[x,y,w,h,q,g]of[[1210,150,90,80,'#c99a3c',.05],[1220,420,80,90,'#6a7ab0',-.05]])en(x,y,1,()=>parcheColor(w,h,q),g)},
 // La muralla: un balcón al mundo de fuera. Azul de lejanía, chapa oxidada y la colada de los centinelas.
 muralla(){
  rayosSol(1180,-20,[[-40,30,-430,560],[60,150,-240,560],[-190,-120,-620,560]],.13);
  for(const[x,c1]of[[164,'#a5432c'],[1116,'#3f6a8a']])banderola(x,40,44,150,c1,signoTrompeta);
  tendedero([516,250],[562,262],12,[['calcetin','#c9604a']],.8);tendedero([718,262],[772,250],14,[['calcetin','#5f8aa8'],['calcetin','#5f8aa8']],.72);
  enredadera([[142,556],[150,470],[140,380],[156,300],[146,230]],V.agua,14);enredadera([[1140,556],[1132,460],[1142,370],[1128,290]],V.agua,14);liana(1100,300,70,V.agua);liana(214,346,74,V.agua);liana(520,346,60,V.agua);
  en(700,262,.8,nidoViejo);en(872,-6,1,()=>liana(0,0,110,V.agua,13));en(418,-6,1,()=>liana(0,0,90,V.agua,13));
  en(196,322,.7,()=>maceta(conFlores('#d8606a',4),'#4d6a86'));en(1066,322,.7,()=>maceta(conHelecho('#5f8a6a'),'#a5583a'));en(784,322,.66,()=>regadera('#8a4a3a'));en(496,322,.7,()=>taza('#c9a24a'));
  en(566,470,.7,()=>cartel('ojo'),-.05);en(1150,470,.62,()=>cartel('luna'),.06);
  musgo(150,560,110,'#5f8a6a');musgo(860,560,90,'#6a8f6a');musgo(420,638,130,'#5f8a6a');musgo(1010,638,90,'#6a8f6a');for(const[x,l]of[[232,40],[474,54],[820,46],[1066,60]])liana(x,652,l,V.agua,11);
  en(736,596,.7,()=>banco('#5a6a72'));broza(120,1180,30,V.agua.concat(V.otono),8,566,632);
 },
 // Fuera del patio todo queda lejos: ropa, banderas y humo de cocina.
 patioLejos(){
  tendedero([300,366],[352,330],16,[['camisa','#c9704f'],['pantalon','#4d7a96']],.7);tendedero([1240,372],[1282,340],14,[['vestido','#d8a040']],.7);
  banderines([500,330],[820,392],30);banderines([840,392],[1300,340],36);
  for(const[x,y,q]of[[130,352,'#a5432c'],[700,390,'#3f7a78'],[1440,340,'#c99a3c']]){linea([[x,y],[x,y-80]],3,1,'#3a2a20',false);pieza(tiembla(sm([[x,y-80],[x+26,y-74],[x+48,y-80],[x+46,y-56],[x+22,y-52],[x,y-56]],true,4),.9),{base:q,tex:['mancha'],borde:2,tinta:1.4})}
 },
 // El patio de armas: ladrillo rojo, banderas descoloridas y huertos plantados en los cañones de la última salva.
 patio(){
  for(const[x,q,s]of[[176,'#a5432c',signoTrompeta],[486,'#3f6a80',signoNota],[930,'#a5432c',signoTrompeta],[1562,'#3f6a80',signoNota]])banderola(x,264,52,150,q,s);
  banderines([20,206],[556,150],40,['#a5432c','#d8c49a','#3f6a80']);banderines([876,150],[1236,206],40,['#a5432c','#d8c49a','#3f6a80']);
  for(const[x,y]of[[96,470],[1086,474]])grietaPared([[x,y],[x+12,y-40],[x-6,y-86],[x+14,y-130]],2);
  for(const x of[228,274,384,426,990,1034,1140,1176])en(x,362,.6,()=>[()=>taza('#c9a24a'),()=>frasco('#5f8aa8'),()=>zapato('#33231a')][x%3]());
  en(250,424,.7,()=>muneco());en(1156,424,.62,()=>libros(4));en(404,424,.6,peonza);
  enredadera([[14,490],[22,400],[10,320],[30,250]],V.musgo,14);enredadera([[1222,490],[1214,410],[1224,330],[1210,262]],V.otono,13);liana(1490,152,100,V.otono);liana(1256,152,70,V.otono);enredadera([[1514,490],[1524,400],[1512,300],[1530,220],[1518,140]],V.musgo,14);
  en(566,500,.9,()=>maceta(conFlores('#d8606a',5),'#4d6a86'));en(868,500,.9,()=>maceta(conHelecho('#6f8a46'),'#a5583a'));en(610,360,.7,()=>cartel('concierto'),-.04);en(836,360,.7,()=>cartel('calla'),.05);
  en(160,502,.9,()=>arcon(70,46,'#4f6a52'));en(152,456,.8,()=>casco('#8b6a35'));en(1590,500,1,()=>saco('#8a7a5a'));en(1560,506,.8,()=>saco('#a08a5c'));en(1890,502,.95,()=>monton(90,44));en(1898,470,.8,pala,.3);
  en(1660,636,.8,()=>zapato('#33231a'));papeles([900,630,.4],[1230,646,-.6],[420,662,1]);charco&&en(1130,662,1,()=>charco(120));
  hierba(60,1880,34,'#76803e');broza(40,1880,60,V.otono.concat(V.musgo));
 },

 // La banda: el teatro del regimiento, con las sillas esperando a los músicos. Granate y dorado.
 banda(){
  for(const[x,g]of[[286,.04],[388,-.05],[884,.05],[986,-.03]])en(x,500,.96,()=>silla('#6a3a34'),g);for(const x of[336,936])en(x,500,.96,atril);
  en(292,448,.74,()=>trompeta(null,'#c09a48'),-.5);en(990,456,.62,()=>muneco());en(388,452,.6,()=>libros(3));
  en(470,262,.6,()=>retrato_(()=>trompeton(),62,74));en(812,262,.6,()=>retrato_(()=>nino(),62,74));banderines([250,64],[1030,64],44,['#d0a04a','#8c2c3c','#e8d6a0']);
  papeles([300,590,.3],[520,640,-.4],[930,600,.6],[1040,660,-.3],[420,690,1]);en(1090,506,.9,()=>maceta(conHelecho('#8a6a4a',8,56),'#4a3a5a'));en(182,506,.9,()=>arcon(76,50,'#5a3440'));en(176,456,.72,jarro);en(214,508,.7,()=>taza('#c9a24a'));
  liana(1100,20,120,V.malva);liana(214,30,80,V.malva);telarana(1276,30,64);en(700,650,.8,()=>gorras());broza(150,1160,26,V.malva.concat(V.otono));
 },
 // El palomar: plumas, nidos y todo lo que brilla y ya no está donde estaba. Blanco sucio y cielo.
 palomar(){
  for(const[x,y,e]of[[340,112,.8],[950,120,.7],[1112,356,.9],[318,300,.7]])en(x,y,e,nidoViejo);
  for(const[x,y,g]of[[360,520,.4],[520,560,-.6],[760,530,1.2],[900,610,.2],[1040,560,-1],[430,640,.8],[1180,620,.5],[690,670,-.3]])en(x,y,.8,()=>pluma(['#a5432c','#e6dcc0','#5f7a86'][R()*3|0],24),g);
  en(1112,356,.62,()=>frasco('#c9a24a'));en(1080,356,.6,()=>taza('#a5432c'));en(1140,356,.5,()=>carrete('#3f6a80'));
  enredadera([[1160,374],[1184,300],[1170,220],[1206,150]],V.agua,13);liana(1066,374,86,V.agua);liana(300,196,96,V.agua);
  for(const x of[250,1030])for(const y of[180,330])en(x,y,.5,()=>cartel(y<200?'nota':'luna'),rr(-.06,.06));
  en(1186,506,1,()=>monton(110,40,'#c9b98a'));en(1210,470,.8,pala,.24);en(1070,506,.9,()=>cubo('#7a8a92'));en(330,504,.86,()=>cesta_());en(966,500,.8,()=>jaula_());
  for(const[x,y,h]of[[420,218,30],[620,218,44],[820,356,34],[420,494,18],[1100,372,26],[250,196,30]])linea([[x,y],[x+2,y+h]],5,.8,'#efe9d6');broza(130,1200,40,['#d9d0b4','#c9b98a','#8a9a8a']);
 },
 // La fundición: hierro, hollín y un catre para el que no salía nunca. Naranja contra azul petróleo.
 fundicion(){
  halo(198,420,260,'#ff8a3a',.3);for(const[x,l]of[[372,120],[1090,96],[1032,150]]){linea([[x,84],[x,84+l]],3,1,'#2a1b0e',false);en(x,84+l,.8,()=>[tenaza_,cazoColgado_,martillo_][x%3]())}
  en(352,502,.9,()=>monton(110,46));en(390,470,.8,pala,-.2);en(898,502,.92,()=>cubo('#5a6a72'));en(934,502,.7,()=>cubo('#7a5a3a'));en(1020,500,.86,()=>arcon(76,40,'#4a5a5a'));en(1114,500,.7,()=>saco('#7a6a52'));
  en(900,330,.7,()=>cartel('ojo','#b8a07a'),.05);en(908,214,.62,()=>relojPared('#5a3a2a'));en(372,330,.6,()=>cartel('nota','#b8a07a'),-.06);en(1010,420,.62,()=>taza('#4f7a8a'));en(1150,420,.62,()=>frasco('#8aa0a0'));
  tendedero([992,206],[1186,196],18,[['calcetin','#4f7a8a'],['camisa','#8a5a3a']],.8);enredadera([[948,500],[956,420],[944,340],[952,280]],V.otono,12);liana(300,86,70,V.otono);
  for(let i=0;i<46;i++)punto(rr(120,1160),rr(504,660),rr(1.4,3.6),R()<.4?'rgba(255,150,60,.55)':'rgba(16,10,8,.6)');en(1086,650,.8,()=>tenaza_(),1.4);broza(120,1190,18,V.otono);
 },
 // La torre de señales: quien vigilaba miraba más las estrellas que la muralla. Añil y luz amarilla.
 torre(){
  en(1040,504,.92,telescopio_);en(1100,500,.7,()=>libros(5));en(1130,504,.8,()=>silla('#4a4a6a'));en(306,500,.8,()=>arcon(74,46,'#4a4a6a'));en(300,454,.6,()=>esfera(24));en(340,500,.66,()=>taza('#c9a24a'));
  banderines([262,30],[20,120],22,['#e8d080','#6a8ac8','#c95a4a']);banderines([1018,30],[1270,130],22,['#e8d080','#6a8ac8','#c95a4a']);
  for(let i=0;i<12;i++){const x=rr(20,250),y=rr(30,300);en(x,y,rr(.3,.6),()=>{linea([[-6,0],[6,0]],2,.8,'#e8e6ff');linea([[0,-6],[0,6]],2,.8,'#e8e6ff')})}
  enredadera([[288,490],[280,400],[292,300],[278,200],[290,110]],V.agua,13);enredadera([[992,490],[1002,380],[990,280],[1000,190]],V.agua,13);liana(420,-6,60,V.agua);liana(880,-6,76,V.agua);
  papeles([520,560,.3],[700,640,-.5],[960,600,.8],[400,660,1.2]);en(620,660,.8,()=>pluma('#6a8ac8',26),.5);broza(280,1130,22,V.agua);
 },
 // El bastión: sacos, pelotas perdidas y un huerto en la muralla. Ocre de media tarde.
 bastion(){
  en(214,502,1,()=>saco('#8a7a5a'));en(176,508,.86,()=>saco('#a08a5c'));en(1090,500,.96,()=>saco('#8a7a5a'));en(1060,506,.8,()=>saco('#a08a5c'));
  en(1200,560,1,()=>jardinera(110,['#d8606a','#e8c060']));en(1206,640,.9,()=>regadera('#4f7a8a'));en(150,640,.9,()=>monton(110,34,'#6a5238'));en(120,628,.7,pala,-.3);
  for(const[x,q,s]of[[1206,'#a5432c',signoTrompeta]])banderola(x,120,64,190,q,s);banderola(74,40,54,150,'#3f6a80',signoNota);
  enredadera([[1060,500],[1052,400],[1064,300],[1050,190],[1062,90]],V.musgo,14);enredadera([[290,500],[284,400],[294,300],[282,210]],V.otono,14);musgo(340,486,120);musgo(760,486,140);
  papeles([420,600,.4],[880,650,-.5]);en(980,600,.86,()=>zapato('#33231a'));en(320,650,.8,()=>gorras());hierba(180,1100,10,'#76803e');broza(160,1160,40,V.otono.concat(V.musgo),8,520,700);
 },
 // El combate: la vieja sala de ensayo, con los atriles volcados.
 rebote(){
  en(86,600,1,atril,.5);en(214,520,.9,()=>silla('#6a3a34'),-1.3);en(1150,640,.9,()=>silla('#6a3a34'),1.2);papeles([180,650,.4],[420,650,-.5],[760,640,.6],[930,680,1],[1080,560,-.6],[90,500,.2]);
  en(210,330,.8,()=>trompeta(null,'#c09a48'),.6);broza(60,1220,30,V.otono);for(const x of[300,980])grietaPared([[x,600],[x+10,640],[x-8,680]],1.8);
 },
};
