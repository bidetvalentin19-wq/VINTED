'use strict';
/* Wickwood : menus, contrôles, boucle principale */
const PANELS=['title','nightsP','lvlP','pauseP','endP','shopP','giftP'];
function show(id){for(const p of PANELS)$(p).classList.toggle('hide',p!==id);document.body.classList.toggle('shopOpen',id==='shopP');
 const inGame=G.state==='play'||G.state==='level'||G.state==='paused';
 $('pauseB').classList.toggle('hide',!(G.state==='play'));$('langB').classList.toggle('hide',inGame);$('stonesTop').classList.toggle('hide',inGame);updStones();}
const updStones=()=>{$('stonesTop').textContent='◆ '+SV.stones;};
const on=(id,f)=>$(id).addEventListener('click',e=>{e.stopPropagation();AU.init();sfx.click();f(e);});
const setT=(id,s)=>{$(id).textContent=s;};

/* ---------- Titre ---------- */
let selNight=1;
function toTitle(){G={state:'title'};selNight=SV.night;setT('playB',TX.play(SV.night));show('title');checkGift();}
on('playB',()=>startGame(SV.night));
function startGame(n){startNight(n);show(null);last=performance.now();}

/* ---------- Choix de la nuit ---------- */
function renderNights(){$('nGrid').innerHTML='';for(let i=1;i<=10;i++){const b=document.createElement('button');b.className='nt'+(i===selNight?' on':'')+(NIGHTS[i-1].boss?' boss':'');b.disabled=i>SV.night;
 b.innerHTML=(NIGHTS[i-1].boss?'☾':'')+i+(i<=SV.best?'<small>★</small>':'');b.onclick=e=>{e.stopPropagation();selNight=i;sfx.click();renderNights();};$('nGrid').appendChild(b);}
 setT('nInfo',TX.nInfo(selNight));}
on('nightsB',()=>{selNight=SV.night;renderNights();show('nightsP');});
on('nGo',()=>startGame(selNight));on('nBack',()=>show('title'));

/* ---------- Montée de niveau ---------- */
function showLevel(ch){const box=$('ups');box.innerHTML='';
 ch.forEach((k,i)=>{const U=UPS[k][LANG],lv=G.up[k]!=null?G.up[k]:-1,b=document.createElement('button');b.className='upc'+(lv===0?' new':'');
  const ic=iconCanvas(k,64);b.appendChild(ic);const d=document.createElement('div');
  d.innerHTML=`<b>${esc(U[0])}</b><p>${esc(U[1])}</p>${lv>=0?`<span class="lv">${lv?esc(TX.lv(lv))+' → '+esc(TX.lv(lv+1)):''}</span>`:''}${FINE?`<span class="k"> [${i+1}]</span>`:''}`;b.appendChild(d);
  b.onclick=e=>{e.stopPropagation();choose(k);};box.appendChild(b);});
 setT('luTitle',TX.luTitle);setT('luHint',TX.luHint);show('lvlP');
 // petite pause avant de pouvoir cliquer, pour ne pas choisir par accident en jouant
 box.style.pointerEvents='none';setTimeout(()=>box.style.pointerEvents='',350);G.lvlOpen=performance.now();}
function hideLevel(){show(null);}

/* ---------- Pause ---------- */
function pause(){if(G.state!=='play')return;G.state='paused';cg.stop();
 $('pBuild').innerHTML=UP_IDS.filter(k=>G.up[k]>0).map(k=>`<li><canvas data-i="${k}" width="80" height="80" style="position:static;width:40px;height:40px"></canvas><div><b>${esc(UPS[k][LANG][0])}</b><div class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<G.up[k]?'on':''}"></i>`).join('')}</div></div></li>`).join('');
 $('pBuild').querySelectorAll('canvas').forEach(c=>{const g=c.getContext('2d');g.scale(80/64,80/64);drawIcon(g,c.dataset.i,64);});
 show('pauseP');}
function resume(){if(G.state!=='paused')return;G.state='play';cg.start();show(null);last=performance.now();}
on('pauseB',pause);on('resumeB',resume);on('quitB',()=>{cg.stop();toTitle();});

/* ---------- Fin de nuit ---------- */
function showEnd(won){setT('eTitle',won?TX.dawn:TX.lost);setT('eSub',won?TX.dawnSub(G.night):(G.endWhy==='wax'?TX.lostWax:TX.lostLan));
 setT('eKills',G.kills);setT('eKillsL',TX.kills);const tt=Math.min(G.t,G.len);setT('eTime',Math.floor(tt/60)+':'+String(Math.floor(tt%60)).padStart(2,'0'));setT('eTimeL',TX.time);
 setT('eStones','+'+G.earned);setT('eStonesL',TX.stones);
 const nx=won?Math.min(10,G.night+1):G.night;setT('nextB',won?(G.night<10?TX.next(nx):TX.next(10)):TX.retry);$('nextB').onclick=e=>{e.stopPropagation();AU.init();startGame(nx);};
 $('contB').classList.toggle('hide',won||G.cont||!cg.adsOk());
 setTimeout(()=>{show('endP');if(won&&G.night<10&&G.night+1===SV.night)toast(TX.newNight(SV.night));if(G.newSkin)toast(TX.unlockSkin);},won?300:900);}
on('contB',()=>cg.ad('rewarded',ok=>{if(ok){revive();show(null);last=performance.now();}}));
on('menuB',()=>{if(cg.adsOk())cg.ad('midgame',()=>toTitle());else toTitle();});
on('shop2B',()=>openShop());

/* ---------- Atelier ---------- */
let shopTab='up',shopBack='title';
function openShop(){shopBack=G.state==='end'?'endP':'title';renderShop();show('shopP');}
function renderShop(){setT('sTitle',TX.sTitle+'  ◆ '+SV.stones);$('tabUp').classList.toggle('on',shopTab==='up');$('tabSk').classList.toggle('on',shopTab==='sk');
 $('shopL').classList.toggle('hide',shopTab!=='up');$('skinL').classList.toggle('hide',shopTab!=='sk');
 $('shopL').innerHTML=SHOP.map((s,i)=>{const l=SV.up[i],p=SHOP_PRICE[l];return `<li><canvas data-i="${s.id}" width="80" height="80" style="position:static;width:40px;height:40px"></canvas><div><b>${esc(s[LANG][0])}</b><p>${esc(s[LANG][1])}</p><div class="pips">${[0,1,2,3,4].map(k=>`<i class="${k<l?'on':''}"></i>`).join('')}</div></div>
  <button class="btn sm" data-b="${i}" ${l>=5||SV.stones<p?'disabled':''}>${l>=5?TX.max:'◆ '+p}</button></li>`;}).join('');
 $('shopL').querySelectorAll('canvas').forEach(c=>{const g=c.getContext('2d');g.scale(80/64,80/64);drawIcon(g,c.dataset.i==='magnet'?'stones':c.dataset.i,64);});
 $('shopL').querySelectorAll('[data-b]').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.b,p=SHOP_PRICE[SV.up[i]];if(SV.stones>=p&&SV.up[i]<5){SV.stones-=p;SV.up[i]++;persist();sfx.lvl();renderShop();updStones();}});
 $('skinL').innerHTML='';SKINS.forEach((k,i)=>{const own=SV.skins.includes(i),b=document.createElement('button');b.className='sk'+(SV.skin===i?' on':'');
  const c=mk(88,112);const g=c.getContext('2d');drawWick(g,44,74,34,1.3,i,{});b.appendChild(c);
  const sm=document.createElement('small');const gift={1:2,2:4,3:6,4:8,5:10}[i];sm.textContent=own?(SV.skin===i?TX.on:k[LANG]):(gift&&SV.stones<k.price?(FR?'Nuit ':'Night ')+gift:'◆ '+k.price);if(!own)sm.className=SV.stones>=k.price?'':'lk';b.appendChild(sm);
  if(!own&&SV.stones<k.price)b.disabled=true;
  b.onclick=e=>{e.stopPropagation();if(!own){if(SV.stones<k.price)return;SV.stones-=k.price;SV.skins.push(i);sfx.lvl();}SV.skin=i;persist();renderShop();updStones();};$('skinL').appendChild(b);});}
on('shopB',openShop);on('sBack',()=>show(shopBack));
on('tabUp',()=>{shopTab='up';renderShop();});on('tabSk',()=>{shopTab='sk';renderShop();});

/* ---------- Cadeau du jour ---------- */
const GIFT=[20,30,40,50,70,90,150];
const dayNum=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*60000)/864e5);};
function checkGift(){if(SV.runs<1)return;const d=dayNum();if(SV.login.d===d)return;const s=SV.login.d===d-1?(SV.login.s%7)+1:1;G.giftS=s;
 $('gDays').innerHTML=GIFT.map((v,i)=>`<div class="${i+1<s?'got':i+1===s?'now':''}">${esc(TX.day(i+1))}<b>◆${v}</b></div>`).join('');show('giftP');}
on('gTake',()=>{const s=G.giftS||1;SV.login={d:dayNum(),s};SV.stones+=GIFT[s-1];persist();sfx.lvl();show('title');});

/* ---------- Langue et son ---------- */
$('langB').textContent=FR?'EN':'FR';
on('langB',()=>{try{localStorage.setItem('ww_lang',FR?'en':'fr');}catch(e){}location.reload();});
on('muteB',()=>{AU.muted=!AU.muted;SV.muted=AU.muted;AU.duck(false);$('muteB').style.opacity=AU.muted?0.4:1;persist();});

/* ---------- Contrôles ---------- */
const GAME_KEYS=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;AU.init();
 if(GAME_KEYS.includes(e.code))e.preventDefault();keys[e.code]=true;
 if(G.state==='play'){if(e.code==='Space'&&!e.repeat)flare();if(e.code==='KeyP')pause();}
 else if(G.state==='paused'){if(e.code==='KeyP'||e.code==='Space'||e.code==='Enter')resume();}
 else if(G.state==='level'){const i=['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].indexOf(e.code)%3;if(i>=0&&performance.now()-G.lvlOpen>350)choose(G.choices[i]);}
 else if(G.state==='title'&&!$('title').classList.contains('hide')&&(e.code==='Enter'||e.code==='Space'))startGame(SV.night);});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joy=null;mouseMove=null;});
cv.addEventListener('pointerdown',e=>{AU.init();if(G.state!=='play')return;const fb=flareBtn();
 if(Math.hypot(e.clientX-fb.x,e.clientY-fb.y)<fb.r+14){flare();return;}
 if(e.pointerType==='mouse'){mouseMove={x:e.clientX,y:e.clientY,id:e.pointerId};}
 else if(!joy||!joy.on){joy={on:true,id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};}
 try{cv.setPointerCapture(e.pointerId);}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy&&joy.on&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY;}if(mouseMove&&e.pointerId===mouseMove.id){mouseMove.x=e.clientX;mouseMove.y=e.clientY;}});
const up=e=>{if(joy&&e.pointerId===joy.id)joy=null;if(mouseMove&&e.pointerId===mouseMove.id)mouseMove=null;};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
['touchend','click'].forEach(ev=>addEventListener(ev,()=>AU.init(),{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.state==='play')pause();});
addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- Boucle ---------- */
let last=performance.now();
function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;
 if(G.state==='play')update(dt);
 else if(G.state==='end'&&G.parts){for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}G.parts=G.parts.filter(p=>p.t<p.life);if(G.dawnT>=0)G.dawnT+=dt;}
 draw(now/1000);requestAnimationFrame(loop);}

/* ---------- Démarrage ---------- */
function applyTexts(){setT('tSub',TX.sub);setT('tHint',TX.hint);setT('nightsB',TX.nights);setT('shopB',TX.shop);setT('nTitle',TX.nTitle);setT('nGo',TX.go);setT('nBack',TX.back);
 setT('pTitle',TX.pause);setT('resumeB',TX.resume);setT('quitB',TX.quit);setT('contB',TX.cont);setT('menuB',TX.menu);setT('shop2B',TX.shop);
 setT('sTitle',TX.sTitle);setT('tabUp',TX.tabUp);setT('tabSk',TX.tabSk);setT('sBack',TX.back);setT('gTitle',TX.gift);setT('gTake',TX.take);}
applyTexts();loadSave();resize();buildArt();toTitle();$('muteB').style.opacity=AU.muted?0.4:1;
loadSDK(()=>{if(G.state==='title'){loadSave();toTitle();$('muteB').style.opacity=AU.muted?0.4:1;}});
document.fonts&&document.fonts.load('700 20px Fredoka');
requestAnimationFrame(loop);
window.__WW={get G(){return G},get SV(){return SV},startNight,startGame,choose,flare,keys,update,win,lose};
