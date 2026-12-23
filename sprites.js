function drawBoots(ctx,stride){
 ctx.save();ctx.scale(1/36,1/36);
 for(const side of [-1,1]){
 ctx.save();ctx.scale(side,1);
 let foot=Math.round(5+stride*side*3),lift=Math.round(Math.max(0,stride*side)*3);
 const block=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 for(let j=0;j<12;j++){
 let a=Math.round(5+(foot-5)*j/11+2*Math.sin(j*.285));
 block(a-2,j-16,5,3,'#170b16');block(a-1,j-16,3,2,'#dc7011');block(a-1,j-16,2,1,'#ffea48')
 }
 ctx.translate(foot,-lift);
 block(-3,-6,6,6,'#180918');block(-2,-4,8,4,'#180918');
 block(-2,-5,4,3,'#ff5819');block(-2,-5,3,1,'#ffda42');
 block(1,-3,4,2,'#fff6cf');block(-2,-2,4,1,'#c5bed0');block(2,-3,2,1,'white');
 const shine=ctx.createLinearGradient(-2,-5,4,-2);
 shine.addColorStop(0,'#fff7af');shine.addColorStop(.32,'#ff9416');shine.addColorStop(.6,'#e11d06');shine.addColorStop(1,'#761006');
 block(-2,-5,4,3,shine);block(-1,-4,2,.5,'#fff6ca');
 block(-2,-1.5,7,.5,'#87829b');block(-2,-2,7,.5,'#fff8d9');
 block(2,-3.5,2,.5,'#ffcd59');
 ctx.restore()
 }
 ctx.restore()
}

// Pre-render the curved enamel stripes on a fine stepped pixel grid.
function stripes(){
 const tile=document.createElement('canvas');tile.width=760;tile.height=800;
 const g=tile.getContext('2d');
 for(let y=0;y<800;y++){
 for(let i=4;i>=0;i--){
 const bend=Math.max(0,y-505-i*17);
 const x=Math.round(530+i*35-bend*bend*.012);
 const w=31+Math.round(bend*.17);
 const paint=g.createLinearGradient(x,0,x+w,0);
 const base=['#ffbf00','#dc2914','#9f1816','#b45224','#834323'][i];
 paint.addColorStop(0,'#42100a');paint.addColorStop(.045,'#ffdc80');paint.addColorStop(.1,base);paint.addColorStop(.75,base);paint.addColorStop(.97,'#661909');paint.addColorStop(1,'#280703');
 g.fillStyle=paint;g.fillRect(x,y,w,1)
 }
 }
 return tile
}
function fizzSprite(){
 const tile=document.createElement('canvas');tile.width=tile.height=48;
 const g=tile.getContext('2d');
 for(let x=0;x<48;x++)for(let y=0;y<48;y++){
 const d=Math.hypot(x-23.5,y-23.5);
 if(d>23)continue;
 g.fillStyle=d>22?'#ffb438':d>20?'#fff2b7':d>18?'#bc4b0b':y>35?'#ffb500bd':y>31?'#ff650060':'#ff96000d';
 if(Math.hypot((x-14)*.8,y-11)<5||Math.hypot(x-34,y-34)<3)g.fillStyle='#fffdef';
 g.fillRect(x,y,1,1)
 }
 return tile
}
