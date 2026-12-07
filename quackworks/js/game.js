'use strict';
/* Quackworks Tycoon : l'usine (économie, simulation, dessin du monde) */
const cv=$('c'),ctx=cv.getContext('2d');
let CW=0,CH=0,DPR=1,S=1,OX=0;          // S : échelle monde -> écran ; OX : décalage horizontal (usine centrée)
let WIDE=true,TOPPAD=0,BOTPAD=0;          // paysage : HUD dans les colonnes ; portrait : bandes réservées en haut et en bas
const WW=720,TOP=330,FH=212,NL=10;
function resize(){DPR=Math.min(2,devicePixelRatio||1);CW=innerWidth;CH=innerHeight;cv.width=CW*DPR|0;cv.height=CH*DPR|0;
 WIDE=CW/CH>1.12&&CW>=560;document.body.classList.toggle('wide',WIDE);document.body.classList.toggle('tall',!WIDE);
 if(WIDE){const col=clamp(CW*0.21,170,280);S=Math.min(CH/620,(CW-2*col)/WW);}else S=Math.min(CW/WW,CH/760);
 OX=(CW-WW*S)/2;document.documentElement.style.setProperty('--col',OX+'px');pads();clampCam();}
function pads(){if(WIDE){TOPPAD=0;BOTPAD=0;return;}const b=$('bar').getBoundingClientRect(),g=$('goalBox').getBoundingClientRect();
 TOPPAD=Math.max(62,b.bottom+6);BOTPAD=CH-g.top+16;}
addEventListener('resize',resize);
const F=(size,minPx=13)=>Math.max(size,minPx/S);   // taille de texte (monde) jamais trop petite à l'écran

/* ---------- Thèmes des usines (une nouvelle à chaque « nouvelle usine ») ---------- */
const THEMES=[
 {en:'Pond Factory',fr:'Usine de l\'étang',wall:'#cde9f2',wall2:'#b9dfec',floor:'#9a6a45',sky:['#7fd3ff','#dff6ff'],ground:'#6cc46a'},
 {en:'Beach Factory',fr:'Usine de la plage',wall:'#fbe7c6',wall2:'#f5d9a8',floor:'#b5794a',sky:['#5ec8ff','#fff1cf'],ground:'#f3d38a'},
 {en:'Snow Factory',fr:'Usine des neiges',wall:'#e7eefc',wall2:'#d4e0f7',floor:'#7d6a8a',sky:['#9ab8e8','#f2f6ff'],ground:'#f4f8ff'},
 {en:'Candy Factory',fr:'Usine bonbon',wall:'#ffe0f0',wall2:'#ffcde6',floor:'#c96a8a',sky:['#ff9ad0','#ffe9f6'],ground:'#ffb3d9'},
 {en:'Space Factory',fr:'Usine spatiale',wall:'#d9d2ff',wall2:'#c6bcff',floor:'#5b4a8a',sky:['#1b1446','#5b3fa8'],ground:'#8a7ac0'}];

/* ---------- Économie ---------- */
const MS=[10,25,50,100,150,200,300,400,500,750,1000];
const mult=L=>{let m=1;for(const v of MS)if(L>=v)m*=2;return m;};
const nextMS=L=>MS.find(v=>v>L)||null;
const lineV=i=>2*Math.pow(9,i);                         // valeur d'un cycle au niveau 1
const lineOut=(i,L)=>lineV(i)*L*mult(L)*featherMul();
const lineUp=(i,L)=>8*Math.pow(10,i)*Math.pow(1.13,L-1);  // prix pour passer de L à L+1
const lineBuild=i=>i===0?0:150*Math.pow(30,i-1);
const lineMgr=i=>i===0?40:lineBuild(i)*0.6;
const CYCLE=3;
const elCap=L=>10*L*Math.pow(1.12,L-1);
const elSpeed=L=>Math.min(1800,300*(1+0.08*(L-1)));
const elUp=L=>20*Math.pow(1.17,L-1);
const trCap=L=>12*L*Math.pow(1.12,L-1);
const trSpeed=L=>Math.min(1500,260*(1+0.07*(L-1)));
const trUp=L=>25*Math.pow(1.17,L-1);
const EL_MGR=100,TR_MGR=150;
const featherMul=()=>1+0.1*(G.feathers||0);
const boostMul=()=>G.boostT>0?2:1;
const prestigeGain=()=>Math.floor(Math.pow(G.total/1e7,0.4));
function costN(base,growth,L,n){if(n===1)return base(L);let s=0;for(let k=0;k<n;k++)s+=base(L+k);return s;}
function maxBuy(base,L,cash){let n=0,s=0;while(n<500){const c=base(L+n);if(s+c>cash)break;s+=c;n++;}return [n,s];}

/* ---------- État ---------- */
let G={};
function freshFactory(feathers=0,fac=0){return {cash:30,total:0,lines:[{L:1,mgr:false,prog:0,run:false,stock:0,built:true}],
 elev:{L:1,mgr:false,y:0,st:'idle',load:0,fl:0,t:0},truck:{L:1,mgr:false,x:0,st:'idle',load:0,t:0},dock:0,
 feathers,fac,goal:0,boostT:0,boostCd:0,stats:{cycles:0,lifts:0,trips:0},buy:1,theme:fac%THEMES.length,goldT:30,lastSave:Date.now()};}
const floorTop=i=>TOP+i*FH;
const DOCK_X=196,CAB_TOP=196;
const cabY=i=>i<0?CAB_TOP:floorTop(i)+78;

/* ---------- Sauvegarde ---------- */
function save(){G.lastSave=Date.now();const o={...G};delete o.belt;delete o.fx;delete o.gold;store.set('qw_save',o);}
function load(){const o=store.get('qw_save',null);if(o&&o.lines){G=Object.assign(freshFactory(),o);G.elev.st='idle';G.elev.y=CAB_TOP;G.elev.load=G.elev.load||0;G.truck.st='idle';G.truck.x=DOCK_X;G.lines.forEach(l=>{l.run=l.run&&l.mgr;});return true;}G=freshFactory();return false;}

/* ---------- Gains hors ligne : ce que l'usine automatisée produit pendant l'absence ---------- */
function autoRate(){if(!G.elev.mgr||!G.truck.mgr)return 0;let prod=0;G.lines.forEach((l,i)=>{if(l.built&&l.mgr)prod+=lineOut(i,l.L)/CYCLE;});
 const n=G.lines.filter(l=>l.built).length,dist=cabY(n-1)-CAB_TOP,elT=2*dist/elSpeed(G.elev.L)+0.35*n+0.4,trT=0.6+2*700/trSpeed(G.truck.L);
 return Math.min(prod,elCap(G.elev.L)/elT,trCap(G.truck.L)/trT);}
function offlineEarn(){const away=(Date.now()-(G.lastSave||Date.now()))/1000;if(away<60)return null;const t=Math.min(away,3*3600),r=autoRate();if(r<=0)return null;return {away,earn:r*t};}

/* ---------- Simulation ---------- */
G.belt=[];
function tapLine(i){const l=G.lines[i];if(!l||!l.built)return;if(!l.run){l.run=true;l.prog=0;sfx.tap();}else{l.prog=Math.min(0.98,l.prog+0.12);sfx.tap();}l.squash=1;}
function tapElev(){if(G.elev.st==='idle'){G.elev.go=true;sfx.tap();}}
function tapTruck(){if(G.truck.st==='idle'){G.truck.go=true;sfx.tap();}}
function update(dt){G.boostT=Math.max(0,G.boostT-dt);G.boostCd=Math.max(0,G.boostCd-dt);
 // chaînes de canards
 G.lines.forEach((l,i)=>{if(!l.built)return;l.squash=Math.max(0,(l.squash||0)-dt*4);
  if(!l.run&&l.mgr){l.run=true;l.prog=0;}
  if(l.run){l.prog+=dt/CYCLE;if(l.prog>=1){l.prog=0;l.run=l.mgr;G.stats.cycles++;const v=lineOut(i,l.L);G.belt.push({i,x:186,v,t:Math.random()*6});if(onScreen(floorTop(i)))sfx.squeak();}}});
 for(const d of G.belt){d.x+=150*dt;d.t+=dt;if(d.x>=452){G.lines[d.i].stock+=d.v;d.done=true;}}
 G.belt=G.belt.filter(d=>!d.done);
 // ascenseur
 const E=G.elev,n=G.lines.filter(l=>l.built).length,sp=elSpeed(E.L)*(G.boostT>0?1.5:1);
 if(E.st==='idle'){E.y=CAB_TOP;if(E.mgr||E.go){E.go=false;E.st='down';E.fl=0;}}
 else if(E.st==='down'){const ty=cabY(E.fl);E.y=Math.min(ty,E.y+sp*dt);if(E.y>=ty){E.st='load';E.t=0.35;}}
 else if(E.st==='load'){E.t-=dt;if(E.t<=0){const l=G.lines[E.fl],take=Math.min(l.stock,elCap(E.L)-E.load);l.stock-=take;E.load+=take;if(take>0&&onScreen(E.y))sfx.lift();
   if(E.fl+1<n&&E.load<elCap(E.L)-1e-9){E.fl++;E.st='down';}else E.st='up';}}
 else if(E.st==='up'){E.y=Math.max(CAB_TOP,E.y-sp*dt);if(E.y<=CAB_TOP){E.st='unload';E.t=0.4;}}
 else if(E.st==='unload'){E.t-=dt;if(E.t<=0){G.dock+=E.load;E.load=0;E.st='idle';G.stats.lifts++;}}
 // camion
 const T=G.truck,ts=trSpeed(T.L)*(G.boostT>0?1.5:1);
 if(T.st==='idle'){T.x=DOCK_X;if((T.mgr||T.go)&&G.dock>0){T.go=false;T.st='load';T.t=0.6;}else if(T.go&&G.dock<=0){T.go=false;toast(FR?'Le quai est vide : envoie d\'abord l\'ascenseur':'The dock is empty: send the elevator first');}}
 else if(T.st==='load'){T.t-=dt;if(T.t<=0){const take=Math.min(G.dock,trCap(T.L));G.dock-=take;T.load=take;T.st='out';sfx.truck();}}
 else if(T.st==='out'){T.x-=ts*dt;if(T.x<=DOCK_X-700){const earn=T.load*boostMul();G.cash+=earn;G.total+=earn;G.life=(G.life||0)+earn;T.load=0;T.st='back';G.stats.trips++;sfx.cash();addFx(-60,250,'+'+money(earn),'#3fae3f');earnLog.push([perfNow(),earn]);}}
 else if(T.st==='back'){T.x+=ts*dt;if(T.x>=DOCK_X){T.x=DOCK_X;T.st='idle';}}
 // canard doré
 G.goldT-=dt;if(G.goldT<=0&&!G.gold){G.gold={x:-80,y:rand(0.25,0.6),t:0,dir:1};G.goldT=rand(50,90);}
 if(G.gold){G.gold.t+=dt;G.gold.x+=dt*0.12;if(G.gold.x>1.1)G.gold=null;}
 for(const f of G.fx||[])f.t+=dt;if(G.fx)G.fx=G.fx.filter(f=>f.t<1.2);
}
const perfNow=()=>performance.now()/1000;
const earnLog=[];
function incomeRate(){const now=perfNow();while(earnLog.length&&earnLog[0][0]<now-20)earnLog.shift();const s=earnLog.reduce((a,b)=>a+b[1],0);return Math.max(s/20,autoRate()*boostMul());}
function addFx(x,y,txt,col){(G.fx=G.fx||[]).push({x,y,txt,col,t:0});}

/* ---------- Achats ---------- */
function buyCount(base,L){if(G.buy==='max'){const [n,s]=maxBuy(base,L,G.cash);return [Math.max(1,n),n?s:base(L)];}const n=G.buy;let s=0;for(let k=0;k<n;k++)s+=base(L+k);return [n,s];}
function upLine(i){const l=G.lines[i],[n,c]=buyCount(L=>lineUp(i,L),l.L);if(G.cash<c){sfx.click();return;}const before=mult(l.L);G.cash-=c;l.L+=n;sfx.buy();if(mult(l.L)>before){sfx.big();toast((FR?'Production x2 ! ':'Production x2! ')+DUCKS[i][LANG]);cg.happy();}}
function upElev(){const [n,c]=buyCount(elUp,G.elev.L);if(G.cash<c)return;G.cash-=c;G.elev.L+=n;sfx.buy();}
function upTruck(){const [n,c]=buyCount(trUp,G.truck.L);if(G.cash<c)return;G.cash-=c;G.truck.L+=n;sfx.buy();}
function build(i){const c=lineBuild(i);if(G.cash<c)return;G.cash-=c;G.lines[i]={L:1,mgr:false,prog:0,run:false,stock:0,built:true};sfx.big();toast((FR?'Nouvelle chaîne : ':'New line: ')+DUCKS[i][LANG]+' !');cg.happy();focusFloor(i);}
function hire(kind,i){let c=kind==='line'?lineMgr(i):kind==='elev'?EL_MGR:TR_MGR;if(G.cash<c)return;G.cash-=c;if(kind==='line')G.lines[i].mgr=true;else if(kind==='elev')G.elev.mgr=true;else G.truck.mgr=true;sfx.big();toast(FR?'Manager embauché : ça tourne tout seul !':'Manager hired: it runs by itself now!');}

/* ---------- Objectifs (toujours un but clair) ---------- */
function goalsList(){const L=[
 {t:()=>FR?`${TAP} la machine à canards`:`${TAP} the duck machine`,p:()=>Math.min(1,G.stats.cycles),hand:'m0',rw:10},
 {t:()=>FR?`${TAP} l'ascenseur pour monter les canards`:`${TAP} the elevator to bring ducks up`,p:()=>Math.min(1,G.stats.lifts),hand:'el',rw:10},
 {t:()=>FR?`${TAP} le camion pour vendre les canards`:`${TAP} the truck to sell the ducks`,p:()=>Math.min(1,G.stats.trips),hand:'tr',rw:20},
 {t:()=>FR?'Améliore la chaîne classique au niv. 5':'Upgrade the Classic line to Lv 5',p:()=>Math.min(1,(G.lines[0].L-1)/4),hand:'u0',rw:30},
 {t:()=>FR?'Embauche un manager pour la chaîne classique':'Hire a manager for the Classic line',p:()=>+G.lines[0].mgr,hand:'h0',rw:40},
 {t:()=>FR?'Embauche le manager de l\'ascenseur':'Hire the elevator manager',p:()=>+G.elev.mgr,hand:'he',rw:60},
 {t:()=>FR?'Embauche le manager du camion':'Hire the truck manager',p:()=>+G.truck.mgr,hand:'ht',rw:80},
 {t:()=>FR?'Construis la chaîne de canards pirates':'Build the Pirate Duck line',p:()=>G.lines[1]?1:Math.min(0.99,G.cash/lineBuild(1)),hand:'b1',rw:150},
 {t:()=>FR?'Chaîne classique au niv. 10 (production x2)':'Classic line to Lv 10 (production x2)',p:()=>Math.min(1,(G.lines[0].L-1)/9),hand:'u0',rw:200},
 {t:()=>FR?'Ascenseur au niv. 5':'Elevator to Lv 5',p:()=>Math.min(1,(G.elev.L-1)/4),hand:'ue',rw:250},
 {t:()=>FR?'Camion au niv. 5':'Truck to Lv 5',p:()=>Math.min(1,(G.truck.L-1)/4),hand:'ut',rw:300},
 {t:()=>FR?'Embauche un manager pour les canards pirates':'Hire a manager for the Pirate line',p:()=>G.lines[1]&&G.lines[1].mgr?1:0,hand:'h1',rw:400}];
 for(let i=2;i<NL;i++){const k=i;L.push(
  {t:()=>(FR?`Chaîne ${DUCKS[k-1].fr} au niv. 25`:`${DUCKS[k-1].en} line to Lv 25`),p:()=>G.lines[k-1]?Math.min(1,(G.lines[k-1].L-1)/24):0,hand:'u'+(k-1),rw:()=>lineBuild(k)*0.15},
  {t:()=>(FR?`Ascenseur et camion au niv. ${5+k*6}`:`Elevator and truck to Lv ${5+k*6}`),p:()=>Math.min(1,(Math.min(G.elev.L,G.truck.L)-1)/(4+k*6)),hand:'ue',rw:()=>lineBuild(k)*0.15},
  {t:()=>(FR?`Construis la chaîne ${DUCKS[k].fr}`:`Build the ${DUCKS[k].en} line`),p:()=>G.lines[k]?1:Math.min(0.99,G.cash/lineBuild(k)),hand:'b'+k,rw:()=>lineBuild(k)*0.3},
  {t:()=>(FR?`Embauche un manager : ${DUCKS[k].fr}`:`Hire a manager: ${DUCKS[k].en}`),p:()=>G.lines[k]&&G.lines[k].mgr?1:0,hand:'h'+k,rw:()=>lineBuild(k)*0.3});
  if(k===4)L.push({t:()=>FR?'Ouvre une nouvelle usine (plumes d\'or)':'Open a new factory (golden feathers)',p:()=>G.fac>(G.prFac||0)?1:Math.min(0.99,prestigeGain()/5),hand:'pr',rw:0});}
 L.push({t:()=>FR?'Toutes les chaînes au niv. 100':'All lines to Lv 100',p:()=>G.lines.reduce((a,l)=>a+Math.min(1,l.L/100),0)/NL,rw:()=>1e30});
 return L;}
let GOALS=null;
function goal(){GOALS=GOALS||goalsList();return GOALS[Math.min(G.goal,GOALS.length-1)];}
function claimGoal(){const g=goal();if(g.p()<1)return;const r=typeof g.rw==='function'?g.rw():g.rw;G.cash+=r;G.total+=r;G.goal++;sfx.big();if(r)addFx(360,camY+80/S,'+'+money(r),'#e8a917');save();}

/* ---------- Caméra (défilement vertical) ---------- */
let camY=0,camV=0;
const viewH=()=>CH/S;
const minCam=()=>-TOPPAD/S-(WIDE?10:0);
const maxCam=()=>Math.max(minCam(),TOP+Math.min(NL,builtCount()+1)*FH+30-viewH()+(BOTPAD+20)/S);
const builtCount=()=>G.lines?G.lines.filter(l=>l&&l.built).length:1;
function clampCam(){camY=clamp(camY,minCam(),maxCam());}
function focusFloor(i){camTarget=clamp(floorTop(i)-viewH()*0.3,minCam(),maxCam());}
let camTarget=null;
const onScreen=y=>y>camY-FH&&y<camY+viewH()+40;

/* ---------- Dessin ---------- */
let hits=[];
function hit(x,y,w,h,fn,id){hits.push({x:OX+x*S,y:(y-camY)*S,w:w*S,h:h*S,fn,id});}
const TH=()=>THEMES[G.theme||0];
function txt(s,x,y,size,col='#2a1d14',al='center',wt=700,stroke){ctx.font=`${wt} ${size}px Fredoka,sans-serif`;ctx.textAlign=al;ctx.textBaseline='middle';if(stroke){ctx.lineWidth=size*0.22;ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.strokeText(s,x,y);}ctx.fillStyle=col;ctx.fillText(s,x,y);}
function button(x,y,w,h,label,sub,ok,fn,col='#ffb030',id){const dk=ok?shade(col,-0.35):'#8a8f99';rr(ctx,x,y+5,w,h,14,dk);rr(ctx,x,y,w,h,14,ok?col:'#c3c7cf',ok?shade(col,-0.45):'#8a8f99',3);
 if(sub){txt(label,x+w/2,y+h*0.32,F(h*0.3),'#2a1d14');txt(sub,x+w/2,y+h*0.7,F(h*0.3),ok?'#2a1d14':'#5a5f69');}else txt(label,x+w/2,y+h/2,F(h*0.4),'#2a1d14');hit(x,y,w,h+5,fn,id);}

function draw(t){ctx.setTransform(DPR,0,0,DPR,0,0);hits=[];const th=TH();
 // fond hors de l'usine (côtés en paysage)
 const bg=ctx.createLinearGradient(0,0,0,CH);bg.addColorStop(0,th.sky[0]);bg.addColorStop(1,shade(th.wall,-0.35));ctx.fillStyle=bg;ctx.fillRect(0,0,CW,CH);
 ctx.save();ctx.translate(OX,-camY*S);ctx.scale(S,S);
 drawTop(t,th);
 const n=builtCount();
 // cage d'ascenseur sur toute la hauteur
 for(let i=0;i<Math.min(NL,n+1);i++)drawFloor(i,t,th);
 drawShaft(ctx,578,170,TOP-170+n*FH-20);
 drawCabin(ctx,578,G.elev.y,G.elev.load,elCap(G.elev.L),t,0,G.elev.st==='down'||G.elev.st==='up');
 hit(578,G.elev.y,130,96,tapElev,'el');
 if(!G.elev.mgr&&G.elev.st==='idle'&&G.goal>=1)bubble(643,G.elev.y-16,TAP+'!',t);
 // effets (+$)
 for(const f of G.fx||[]){ctx.globalAlpha=1-f.t/1.2;txt(f.txt,f.x<0?DOCK_X-120:f.x,f.y-f.t*50,F(28),f.col,'center',700,'#fff');ctx.globalAlpha=1;}
 // main du tutoriel
 drawHand(t);
 ctx.restore();
 // canard doré (en coordonnées écran)
 if(G.gold){const gx=G.gold.x*CW,gy=G.gold.y*CH+Math.sin(G.gold.t*3)*14,s=Math.max(46,60*S);
  ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(gx,gy,0,gx,gy,s*1.2);gr.addColorStop(0,'rgba(255,220,90,.6)');gr.addColorStop(1,'rgba(255,220,90,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(gx,gy,s*1.2,0,7);ctx.fill();ctx.restore();
  drawDuck(ctx,gx,gy,s,9,{rot:Math.sin(G.gold.t*4)*0.15});for(const s2 of [-1,1]){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(gx-s*0.15,gy-s*0.15+s2*0,s*0.32,s*0.14,s2*0.5-0.3+Math.sin(G.gold.t*20)*0.4,0,7);ctx.fill();}
  hits.push({x:gx-s*0.8,y:gy-s*0.8,w:s*1.6,h:s*1.6,fn:catchGold,id:'gold'});}
}
function bubble(x,y,s,t){const b=Math.sin(t*6)*4;ctx.save();ctx.translate(x,y+b);const w=Math.max(70,s.length*16);rr(ctx,-w/2,-26,w,40,14,'#fff','#2a1d14',3);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-8,13);ctx.lineTo(0,24);ctx.lineTo(8,13);ctx.fill();txt(s,0,-6,F(22),'#e8344b');ctx.restore();}

function drawTop(t,th){// ciel
 const sk=ctx.createLinearGradient(0,-40,0,250);sk.addColorStop(0,th.sky[0]);sk.addColorStop(1,th.sky[1]);ctx.fillStyle=sk;ctx.fillRect(-400,-400,WW+800,650);
 if(G.theme===4){ctx.fillStyle='#fff';for(let i=0;i<40;i++){ctx.globalAlpha=0.5+0.5*Math.sin(t*2+i);ctx.fillRect((i*137)%1500-400,(i*71)%240-20,3,3);}ctx.globalAlpha=1;}
 else{ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.arc(640,40,34,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<4;i++){const cx=((t*12+i*330)%1500)-400,cy=30+i*28;ctx.beginPath();ctx.arc(cx,cy,24,0,7);ctx.arc(cx+28,cy-10,30,0,7);ctx.arc(cx+60,cy,22,0,7);ctx.fill();}}
 // sol et route
 ctx.fillStyle=th.ground;ctx.fillRect(-400,236,WW+800,30);ctx.fillStyle='#4a4f5c';ctx.fillRect(-400,266,WW+800,64);ctx.fillStyle='#fff';for(let x=-400;x<WW+400;x+=60)ctx.fillRect(x,296,30,5);
 // décor du thème, de chaque côté
 for(const x of [-250,-110,150,760,880])deco(x,236,G.theme||0,t);
 // bâtiment du quai
 rr(ctx,250,70,300,200,10,'#d9735a','#7a3424',4);ctx.fillStyle='rgba(122,52,36,.35)';for(let y=82;y<270;y+=18)for(let x=(y/18%2)*20+254;x<546;x+=40)ctx.fillRect(x,y,34,3);
 rr(ctx,268,40,264,52,14,'#ffd23f','#7a4a10',4);txt('QUACKWORKS',400,67,F(32),'#7a3424');
 // porte du quai avec la pile de canards
 rr(ctx,300,130,200,140,8,'#3a2a24');const dn=Math.min(14,Math.ceil(G.dock>0?Math.log10(G.dock+1)*3:0));
 for(let i=0;i<dn;i++){const px=320+(i*37)%170,py=250-Math.floor(i/5)*24;drawDuck(ctx,px,py,32,0,{flip:i%2===1});}
 txt(money(G.dock),400,112,F(22),'#fff','center',700,'#3a2a24');
 // camion
 const T=G.truck,mv=T.st==='out'||T.st==='back';drawTruck(ctx,T.x,256,t,mv,T.load>0?1:0,T.st==='out');hit(T.x-110,180,230,110,tapTruck,'tr');
 if(!T.mgr&&T.st==='idle'&&G.goal>=2)bubble(T.x+70,166,TAP+'!',t);
 // boutons : camion (gauche) et ascenseur (droite)
 const [tn,tc]=buyCount(trUp,T.L);button(10,84,220,62,(FR?'Camion niv. ':'Truck Lv ')+T.L,'⬆ '+money(tc)+(tn>1?' (x'+tn+')':''),G.cash>=tc,upTruck,'#ffb030','ut');
 txt((FR?'Charge ':'Load ')+money(trCap(T.L)),120,69,F(18),'#2a1d14','center',600,'rgba(255,255,255,.8)');
 if(!T.mgr)button(10,4,220,50,(FR?'Manager ':'Manager ')+money(TR_MGR),null,G.cash>=TR_MGR,()=>hire('truck'),'#7dd3ff','ht');else drawManager(ctx,40,214,40,t,'#ff6b6b');
 const E=G.elev,[en,ec]=buyCount(elUp,E.L);button(560,84,156,62,(FR?'Ascenseur ':'Elevator ')+E.L,'⬆ '+money(ec)+(en>1?' x'+en:''),G.cash>=ec,upElev,'#ffb030','ue');
 txt((FR?'Charge ':'Load ')+money(elCap(E.L)),638,69,F(18),'#2a1d14','center',600,'rgba(255,255,255,.8)');
 if(!E.mgr)button(560,4,156,50,'Manager '+money(EL_MGR),null,G.cash>=EL_MGR,()=>hire('elev'),'#7dd3ff','he');else drawManager(ctx,560,218,38,t,'#7d5cff');
 // toit de l'usine
 ctx.fillStyle=shade(th.wall,-0.4);ctx.fillRect(-10,TOP-14,WW+20,16);}

function deco(x,y,k,t){const g=ctx;g.save();g.translate(x,y);
 if(k===0){g.fillStyle='#4fae4c';for(const [dx,h] of [[-14,46],[0,62],[14,40]]){g.beginPath();g.ellipse(dx,-h/2,7,h/2,dx*0.02,0,7);g.fill();}g.fillStyle='#7a4a2a';g.fillRect(-2,-70,5,26);g.beginPath();g.ellipse(0,-74,5,10,0,0,7);g.fill();}
 else if(k===1){g.strokeStyle='#8a5a32';g.lineWidth=9;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,-50,-4,-100);g.stroke();g.fillStyle='#3fae5a';for(let a=0;a<5;a++){g.save();g.translate(-4,-100);g.rotate(-2.6+a*0.55+Math.sin(t+a)*0.04);g.beginPath();g.ellipse(26,0,28,8,0,0,7);g.fill();g.restore();}}
 else if(k===2){g.fillStyle='#2f6e4f';for(let j=0;j<3;j++){g.beginPath();g.moveTo(-34+j*6,-20-j*28);g.lineTo(34-j*6,-20-j*28);g.lineTo(0,-62-j*28);g.fill();}g.fillStyle='#fff';for(let j=0;j<3;j++){g.beginPath();g.moveTo(-16+j*3,-48-j*28);g.lineTo(16-j*3,-48-j*28);g.lineTo(0,-62-j*28);g.fill();}g.fillStyle='#6a4a2a';g.fillRect(-5,-20,10,20);}
 else if(k===3){g.fillStyle='#fff';g.fillRect(-3,-70,6,70);const c=['#ff5fa8','#ffd23f','#7dd3ff'][(x>>4&3)%3];g.fillStyle=c;g.beginPath();g.arc(0,-84,24,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();for(let a=0;a<12;a+=0.2)g.lineTo(Math.cos(a)*a*1.9,-84+Math.sin(a)*a*1.9);g.stroke();}
 else{g.fillStyle='#c99aff';g.beginPath();g.arc(0,-150,22,0,7);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=4;g.beginPath();g.ellipse(0,-150,38,9,-0.3,0,7);g.stroke();g.fillStyle='#b8b0d8';g.beginPath();g.moveTo(-20,0);g.lineTo(0,-44);g.lineTo(20,0);g.fill();g.fillStyle='#ff6b6b';g.beginPath();g.arc(0,-44,5+Math.sin(t*4),0,7);g.fill();}
 g.restore();}

function drawFloor(i,t,th){const y=floorTop(i),l=G.lines[i];
 ctx.fillStyle=i%2?th.wall2:th.wall;ctx.fillRect(0,y,WW,FH);
 ctx.fillStyle='rgba(255,255,255,.25)';for(let x=0;x<WW;x+=48)ctx.fillRect(x,y,20,FH-24);
 ctx.fillStyle=th.floor;ctx.fillRect(0,y+FH-24,WW,24);ctx.fillStyle=shade(th.floor,-0.25);ctx.fillRect(0,y+FH-24,WW,4);
 // numéro d'étage
 if(!l||!l.built){// étage à construire
  const c=lineBuild(i),ok=G.cash>=c;ctx.fillStyle='rgba(40,30,60,.25)';ctx.fillRect(0,y,WW,FH);
  ctx.setLineDash([12,10]);ctx.strokeStyle='rgba(60,40,30,.5)';ctx.lineWidth=4;ctx.strokeRect(20,y+16,530,FH-48);ctx.setLineDash([]);
  drawDuck(ctx,90,y+108,90,i,{});ctx.fillStyle='rgba(255,255,255,.0)';
  txt(DUCKS[i][LANG],330,y+56,F(30),'#2a1d14','center',700,'rgba(255,255,255,.8)');
  button(180,y+86,300,72,(FR?'Construire':'Build'),money(c),ok,()=>build(i),'#7dff6a','b'+i);return;}
 // machine
 const sq=l.squash||0;ctx.save();ctx.translate(100,y+190);ctx.scale(1+sq*0.08,1-sq*0.1);ctx.translate(-100,-(y+190));drawMachine(ctx,20,y+40,i,t,{busy:l.run,p:l.run?l.prog:0});ctx.restore();
 hit(20,y+30,170,160,()=>tapLine(i),'m'+i);
 if(!l.run&&!l.mgr)bubble(100,y+30,TAP+'!',t);
 // tapis + canards dessus
 drawBelt(ctx,190,y+130,262,t,true);
 for(const d of G.belt)if(d.i===i)drawDuck(ctx,d.x,y+118+Math.sin(d.t*10)*1.5,40,i,{rot:Math.sin(d.t*8)*0.08});
 // bac
 const fill=l.stock>0?Math.min(1,0.15+Math.log10(1+l.stock/lineOut(i,l.L))*0.5):0;drawBin(ctx,452,y+92,i,fill,t);
 txt(money(l.stock),500,y+82,F(20),'#2a1d14','center',700,'rgba(255,255,255,.85)');
 // bouton d'amélioration
 const [un,uc]=buyCount(L=>lineUp(i,L),l.L),nm=nextMS(l.L);
 button(196,y+14,250,66,DUCKS[i][LANG]+' · '+(FR?'niv. ':'Lv ')+l.L,'⬆ '+money(uc)+(un>1?' (x'+un+')':''),G.cash>=uc,()=>upLine(i),'#ffb030','u'+i);
 // jalon : prochain x2
 if(nm){const prev=[...MS].reverse().find(v=>v<=l.L)||1,k=(l.L-prev)/(nm-prev);rr(ctx,206,y+86,230,12,6,'rgba(0,0,0,.2)');rr(ctx,206,y+86,Math.max(12,230*k),12,6,'#7dff6a');txt('x2 @ '+nm,321,y+110,F(15),'#2a1d14','center',600);}
 txt('⏱ '+money(lineOut(i,l.L))+' / '+CYCLE+'s',330,y+170,F(18),'#2a1d14','left',700,'rgba(255,255,255,.85)');
 // manager
 if(l.mgr)drawManager(ctx,214,y+170,40,t+i,['#3a6dff','#e8344b','#2fae5a','#ff9d3d','#7d5cff'][i%5]);
 else button(196,y+150,120,36,'👔 '+money(lineMgr(i)),null,G.cash>=lineMgr(i),()=>hire('line',i),'#7dd3ff','h'+i);}

/* main animée qui montre quoi faire (premiers objectifs) */
function handTarget(){const g=goal();if(!g||!g.hand||G.goal>8)return null;const h=hits.find(o=>o.id===g.hand);return h||null;}
function drawHand(t){const h=handTarget();if(!h)return;const x=(h.x-OX)/S+h.w/S*0.5,y=h.y/S+camY+h.h/S*0.6,b=Math.abs(Math.sin(t*4))*14;
 ctx.save();ctx.translate(x+10,y+10+b);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(-10,-10,18+b,0,7);ctx.globalAlpha=1-b/14*0.6;ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#fff';ctx.strokeStyle='#2a1d14';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(-2,-14);ctx.lineTo(4,10);ctx.lineTo(22,8);ctx.lineTo(26,30);ctx.lineTo(4,40);ctx.lineTo(-10,24);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}

function catchGold(){if(!G.gold)return;const gx=G.gold.x;G.gold=null;sfx.gold();cg.happy();
 if(Math.random()<0.5&&G.boostT<=0){G.boostT=60;toast(FR?'Canard doré : production x2 pendant 60 s !':'Golden duck: x2 income for 60 s!');}
 else{const r=Math.max(50,incomeRate()*45);G.cash+=r;G.total+=r;toast((FR?'Canard doré : +':'Golden duck: +')+money(r));}}
