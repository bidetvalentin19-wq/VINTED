'use strict';
/* Quackworks Tycoon : base commune (langue, SDK CrazyGames, sauvegarde, son, nombres) */

/* ============ RÉGLAGE : publicités ============
   false pendant le « Basic Launch » de CrazyGames (les pubs y sont coupées : un bouton « pub » qui ne donne rien = jeu refusé).
   Passe à true seulement quand CrazyGames annonce le « Full Launch ». */
const ADS=false;

const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
{const A=CanvasRenderingContext2D.prototype.arc;CanvasRenderingContext2D.prototype.arc=function(x,y,r,a,b,c){return A.call(this,x,y,r>0?r:0,a,b,c);};}

/* ---------- Gros nombres : 1.2K, 3.4M, 5.6B, 7.8T, puis aa, ab… ---------- */
const SUF=['','K','M','B','T'];
function fmt(n){if(!isFinite(n))return '∞';if(n<1000)return n<10&&n%1?n.toFixed(1):Math.floor(n).toString();
 let e=Math.floor(Math.log10(n)/3);const v=n/Math.pow(1000,e);let s;
 if(e<SUF.length)s=SUF[e];else{const k=e-SUF.length;s=String.fromCharCode(97+Math.floor(k/26)%26)+String.fromCharCode(97+k%26);}
 return (v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+s;}
const money=n=>'$'+fmt(n);
const fmtTime=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}h ${String(m).padStart(2,'0')}m`:m?`${m}m ${String(x).padStart(2,'0')}s`:`${x}s`;};

/* ---------- Langue : anglais par défaut, bouton FR/EN ---------- */
let LANG='en';try{LANG=localStorage.getItem('qw_lang')==='fr'?'fr':'en';}catch(e){}
const FR=LANG==='fr';
const FINE=matchMedia('(pointer:fine)').matches;
const TAP=FINE?(FR?'Clique':'Click'):(FR?'Touche':'Tap');

/* ---------- CrazyGames SDK (seulement s'il est disponible) ---------- */
const CG={sdk:null,ready:false,noAds:false,noData:false};
const cg={playing:false,sent:false,
 sync(){if(!CG.ready||this.sent===this.playing)return;try{if(this.playing)CG.sdk.game.gameplayStart();else CG.sdk.game.gameplayStop();this.sent=this.playing;}catch(e){}},
 start(){this.playing=true;this.sync();},stop(){this.playing=false;this.sync();},
 happy(){try{CG.ready&&CG.sdk.game.happytime();}catch(e){}},
 adsOk(){return ADS&&CG.ready&&!CG.noAds;},
 ad(type,done){if(!this.adsOk()){done(false);return;}let busy=true;$('adBlock').classList.remove('hide');
  const end=ok=>{if(!busy)return;busy=false;$('adBlock').classList.add('hide');AU.duck(false);if(!ok&&type==='rewarded'){CG.noAds=true;document.querySelectorAll('.adbtn').forEach(b=>b.classList.add('hide'));}done(ok);};
  try{CG.sdk.ad.requestAd(type,{adStarted:()=>AU.duck(true),adFinished:()=>end(true),adError:()=>end(false)});}catch(e){end(false);}}};
function loadSDK(onReady){const s=document.createElement('script');s.src='https://sdk.crazygames.com/crazygames-sdk-v3.js';
 s.onload=async()=>{try{CG.sdk=window.CrazyGames.SDK;await CG.sdk.init();CG.ready=true;
   if(CG.sdk.environment==='disabled'){CG.noData=true;CG.noAds=true;}
   cg.sync();
   try{AU.cgMute=!!CG.sdk.game.settings.muteAudio;AU.duck(false);CG.sdk.game.addSettingsChangeListener(st=>{AU.cgMute=!!st.muteAudio;AU.duck(false);});}catch(e){}
   onReady&&onReady();}catch(e){CG.ready=false;console.warn('CrazyGames SDK init failed',e);}};
 s.onerror=()=>{};document.head.appendChild(s);}

/* ---------- Sauvegarde : module Data du SDK, sinon LocalStorage ---------- */
const store={get(k,d){try{const v=(CG.ready&&!CG.noData&&CG.sdk.data)?CG.sdk.data.getItem(k):localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
 set(k,v){try{const s=JSON.stringify(v);if(CG.ready&&!CG.noData&&CG.sdk.data)CG.sdk.data.setItem(k,s);else localStorage.setItem(k,s);}catch(e){}}};

/* ---------- Messages ---------- */
const toastQ=[];let toastOn=false;
function toast(t){if(toastQ.length>=3)toastQ.shift();toastQ.push(t);if(!toastOn)nextToast();}
function nextToast(){const t=toastQ.shift(),e=$('toast');if(t==null){toastOn=false;e.classList.remove('on');return;}toastOn=true;e.textContent=t;e.classList.add('on');setTimeout(()=>{e.classList.remove('on');setTimeout(nextToast,300);},2200);}

/* ---------- Son (Web Audio, tout est généré) ---------- */
const AU={ctx:null,muted:false,cgMute:false,master:null,
 init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
  try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.duck(false);
   const comp=this.ctx.createDynamicsCompressor();this.master.connect(comp);comp.connect(this.ctx.destination);this.music();}catch(e){this.ctx=null;}},
 duck(on){if(this.master)this.master.gain.value=on||this.muted||this.cgMute?0:0.7;},
 tone(f,d,type='sine',v=0.2,f2,delay=0){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+0.05);},
 noise(d,v=0.15,fq=1200,q=1,delay=0){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+delay,n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fq;f.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.master);s.start(t);},
 // musique : marimba joyeuse + basse, en boucle
 music(){const c=this.ctx,mg=c.createGain();mg.gain.value=0.13;mg.connect(this.master);
  const CH=[[0,4,7],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[5,9,12],[2,5,9],[7,11,14]],MEL=[0,2,4,7,9,12,14,16];let bar=0,next=c.currentTime+0.2;const B=2.0;
  const mar=(f,t,v)=>{const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*4;const g2=c.createGain();g2.gain.value=0.12;
   g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.005);g.gain.exponentialRampToValueAtTime(0.0001,t+0.45);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(mg);o.start(t);o2.start(t);o.stop(t+0.5);o2.stop(t+0.5);};
  const bass=(f,t)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+0.35);o.connect(g);g.connect(mg);o.start(t);o.stop(t+0.4);};
  const sched=()=>{if(c.state!=='running'){next=c.currentTime+0.2;return;}
   while(next<c.currentTime+1.2){const ch=CH[bar%8],root=261.6;
    for(let k=0;k<4;k++)bass(root/2*Math.pow(2,ch[k%2?0:0]/12)*(k%2?1.5:1),next+k*B/4);
    for(let k=0;k<8;k++){if(k%2&&Math.random()<0.45)continue;const n=k%4===0?ch[(k/4)%3]:MEL[(bar*3+k*2+(Math.random()*2|0))%MEL.length];mar(root*2*Math.pow(2,n/12),next+k*B/8,k%4===0?0.09:0.06);}
    next+=B;bar++;}};
  setInterval(sched,300);sched();}};
const sfx={
 squeak(){AU.tone(rand(900,1100),0.09,'sine',0.06,rand(1300,1600));},
 cash(){AU.tone(1568,0.08,'triangle',0.07);AU.tone(2093,0.16,'triangle',0.07,null,0.07);},
 buy(){[523,659,784].forEach((f,i)=>AU.tone(f,0.14,'triangle',0.08,null,i*0.05));},
 big(){[523,659,784,1046,1318].forEach((f,i)=>AU.tone(f,0.3,'triangle',0.1,null,i*0.07));},
 tap(){AU.tone(420,0.07,'sine',0.08,700);},
 ding(){AU.tone(1318,0.25,'sine',0.08);AU.tone(1760,0.3,'sine',0.05,null,0.05);},
 lift(){AU.noise(0.12,0.04,600,2);},
 truck(){AU.tone(110,0.4,'sawtooth',0.03,140);AU.tone(660,0.12,'square',0.025,null,0.35);AU.tone(660,0.12,'square',0.025,null,0.5);},
 gold(){[1046,1318,1568,2093].forEach((f,i)=>AU.tone(f,0.25,'sine',0.08,null,i*0.06));},
 click(){AU.tone(700,0.05,'sine',0.05);}};
