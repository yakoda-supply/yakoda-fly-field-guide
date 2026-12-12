// Isolated production-build checks; never changes dist or a user's browser data.
const { chromium } = require('playwright');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const root = path.resolve(__dirname, '../../dist');
  const source = await readFile(path.join(root, 'sw.js'), 'utf8');
  const original = JSON.parse(source.match(/const \{ version, assets \} = (.*);/)[1]);
  let edition = 'initial', broken = false;
  const types = {'.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.html':'text/html','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
  const server = createServer(async (req, res) => {
    try {
      let name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
      if (name.includes('..')) throw new Error('Invalid path');
      res.setHeader('Cache-Control','no-store');
      res.setHeader('Content-Type', types[path.extname(name)] || 'application/octet-stream');
      if (broken && name === original.assets.find(asset => asset.url.endsWith('.jpg')).url) { res.writeHead(503); res.end(); return; }
      if (name === 'sw.js') {
        res.end(source.replace(JSON.stringify(original), JSON.stringify({...original,version:original.version+'-'+edition})));
      } else res.end(await readFile(path.join(root,name)));
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  let browser;
  try { browser = await chromium.launch({headless:true}); }
  catch (error) { server.close(); throw error; }
  const context = await browser.newContext({viewport:{width:1327,height:900}});
  let page = await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const waitReady = () => page.getByRole('button',{name:'Offline ready',exact:true}).waitFor({timeout:60000});
  try {
    await page.goto(url);
    assert.equal(await page.title(),'Yakoda Fly Field Guide');
    await waitReady();
    const keys = await page.evaluate(async () => (await caches.keys()));
    assert.ok(keys.some(key=>key.endsWith('-initial')));
    await page.getByRole('button',{name:'Offline ready',exact:true}).click();
    assert.ok(await page.getByRole('heading',{name:'Your guide, offline.'}).isVisible());
    await page.getByRole('button',{name:'Close offline details'}).click();
    await page.screenshot({path:'/tmp/yakoda-pwa-desktop.png'});
    await context.setOffline(true);
    await page.close();
    page = await context.newPage();
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(url);
    await page.getByRole('button',{name:'Offline mode',exact:true}).waitFor();
    const cached = await page.evaluate(async () => {
      const catalog = await (await fetch('content/catalog.json')).json();
      const urls = [...new Set(catalog.flies.flatMap(fly=>[fly.image.path,...(fly.colors??[]).map(color=>color.image.path)]))];
      for (const url of urls) { const r = await fetch(url); if (!r.ok) throw new Error(url); }
      return {flies:catalog.flies.length,photos:urls.length};
    });
    assert.equal(cached.flies,40);
    await page.getByRole('button',{name:'Explore the Fly Field Guide',exact:true}).click();
    await page.getByRole('button',{name:'Grid view',exact:true}).click();
    await page.getByRole('button',{name:'Explore Chimera',exact:true}).click();
    assert.ok(await page.getByRole('heading',{name:'Chimera',exact:true}).isVisible());
    await page.getByRole('button',{name:'Purple',exact:true}).click();
    assert.ok(await page.locator('.variant-photo').evaluate(image=>image.complete && image.naturalWidth > 0));
    await page.getByRole('button',{name:/Back to/}).click();
    await context.setOffline(false);
    // Failed update must not replace the working edition.
    edition='broken'; broken=true;
    await page.evaluate(async () => { const r=await navigator.serviceWorker.getRegistration(); await r.update(); });
    await page.waitForFunction(async () => { const r=await navigator.serviceWorker.getRegistration(); return !r.installing; });
    assert.ok((await page.evaluate(()=>caches.keys())).some(key=>key.endsWith('-initial')));
    assert.equal(await page.evaluate(async()=>Boolean((await navigator.serviceWorker.getRegistration()).waiting)),false);
    // Complete update waits while browsing, then activates on return to attract.
    edition='next'; broken=false;
    await page.evaluate(async () => { const r=await navigator.serviceWorker.getRegistration(); await r.update(); });
    await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting));
    assert.ok(await page.getByRole('heading',{name:'Find your next fly.',exact:true}).isVisible());
    await page.getByRole('button',{name:'Yakoda Fly Field Guide — return to attract screen'}).click();
    await page.waitForFunction(async () => (await caches.keys()).some(key=>key.endsWith('-next')) && !(await navigator.serviceWorker.getRegistration()).waiting);
    await waitReady();
    assert.equal((await page.evaluate(()=>caches.keys())).length,1);
    // A missing cached asset is detected and repaired on demand.
    await page.evaluate(async () => { const cache=await caches.open((await caches.keys())[0]); await cache.delete(new URL('content/catalog.json',location.href).href); navigator.serviceWorker.controller.postMessage({type:'OFFLINE_STATUS'}); });
    await page.getByRole('button',{name:'Offline download incomplete',exact:true}).waitFor();
    await page.getByRole('button',{name:'Offline download incomplete',exact:true}).click();
    await page.getByRole('button',{name:'Retry / check for updates',exact:true}).click();
    await page.getByRole('button',{name:'Close offline details'}).click();
    await waitReady();
    await page.setViewportSize({width:390,height:844});
    await page.getByRole('button',{name:'Offline ready',exact:true}).click();
    await page.screenshot({path:'/tmp/yakoda-pwa-mobile.png'});
    assert.ok(await page.getByRole('button',{name:'Retry / check for updates',exact:true}).isVisible());
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({passed:true,...cached,checks:['initial complete cache','offline reopen','all color photos offline','detail navigation offline','failed update retains edition','update waits for idle','old cache cleanup','cache repair','desktop and mobile panel','no runtime errors']}));
  } finally { await context.close(); await browser.close(); await new Promise(resolve=>server.close(resolve)); }
})().catch(error=>{console.error(error);process.exitCode=1;});
