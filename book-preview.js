(()=>{'use strict';
const dialog=document.getElementById('book-preview-dialog'),stage=document.getElementById('bp-stage'),model=document.getElementById('bp-model'),opener=document.getElementById('book-preview-open');if(!dialog||!stage||!model||!opener)return;
let x=5,y=20,zoom=1,drag=null,pinch=null;const pointers=new Map(),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
let baseWidth=240;
function render(){const w=baseWidth*zoom;stage.style.setProperty('--bw',w+'px');stage.style.setProperty('--bh',(w*210/148)+'px');stage.style.setProperty('--bt',(w*6.9/148)+'px');model.style.transform='rotateX('+x+'deg) rotateY('+y+'deg)';}
function fit(){if(!dialog.open)return;baseWidth=Math.min(420,stage.clientWidth*.67,stage.clientHeight*.74*148/210);render()}
function open(){if(dialog.open)return;x=5;y=20;zoom=1;dialog.showModal();fit();render();stage.focus({preventScroll:true})}
opener.addEventListener('click',open);opener.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
dialog.addEventListener('close',()=>{drag=null;pinch=null;pointers.clear();opener.focus({preventScroll:true})});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
new ResizeObserver(fit).observe(stage);
function distance(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){pinch={d:distance(),zoom};drag=null}else if(pointers.size===1){drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx:x,ry:y,moved:false}}});
stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&pointers.size===2){zoom=clamp(pinch.zoom*distance()/Math.max(1,pinch.d),.35,3);render();return}if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;y=(drag.ry+dx*.65)%360;x=(drag.rx-dy*.65)%360;render()});
function release(e){pointers.delete(e.pointerId);if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);if(drag?.id===e.pointerId)drag=null;if(pointers.size<2)pinch=null}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);if(drag?.id===e.pointerId)drag=null;if(pointers.size<2)pinch=null});
stage.addEventListener('wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);zoom=clamp(zoom*Math.exp(-delta*.0015),.35,3);render()},{passive:false});
stage.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','=','0'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')y-=12;if(e.key==='ArrowRight')y+=12;if(e.key==='ArrowUp')x+=12;if(e.key==='ArrowDown')x-=12;if(e.key==='+'||e.key==='=')zoom=clamp(zoom*1.1,.35,3);if(e.key==='-')zoom=clamp(zoom/1.1,.35,3);if(e.key==='0'){x=5;y=20;zoom=1}render()});
})();