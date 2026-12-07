'use strict';
/* Quackworks Tycoon : interface, contrôles, boucle principale */
const on=(id,f)=>$(id).addEventListener('click',e=>{e.stopPropagation();AU.init();sfx.click();f(e);});
const setT=(id,s)=>{$(id).textContent=s;};
const T2=FR?{
 rate:r=>`+${money(r)}/s`,buy:'acheter',boost:'boost',fac:'usine',claim:'Prendre',goal:n=>`Objectif ${n}`,goalDone:'Prendre',
 oTitle:'Bon retour !',oText:t=>`Tes managers ont travaillé pendant ${t}. Tes canards ont rapporté :`,oTake:'Récupérer',oDbl:'▶ x2 (pub)',
 fTitle:'Nouvelle usine',fText:'Vends cette usine et repars de zéro dans un nouveau décor. Tu gagnes des plumes d\'or : chaque plume donne +10 % de production, pour toujours.',
 fGain:n=>`+${n} plumes d'or`,fNote:'Il faut au moins 1 plume (environ $10M gagnés dans cette usine).',fNote2:t=>`Prochaine usine : ${t}`,fGo:'Ouvrir la nouvelle usine',back:'Retour',
 bTitle:'Heure de pointe',bText:'Tout va 2 fois plus vite et rapporte 2 fois plus pendant 2 minutes. Gratuit toutes les 10 minutes.',bGo:'Lancer le boost',bAd:'▶ Boost 4 min (pub)',bWait:t=>`Prêt dans ${t}`,
 boostOn:t=>`x2 : ${t}`}:{
 rate:r=>`+${money(r)}/s`,buy:'buy',boost:'boost',fac:'factory',claim:'Claim',goal:n=>`Goal ${n}`,goalDone:'Claim',
 oTitle:'Welcome back!',oText:t=>`Your managers kept working for ${t}. Your ducks earned:`,oTake:'Collect',oDbl:'▶ x2 (ad)',
 fTitle:'New factory',fText:'Sell this factory and start over in a brand new place. You earn golden feathers: each feather gives +10% production, forever.',
 fGain:n=>`+${n} golden feathers`,fNote:'You need at least 1 feather (about $10M earned in this factory).',fNote2:t=>`Next factory: ${t}`,fGo:'Open the new factory',back:'Back',
 bTitle:'Rush hour',bText:'Everything runs faster and earns double for 2 minutes. Free every 10 minutes.',bGo:'Start the boost',bAd:'▶ 4 min boost (ad)',bWait:t=>`Ready in ${t}`,
 boostOn:t=>`x2: ${t}`};

/* ---------- Barre du haut, objectifs, boutons ---------- */
function hud(){setT('cash',fmt(G.cash));setT('rate',T2.rate(incomeRate()));
 $('fea').classList.toggle('hide',!G.feathers);setT('fea','🪶 '+G.feathers+'  (+'+G.feathers*10+'%)');
 setT('buyN',G.buy==='max'?'MAX':'x'+G.buy);setT('buyL',T2.buy);
 setT('boostL',G.boostT>0?fmtTime(G.boostT):G.boostCd>0?fmtTime(G.boostCd):T2.boost);$('boostB').classList.toggle('on',G.boostT>0||G.boostCd<=0);
 setT('facL',T2.fac);$('facB').classList.toggle('hide',G.total<1e6&&!G.fac);$('facB').classList.toggle('on',prestigeGain()>=1);
 const g=goal(),p=Math.max(0,Math.min(1,g.p()));setT('gNum',T2.goal(G.goal+1));setT('gText',g.t());$('gBar').style.width=p*100+'%';
 const r=typeof g.rw==='function'?g.rw():g.rw;$('gClaim').textContent=r>0&&r<1e29?T2.claim+' '+money(r):T2.claim;$('gClaim').disabled=p<1;$('gClaim').classList.toggle('pulse',p>=1);$('gClaim').classList.toggle('hide',r>=1e29);if(!WIDE)pads();}
on('gClaim',claimGoal);
on('buyB',()=>{G.buy=G.buy===1?10:G.buy===10?'max':1;hud();});

/* ---------- Boost ---------- */
on('boostB',()=>{if(G.boostT>0)return;setT('bTitle',T2.bTitle);setT('bText',T2.bText);setT('bGo',G.boostCd>0?T2.bWait(fmtTime(G.boostCd)):T2.bGo);$('bGo').disabled=G.boostCd>0;setT('bAd',T2.bAd);setT('bBack',T2.back);
 $('bAd').classList.toggle('hide',!cg.adsOk());openP('boostP');});
on('bGo',()=>{if(G.boostCd>0)return;G.boostT=120;G.boostCd=600;sfx.gold();closeP();});
on('bAd',()=>cg.ad('rewarded',ok=>{if(ok){G.boostT=Math.max(G.boostT,0)+240;sfx.gold();}closeP();}));
on('bBack',closeP);

/* ---------- Nouvelle usine ---------- */
on('facB',()=>{const n=prestigeGain();setT('fTitle',T2.fTitle);setT('fText',T2.fText);setT('fGain',T2.fGain(n));setT('fNote',n<1?T2.fNote:T2.fNote2(THEMES[(G.fac+1)%THEMES.length][LANG]));
 setT('fGo',T2.fGo);$('fGo').disabled=n<1;setT('fBack',T2.back);openP('facP');});
on('fGo',()=>{const n=prestigeGain();if(n<1)return;const f=G.feathers+n,fac=G.fac+1;G=freshFactory(f,fac);GOALS=GOALS||goalsList();G.goal=GOALS.findIndex(g=>g.hand==='u0');G.prFac=fac;G.belt=[];G.cash=100*Math.pow(10,Math.min(3,fac-1));camY=minCam();sfx.big();cg.happy();save();closeP();toast(THEMES[G.theme][LANG]+' !');});
on('fBack',closeP);

/* ---------- Gains hors ligne ---------- */
let offEarn=0;
function showOffline(o){offEarn=o.earn;setT('oTitle',T2.oTitle);setT('oText',T2.oText(fmtTime(Math.min(o.away,3*3600))));setT('oEarn',money(o.earn));setT('oTake',T2.oTake);setT('oDbl',T2.oDbl);$('oDbl').classList.toggle('hide',!cg.adsOk());openP('offP');}
on('oTake',()=>{G.cash+=offEarn;G.total+=offEarn;sfx.cash();closeP();save();});
on('oDbl',()=>cg.ad('rewarded',ok=>{G.cash+=offEarn*(ok?2:1);G.total+=offEarn*(ok?2:1);sfx.cash();closeP();save();}));

let panel=null;
function openP(id){panel=id;$(id).classList.remove('hide');cg.stop();}
function closeP(){if(panel)$(panel).classList.add('hide');panel=null;if(started)cg.start();}

/* ---------- Langue et son ---------- */
$('langB').textContent=FR?'EN':'FR';
on('langB',()=>{save();try{localStorage.setItem('qw_lang',FR?'en':'fr');}catch(e){}location.reload();});
on('muteB',()=>{AU.muted=!AU.muted;store.set('qw_muted',AU.muted);AU.duck(false);$('muteB').style.opacity=AU.muted?0.45:1;});

/* ---------- Contrôles : clic / toucher sur l'usine, glisser ou molette pour défiler ---------- */
let drag=null,started=false;
function begin(){if(!started){started=true;cg.start();}AU.init();}
cv.addEventListener('pointerdown',e=>{begin();drag={y:e.clientY,y0:e.clientY,x0:e.clientX,cam:camY,t:performance.now(),moved:false,id:e.pointerId};camV=0;camTarget=null;try{cv.setPointerCapture(e.pointerId);}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=e.clientY-drag.y;if(Math.abs(e.clientY-drag.y0)>8)drag.moved=true;if(drag.moved){camY-=dy/S;camV=-dy/S/Math.max(1,(performance.now()-drag.t))*16;clampCam();}drag.y=e.clientY;drag.t=performance.now();});
cv.addEventListener('pointerup',e=>{if(!drag)return;if(!drag.moved){const x=e.clientX,y=e.clientY;for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h){h.fn();break;}}}drag=null;});
cv.addEventListener('pointercancel',()=>{drag=null;});
addEventListener('wheel',e=>{if(panel)return;camY+=e.deltaY/S*0.6;camTarget=null;clampCam();},{passive:true});
addEventListener('keydown',e=>{if(panel)return;begin();const st=FH*0.5;
 if(e.code==='ArrowDown'||e.code==='KeyS'){camY+=st;camTarget=null;clampCam();e.preventDefault();}
 if(e.code==='ArrowUp'||e.code==='KeyW'){camY-=st;camTarget=null;clampCam();e.preventDefault();}
 if(e.code==='Space'){e.preventDefault();const i=clamp(Math.floor((camY+viewH()*0.45-TOP)/FH),0,builtCount()-1);tapLine(i);}});
['touchend','click'].forEach(ev=>addEventListener(ev,()=>AU.init(),{passive:true}));
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();cg.stop();}else if(started&&!panel)cg.start();});
addEventListener('pagehide',save);

/* ---------- Boucle ---------- */
let last=performance.now(),hudT=0,saveT=0;
function loop(now){const dt=Math.min(0.1,(now-last)/1000);last=now;
 if(!panel)update(dt);
 if(!drag){if(camTarget!=null){camY=lerp(camY,camTarget,Math.min(1,dt*6));if(Math.abs(camY-camTarget)<1)camTarget=null;}else if(Math.abs(camV)>0.1){camY+=camV;camV*=0.92;clampCam();}}
 draw(now/1000);hudT-=dt;if(hudT<=0){hudT=0.15;hud();}saveT-=dt;if(saveT<=0){saveT=5;save();}
 requestAnimationFrame(loop);}

/* ---------- Démarrage ---------- */
function boot(){const had=load();G.belt=[];G.fx=[];GOALS=null;AU.muted=store.get('qw_muted',false);$('muteB').style.opacity=AU.muted?0.45:1;
 if(had){const o=offlineEarn();if(o&&o.earn>0)showOffline(o);}hud();pads();camY=minCam();}
resize();boot();
loadSDK(()=>{boot();if(started)cg.start();});
document.fonts&&document.fonts.load('700 20px Fredoka');
requestAnimationFrame(loop);
window.__QW={get G(){return G},set G(v){G=v},update,save,tapLine,tapElev,tapTruck,upLine,upElev,upTruck,build,hire,claimGoal,goal,hits:()=>hits,autoRate,incomeRate,fresh:freshFactory};
