// usage: node render.cjs <fmt> <outdir> [loop]
const {chromium}=require('playwright');const [fmt,out,loop]=process.argv.slice(2);const fs=require('fs');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const W=fmt==='reel'?1080:(fmt==='square'?1080:1920),H=fmt==='reel'?1920:1080;
const p=await b.newPage({viewport:{width:W,height:H}});
await p.goto('file://'+require('path').resolve(__dirname,'..','how-it-works.html')+'?render&fmt='+fmt+(loop?'&loop='+loop:''));await p.waitForTimeout(800);
const T=await p.evaluate(()=>window.TOTAL);const N=Math.round(T*30);
for(let i=0;i<N;i++){await p.evaluate(t=>seek(t),i/30);await p.screenshot({path:`${out}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}
console.log(fmt,loop||'',N,'frames');await b.close();})();
