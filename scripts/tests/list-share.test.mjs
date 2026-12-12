import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { sharePages } from '../../src/lib/list-share.js';

test('QR handoff round-trips fly-only and Unicode variant preferences', () => {
 const entries = [{name:'The Chimera',options:{}},{name:'The Micro Bugger',options:{Color:'Olive with Copper Bead',Size:'14 (3-pack)',Note:'été'}}];
 const [text] = sharePages(entries);
 assert.match(text,/Fly only — no variant preference/);
 assert.match(text,/Color: Olive with Copper Bead\nSize: 14\nNote: été/);
 const qr = QRCode.create(text,{errorCorrectionLevel:'M'});
 const scale=6, width=(qr.modules.size+8)*scale;
 const pixels=new Uint8ClampedArray(width*width*4).fill(255);
 for(let y=0;y<width;y++) for(let x=0;x<width;x++) {
  const row=Math.floor(y/scale)-4,col=Math.floor(x/scale)-4;
  if(row>=0 && col>=0 && row<qr.modules.size && col<qr.modules.size && qr.modules.get(row,col)) {
   const offset=(y*width+x)*4; pixels[offset]=pixels[offset+1]=pixels[offset+2]=0;
  }
 }
 assert.equal(jsQR(pixels,width,width).data,text);
});

test('long lists preserve every selection across numbered parts; empty lists have no code', () => {
 const entries=Array.from({length:40},(_,i)=>({name:`Fly ${i}`,options:{Color:'Purple with Chartreuse Bead',Size:'14'}}));
 const pages=sharePages(entries);
 assert.ok(pages.length>1);
 pages.forEach((page,index)=>assert.match(page,new RegExp(`part ${index+1} of ${pages.length}`)));
 entries.forEach((entry,index)=>assert.equal(pages.filter(page=>page.includes(`${index+1}. ${entry.name}\n`)).length,1));
 assert.deepEqual(sharePages([]),[]);
});
