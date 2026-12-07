'use strict';
/* Wickwood : base commune (langue, SDK CrazyGames, sauvegarde, son, petits outils) */

/* ============ RÉGLAGE : publicités ============
   false pendant le « Basic Launch » de CrazyGames (les pubs y sont coupées : un bouton « pub » qui ne donne rien = jeu refusé).
   Passe à true seulement quand CrazyGames annonce le « Full Launch ». */
const ADS=false;

const $=id=>document.getElementById(id);
// sécurité : un rayon négatif (fin d'animation) ne doit jamais provoquer d'erreur
{const A=CanvasRenderingContext2D.prototype.arc;CanvasRenderingContext2D.prototype.arc=function(x,y,r,a,b,c){return A.call(this,x,y,r>0?r:0,a,b,c);};}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Langue : anglais par défaut, bouton FR/EN ---------- */
let LANG='en';try{LANG=localStorage.getItem('ww_lang')==='fr'?'fr':'en';}catch(e){}
const FR=LANG==='fr';
const FINE=matchMedia('(pointer:fine)').matches;
const TX=FR?{
 sub:'Garde les lanternes allumées jusqu\'à l\'aube',play:n=>`Jouer : nuit ${n}`,nights:'Les nuits',shop:'Atelier',
 hint:FINE?'ZQSD / flèches pour bouger · Espace : éclat':'Glisse pour bouger · bouton : éclat',
 nTitle:'Choisis une nuit',nInfo:n=>`Nuit ${n} : ${NIGHTS[n-1].len/60|0} min ${NIGHTS[n-1].len%60?NIGHTS[n-1].len%60+' s':''}${NIGHTS[n-1].boss?' · boss':''}`,go:'Commencer',back:'Retour',
 luTitle:'Ta flamme grandit !',luHint:FINE?'Clique sur une carte ou appuie sur 1, 2, 3':'Touche une carte',lv:n=>`Niv. ${n}`,
 pause:'Pause',resume:'Reprendre',quit:'Quitter la nuit',
 dawn:'L\'aube est là !',dawnSub:n=>`Nuit ${n} gagnée. La forêt est sauvée… pour cette fois.`,lost:'La flamme s\'est éteinte',
 lostWax:'Tu n\'avais plus de cire. Reviens plus souvent près des lanternes.',lostLan:'Toutes les lanternes se sont éteintes. Rallume-les en restant à côté.',
 kills:'Ombres',time:'Temps',stones:'Pierres de lune',next:n=>`Nuit ${n}`,retry:'Réessayer',menu:'Menu',cont:'▶ Continuer (pub)',
 sTitle:'Atelier',tabUp:'Améliorations',tabSk:'Flammes',buy:'Acheter',max:'Max',owned:'Choisir',on:'Équipée',
 gift:'Cadeau du jour',day:n=>`J${n}`,take:'Prendre',
 lanternLit:'Lanterne rallumée !',lanternOut:'Une lanterne s\'est éteinte !',boss:'Le Roi Creux arrive !',mini:'Une Grande Ombre approche',wave:'Les ombres se rassemblent…',
 waxLow:'Cire basse : va près d\'une lanterne',relight:'Reste près de la lanterne pour la rallumer',
 tut1:FINE?'Bouge avec ZQSD ou les flèches':'Glisse le doigt pour bouger',tut2:'Ta flamme brûle les ombres proches',tut3:'Près d\'une lanterne, ta cire se recharge',tut4:FINE?'Espace : éclat de flamme':'Bouton flamme : éclat',
 newNight:n=>`Nuit ${n} débloquée !`,flare:'Éclat',unlockSkin:'Nouvelle flamme débloquée !',
 night:n=>`Nuit ${n}`,lanterns:'Lanternes'
}:{
 sub:'Keep the lanterns lit until dawn',play:n=>`Play: Night ${n}`,nights:'Nights',shop:'Workshop',
 hint:FINE?'WASD / arrows to move · Space: flare':'Drag to move · button: flare',
 nTitle:'Choose a night',nInfo:n=>`Night ${n}: ${NIGHTS[n-1].len/60|0} min ${NIGHTS[n-1].len%60?NIGHTS[n-1].len%60+' s':''}${NIGHTS[n-1].boss?' · boss':''}`,go:'Start',back:'Back',
 luTitle:'Your flame grows!',luHint:FINE?'Click a card or press 1, 2, 3':'Tap a card',lv:n=>`Lv. ${n}`,
 pause:'Paused',resume:'Resume',quit:'Leave night',
 dawn:'Dawn has come!',dawnSub:n=>`Night ${n} cleared. The forest is safe… for now.`,lost:'Your flame went out',
 lostWax:'You ran out of wax. Visit the lanterns more often.',lostLan:'All lanterns went dark. Stand next to one to relight it.',
 kills:'Shadows',time:'Time',stones:'Moonstones',next:n=>`Night ${n}`,retry:'Try again',menu:'Menu',cont:'▶ Continue (ad)',
 sTitle:'Workshop',tabUp:'Upgrades',tabSk:'Flames',buy:'Buy',max:'Max',owned:'Select',on:'Equipped',
 gift:'Daily gift',day:n=>`D${n}`,take:'Claim',
 lanternLit:'Lantern relit!',lanternOut:'A lantern went dark!',boss:'The Hollow King is coming!',mini:'A Great Shadow approaches',wave:'The shadows gather…',
 waxLow:'Low wax: go to a lantern',relight:'Stay next to the lantern to relight it',
 tut1:FINE?'Move with WASD or arrow keys':'Drag your finger to move',tut2:'Your flame burns nearby shadows',tut3:'Near a lantern, your wax refills',tut4:FINE?'Space: flame flare':'Flame button: flare',
 newNight:n=>`Night ${n} unlocked!`,flare:'Flare',unlockSkin:'New flame unlocked!',
 night:n=>`Night ${n}`,lanterns:'Lanterns'
};

/* ---------- Les 10 nuits ---------- */
// len : durée (s) ; lan : nombre de lanternes ; boss : boss final ; types : ombres qui apparaissent
const NIGHTS=[
 {len:150,lan:4,hp:1,rate:1,types:['wisp']},
 {len:180,lan:4,hp:1.1,rate:1.08,types:['wisp','moth']},
 {len:195,lan:5,hp:1.2,rate:1.15,types:['wisp','moth','crawler']},
 {len:210,lan:5,hp:1.35,rate:1.22,types:['wisp','moth','crawler','splitter']},
 {len:225,lan:5,hp:1.5,rate:1.28,types:['wisp','moth','crawler','splitter'],boss:1},
 {len:240,lan:5,hp:1.65,rate:1.34,types:['wisp','moth','crawler','splitter','spitter']},
 {len:240,lan:6,hp:1.8,rate:1.4,types:['wisp','moth','crawler','splitter','spitter']},
 {len:255,lan:6,hp:2.0,rate:1.46,types:['wisp','moth','crawler','splitter','spitter']},
 {len:270,lan:6,hp:2.2,rate:1.52,types:['wisp','moth','crawler','splitter','spitter']},
 {len:300,lan:6,hp:2.45,rate:1.6,types:['wisp','moth','crawler','splitter','spitter'],boss:2}];

/* ---------- CrazyGames SDK (seulement s'il est disponible) ---------- */
const CG={sdk:null,ready:false,noAds:false,noData:false};
const cg={playing:false,sent:false,
 sync(){if(!CG.ready||this.sent===this.playing)return;try{if(this.playing)CG.sdk.game.gameplayStart();else CG.sdk.game.gameplayStop();this.sent=this.playing;}catch(e){}},
 start(){this.playing=true;this.sync();},stop(){this.playing=false;this.sync();},
 happy(){try{CG.ready&&CG.sdk.game.happytime();}catch(e){}},
 adsOk(){return ADS&&CG.ready&&!CG.noAds;},
 ad(type,done){if(!this.adsOk()){done(false);return;}let busy=true;$('adBlock').classList.remove('hide');
  const end=ok=>{if(!busy)return;busy=false;$('adBlock').classList.add('hide');AU.duck(false);if(!ok&&type==='rewarded'){CG.noAds=true;$('contB').classList.add('hide');}done(ok);};
  try{CG.sdk.ad.requestAd(type,{adStarted:()=>AU.duck(true),adFinished:()=>end(true),adError:()=>end(false)});}catch(e){end(false);}}};
function loadSDK(onReady){const s=document.createElement('script');s.src='https://sdk.crazygames.com/crazygames-sdk-v3.js';
 s.onload=async()=>{try{CG.sdk=window.CrazyGames.SDK;await CG.sdk.init();CG.ready=true;cg.sync();
   if(CG.sdk.environment==='disabled'){CG.noData=true;CG.noAds=true;}
   try{AU.cgMute=!!CG.sdk.game.settings.muteAudio;AU.duck(false);CG.sdk.game.addSettingsChangeListener(st=>{AU.cgMute=!!st.muteAudio;AU.duck(false);});}catch(e){}
   onReady&&onReady();}catch(e){CG.ready=false;console.warn('CrazyGames SDK init failed',e);}};
 s.onerror=()=>{};document.head.appendChild(s);}

/* ---------- Sauvegarde : module Data du SDK, sinon LocalStorage ---------- */
const store={get(k,d){try{const v=(CG.ready&&!CG.noData&&CG.sdk.data)?CG.sdk.data.getItem(k):localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
 set(k,v){try{const s=JSON.stringify(v);if(CG.ready&&!CG.noData&&CG.sdk.data)CG.sdk.data.setItem(k,s);else localStorage.setItem(k,s);}catch(e){}}};
let SV={};
const SAVE_KEYS={night:'ww_night',best:'ww_best',stones:'ww_stones',up:'ww_up',skins:'ww_skins',skin:'ww_skin',muted:'ww_muted',login:'ww_login',runs:'ww_runs',tut:'ww_tut',kills:'ww_kills'};
const SAVE_DEF={night:1,best:0,stones:0,up:[0,0,0,0,0,0],skins:[0],skin:0,muted:false,login:{d:0,s:0},runs:0,tut:0,kills:0};
function loadSave(){for(const k in SAVE_KEYS)SV[k]=store.get(SAVE_KEYS[k],SAVE_DEF[k]);if(!Array.isArray(SV.up)||SV.up.length<6)SV.up=[0,0,0,0,0,0];AU.muted=SV.muted;}
function persist(){for(const k in SAVE_KEYS)store.set(SAVE_KEYS[k],SV[k]);}

/* ---------- Messages ---------- */
const toastQ=[];let toastOn=false;
function toast(t){if(toastQ.length>=3)toastQ.shift();toastQ.push(t);if(!toastOn)nextToast();}
function nextToast(){const t=toastQ.shift(),e=$('toast');if(t==null){toastOn=false;e.classList.remove('on');return;}toastOn=true;e.textContent=t;e.classList.add('on');setTimeout(()=>{e.classList.remove('on');setTimeout(nextToast,300);},2200);}

/* ---------- Son (Web Audio, tout est généré : aucun fichier) ---------- */
const AU={ctx:null,muted:false,cgMute:false,master:null,mg:null,
 init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
  try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.duck(false);
   const comp=this.ctx.createDynamicsCompressor();this.master.connect(comp);comp.connect(this.ctx.destination);this.music();}catch(e){this.ctx=null;}},
 duck(on){if(this.master)this.master.gain.value=on||this.muted||this.cgMute?0:0.7;},
 tone(f,d,type='sine',v=0.2,f2,delay=0){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+0.05);},
 noise(d,v=0.15,fq=1200,q=1,delay=0){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+delay,n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fq;f.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.master);s.start(t);},
 // musique : nappe douce en mineur + boîte à musique ; plus présente pendant la nuit, plus vive à l'approche de l'aube
 music(){const c=this.ctx,mg=c.createGain();mg.gain.value=0.18;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;mg.connect(lp);lp.connect(this.master);this.mg=mg;
  const dl=c.createDelay();dl.delayTime.value=0.38;const fb=c.createGain();fb.gain.value=0.35;dl.connect(fb);fb.connect(dl);dl.connect(lp);
  const CH=[[-12,3,7,10],[-16,0,3,7],[-19,-2,2,5],[-14,1,5,8]],MEL=[0,3,5,7,10,12,15];let bar=0,next=c.currentTime+0.2;const B=4.4;
  const note=(f,t,d,v,type,echo)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+(d>2?1.2:0.01));g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(mg);if(echo)g.connect(dl);o.start(t);o.stop(t+d+0.1);};
  const sched=()=>{if(c.state!=='running'){next=c.currentTime+0.2;return;}
   while(next<c.currentTime+1.6){const ch=CH[bar%4],base=220;
    ch.forEach(n=>note(base*Math.pow(2,n/12),next,B+0.8,0.045,'sine'));note(base*Math.pow(2,ch[0]/12)/2,next,B,0.07,'triangle');
    const play=typeof G!=='undefined'&&G.state==='play',steps=play?(G.t>G.len*0.8?8:6):4;
    for(let k=0;k<steps;k++){if(Math.random()<0.3)continue;const n=MEL[(bar*2+k*3+(Math.random()*3|0))%MEL.length]+ch[1];note(880*Math.pow(2,n/12)/2,next+k*B/steps,1.1,0.032,'triangle',true);}
    if(play&&G.boss){for(let k=0;k<8;k++)note(55*Math.pow(2,ch[0]/12)*2,next+k*B/8,0.25,0.05,'sawtooth');}
    next+=B;bar++;}};
  setInterval(sched,400);sched();}};
const sfx={
 hit(){AU.noise(0.06,0.05,2400,2);},
 kill(){AU.noise(0.18,0.09,700,1.5);AU.tone(rand(500,620),0.12,'sine',0.05,200);},
 ember(){AU.tone(rand(1300,1500),0.12,'sine',0.045);},
 lvl(){[523,659,784,1046,1318].forEach((f,i)=>AU.tone(f,0.3,'triangle',0.1,null,i*0.06));},
 flare(){AU.noise(0.5,0.22,500,0.7);AU.tone(180,0.5,'sine',0.18,600);},
 hurt(){AU.tone(160,0.25,'square',0.06,80);AU.noise(0.15,0.12,300);},
 lit(){[392,587,784].forEach((f,i)=>AU.tone(f,0.5,'sine',0.12,null,i*0.08));},
 out(){AU.tone(330,0.6,'sine',0.12,110);AU.noise(0.4,0.1,500);},
 spark(){AU.tone(rand(900,1100),0.08,'triangle',0.035,1800);},
 boss(){AU.tone(70,1.4,'sawtooth',0.12,45);AU.noise(1.2,0.12,200,0.6);},
 dawn(){[392,494,587,784,988,1175].forEach((f,i)=>AU.tone(f,0.7,'triangle',0.12,null,i*0.1));},
 die(){AU.tone(300,1.0,'sine',0.15,60);AU.noise(0.8,0.12,400,0.6);},
 click(){AU.tone(700,0.06,'sine',0.06);}};
