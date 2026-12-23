'use strict';
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
const touch=matchMedia('(pointer:coarse)').matches;
let W,H,S,mode='title',time=0,age=0,score=0,best=0,wave,lives,x,v,walk,lean,cool,shield,next,served,total,delay,cols,chef,shots,mugs,fx,target=null;
try{best=Number(localStorage.goatBest)||0}catch{}
const keys=new Set(), pointers=new Map(), held=k=>keys.has(k)||[...pointers.values()].includes(k);
const clamp=(a,b,d)=>Math.max(b,Math.min(d,a)), sin=Math.sin;
function resize(){
 const old=W||1;
 if(!canvas.clientWidth||!canvas.clientHeight)return;
 W=canvas.clientWidth;H=canvas.clientHeight;
 const scale=Math.min(devicePixelRatio,2,2048/Math.max(W,H));
 canvas.width=W*scale;canvas.height=H*scale;c.setTransform(scale,0,0,scale,0,0);
 S=Math.min(W/10,H/6.9);
 if(x!=null)x*=W/old;
}
// Follow the visible area when iOS changes toolbars or restores a zoomed tab.
const main=document.querySelector('main');
function fitScreen(){
 const vp=window.visualViewport;
 if(!vp||!touch||!vp.width||!vp.height)return;
 const scale=vp.scale||1;
 main.style.width=vp.width*scale+'px';
 main.style.height=vp.height*scale+'px';
 main.style.transform='translate('+vp.offsetLeft+'px,'+vp.offsetTop+'px) scale('+(1/scale)+')';
}
for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,fitScreen);
addEventListener('pageshow',fitScreen);
fitScreen();
new ResizeObserver(resize).observe(canvas);resize();
function load(name){const i=new Image();i.src='assets/'+name+'.png';return i.decode().then(()=>i)}
let foam,atlas,can,marquee,endArt;
const bands=stripes(),bubble=fizzSprite();
const crops=new Map();
function soften(box){
 const [x,y,w,h]=box;
 if(crops.has(x))return crops.get(x);
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;
 const ctx=tile.getContext('2d');ctx.drawImage(foam,x,y,w,h,0,0,w,h);
 ctx.globalCompositeOperation='destination-in';
 ctx.scale(w,h);
 const fade=ctx.createRadialGradient(.5,.5,.31,.5,.5,.51);
 fade.addColorStop(0,'black');fade.addColorStop(1,'transparent');
 ctx.fillStyle=fade;ctx.fillRect(0,0,1,1)
 crops.set(x,tile);return tile
}
Promise.all(['foam','fountain','arcade-can','marquee','game-over'].map(load)).then(a=>{
 [foam,atlas,can,marquee,endArt]=a;requestAnimationFrame(frame)
}).catch(()=>{c.fillStyle='white';c.fillText('Could not load game assets. Reload to retry.',10,40)});
function sprite(img,box,X,Y,w,h,blend='screen'){
 c.save();c.globalCompositeOperation=blend;if(img===foam){img=soften(box);box=[0,0,img.width,img.height]}c.drawImage(img,...box,X-w/2,Y-h/2,w,h);c.restore()
}
const glass=[[1501,148,122,120],[1334,149,133,121],[1170,116,140,153]];
function mug(stage,X,Y,size){
 let b=glass[stage],h=size*b[3]/b[2];
 sprite(atlas,b,X,Y+(size-h)/2,size,h)
}
function star(X,Y,r){
 c.save();c.translate(X,Y);c.fillStyle='#fffbd9';c.shadowBlur=r;c.shadowColor='#ff9400';c.beginPath();
 for(let i=0;i<8;i++){let a=i*Math.PI/4,d=i%2?r*.19:r;c.lineTo(Math.cos(a)*d,sin(a)*d)}
 c.fill();c.restore()
}
function label(str,X,Y,size,color='#fff3ce',align='center'){
 c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px monospace';c.fillStyle=color;c.fillText(str,X,Y)
}
function background(){
 c.fillStyle='#110101';c.fillRect(0,0,W,H);
 let g=c.createRadialGradient(W*.5,H*.66,0,W*.5,H*.66,Math.max(W,H)*.6);
 g.addColorStop(0,'#481305');g.addColorStop(1,'#090001');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=1;i<135;i++){
 let X=(i*137.51%101)/101*W,Y=H-((i*73.3+time*(7+i%17))%H);
 c.globalAlpha=.55+.4*sin(time*2+i);
 if(i%13===0)star(X,Y,S*.065);else if(i%5===0){let d=S*(.05+i%4*.03);sprite(foam,[58,614,34,35],X,Y,d,d)}
 else{c.fillStyle=i%2?'#ff9216':'#fff4c4';c.fillRect(X,Y,2,2)}
 }c.globalAlpha=1;
}
function floorArt(height){
 // More bubbles near the edge. Each ring keeps the same alpha as it rises.
 c.save();c.imageSmoothingEnabled=false;
 const count=Math.round(285*W/height/10);
 for(let i=0;i<count;i++){
 const seed=(i*0.618033989)%1,phase=(i*.37213)%1;
 const d=height*(.035+.32*((i*.7321)%1)**4);
 const X=seed*W+sin(time+i)*d*.24;
 const rim=.13+.45*Math.pow(Math.abs(seed*2-1),3);
 const Y=H-height*(rim*(i*.4211%1)+phase**6*1.6+.035*sin(time*1.4+i));
 c.drawImage(bubble,X-d/2,Y-d/2,d,d)
 }
 c.restore()
}
function product(X,Y,h,angle){
 c.save();c.translate(X,Y);c.rotate(angle);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(can,-h*.31,-h*.55,h*.62,h*1.1);c.restore()
}
function logo(){
 const portrait=W/H<.94,u=Math.min(W/1000,H/(portrait?1290:690));
 c.save();c.translate(W/2,H*(portrait?.46:.428));c.scale(u,u);
 c.save();c.imageSmoothingEnabled=false;
 c.drawImage(bands,portrait?-1225:-875,portrait?-1390:-1020,1520,1600);c.restore();
 c.save();c.shadowColor='#ff901c';c.shadowBlur=28;
 product(portrait?0:352,(portrait?-300:0)+5*sin(time*2),portrait?483:463,.09+.027*sin(time*1.7));c.restore();
 c.translate(portrait?0:-132,portrait?185:0);
 if(portrait)c.scale(1.32,1.32);
 c.shadowColor='#290300';c.shadowBlur=18;c.drawImage(marquee,-356,-237,712,474);c.shadowBlur=0;
 for(let [a,b] of [[-214,-53],[131,-107],[212,103],[-137,170]])star(a,b,9+7*sin(time*3+a));
 c.restore();
 floorArt(Math.min(H*.15,W*.14));
 prompt(touch?'TAP TO START':'PRESS SPACE TO START',H*.855);
}
function prompt(str,y){
 let z=Math.min(W/22,H/27,30);
 c.save();c.shadowBlur=12;c.shadowColor='#ff6200';c.fillStyle='#350805';c.strokeStyle='#ffbd34';c.lineWidth=2;
 let w=z*(str.length*.61+3);for(let side of [-1,1]){
 for(let i=0;i<3;i++){
 c.fillStyle=['#fff6d6','#c3b5ad','#ec3816'][i];
 c.fillRect(W/2+side*w/2-(side<0?1:0)*z*(2.5-i*.52),y+z*(i*.38-.54),z*(2.5-i*.52),z*.24)
 }}
 c.fillStyle='#380704';c.beginPath();c.roundRect((W-w)/2,y-z,w,z*2,z*.65);c.fill();c.stroke();c.restore();
 label(str,W/2,y,z,'#ffdb62');
 c.fillStyle='#200502ee';c.fillRect(W/2-z*6.35,y+z*1.36,z*12.7,z);
 label(touch?'◀  ▶  MOVE    •    FIRE TO SHOOT':'←  →  MOVE    SPACE  FIRE    P  PAUSE',W/2,y+z*1.85,z*.58)
}
function start(){
 mode='play';document.body.className='active';resize();
 score=age=wave=v=walk=lean=cool=shield=0;x=W/2;lives=3;shots=[];fx=[];mugs=[];newWave()
}
function newWave(){
 wave++;served=delay=0;cols=clamp(Math.floor(W/S*.78),7,14);
 total=cols*(2+Math.min(3,Math.floor(wave/3)));next=age+.65;chef=.5
}
function burst(X,Y,n){
 for(let i=0;i<24;i++){
 let a=Math.random()*6.28,r=Math.random()*1.7;
 fx.push({X,Y,dx:Math.cos(a)*r,dy:sin(a)*r,t:0})
 }
 fx.push({X,Y,n,t:0})
}
function update(dt){
 age+=dt;shield-=dt;cool-=dt;
 let dir=Number(held('ArrowRight'))-Number(held('ArrowLeft'));
 if(target!=null)dir=clamp((target-x)/S*3,-1,1);
 v+=(dir-v)*(1-Math.exp(-20*dt));x=clamp(x+v*W*.76*dt,S*.32,W-S*.32);
 walk+=Math.abs(v)*dt*21;lean+=(v*(.16+.14*sin(walk))-lean)*(1-Math.exp(-19*dt));
 const base=H-S*.29,head=base-S*1.42;
 if((held('Space')||target!=null)&&cool<=0){
 shots.push({X:(x+sin(lean)*S*.96)/W,Y:head/H});cool=.165
 }
 for(let b of shots)b.Y-=dt*1.25;
 const interval=Math.max(.29,.68-wave*.036);
 if(served<total){
 const col=(served*(cols-1)+Math.floor(served/cols)*3+Math.floor(cols/2))%cols;
 const dest=(col+.5)/cols;
 chef+=(dest-chef)*(1-Math.exp(-dt*10));
 if(age>=next){
 mugs.push({col,born:age,side:Math.random()<.5?-1:1});served++;next=age+interval
 }
 }
 for(let m of mugs){
 let t=age-m.born,speed=Math.min(1.9,1+wave*.065),q=t*speed;
 m.stage=q<1?0:q<2.15?1:2;
 let p=clamp((q-2.3)/8,0,1.3);
 m.X=(m.col+.5)/cols+sin(age*2+q)*.19/cols+m.side*sin(p*7)*p*.105;
 m.X=clamp(m.X,.45/cols,1-.45/cols);
 m.Y=.21+.045*Math.min(q,2.3)+.68*p+.009*sin(age*3+m.col);
 let size=S*.86*Math.min(1,t*6);
 for(let b of shots){
 if(b.dead||Math.abs(b.X-m.X)*W>size*.44+S*.06||Math.abs(b.Y-m.Y)*H>size*.44+S*.17)continue;
 b.dead=m.dead=true;let n=[100,200,500][m.stage];score+=n;best=Math.max(best,score);burst(m.X,m.Y,n);break
 }
 if(!m.dead&&(m.Y*H>=base-S*.35||(m.Y*H>head-S*.31&&Math.abs(m.X*W-x)<S*.57))){
 m.dead=true;burst(m.X,m.Y,0);
 if(shield<=0){shield=1.15;lives--}
 }
 }
 shots=shots.filter(b=>!b.dead&&b.Y>.09);mugs=mugs.filter(m=>!m.dead);
 fx=fx.filter(f=>(f.t+=dt)<.54);
 if(lives<=0||mugs.length>=cols*4){
 mode='over';document.body.className='';clearControls();try{localStorage.goatBest=best}catch{}
 }
 if(served===total&&!mugs.length&&(delay+=dt)>1)newWave()
}
function grid(){
 const depth=S*1.16,top=H-depth;
 c.save();
 const glow=c.createLinearGradient(0,top-depth*.32,0,H);
 glow.addColorStop(0,'#ff670000');glow.addColorStop(.27,'#ff690042');glow.addColorStop(.48,'#55103666');glow.addColorStop(1,'#170822bb');
 c.fillStyle=glow;c.fillRect(0,top-depth*.32,W,depth*1.32);
 const lines=c.createLinearGradient(0,top,0,H);
 lines.addColorStop(0,'#ff9d3000');lines.addColorStop(.28,'#ff913690');lines.addColorStop(.8,'#ffcc73da');lines.addColorStop(1,'#ff803999');
 c.strokeStyle=lines;c.beginPath();
 const spacing=S*1.2;
 for(let i=-Math.ceil(W/spacing*3);i<=Math.ceil(W/spacing*3);i++){
 c.moveTo(W/2+i*spacing*.18,top);c.lineTo(W/2+i*spacing,H)
 }
 for(let t of [.06,.115,.18,.265,.38,.52,.75,1]){
 c.moveTo(0,top+t*depth);c.lineTo(W,top+t*depth)
 }
 c.lineWidth=Math.max(1,S*.017);c.shadowColor='#ff6611';c.shadowBlur=5;c.stroke();
 c.restore()
}
function scene(){
 floorArt(S*.81);grid();
 if(served<total){
 c.save();c.translate(chef*W,.123*H);if(chef>.5)c.scale(-1,1);
 c.scale(S/394,S/394);c.translate(-725,-765);
 c.beginPath();c.moveTo(340,760);c.lineTo(550,760);c.lineTo(560,591);c.lineTo(739,591);c.lineTo(748,651);c.lineTo(810,651);c.lineTo(810,703);c.lineTo(927,703);c.lineTo(945,675);c.lineTo(1026,675);c.lineTo(1026,809);c.lineTo(1109,809);c.lineTo(1109,940);c.lineTo(340,940);c.clip();
 sprite(atlas,[340,591,769,348],725,765,769,348);c.restore()
 }
 for(let m of mugs){
 let t=age-m.born,sz=.86*S*Math.min(1,t*6);
 mug(m.stage,m.X*W,m.Y*H,sz);
 if(t<.25)star(m.X*W,m.Y*H,S*(.25-t))
 }
 for(let b of shots)sprite(foam,[812,447,60,95],b.X*W,b.Y*H,S*.29,S*.47,'lighter');
 for(let f of fx){
 c.globalAlpha=1-f.t/.54;
 let X=f.X*W,Y=f.Y*H;
 if('n'in f){
 sprite(foam,[708,232,261,208],X,Y,S*1.32,S*1.06,'lighter');
 if(f.n)label('+'+f.n,X,Y-S*(.43+f.t),S*.25,'#ffe683')
 }else{
 c.fillStyle=f.dx>0?'#ff9200':'#ffefad';c.fillRect(X+S*f.dx*f.t,Y+S*(f.dy*f.t+f.t*f.t),S*.04,S*.04)
 }
 }c.globalAlpha=1;
 c.save();c.translate(x,H-S*.29);c.scale(S,S);
 if(shield>0&&sin(age*26)>0)c.globalAlpha=.35;
 drawBoots(c,sin(walk)*Math.abs(v));
 c.rotate(lean);product(0,-.86+.022*sin(walk*2),1.13,0);c.restore();
 let z=Math.min(W/27,H/24),y=z;
 label('SCORE',z*.5,y,z*.78,'#fff5d6','left');label(String(score).padStart(6,'0'),z*3.3,y,z*.85,'#ffbd00','left');
 label('WAVE '+String(wave).padStart(2,'0'),W/2,y,z*.78);
 for(let i=0;i<lives;i++)mug(2,W-z*(3+i*1.16),y,z);
 label(mode==='pause'?'▶':'Ⅱ',W-z,y,z,'#ffc540');
 if(delay)label('WAVE CLEAR',W/2,H*.45,z*1.25);
 if(mode!=='play'){
 c.fillStyle='#120100d9';c.fillRect(0,0,W,H);
 const paused=mode==='pause';
 if(paused)label('PAUSED',W/2,H*.34,z*2.3,'#ffbc22');
 else{
 const w=Math.min(W*.92,H*.93),h=w*endArt.height/endArt.width;
 c.drawImage(endArt,(W-w)/2,H*.305-h/2,w,h);
 label('Try again to be the G.O.A.T.',W/2,H*.305+h/2+z*1.15,Math.min(W/19,H/23),'#fff0c3')
 }
 label('SCORE '+score+'    BEST '+best,W/2,H*(paused?.47:.685),z,'#ffce55');
 prompt((touch?'TAP':'SPACE')+(paused?' TO RESUME':' TO RETRY'),H*(paused?.63:.815))
 }
}
let last=0;
function frame(now){
 let dt=Math.min(.06,(now-last)/1000);last=now;
 if(mode!=='pause')time+=dt;
 if(mode==='play')for(let i=0;i<3&&mode==='play';i++)update(dt/3);
 background();if(mode==='title')logo();else scene();requestAnimationFrame(frame)
}
let dragId=null;
function clearControls(){dragId=null;v=0;keys.clear();pointers.clear();target=null;document.querySelectorAll('button').forEach(b=>b.className='')}
function pause(){clearControls();mode=mode==='play'?'pause':'play'}
function action(){if(mode==='pause')pause();else if(mode!=='play')start()}
addEventListener('keydown',e=>{
 let k=e.code;if(!['Space','Enter','ArrowLeft','ArrowRight','KeyP','Escape'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='Space'||k==='Enter')action();
 if((k==='KeyP'||k==='Escape')&&['play','pause'].includes(mode))pause();
 keys.add(k)
});
addEventListener('keyup',e=>keys.delete(e.code));
function suspend(){
 if(mode==='play')pause();else clearControls()
}
addEventListener('blur',suspend);
addEventListener('pagehide',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
addEventListener('orientationchange',()=>{clearControls();requestAnimationFrame(fitScreen)});
addEventListener('resize',()=>{clearControls();fitScreen()});

const buttons=[...document.querySelectorAll('button')];
function paintButtons(){
 for(const b of buttons)b.classList.toggle('on',[...pointers.values()].includes(b.dataset.key))
}
function point(input){
 const r=canvas.getBoundingClientRect();
 return [(input.clientX-r.left)*W/r.width,(input.clientY-r.top)*H/r.height]
}
function press(input,id){
 if(mode!=='play')return action();
 const key=input.target.dataset.key;
 if(key){pointers.set(id,key);paintButtons();return}
 if(input.target!==canvas)return;
 const [px,py]=point(input);
 if(px>W-55&&py<55)return pause();
 if(dragId===null){dragId=id;target=px}
}
function release(id){
 if(dragId===id){dragId=null;target=null}
 if(pointers.delete(id))paintButtons()
}
// Touch identifiers are independent of pointer IDs. Reconcile against every
// live touch list so an interrupted press cannot survive into the next tap.
function handleTouch(e){
 if(e.cancelable)e.preventDefault();
 const live=new Set(Array.from(e.touches,t=>t.identifier));
 for(const id of pointers.keys())if(typeof id==='number'&&!live.has(id))release(id);
 if(typeof dragId==='number'&&!live.has(dragId))release(dragId);
 for(const t of e.changedTouches){
 if(e.type==='touchstart')press(t,t.identifier);
 else if(e.type==='touchmove'){
 if(t.identifier===dragId)target=point(t)[0];
 }else release(t.identifier)
 }
}
for(const type of ['touchstart','touchmove','touchend','touchcancel'])
 document.addEventListener(type,handleTouch,{passive:false,capture:true});
for(const type of ['gesturestart','gesturechange','gestureend'])
 document.addEventListener(type,e=>e.preventDefault(),{passive:false});
main.onpointerdown=e=>{
 if(e.pointerType==='touch'||e.button!==0)return;
 e.target.setPointerCapture(e.pointerId);press(e,'p'+e.pointerId)
};
addEventListener('pointermove',e=>{
 if(dragId==='p'+e.pointerId)target=point(e)[0]
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])
 addEventListener(type,e=>release('p'+e.pointerId),true);
