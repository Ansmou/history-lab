/* Story Lab engine - core: registries, saves, words, sound, speech.
   Subject-neutral: everything about the subject comes from window.PACK (js/pack.js, loaded first).
   Saves live under PACK.keyPrefix + profile id (p1..p6) and PACK.keyPrefix + 'last'. Saves are ADDITIVE ONLY:
   never rename or delete a key or a field; new fields get defaults in blank()/fix(). */
(function(){
'use strict';
var PACK=window.PACK||{};
var PL=window.PL={ver:'story-1',W:520,H:340,worlds:[],worldById:{},rooms:[],roomById:{},words:{},wordList:[],discs:[],discById:{},errs:[],P:null,pid:'A'};
window.addEventListener('error',function(e){
  var f=String(e.filename||'').split('/').pop().split('?')[0];
  PL.errs.push(String(e.message)+' @'+f+':'+e.lineno);PL.logErr(e.message,f,e.lineno);
});
window.addEventListener('unhandledrejection',function(e){var r=e.reason;PL.logErr('Promise: '+((r&&r.message)||r),'',0);});
var $=PL.$=function(id){return document.getElementById(id);};
PL.clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
PL.RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function safe(f,d){try{return f();}catch(e){return d;}}
PL.safe=safe;
PL.esc=function(s){return String(s==null?'':s).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c];});};
PL.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;};

/* ---------- registries (content files call these) ---------- */
PL.world=function(d){PL.worlds.push(d);PL.worldById[d.id]=d;};
PL.room=function(d){PL.rooms.push(d);PL.roomById[d.id]=d;};
PL.word=function(d){
  if(PL.words[d.id])PL.errs.push('duplicate word '+d.id);
  PL.words[d.id]=d;PL.wordList.push(d);
};
PL.disc=function(d){
  if(PL.discById[d.id])PL.errs.push('duplicate discovery '+d.id);
  PL.discs.push(d);PL.discById[d.id]=d;
};
PL.roomDiscs=function(roomId){return PL.discs.filter(function(d){return d.room===roomId;});};
PL.worldRooms=function(wid){return PL.rooms.filter(function(r){return r.world===wid;});};
PL.worldDiscs=function(wid){return PL.discs.filter(function(d){var r=PL.roomById[d.room];return r&&r.world===wid;});};
PL.roomWords=function(roomId){return PL.wordList.filter(function(w){return w.room===roomId;});};

/* ---------- saves ---------- */
/* key prefixes that belong to other apps on the same site: a pack must never use them.
   One of them has an owner that runs on this engine now: Physics Lab keeps 'plabNext_' (its children's saves are there). The prefix is
   allowed for that one app, by name (PACK.app), and is refused for every other pack as before. */
PL.FORBIDDEN_PREFIXES=['plabNext_','plabV2_','physicsLab_','lmMute','lmLast'];
var KEY_OWNER={'plabNext_':'physics-lab'};
var KEY=PACK.keyPrefix||'storyLab_';
var ownKey=Object.prototype.hasOwnProperty.call(KEY_OWNER,KEY)&&KEY_OWNER[KEY]===PACK.app;
if(!ownKey&&PL.FORBIDDEN_PREFIXES.some(function(f){return KEY.indexOf(f)===0||f.indexOf(KEY)===0;})){PL.errs.push('PACK.keyPrefix '+KEY+' clashes with another app: pick a new prefix');KEY='storyLabUnsafe_';}
PL.KEY=KEY;
/* ---------- errors a grown-up can see: a short list kept on this device only (KEY+'errs', last 20). Nothing is sent anywhere. ---------- */
PL.chapter='';   /* the id of the chapter being played (set by engine.js) */
var errWrites=0;
PL.errList=function(){var a=safe(function(){return JSON.parse(localStorage.getItem(KEY+'errs'));},null);return Array.isArray(a)?a.filter(function(x){return x&&typeof x==='object';}):[];};
PL.logErr=function(msg,file,line){
  if(++errWrites>40)return;   /* a toy that fails on every frame must not fill the storage */
  safe(function(){
    var a=PL.errList(),m=String(msg==null?'unknown':msg).slice(0,300),last=a[a.length-1];
    if(last&&last.m===m&&last.f===(file||'')&&last.l===(line||0)&&last.ch===PL.chapter){last.t=Date.now();last.n=(last.n||1)+1;}
    else a.push({t:Date.now(),m:m,f:file||'',l:line||0,ch:PL.chapter,n:1});
    localStorage.setItem(KEY+'errs',JSON.stringify(a.slice(-20)));
  });
};
PL.clearErrs=function(){safe(function(){localStorage.removeItem(KEY+'errs');});};
/* ---------- sound on or off (KEY+'mute'), for everyone on this device ---------- */
var mute=safe(function(){return localStorage.getItem(KEY+'mute')==='1';},false);
function lmMuted(){return !!(window.LM&&LM.isMuted&&LM.isMuted());}
PL.muted=function(){return mute||lmMuted();};
PL.setMuted=function(v){mute=!!v;safe(function(){localStorage.setItem(KEY+'mute',v?'1':'0');});if(v)PL.stopSpeak();};
/* ---------- the save version this engine understands. A save with a higher v was made by a newer engine: never write over it. ---------- */
/* PACK.save (optional; for an app that had saves before it came onto this engine):
     {v: its save version, fields: what a new profile holds, legacyIds: {id: buddy} profile ids made before 'p1', 'p2', ...}
   Without it: version 1, the fields in blank() below, ids p1..p99. */
var SAVE=PACK.save&&typeof PACK.save==='object'?PACK.save:{};
PL.SAVEV=SAVE.v>=1&&SAVE.v<=8&&SAVE.v%1===0?SAVE.v:1;
PL.frozen=false;   /* true while a backup is being put back: nothing may save until the page has reloaded */
function newer(d){return !!(d&&typeof d==='object'&&Number(d.v)>PL.SAVEV);}
PL.tooNew=false;   /* the profile that is open was saved by a newer engine */
var NEWER=new RegExp('"v"\\s*:\\s*"?(?:['+(PL.SAVEV+1)+'-9]|1\\d|'+PL.SAVEV+'\\.)');   /* a quick look before parsing: v above ours (version 1: 2..19 or 1.x) */
function newerRaw(raw){return !!raw&&NEWER.test(raw)&&newer(safe(function(){return JSON.parse(raw);},null));}
function blank(){
  var b=SAVE.fields&&typeof SAVE.fields==='object'?JSON.parse(JSON.stringify(SAVE.fields)):{v:1,name:'',avatar:'',disc:{},words:{},streak:{days:0,last:''},wotd:{day:'',id:''},lastDisc:'',later:[]};
  b.v=PL.SAVEV;b.made=Date.now();return b;
}
function fix(d){
  var b=blank();d=d&&typeof d==='object'?d:{};
  for(var k in b)if(d[k]==null||typeof d[k]!==typeof b[k])d[k]=b[k];
  return d;
}
PL.peek=function(p){return safe(function(){var r=localStorage.getItem(KEY+p);return r?fix(JSON.parse(r)):null;},null);};
PL.load=function(p){
  PL.pid=p;
  var raw=safe(function(){return localStorage.getItem(KEY+p);},null),d=null;
  if(raw){
    try{d=JSON.parse(raw);}
    catch(e){ /* unreadable: keep a copy before anything can overwrite it */
      safe(function(){if(localStorage.getItem(KEY+p+'_unreadable')===null)localStorage.setItem(KEY+p+'_unreadable',raw);});
    }
  }
  PL.tooNew=newer(d);
  PL.P=fix(d);
  seenRaw=raw;seenBase=JSON.stringify(PL.P);
  safe(function(){localStorage.setItem(KEY+'last',p);});
  PL.famSync(p);
  return PL.P;
};
PL.save=function(){
  if(!PL.P||PL.frozen||PL.tooNew)return false;
  var now=safe(function(){return localStorage.getItem(KEY+PL.pid);},null);
  if(newerRaw(now)){PL.tooNew=true;if(PL.onTooNew)setTimeout(PL.onTooNew,0);return false;}   /* another tab runs a newer version */
  if(now!==null&&now!==seenRaw)takeIn(now);   /* another tab has saved this child since we last looked: keep both */
  try{var s=JSON.stringify(PL.P);localStorage.setItem(KEY+PL.pid,s);seenRaw=seenBase=s;return kept(true);}catch(e){return kept(false);}
};
/* ---------- the browser will not keep anything (site data blocked, some private windows) or has no room left ----------
   PL.keeps: the last try to save worked. PL.keepWhy: 'blocked' or 'full'. PL.onKeeps (engine.js) tells the grown-ups. */
PL.keeps=true;PL.keepWhy='';
function kept(ok){
  if(ok!==PL.keeps){PL.keeps=ok;PL.keepWhy=ok?'':(probe()?'full':'blocked');if(PL.onKeeps)setTimeout(PL.onKeeps,0);}
  return ok;
}
function probe(){try{localStorage.setItem(KEY+'probe','1');localStorage.removeItem(KEY+'probe');return true;}catch(e){return !!e&&/quota/i.test(String(e.name)+' '+String(e.message));}}
if(!probe()){PL.keeps=false;PL.keepWhy='blocked';}
/* ---------- the same child open in two tabs (or an old page brought back by the Back button) ----------
   seenRaw = what was stored for this child when we last read or wrote it; seenBase = the same after fix(). If the store holds something else, another
   tab has saved since. mix() then keeps the changes of both: a thing only one side changed takes that side; lists keep the entries of both;
   for a number both sides changed (or a pair of counts) the larger one wins; a thing one side changed and the other removed stays. Nothing here runs with one tab. */
var seenRaw=null,seenBase='{}';
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function mix(mine,base,theirs){
  if(theirs===undefined)return same(mine,base)?undefined:mine;
  if(mine===undefined)return same(theirs,base)?undefined:theirs;
  if(isObj(mine)&&isObj(theirs)){
    var b=isObj(base)?base:{},ks={};
    Object.keys(mine).concat(Object.keys(theirs)).forEach(function(k){if(k!=='__proto__')ks[k]=1;});
    Object.keys(ks).forEach(function(k){var v=mix(has(mine,k)?mine[k]:undefined,has(b,k)?b[k]:undefined,has(theirs,k)?theirs[k]:undefined);if(v===undefined)delete mine[k];else mine[k]=v;});
    return mine;
  }
  if(Array.isArray(mine)&&Array.isArray(theirs)){
    if(mine.length===theirs.length&&mine.concat(theirs).every(function(x){return typeof x==='number';})){   /* a pair of counts such as [right, asked] */
      theirs.forEach(function(x,i){mine[i]=mix(mine[i],Array.isArray(base)?base[i]:undefined,x);});return mine;
    }
    var old={},got={},out;(Array.isArray(base)?base:[]).forEach(function(x){old[JSON.stringify(x)]=1;});theirs.forEach(function(x){got[JSON.stringify(x)]=1;});
    var own={};mine.forEach(function(x){own[JSON.stringify(x)]=1;});
    out=theirs.filter(function(x){var s=JSON.stringify(x);return own[s]||!old[s];}).concat(mine.filter(function(x){var s=JSON.stringify(x);return !old[s]&&!got[s];}));
    mine.length=0;out.forEach(function(x){mine.push(x);});return mine;
  }
  if(same(mine,base))return theirs;
  if(same(theirs,base))return mine;
  return typeof mine==='number'&&typeof theirs==='number'?Math.max(mine,theirs):mine;
}
function takeIn(raw){
  var d=safe(function(){return JSON.parse(raw);},null);if(!isObj(d))return false;
  d=fix(d);var next=JSON.stringify(d);
  mix(PL.P,safe(function(){return JSON.parse(seenBase);},{}),d);
  seenRaw=raw;seenBase=next;return true;
}
/* has another tab saved this child since we last looked? Then take it in. true = something changed */
PL.fresh=function(){
  if(!PL.P||PL.frozen||PL.tooNew)return false;
  var now=safe(function(){return localStorage.getItem(KEY+PL.pid);},null);
  if(now===null||now===seenRaw)return false;
  if(newerRaw(now)){PL.tooNew=true;if(PL.onTooNew)setTimeout(PL.onTooNew,0);return false;}
  return takeIn(now);
};
/* Each child is a profile. Profiles are made on the device by typing a name (ids p1, p2, ...; F and H are earlier ones that still work).
   They are found by looking at the saves on this device, so there is no list that could get out of step with the saves. */
PL.MAXP=6;
var PID=new RegExp('^('+Object.keys(SAVE.legacyIds||{}).filter(function(k){return /^[A-Za-z0-9]{1,8}$/.test(k);}).concat(['p[1-9]\\d?']).join('|')+')$');   /* p1..p99, and PACK.save.legacyIds */
PL.profiles=function(){
  var ids=[];
  safe(function(){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(KEY)===0&&PID.test(k.slice(KEY.length)))ids.push(k.slice(KEY.length));}});
  ids.sort(function(a,b){var da=PL.peek(a),db=PL.peek(b);return ((da&&da.made)||0)-((db&&db.made)||0);});
  return ids;
};
PL.newProfileId=function(){var used=PL.profiles();for(var n=1;n<100;n++)if(used.indexOf('p'+n)<0)return 'p'+n;return 'p'+(Date.now()%100);};
PL.lastProfile=function(){var p=safe(function(){return localStorage.getItem(KEY+'last');},null);return p&&PID.test(p)&&safe(function(){return localStorage.getItem(KEY+p)!==null;},false)?p:null;};
PL.patch=function(p,fn){ /* change another profile's saved settings (name, lens) safely */
  if(p===PL.pid&&PL.P){fn(PL.P);PL.save();return;}
  if(PL.frozen)return;
  var d=PL.peek(p)||blank();if(newer(d))return;fn(d);safe(function(){localStorage.setItem(KEY+p,JSON.stringify(d));});
};
/* ---------- the family list: one name in every app on this site ----------
   localStorage 'famza_family_v1' (shared by all the labs, so it has no KEY prefix and is never in a backup file):
   {"v":1,"kids":{"aisha":{"name":"Aisha","labs":{"<a lab's KEY>":"p1"},"seen":<ms>}}}
   This app writes only labs[KEY]; it never reads another app's save. A value we do not understand is left alone. Nothing here may ever stop the app. */
var FAM='famza_family_v1';
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function famKey(n){return String(n==null?'':n).replace(/\s+/g,' ').trim().toLowerCase();}
function famRead(){   /* null = leave it alone */
  var raw=localStorage.getItem(FAM);if(raw===null)return {v:1,kids:{}};
  var f=safe(function(){return JSON.parse(raw);},null);
  return isObj(f)&&Number(f.v)===1&&isObj(f.kids)?f:null;
}
/* make our entries match our own profiles. here = the profile now open (the child is "seen" now); typed = true when its name was just typed */
PL.famSync=function(here,typed){
  safe(function(){
    if(PL.frozen)return;
    var f=famRead();if(!f)return;
    var before=JSON.stringify(f),kids=f.kids,mine={};
    PL.profiles().forEach(function(id){
      var d=PL.peek(id),k=famKey(d&&d.name);if(!k||k==='__proto__')return;
      var log=d.brain&&Array.isArray(d.brain.log)?d.brain.log:[],end=log[log.length-1];
      var x={id:id,name:String(d.name).replace(/\s+/g,' ').trim(),seen:id===here?Date.now():Math.max(+(end&&end[0])||0,+d.made||0)};
      if(!has(mine,k)||id===here)mine[k]=x;   /* two profiles with one name: the open one, else the oldest */
    });
    Object.keys(kids).forEach(function(k){
      var e=kids[k];if(has(mine,k)||!isObj(e)||!isObj(e.labs)||!has(e.labs,KEY))return;
      delete e.labs[KEY];if(!Object.keys(e.labs).length)delete kids[k];
    });
    Object.keys(mine).forEach(function(k){
      var x=mine[k],e=has(kids,k)&&isObj(kids[k])?kids[k]:(kids[k]={});
      if(!isObj(e.labs))e.labs={};
      e.labs[KEY]=x.id;
      if(typeof e.name!=='string'||!e.name||(typed&&x.id===here))e.name=x.name;
      e.seen=Math.max(+e.seen||0,x.seen);
    });
    var now=JSON.stringify(f);if(now!==before)localStorage.setItem(FAM,now);
  });
};
/* names the other apps know and this one does not, latest seen first */
PL.famNames=function(){
  return safe(function(){
    var f=famRead();if(!f)return [];
    var own={};PL.profiles().forEach(function(id){var d=PL.peek(id);own[famKey(d&&d.name)]=1;});
    return Object.keys(f.kids).filter(function(k){var e=f.kids[k];return isObj(e)&&typeof e.name==='string'&&e.name.trim()&&!has(own,k)&&!has(own,famKey(e.name));})
      .sort(function(a,b){return (+f.kids[b].seen||0)-(+f.kids[a].seen||0);}).slice(0,8).map(function(k){return f.kids[k].name;});
  },[]);
};
PL.today=function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
PL.touchStreak=function(){
  var P=PL.P,t=PL.today();if(P.streak.last===t)return;
  var y=new Date();y.setDate(y.getDate()-1);
  var ys=y.getFullYear()+'-'+('0'+(y.getMonth()+1)).slice(-2)+'-'+('0'+y.getDate()).slice(-2);
  P.streak.days=P.streak.last===ys?P.streak.days+1:1;P.streak.last=t;PL.save();
};
/* the day streak as it stands now: 0 when the last day played is before yesterday (we never mention a lost streak) */
PL.streakNow=function(){
  var s=PL.P&&PL.P.streak;if(!s||!s.last)return 0;
  var y=new Date();y.setDate(y.getDate()-1);
  var ys=y.getFullYear()+'-'+('0'+(y.getMonth()+1)).slice(-2)+'-'+('0'+y.getDate()).slice(-2);
  return s.last===PL.today()||s.last===ys?Math.floor(+s.days)||0:0;
};

/* ---------- word state (collected words come back over days, as gentle practice) ---------- */
var GAPS=[0,1,3,7,14];
PL.wstate=function(id){return PL.P&&PL.P.words[id]||null;};
PL.collect=function(id){
  if(!PL.words[id]||!PL.P)return false;
  if(PL.P.words[id])return false;
  PL.P.words[id]={seen:Date.now(),box:0,due:Date.now(),ok:0,miss:0};PL.save();return true;
};
PL.grade=function(id,ok){
  var s=PL.wstate(id);if(!s)return;
  if(ok){s.ok++;s.box=Math.min(4,s.box+1);}else{s.miss++;s.box=Math.max(0,s.box-1);}
  s.due=Date.now()+GAPS[s.box]*864e5;PL.save();
};
PL.collected=function(){return PL.wordList.filter(function(w){return PL.P.words[w.id];});};
PL.dueWords=function(){var n=Date.now();return PL.collected().filter(function(w){return PL.P.words[w.id].due<=n&&PL.P.words[w.id].box<4;})
  .sort(function(a,b){return PL.P.words[a.id].due-PL.P.words[b.id].due;});};
PL.knownWords=function(){return PL.collected().filter(function(w){return PL.P.words[w.id].box>=3;});};
PL.wordOfDay=function(hint){ /* hint: the next discovery, so a new word is a taste of what comes next */
  var P=PL.P,k=PL.today();
  if(P.wotd.day===k&&PL.words[P.wotd.id])return PL.words[P.wotd.id];
  var pick=null,due=PL.dueWords();
  if(due.length)pick=due[0];
  if(!pick&&hint&&hint.words){hint.words.forEach(function(id){if(!pick&&PL.words[id]&&!P.words[id])pick=PL.words[id];});}
  if(!pick){
    var lastWorld=P.lastDisc&&PL.discById[P.lastDisc]?(PL.roomById[PL.discById[P.lastDisc].room]||{}).world:null;
    var pool=PL.wordList.filter(function(w){return !P.words[w.id]&&(!lastWorld||(PL.roomById[w.room]||{}).world===lastWorld);});
    if(!pool.length)pool=PL.wordList.filter(function(w){return !P.words[w.id];});
    if(!pool.length)pool=PL.wordList;
    if(pool.length)pick=pool[Math.floor(Math.random()*pool.length)];
  }
  if(pick){P.wotd={day:k,id:pick.id};PL.save();}
  return pick;
};
PL.stars=function(){var n=0;for(var k in PL.P.disc)n+=PL.P.disc[k].stars||0;return n;};
PL.doneCount=function(){return Object.keys(PL.P.disc).length;};

/* ---------- text with tappable words:  {{velocity}}  or  {{velocity|how fast and which way}}  ---------- */
PL.fmt=function(s){
  s=String(s==null?'':s);
  return s.replace(/\{\{([a-z0-9_\-]+)(?:\|([^}]+))?\}\}/gi,function(m,id,txt){
    var w=PL.words[id];if(!w)return txt||id;
    var got=PL.wstate(id);
    return '<button type="button" class="wd'+(got?' got':'')+'" data-w="'+id+'">'+(txt||w.w)+'</button>';
  });
};

/* ---------- sound ---------- */
var AC=null,master=null;
function ac(){
  if(PL.muted())return null;
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.4;master.connect(AC.destination);}catch(e){return null;}}
  if(AC.state!=='running')safe(function(){var p=AC.resume();if(p&&p.catch)p.catch(function(){});});   /* 'suspended', or 'interrupted' on an iPhone or iPad after a call or the lock screen */
  return AC;
}
window.tone=function(f,dur,type,vol,when){
  var a=ac();if(!a)return;
  var t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();
  o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);
};
window.sTap=function(){tone(620,.05,'triangle',.15);};
window.sOk=function(){tone(659,.1,'sine',.25);tone(880,.16,'sine',.25,.1);};
window.sNo=function(){tone(300,.14,'sine',.14);};
window.sFan=function(){tone(523,.12,'sine',.24);tone(659,.12,'sine',.24,.11);tone(784,.12,'sine',.24,.22);tone(1047,.3,'sine',.26,.33);};
PL.audioReady=ac;

/* ---------- reading aloud with the device's own voice ----------
   ONLY voices with localService === true are used: some browsers send the text to an online service for the others, and nothing
   may leave the device. No such voice (or no speech at all) = no read-aloud buttons (the class canRead on <html> shows them). */
PL.canSpeak=('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window);
/* PACK.voiceLang: 'en-GB' by default; a language pack (e.g. 'fr-FR') makes "Say it" use that language's device voice */
PL.LANG=PACK.voiceLang||'en-GB';
function langOf(v){return String(v.lang||'').replace('_','-').toLowerCase();}
PL.voice=function(lang){
  if(!PL.canSpeak)return null;
  lang=(lang||PL.LANG).toLowerCase();var base=lang.split(/[-_]/)[0];
  var vs=(safe(function(){return speechSynthesis.getVoices();},[])||[]);
  vs=Array.prototype.filter.call(vs,function(x){return x.localService===true&&langOf(x).split('-')[0]===base;});
  return vs.filter(function(x){return langOf(x)===lang;})[0]||vs[0]||null;
};
/* the voice for stories and questions: always English (PACK.voiceLang if that is an English one) */
PL.storyVoice=function(){return PL.voice(/^en([-_]|$)/i.test(PL.LANG)?PL.LANG:'en-GB');};
function markVoice(){safe(function(){document.documentElement.classList.toggle('canRead',!!PL.storyVoice());document.documentElement.classList.toggle('canSay',!!PL.voice());});}
markVoice();
if(PL.canSpeak)safe(function(){if(speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',markVoice);else speechSynthesis.onvoiceschanged=markVoice;});
/* plain text of authored HTML */
PL.plain=function(html){
  return String(html==null?'':html).replace(/<[^>]+>/g,' ').replace(/\{\{([a-z0-9_\-]+)(?:\|([^}]+))?\}\}/gi,function(m,id,x){return x||(PL.words[id]?PL.words[id].w:id);}).replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
};
/* the same, ready for a voice: no emoji, and signs said as words */
PL.spoken=function(html){
  return PL.plain(html).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')
    .replace(/_{2,}/g,' blank ').replace(/\u2212/g,' minus ').replace(/\u00D7/g,' times ').replace(/\u00F7/g,' divided by ').replace(/\s=\s/g,' equals ').replace(/\u2192/g,', then ')
    .replace(/[\uD800-\uDFFF\uFE0F\u200D\u20E3\u2300-\u23FF\u25A0-\u27BF\u2B00-\u2BFF]/g,' ').replace(/\s+([.,!?;:])(?!\d)/g,'$1').replace(/([!?])\.(?!\.)/g,'$1').replace(/\s+/g,' ').trim();
};
PL.reading=false;
var talk=[],talkNo=0;   /* the utterances still to come are kept here, or some browsers forget them half way */
function readEnd(){PL.reading=false;talk=[];if(PL.onReadEnd)PL.onReadEnd();}
PL.stopSpeak=function(){var was=PL.reading;talkNo++;if(PL.canSpeak)safe(function(){speechSynthesis.cancel();});if(was)readEnd();};
/* say text sentence by sentence. o = {voice, rate, pitch, queue (true: after what is being said now)} */
function sayIt(text,o){
  var v=o.voice;if(!v||PL.muted()||document.hidden)return false;
  if(!(o.queue&&PL.reading))PL.stopSpeak();
  var parts=(String(text).replace(/\s+/g,' ').match(/.+?[.!?]+["'\u201D\u2019)]*(?=\s|$)|.+$/g)||[]).filter(function(s){return /[A-Za-z0-9\u00C0-\uFFFF]/.test(s);});
  if(!parts.length)return false;
  var no=talkNo;PL.reading=true;
  try{
    parts.forEach(function(s){
      var u=new SpeechSynthesisUtterance(s.trim());u.voice=v;u.lang=v.lang;u.rate=o.rate||.9;if(o.pitch)u.pitch=o.pitch;
      u.onend=u.onerror=function(){if(no!==talkNo)return;var i=talk.indexOf(u);if(i>=0)talk.splice(i,1);if(!talk.length)readEnd();};
      talk.push(u);speechSynthesis.speak(u);
    });
    return true;
  }catch(e){PL.stopSpeak();return false;}
}
function offToast(){if(PL.muted()){PL.toast('🔇 Sound is off. Tap the speaker at the top to turn it on.');return true;}return false;}
PL.speak=function(text){return offToast()?false:sayIt(text,{voice:PL.voice(),rate:.85,pitch:1.05});};
PL.speakLong=function(text){return offToast()?false:sayIt(PL.spoken(text),{voice:PL.storyVoice()});};
/* a story line or a question; auto = started by the "Read to me" switch, so say nothing about a sound that is off */
PL.readAloud=function(text,o){o=o||{};if(!o.auto&&offToast())return false;return sayIt(PL.spoken(text),{voice:PL.storyVoice(),queue:o.queue});};
document.addEventListener('visibilitychange',function(){if(document.hidden)PL.stopSpeak();});
window.addEventListener('pagehide',function(){PL.stopSpeak();});

/* ---------- backup and restore: one JSON file, made and read on this device. Nothing is uploaded. ----------
   The file holds every key of this app (KEY+...) except the undo copy and the automatic safety copies a page kit may keep (..._backup_v1). Putting a file back only touches the keys in the file,
   and first keeps their old values in KEY+'undoRestore', so the last restore can be undone. */
var UNDO=KEY+'undoRestore',FMT=1,MAXFILE=6e6;
function ownKeys(){var a=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(KEY)===0&&k!==UNDO&&!/_backup_v1$/.test(k))a.push(k);}return a.sort();}
PL.backupData=function(){
  var data={};safe(function(){ownKeys().forEach(function(k){data[k]=localStorage.getItem(k);});});
  if(!PL.keeps&&PL.P&&!PL.tooNew)data[KEY+PL.pid]=JSON.stringify(PL.P);   /* the browser is not keeping the progress: the file gets what is on the screen */
  return {kind:'story-lab-backup',format:FMT,app:KEY,title:PACK.title||'',date:new Date().toISOString(),data:data};
};
/* who is inside a set of saved values: [{id,name,done}] */
PL.whoIn=function(data){
  return Object.keys(data).filter(function(k){return PID.test(k.slice(KEY.length))&&data[k];}).sort().map(function(k){
    var d=safe(function(){return JSON.parse(data[k]);},null)||{};
    return {id:k.slice(KEY.length),name:typeof d.name==='string'&&d.name?d.name.slice(0,30):'Explorer',done:d.done&&typeof d.done==='object'?Object.keys(d.done).length:0};
  });
};
function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x);}
function hasTag(x,deep){   /* names and ids in a save never hold a "<": a file that does was not made by this app */
  if(deep>12)return true;
  if(typeof x==='string')return x.indexOf('<')>=0;
  if(x&&typeof x==='object')return Object.keys(x).some(function(k){return k.indexOf('<')>=0||hasTag(x[k],deep+1);});
  return false;
}
/* read a backup file's text -> {ok:true, file} or {ok:false, why:'plain words for a parent'} */
PL.checkBackup=function(text){
  function no(why){return {ok:false,why:why};}
  var bad='This file is damaged, or it is not a backup file from this app. Nothing was changed.';
  if(typeof text!=='string'||!text.trim())return no('This file is empty. Nothing was changed.');
  if(text.length>MAXFILE)return no('This file is too big to be a backup file. Nothing was changed.');
  var f=safe(function(){return JSON.parse(text.replace(/^\uFEFF/,''));},null);
  if(!isObj(f)||f.kind!=='story-lab-backup'||!isObj(f.data))return no(bad);
  if(f.app!==KEY)return no('This backup file belongs to another app'+(typeof f.title==='string'&&f.title?' ('+f.title.slice(0,40)+')':'')+'. Open that app to load it. Nothing was changed.');
  if(!(Number(f.format)<=FMT))return no('This backup file was made by a newer version of the app. Reload this page, then try again. Nothing was changed.');
  var ks=Object.keys(f.data),why='';
  if(!ks.length||ks.length>200)return no(bad);
  ks.forEach(function(k){
    var v=f.data[k];if(why)return;
    if(k.indexOf(KEY)!==0||!/^[A-Za-z0-9_\-]{1,60}$/.test(k.slice(KEY.length))||k===UNDO||typeof v!=='string'){why=bad;return;}
    if(!PID.test(k.slice(KEY.length)))return;
    var d=safe(function(){return JSON.parse(v);},null);
    if(!isObj(d)||hasTag(d,0)||(d.done!=null&&!isObj(d.done))||(d.brain!=null&&!isObj(d.brain))||(d.gadgets!=null&&!Array.isArray(d.gadgets)))why=bad;
    else if(newer(d))why='This backup file was made by a newer version of the app. Reload this page, then try again. Nothing was changed.';
  });
  if(why)return no(why);
  if(!PL.whoIn(f.data).length)return no('There is no saved progress in this file. Nothing was changed.');
  return {ok:true,file:f};
};
function setOrDrop(k,v){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}
/* write a set of values, keeping what they replace. All or nothing: if the storage is full, everything goes back as it was. */
function swapIn(map){
  if(PL.frozen)return true;   /* a second tap while the page is reloading */
  var old={},ks=Object.keys(map),prevUndo=null,okAll=false;
  try{
    prevUndo=localStorage.getItem(UNDO);
    ks.forEach(function(k){old[k]=localStorage.getItem(k);});
    localStorage.setItem(UNDO,JSON.stringify({t:Date.now(),keys:old}));
    ks.forEach(function(k){setOrDrop(k,map[k]);});
    okAll=true;
  }catch(e){
    ks.forEach(function(k){safe(function(){if(k in old&&old[k]===null)localStorage.removeItem(k);});});
    safe(function(){localStorage.removeItem(UNDO);});   /* make room first */
    ks.forEach(function(k){safe(function(){if(old[k]!=null&&localStorage.getItem(k)!==old[k])localStorage.setItem(k,old[k]);});});
    safe(function(){setOrDrop(UNDO,prevUndo);});
  }
  if(okAll)PL.frozen=true;   /* the caller reloads the page now; the progress in memory is out of date */
  return okAll;
}
PL.restoreBackup=function(file){return swapIn(file.data);};
PL.undoInfo=function(){var u=safe(function(){return JSON.parse(localStorage.getItem(UNDO));},null);return isObj(u)&&isObj(u.keys)&&Object.keys(u.keys).every(function(k){return k.indexOf(KEY)===0&&k!==UNDO;})?u:null;};
PL.undoRestore=function(){var u=PL.undoInfo();return u?swapIn(u.keys):false;};
/* another tab of this app has just put a backup back: this tab holds old progress and must not save over it */
window.addEventListener('storage',function(e){if(e.key===UNDO&&e.newValue){PL.frozen=true;location.reload();}});

/* ---------- toast ---------- */
PL.toast=function(html){
  var t=$('toast');if(!t)return;t.innerHTML=html;t.style.display='block';
  clearTimeout(PL.toast._t);PL.toast._t=setTimeout(function(){t.style.display='none';},Math.max(2600,(t.textContent||'').length*70));   /* longer words stay longer */
};
})();
