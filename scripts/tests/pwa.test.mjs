import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { createHash, webcrypto } from 'node:crypto';
const template = await readFile(new URL('../pwa/service-worker.js', import.meta.url), 'utf8');
const files = { 'index.html':'<main>Guide</main>', 'content/catalog.json':'{"flies":[]}', 'media/photo.jpg':'photo' };
const assets = Object.entries(files).map(([url,body])=>({url,hash:createHash('sha256').update(body).digest('hex')}));
function environment({version='one', stores=new Map(), fail, wrong, clientCount=1, redirected=false}={}) {
  const handlers={},messages=[];
  let activated=0, claimed=0, offline=false;
  const base='https://guide.test/';
  const caches={
    async keys(){return [...stores.keys()];}, async delete(name){return stores.delete(name);},
    async open(name){
      if (!stores.has(name)) stores.set(name,new Map());
      const data=stores.get(name);
      return { async put(url,response){data.set(url,response.clone());}, async match(url){return data.get(url)?.clone();}, async keys(){return [...data.keys()].map(url=>({url}));} };
    }
  };
  const client={id:'visitor',postMessage:message=>messages.push(message)};
  const self={registration:{scope:base},location:{origin:'https://guide.test'},clients:{matchAll:async()=>Array.from({length:clientCount},(_,i)=>({...client,id:i?'other':'visitor'})),claim:async()=>{claimed++;}},skipWaiting:async()=>{activated++;},addEventListener:(name,fn)=>{handlers[name]=fn;}};
  vm.runInNewContext(template.replace('__OFFLINE_CONFIG__',JSON.stringify({version,assets})), {self,caches,crypto:webcrypto,URL,Request,Response,Uint8Array,fetch:async request=>{
    if(offline) throw new Error('offline');
    const name=new URL(typeof request==='string'?request:request.url).pathname.slice(1);
    const response = new Response(wrong===name?'changed bytes':files[name],{status:fail===name?503:200});
    if (redirected) Object.defineProperty(response, 'redirected', {value:true});
    return response;
  }});
  async function event(name,extra={}){let pending;handlers[name]({waitUntil:value=>{pending=value;},...extra});return pending;}
  return {stores,messages,event,client,get activated(){return activated;},get claimed(){return claimed;},setOffline(){offline=true;},async fetch(name,navigate=false){let response;handlers.fetch({request:{url:base+name,method:'GET',mode:navigate?'navigate':'cors'},respondWith:value=>{response=value;}});return response;}};
}
test('a complete edition serves navigation, catalog and photos with network unavailable',async()=>{
 const env=environment();await env.event('install');await env.event('activate');env.setOffline();
 for (const [url,body] of Object.entries(files)) assert.equal(await (await env.fetch(url)).text(),body);
 assert.equal(await (await env.fetch('',true)).text(),files['index.html']);
 await env.event('message',{data:{type:'OFFLINE_STATUS'},source:env.client});
 assert.equal(env.messages.at(-1).type,'OFFLINE_READY');assert.equal(env.claimed,1);
});
test('failed or mismatched update leaves the previous complete edition intact',async()=>{
 for (const problem of [{fail:'media/photo.jpg'},{wrong:'content/catalog.json'}]) {
  const old=environment();await old.event('install');
  const next=environment({version:'two',stores:old.stores,...problem});
  await assert.rejects(next.event('install'));
  assert.deepEqual([...old.stores.keys()],['yakoda-guide-one']);
 }
});
test('updates activate only for an idle request from the sole open client',async()=>{
 const single=environment();await single.event('install');assert.equal(single.activated,0);
 await single.event('message',{data:{type:'ACTIVATE_WHEN_IDLE'},source:single.client});assert.equal(single.activated,1);
 const multiple=environment({clientCount:2});await multiple.event('message',{data:{type:'ACTIVATE_WHEN_IDLE'},source:multiple.client});assert.equal(multiple.activated,0);
});
test('activation cleans only this app’s old editions; missing cache can be repaired',async()=>{
 const old=environment();await old.event('install');old.stores.set('other-app',new Map());
 const next=environment({version:'two',stores:old.stores});await next.event('install');await next.event('activate');
 assert.deepEqual([...next.stores.keys()],['other-app','yakoda-guide-two']);
 next.stores.get('yakoda-guide-two').delete('https://guide.test/media/photo.jpg');
 await next.event('message',{data:{type:'OFFLINE_STATUS'},source:next.client});assert.equal(next.messages.at(-1).type,'OFFLINE_MISSING');
 await next.event('message',{data:{type:'REPAIR_OFFLINE'},source:next.client});assert.equal(next.messages.at(-1).type,'OFFLINE_READY');
});
test('failed repair preserves cached files rather than discarding the active edition',async()=>{
 const old=environment();await old.event('install');const repair=environment({stores:old.stores,fail:'media/photo.jpg'});
 await repair.event('message',{data:{type:'REPAIR_OFFLINE'},source:repair.client});
 assert.ok(repair.stores.get('yakoda-guide-one').has('https://guide.test/index.html'));
 assert.equal(repair.messages.at(-1).type,'OFFLINE_FAILED');
});

test('redirected hosting responses become safe cached navigations for Safari',async()=>{
 const env=environment({redirected:true}); await env.event('install'); env.setOffline();
 const response=await env.fetch('',true);
 assert.equal(response.redirected,false);
 assert.equal(await response.text(),files['index.html']);
});
test('a redirected legacy navigation activates a verified recovery edition without the broken UI',async()=>{
 const old=environment(); await old.event('install');
 const legacy=new Response(files['index.html']);
 Object.defineProperty(legacy,'redirected',{value:true});
 legacy.clone=()=>legacy;
 old.stores.get('yakoda-guide-one').set('https://guide.test/index.html',legacy);
 const recovery=environment({version:'fixed',stores:old.stores});
 await recovery.event('install'); assert.equal(recovery.activated,1);
 const response=await recovery.fetch('',true);
 assert.equal(response.redirected,false);
 assert.equal(await response.text(),files['index.html']);
});
