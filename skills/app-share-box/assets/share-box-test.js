/* Checks that an app meets the Woo Brothers share-box standard (SKILL.md).

   node share-box-test.js <url-or-html-file> [options]
     --open  <css>        button that opens the share box (e.g. "#shareBtn"); omit if it is inline
     --langs en,zh,ms     languages to check (default: just the page as it loads)
     --set-lang "<js>"    JavaScript that switches language; L is the language code,
                          e.g. "document.querySelector('#langPick [data-pick=\"'+L+'\"]').click()"
     --qr <css>           the QR element (default: "svg.qr, .qr-box svg, #sh-qr")

   Needs Playwright with Chromium. Exit code 1 if any check fails. */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const a=process.argv.slice(2);if(!a[0]){console.log(fs.readFileSync(__filename,'utf8').split('*/')[0]);process.exit(2)}
const opt=k=>{const i=a.indexOf('--'+k);return i>0?a[i+1]:null};
let target=a[0];if(!/^(https?|file):/.test(target))target='file://'+path.resolve(target);
const LANGS=(opt('langs')||'').split(',').filter(Boolean),SET=opt('set-lang'),OPEN=opt('open'),QR=opt('qr')||'svg.qr, .qr-box svg, #sh-qr';
const WB='https://woobrothers.my/',TEXT='Woo Brothers · woobrothers.my';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};

(async()=>{
  /* 1. the link is in the HTML itself, before any script runs: what a search engine reads first */
  const raw=target.startsWith('file:')?fs.readFileSync(new URL(target),'utf8'):await (await fetch(target)).text();
  const tags=[...raw.matchAll(/<a\b[^>]*href="https:\/\/woobrothers\.my\/"[^>]*>([\s\S]*?)<\/a>/g)];
  ok(tags.length>0,`HTML has <a href="${WB}"> (${tags.length})`);
  ok(tags.every(t=>!/rel="[^"]*\b(nofollow|ugc|sponsored)\b/.test(t[0])),'no nofollow / ugc / sponsored');
  ok(tags.every(t=>t[1].replace(/<[^>]+>/g,'').trim()===TEXT),`link text is exactly "${TEXT}"`);
  ok(/<meta name="description"[^>]*Woo Brothers/.test(raw),'description mentions Woo Brothers (recommended)');

  const b=await chromium.launch();
  for(const L of (LANGS.length?LANGS:[''])){
    const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(target);await p.waitForTimeout(500);
    if(L&&SET){await p.evaluate(new Function('L',SET),L);await p.waitForTimeout(400)}
    if(OPEN){await p.click(OPEN);await p.waitForTimeout(300)}
    const tag=L?`[${L}] `:'';
    const r=await p.evaluate(({WB,QR})=>{
      const links=[...document.querySelectorAll(`a[href="${WB}"]`)];
      /* the share box = the smallest element around the QR that also holds the WhatsApp link */
      let box=document.querySelector(QR);while(box&&!box.querySelector('a[href^="https://wa.me/"]'))box=box.parentElement;
      const inBox=box?links.filter(x=>box.contains(x)):[];
      const wa=document.querySelector('a[href^="https://wa.me/"]');
      return{texts:links.map(x=>x.textContent.trim()),inBox:inBox.length,visible:inBox.some(x=>!!x.offsetParent),
        row:inBox[0]?inBox[0].parentElement.textContent.trim():'',above:!!(inBox[0]&&wa&&(inBox[0].compareDocumentPosition(wa)&Node.DOCUMENT_POSITION_FOLLOWING)),oneLine:inBox.every(x=>x.getClientRects().length===1),qr:!!document.querySelector(QR),wa:wa?decodeURIComponent(wa.href):'',
        copy:[...document.querySelectorAll('button')].some(x=>/copy|复制|複製|salin/i.test(x.textContent)),
        over:document.documentElement.scrollWidth>innerWidth}},{WB,QR});
    ok(r.qr,tag+'QR code present');
    ok(/^https:\/\/wa\.me\/\?text=/.test(r.wa)&&/https?:\/\//.test(r.wa.split('text=')[1]||''),tag+'WhatsApp link carries text and the app address');
    ok(r.copy,tag+'Copy link button present');
    ok(r.inBox>0&&r.visible,tag+'Woo Brothers link visible in the share box');
    ok(r.texts.every(t=>t===TEXT),tag+'link text not translated');
    ok(r.above,tag+'link placed above the WhatsApp and Copy buttons (on screen without scrolling)');
    ok(r.oneLine,tag+'link not split across two lines (white-space:nowrap)');
    ok(r.row.length>TEXT.length,tag+`a "More apps" label before the link: "${r.row}"`);
    ok(!r.over,tag+'no sideways scrolling at 390 px');
    ok(!errs.length,tag+'no script errors '+errs.join('; '));
    await p.close()}
  await b.close();
  console.log(fails?`\n${fails} check(s) failed`:'\nAll share-box checks passed');process.exit(fails?1:0)})();
