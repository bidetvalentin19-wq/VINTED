'use strict';
/* Wickwood : dessins (tout est dessiné par le code, préparé une fois dans des images en mémoire) */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function srand(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};}

/* Flammes (couleurs : cire, cire ombrée, flamme extérieure, flamme intérieure, nom) */
const SKINS=[
 {wax:'#f6ead2',wd:'#d6c39f',f1:'#ff8a1f',f2:'#ffe27a',en:'Classic',fr:'Classique',price:0},
 {wax:'#ffc4d6',wd:'#e391ab',f1:'#ff4f9a',f2:'#ffd1ea',en:'Rose',fr:'Rose',price:120},
 {wax:'#cfeaff',wd:'#93c2e6',f1:'#29b6ff',f2:'#c9f6ff',en:'Frost',fr:'Givre',price:180},
 {wax:'#c9f2c2',wd:'#8cc983',f1:'#4fd84a',f2:'#e6ff9e',en:'Jade',fr:'Jade',price:240},
 {wax:'#dccbff',wd:'#a990e6',f1:'#8a5cff',f2:'#e8dcff',en:'Royal',fr:'Royale',price:320},
 {wax:'#ffe08a',wd:'#d9ac3a',f1:'#ffd000',f2:'#ffffff',en:'Gold',fr:'Or',price:420},
 {wax:'#9e3b34',wd:'#6e2420',f1:'#ff3b1f',f2:'#ffb08a',en:'Ember',fr:'Braise',price:520},
 {wax:'#eef1ff',wd:'#b8bfdc',f1:'#9fb6ff',f2:'#ffffff',en:'Moon',fr:'Lune',price:650}];

/* ---------- Sol de la forêt : motif 512×512 ---------- */
function groundTile(){const S=512,c=mk(S,S),g=c.getContext('2d'),r=srand(11);
 g.fillStyle='#24402f';g.fillRect(0,0,S,S);
 // taches de couleur douces
 for(let i=0;i<40;i++){const x=r()*S,y=r()*S,rr=30+r()*70,col=r()<0.5?'rgba(52,86,55,.35)':'rgba(22,48,38,.4)';
  for(const dx of [-S,0,S])for(const dy of [-S,0,S]){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,rr);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+dx-rr,y+dy-rr,rr*2,rr*2);}}
 // touffes d'herbe
 const tuft=(x,y,s,col)=>{g.strokeStyle=col;g.lineWidth=2;g.lineCap='round';for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(x+k*2,y);g.quadraticCurveTo(x+k*3,y-s*0.6,x+k*4.5+r()*2,y-s);g.stroke();}};
 for(let i=0;i<180;i++){const x=r()*S,y=r()*S;tuft(x,y,6+r()*8,r()<0.5?'#3f6b45':'#4f7d4f');}
 // petits cailloux
 for(let i=0;i<30;i++){const x=r()*S,y=r()*S,w=3+r()*5;g.fillStyle='#53605a';g.beginPath();g.ellipse(x,y,w,w*0.7,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(x-w*0.3,y-w*0.25,w*0.4,w*0.25,0,0,7);g.fill();}
 // fleurs
 for(let i=0;i<26;i++){const x=r()*S,y=r()*S,col=pick2(r,['#f4d9ff','#fff3b0','#ffc2c2','#bfe6ff']);g.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*6.28;g.beginPath();g.arc(x+Math.cos(a)*2.4,y+Math.sin(a)*2.4,1.8,0,7);g.fill();}g.fillStyle='#ffd34d';g.beginPath();g.arc(x,y,1.4,0,7);g.fill();}
 // feuilles mortes
 for(let i=0;i<40;i++){const x=r()*S,y=r()*S,a=r()*6.28;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=pick2(r,['#7a5a2c','#8c6a32','#5e4a26']);g.beginPath();g.ellipse(0,0,4,1.8,0,0,7);g.fill();g.restore();}
 return c;}
function pick2(r,a){return a[r()*a.length|0];}

/* ---------- Arbres : quelques modèles, préparés une fois ---------- */
function treeSprite(seed,R){const W=R*3.2|0,H=R*3.6|0,c=mk(W,H),g=c.getContext('2d'),r=srand(seed),cx=W/2,cy=H*0.62;
 // ombre au sol
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(cx+R*0.15,cy+R*0.55,R*1.05,R*0.45,0,0,7);g.fill();
 // tronc
 const tg=g.createLinearGradient(cx-R*0.25,0,cx+R*0.25,0);tg.addColorStop(0,'#3b2617');tg.addColorStop(0.6,'#5a3a22');tg.addColorStop(1,'#2a1a10');
 g.fillStyle=tg;g.beginPath();g.moveTo(cx-R*0.22,cy+R*0.6);g.lineTo(cx-R*0.14,cy-R*0.2);g.lineTo(cx+R*0.14,cy-R*0.2);g.lineTo(cx+R*0.22,cy+R*0.6);g.closePath();g.fill();
 // feuillage en couches (du plus sombre au plus clair)
 const pine=r()<0.5,cols=pine?['#0f2a22','#163a2c','#1f4d37','#2e6646']:['#13301f','#1c4229','#285a33','#3a7442'];
 if(pine){for(let k=0;k<4;k++){const y=cy-R*0.1-k*R*0.55,w=R*(1.15-k*0.22);g.fillStyle=cols[k];g.beginPath();g.moveTo(cx-w,y+R*0.25);g.quadraticCurveTo(cx,y-R*0.9,cx+w,y+R*0.25);g.quadraticCurveTo(cx,y+R*0.05,cx-w,y+R*0.25);g.fill();}
 }else{for(let k=0;k<4;k++){const n=7-k;for(let i=0;i<n;i++){const a=i/n*6.28+r(),d=R*(0.55-k*0.12)*r(),x=cx+Math.cos(a)*d,y=cy-R*0.75-k*R*0.12+Math.sin(a)*d*0.7,rr=R*(0.55-k*0.08)*(0.8+r()*0.4);g.fillStyle=cols[k];g.beginPath();g.arc(x,y,rr,0,7);g.fill();}}}
 // reflet de lune en haut à gauche
 g.globalCompositeOperation='source-atop';const hl=g.createRadialGradient(cx-R*0.6,cy-R*1.5,0,cx-R*0.6,cy-R*1.5,R*1.4);hl.addColorStop(0,'rgba(170,210,255,.25)');hl.addColorStop(1,'rgba(170,210,255,0)');g.fillStyle=hl;g.fillRect(0,0,W,H);
 return {c,ox:cx,oy:cy};}
let TREES=[];
function buildArt(){TREES=[];for(let i=0;i<8;i++)TREES.push(treeSprite(31+i*97,40+(i%4)*8));GROUND=groundTile();}
let GROUND=null;

/* ---------- Petits décors ---------- */
function drawMushroom(g,x,y,s,col,t){g.save();g.translate(x,y);
 g.fillStyle='#e8e2d0';g.beginPath();g.roundRect(-s*0.18,-s*0.55,s*0.36,s*0.6,s*0.1);g.fill();
 g.fillStyle=col;g.beginPath();g.ellipse(0,-s*0.55,s*0.5,s*0.32,0,Math.PI,0);g.fill();
 g.fillStyle='rgba(255,255,255,.7)';for(const [dx,dy] of [[-0.2,-0.7],[0.15,-0.75],[0.02,-0.62]]){g.beginPath();g.arc(dx*s,dy*s,s*0.06,0,7);g.fill();}
 g.restore();}
function drawRock(g,x,y,s){g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(2,s*0.3,s*0.9,s*0.35,0,0,7);g.fill();
 g.fillStyle='#5c6670';g.beginPath();g.moveTo(-s*0.8,s*0.25);g.quadraticCurveTo(-s*0.9,-s*0.4,-s*0.2,-s*0.55);g.quadraticCurveTo(s*0.7,-s*0.6,s*0.85,s*0.2);g.closePath();g.fill();
 g.fillStyle='#7d8892';g.beginPath();g.moveTo(-s*0.6,-s*0.1);g.quadraticCurveTo(-s*0.5,-s*0.45,-s*0.1,-s*0.48);g.quadraticCurveTo(s*0.3,-s*0.5,s*0.4,-s*0.25);g.quadraticCurveTo(-s*0.1,-s*0.2,-s*0.6,-s*0.1);g.fill();
 g.fillStyle='#3d6b3c';g.beginPath();g.ellipse(s*0.2,-s*0.45,s*0.3,s*0.1,0.2,0,7);g.fill();g.restore();}

/* ---------- Wick, la petite bougie ---------- */
// fl : taille de la flamme (0..1+), blink : yeux fermés, hurt : clignote, look : direction du regard
function drawWick(g,x,y,s,t,skin,o={}){const K=SKINS[skin]||SKINS[0],bob=Math.sin(t*8)*(o.moving?2.2:0.8)*s/24,sq=1+(o.squash||0);
 g.save();g.translate(x,y);
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,s*0.62,s*0.55,s*0.18,0,0,7);g.fill();
 g.translate(0,bob);g.scale(1/sq,sq);if(o.tilt)g.rotate(o.tilt);
 // corps de cire
 const w=s*0.46,h=s*1.05,top=-s*0.4;
 const bg=g.createLinearGradient(-w,0,w,0);bg.addColorStop(0,K.wd);bg.addColorStop(0.35,K.wax);bg.addColorStop(1,K.wd);
 g.fillStyle=bg;g.beginPath();g.roundRect(-w,top,w*2,h,[w*0.6,w*0.6,w*0.5,w*0.5]);g.fill();
 // coulures
 g.fillStyle=K.wax;g.beginPath();g.ellipse(0,top+2,w,w*0.38,0,0,7);g.fill();
 g.beginPath();g.roundRect(-w*0.7,top,w*0.32,h*0.38,w*0.16);g.fill();g.beginPath();g.roundRect(w*0.3,top,w*0.3,h*0.24,w*0.15);g.fill();
 g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.roundRect(-w*0.72,top+h*0.15,w*0.18,h*0.55,w*0.09);g.fill();
 // visage
 const lx=(o.look||0)*s*0.08,ey=top+h*0.42;
 if(o.blink){g.strokeStyle='#2a1a12';g.lineWidth=s*0.07;g.lineCap='round';for(const ex of [-0.17,0.17]){g.beginPath();g.moveTo(ex*s*1.3-s*0.07+lx,ey);g.lineTo(ex*s*1.3+s*0.07+lx,ey);g.stroke();}}
 else{for(const ex of [-0.17,0.17]){g.fillStyle='#2a1a12';g.beginPath();g.ellipse(ex*s*1.3+lx,ey,s*0.075,s*0.1,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ex*s*1.3+lx+s*0.025,ey-s*0.035,s*0.028,0,7);g.fill();}}
 g.fillStyle='rgba(255,120,120,.45)';for(const ex of [-0.33,0.33]){g.beginPath();g.ellipse(ex*s*1.2+lx,ey+s*0.12,s*0.07,s*0.04,0,0,7);g.fill();}
 g.strokeStyle='#2a1a12';g.lineWidth=s*0.05;g.lineCap='round';g.beginPath();if(o.hurt)g.arc(lx,ey+s*0.2,s*0.06,Math.PI*1.1,Math.PI*1.9);else g.arc(lx,ey+s*0.1,s*0.07,0.2,Math.PI-0.2);g.stroke();
 // mèche + flamme
 g.strokeStyle='#2a1a12';g.lineWidth=s*0.06;g.beginPath();g.moveTo(0,top-s*0.02);g.lineTo(0,top-s*0.14);g.stroke();
 drawFlame(g,0,top-s*0.1,s*0.62*(o.fl==null?1:o.fl),t,K);
 g.restore();}
function drawFlame(g,x,y,s,t,K){if(s<=0.5)return;const w1=Math.sin(t*11)*0.12+Math.sin(t*17)*0.06,w2=Math.sin(t*13+1)*0.1;
 const path=(sc)=>{g.beginPath();g.moveTo(x-s*0.38*sc,y);g.bezierCurveTo(x-s*0.45*sc,y-s*0.55*sc,x+(w1-0.1)*s*sc,y-s*0.7*sc,x+w1*s*0.8*sc,y-s*1.25*sc);
  g.bezierCurveTo(x+(w2+0.2)*s*sc,y-s*0.7*sc,x+s*0.45*sc,y-s*0.5*sc,x+s*0.38*sc,y);g.arc(x,y,s*0.38*sc,0,Math.PI);g.closePath();};
 g.save();g.globalCompositeOperation='lighter';
 const gl=g.createRadialGradient(x,y-s*0.4,0,x,y-s*0.4,s*1.4);gl.addColorStop(0,K.f1+'66');gl.addColorStop(1,K.f1+'00');g.fillStyle=gl;g.beginPath();g.arc(x,y-s*0.4,s*1.4,0,7);g.fill();
 g.restore();
 g.fillStyle=K.f1;path(1);g.fill();g.fillStyle=K.f2;path(0.62);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x,y-s*0.05,s*0.12,s*0.2,0,0,7);g.fill();}

/* ---------- Ombres (ennemis) ---------- */
const SH={wisp:{col:'#1a1030',rim:'#7d5cff',eye:'#d9c6ff'},moth:{col:'#1e0f26',rim:'#c25cff',eye:'#ffd1ff'},crawler:{col:'#120c1c',rim:'#5c7dff',eye:'#bfd0ff'},
 splitter:{col:'#21102a',rim:'#ff5ca8',eye:'#ffc6e0'},small:{col:'#1a1030',rim:'#7d5cff',eye:'#d9c6ff'},spitter:{col:'#0f1a1c',rim:'#4fffc2',eye:'#c6fff0'},
 brute:{col:'#0d0814',rim:'#ff4f6a',eye:'#ffd0d0'},king:{col:'#08050e',rim:'#ff3b5c',eye:'#fff0a0'}};
function drawShade(g,e,t){const P=SH[e.k],r=e.r,ph=e.ph,hit=e.flash>0;g.save();g.translate(e.x,e.y);
 // corps ondulant
 g.beginPath();const N=14;for(let i=0;i<=N;i++){const a=i/N*6.283,w=1+0.12*Math.sin(a*3+t*6+ph)+0.07*Math.sin(a*5-t*4+ph),rr=r*w*(a>0.4&&a<2.7?1.12+0.12*Math.sin(t*9+a*4):1);
  const px=Math.cos(a)*rr,py=Math.sin(a)*rr*(a>0.2&&a<2.9?1.15:0.95);i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();
 g.fillStyle=hit?'#ffe2b0':P.col;g.fill();if(!hit){g.fillStyle='rgba(120,90,200,.18)';g.beginPath();g.ellipse(-r*0.2,-r*0.45,r*0.45,r*0.25,-0.3,0,7);g.fill();g.beginPath();}
 g.lineWidth=Math.max(2,r*0.1);g.strokeStyle=e.burn>0?'#ffb347':P.rim;g.globalAlpha=0.85;g.stroke();g.globalAlpha=1;
 // ailes du papillon de nuit
 if(e.k==='moth'){const f=Math.sin(t*22+ph)*0.6;g.fillStyle=P.rim+'aa';for(const sd of [-1,1]){g.save();g.scale(sd,1);g.rotate(f*0.5);g.beginPath();g.ellipse(r*1.1,-r*0.2,r*0.9,r*0.5,-0.4,0,7);g.fill();g.restore();}}
 // cornes du roi
 if(e.k==='king'||e.k==='brute'){g.fillStyle=P.rim;for(const sd of [-1,1]){g.beginPath();g.moveTo(sd*r*0.35,-r*0.85);g.lineTo(sd*r*0.7,-r*1.5);g.lineTo(sd*r*0.62,-r*0.75);g.fill();}
  if(e.k==='king'){g.fillStyle='#ffd34d';g.beginPath();for(let k=0;k<5;k++){const xx=-r*0.45+k*r*0.225;g.lineTo(xx,-r*0.95);g.lineTo(xx+r*0.11,-r*1.25+(k%2)*r*0.1);}g.lineTo(r*0.45,-r*0.95);g.closePath();g.fill();}}
 // yeux qui brillent
 const ex=r*0.32,ey=-r*0.12,es=Math.max(2.5,r*0.17),bl=(Math.sin(t*1.3+ph*7)>0.97);
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=P.rim+'55';for(const sd of [-1,1]){g.beginPath();g.arc(sd*ex,ey,es*2.4,0,7);g.fill();}g.restore();
 g.fillStyle=P.eye;for(const sd of [-1,1]){g.beginPath();if(bl)g.ellipse(sd*ex,ey,es,es*0.2,0,0,7);else g.ellipse(sd*ex,ey,es*0.85,es*(e.k==='crawler'?0.6:1.1),sd*0.25,0,7);g.fill();}
 g.restore();}

/* ---------- Lanternes ---------- */
function drawLantern(g,L,t){g.save();g.translate(L.x,L.y);
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,10,22,8,0,0,7);g.fill();
 // poteau
 g.fillStyle='#3a2a1e';g.fillRect(-4,-58,8,68);g.fillStyle='#5a4230';g.fillRect(-4,-58,3,68);
 g.fillStyle='#2b1f16';g.fillRect(-14,-62,28,6);
 // lanterne
 const lit=L.lit,k=lit?L.hp/L.max:0;
 g.fillStyle='#2b2320';g.beginPath();g.moveTo(-16,-92);g.lineTo(16,-92);g.lineTo(10,-102);g.lineTo(-10,-102);g.closePath();g.fill();
 g.beginPath();g.arc(0,-104,5,0,7);g.strokeStyle='#2b2320';g.lineWidth=3;g.stroke();
 const glass=g.createLinearGradient(0,-92,0,-62);if(lit){glass.addColorStop(0,'#ffe9a8');glass.addColorStop(1,'#ff9f3d');}else{glass.addColorStop(0,'#3a4458');glass.addColorStop(1,'#232a3a');}
 g.fillStyle=glass;g.fillRect(-12,-92,24,30);
 if(lit){const fl=0.6+0.4*k;drawFlame(g,0,-68,14*fl,t+L.x,{f1:'#ff8a1f',f2:'#ffe27a'});}
 g.strokeStyle='#2b2320';g.lineWidth=3;g.strokeRect(-12,-92,24,30);g.beginPath();g.moveTo(0,-92);g.lineTo(0,-62);g.stroke();
 // barre de flamme de la lanterne
 if(lit&&k<0.999){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(-20,-118,40,6);g.fillStyle=k<0.35?'#ff5c4f':'#ffd86b';g.fillRect(-20,-118,40*k,6);}
 if(!lit&&L.relight>0){g.strokeStyle='#ffd86b';g.lineWidth=4;g.beginPath();g.arc(0,-77,24,-Math.PI/2,-Math.PI/2+6.283*L.relight);g.stroke();}
 g.restore();}

/* ---------- Icônes des améliorations ---------- */
function drawIcon(g,id,s){g.save();g.translate(s/2,s/2);const u=s/64;g.lineCap='round';g.lineJoin='round';
 const glow=(r,c)=>{const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 const K=SKINS[0];
 switch(id){
  case 'aura':glow(30*u,'rgba(255,180,70,.7)');g.strokeStyle='#ffd86b';g.lineWidth=3*u;g.setLineDash([5*u,5*u]);g.beginPath();g.arc(0,0,24*u,0,7);g.stroke();g.setLineDash([]);drawFlame(g,0,10*u,18*u,0.3,K);break;
  case 'heat':glow(28*u,'rgba(255,90,40,.7)');drawFlame(g,-9*u,14*u,14*u,0.1,{f1:'#ff3b1f',f2:'#ffb08a'});drawFlame(g,9*u,14*u,14*u,0.7,{f1:'#ff3b1f',f2:'#ffb08a'});drawFlame(g,0,8*u,20*u,0.4,K);break;
  case 'spark':for(let i=0;i<3;i++){const a=-0.6+i*0.6;g.strokeStyle='#ffe27a';g.lineWidth=3*u;g.beginPath();g.moveTo(-18*u,14*u);g.lineTo(-18*u+Math.cos(a)*40*u,14*u+Math.sin(a)*40*u-18*u);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-18*u+Math.cos(a)*40*u,14*u+Math.sin(a)*40*u-18*u,4*u,0,7);g.fill();}break;
  case 'fly':glow(26*u,'rgba(180,255,120,.35)');g.strokeStyle='rgba(200,255,150,.5)';g.lineWidth=2*u;g.beginPath();g.arc(0,0,20*u,0,7);g.stroke();for(let i=0;i<3;i++){const a=i*2.09;g.save();g.translate(Math.cos(a)*20*u,Math.sin(a)*20*u);glow(9*u,'rgba(220,255,120,.9)');g.fillStyle='#fff';g.beginPath();g.arc(0,0,3*u,0,7);g.fill();g.restore();}break;
  case 'flare':glow(30*u,'rgba(255,220,120,.6)');g.strokeStyle='#fff';g.lineWidth=3*u;for(let i=0;i<8;i++){const a=i/8*6.28;g.beginPath();g.moveTo(Math.cos(a)*12*u,Math.sin(a)*12*u);g.lineTo(Math.cos(a)*26*u,Math.sin(a)*26*u);g.stroke();}g.fillStyle='#ffe27a';g.beginPath();g.arc(0,0,9*u,0,7);g.fill();break;
  case 'swift':g.strokeStyle='#bfe8ff';g.lineWidth=4*u;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-24*u,(-10+i*10)*u);g.lineTo((-2-i*4)*u,(-10+i*10)*u);g.stroke();}g.fillStyle='#bfe8ff';g.beginPath();g.moveTo(4*u,-18*u);g.lineTo(26*u,0);g.lineTo(4*u,18*u);g.closePath();g.fill();break;
  case 'lantern':g.translate(0,16*u);g.scale(0.62*u,0.62*u);drawLantern(g,{x:0,y:0,lit:true,hp:1,max:1,relight:0},0.4);break;
  case 'wax':g.fillStyle=K.wax;g.beginPath();g.roundRect(-12*u,-10*u,24*u,34*u,6*u);g.fill();g.fillStyle='#7dffb0';g.fillRect(-3*u,-4*u,6*u,20*u);g.fillRect(-10*u,3*u,20*u,6*u);drawFlame(g,0,-10*u,12*u,0.2,K);break;
  case 'magnet':g.strokeStyle='#ff6a6a';g.lineWidth=8*u;g.beginPath();g.arc(0,-2*u,14*u,Math.PI,0);g.stroke();g.strokeStyle='#ddd';g.beginPath();g.moveTo(-14*u,-2*u);g.lineTo(-14*u,12*u);g.moveTo(14*u,-2*u);g.lineTo(14*u,12*u);g.stroke();for(let i=0;i<3;i++){g.fillStyle='#ffb347';g.beginPath();g.arc((-14+i*14)*u,24*u,3*u,0,7);g.fill();}break;
  case 'trail':for(let i=0;i<5;i++){drawFlame(g,(-24+i*12)*u,(16-i*4)*u,(6+i*2.5)*u,i,{f1:'#ff6a3d',f2:'#ffd27a'});}break;
  case 'heal':glow(28*u,'rgba(125,255,176,.5)');g.fillStyle='#7dffb0';g.fillRect(-5*u,-16*u,10*u,32*u);g.fillRect(-16*u,-5*u,32*u,10*u);break;
  case 'stones':g.fillStyle='#bfe8ff';g.beginPath();g.moveTo(0,-20*u);g.lineTo(16*u,0);g.lineTo(0,20*u);g.lineTo(-16*u,0);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(0,-20*u);g.lineTo(6*u,0);g.lineTo(0,20*u);g.lineTo(-16*u,0);g.closePath();g.fill();break;
 }
 g.restore();}
function iconCanvas(id,s=64){const c=mk(s*2,s*2),g=c.getContext('2d');g.scale(2,2);drawIcon(g,id,s);return c;}
