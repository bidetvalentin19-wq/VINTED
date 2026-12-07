'use strict';
/* Quackworks Tycoon : dessins (tout est dessiné par le code) */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};

/* Les 10 canards, un par chaîne : couleur du corps, ombre, bec, couleur de la machine */
const DUCKS=[
 {en:'Classic Duck',fr:'Canard classique',b:'#ffd23f',d:'#e8a917',k:'#ff8a1f',m:'#ff6b6b'},
 {en:'Pirate Duck',fr:'Canard pirate',b:'#ffd23f',d:'#e8a917',k:'#ff8a1f',m:'#7a4a2a'},
 {en:'Ninja Duck',fr:'Canard ninja',b:'#3a3a4e',d:'#24243a',k:'#ff8a1f',m:'#4b4b66'},
 {en:'Chef Duck',fr:'Canard chef',b:'#ffe27a',d:'#e8b93d',k:'#ff8a1f',m:'#e8e8f0'},
 {en:'Astro Duck',fr:'Canard astronaute',b:'#f4f6ff',d:'#c3c9e6',k:'#ff8a1f',m:'#4f7dff'},
 {en:'Wizard Duck',fr:'Canard sorcier',b:'#9b7dff',d:'#6c4fd8',k:'#ffb347',m:'#6c4fd8'},
 {en:'Robo Duck',fr:'Canard robot',b:'#b8c4d0',d:'#7d8a99',k:'#ff9d3d',m:'#5c6b7a'},
 {en:'Unicorn Duck',fr:'Canard licorne',b:'#ffffff',d:'#ffc9e8',k:'#ff9ac8',m:'#ff7ac0'},
 {en:'Dragon Duck',fr:'Canard dragon',b:'#5fd35f',d:'#2f9e45',k:'#ffb347',m:'#2f9e45'},
 {en:'King Duck',fr:'Canard roi',b:'#ffcf33',d:'#d99a00',k:'#ff6b3d',m:'#c99a1a'}];

/* ---------- Un canard en caoutchouc (vu de côté, regarde à droite) ---------- */
function drawDuck(g,x,y,s,type,o={}){const D=DUCKS[type]||DUCKS[0];g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);const sq=o.sq||0;g.scale(s*(1+sq),s*(1-sq));if(o.flip)g.scale(-1,1);
 const ol=o.outline!==false;g.lineJoin='round';g.lineWidth=0.05;g.strokeStyle='#6b4423';
 // ailes de dragon derrière
 if(type===8){g.fillStyle='#2f9e45';g.beginPath();g.moveTo(-0.1,-0.25);g.lineTo(-0.55,-0.85);g.lineTo(-0.35,-0.5);g.lineTo(-0.7,-0.6);g.lineTo(-0.3,-0.2);g.closePath();g.fill();ol&&g.stroke();}
 if(type===9){g.fillStyle='#d63b3b';g.beginPath();g.moveTo(0.1,-0.3);g.quadraticCurveTo(-0.6,-0.2,-0.62,0.3);g.lineTo(-0.1,0.25);g.closePath();g.fill();}
 // corps
 g.fillStyle=D.b;g.beginPath();g.moveTo(-0.52,-0.12);g.quadraticCurveTo(-0.62,-0.42,-0.42,-0.36);g.quadraticCurveTo(-0.2,-0.1,0.1,-0.12);g.quadraticCurveTo(0.55,-0.12,0.5,0.1);g.quadraticCurveTo(0.45,0.36,0,0.36);g.quadraticCurveTo(-0.5,0.36,-0.52,-0.12);g.closePath();g.fill();ol&&g.stroke();
 g.fillStyle=D.d;g.beginPath();g.ellipse(0,0.26,0.4,0.09,0,0,Math.PI);g.fill();
 // tête
 g.fillStyle=D.b;g.beginPath();g.arc(0.22,-0.38,0.28,0,7);g.fill();ol&&g.stroke();
 // reflet
 g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(0.12,-0.52,0.09,0.05,-0.5,0,7);g.fill();g.beginPath();g.ellipse(-0.25,-0.05,0.12,0.05,-0.3,0,7);g.fill();
 // bec
 g.fillStyle=D.k;g.beginPath();g.moveTo(0.42,-0.42);g.quadraticCurveTo(0.72,-0.44,0.7,-0.32);g.quadraticCurveTo(0.6,-0.24,0.42,-0.28);g.closePath();g.fill();ol&&g.stroke();
 // aile
 g.fillStyle=D.d;g.beginPath();g.moveTo(-0.28,0.0);g.quadraticCurveTo(-0.05,-0.1,0.18,0.06);g.quadraticCurveTo(0,0.2,-0.28,0.0);g.fill();
 // œil
 if(type===2){g.fillStyle='#d63b3b';g.fillRect(-0.04,-0.55,0.52,0.1);g.beginPath();g.moveTo(-0.04,-0.52);g.lineTo(-0.22,-0.62);g.lineTo(-0.2,-0.46);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(0.32,-0.42,0.07,0.035,0,0,7);g.fill();}
 else{g.fillStyle='#1d1420';g.beginPath();g.arc(0.3,-0.42,0.055,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0.315,-0.44,0.02,0,7);g.fill();}
 if(o.blush!==false&&type!==2&&type!==6){g.fillStyle='rgba(255,110,110,.35)';g.beginPath();g.ellipse(0.32,-0.3,0.06,0.03,0,0,7);g.fill();}
 // accessoires
 switch(type){
  case 1:g.fillStyle='#1d1420';g.beginPath();g.moveTo(-0.08,-0.58);g.quadraticCurveTo(0.22,-0.92,0.52,-0.58);g.quadraticCurveTo(0.22,-0.66,-0.08,-0.58);g.fill();g.beginPath();g.ellipse(0.22,-0.6,0.33,0.06,0,0,7);g.fill();
   g.fillStyle='#fff';g.beginPath();g.arc(0.22,-0.72,0.04,0,7);g.fill();g.strokeStyle='#1d1420';g.lineWidth=0.03;g.beginPath();g.moveTo(0.18,-0.55);g.lineTo(0.38,-0.36);g.stroke();g.fillStyle='#1d1420';g.beginPath();g.arc(0.3,-0.42,0.07,0,7);g.fill();break;
  case 3:g.fillStyle='#fff';g.strokeStyle='rgba(60,30,10,.4)';g.lineWidth=0.03;g.fillRect(0.02,-0.72,0.38,0.12);g.strokeRect(0.02,-0.72,0.38,0.12);g.beginPath();g.arc(0.08,-0.8,0.11,0,7);g.arc(0.22,-0.86,0.12,0,7);g.arc(0.35,-0.8,0.11,0,7);g.fill();break;
  case 4:g.fillStyle='rgba(180,220,255,.35)';g.strokeStyle='#e8f2ff';g.lineWidth=0.04;g.beginPath();g.arc(0.24,-0.38,0.4,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(0.08,-0.58,0.1,0.05,-0.6,0,7);g.fill();break;
  case 5:g.fillStyle='#4a2fb8';g.beginPath();g.moveTo(-0.08,-0.56);g.lineTo(0.32,-1.12);g.lineTo(0.5,-0.56);g.closePath();g.fill();g.beginPath();g.ellipse(0.21,-0.57,0.33,0.06,0,0,7);g.fill();g.fillStyle='#ffd23f';for(const [a,b] of [[0.2,-0.75],[0.32,-0.9],[0.12,-0.65]]){g.beginPath();g.arc(a,b,0.03,0,7);g.fill();}break;
  case 6:g.strokeStyle='#5c6b7a';g.lineWidth=0.04;g.beginPath();g.moveTo(0.18,-0.66);g.lineTo(0.12,-0.86);g.stroke();g.fillStyle='#ff4f4f';g.beginPath();g.arc(0.12,-0.88,0.05,0,7);g.fill();g.fillStyle='#7d8a99';for(const [a,b] of [[-0.3,0.12],[0.25,0.15],[0.05,-0.25]]){g.beginPath();g.arc(a,b,0.03,0,7);g.fill();}g.fillStyle='#4fd0ff';g.beginPath();g.arc(0.3,-0.42,0.06,0,7);g.fill();break;
  case 7:g.fillStyle='#ffd23f';g.beginPath();g.moveTo(0.3,-0.62);g.lineTo(0.42,-0.98);g.lineTo(0.42,-0.6);g.closePath();g.fill();const mc=['#ff7ac0','#9b7dff','#4fd0ff'];mc.forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(0.02-i*0.1,-0.58+i*0.1,0.1,0,7);g.fill();});break;
  case 8:g.fillStyle='#ffb347';for(let i=0;i<3;i++){g.beginPath();g.moveTo(0.05+i*0.12,-0.63);g.lineTo(0.1+i*0.12,-0.76);g.lineTo(0.15+i*0.12,-0.62);g.fill();}break;
  case 9:g.fillStyle='#ffd23f';g.strokeStyle='#b37a00';g.lineWidth=0.025;g.beginPath();g.moveTo(0.02,-0.6);g.lineTo(0.02,-0.82);g.lineTo(0.12,-0.7);g.lineTo(0.22,-0.86);g.lineTo(0.32,-0.7);g.lineTo(0.42,-0.82);g.lineTo(0.42,-0.6);g.closePath();g.fill();g.stroke();g.fillStyle='#e8344b';g.beginPath();g.arc(0.22,-0.66,0.035,0,7);g.fill();break;
 }
 g.restore();}

/* ---------- Petits outils de dessin ---------- */
function rr(g,x,y,w,h,r,fill,stroke,lw=3){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke();}}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,gg=n>>8&255,b=n&255;const f=c=>Math.round(clamp(k<0?c*(1+k):c+(255-c)*k,0,255));return '#'+[f(r),f(gg),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');}

/* ---------- La machine à canards ---------- */
function drawMachine(g,x,y,type,t,o){const D=DUCKS[type],c=D.m,bob=o.busy?Math.sin(t*18)*1.5:0;g.save();g.translate(x,y+bob);
 // pieds + ombre
 g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(80,150,82,10,0,0,7);g.fill();
 rr(g,14,118,22,30,4,'#5a6270');rr(g,124,118,22,30,4,'#5a6270');
 // cuve
 const gr=g.createLinearGradient(0,0,160,0);gr.addColorStop(0,shade(c,-0.25));gr.addColorStop(0.45,shade(c,0.15));gr.addColorStop(1,shade(c,-0.3));
 rr(g,4,20,152,104,22,gr,'#3a2a20',4);
 // hublot avec le liquide qui bouge
 g.save();g.beginPath();g.arc(62,70,34,0,7);g.clip();g.fillStyle='#fff7e0';g.fillRect(20,30,90,90);
 const lv=56+Math.sin(t*3)*3;g.fillStyle=D.b;g.beginPath();g.moveTo(20,lv);for(let i=0;i<=8;i++)g.lineTo(20+i*12,lv+Math.sin(t*4+i)*3);g.lineTo(110,120);g.lineTo(20,120);g.fill();
 drawDuck(g,62+Math.sin(t*1.5)*8,lv+4,34,type,{outline:false});g.restore();
 g.strokeStyle='#3a2a20';g.lineWidth=5;g.beginPath();g.arc(62,70,34,0,7);g.stroke();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.arc(62,70,27,3.6,4.6);g.stroke();
 // jauge et bouton
 rr(g,110,40,34,60,8,'#2a2030');g.fillStyle=o.p>0?'#7dff6a':'#555';const ph=52*clamp(o.p,0,1);g.fillRect(114,96-ph,26,ph);
 // cheminée et tuyau de sortie
 rr(g,26,0,24,26,5,shade(c,-0.2),'#3a2a20',3);if(o.busy){for(let i=0;i<3;i++){const k=((t*0.8+i/3)%1);g.globalAlpha=1-k;g.fillStyle='#fff';g.beginPath();g.arc(38+Math.sin(k*6+i)*6,-6-k*40,6+k*10,0,7);g.fill();}g.globalAlpha=1;}
 rr(g,150,88,26,22,6,'#8a94a3','#3a2a20',3);
 g.restore();}

/* ---------- Tapis roulant ---------- */
function drawBelt(g,x,y,w,t,on){g.save();g.translate(x,y);rr(g,0,0,w,26,13,'#3d4350','#22252d',3);
 g.fillStyle='#565e6e';const off=on?(t*60)%24:0;for(let i=-1;i<w/24+1;i++){const xx=i*24+off;if(xx<6||xx>w-10)continue;g.fillRect(xx,4,10,4);}
 for(let i=0;i<5;i++){const xx=12+i*(w-24)/4;g.fillStyle='#22252d';g.beginPath();g.arc(xx,20,7,0,7);g.fill();g.fillStyle='#8a94a3';g.beginPath();g.arc(xx,20,3,0,7);g.fill();}
 rr(g,10,26,10,30,3,'#4a505e');rr(g,w-20,26,10,30,3,'#4a505e');g.restore();}

/* ---------- Bac de canards (pile qui monte avec le stock) ---------- */
function drawBin(g,x,y,type,fill,t){g.save();g.translate(x,y);
 // canards empilés
 const n=Math.min(12,Math.ceil(fill*12));const P=[[20,62],[44,64],[68,62],[30,48],[56,48],[16,40],[78,44],[42,34],[66,32],[24,24],[54,20],[42,10]];
 g.save();g.beginPath();g.rect(-10,-30,120,100);g.clip();for(let i=0;i<n;i++){const [a,b]=P[i];drawDuck(g,a,b,30,type,{flip:i%2===1,rot:(i%3-1)*0.15});}g.restore();
 // caisse en bois (avant)
 const gr=g.createLinearGradient(0,40,0,96);gr.addColorStop(0,'#c98a4b');gr.addColorStop(1,'#9a6233');rr(g,0,44,96,52,8,gr,'#5a3418',4);
 g.strokeStyle='rgba(90,52,24,.5)';g.lineWidth=3;g.beginPath();g.moveTo(6,62);g.lineTo(90,62);g.moveTo(6,78);g.lineTo(90,78);g.stroke();
 g.restore();}

/* ---------- Manager (canard avec cravate et casquette) ---------- */
function drawManager(g,x,y,s,t,color){g.save();g.translate(x,y);const b=Math.sin(t*3)*2;
 drawDuck(g,0,b,s,0,{flip:false});
 g.fillStyle=color||'#3a6dff';g.beginPath();g.moveTo(s*0.08,b-s*0.62);g.quadraticCurveTo(s*0.25,b-s*0.86,s*0.42,b-s*0.62);g.closePath();g.fill();g.fillRect(s*0.25,b-s*0.66,s*0.34,s*0.06);
 g.fillStyle='#e8344b';g.beginPath();g.moveTo(s*0.2,b-s*0.14);g.lineTo(s*0.3,b-s*0.14);g.lineTo(s*0.27,b+s*0.12);g.lineTo(s*0.23,b+s*0.12);g.closePath();g.fill();
 g.restore();}

/* ---------- Ascenseur ---------- */
function drawShaft(g,x,y,h){g.save();g.translate(x,y);rr(g,0,0,130,h,10,'#5b4a6b');
 g.fillStyle='#4a3b58';for(let yy=10;yy<h;yy+=40){g.fillRect(10,yy,110,3);}g.fillStyle='#8a7a9a';g.fillRect(16,0,5,h);g.fillRect(109,0,5,h);g.restore();}
function drawCabin(g,x,y,load,cap,t,type,moving){g.save();g.translate(x,y);
 g.strokeStyle='#2a2030';g.lineWidth=3;g.beginPath();g.moveTo(65,-2000);g.lineTo(65,0);g.stroke();
 rr(g,6,0,118,96,10,'#ffcf5a','#6a4a10',4);rr(g,16,10,98,60,6,'#fff5d6');
 const n=Math.min(6,Math.ceil(load/Math.max(cap,1)*6));const P=[[36,58],[64,58],[92,58],[48,42],[78,42],[62,28]];for(let i=0;i<n;i++)drawDuck(g,P[i][0],P[i][1],26,type,{flip:i%2===1});
 rr(g,16,74,98,16,5,'#2a2030');g.fillStyle='#7dff6a';g.fillRect(19,77,92*clamp(load/Math.max(cap,1),0,1),10);
 g.restore();}

/* ---------- Camion de livraison ---------- */
function drawTruck(g,x,y,t,moving,fill,flip){g.save();g.translate(x,y);if(flip)g.scale(-1,1);const b=moving?Math.sin(t*20)*1.5:0;
 g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(0,40,120,10,0,0,7);g.fill();
 g.translate(0,b);
 // caisse
 rr(g,-110,-70,150,100,12,'#ffffff','#3a2a20',4);rr(g,-102,-62,134,10,4,'#ffd23f');
 g.save();g.translate(-35,-5);drawDuck(g,0,0,58,0,{});g.restore();
 // cabine
 rr(g,40,-40,74,70,14,'#ff6b6b','#3a2a20',4);rr(g,58,-32,44,26,6,'#bfe8ff','#3a2a20',3);
 // tas de canards visible quand il est chargé
 if(fill>0){const n=Math.ceil(fill*5);for(let i=0;i<n;i++)drawDuck(g,-90+i*26,-78,24,0,{flip:i%2===1});}
 // roues
 for(const wx of [-70,70]){g.fillStyle='#22252d';g.beginPath();g.arc(wx,32,18,0,7);g.fill();g.fillStyle='#b8c2cc';g.beginPath();g.arc(wx,32,7,0,7);g.fill();
  if(moving){g.strokeStyle='#22252d';g.lineWidth=2;const a=t*12;g.beginPath();g.moveTo(wx+Math.cos(a)*7,32+Math.sin(a)*7);g.lineTo(wx-Math.cos(a)*7,32-Math.sin(a)*7);g.stroke();}}
 g.restore();}

/* ---------- Icônes ---------- */
function drawCoin(g,x,y,r){g.save();g.translate(x,y);g.fillStyle='#e8a917';g.beginPath();g.arc(0,r*0.12,r,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(0,0,r,0,7);g.fill();
 g.fillStyle='#e8a917';g.font=`700 ${r*1.3}px Fredoka,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('$',0,r*0.05);g.restore();}
function drawFeather(g,x,y,s){g.save();g.translate(x,y);g.rotate(-0.6);g.fillStyle='#ffd23f';g.beginPath();g.moveTo(0,-s);g.quadraticCurveTo(s*0.45,-s*0.2,0,s);g.quadraticCurveTo(-s*0.45,-s*0.2,0,-s);g.fill();
 g.strokeStyle='#c98a00';g.lineWidth=s*0.08;g.beginPath();g.moveTo(0,-s*0.8);g.lineTo(0,s*1.1);g.stroke();g.restore();}
