// 사용: node render.js <Pretendard woff2 폴더>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const fontDir = process.argv[2];
const faces = [500,600,700,800,900].map((w,i)=>{
  const n=['Medium','SemiBold','Bold','ExtraBold','Black'][i];
  const b=fs.readFileSync(path.join(fontDir,`Pretendard-${n}.woff2`)).toString('base64');
  return `@font-face{font-family:"Pretendard";font-weight:${w};src:url(data:font/woff2;base64,${b}) format("woff2")}`;
}).join('\n');
const jobs=[['foamboard',900,600,1],['banner',500,90,2]];
(async()=>{
  const br=await chromium.launch();
  for(const [name,w,h,dsf] of jobs){
    const mm=96/25.4;
    const pg=await br.newPage({viewport:{width:Math.ceil(w*mm),height:Math.ceil(h*mm)},deviceScaleFactor:dsf});
    await pg.route(/jsdelivr/,r=>r.abort());
    await pg.goto('file://'+path.join(__dirname,name+'.html'));
    await pg.addStyleTag({content:faces});
    await pg.evaluate(()=>document.fonts.ready);
    await pg.waitForTimeout(300);
    await pg.locator('.sheet').screenshot({path:path.join(__dirname,name+'.png')});
    await pg.pdf({path:path.join(__dirname,name+'.pdf'),width:w+'mm',height:h+'mm',printBackground:true,pageRanges:'1'});
    await pg.close();
  }
  await br.close();
})();
