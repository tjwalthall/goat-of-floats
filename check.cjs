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
for(let [width,height] of [[960,540],[390,800]]){
await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});
await call('Emulation.setTouchEmulationEnabled',{enabled:width<500});
await call('Page.navigate',{url:'file://'+process.cwd()+'/index.html'});
for(let step of [0,1]){
await new Promise(r=>setTimeout(r,500));
fs.writeFileSync('/tmp/goat'+width+step+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
if(!step)await run('start();for(let i=0;i<480;i++)update(.01);keys.add("Space");keys.add("ArrowRight");[W,H,mode,mugs.length]')
}
await run('keys.delete("ArrowRight");for(let i=0;i<3000&&mode==="play";i++)update(.01);[score,lives,mode]');
await new Promise(r=>setTimeout(r,300));
fs.writeFileSync('/tmp/goat'+width+'end.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
await run('action();pause();pause();[mode,lives,score]')
}
p.kill()
})()
