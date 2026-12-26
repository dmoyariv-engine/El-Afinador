criatura(710,506);afinador(318,508);
// polvo en la luz
for(let i=0;i<90;i++){const x=rr(300,960),y=rr(40,520);c.save();c.globalAlpha=rr(.15,.6);c.fillStyle='#ffe9b8';c.beginPath();c.arc(x,y,rr(.6,2),0,7);c.fill();c.restore()}
// primer plano desenfocado
c.save();c.filter=`blur(${5*S}px)`;c.fillStyle='#0f0804';c.beginPath();c.moveTo(-20,-20);c.lineTo(70,-20);c.bezierCurveTo(30,120,46,300,-20,420);c.fill();c.beginPath();c.moveTo(1300,-20);c.lineTo(1215,-20);c.bezierCurveTo(1262,90,1236,240,1300,360);c.fill();c.lineWidth=16;c.strokeStyle='#0f0804';c.beginPath();c.moveTo(1010,-20);c.bezierCurveTo(1080,60,1200,40,1300,110);c.stroke();c.restore();
// viñeta y papel
c.save();{const g=c.createRadialGradient(640,330,260,640,360,860);g.addColorStop(0,'rgba(20,10,4,0)');g.addColorStop(1,'rgba(14,7,2,.86)');c.fillStyle=g;c.fillRect(0,0,W,H)}c.restore();
ui();c.save();c.globalAlpha=.55;c.globalCompositeOperation='multiply';c.drawImage(T.grano,0,0,W,H);c.restore();
window.listo=1;
