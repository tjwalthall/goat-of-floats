const fs=require('fs'),cp=require('child_process');
const path=fs.mkdtempSync('/tmp/goat-');
const p=cp.spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--remote-debugging-pipe','--user-data-dir='+path,'--no-first-run'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,buf='',sessionId,callbacks={};
function call(method,params={}){return new Promise(resolve=>{callbacks[++id]=resolve;p.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})}
p.stdio[4].on('data',data=>{buf+=data;let a=buf.split('\0');buf=a.pop();for(let s of a){let m=JSON.parse(s);if(m.id)callbacks[m.id](m.result||m.error)}});
(async()=>{
let {targetId}=await call('Target.createTarget',{url:'about:blank'});
sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId;
let run=async expression=>console.log((await call('Runtime.evaluate',{expression,returnByValue:true})).result?.value);
const wait=()=>new Promise(r=>setTimeout(r,180));
const size=(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});
const send=(type,...touchPoints)=>call('Input.dispatchTouchEvent',{type,touchPoints});
const test=async expr=>{
 const out=await call('Runtime.evaluate',{expression:expr,returnByValue:true});
 if(!out.result?.value)throw Error(expr);
 console.log('PASS',expr)
};
try{
await size(402,690);
await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
await call('Page.navigate',{url:'file://'+process.cwd()+'/index.html'});
await new Promise(r=>setTimeout(r,1100));
await send('touchStart',{x:200,y:300,id:1});await send('touchEnd');await wait();
await test('mode==="play" && target===null');
const right={x:155,y:640,id:1},fire={x:305,y:640,id:2};
await send('touchStart',right);await send('touchStart',right,fire);
await test('held("ArrowRight") && held("Space")');
await send('touchEnd',right);
await test('held("Space") && !held("ArrowRight")');
await send('touchEnd');await test('!pointers.size && target===null');
await send('touchStart',right);await send('touchCancel');await test('!held("ArrowRight")');
await send('touchStart',{x:380,y:250,id:1});await test('target>350');
await send('touchCancel');await test('target===null');
await send('touchStart',right);await size(806,320);await wait();
await test('!pointers.size && W===806 && H===320');
await send('touchCancel');
await call('Emulation.setPageScaleFactor',{pageScaleFactor:1.6});await wait();
await test('visualViewport.scale===1');
// Simulate a browser that ignores the page zoom limit.
await run('Object.defineProperties(visualViewport,{scale:{value:1.6},width:{get:()=>innerWidth/1.6},height:{get:()=>innerHeight/1.6}});fitScreen()');
await wait();
await test('visualViewport.scale>1.5');
await test('Math.abs(main.getBoundingClientRect().width-visualViewport.width)<1');
await size(402,690);await wait();
await test('buttons.every(b=>b.getBoundingClientRect().right<=visualViewport.offsetLeft+visualViewport.width+1) && !held("ArrowRight")')
}finally{p.kill()}
})()
