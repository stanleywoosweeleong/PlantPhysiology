const { chromium } = require("playwright");
const http=require("http"),fs=require("fs"),path=require("path");
const ROOT=process.argv[2],OUT=process.argv[3];
const T={".html":"text/html",".js":"text/javascript",".png":"image/png",".webmanifest":"application/manifest+json",".json":"application/json"};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);const f=path.join(ROOT,u.endsWith("/")?u+"index.html":u);
  fs.stat(f,(e,s)=>(e||!s.isFile())?(r.writeHead(404),r.end("nf")):(r.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"}),fs.createReadStream(f).pipe(r)));}).listen(0);
(async()=>{const U=`http://localhost:${srv.address().port}/`;const b=await chromium.launch();let ok=true;
const check=(n,v)=>{console.log(v?"PASS":"FAIL",n);ok=ok&&v;};
const picker=p=>p.evaluate(()=>!document.getElementById("langpick").hidden);
// 1-2: first launch shows picker; each language saves and sticks
for(const l of ["en","zh","ms"]){const c=await b.newContext({viewport:{width:400,height:820},deviceScaleFactor:2});const p=await c.newPage();
  await p.goto(U);check(`${l}: picker on first launch`,await picker(p));
  check(`${l}: app behind is inert`,await p.evaluate(()=>document.querySelector("main").inert===true));
  if(l==="en")await p.screenshot({path:OUT+"/picker.png"});
  await p.click(`#langpick button[data-lang="${l}"]`);
  check(`${l}: picker closes`,!(await picker(p)));
  check(`${l}: saved`,(await p.evaluate(()=>localStorage.getItem("cpfs-lang")))===JSON.stringify(l));
  await p.reload();check(`${l}: no picker after reload`,!(await picker(p)));
  check(`${l}: UI in chosen language`,(await p.evaluate(()=>document.documentElement.lang)).startsWith(l==="zh"?"zh":l));
  await c.close();}
// 3: header switch sticks
{const c=await b.newContext();const p=await c.newPage();await p.goto(U);await p.click('#langpick button[data-lang="en"]');
 await p.selectOption("#langSel","ms");await p.reload();check("header switch sticks after reload",(await p.evaluate(()=>document.documentElement.lang))==="ms"&&!(await picker(p)));await c.close();}
// 5: invalid saved value -> picker
{const c=await b.newContext();await c.addInitScript(()=>{try{if(!sessionStorage.getItem("x")){localStorage.setItem("cpfs-lang",JSON.stringify("xx"));sessionStorage.setItem("x","1");}}catch(e){}});
 const p=await c.newPage();await p.goto(U);check("invalid saved language shows picker",await picker(p));await c.close();}
// installability + full offline use
{const c=await b.newContext({viewport:{width:400,height:820}});const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(String(e)));
 await p.goto(U);await p.click('#langpick button[data-lang="en"]');await p.waitForFunction(()=>navigator.serviceWorker.controller);await p.waitForTimeout(1200);
 const cdp=await c.newCDPSession(p);const ins=await cdp.send("Page.getInstallabilityErrors");
 check("installable (no installability errors)",ins.installabilityErrors.length===0);if(ins.installabilityErrors.length)console.log(JSON.stringify(ins.installabilityErrors));
 const man=await cdp.send("Page.getAppManifest");check("manifest parsed without errors",man.errors.length===0);if(man.errors.length)console.log(man.errors);
 const cached=await p.evaluate(async()=>{const c=await caches.open("crop-physiology-shell");return (await c.keys()).map(r=>new URL(r.url).pathname)});
 console.log("cached:",cached.join(" "));
 await c.setOffline(true);
 for(const v of ["plant","light","water","nutrients","stress","quiz","sources"]){await p.goto(U+"#"+v).catch(()=>{});await p.waitForTimeout(150);}
 await p.goto(U+"#light");await p.click('#ty-seg button[data-i="2"]');
 check("offline: lessons and tools work",(await p.evaluate(()=>!document.getElementById("view-light").hidden&&document.querySelectorAll("#ty-svg *").length>10)));
 check("offline: icon loads",await p.evaluate(async()=>{const r=await fetch("icons/plant-physiology-icon-192.png");return r.ok}));
 /* Chrome checks offline support by fetching the start address without a page visit */
 check("offline: a plain request for the start address gets the app",await p.evaluate(async()=>{try{const r=await fetch("./");return r.ok&&/<html/i.test(await r.text())}catch(e){return false}}));
 check("offline: no page errors",errs.length===0);if(errs.length)console.log(errs);
 await c.close();}
await b.close();srv.close();process.exit(ok?0:1);})();
