// Enregistre une vraie partie image par image, à vitesse réelle, avec un robot qui joue (un anneau montre chaque appui).
// Usage : node record-video.cjs LARGEUR HAUTEUR ZOOM DOSSIER_IMAGES NB_IMAGES   (30 images = 1 seconde)
// Paysage : node record-video.cjs 1280 720 1.5 /tmp/L 516   -> images 1920x1080
// Portrait : node record-video.cjs 540 810 2 /tmp/P 516     -> images 1080x1620
// puis ./make-video.sh crazygames/1-couverture-paysage-16x9-1920x1080.png /tmp/L 1920 1080 crazygames/video-paysage.mp4
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [W,H,Z,dir,NF]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5],+process.argv[6]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:Z});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{
 // horloge contrôlée : chaque image avance exactement du temps réel voulu (pas d'accéléré)
 let T=0;const q=[];performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return q.length;};window.__step=ms=>{T+=ms;q.splice(0).forEach(f=>f(T));};
 // une usine en cours de partie : 3 chaînes, managers sur les deux premières
 const s={cash:2.2e5,total:9e5,lines:[{L:24,mgr:true,prog:0.2,run:true,stock:900,built:true},{L:17,mgr:true,prog:0.6,run:true,stock:2600,built:true},{L:8,mgr:false,prog:0,run:false,stock:0,built:true}],
  elev:{L:34,mgr:true},truck:{L:31,mgr:true},dock:3000,feathers:0,fac:0,goal:13,boostT:0,boostCd:0,stats:{cycles:50,lifts:20,trips:20},buy:1,theme:0,goldT:999,lastSave:Date.now()};
 localStorage.setItem('qw_save',JSON.stringify(s));localStorage.setItem('qw_muted','true');
});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.evaluate(()=>document.fonts.ready);
await p.addStyleTag({content:'*{cursor:none!important}#vc{position:fixed;z-index:20;width:64px;height:64px;margin:-32px;border-radius:50%;border:6px solid #fff;box-shadow:0 0 0 3px rgba(42,29,20,.6);pointer-events:none;opacity:0}'});
await p.evaluate(()=>{const d=document.createElement('div');d.id='vc';document.body.appendChild(d);window.__step(16);});
fs.mkdirSync(dir,{recursive:true});
// scénario : [seconde, action]
const S=[[0.8,'tr'],[1.6,'u0'],[2.1,'u0'],[2.6,'u0'],[3.1,'u0'],[3.7,'scroll:2'],[4.8,'m2'],[5.3,'m2'],[5.7,'m2'],[6.2,'u2'],[6.6,'u2'],[7.0,'u2'],[7.6,'b3'],[9.4,'m3'],[9.9,'m3'],[10.6,'h2'],[11.4,'gold'],[12.3,'claim'],[13.2,'catch'],[14.4,'h3'],[15.4,'scroll:top']];
const act=a=>p.evaluate(a=>{const Q=window.__QW,ring=(x,y)=>{const v=document.getElementById('vc');v.style.left=x+'px';v.style.top=y+'px';v.animate([{opacity:1,transform:'scale(.6)'},{opacity:0,transform:'scale(1.3)'}],{duration:450});};
 if(a.startsWith('scroll:')){const k=a.slice(7);if(k==='top')camTarget=minCam();else focusFloor(+k);return;}
 if(a==='claim'){const e=document.getElementById('gClaim'),r=e.getBoundingClientRect();ring(r.x+r.width/2,r.y+r.height/2);e.click();return;}
 if(a==='gold'){Q.G.gold={x:-0.05,y:0.42,t:0,dir:1};return;}
 if(a==='catch'){const h=Q.hits().find(h=>h.id==='gold');if(h){ring(h.x+h.w/2,h.y+h.h/2);h.fn();}return;}
 const h=Q.hits().find(h=>h.id===a);if(!h)return 'pas trouvé '+a;ring(h.x+h.w/2,h.y+h.h/2);h.fn();},a);
let si=0;
for(let f=0;f<NF;f++){const t=f/30;while(si<S.length&&S[si][0]<=t){const r=await act(S[si][1]);if(r)console.log(r);si++;}
 for(let s=0;s<2;s++)await p.evaluate(()=>window.__step(1000/60));
 await p.screenshot({path:`${dir}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
console.log(dir,JSON.stringify(await p.evaluate(()=>({cash:Math.round(__QW.G.cash),lines:__QW.G.lines.length}))),errs.join()||'ok');await b.close();})();
