(()=>{'use strict';
const $=s=>document.querySelector(s),dialog=$('#book-preview-dialog'),stage=$('#bp-stage'),model=$('#bp-model'),slider=$('#bp-scale'),views=[...dialog.querySelectorAll('[data-bp-view]')];let x=7,y=24,zoom=1,drag=null,focus=null;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function render(){model.style.transform='rotateX('+x+'deg) rotateY('+y+'deg) scale('+zoom+')';$('#bp-minus').disabled=zoom<=.70;$('#bp-plus').disabled=zoom>=1.25}
function pressed(v){for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.bpView===v))}
function view(v){x=7;y=v==='spine'?-78:v==='back'?180:24;pressed(v);render()}
function scale(v){zoom=clamp(Math.round(v)/100,.7,1.25);slider.value=String(Math.round(zoom*100));render()}
function open(e){if(dialog.open)return;focus=e.currentTarget;view('front');scale(100);dialog.showModal();$('#bp-close').focus()}
$('#book-preview-open').onclick=open;$('#book-preview-link').onclick=open;$('#bp-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{drag=null;focus?.focus()});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
for(const b of views)b.onclick=()=>view(b.dataset.bpView);slider.oninput=()=>scale(Number(slider.value));$('#bp-minus').onclick=()=>scale(zoom*100-5);$('#bp-plus').onclick=()=>scale(zoom*100+5);
stage.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx:x,ry:y};stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;y=drag.ry+(e.clientX-drag.x)*.7;x=clamp(drag.rx-(e.clientY-drag.y)*.6,-85,85);pressed('');render()});
function release(e){if(drag?.id===e.pointerId){drag=null;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)}}stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',()=>{drag=null});
stage.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')y-=12;if(e.key==='ArrowRight')y+=12;if(e.key==='ArrowUp')x=clamp(x+8,-85,85);if(e.key==='ArrowDown')x=clamp(x-8,-85,85);if(e.key==='+'||e.key==='=')scale(zoom*100+5);if(e.key==='-')scale(zoom*100-5);pressed('');render()});
})();