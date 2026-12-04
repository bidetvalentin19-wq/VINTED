const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();// Usage : node render-covers.cjs  (depuis n'importe où ; écrit les PNG à côté de cover.html)
const out=__dirname+'/';
for(const [n,w,h,extra] of [['crazygames/1-couverture-paysage-16x9-1920x1080',1920,1080,''],['crazygames/2-couverture-portrait-2x3-800x1200',800,1200,''],['crazygames/3-couverture-carre-1x1-800x800',800,800,''],['crazygames/logo-transparent-1200x560',1200,560,'&logo=1']]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const e=[];p.on('pageerror',x=>e.push(x.message));
 await p.goto(`file://${out}cover.html?w=${w}&h=${h}${extra}`);await p.waitForFunction(()=>document.title==='ready');await p.waitForTimeout(200);
 // redessiner une fois la police chargée
 await p.locator('canvas').screenshot({path:out+n+'.png',omitBackground:true});console.log(n,e.join()||'ok',await p.evaluate(()=>document.fonts.check('700 50px Fredoka')));await p.close();}
await b.close();})();
