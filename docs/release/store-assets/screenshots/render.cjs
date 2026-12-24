const { chromium } = require('playwright'); const fs=require('fs')
;(async()=>{ const b=await chromium.launch(); 
 for (const f of fs.readdirSync(__dirname).filter(x=>x.startsWith('tmp_')&&x.endsWith('.html'))) {
  const [,kind,name]=f.replace('.html','').split('_'); const W=kind==='apple'?1290:1080,H=kind==='apple'?2796:1920
  const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1}); await p.goto('file://'+__dirname+'/'+f); await p.waitForTimeout(500)
  await p.screenshot({path:__dirname+`/${kind}/${name}.png`}); await p.close(); fs.unlinkSync(__dirname+'/'+f) }
 await b.close() })()
