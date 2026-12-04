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
 set('ch_runs',10);set('ch_login',{d:di,s:1});set('ch_owned',[0,1,2,3,4,5,6,7]);set('ch_skin',7);set('ch_lvl',5);set('ch_fx',1);set('ch_stars',120);
});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.evaluate(()=>document.fonts.ready);
await p.addStyleTag({content:'.top,#toast{display:none!important}*{cursor:none!important}'});
await p.evaluate(()=>{window.__step(16);window.__CH.startRun('solo');});
fs.mkdirSync(dir,{recursive:true});
const bot=()=>p.evaluate(()=>{const g=window.__CH;if(g.state!=='play'||g.C.mode!=='orbit')return g.state;const C=g.C;const n=g.planets.find(q=>q.i===C.pi+1);if(!n)return;
 const dx=-Math.sin(C.ang)*C.dir,dy=Math.cos(C.ang)*C.dir;const rx=n.x-C.x,ry=n.y-C.y;const t=rx*dx+ry*dy;if(t<0)return;if(window.__plan!==n.i){window.__plan=n.i;window.__tol=Math.random()<0.6?0.4:1.15;window.__wait=performance.now()+Math.random()*700;}
 if(performance.now()<window.__wait)return g.state;if(Math.hypot(rx-dx*t,ry-dy*t)<n.r*window.__tol)g.launch();return g.state;});
let dead=false;
for(let f=0;f<NF;f++){for(let s=0;s<3;s++){await p.evaluate(()=>window.__step(1000/90));const st=await bot();if(st&&st!=='play')dead=true;}
 await p.screenshot({path:`${dir}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
console.log(dir,'score',await p.evaluate(()=>window.__CH.score),'mort?',dead,errs.join()||'ok');await b.close();})();
