(()=>{'use strict';
const dialog=document.getElementById('book-preview-dialog'),stage=document.getElementById('bp-stage'),model=document.getElementById('bp-model'),opener=document.getElementById('book-preview-open');if(!dialog||!stage||!model||!opener)return;
let x=5,y=20,zoom=1,drag=null,pinch=null;const pointers=new Map(),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
let baseWidth=240;
const faces=Object.fromEntries([...model.children].map(el=>[el.classList[1].slice(3),el]));
const atlas=new Image();atlas.src=new URL('assets/kum-cover-atlas.webp',document.baseURI).href;
function render(){
 const w=Math.max(1,baseWidth*zoom),h=w*210/148,t=w*6.9/148;
 Object.assign(stage.style,{direction:'ltr',perspective:'1600px'});
 Object.assign(model.style,{position:'absolute',left:'50%',top:'50%',right:'auto',bottom:'auto',margin:'0',width:w+'px',height:h+'px',transformStyle:'preserve-3d',transform:'translate(-50%,-50%) rotateX('+x+'deg) rotateY('+y+'deg)'});
 function face(name,fw,fh,transform){Object.assign(faces[name].style,{position:'absolute',inset:'auto',left:(w-fw)/2+'px',top:(h-fh)/2+'px',width:fw+'px',height:fh+'px',padding:'0',transform,backfaceVisibility:'hidden'});}
 face('front',w,h,'translateZ('+t/2+'px)');
 face('back',w,h,'rotateY(180deg) translateZ('+t/2+'px)');
 face('spine',t,h,'translateX('+w/2+'px) rotateY(90deg)');
 face('fore',t,h,'translateX('+(-w/2)+'px) rotateY(-90deg)');
 face('top',w,t,'translateY('+(-h/2)+'px) rotateX(90deg)');
 face('bottom',w,t,'translateY('+h/2+'px) rotateX(-90deg)');
 for(const [name,size,pos] of [['front','204.113% 100%','0 0'],['back','205.1405% 100%','100% 0'],['spine','4418.444% 100%','50.126% 0']]){
 Object.assign(faces[name].style,{backgroundImage:'url("'+atlas.src+'")',backgroundSize:size,backgroundPosition:pos,backgroundRepeat:'no-repeat'});
 }
 if(atlas.complete&&!atlas.naturalWidth){faces.front.style.backgroundImage='url("'+opener.querySelector('img').src+'")';faces.front.style.backgroundSize='100% 100%';}
}
atlas.addEventListener('load',()=>{if(dialog.open)render()});atlas.addEventListener('error',()=>{if(dialog.open)render()});
function fit(){if(!dialog.open)return;const r=stage.getBoundingClientRect();if(r.width>0&&r.height>0)baseWidth=Math.min(420,r.width*.67,r.height*.74*148/210);render()}
function open(){if(dialog.open)return;x=5;y=20;zoom=1;dialog.showModal();fit();render();requestAnimationFrame(fit);stage.focus({preventScroll:true})}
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