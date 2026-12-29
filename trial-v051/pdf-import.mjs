import {parsePages,candidateCodes} from './pdf-core.mjs';
const $=id=>document.getElementById(id);
let doc=null,pages=[],index=0,busy=false,library=null;
const status=s=>$('pdfStatus').textContent=s;
function controls(){for(const id of ['pdfRange','pdfPreview'])$(id).disabled=busy||!doc;$('pdfPrev').disabled=busy||index<=0;$('pdfNext').disabled=busy||index>=pages.length-1;$('pdfInput').disabled=busy;}
async function loadLibrary(){if(!library){const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';library=await import(base+'pdf.min.mjs');library.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';}return library;}
async function render(){const page=await doc.getPage(pages[index]);const v=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(2,1600/Math.max(v.width,v.height))});const c=$('pdfCanvas');c.width=Math.ceil(viewport.width);c.height=Math.ceil(viewport.height);await page.render({canvasContext:c.getContext('2d'),viewport}).promise;c.hidden=false;}
async function read(){pages=parsePages($('pdfRange').value,doc.numPages);index=0;const blocks=[];for(const n of pages){const p=await doc.getPage(n);const t=await p.getTextContent();const raw=t.items.map(x=>x.str||'').join(' ');const codes=candidateCodes(raw);blocks.push('PDF 第 '+n+' 頁｜候選料號（非數量）：'+(codes.join('、')||'無')+'\n'+(raw||'無文字層，需影像辨識'));} $('pdfText').textContent=blocks.join('\n\n');await render();status('共 '+doc.numPages+' 頁，已讀取 '+pages.length+' 頁；預覽第 '+pages[index]+' 頁。尚未 AI 算量。');}
async function run(fn){if(busy)return;busy=true;controls();try{await fn();}catch(e){status('讀取失敗：'+e.message);}finally{busy=false;controls();}}
$('pdfInput').addEventListener('change',()=>run(async()=>{const f=$('pdfInput').files[0];if(!f)return;if(doc)await doc.destroy();doc=null;pages=[];index=0;$('pdfCanvas').hidden=true;$('pdfText').textContent='';if(f.size>50*1024*1024)throw Error('試用版上限 50 MB');status('載入 PDF 解析元件…');const lib=await loadLibrary();doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false}).promise;$('pdfRange').value='1';await read();}));
$('pdfPreview').onclick=()=>run(read);
for(const [id,delta] of [['pdfPrev',-1],['pdfNext',1]])$(id).onclick=()=>run(async()=>{index+=delta;await render();status('預覽 PDF 第 '+pages[index]+' 頁；尚未 AI 算量。');});
