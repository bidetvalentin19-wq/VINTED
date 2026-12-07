'use strict';
/* Wickwood : le jeu (monde, ombres, lumière, améliorations, dessin) */
const cv=$('c'),ctx=cv.getContext('2d');
let CW=0,CH=0,DPR=1,Z=1;
const LC=mk(2,2),lctx=LC.getContext('2d');   // calque de l'obscurité (demi-résolution)
function resize(){DPR=Math.min(2,devicePixelRatio||1);CW=innerWidth;CH=innerHeight;cv.width=CW*DPR|0;cv.height=CH*DPR|0;
 Z=Math.min(Math.max(CW,CH)/1000,Math.min(CW,CH)/480);LC.width=Math.ceil(CW/2);LC.height=Math.ceil(CH/2);}
addEventListener('resize',resize);
const fpx=(base,min)=>Math.round(Math.max(base*Math.min(1.4,Math.max(CW,CH)/1000),min));   // texte jamais trop petit

/* ---------- Améliorations pendant la nuit ---------- */
const UPS={
 aura:{en:['Bright Flame','Your flame burns shadows in a wider circle.'],fr:['Grande flamme','Ta flamme brûle les ombres plus loin.']},
 heat:{en:['Hot Wax','Your flame burns 30% hotter.'],fr:['Cire brûlante','Ta flamme brûle 30 % plus fort.']},
 spark:{en:['Sparks','Shoot sparks at the nearest shadows.'],fr:['Étincelles','Lance des étincelles sur les ombres proches.']},
 fly:{en:['Fireflies','Fireflies circle you and burn shadows.'],fr:['Lucioles','Des lucioles tournent autour de toi et brûlent les ombres.']},
 flare:{en:['Big Flare','Your flare is stronger, wider and recharges faster.'],fr:['Grand éclat','Ton éclat est plus fort, plus large et revient plus vite.']},
 swift:{en:['Light Feet','Move 10% faster.'],fr:['Pas légers','Tu te déplaces 10 % plus vite.']},
 lantern:{en:['Lantern Oil','Lanterns shine wider, burn harder and heal over time.'],fr:['Huile de lanterne','Les lanternes éclairent plus loin, brûlent plus fort et se soignent.']},
 wax:{en:['Thick Wax','+25 max wax and refill some wax.'],fr:['Cire épaisse','+25 de cire max, et un peu de cire rendue.']},
 magnet:{en:['Ember Magnet','Pick up embers from further away.'],fr:['Aimant à braises','Ramasse les braises de plus loin.']},
 trail:{en:['Fire Trail','Leave burning footprints behind you.'],fr:['Traînée de feu','Laisse des traces de feu derrière toi.']},
 heal:{en:['Warm Up','Refill 60 wax.'],fr:['Réchauffe-toi','Rend 60 de cire.']},
 stones:{en:['Moonstones','+15 moonstones.'],fr:['Pierres de lune','+15 pierres de lune.']}};
const UP_IDS=['aura','heat','spark','fly','flare','swift','lantern','wax','magnet','trail'];
const MAXL=5;
/* ---------- Améliorations permanentes (atelier) ---------- */
const SHOP=[
 {id:'wax',en:['Thick Candle','+12 max wax'],fr:['Grosse bougie','+12 de cire max']},
 {id:'aura',en:['Bright Wick','+6% flame size'],fr:['Mèche vive','+6 % de taille de flamme']},
 {id:'swift',en:['Quick Feet','+5% speed'],fr:['Pieds agiles','+5 % de vitesse']},
 {id:'flare',en:['Flare Mastery','-8% flare recharge'],fr:['Maître de l\'éclat','-8 % de recharge de l\'éclat']},
 {id:'lantern',en:['Sturdy Lanterns','+15% lantern strength'],fr:['Lanternes solides','+15 % de solidité des lanternes']},
 {id:'magnet',en:['Ember Luck','+10% experience'],fr:['Braises chanceuses','+10 % d\'expérience']}];
const SHOP_PRICE=[40,80,140,220,320];

/* ---------- Types d'ombres ---------- */
const ET={
 wisp:{r:14,hp:18,sp:72,dmg:8,ld:6,xp:1,tgt:0.7},
 moth:{r:11,hp:10,sp:128,dmg:6,ld:4,xp:1,tgt:1},
 crawler:{r:20,hp:55,sp:42,dmg:12,ld:14,xp:3,tgt:0},
 splitter:{r:17,hp:38,sp:62,dmg:9,ld:7,xp:2,tgt:0.6},
 small:{r:9,hp:8,sp:98,dmg:5,ld:3,xp:0,tgt:1},
 spitter:{r:15,hp:30,sp:58,dmg:7,ld:5,xp:2,tgt:1},
 brute:{r:40,hp:700,sp:50,dmg:18,ld:30,xp:30,tgt:0.5},
 king:{r:60,hp:3600,sp:46,dmg:24,ld:40,xp:80,tgt:1}};

const WR=1150;   // rayon du monde (forêt circulaire)
let G={state:'title'};
const keys={};let joy=null,mouseMove=null;

/* ---------- Création du monde ---------- */
function buildWorld(n){const r=srand(1000+n*77),trees=[],deco=[],lan=[];
 const N=NIGHTS[n-1],nl=N.lan;
 for(let i=0;i<nl;i++){const a=i/nl*6.283+r()*0.5,d=330+r()*200;lan.push({x:Math.cos(a)*d,y:Math.sin(a)*d,lit:true,hp:100,max:100,relight:0,warn:0});}
 // anneau d'arbres serrés au bord + bosquets à l'intérieur (pas trop près des lanternes)
 for(let a=0;a<6.283;a+=0.055){const d=WR+20+r()*120;trees.push({x:Math.cos(a)*d,y:Math.sin(a)*d,s:r()*8|0,r:30});}
 for(let a=0;a<6.283;a+=0.09){const d=WR+150+r()*160;trees.push({x:Math.cos(a)*d,y:Math.sin(a)*d,s:r()*8|0,r:30});}
 let tries=0;while(trees.length<300&&tries<2000){tries++;const a=r()*6.283,d=170+r()*(WR-200),x=Math.cos(a)*d,y=Math.sin(a)*d;
  if(lan.some(L=>Math.hypot(L.x-x,L.y-y)<170))continue;if(trees.some(t=>Math.hypot(t.x-x,t.y-y)<95))continue;trees.push({x,y,s:r()*8|0,r:26});if(trees.length>=180+60)break;}
 for(let i=0;i<220;i++){const a=r()*6.283,d=r()*WR,x=Math.cos(a)*d,y=Math.sin(a)*d,k=r();
  deco.push(k<0.1?{k:'mush',x,y,s:10+r()*10,c:pick2(r,['#4ff0ff','#ff6fd8','#9dff6a']),ph:r()*6}:k<0.6?{k:'rock',x,y,s:10+r()*14}:{k:'grass',x,y,s:8+r()*8});}
 return {trees,deco,lan};}

/* ---------- Nouvelle nuit ---------- */
function startNight(n){AU.init();const N=NIGHTS[n-1],W=buildWorld(n),sh=SV.up;
 G={state:'play',night:n,len:N.len,t:0,N,...W,E:[],emb:[],sp:[],orbs:[],parts:[],fires:[],texts:[],
  P:{x:0,y:40,vx:0,vy:0,r:14,maxWax:100+sh[0]*12,wax:0,inv:0,face:1,moved:0,blink:0,trailT:0,dir:0},
  up:{},lvl:1,xp:0,kills:0,flareCd:0,flareT:-1,flareR:0,spawnT:1,surgeT:45,boss:null,miniDone:false,bossDone:!N.boss,
  dark:0,cam:{x:0,y:0},shake:0,sparkT:0,tut:0,tutT:0,darkAll:0,dawnT:-1,cont:false,endWhy:'',xpMul:1+sh[5]*0.1,lanMul:1+sh[4]*0.15};
 G.P.wax=G.P.maxWax;for(const L of G.lan){L.max=L.hp=100*G.lanMul;}
 for(const k of UP_IDS)G.up[k]=0;
 G.xpNeed=xpNeed(1);SV.runs++;persist();cg.start();}
const xpNeed=l=>5+l*3+Math.floor(l*l*0.35);

/* ---------- Valeurs dérivées ---------- */
const auraR=()=>(66*(1+0.15*G.up.aura)*(1+SV.up[1]*0.06))*(0.8+0.2*G.P.wax/G.P.maxWax);
const auraDps=()=>18*(1+0.3*G.up.heat);
const speed=()=>170*(1+0.1*G.up.swift)*(1+SV.up[2]*0.05);
const flareMax=()=>Math.max(3,10*(1-0.12*G.up.flare)*(1-SV.up[3]*0.08));
const lanR=()=>140*(1+0.2*G.up.lantern);
const magR=()=>70*(1+0.45*G.up.magnet);

/* ---------- Apparition des ombres ---------- */
function spawn(k,x,y,mult=1){const T=ET[k],sc=G.N.hp*(1+0.7*G.t/G.len)*mult;
 if(x==null){const a=Math.random()*6.283,d=Math.max(CW,CH)/Z*0.62+60+Math.random()*120;x=G.P.x+Math.cos(a)*d;y=G.P.y+Math.sin(a)*d;
  const dd=Math.hypot(x,y);if(dd>WR+60){x*= (WR+60)/dd;y*=(WR+60)/dd;}}
 const e={k,x,y,vx:0,vy:0,r:T.r,hp:T.hp*sc,max:T.hp*sc,sp:T.sp*(0.9+Math.random()*0.2),dmg:T.dmg,ld:T.ld,xp:T.xp,ph:Math.random()*6.28,flash:0,tgt:-1,re:0,shoot:2+Math.random()*2,born:0};
 e.tgt=Math.random()<T.tgt?-1:nearLan(x,y);G.E.push(e);return e;}
function nearLan(x,y){let b=-1,bd=1e9;G.lan.forEach((L,i)=>{if(!L.lit)return;const d=Math.hypot(L.x-x,L.y-y);if(d<bd){bd=d;b=i;}});return b;}
function spawner(dt){const N=G.N,f=G.t/G.len;
 if(G.t>G.len)return;
 G.spawnT-=dt;const iv=Math.max(0.11,0.95/(N.rate*(1+2.2*f)));
 while(G.spawnT<=0&&G.E.length<230){G.spawnT+=iv;const k=pick(N.types.filter(t=>t!=='crawler'||Math.random()<0.5));const g=k==='moth'?3:k==='wisp'&&Math.random()<0.3?2:1;
  const e0=spawn(k);for(let i=1;i<g;i++)spawn(k,e0.x+rand(-30,30),e0.y+rand(-30,30));}
 // vague : un cercle d'ombres autour de Wick
 G.surgeT-=dt;if(G.surgeT<=0){G.surgeT=42;const n=Math.round(10+G.night*2+f*10);toast(TX.wave);
  for(let i=0;i<n;i++){const a=i/n*6.283,d=Math.max(CW,CH)/Z*0.55;spawn(G.night>=3&&i%4==0?'crawler':'wisp',G.P.x+Math.cos(a)*d,G.P.y+Math.sin(a)*d);}}
 // Grande Ombre au milieu de la nuit, Roi Creux une minute avant l'aube (nuits 5 et 10)
 if(!G.miniDone&&G.t>G.len*0.5&&G.night>=2){G.miniDone=true;toast(TX.mini);sfx.boss();G.shake=10;const e=spawn('brute',null,null,1);e.hp=e.max=700*G.N.hp;}
 if(!G.boss&&!G.bossDone&&G.t>G.len-60){toast(TX.boss);sfx.boss();G.shake=18;const e=spawn('king');e.hp=e.max=G.N.boss===2?9500:3600;e.tgt=-1;G.boss=e;}}

/* ---------- Mise à jour ---------- */
function update(dt){const P=G.P;G.t+=dt;
 const T=G.t;
 // déplacement
 let mx=0,my=0;
 if(keys.KeyW||keys.ArrowUp)my-=1;if(keys.KeyS||keys.ArrowDown)my+=1;if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;
 if(joy&&joy.on){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>6){const m=Math.min(1,d/50);mx=dx/d*m;my=dy/d*m;}}
 else if(mouseMove){const wx=(mouseMove.x-CW/2)/Z+G.cam.x,wy=(mouseMove.y-CH/2)/Z+G.cam.y,dx=wx-P.x,dy=wy-P.y,d=Math.hypot(dx,dy);if(d>12){mx=dx/d;my=dy/d;}}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;}
 const sp=speed();P.vx=lerp(P.vx,mx*sp,Math.min(1,dt*12));P.vy=lerp(P.vy,my*sp,Math.min(1,dt*12));
 P.x+=P.vx*dt;P.y+=P.vy*dt;if(ml>0.1){P.moved+=dt;if(Math.abs(mx)>0.2)P.face=Math.sign(mx);}
 // collisions : arbres et bord du monde
 for(const t of G.trees){const dx=P.x-t.x,dy=P.y-t.y,d=Math.hypot(dx,dy),m=t.r+P.r;if(d<m&&d>0){P.x=t.x+dx/d*m;P.y=t.y+dy/d*m;}}
 const pd=Math.hypot(P.x,P.y);if(pd>WR){P.x*=WR/pd;P.y*=WR/pd;}
 // cire : elle fond doucement ; près d'une lanterne allumée elle se recharge
 let near=false;for(const L of G.lan)if(L.lit&&Math.hypot(L.x-P.x,L.y-P.y)<lanR()*0.55)near=true;
 P.near=near;
 if(G.dawnT<0){if(near)P.wax=Math.min(P.maxWax,P.wax+16*dt);else P.wax-=(1.05+0.05*G.night)*dt;}
 P.inv-=dt;P.blink-=dt;if(P.blink<-3.2)P.blink=0.12;
 // éclat (flare)
 G.flareCd-=dt;if(G.flareT>=0){G.flareT+=dt;if(G.flareT>0.45)G.flareT=-1;}
 // traînée de feu
 if(G.up.trail&&ml>0.1){P.trailT-=dt;if(P.trailT<=0){P.trailT=0.18;G.fires.push({x:P.x,y:P.y+8,t:0,life:1.1+0.35*G.up.trail});}}
 for(const f of G.fires)f.t+=dt;G.fires=G.fires.filter(f=>f.t<f.life);
 // lanternes
 let litN=0;for(const L of G.lan){L.warn-=dt;
  if(L.lit){litN++;if(G.up.lantern)L.hp=Math.min(L.max,L.hp+2*G.up.lantern*dt);}
  else{const d=Math.hypot(L.x-P.x,L.y-P.y);if(d<80){L.relight+=dt/1.4;if(L.relight>=1){L.lit=true;L.hp=L.max*0.6;L.relight=0;sfx.lit();toast(TX.lanternLit);burst(L.x,L.y-77,24,'#ffd86b',200);}}else L.relight=Math.max(0,L.relight-dt*0.5);}}
 if(litN===0&&G.dawnT<0){G.darkAll+=dt;if(G.darkAll>8){lose('lan');return;}}else G.darkAll=0;
 spawner(dt);
 // ombres
 const aR=auraR(),aD=auraDps(),LR=lanR(),LD=9*(1+0.4*G.up.lantern),fl=G.up.fly,flyR=62+6*fl,flyA=T*2.6;
 const flies=[];for(let i=0;i<fl;i++){const a=flyA+i/fl*6.283;flies.push({x:P.x+Math.cos(a)*flyR,y:P.y+Math.sin(a)*flyR*0.85});}
 G.flies=flies;
 const grid=new Map(),cs=60;for(const e of G.E){const key=((e.x/cs)|0)*7919+((e.y/cs)|0);let a=grid.get(key);if(!a)grid.set(key,a=[]);a.push(e);}
 for(const e of G.E){e.flash-=dt;e.born+=dt;e.re-=dt;
  if(e.re<=0){e.re=1;if(e.tgt>=0&&!G.lan[e.tgt].lit)e.tgt=nearLan(e.x,e.y);if(e.k!=='crawler'&&Math.hypot(P.x-e.x,P.y-e.y)<180)e.tgt=-1;}
  let tx=P.x,ty=P.y,L=e.tgt>=0?G.lan[e.tgt]:null;if(L){tx=L.x;ty=L.y-20;}
  let dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1,v=e.sp;
  if(e.k==='spitter'&&!L){const want=230;if(d<want-30)v=-e.sp*0.6;else if(d<want+30)v=0;
   e.shoot-=dt;if(e.shoot<=0&&d<420){e.shoot=2.8;G.orbs.push({x:e.x,y:e.y,vx:dx/d*170,vy:dy/d*170,t:0,dmg:8});}}
  if(e.k==='king'){e.shoot-=dt;if(e.shoot<=0){e.shoot=3.2;const n=G.N.boss===2?12:9;for(let i=0;i<n;i++){const a=Math.atan2(dy,dx)+(i-(n-1)/2)*0.16;G.orbs.push({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,t:0,dmg:10});}
   if(Math.random()<0.6)for(let i=0;i<8;i++){const a=i/8*6.283;spawn('wisp',e.x+Math.cos(a)*90,e.y+Math.sin(a)*90,0.8);}}}
  let ax=dx/d*v,ay=dy/d*v;
  if(e.k==='moth'){const s=Math.sin(T*5+e.ph)*0.9;ax+=-dy/d*v*s;ay+=dx/d*v*s;}
  // touche une lanterne : elle l'éteint peu à peu
  if(L&&d<20+e.r){ax=ay=0;L.hp-=e.ld*dt;L.warn=0.5;if(L.hp<=0){L.lit=false;L.hp=0;sfx.out();toast(TX.lanternOut);G.shake=8;burst(L.x,L.y-77,30,'#7d5cff',220);}}
  // séparation entre ombres
  const gx=(e.x/cs)|0,gy=(e.y/cs)|0;for(let ix=-1;ix<=1;ix++)for(let iy=-1;iy<=1;iy++){const a=grid.get((gx+ix)*7919+gy+iy);if(!a)continue;for(const o of a){if(o===e)continue;const ox=e.x-o.x,oy=e.y-o.y,od=ox*ox+oy*oy,m=e.r+o.r;if(od<m*m&&od>0.01){const q=Math.sqrt(od),p=(m-q)/m*90;ax+=ox/q*p;ay+=oy/q*p;}}}
  e.vx=lerp(e.vx,ax,Math.min(1,dt*5));e.vy=lerp(e.vy,ay,Math.min(1,dt*5));e.x+=e.vx*dt;e.y+=e.vy*dt;
  // dégâts reçus
  const pdist=Math.hypot(P.x-e.x,P.y-e.y);let dmg=0;
  if(pdist<aR+e.r*0.6)dmg+=aD*dt;
  for(const Lt of G.lan)if(Lt.lit&&Math.hypot(Lt.x-e.x,Lt.y-20-e.y)<LR*0.8+e.r)dmg+=LD*dt;
  for(const f of flies)if(Math.hypot(f.x-e.x,f.y-e.y)<10+e.r)dmg+=(30+8*fl)*dt;
  for(const f of G.fires)if(Math.hypot(f.x-e.x,f.y-e.y)<20+e.r)dmg+=(18+8*G.up.trail)*dt;
  if(G.flareT>=0&&G.flareT<0.2&&!e.flared&&pdist<G.flareR+e.r){e.flared=true;dmg+=60+35*G.up.flare;const k=e.k==='king'?60:e.k==='brute'?120:280;e.vx+=(e.x-P.x)/pdist*k*3;e.vy+=(e.y-P.y)/pdist*k*3;}
  if(G.flareT<0)e.flared=false;
  if(dmg>0){e.hp-=dmg;e.burn=0.15;if(Math.random()<dt*6)G.parts.push({x:e.x+rand(-e.r,e.r),y:e.y-e.r*0.5,vx:0,vy:-60,t:0,life:0.5,c:'#ff9a3d',s:2.5});}e.burn-=dt;
  // touche Wick
  if(pdist<P.r+e.r*0.8&&P.inv<=0&&G.dawnT<0){P.wax-=e.dmg;P.inv=0.6;G.shake=Math.max(G.shake,7);sfx.hurt();const k=1/(pdist||1);P.vx+=(P.x-e.x)*k*300;P.vy+=(P.y-e.y)*k*300;burst(P.x,P.y-10,10,'#ff8a5c',160);}}
 G.E=G.E.filter(e=>{if(e.hp>0)return true;killE(e);return false;});
 // étincelles automatiques
 if(G.up.spark){G.sparkT-=dt;if(G.sparkT<=0){G.sparkT=Math.max(0.3,1.25-0.17*G.up.spark);const n=1+(G.up.spark>=3)+(G.up.spark>=5),tg=G.E.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<340).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,n);
  tg.forEach(e=>{const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;G.sp.push({x:P.x,y:P.y-22,vx:dx/d*460,vy:dy/d*460,t:0,dmg:14+6*G.up.spark,pierce:G.up.spark>=4?2:1});});if(tg.length)sfx.spark();}}
 for(const s of G.sp){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;for(const e of G.E){if(s.pierce<=0)break;if(e.hp>0&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+6&&s.last!==e){s.last=e;hurtE(e,s.dmg);s.pierce--;burst(s.x,s.y,4,'#ffe27a',90);}}}
 G.sp=G.sp.filter(s=>s.t<0.9&&s.pierce>0);
 // boules d'ombre des cracheurs et du roi
 for(const o of G.orbs){o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(Math.hypot(o.x-P.x,o.y-P.y)<P.r+8&&P.inv<=0&&G.dawnT<0){P.wax-=o.dmg;P.inv=0.5;o.t=99;sfx.hurt();G.shake=6;}
  if(Math.hypot(o.x-P.x,o.y-P.y)<aR*0.5)o.t=99;}   // la flamme dissout les boules proches
 G.orbs=G.orbs.filter(o=>o.t<4);
 G.E=G.E.filter(e=>{if(e.hp>0)return true;killE(e);return false;});
 // braises
 const mR=magR();for(const b of G.emb){b.t+=dt;const dx=P.x-b.x,dy=P.y-12-b.y,d=Math.hypot(dx,dy);if(d<mR||b.pull){b.pull=true;const v=420+b.t*100;b.x+=dx/d*v*dt;b.y+=dy/d*v*dt;}
  if(d<P.r+10){b.got=true;G.xp+=b.v*G.xpMul;P.wax=Math.min(P.maxWax,P.wax+0.35*b.v);sfx.ember();}}
 G.emb=G.emb.filter(b=>!b.got&&b.t<40);
 while(G.xp>=G.xpNeed&&G.state==='play'&&G.dawnT<0){G.xp-=G.xpNeed;G.lvl++;G.xpNeed=xpNeed(G.lvl);levelUp();}
 // particules et textes
 for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy=p.vy*(1-dt*2)+(p.up?-40*dt:0);}
 G.parts=G.parts.filter(p=>p.t<p.life);if(G.parts.length>500)G.parts.splice(0,G.parts.length-500);
 if(Math.random()<dt*14)G.parts.push({x:P.x+rand(-4,4),y:P.y-38,vx:rand(-15,15),vy:rand(-50,-20),t:0,life:0.7,c:SKINS[SV.skin].f1,s:2,up:1});
 for(const t of G.texts)t.t+=dt;G.texts=G.texts.filter(t=>t.t<1.4);
 // tutoriel (premières nuits)
 tutorial(dt);
 // caméra
 G.cam.x=lerp(G.cam.x,P.x,Math.min(1,dt*6));G.cam.y=lerp(G.cam.y,P.y-10,Math.min(1,dt*6));G.shake=Math.max(0,G.shake-dt*30);
 // fin
 if(P.wax<=0&&G.dawnT<0){P.wax=0;lose('wax');return;}
 if(G.boss&&G.boss.hp<=0){G.boss=null;G.bossDone=true;}
 if(G.t>=G.len&&G.bossDone&&G.dawnT<0){G.dawnT=0;sfx.dawn();cg.happy();for(const e of G.E){burst(e.x,e.y,8,'#ffd86b',150);}G.E=[];G.orbs=[];}
 if(G.dawnT>=0){G.dawnT+=dt;if(G.dawnT>2.4)win();}
}
function hurtE(e,d){e.hp-=d;e.flash=0.08;}
function killE(e){G.kills++;SV.kills++;sfx.kill();
 for(let i=0;i<10+e.r/2;i++){const a=Math.random()*6.283,v=rand(30,140);G.parts.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:rand(0.4,0.9),c:i%3?'#2c1c48':SH[e.k].rim,s:rand(3,7),smoke:1,up:1});}
 if(e.k==='splitter')for(let i=0;i<2;i++)spawn('small',e.x+rand(-12,12),e.y+rand(-12,12),1);
 let v=e.xp;while(v>0){const c=v>=10?10:v>=5?5:1;v-=c;G.emb.push({x:e.x+rand(-10,10),y:e.y+rand(-10,10),v:c,t:0});}
 if(e.k==='brute'||e.k==='king'){G.shake=20;burst(e.x,e.y,60,'#ffd86b',320);if(e.k==='king')toast(FR?'Le Roi Creux est vaincu !':'The Hollow King is defeated!');}}
function burst(x,y,n,c,v){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=rand(v*0.3,v);G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:rand(0.3,0.8),c,s:rand(2,4)});}}
function flare(){if(G.state!=='play'||G.flareCd>0||G.dawnT>=0)return;G.flareCd=flareMax();G.flareT=0;G.flareR=190+25*G.up.flare;sfx.flare();G.shake=10;
 for(const o of G.orbs)if(Math.hypot(o.x-G.P.x,o.y-G.P.y)<G.flareR)o.t=99;if(G.tut===4)G.tut=5;}

/* ---------- Montée de niveau : 3 cartes au choix ---------- */
function levelUp(){sfx.lvl();G.state='level';burst(G.P.x,G.P.y-20,40,'#ffd86b',260);
 let pool=UP_IDS.filter(k=>G.up[k]<MAXL);
 // les premières fois, on propose surtout de l'attaque pour sentir sa flamme grandir
 const off=['spark','fly','aura','heat'];let ch=[];
 if(G.lvl===2&&G.night===1)ch=['spark','fly','aura'];
 else{const w=pool.map(k=>({k,w:(G.up[k]>0?2:1.2)*(k==='wax'&&G.P.wax<G.P.maxWax*0.4?3:1)}));while(ch.length<3&&w.length){let s=w.reduce((a,b)=>a+b.w,0)*Math.random();const i=w.findIndex(o=>(s-=o.w)<=0);ch.push(w[i].k);w.splice(i,1);}}
 while(ch.length<3)ch.push(ch.includes('heal')?'stones':'heal');
 G.choices=ch;showLevel(ch);}
function choose(k){if(G.state!=='level')return;sfx.click();
 if(k==='heal')G.P.wax=Math.min(G.P.maxWax,G.P.wax+60);else if(k==='stones'){G.bonusStones=(G.bonusStones||0)+15;}
 else{G.up[k]++;if(k==='wax'){G.P.maxWax+=25;G.P.wax=Math.min(G.P.maxWax,G.P.wax+35);}if(k==='lantern')for(const L of G.lan)if(L.lit)L.hp=Math.min(L.max,L.hp+30);}
 G.state='play';hideLevel();last=performance.now();
 if(G.xp>=G.xpNeed){G.xp-=G.xpNeed;G.lvl++;G.xpNeed=xpNeed(G.lvl);levelUp();}}

/* ---------- Tutoriel : apparaît seulement dans les premières nuits ---------- */
function tutorial(dt){if(SV.tut>=5||G.night>1){G.tut=9;return;}G.tutT+=dt;
 if(G.tut===0&&G.P.moved>1.2){G.tut=1;G.tutT=0;}
 else if(G.tut===1&&G.kills>=3){G.tut=2;G.tutT=0;}
 else if(G.tut===2&&(G.P.near||G.tutT>8)&&G.t>20){G.tut=3;G.tutT=0;}
 else if(G.tut===3&&G.tutT>6){G.tut=4;G.tutT=0;G.flareCd=0;}
 else if(G.tut===5){SV.tut=5;persist();G.tut=9;}}

/* ---------- Fin de nuit ---------- */
function win(){if(G.state!=='play')return;G.state='end';cg.stop();const n=G.night,first=n>=SV.night;
 let st=15+n*10+Math.floor(G.kills/12)+(G.bonusStones||0);if(first)st+=20+n*5;SV.stones+=st;G.earned=st;
 if(n>=SV.night&&n<10){SV.night=n+1;}SV.best=Math.max(SV.best,n);
 // nouvelle flamme offerte en finissant certaines nuits
 const gift={2:1,4:2,6:3,8:4,10:5}[n];G.newSkin=false;if(gift&&!SV.skins.includes(gift)){SV.skins.push(gift);G.newSkin=true;}
 persist();showEnd(true);}
function lose(why){if(G.state!=='play')return;G.state='end';cg.stop();sfx.die();G.endWhy=why;
 const st=Math.floor((G.t/G.len)*(8+G.night*6))+Math.floor(G.kills/15)+(G.bonusStones||0);SV.stones+=st;G.earned=st;persist();
 burst(G.P.x,G.P.y-20,40,'#ffb347',200);showEnd(false);}
function revive(){G.state='play';G.cont=true;G.P.wax=G.P.maxWax*0.7;G.P.inv=2;for(const L of G.lan)if(!L.lit){L.lit=true;L.hp=L.max*0.5;}
 G.E=G.E.filter(e=>Math.hypot(e.x-G.P.x,e.y-G.P.y)>300||e.k==='king'||e.k==='brute');G.darkAll=0;cg.start();}

/* ---------- Dessin ---------- */
let titleT=0;
function draw(t){ctx.setTransform(DPR,0,0,DPR,0,0);
 if(G.state==='title'||!G.P){drawTitleScene(t);return;}
 const P=G.P,sh=G.shake,cx=G.cam.x+rand(-sh,sh)*0.5,cy=G.cam.y+rand(-sh,sh)*0.5;
 const X=x=>(x-cx)*Z+CW/2,Y=y=>(y-cy)*Z+CH/2;
 // sol
 ctx.save();ctx.translate(CW/2,CH/2);ctx.scale(Z,Z);ctx.translate(-cx,-cy);
 ctx.fillStyle=ctx.createPattern(GROUND,'repeat');const vw=CW/Z/2+60,vh=CH/Z/2+60;ctx.fillRect(cx-vw,cy-vh,vw*2,vh*2);
 const vis=(x,y,m)=>Math.abs(x-cx)<vw+m&&Math.abs(y-cy)<vh+m;
 for(const d of G.deco){if(!vis(d.x,d.y,40))continue;if(d.k==='mush')drawMushroom(ctx,d.x,d.y,d.s,d.c,t);else if(d.k==='rock')drawRock(ctx,d.x,d.y,d.s);}
 // traces de feu
 for(const f of G.fires){const k=1-f.t/f.life;drawFlame(ctx,f.x,f.y,10*k+3,t+f.x,{f1:'#ff6a3d',f2:'#ffd27a'});}
 // lumière des lanternes au sol
 for(const L of G.lan){if(!L.lit||!vis(L.x,L.y,200))continue;const R=lanR()*0.8;ctx.strokeStyle='rgba(255,216,107,.22)';ctx.setLineDash([8,10]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(L.x,L.y-20,R,R,0,0,7);ctx.stroke();ctx.setLineDash([]);}
 // cercle de la flamme de Wick
 const aR=auraR();ctx.strokeStyle='rgba(255,179,71,.28)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(P.x,P.y,aR,0,7);ctx.stroke();
 // objets triés par profondeur (y)
 const list=[];
 // un arbre devant Wick devient transparent pour qu'on le voie toujours
 for(const tr of G.trees)if(vis(tr.x,tr.y,140))list.push({y:tr.y,f:()=>{const S=TREES[tr.s],hide=tr.y>P.y&&tr.y-P.y<170&&Math.abs(tr.x-P.x)<75;if(hide)ctx.globalAlpha=0.35;ctx.drawImage(S.c,tr.x-S.ox,tr.y-S.oy);ctx.globalAlpha=1;}});
 for(const L of G.lan)if(vis(L.x,L.y,140))list.push({y:L.y,f:()=>drawLantern(ctx,L,t)});
 for(const e of G.E)if(vis(e.x,e.y,80))list.push({y:e.y,f:()=>drawShade(ctx,e,t)});
 if(G.state!=='end'||G.dawnT>=0)list.push({y:P.y,f:()=>{if(P.inv>0&&Math.sin(t*40)>0)ctx.globalAlpha=0.5;drawWick(ctx,P.x,P.y,30,t,SV.skin,{moving:Math.hypot(P.vx,P.vy)>30,blink:P.blink>0,hurt:P.inv>0.3,look:P.vx/200,tilt:P.vx/1600,fl:0.75+0.4*P.wax/P.maxWax});ctx.globalAlpha=1;}});
 list.sort((a,b)=>a.y-b.y);for(const o of list)o.f();
 // particules (fumée sombre)
 for(const p of G.parts){if(!p.smoke)continue;const k=1-p.t/p.life;ctx.globalAlpha=k*0.8;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s*(1.5-k*0.5),0,7);ctx.fill();}ctx.globalAlpha=1;
 ctx.restore();
 // obscurité : on « perce » des trous de lumière
 const dawnK=G.dawnT>=0?Math.min(1,G.dawnT/1.6):0,late=Math.max(0,(G.t-G.len+20)/20);
 const darkA=lerp(0.8,0.5,Math.min(1,late))*(1-dawnK*0.85);
 lctx.setTransform(1,0,0,1,0,0);lctx.globalCompositeOperation='source-over';lctx.clearRect(0,0,LC.width,LC.height);
 lctx.fillStyle=`rgba(4,7,20,${darkA})`;lctx.fillRect(0,0,LC.width,LC.height);
 lctx.globalCompositeOperation='destination-out';
 const hole=(x,y,r,a=1)=>{const sx=X(x)/2,sy=Y(y)/2,sr=r*Z/2;if(sx<-sr||sy<-sr||sx>LC.width+sr||sy>LC.height+sr)return;const gr=lctx.createRadialGradient(sx,sy,0,sx,sy,sr);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(0.55,`rgba(0,0,0,${a*0.75})`);gr.addColorStop(1,'rgba(0,0,0,0)');lctx.fillStyle=gr;lctx.beginPath();lctx.arc(sx,sy,sr,0,7);lctx.fill();};
 const flick=1+Math.sin(t*9)*0.03+Math.sin(t*23)*0.02;
 hole(P.x,P.y-10,aR*2.1*flick);
 for(const L of G.lan)if(L.lit)hole(L.x,L.y-60,lanR()*(0.75+0.35*L.hp/L.max)*flick);else hole(L.x,L.y-70,40,0.4);
 for(const d of G.deco)if(d.k==='mush'&&vis(d.x,d.y,40))hole(d.x,d.y-d.s*0.5,d.s*2.4,0.45);
 for(const f of G.flies||[])hole(f.x,f.y,46,0.9);
 for(const f of G.fires)hole(f.x,f.y,34*(1-f.t/f.life),0.8);
 for(const s of G.sp)hole(s.x,s.y,40,0.7);
 if(G.flareT>=0)hole(P.x,P.y,G.flareR*(0.4+G.flareT*2.5),1);
 ctx.drawImage(LC,0,0,CW,CH);
 // halos chauds (lumière additive)
 ctx.save();ctx.globalCompositeOperation='lighter';
 const warm=(x,y,r,c)=>{const sx=X(x),sy=Y(y),sr=r*Z;if(sx<-sr||sy<-sr||sx>CW+sr||sy>CH+sr)return;const gr=ctx.createRadialGradient(sx,sy,0,sx,sy,sr);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sx,sy,sr,0,7);ctx.fill();};
 warm(P.x,P.y-30,aR*1.1,SKINS[SV.skin].f1+'30');
 for(const L of G.lan)if(L.lit)warm(L.x,L.y-77,lanR()*0.7,'rgba(255,150,60,.22)');
 for(const d of G.deco)if(d.k==='mush'&&vis(d.x,d.y,40))warm(d.x,d.y-d.s*0.6,d.s*2.2,d.c+'40');
 // yeux des ombres dans le noir
 for(const e of G.E){if(!vis(e.x,e.y,40))continue;const sx=X(e.x),sy=Y(e.y),r=e.r*Z,es=Math.max(2,r*0.17);ctx.fillStyle=SH[e.k].rim+'aa';for(const s of [-1,1]){ctx.beginPath();ctx.arc(sx+s*r*0.32,sy-r*0.12,es*1.3,0,7);ctx.fill();}}
 // braises, étincelles, lucioles, boules d'ombre
 for(const b of G.emb){const sx=X(b.x),sy=Y(b.y)+Math.sin(t*4+b.x)*2*Z,r=(3+b.v*0.5)*Z;ctx.fillStyle='rgba(255,150,50,.35)';ctx.beginPath();ctx.arc(sx,sy,r*2.6,0,7);ctx.fill();ctx.fillStyle=b.v>=10?'#ffe6a0':b.v>=5?'#ffc45c':'#ff9a3d';ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.fill();}
 for(const s of G.sp){const sx=X(s.x),sy=Y(s.y);ctx.strokeStyle='rgba(255,226,122,.8)';ctx.lineWidth=4*Z;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-s.vx*0.04*Z,sy-s.vy*0.04*Z);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx,sy,3.5*Z,0,7);ctx.fill();}
 for(const f of G.flies||[]){const sx=X(f.x),sy=Y(f.y);const gr=ctx.createRadialGradient(sx,sy,0,sx,sy,12*Z);gr.addColorStop(0,'rgba(220,255,120,.7)');gr.addColorStop(1,'rgba(220,255,120,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sx,sy,12*Z,0,7);ctx.fill();ctx.fillStyle='#f4ffb0';ctx.beginPath();ctx.arc(sx,sy,3*Z,0,7);ctx.fill();}
 for(const p of G.parts){if(p.smoke)continue;const k=1-p.t/p.life;ctx.globalAlpha=k;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(X(p.x),Y(p.y),p.s*Z,0,7);ctx.fill();}ctx.globalAlpha=1;
 if(G.flareT>=0){const k=G.flareT/0.45,r=G.flareR*(0.3+k*0.8)*Z;ctx.strokeStyle=`rgba(255,226,122,${1-k})`;ctx.lineWidth=14*Z*(1-k)+2;ctx.beginPath();ctx.arc(X(P.x),Y(P.y-10),r,0,7);ctx.stroke();}
 ctx.restore();
 for(const o of G.orbs){const sx=X(o.x),sy=Y(o.y);ctx.fillStyle='rgba(125,92,255,.35)';ctx.beginPath();ctx.arc(sx,sy,13*Z,0,7);ctx.fill();ctx.fillStyle='#1a0f30';ctx.beginPath();ctx.arc(sx,sy,7*Z,0,7);ctx.fill();ctx.strokeStyle='#b49cff';ctx.lineWidth=2;ctx.stroke();}
 // aube : lumière dorée
 if(dawnK>0){const gr=ctx.createLinearGradient(0,0,0,CH);gr.addColorStop(0,`rgba(255,190,120,${0.35*dawnK})`);gr.addColorStop(1,`rgba(255,230,170,${0.1*dawnK})`);ctx.fillStyle=gr;ctx.fillRect(0,0,CW,CH);}
 // cire basse : bord de l'écran qui pulse
 const wk=G.P.wax/G.P.maxWax;if(wk<0.3&&G.state==='play'){const a=(0.3-wk)/0.3*(0.5+0.5*Math.sin(t*6));const gr=ctx.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*0.35,CW/2,CH/2,Math.max(CW,CH)*0.75);gr.addColorStop(0,'rgba(255,80,40,0)');gr.addColorStop(1,`rgba(255,80,40,${a*0.45})`);ctx.fillStyle=gr;ctx.fillRect(0,0,CW,CH);}
 drawHUD(t,X,Y);}

/* ---------- Interface de jeu (HUD) ---------- */
function bar(x,y,w,h,k,c1,c2,bg='rgba(0,0,0,.55)'){ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();if(k>0){const gr=ctx.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,c1);gr.addColorStop(1,c2);ctx.fillStyle=gr;ctx.beginPath();ctx.roundRect(x,y,Math.max(h,w*k),h,h/2);ctx.fill();}}
function txt(s,x,y,size,col='#fff8ec',al='center',wt=700){ctx.font=`${wt} ${size}px Fredoka,sans-serif`;ctx.textAlign=al;ctx.textBaseline='middle';ctx.lineWidth=Math.max(3,size*0.18);ctx.strokeStyle='rgba(5,8,18,.85)';ctx.lineJoin='round';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y);}
function drawHUD(t,X,Y){const P=G.P,u=fpx(16,14),pad=14;
 // XP tout en haut
 bar(0,0,CW,7,G.xp/G.xpNeed,'#ffb347','#ffe27a','rgba(0,0,0,.45)');
 // cire
 const ww=Math.min(260,CW*0.3);drawWick(ctx,pad+14,pad+38,22,t,SV.skin,{fl:0.8});
 const wk=P.wax/P.maxWax;bar(pad+34,pad+20,ww,u*1.1,wk,wk<0.3?'#ff5c4f':'#ffd27a',wk<0.3?'#ff8a5c':'#fff1c4');
 txt(Math.ceil(P.wax)+' / '+P.maxWax,pad+34+ww/2,pad+20+u*0.56,u*0.8);
 // lanternes
 let lx=pad+36;const ly=pad+20+u*1.1+18;for(const L of G.lan){ctx.fillStyle=L.lit?(L.hp/L.max<0.35?'#ff7a5c':'#ffd86b'):'#3a4458';ctx.beginPath();ctx.roundRect(lx,ly,12,16,3);ctx.fill();if(L.lit){ctx.fillStyle='rgba(255,200,100,.4)';ctx.beginPath();ctx.arc(lx+6,ly+8,11,0,7);ctx.fill();}lx+=20;}
 if(G.darkAll>0)txt((FR?'Rallume une lanterne ! ':'Relight a lantern! ')+Math.ceil(8-G.darkAll),CW/2,CH*0.3,fpx(26,20),'#ff8a7a');
 // nuit et temps restant (lune -> soleil)
 const rem=Math.max(0,G.len-G.t),mm=Math.floor(rem/60),ss=Math.floor(rem%60),cxT=CW/2,cyT=pad+30;
 const k=Math.min(1,G.t/G.len),R=u*1.25;ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.arc(cxT,cyT,R+5,0,7);ctx.fill();
 ctx.strokeStyle='#ffd86b';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cxT,cyT,R+2,-Math.PI/2,-Math.PI/2+6.283*k);ctx.stroke();
 if(k<1){ctx.fillStyle='#e8ecff';ctx.beginPath();ctx.arc(cxT,cyT,R*0.6,0,7);ctx.fill();ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(cxT+R*0.3,cyT-R*0.15,R*0.55,0,7);ctx.fill();}
 else{ctx.fillStyle='#ffd86b';ctx.beginPath();ctx.arc(cxT,cyT,R*0.6,0,7);ctx.fill();}
 txt(TX.night(G.night),cxT,cyT+R+u*0.9,u*0.95,'#ffd86b');
 txt(G.t>=G.len&&!G.bossDone?'…':mm+':'+String(ss).padStart(2,'0'),cxT,cyT+R+u*2.1,u*1.15);
 // niveau
 txt(TX.lv(G.lvl),pad+34,ly+34,u*0.9,'#ffe27a','left');
 // boss
 const B=G.boss||G.E.find(e=>e.k==='brute');if(B){const bw=Math.min(420,CW*0.5);bar(CW/2-bw/2,cyT+R+u*3.2,bw,12,B.hp/B.max,'#ff3b5c','#ff9d8a');txt(B.k==='king'?(FR?'Roi Creux':'Hollow King'):(FR?'Grande Ombre':'Great Shadow'),CW/2,cyT+R+u*4.5,u*0.85,'#ff9d8a');}
 // flèches vers les lanternes attaquées ou éteintes hors de l'écran
 for(const L of G.lan){if(L.lit&&L.warn<=0)continue;const sx=X(L.x),sy=Y(L.y-60);if(sx>20&&sx<CW-20&&sy>20&&sy<CH-20)continue;
  const a=Math.atan2(sy-CH/2,sx-CW/2),ex=clamp(sx,40,CW-40),ey=clamp(sy,90,CH-40);ctx.save();ctx.translate(ex,ey);ctx.rotate(a);
  ctx.fillStyle=L.lit?'#ffd86b':'#ff7a5c';ctx.globalAlpha=0.6+0.4*Math.sin(t*8);ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-8,-11);ctx.lineTo(-8,11);ctx.closePath();ctx.fill();ctx.restore();}
 // bouton éclat (en bas à droite)
 const fb=flareBtn(),fk=Math.max(0,G.flareCd)/flareMax();
 ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.arc(fb.x,fb.y,fb.r,0,7);ctx.fill();
  ctx.save();ctx.translate(fb.x-fb.r*0.7,fb.y-fb.r*0.7);drawIcon(ctx,'flare',fb.r*1.4);ctx.restore();
 if(fk>0){ctx.fillStyle='rgba(5,8,18,.6)';ctx.beginPath();ctx.moveTo(fb.x,fb.y);ctx.arc(fb.x,fb.y,fb.r-3,-Math.PI/2,-Math.PI/2+6.283*fk);ctx.closePath();ctx.fill();}
 else{ctx.strokeStyle=`rgba(255,226,122,${0.6+0.4*Math.sin(t*6)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(fb.x,fb.y,fb.r+3,0,7);ctx.stroke();}
 if(FINE)keycap(fb.x,fb.y+fb.r+u*0.9,FR?'ESPACE':'SPACE',u*0.75);
 // joystick tactile
 if(joy&&joy.on){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(joy.ox,joy.oy,50,0,7);ctx.stroke();const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.min(50,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.arc(joy.ox+Math.cos(a)*d,joy.oy+Math.sin(a)*d,22,0,7);ctx.fill();}
 // tutoriel visuel
 if(G.tut<9){const ty=CH-u*3.2,px=X(P.x),py=Y(P.y);
  if(G.tut===0){if(FINE)wasd(px,py-90*Z-u*2,u*1.6,t);else hand(px,py+70*Z,u*2,t);txt(TX.tut1,CW/2,ty,fpx(22,17));}
  else if(G.tut===1)txt(TX.tut2,CW/2,ty,fpx(22,17));
  else if(G.tut===2||G.tut===3){txt(TX.tut3,CW/2,ty,fpx(22,17));const L=G.lan.reduce((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)<Math.hypot(a.x-P.x,a.y-P.y)?b:a);const sx=X(L.x),sy=Y(L.y-120)+Math.sin(t*5)*6;ctx.fillStyle='#ffd86b';ctx.beginPath();ctx.moveTo(sx,sy+16);ctx.lineTo(sx-12,sy);ctx.lineTo(sx+12,sy);ctx.closePath();ctx.fill();}
  else if(G.tut===4){txt(TX.tut4,CW/2,ty,fpx(22,17));const a=0.5+0.5*Math.sin(t*6);ctx.strokeStyle=`rgba(255,226,122,${a})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(fb.x,fb.y,fb.r+12+a*6,0,7);ctx.stroke();}}
 else if(P.wax/P.maxWax<0.3&&Math.sin(t*3)>-0.3)txt(TX.waxLow,CW/2,CH-u*3.2,fpx(20,16),'#ffb3a0');}
function flareBtn(){const r=Math.max(30,Math.min(46,Math.min(CW,CH)*0.075));return{x:CW-r-22,y:CH-r-(FINE?42:26),r};}
function keycap(x,y,s,u,on){ctx.font=`700 ${Math.round(u)}px Fredoka,sans-serif`;const w=Math.max(u*1.8,ctx.measureText(s).width+u*0.9),h=u*1.6;
 ctx.fillStyle=on?'#ffd86b':'rgba(255,255,255,.14)';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2+(on?2:0),w,h,u*0.3);ctx.fill();ctx.stroke();
 ctx.fillStyle=on?'#2a1405':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y+(on?2:0));}
function wasd(x,y,u,t){const k=Math.floor(t*2.5)%4,L=FR&&navigator.language&&/fr/i.test(navigator.language)?['Z','Q','S','D']:['W','A','S','D'];
 keycap(x,y-u*1.05,L[0],u*0.8,k===0);keycap(x-u*1.25,y+u*0.65,L[1],u*0.8,k===1);keycap(x,y+u*0.65,L[2],u*0.8,k===2);keycap(x+u*1.25,y+u*0.65,L[3],u*0.8,k===3);}
function hand(x,y,u,t){const dx=Math.sin(t*2.5)*u*1.2;ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,u*0.9,0,7);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+dx,y,u*0.35,0,7);ctx.fill();}

/* ---------- Scène du titre : Wick dans une clairière ---------- */
let TS=null;
function drawTitleScene(t){if(!TS){const W=buildWorld(1);TS={trees:W.trees.filter(tr=>Math.hypot(tr.x,tr.y)<900),deco:W.deco};}
 const cx=0,cy=0;ctx.save();ctx.translate(CW/2,CH/2);ctx.scale(Z,Z);
 const vw=CW/Z/2+60,vh=CH/Z/2+60;ctx.fillStyle=ctx.createPattern(GROUND,'repeat');ctx.fillRect(-vw,-vh,vw*2,vh*2);
 for(const d of TS.deco)if(d.k==='mush')drawMushroom(ctx,d.x,d.y,d.s,d.c,t);else if(d.k==='rock')drawRock(ctx,d.x,d.y,d.s);
 const land=CW>CH*1.15,wx=land?-vw*0.62:0,wy=land?140:vh*0.62,L={x:wx+150,y:wy-30,lit:true,hp:1,max:1,relight:0};
 const list=TS.trees.filter(tr=>Math.hypot(tr.x-wx,tr.y-wy)>190&&Math.hypot(tr.x-L.x,tr.y-L.y)>120).map(tr=>({y:tr.y,f:()=>{const S=TREES[tr.s];ctx.drawImage(S.c,tr.x-S.ox,tr.y-S.oy);}}));
 list.push({y:L.y,f:()=>drawLantern(ctx,L,t)});
 const ex=[{k:'wisp',x:-330,y:-60},{k:'moth',x:330,y:-150},{k:'crawler',x:-250,y:230}].map((e,i)=>({...e,r:ET[e.k].r*1.2,ph:i*2,flash:0,y:e.y+Math.sin(t+i)*10}));
 for(const e of ex)list.push({y:e.y,f:()=>drawShade(ctx,e,t)});
 list.push({y:wy,f:()=>drawWick(ctx,wx,wy,44,t,SV.skin||0,{blink:(t%3.5)<0.12,look:Math.sin(t*0.7)*0.8})});
 list.sort((a,b)=>a.y-b.y);for(const o of list)o.f();ctx.restore();
 lctx.setTransform(1,0,0,1,0,0);lctx.globalCompositeOperation='source-over';lctx.clearRect(0,0,LC.width,LC.height);lctx.fillStyle='rgba(4,7,20,.88)';lctx.fillRect(0,0,LC.width,LC.height);
 lctx.globalCompositeOperation='destination-out';
 const hole=(x,y,r)=>{const sx=(CW/2+x*Z)/2,sy=(CH/2+y*Z)/2,sr=r*Z/2;const gr=lctx.createRadialGradient(sx,sy,0,sx,sy,sr);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(0.55,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');lctx.fillStyle=gr;lctx.beginPath();lctx.arc(sx,sy,sr,0,7);lctx.fill();};
 const fl=1+Math.sin(t*9)*0.03;hole(wx,wy-40,260*fl);hole(L.x,L.y-60,200*fl);for(const d of TS.deco)if(d.k==='mush')hole(d.x,d.y,d.s*3);
 ctx.drawImage(LC,0,0,CW,CH);
 ctx.save();ctx.globalCompositeOperation='lighter';for(const e of ex){const sx=CW/2+e.x*Z,sy=CH/2+e.y*Z,r=e.r*Z;ctx.fillStyle=SH[e.k].rim+'aa';for(const s of [-1,1]){ctx.beginPath();ctx.arc(sx+s*r*0.32,sy-r*0.12,Math.max(2,r*0.17)*1.3,0,7);ctx.fill();}}ctx.restore();}
