import {stripTypeScriptTypes} from 'node:module';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
const engine=stripTypeScriptTypes(read('core.ts','utf8')).replaceAll('export function','function');
const examples=['before.json','after.json'].map(n=>JSON.stringify(read(n,'utf8')));
write('Lockfile-Shift.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lockfile Shift</title><style>
*{box-sizing:border-box}body{background:#10182b;color:#eff4ff;font:16px/1.5 system-ui;margin:0}main{max-width:920px;margin:auto;padding:2rem 1rem}header{border-bottom:1px solid #53617e;margin-bottom:1.6rem}h1{font-size:clamp(2rem,7vw,3rem);margin:.1rem 0}small{color:#8ce5bf;letter-spacing:.13em}section,pre{background:#1b2740;border:1px solid #53617e;border-radius:12px;padding:1rem}label{display:block;margin:.5rem}input{display:block;width:100%;margin:.3rem 0}button{background:#91f0c4;border:0;border-radius:8px;color:#10243a;font:inherit;font-weight:bold;padding:.55rem .85rem;margin:.5rem}button:disabled{opacity:.5}pre{white-space:pre-wrap;overflow-wrap:anywhere}button:focus-visible,input:focus-visible{outline:2px solid #fff;outline-offset:3px}</style>
<main><header><small>OFFLINE • NPM LOCKFILES</small><h1>Lockfile Shift</h1><p>Compare two npm package locks and see what changed, where it was installed, and which dependency range requested it.</p></header><section><label>Before lockfile<input id="a" type="file" accept=".json,application/json"></label><label>After lockfile<input id="b" type="file" accept=".json,application/json"></label><button id="compare">Compare files</button><button id="sample">Load Parcel-style sample</button><button id="save" disabled>Download Markdown</button></section><p id="status" role="status">No uploads or network calls.</p><pre id="result">No comparison yet.</pre></main><script>
${engine}
const el=id=>document.getElementById(id);
let markdown='';
function compare(a,b){
 try{markdown=report(parse(a),parse(b));el('result').textContent=markdown;el('status').textContent='Comparison ready.';el('save').disabled=false;}
 catch(e){clear(e);}
}
function clear(e){markdown='';el('save').disabled=true;el('result').textContent='';el('status').textContent=e.message;}
el('sample').onclick=()=>compare(${examples.join(',')});
el('compare').onclick=async()=>{try{const a=el('a').files[0], b=el('b').files[0];if(!a||!b)throw Error('Choose both lockfiles first.');if(Math.max(a.size,b.size)>16000000)throw Error('Lockfile exceeds 16 MB.');compare(await a.text(),await b.text());}catch(e){clear(e);}};
el('save').onclick=()=>{const url=URL.createObjectURL(new Blob([markdown],{type:'text/markdown'}));const a=document.createElement('a');a.href=url;a.download='lockfile-shift.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
</script></html>`);
