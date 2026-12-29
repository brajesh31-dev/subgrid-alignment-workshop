const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/subgrid-alignment-workshop/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  async function geometry(ratio,gap,mode){
    const g=await l("loom").evaluate(e=>{
      const b=e.getBoundingClientRect(),r=selector=>[...e.querySelectorAll(selector)].map(q=>{
        const p=q.getBoundingClientRect();return {left:p.left-b.left,width:p.width};
      });
      return {width:b.width,gap:getComputedStyle(e).columnGap,
        supports:CSS.supports("grid-template-columns","subgrid"),
        fullMode:getComputedStyle(e.querySelector("#full")).gridTemplateColumns,
        partialMode:getComputedStyle(e.querySelector("#partial")).gridTemplateColumns,
        parent:r(".guide"),full:r("#full .cell"),partial:r("#partial .cell")};
    });
    assert.equal(g.supports,true);assert.equal(g.gap,gap+"px");
    assert.equal(g.fullMode.startsWith("subgrid"),mode==="subgrid");
    assert.equal(g.partialMode.startsWith("subgrid"),mode==="subgrid");
    const widths=[1,ratio,1].map(k=>(g.width-2*gap)*k/(2+ratio));
    const starts=widths.map((_,i)=>widths.slice(0,i).reduce((a,b)=>a+b,0)+i*gap);
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1.2,JSON.stringify({a,b,g}));
    g.parent.forEach((v,i)=>{near(v.left,starts[i]);near(v.width,widths[i])});
    for(const [actual,start,count] of [[g.full,0,3],[g.partial,1,2]]){
      assert.equal(actual.length,count);
      const sum=widths.slice(start,start+count).reduce((a,b)=>a+b,0);
      const oracle=mode==="subgrid"?widths.slice(start,start+count):Array(count).fill(sum/count);
      actual.forEach((v,i)=>{
        near(v.width,oracle[i]);near(v.left,starts[start]+
          oracle.slice(0,i).reduce((a,b)=>a+b,0)+i*gap);
      });
    }
    const error=(actual,start)=>Math.max(...actual.flatMap((r,i)=>{
      const p=g.parent[i+start];return [Math.abs(p.left-r.left),Math.abs(p.width-r.width)];
    }));
    const fullError=error(g.full,0),partialError=error(g.partial,1);
    if(mode==="subgrid"||ratio===1){assert.ok(fullError<1.2&&partialError<1.2)}
    else{assert.ok(fullError>5&&partialError>5)}
    const format=xs=>xs.map(r=>r.width.toFixed(1)).join(" / ")+" px";
    await text("parent-widths",format(g.parent));await text("full-widths",format(g.full));
    await text("partial-widths",format(g.partial));
    await text("full-error",fullError.toFixed(1)+" px");
    await text("partial-error",partialError.toFixed(1)+" px");
    await text("applied","1:"+ratio+":1 / "+gap+"px / "+mode);
    await text("native-mode",mode==="subgrid"?"Native subgrid":"Independent nested grids");
    return g;
  }
  const initial=await geometry(2,16,"subgrid");
  await l("mode").focus();await page.keyboard.press("End");
  await text("draft-status","Draft not applied");await geometry(2,16,"subgrid");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await geometry(2,16,"independent");
  await l("ratio").selectOption("1");await l("gap").selectOption("24");
  await l("apply").click();await geometry(1,24,"independent");
  await l("ratio").selectOption("3");await l("mode").selectOption("subgrid");
  await l("apply").click();const wide=await geometry(3,24,"subgrid");
  const newWidth=width<768?width+45:width-80;
  await page.setViewportSize({width:newWidth,height:850});
  await page.waitForFunction(old=>{
    const e=document.getElementById("loom"),b=e.getBoundingClientRect();
    const receipt=[...e.querySelectorAll(".guide")].map(x=>x.getBoundingClientRect()
      .width.toFixed(1)).join(" / ")+" px";
    return Math.abs(b.width-old)>5&&document.getElementById("parent-widths").textContent===receipt;
  },wide.width);
  const resized=await geometry(3,24,"subgrid");
  assert.ok(Math.abs(resized.width-wide.width)>5);await fit(page,newWidth,motion);
  await page.setViewportSize({width,height:850});
  await page.waitForFunction(old=>{
    const e=document.getElementById("loom"),b=e.getBoundingClientRect();
    const receipt=[...e.querySelectorAll(".guide")].map(x=>x.getBoundingClientRect()
      .width.toFixed(1)).join(" / ")+" px";
    return Math.abs(b.width-old)<.1&&document.getElementById("parent-widths").textContent===receipt;
  },wide.width);
  await geometry(3,24,"subgrid");
  await l("undo").click();await geometry(1,24,"independent");
  await l("reset").click();await geometry(2,16,"subgrid");
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=offset"]').click();
  await geometry(3,24,"independent");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted native subgrid journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
