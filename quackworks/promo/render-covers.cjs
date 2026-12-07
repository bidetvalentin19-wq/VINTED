// Crée les images CrazyGames dans promo/crazygames/  (node render-covers.cjs)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const out=path.join(__dirname,'crazygames');
for(const [w,h,name,logo] of [[1920,1080,'1-couverture-paysage-16x9-1920x1080.png'],[800,1200,'2-couverture-portrait-2x3-800x1200.png'],[800,800,'3-couverture-carre-1x1-800x800.png'],[1200,520,'logo-transparent-1200x520.png',1]]){
 const p=await b.newPage({viewport:{width:w,height:h}});await p.goto('file://'+path.join(__dirname,'cover.html')+`?w=${w}&h=${h}`+(logo?'&logo=1':''));
 await p.waitForFunction(()=>document.title==='ready');await p.locator('canvas').screenshot({path:path.join(out,name),omitBackground:!!logo});await p.close();console.log(name);}
await b.close();})();
