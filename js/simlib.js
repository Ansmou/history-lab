/* Story Lab engine: drawing helpers shared by every canvas toy (global functions).
   The canvas is 520 x 340 "logical" pixels; it is scaled for sharp screens by the engine, so just draw in that space.
   `ctx` is the current canvas context and `cv.width` / `cv.height` are 520 / 340. */
var cv={width:520,height:340};
Object.defineProperty(window,'ctx',{get:function(){return PL.ctx;},configurable:true});
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
var R=Math.random;

function rr2(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function shade2(hex,amt){var n=parseInt(hex.slice(1),16);
  var r=clamp((n>>16)+amt,0,255),g=clamp(((n>>8)&255)+amt,0,255),b=clamp((n&255)+amt,0,255);
  return '#'+((r<<16)|(g<<8)|b).toString(16).padStart(6,'0');}
function skyBg(){var g=ctx.createLinearGradient(0,0,0,cv.height);
  g.addColorStop(0,'#bfe0f5');g.addColorStop(1,'#eaf4ff');ctx.fillStyle=g;ctx.fillRect(0,0,cv.width,cv.height);}
function grassGround(y){ctx.fillStyle='#7fc26a';ctx.fillRect(0,y,cv.width,cv.height-y);
  ctx.fillStyle='#6bae5b';ctx.fillRect(0,y,cv.width,4);}
function drawCar(x,y,col,dir){
  ctx.save();ctx.translate(x,y);if(dir<0)ctx.scale(-1,1);
  ctx.fillStyle='rgba(20,50,80,.15)';ctx.beginPath();ctx.ellipse(0,5,26,6,0,0,7);ctx.fill();
  ctx.fillStyle=col;rr2(-26,-15,52,15,5);ctx.fill();
  ctx.fillStyle=shade2(col,20);rr2(-13,-25,25,11,4);ctx.fill();
  ctx.fillStyle='#bfe6ff';rr2(-9,-23,17,7,2);ctx.fill();
  ctx.fillStyle='#28211c';
  ctx.beginPath();ctx.arc(-14,0,6,0,7);ctx.arc(14,0,6,0,7);ctx.fill();
  ctx.restore();
}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
function wrap(text,x,y,w,lh){
  var words=String(text).split(' '),line='',yy=y;lh=lh||14;
  words.forEach(function(word){
    if(ctx.measureText(line+word).width>w){ctx.fillText(line,x,yy);line=word+' ';yy+=lh;}
    else line+=word+' ';
  });
  ctx.fillText(line,x,yy);
}

/* ---- new helpers ---- */
/* text: txt('hello',x,y,14,'#17395c','left') */
function txt(s,x,y,size,color,align,weight){
  ctx.fillStyle=color||'#17395c';ctx.font=(weight||'800')+' '+(size||18)+'px Quicksand, sans-serif';
  ctx.textAlign=align||'left';ctx.fillText(s,x,y);ctx.textAlign='left';
}
/* a tidy arrow (forces, velocity, light rays) */
function arrow(x1,y1,x2,y2,color,w){
  var a=Math.atan2(y2-y1,x2-x1),hl=Math.min(14,Math.max(7,Math.hypot(x2-x1,y2-y1)*.35));w=w||3;
  ctx.strokeStyle=color||'#e2574c';ctx.fillStyle=color||'#e2574c';ctx.lineWidth=w;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-Math.cos(a)*hl*.6,y2-Math.sin(a)*hl*.6);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-hl*Math.cos(a-.45),y2-hl*Math.sin(a-.45));
  ctx.lineTo(x2-hl*Math.cos(a+.45),y2-hl*Math.sin(a+.45));ctx.closePath();ctx.fill();
}
function line2(x1,y1,x2,y2,color,w,dash){
  ctx.strokeStyle=color||'#17395c';ctx.lineWidth=w||2;ctx.setLineDash(dash||[]);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
}
function circ(x,y,r,fill,stroke,lw){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||2;ctx.stroke();}
}
function panel(x,y,w,h,fill,stroke){rr2(x,y,w,h,10);ctx.fillStyle=fill||'rgba(255,253,246,.92)';ctx.fill();
  if(stroke!==null){ctx.strokeStyle=stroke||'#cfe0ee';ctx.lineWidth=2;ctx.stroke();}}
function cloud(x,y,s){s=s||1;ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();
  ctx.arc(x,y,12*s,0,7);ctx.arc(x+14*s,y-6*s,15*s,0,7);ctx.arc(x+30*s,y,12*s,0,7);ctx.fill();}
/* a simple friendly person (side view) */
function person(x,y,col,s,face){
  s=s||1;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle='rgba(20,50,80,.15)';ctx.beginPath();ctx.ellipse(0,2,14,4,0,0,7);ctx.fill();
  ctx.fillStyle='#3a4a63';ctx.fillRect(-8,-22,6,22);ctx.fillRect(2,-22,6,22);
  ctx.fillStyle=col||'#e2574c';rr2(-11,-48,22,28,6);ctx.fill();
  ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(0,-58,10,0,7);ctx.fill();
  ctx.fillStyle='#3a2a20';ctx.beginPath();ctx.arc(0,-61,10,Math.PI,0);ctx.fill();
  ctx.fillStyle='#17395c';ctx.beginPath();ctx.arc(4,-58,1.5,0,7);ctx.fill();
  ctx.restore();
}
/* simple graph axes with labels; returns a mapper from data to canvas */
function axes(x,y,w,h,xl,yl,xmax,ymax){
  ctx.strokeStyle='#17395c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y+h);ctx.stroke();
  ctx.fillStyle='#46647f';ctx.font='700 17px Quicksand, sans-serif';ctx.textAlign='center';
  ctx.fillText(xl,x+w/2,y+h+22);ctx.save();ctx.translate(x-14,y+h/2);ctx.rotate(-Math.PI/2);ctx.fillText(yl,0,0);ctx.restore();ctx.textAlign='left';
  return {x:function(v){return x+v/xmax*w;},y:function(v){return y+h-v/ymax*h;}};
}
