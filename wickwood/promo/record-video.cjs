// Enregistre une vraie partie image par image, à vitesse réelle, avec un robot qui joue comme un bon joueur.
// Usage : node record-video.cjs LARGEUR HAUTEUR DOSSIER_IMAGES NB_IMAGES   (30 images = 1 seconde)
// Exemple : node record-video.cjs 1920 1080 /tmp/L 516 puis ./make-video.sh (voir ce fichier)
const {chromium}=require('playwright');const fs=require('fs');
const [W,H,dir,NF]=[+process.argv[2],+process.argv[3],process.argv[4],+process.argv[5]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{
 // horloge contrôlée : chaque image avance exactement du temps réel voulu (pas d'accéléré)
 let T=0;const q=[];performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return q.length;};window.__step=ms=>{T+=ms;q.splice(0).forEach(f=>f(T));};
 const di=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
 const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 set('ww_runs',6);set('ww_login',{d:di,s:1});set('ww_night',4);set('ww_best',3);set('ww_tut',5);set('ww_up',[2,2,1,1,1,1]);
});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.evaluate(()=>document.fonts.ready);
await p.addStyleTag({content:'.top,.stones{display:none!important}*{cursor:none!important}'});
// une nuit déjà commencée depuis un moment, avec quelques améliorations prises pendant cette nuit
await p.evaluate(()=>{window.__step(16);const W=window.__WW;W.startGame(3);const G=W.G;G.t=70;G.surgeT=3;G.lvl=7;G.xp=G.xpNeed*0.7;G.up.spark=2;G.up.fly=2;G.up.aura=1;G.P.wax=G.P.maxWax*0.85;});
fs.mkdirSync(dir,{recursive:true});
const bot=()=>p.evaluate(()=>{const W=window.__WW,G=W.G,k=W.keys;
 if(G.state==='level'){window.__lv=(window.__lv||0)+1;if(window.__lv>40){window.__lv=0;const pref=['heat','aura','spark','fly','lantern','flare','wax','swift','magnet','trail','heal','stones'];const c=G.choices.slice().sort((a,b)=>pref.indexOf(a)-pref.indexOf(b));W.choose(c[0]);}return;}
 if(G.state!=='play')return;const P=G.P,lit=G.lan.filter(l=>l.lit);let go;
 const dark=G.lan.find(l=>!l.lit),att=G.lan.filter(l=>l.lit&&l.warn>0).sort((a,b)=>a.hp-b.hp)[0];
 if(P.wax<P.maxWax*0.4&&lit.length)go=lit.reduce((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)<Math.hypot(a.x-P.x,a.y-P.y)?b:a);
 else if(dark)go=dark;else if(att)go=att;else{let best=null,bs=-1;for(const e of G.E){const d=Math.hypot(e.x-P.x,e.y-P.y);if(1/(d+50)>bs){bs=1/(d+50);best=e;}}go=best||{x:0,y:0};}
 const dx=go.x-P.x,dy=go.y-P.y;k.KeyA=dx<-15;k.KeyD=dx>15;k.KeyW=dy<-15;k.KeyS=dy>15;
 if(G.flareCd<=0&&G.E.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<170).length>=7)W.flare();});
for(let f=0;f<NF;f++){for(let s=0;s<2;s++){await p.evaluate(()=>window.__step(1000/60));await bot();}
 await p.screenshot({path:`${dir}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
console.log(dir,JSON.stringify(await p.evaluate(()=>{const G=window.__WW.G;return{state:G.state,kills:G.kills,lvl:G.lvl,wax:G.P.wax|0}})),errs.join()||'ok');await b.close();})();
