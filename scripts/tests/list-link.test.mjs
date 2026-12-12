import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { decodeList, encodeList, listLink, productLink, resolveList } from '../../src/lib/list-link.js';
const flies=JSON.parse(await readFile(new URL('../../public/content/catalog.json',import.meta.url))).flies;
const selected=[{productId:String(flies[0].productId),options:{Color:'Purple',Size:'14 (3-pack)'}},{productId:String(flies[1].productId),options:{Color:'Cream',Size:'16'}}];
test('list link round trips every product and preference, including Unicode',()=>{
 const items=[...selected,{productId:'123',options:{Color:'Olive / Café – 渓流'}}];
 assert.deepEqual(decodeList(encodeList(items)),items);
 const link=new URL(listLink(items,'https://guide.example/'));
 assert.equal(link.origin,'https://guide.example');assert.equal(link.search,'');
 assert.deepEqual(decodeList(link.hash.slice(6)),items);
});
test('share QR decodes to a complete navigable list link',()=>{
 const url=listLink(selected,'https://yakoda-fly-field-guide.pages.dev/');
 const code=QRCode.create(url,{errorCorrectionLevel:'M'});
 const scale=5,size=(code.modules.size+8)*scale,pixels=new Uint8ClampedArray(size*size*4).fill(255);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
  const mx=Math.floor(x/scale)-4,my=Math.floor(y/scale)-4;
  const dark=mx>=0&&my>=0&&mx<code.modules.size&&my<code.modules.size&&code.modules.data[my*code.modules.size+mx];
  if(dark){const i=(y*size+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=0;}
 }
 assert.equal(jsQR(pixels,size,size)?.data,url);
});
test('shared list uses catalog names, matching color photography and trusted product URLs',()=>{
 const entries=resolveList(selected,flies);
 assert.equal(entries.length,2);assert.equal(entries[0].name,'Chimera');
 assert.equal(entries[0].image.path,flies[0].colors.find(color=>color.name==='Purple').image.path);
 assert.deepEqual(entries[0].options,selected[0].options);
 assert.equal(productLink(flies[0]),flies[0].source.url);
 assert.equal(productLink({source:{url:'https://evil.example/products/fly'}}),null);
 assert.equal(productLink({source:{url:'javascript:alert(1)'}}),null);
 assert.equal(resolveList([{productId:'999999999999999',options:{}}],flies)[0].name,'Pattern no longer in the guide');
});
test('malformed or oversized lists cannot inject arbitrary links, names or unsupported option keys',()=>{
 for(const input of ['', 'x'.repeat(50001), 'abc!','not-json'])assert.throws(()=>decodeList(input));
 const payload=data=>Buffer.from(JSON.stringify(data)).toString('base64url');
 for(const data of [[2,[]],[1,{}],[1,[[123,{}]]],[1,[['123',{url:'https://evil.example'}]]],[1,[['123',{Color:{}}]]],[1,[['123',null]]]])assert.throws(()=>decodeList(payload(data)));
 assert.throws(()=>encodeList(Array.from({length:201},()=>selected[0])));
});
test('variant-specific selections survive sharing and exact duplicates deduplicate',()=>{
 const entries=resolveList([...selected,selected[0],{...selected[0],options:{Color:'Black',Size:'14 (3-pack)'}}],flies);
 assert.equal(entries.length,3);
});
