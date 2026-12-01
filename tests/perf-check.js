/* Rough speed check on a simulated low-end phone (6x slower CPU). Usage: node tests/perf-check.js
   Prints the longest freeze when opening, the time to switch language, and the first open of a heavy page. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const R=require('path').resolve(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(R,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const b=await chromium.launch();
for(const rate of [1,6]){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();
const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate});
await p.addInitScript(()=>{localStorage.setItem('cpfs-lang','"zh"');window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(Math.round(e.duration)))).observe({type:'longtask',buffered:true});});
await p.goto('http://localhost:'+srv.address().port+'/index.html#start',{waitUntil:'load'});await p.waitForTimeout(800);
const start=await p.evaluate(()=>{const v=__lt.slice().sort((a,b)=>b-a);__lt.length=0;return v.slice(0,2)});
const t2=Date.now();await p.selectOption('#langSel','ms');const lang=Date.now()-t2;
await p.waitForTimeout(200);await p.evaluate(()=>__lt.length=0);const t3=Date.now();await p.evaluate(()=>location.hash='nutrients');await p.waitForTimeout(400);const nav=await p.evaluate(()=>__lt.slice().sort((a,b)=>b-a)[0]||0);
console.log('CPU x'+rate,'| longest freeze on opening',start[0]||0,'ms | switch language',lang,'ms | first open of Nutrients',nav,'ms');await c.close();}
await b.close();srv.close();});
