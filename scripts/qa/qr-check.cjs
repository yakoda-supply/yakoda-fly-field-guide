const { chromium } = require('playwright');
const jsQR = require('jsqr');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1327,height:739}});
 const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  if(new URL(route.request().url()).hostname!=='127.0.0.1'){external.push(route.request().url());return route.abort();}
  return route.continue();
 });
 const button=name=>page.getByRole('button',{name,exact:true});
 await page.goto('http://127.0.0.1:4173/');
 await button('Explore the Fly Field Guide').click();
 await button('My list 0').click();assert.equal(await button('Take my list · QR code').count(),0);
 await button('Continue exploring').click();
 await button('Explore Chimera').click();await button('Purple').click();
 await button('+ Add to my list').click();await button('Add to my list').click();await button('My list 1').click();
 await button('Take my list · QR code').click();
 const pixels=await page.locator('.list-qr').evaluate(async svg=>{
  const img=new Image();img.src='data:image/svg+xml;base64,'+btoa(new XMLSerializer().serializeToString(svg));await img.decode();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=720;
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,720,720);
  return Array.from(ctx.getImageData(0,0,720,720).data);
 });
 const decoded=jsQR(new Uint8ClampedArray(pixels),720,720);
 assert.match(decoded.data,/Chimera\nColor: Purple/);
 const qrBox=await page.locator('.list-qr').boundingBox();
 const dialogBox=await page.locator('dialog').boundingBox();
 assert.ok(qrBox.y>=dialogBox.y && qrBox.y+qrBox.height<=dialogBox.y+dialogBox.height);
 await page.screenshot({path:'/tmp/yakoda-qr-desktop.png'});
 await button('Hide QR code').click();
 await page.setViewportSize({width:390,height:844});
 await button('Take my list · QR code').click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:'/tmp/yakoda-qr-mobile.png'});
 await button('Hide QR code').click();assert.equal(await page.locator('.list-qr').count(),0);
 await button('Remove Chimera, Purple from my list').click();
 assert.equal(await button('Take my list · QR code').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS rendered QR decoding, preferences, empty/removal states, toggle, viewport fit and no external requests');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
