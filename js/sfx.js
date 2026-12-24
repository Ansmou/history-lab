/* Story Lab engine: sound (all synthesised, no audio files, no music). Character voices come from PACK.cast[who].voice.
   Everything is synthesised with Web Audio (no audio files), but built like a modern kids' app:
   - soft instrument tones (marimba, kalimba, bell) made of several harmonics, not bare beeps
   - one musical scale (C major pentatonic) so every sound agrees with every other
   - a little room reverb on the sparkly sounds, a gentle limiter, and a soft top-end roll-off
   - tiny random pitch and volume changes, so repeated taps never sound robotic
   - character voices made from vowel-like formants, so the typing sounds like friendly mumbling
   The speaker button at the top (PL.muted in core.js) mutes all of this. */
(function(){
'use strict';
var SFX=window.SFX={};
var AC=null,master=null,verbSend=null,noiseBuf=null,lastBlip=0,isOffline=false;
var PENTA=[0,2,4,7,9];
function mtof(m){return 440*Math.pow(2,(m-69)/12);}
/* scale step -> MIDI note: step 0 = C5 (72), 5 = C6 (84) */
function penta(i){return 72+Math.floor(i/5)*12+PENTA[((i%5)+5)%5];}
SFX.scale=function(i){return mtof(penta(i));};
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(a){return a[Math.floor(Math.random()*a.length)];}

/* ---------- the output chain: reverb + soft top-end + limiter ---------- */
function impulse(ctx,dur,decay){
  var n=Math.floor(ctx.sampleRate*dur),b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(var c=0;c<2;c++){var d=b.getChannelData(c);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}
  return b;
}
function build(ctx){
  AC=ctx;isOffline=!!ctx.startRendering;
  /* a soft limiter (tanh) instead of a compressor: it keeps loud overlaps from clipping but leaves quiet taps alone */
  var sat=ctx.createWaveShaper(),curve=new Float32Array(2048);
  for(var k=0;k<2048;k++){var x=(k/1023.5)-1;curve[k]=Math.tanh(1.2*x)/1.2;}
  sat.curve=curve;sat.oversample='2x';
  var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=8500;lp.Q.value=.4;
  master=ctx.createGain();master.gain.value=.9;
  master.connect(lp);lp.connect(sat);sat.connect(ctx.destination);
  var verb=ctx.createConvolver();verb.buffer=impulse(ctx,.95,2.6);
  verbSend=ctx.createGain();var wet=ctx.createGain();wet.gain.value=.55;
  verbSend.connect(verb);verb.connect(wet);wet.connect(master);
  var n=Math.floor(ctx.sampleRate*1.5);noiseBuf=ctx.createBuffer(1,n,ctx.sampleRate);
  var d=noiseBuf.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
}
function ac(){
  if(window.PL&&PL.muted&&PL.muted())return null;   /* the sound on/off button (core.js) */
  if(!AC){try{build(new (window.AudioContext||window.webkitAudioContext)());}catch(e){return null;}}
  if(!isOffline&&AC.state!=='running'){try{var p=AC.resume();if(p&&p.catch)p.catch(function(){});}catch(e){}}   /* 'interrupted' on an iPhone or iPad after a call or the lock screen */
  return AC;
}
SFX.ready=ac;
SFX.useContext=function(ctx){if(ctx)build(ctx);else AC=null;};

/* ---------- building blocks ---------- */
function out(node,send,pan){
  var last=node;
  if(pan&&AC.createStereoPanner){var p=AC.createStereoPanner();p.pan.value=pan;last.connect(p);last=p;}
  last.connect(master);
  if(send){var s=AC.createGain();s.gain.value=send;last.connect(s);s.connect(verbSend);}
}
function env(g,t,peak,atk,dec){
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(.0003,peak),t+atk);
  g.gain.exponentialRampToValueAtTime(.0001,t+atk+dec);
}
/* a tone made of harmonics: parts = [[ratio, gain, decayScale], ...]; glide = [startMul, endMul, seconds] */
function voice(f,t,vol,dec,parts,send,pan,glide){
  parts.forEach(function(p){
    var o=AC.createOscillator(),g=AC.createGain(),fr=f*p[0];
    o.type='sine';
    if(glide){o.frequency.setValueAtTime(fr*glide[0],t);o.frequency.exponentialRampToValueAtTime(fr*glide[1],t+glide[2]);}
    else o.frequency.setValueAtTime(fr,t);
    var d=dec*p[2];env(g,t,vol*p[1],.004,d);
    o.connect(g);out(g,send,pan);o.start(t);o.stop(t+d+.08);
  });
}
var MARIMBA=[[1,1,1],[4,.3,.26],[10,.07,.1]];
var KALIMBA=[[1,1,1],[5.4,.2,.16],[8.8,.05,.07]];
var BELL=[[1,1,1],[2.76,.5,.7],[5.4,.28,.5],[8.9,.14,.32]];
var SOFT=[[1,1,1],[2,.24,.35]];
function burst(t,dur,vol,type,f0,f1,q,send,pan){
  var s=AC.createBufferSource();s.buffer=noiseBuf;
  var f=AC.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;
  var g=AC.createGain();env(g,t,vol,Math.min(.025,dur/3),dur);
  s.connect(f);f.connect(g);out(g,send,pan);s.start(t,Math.random()*.4);s.stop(t+dur+.06);
}
/* a vowel-like sound: a buzzy tone shaped by two formant filters */
function vowel(f0,t,dur,vol,f1,f2,send,glideTo,pan){
  var o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);
  if(glideTo)o.frequency.exponentialRampToValueAtTime(glideTo,t+dur);
  var b1=AC.createBiquadFilter(),b2=AC.createBiquadFilter();b1.type=b2.type='bandpass';b1.frequency.value=f1;b2.frequency.value=f2;b1.Q.value=b2.Q.value=5;
  var g=AC.createGain();env(g,t,vol,Math.min(.018,dur*.3),dur);
  o.connect(b1);o.connect(b2);b1.connect(g);b2.connect(g);out(g,send,pan);o.start(t);o.stop(t+dur+.06);
}

/* ---------- interface sounds ---------- */
/* a soft bubble "pip" on a random note of the scale */
SFX.tap=function(){
  if(!ac())return;var t=AC.currentTime,f=mtof(penta(pick([2,3,4,5,6])));
  voice(f,t,rnd(.18,.23),.13,SOFT,.1,rnd(-.15,.15),[.8,1,.04]);burst(t,.012,.08,'bandpass',3000,0,1.2);
};
SFX.swish=function(){if(!ac())return;burst(AC.currentTime,.22,.6,'bandpass',500,2400,.7,.18,rnd(-.2,.2));};
SFX.pop=function(){if(!ac())return;var t=AC.currentTime;voice(mtof(penta(1)),t,.2,.13,SOFT,.15,0,[.5,1.5,.055]);burst(t,.02,.07,'highpass',2200,0,1);};
/* correct: a warm two-note marimba lift */
SFX.ok=function(){
  if(!ac())return;var t=AC.currentTime,a=penta(2),b=penta(5);
  voice(mtof(a),t,.3,.5,MARIMBA,.25,-.1);voice(mtof(b),t+.11,.33,.75,MARIMBA,.3,.1);SFX._glint(t+.2,2);
};
/* not quite: a gentle kalimba step down, never a buzzer */
SFX.almost=function(){
  if(!ac())return;var t=AC.currentTime;
  voice(mtof(penta(3)),t,.23,.5,KALIMBA,.15);voice(mtof(penta(1)),t+.14,.2,.65,KALIMBA,.15);
};
SFX.ding=function(){if(!ac())return;var t=AC.currentTime;voice(mtof(84),t,.16,1.5,BELL,.38);voice(mtof(72),t,.06,1.2,SOFT,.2);};
SFX._glint=function(t,n){for(var i=0;i<n;i++)voice(mtof(penta(8+Math.floor(Math.random()*6))),t+i*.05,.12,.45,BELL.slice(0,2),.5,rnd(-.6,.6));};
SFX.sparkle=function(){if(!ac())return;SFX._glint(AC.currentTime,7);};
/* celebration: a rising marimba run, then a shimmer */
SFX.tada=function(){
  if(!ac())return;var t=AC.currentTime;
  [0,2,4,5,7,9].forEach(function(s,i){voice(mtof(penta(s)),t+i*.085,.34,.6,MARIMBA,.33,(i-2.5)*.12);});
  voice(mtof(96),t+.55,.16,1.3,BELL,.5);SFX._glint(t+.55,5);
};
/* ---------- toy sounds ---------- */
SFX.boing=function(){
  if(!ac())return;var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();
  o.type='sine';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(760,t+.11);o.frequency.exponentialRampToValueAtTime(300,t+.42);
  l.frequency.value=15;lg.gain.value=40;l.connect(lg);lg.connect(o.frequency);env(g,t,.29,.01,.45);
  o.connect(g);out(g,.12);o.start(t);o.stop(t+.55);l.start(t);l.stop(t+.55);
};
SFX.whoosh=function(){if(!ac())return;var t=AC.currentTime;burst(t,.6,.6,'lowpass',220,3000,.7,.1);burst(t+.05,.4,.15,'highpass',4000,0,.7);};
SFX.thud=function(){if(!ac())return;var t=AC.currentTime;voice(70,t,.35,.2,[[1,1,1],[2,.3,.3]],.05,0,[2,1,.08]);burst(t,.07,.1,'lowpass',320,0,.7);};
/* winding a clockwork key: a ratchet of tiny clicks and a bright "ting" that climbs with every turn */
SFX.wind=function(n){
  if(!ac())return;var t=AC.currentTime;
  for(var k=0;k<3;k++)burst(t+k*.032,.016,.25,'bandpass',pick([3400,3800,4200]),0,2.2,0);
  voice(mtof(penta(3+(n||1))),t+.02,.2,.4,KALIMBA,.22);
};
SFX.unwind=function(){if(!ac())return;var t=AC.currentTime;for(var k=0;k<3;k++)burst(t+k*.04,.016,.4,'bandpass',3000-k*400,0,2,0);};
SFX.countdown=function(last){
  if(!ac())return;var t=AC.currentTime;
  if(last){voice(mtof(84),t,.27,.8,MARIMBA,.3);SFX._glint(t+.05,3);}
  else voice(mtof(72),t,.2,.3,MARIMBA,.15);
};
/* a putt-putt engine: a soft thump and puff for every beat, faster when it winds up */
SFX.engine=function(){
  if(!ac())return {set:function(){},stop:function(){}};
  var rate=1,stopped=false,timer=null;
  function putt(){
    if(stopped||!AC)return;if(window.PL&&PL.muted&&PL.muted()){timer=setTimeout(putt,400);return;}var t=AC.currentTime;
    burst(t,.05,.2,'lowpass',240+rate*50,0,.7);voice(66+rate*5,t,.3,.07,SOFT,0,0,[1.9,1,.045]);
    timer=setTimeout(putt,Math.max(70,240-rate*30)*rnd(.9,1.1));
  }
  putt();
  return {set:function(r){rate=r;},stop:function(){stopped=true;clearTimeout(timer);}};
};
/* ---------- creatures ---------- */
SFX.coo=function(){
  if(!ac())return;var t=AC.currentTime;
  vowel(230,t,.22,.36,520,950,.2,190);vowel(210,t+.27,.36,.36,430,800,.2,165);
};
SFX.meow=function(){
  if(!ac())return;var t=AC.currentTime,o=AC.createOscillator(),b1=AC.createBiquadFilter(),b2=AC.createBiquadFilter(),g=AC.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(720,t+.16);o.frequency.exponentialRampToValueAtTime(430,t+.5);
  b1.type=b2.type='bandpass';b1.Q.value=b2.Q.value=6;
  b1.frequency.setValueAtTime(700,t);b1.frequency.exponentialRampToValueAtTime(1500,t+.18);b1.frequency.exponentialRampToValueAtTime(800,t+.5);
  b2.frequency.setValueAtTime(1500,t);b2.frequency.exponentialRampToValueAtTime(2600,t+.18);b2.frequency.exponentialRampToValueAtTime(1700,t+.5);
  env(g,t,.5,.04,.46);o.connect(b1);o.connect(b2);b1.connect(g);b2.connect(g);out(g,.15);o.start(t);o.stop(t+.6);
};
/* ---------- character voices: a soft mumble, one little vowel per letter ---------- */
var VOWELS=[[800,1200],[550,1900],[450,900],[350,800],[300,2300]];
var VOICE={zara:[185,.3],sami:[400,.45],noor:[300,.35],gurgle:[140,.24],biscuit:[520,.3],narrator:[230,.2]};
SFX.blip=function(who){
  var now=performance.now();if(now-lastBlip<42)return;lastBlip=now;
  if(!ac())return;var pc=(window.PACK&&window.PACK.cast||{})[who],v=(pc&&pc.voice)||VOICE[who]||VOICE.narrator,t=AC.currentTime,f0=v[0]*rnd(.9,1.16),vw=pick(VOWELS);
  vowel(f0,t,rnd(.05,.075),v[1]*rnd(.8,1.1),vw[0],vw[1],.04,f0*rnd(.97,1.08));
};
})();
