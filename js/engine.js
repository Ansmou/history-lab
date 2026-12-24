/* Story Lab engine (subject-neutral). The home bench, the story map of a world, and the story-first episode player.
   Every name, world, line of cast dialogue and colour comes from window.PACK (js/pack.js); never write a subject or a cast member here.
   Toys: a function = canvas toy (simlib); an object {type:...} = a toy type from js/toykit.js (NEXT.TOYS).
   Age features: all worlds open (PACK.openWorlds), an age tag per chapter (episode.age), optional Brain-buster questions (q.hard),
   and "save it for later: ask a grown-up" (P.later, shown to the child and on the grown-ups page).
   Flow:
   (riddle warm-up from earlier stories) -> story hook -> predict -> play with the toy -> reveal (the words) -> "but WHY?" ->
   (optional faded worked examples: episode.worked + episode.fade) ->
   Your Turn (with "how sure are you?", a hint and one retry after a wrong first answer; missed ones come back once at the end) ->
   a gadget for the workshop -> a cliffhanger into the next chapter. A 12+ chapter starts with an optional ready check (episode.ready / PACK.ready).
   A child who stops part-way finds "Carry on" the next time (P.prog, additive: see "the place inside a chapter").
   Optional ways of an app that came onto this engine with children already using it (Physics Lab), all OFF unless its pack turns them on:
   PACK.openAll (every chapter open), PACK.ageNote (a note before a 10+ or 12+ chapter), PACK.stepStrip (the row of steps at the top of a
   chapter), PACK.laterClassic (the first form of "save it for later"), PACK.oldProfiles (progress from an earlier build, offered once).
   Every answer is logged by concept in brain.js, for the grown-ups' report. */
(function(){
'use strict';
var PL=window.PL,$=PL.$,esc=PL.esc,clamp=PL.clamp,safe=PL.safe,NEXT=window.NEXT,B=NEXT.B;
var scr=function(){return $('screen');};
var PACK=window.PACK||{},CAST=PACK.cast||{},ROLES=PACK.roles||{},TXT=PACK.text||{};
var NAMES={};Object.keys(CAST).forEach(function(k){NAMES[k]=CAST[k].name||k;});if(!NAMES.narrator)NAMES.narrator='The story';
var SERIES={};(PACK.worlds||[]).forEach(function(w){SERIES[w.id]=w.serial||w.name;});
var TEACHER=ROLES.teacher,ASKER=ROLES.asker,PUPIL=ROLES.pupil,RIDDLER=ROLES.riddler||ROLES.teacher;
function T(k,d){var v=TXT[k];return v==null?d:v;}
function pickT(k,d){var v=TXT[k];return Array.isArray(v)&&v.length?v[Math.floor(Math.random()*v.length)]:(v||d);}
var OPEN_ALL=PACK.openAll===true,AGE_NOTE=PACK.ageNote===true,STRIP=PACK.stepStrip===true,LATER1=PACK.laterClassic===true;
/* cast colours for the speaker label */
(function(){var css='';Object.keys(CAST).forEach(function(k){if(CAST[k].color)css+='.dlg .who.'+k+'{background:'+CAST[k].color+'}';});
  if(css){var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);}})();
var sim={on:false,raf:0,api:null,last:0};
var typer=null,homeTimer=null;
var SB=PL.RM?'auto':'smooth';   /* scrolling: no glide for people who asked for less motion */

/* ---------- small helpers ---------- */
function stopSim(){sim.on=false;if(sim.raf)cancelAnimationFrame(sim.raf);sim.raf=0;if(sim.api&&sim.api.cleanup)safe(function(){sim.api.cleanup();});sim.api=null;}
function stopTyper(){if(typer){clearInterval(typer.timer);typer=null;}var g=$('stg');if(g)g.classList.remove('typing');}
function bind(id,fn){var e=$(id);if(e)e.onclick=function(ev){SFX.tap();fn(ev);};return e;}
function shuffle(a){return PL.shuffle(a);}
function done(id){return !!(PL.P.done&&PL.P.done[id]);}
function pickOne(a){return a[Math.floor(Math.random()*a.length)];}
function wordsIn(s){var r=[],m,re=/\{\{([a-z0-9_\-]+)/gi;s=String(s==null?'':s);while((m=re.exec(s)))if(r.indexOf(m[1])<0)r.push(m[1]);return r;}
function qWords(q){return wordsIn([q.q,q.why,q.think,q.peek].concat((q.opts||[]).map(function(o){return typeof o==='object'?o.t:o;})).join(' '));}
function worldEps(wid){return NEXT.episodes.filter(function(e){return e.world===wid;});}
function nextEpOf(wid){var l=worldEps(wid);for(var i=0;i<l.length;i++)if(!done(l[i].id))return l[i];return null;}
/* the chapter after this one in story order (used by "Next chapter"): next.to, else the next one in the same world */
function followOn(e){if(e.next&&e.next.to&&NEXT.byId[e.next.to])return NEXT.byId[e.next.to];var l=worldEps(e.world),i=l.indexOf(e);return i>=0&&i+1<l.length?l[i+1]:(OPEN_ALL&&!(e.next&&e.next.to)?nextEpOf(e.world):null);}
/* the chapter (in another world) whose cliffhanger leads into this one, if any */
function leadsFrom(e){return NEXT.episodes.filter(function(x){return x.next&&x.next.to===e.id;})[0]||null;}
/* a chapter opens when the one before it is done (the first chapter of a world opens when the cliffhanger that leads into it is done) */
/* age feature: with PACK.openWorlds (default on) the first chapter of EVERY world is open, so a hard world is never a wall */
/* PACK.openAll: every chapter is open from the start (children explore by interest); the map still marks a suggested "start here" chapter */
function isOpen(e){if(OPEN_ALL)return !!e;var l=worldEps(e.world),i=l.indexOf(e);if(i>0)return done(l[i-1].id);if(PACK.openWorlds!==false)return true;var f=leadsFrom(e);return !f||done(f.id);}
var AVATARS=(PACK.avatars&&PACK.avatars.length?PACK.avatars:Object.keys(CAST).filter(function(k){return k!=='narrator';}).slice(0,4));
function nameOf(p){var d=PL.peek(p);return d&&d.name?d.name:'Explorer';}
/* a profile with no buddy saved: PACK.save.legacyIds names the buddy of a profile from an earlier build; else the next of PACK.avatarDefaults (default: all the buddies) in turn */
var AV_OLD=(PACK.save&&PACK.save.legacyIds)||{},AV_DEF=PACK.avatarDefaults&&PACK.avatarDefaults.length?PACK.avatarDefaults:AVATARS;
function avatarOf(p,i){var d=PL.peek(p);return d&&AVATARS.indexOf(d.avatar)>=0?d.avatar:(Object.prototype.hasOwnProperty.call(AV_OLD,p)?AV_OLD[p]:AV_DEF[(i||0)%AV_DEF.length]);}
function ageN(e){return (e&&parseInt(e.age,10))||8;}
/* the age tag of a chapter. With PACK.ageNote only 10+ and 12+ chapters carry one, and only on the map (bar = the chapter's title bar) */
function ageTag(e,bar){return e&&e.age&&!(AGE_NOTE&&(bar||ageN(e)<=8))?'<span class="age a'+String(e.age).replace('+','')+'">'+esc(e.age)+'</span>':'';}
/* ---------- keyboard and screen-reader help: where the focus goes when the screen changes, and a polite announcer ----------
   KB = this person is using the keyboard just now: a Tab switches it on, and so does Enter, Space or an arrow key outside a text box
   (a phone's own keyboard must not count); any touch or click switches it off. <html class="kbd"> follows it.
   focusOn(el): when a screen or a step changes, the button that was pressed is gone and the focus would fall back to the page. Put it at the
   start of what is new instead: a heading or a region, not a button, so a second Enter can never press something by accident.
   ONLY FOR KEYBOARD USERS (KB): for touch and mouse nothing is moved at all, so nothing can change for them. (Even a focus() that does not
   scroll makes the browser forget its scroll anchor, and the page then sits a few pixels differently while a line is being typed.)
   It never scrolls, it is left out while the app starts, and the ring round such a place is drawn by css [data-fx].
   The move itself waits until the code that is drawing the new step has finished (a microtask): focus() makes the browser lay the page out,
   and doing that half-way through a redraw would cut the scroll position short. The last place asked for wins.
   announce(html, who): words that appear by themselves (the speech bubble, a hint) are also put, once, in a hidden polite live region. */
var KB=false,FOCN=0,BOOT=true,fWant=null,fDue=false,srBox=null,srLast='',srAt=0;
function kbSet(on){if(KB===on)return;KB=on;var c=document.documentElement.classList;if(on)c.add('kbd');else c.remove('kbd');}
document.addEventListener('keydown',function(e){var k=e.key||'';if(k==='Tab'||((k==='Enter'||k===' '||k.indexOf('Arrow')===0)&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'')))kbSet(true);},true);
['pointerdown','touchstart'].forEach(function(n){document.addEventListener(n,function(){kbSet(false);},true);});
function focusOn(el){
  if(!el||!el.focus||BOOT)return false;
  FOCN++;
  if(!KB)return false;
  fWant=el;
  if(!fDue){fDue=true;if(window.Promise)Promise.resolve().then(focusNow);else setTimeout(focusNow,0);}
  return true;
}
function focusNow(){
  var el=fWant;fDue=false;fWant=null;
  if(!el||!document.documentElement.contains(el))return;
  if(el.tabIndex<0&&!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');
  if(el.getAttribute('tabindex')==='-1')el.setAttribute('data-fx','');   /* a heading or a region: css draws its ring. A real button keeps the browser's own */
  try{el.focus({preventScroll:true});}catch(e){safe(function(){el.focus();});}
}
function focusLost(){var a=document.activeElement;return !a||a===document.body||!document.documentElement.contains(a);}
function headOf(){var s=scr();return s.querySelector('.bar h1')||s.querySelector('h2')||s.querySelector('.sign');}
/* the grown-ups page draws itself again in place (a child's tab, a new name, "We talked about it"): a keyboard user gets the focus back on
   the very same control when it is still there (a tab), otherwise on the place named by sel, otherwise on the heading. Never on another button. */
function fSig(e){var d=Array.prototype.map.call(e.attributes,function(a){return a.name.indexOf('data-')===0&&a.name!=='data-fx'?' '+a.name+'='+a.value:'';}).join('');return e.id||d?e.tagName+'#'+e.id+d:'';}
function again(fn,sel){
  var a=document.activeElement,sg=a&&a!==document.body&&scr().contains(a)?fSig(a):'',e=null;
  fn();
  if(sg)e=Array.prototype.filter.call(scr().querySelectorAll('button'),function(x){return !x.disabled&&fSig(x)===sg;})[0]||null;
  focusOn(e||(sel&&scr().querySelector(sel))||headOf());
}
(function(){
  srBox=document.createElement('div');srBox.id='srSay';srBox.setAttribute('role','log');srBox.setAttribute('aria-live','polite');srBox.setAttribute('aria-atomic','false');srBox.setAttribute('aria-relevant','additions');
  srBox.style.cssText='position:absolute;left:0;top:0;width:1px;height:1px;margin:0;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;pointer-events:none';
  ($('stage')||document.body||document.documentElement).appendChild(srBox);
})();
function announce(html,who){
  var t=PL.spoken(html),now=Date.now();if(!t)return;
  /* a toy type that already keeps these very words in a live region of its own says them itself */
  var tw=$('toy'),td=$('toyDom');
  if(tw&&!tw.hidden&&td&&!td.hidden&&Array.prototype.some.call(td.querySelectorAll('[aria-live]'),function(x){return PL.spoken(esc(x.textContent))===t;}))return;
  if(who&&who!=='narrator'&&NAMES[who])t=NAMES[who]+': '+t;
  if(t===srLast&&now-srAt<400)return;
  srLast=t;srAt=now;
  var nav=NAV;
  setTimeout(function(){   /* a moment later, so it is heard after the place that has just been given the focus */
    if(nav!==NAV)return;
    var d=document.createElement('div');d.textContent=t;srBox.appendChild(d);
    setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},12000);
  },150);
}
/* ---------- "save it for later": questions a child wants to ask a grown-up about (P.later; additive) ---------- */
/* PACK.laterClassic (the first form, Physics Lab's): who to ask is a setting on the device (KEY+'askWho', typed on the grown-ups page);
   P.later = [{qid, ep, t}], and a question that is answered right or talked about is taken off the list (no `done`, no limit of 60) */
function askWho(){if(LATER1){var v=safe(function(){return localStorage.getItem(PL.KEY+'askWho');},null);if(v)return v;}return T('askWho','a grown-up');}
function qById(qid){
  var m=/^(.*):([trm])(\d+)$/.exec(String(qid||''));if(!m)return null;var d=NEXT.byId[m[1]];if(!d)return null;
  return ((m[2]==='t'?d.turn:(m[2]==='m'?d.more:d.recall))||[])[+m[3]]||null;
}
function laterList(){if(!Array.isArray(PL.P.later))PL.P.later=[];return PL.P.later;}
function laterAdd(qid,ep){
  var L=laterList();
  if(LATER1){if(!qid)return;if(!L.some(function(x){return x.qid===qid;}))L.push({qid:qid,ep:ep||String(qid).split(':')[0],t:Date.now()});PL.save();return;}
  if(L.some(function(x){return x.qid===qid&&!x.done;}))return;L.push({qid:qid,ep:ep||'',t:Date.now(),done:0});if(L.length>60)L.splice(0,L.length-60);PL.save();
}
function laterOpen(){return laterList().filter(function(x){return (LATER1||!x.done)&&qById(x.qid);});}
function laterDrop(qid){var L=laterList();for(var i=L.length-1;i>=0;i--)if(L[i].qid===qid)L.splice(i,1);PL.save();}   /* classic form only */
function rightText(q){
  var t=q.type||'mc';
  if(t==='mc'||t==='teach'){var o=q.opts[q.a];return typeof o==='object'?o.t:o;}
  if(t==='fill')return q.a;if(t==='num')return q.a+' '+(q.unit||'');if(t==='order')return q.items.join(' → ');return '';
}

/* ---------- sound on/off: one button at the top right of every screen (left out where the shared kit already shows one) ---------- */
function sndHTML(){
  if(window.LM&&LM.isMuted)return '';
  var m=PL.muted();return '<button type="button" class="snd" aria-label="'+(m?'Sound is off. Turn it on':'Sound is on. Turn it off')+'">'+(m?'🔇':'🔊')+'</button>';
}
/* ---------- "Read to me": 🔊 buttons on bubbles, questions and answers, and a switch (P.readMe, additive) that reads each new one by itself ----------
   core.js finds a voice that lives on the device; without one, CSS keeps every .rd button hidden and nothing is read. */
var sayNow='';   /* the line now in the speech bubble */
function rdHTML(kind,label){return '<button type="button" class="btn sm rd" data-rd="'+kind+'"><span class="r0">🔊 '+label+'</span><span class="r1">⏹ Stop</span></button>';}
function autoRead(){return !!(PL.P&&PL.P.readMe===true&&!PL.muted()&&PL.storyVoice());}
/* the words on a piece of the page, block by block, without the read button itself; escaped, because PL.spoken expects HTML */
function domText(el){
  if(!el)return '';var c=el.cloneNode(true);
  Array.prototype.forEach.call(c.querySelectorAll('.rd'),function(x){x.parentNode.removeChild(x);});
  Array.prototype.forEach.call(c.querySelectorAll('.blank'),function(x){if(!x.textContent.trim()||x.textContent==='\u00a0')x.textContent=' blank ';});
  var out=[];
  Array.prototype.forEach.call(c.childNodes,function(n){var t=String(n.textContent||'').trim();if(!t)return;if(n.nodeType===1&&/^(DIV|P|LI|B)$/.test(n.tagName)){out.push(/[.!?:]["'\u201D\u2019)]*$/.test(t)?t:t+'.');}else out.push(t);});
  return esc(out.join(' '));
}
function qReadText(card){
  var out=[domText(card.querySelector('.qtext'))];
  Array.prototype.forEach.call(card.querySelectorAll('.opt:not([disabled]),.bk:not([disabled])'),function(b){out.push(esc(b.textContent.trim().replace(/[.]$/,''))+'.');});
  return out.join(' ');
}
function rdText(b){
  var k=b.getAttribute('data-rd');
  if(k==='dlg')return sayNow;
  if(k==='q')return qReadText(b.closest('.qc'));
  if(k==='fb')return domText(b.closest('.fb'));
  return domText(b.closest('.msg'));
}
PL.onReadEnd=function(){Array.prototype.forEach.call(document.querySelectorAll('.rd.on'),function(x){x.classList.remove('on');});};
document.addEventListener('click',function(e){   /* capture: runs before the button's own click, so moving on always stops the voice first */
  var t=e.target;if(!t||!t.closest)return;
  var r=t.closest('.rd'),s=t.closest('.snd');
  if(r){
    e.stopPropagation();e.preventDefault();
    var was=r.classList.contains('on');PL.stopSpeak();
    if(!was&&PL.readAloud(rdText(r)))r.classList.add('on');
    return;
  }
  if(s){e.stopPropagation();PL.setMuted(!PL.muted());s.outerHTML=sndHTML();s=document.querySelector('.snd');if(s)s.focus();SFX.pop();return;}
  if(!PL.reading)return;
  if((typer&&t.closest('#dlg'))||t.closest('#toy'))return;   /* only finishing the line, or playing while the tip is read */
  if(t.closest('button,a,#dlg,.sheetOv'))PL.stopSpeak();
},true);

/* typewriter with a little voice per character (tap to finish a line at once) */
function typeText(el,html,who,cb){
  stopTyper();el.innerHTML=html;
  var read=false;
  if(el.id==='say'){sayNow=html;if(autoRead())read=PL.readAloud(html,{auto:true});}
  if(!read)announce(html,who);   /* for a screen reader: the whole line, once, not letter by letter */
  var stg0=$('stg');if(stg0&&ST.on)stg0.classList.add('typing');
  var nodes=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){nodes.push({n:n,t:n.nodeValue});n.nodeValue='';}
  var ni=0,ci=0,tick=0,fin=false;
  function finish(){if(fin)return;fin=true;stopTyper();nodes.forEach(function(o){o.n.nodeValue=o.t;});if(cb)cb();}
  if(PL.RM||!nodes.length){finish();return;}
  var timer=setInterval(function(){
    var added=0;
    while(added<3&&ni<nodes.length){
      var o=nodes[ni];ci++;o.n.nodeValue=o.t.slice(0,ci);added++;
      if(/\S/.test(o.t.charAt(ci-1))&&(tick++%2===0)&&!PL.reading)SFX.blip(who);
      if(ci>=o.t.length){ni++;ci=0;}
    }
    if(ni>=nodes.length)finish();
  },30);
  typer={timer:timer,finish:finish};
}

/* ---------- the stage: the cast in front of the current scene ---------- */
var STG=PACK.stage||{people:{},small:{}};
/* the stage: people stand at PACK.stage.people[key]=[x,scale]; small members sit at PACK.stage.small[key]=[x,y,scale].
   A small member who speaks gets the whole stage. b.sky (or episode.sky) is passed to the scene ('dusk','night' outdoors).
   PLACES: a chapter happens in ART.scenes[episode.scene] (default PACK.scene). A beat with scene:'key' moves the story from that beat on
   (to the end of that run of beats). The scene function also gets o.world, so a world can dress its places differently.
   GUESTS: a guest is a PACK.cast member who is not in PACK.stage. episode.guest:'key' puts them on stage for the whole chapter; a beat with
   who:'key' lets them speak (they appear even without episode.guest). While a guest is on stage everyone is squeezed together:
   PACK.stage.withGuest={people:{},small:{},guest:[x,scale]} picks the spots by hand, otherwise it is worked out. PACK.cast[key].scale sizes a guest.
   SPEECH BUBBLES: inside a chapter whoever speaks (not the narrator) gets a bubble over their head: three bouncing dots while the line types,
   then an emoji for their face. The home bench, word book and riddles show no bubbles and always use the home scene. */
var ST={on:false,world:null,scene:null,guest:null,sky:null};
/* PACK.stage.holds = {key: prop}: what a cast member holds on the engine's own screens (the guess, a reaction to an answer, the end of a
   chapter, the ready check) when that is not their everyday thing. Default: nothing special. */
var HOLDS=STG.holds||{};
function stageOn(d){ST.on=true;ST.world=d.world||null;ST.scene=d.scene||null;ST.guest=d.guest||null;ST.sky=d.sky||null;}
function stageOff(){ST.on=false;ST.world=null;ST.scene=null;ST.guest=null;ST.sky=null;if(window.ART)ART.ctx={world:null,scene:null};}   /* outside a chapter nobody wears a world's outfit (the buddy pictures) */
function isGuest(id){return !!(id&&id!=='narrator'&&CAST[id]&&!(STG.people&&STG.people[id])&&!(STG.small&&STG.small[id]));}
var EMO={happy:'😄',think:'🤔',wow:'❗',cheer:'🎉',smug:'😏'};
/* a comic speech bubble over a speaker's head: three bouncing dots while typing, an emoji when the line is done (CSS swaps them) */
function bubbleSVG(cx,tipY,face,side){
  var w=64,h=44,x=clamp(cx,226+w/2,574-w/2),by=tipY-12-h;if(by<6)by=6;
  var tx=clamp(cx,x-w/2+14,x+w/2-14);
  if(side){x=cx;by=tipY;tx=x-w/2;}
  var emo=EMO[face]||'💬';
  return '<g class="sbub" style="transform-origin:'+Math.round(tx)+'px '+Math.round(by+h+10)+'px">'
   +'<path d="M'+(x-w/2+10)+' '+by+' H'+(x+w/2-10)+' Q'+(x+w/2)+' '+by+' '+(x+w/2)+' '+(by+10)+' V'+(by+h-10)+' Q'+(x+w/2)+' '+(by+h)+' '+(x+w/2-10)+' '+(by+h)+' H'+(tx+8)+' L'+tx+' '+(by+h+10)+' L'+(tx-4)+' '+(by+h)+' H'+(x-w/2+10)+' Q'+(x-w/2)+' '+(by+h)+' '+(x-w/2)+' '+(by+h-10)+' V'+(by+10)+' Q'+(x-w/2)+' '+by+' '+(x-w/2+10)+' '+by+'Z" fill="#fff" stroke="#3b2a1d" stroke-width="3" stroke-linejoin="round"/>'
   +'<g class="bdots" fill="#3b2a1d"><circle class="bd d1" cx="'+(x-14)+'" cy="'+(by+h/2)+'" r="4.5"/><circle class="bd d2" cx="'+x+'" cy="'+(by+h/2)+'" r="4.5"/><circle class="bd d3" cx="'+(x+14)+'" cy="'+(by+h/2)+'" r="4.5"/></g>'
   +'<text class="bem" x="'+x+'" y="'+(by+h/2+9)+'" text-anchor="middle" font-size="26">'+emo+'</text></g>';
}
/* where everyone stands when a guest joins: PACK.stage.withGuest, or the people shrunk and spread over the middle of the stage, guest on the right */
function guestLayout(){
  if(STG.withGuest)return STG.withGuest;
  var pp=STG.people||{},keys=Object.keys(pp).sort(function(a,b){return pp[a][0]-pp[b][0];}),n=keys.length+1;
  var mx=.72;keys.forEach(function(k){if(pp[k][1]>mx)mx=pp[k][1];});
  var span=Math.min(245,82*(n-1)),x0=375-span/2,lay={people:{},small:{},guest:[Math.round(x0+span),.72]};
  keys.forEach(function(k,i){lay.people[k]=[Math.round(x0+i*span/(n-1)),Math.round(pp[k][1]*.72/mx*100)/100];});
  Object.keys(STG.small||{}).forEach(function(k,j){lay.small[k]=[550+33*j,334,.34];});
  return lay;
}
function stageSVG(speaker,faces,holds,sky,radio){
  faces=faces||{};holds=holds||{};
  var scene=ST.on?ST.scene:null,world=ST.on?ST.world:null;
  /* the chapter's sky for every draw in the chapter (predict screen, reactions). PACK.skyInStoryOnly: only the story lines get it (beat() passes it);
     the guess, the reactions and the end card show the place under its own sky, as Physics Lab always has */
  if(!sky&&ST.on&&ST.sky&&PACK.skyInStoryOnly!==true)sky=ST.sky;
  ART.ctx={world:world,scene:scene};   /* cast drawings may read ART.ctx.world to change outfit per world */
  var vo=function(inner){return ART.vista({sky:sky,scene:scene,world:world,inner:inner});};
  var bub=ST.on&&speaker&&speaker!=='narrator';
  var sc=ART.castOf(speaker);
  if(sc&&sc.small){
    return vo(ART.place(speaker,400,334,1.7,faces[speaker]||'happy',null,'speaking')+(bub?bubbleSVG(520,140,faces[speaker]||'happy',true):''));
  }
  var g=isGuest(speaker)?speaker:(ST.on&&isGuest(ST.guest)?ST.guest:null),rad=!!(radio&&isGuest(speaker));   /* radio: a guest heard on a radio, not on stage */
  var lay=g?guestLayout():null,pp=lay?lay.people:(STG.people||{}),sm=lay?lay.small:(STG.small||{});
  var inner='',head={};
  Object.keys(pp).forEach(function(k){var p=pp[k],dh=CAST[k]&&CAST[k].hold,y=k===TEACHER?340:334;
    inner+=ART.place(k,p[0],y,p[1],faces[k]||'happy',holds[k]===undefined?dh:holds[k],speaker===k?'speaking':'');head[k]=[p[0],y-196*p[1]];});
  if(rad){
    var rp=lay.guest||[497,.72];
    inner+='<g class="pl radio'+(speaker===g?' speaking':'')+'" transform="translate('+(rp[0]-36)+' '+(334-68)+') scale(.72)">'+(ART.props.radio||'')+'</g>';
    head[g]=[rp[0],334-72];
  }else if(g){
    var gp=lay.guest||[497,.72],gc=ART.castOf(g),gsm=!!(gc&&gc.small),gs=(CAST[g]&&CAST[g].scale)||(gsm?.5:gp[1]);
    inner+=ART.place(g,gp[0],334,gs,faces[g]||'happy',holds[g]===undefined?(CAST[g]&&CAST[g].hold):holds[g],speaker===g?'speaking':'');
    head[g]=[gp[0],334-(gsm?98:196)*gs];
  }
  Object.keys(sm).forEach(function(k){var p=sm[k];inner+=ART.place(k,p[0],p[1],p[2],'happy',null,'');});
  if(bub&&head[speaker])inner+=bubbleSVG(head[speaker][0],head[speaker][1]-4,faces[speaker]||'happy');
  return vo(inner);
}
/* a burst of confetti over the stage (skipped for people who asked for less motion) */
function burst(box){
  if(!box||PL.RM)return;
  var d=document.createElement('div');d.className='fxb';
  var cols=['#ffd166','#e2574c','#3f87c9','#5fa84f','#f29a4a','#c2467d'],h='';
  for(var i=0;i<22;i++){var a=Math.random()*6.283,r=50+Math.random()*110;h+='<i style="--dx:'+Math.round(Math.cos(a)*r)+'px;--dy:'+Math.round(Math.sin(a)*r-50)+'px;--c:'+cols[i%cols.length]+';--d:'+Math.round(Math.random()*140)+'ms"></i>';}
  d.innerHTML=h;box.appendChild(d);setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},1500);
}
/* the cast reacts to an answer: cheer, "wow!" (a confident answer turned out different: a good surprise) or a thoughtful look */
function react(kind){
  var stg=$('stg');if(!stg)return;
  var f={};Object.keys(STG.people||{}).forEach(function(k){f[k]=kind==='cheer'?'cheer':(kind==='wow'?(k===TEACHER?'smug':'wow'):(kind==='think'?(k===TEACHER?'happy':'think'):'happy'));});
  var html=stageSVG('',f,HOLDS);
  if(kind==='cheer')html=html.replace(/class="pl /g,'class="pl cheering ');
  stg.innerHTML=html;if(kind==='cheer')burst(stg);
}

/* ---------- the browser is not keeping the progress (PL.keeps, core.js): tell the grown-ups, once over the page and then in the page ---------- */
function keepText(){return PL.keepWhy==='full'?'There is no room left in this browser. Save a backup file on the grown-ups page before you close this page. You can load it in another browser.':'This browser does not let the app save. You can still play, but the progress goes when this page closes. A private window, or a setting that blocks site data, can cause this. To keep today’s progress, save a backup file on the grown-ups page.';}
function keepCard(){return PL.keeps?'':'<div class="card keepNo"><b>Grown-ups: progress is not being saved.</b> '+esc(keepText())+'</div>';}
var keepTold=false;
function keepTell(){
  if(PL.keeps||keepTold||BOOT)return;keepTold=true;
  var d=document.createElement('div');d.className='keepBar';d.setAttribute('role','alert');
  d.innerHTML='<p><b>Grown-ups: progress is not being saved.</b> '+esc(keepText())+'</p><div class="btnRow mid"><button class="btn sm go" type="button">OK</button></div>';
  $('stage').appendChild(d);
  d.querySelector('button').onclick=function(){SFX.tap();if(d.parentNode)d.parentNode.removeChild(d);};
}
PL.onKeeps=function(){if(!PL.keeps)keepTell();};
/* another tab has saved this child, or the Back button brought an old copy of this page back: show what is saved now.
   Inside a chapter nothing is redrawn (core.js has already put the two together) */
function takeFresh(){if(BOOT||cur.s==='gu')return;if(PL.fresh()&&(cur.s==='home'||cur.s==='world'||cur.s==='words'))render();}
window.addEventListener('storage',function(e){if(PL.P&&e.key===PL.KEY+PL.pid&&e.newValue!==null)takeFresh();});
window.addEventListener('pageshow',function(e){if(e.persisted)takeFresh();});
document.addEventListener('visibilitychange',function(){if(!document.hidden)takeFresh();});

/* ---------- the workshop home ---------- */
var CRATES=NEXT.WORLDS;
/* a player who has not answered or finished anything yet is new: no "welcome back" */
function playedBefore(){var P=PL.P||{};return !!(Object.keys(P.done||{}).length||(P.brain&&P.brain.log&&P.brain.log.length));}
function greets(){
  var nm=PL.P.name?esc(PL.P.name):'';
  var list=!nm&&TXT.greetsNoName&&TXT.greetsNoName.length?TXT.greetsNoName:(TXT.greets&&TXT.greets.length?TXT.greets:['Welcome back, {name}!']);   /* greetsNoName: for a profile from an earlier build that has no name */
  return list.map(function(s){if(!playedBefore())s=s.replace(/^Welcome back,/,'Welcome,');return s.replace(/\{name\}/g,nm||'explorer');});
}
var SOON=TXT.soon&&TXT.soon.length?TXT.soon:['That corner is still being built. Come back soon!'];
function teacherSay(html,speaking){
  var b=$('bub');if(!b)return;
  var f={};f[TEACHER]='happy';
  var st=$('hstage');if(st){st.innerHTML=stageSVG(speaking===false?'':TEACHER,f,{});st.appendChild(b);}   /* the bubble lives inside the stage: put it back after the redraw */
  typeText(b,html,TEACHER);
}
function rmLabel(){return '🔊 Read to me: '+(PL.P.readMe===true?'on':'off');}
function home(){
  stopSim();stopTyper();closeSheet();document.onkeydown=null;
  var P=PL.P,n=PL.collected().length,gadgets=P.gadgets||[];
  var h='<div class="bar" style="justify-content:center">'+signHTML()+sndHTML()+'</div>'
   +'<div class="stageBox" id="hstage">'+stageSVG('',{})+'</div><div class="bubble" id="bub" style="position:absolute"></div>'
   +'<div class="shelf" id="shelf"></div><div class="shelfBoard"></div>'
   +'<div class="bench">'+keepCard()+(PL.streakNow()>=2?'<div class="streak">🌟 '+PL.streakNow()+' days in a row</div>':'')+'<div class="crates" id="crates"></div>'
   +'<div class="foot"><button class="btn sm" id="whoBtn" type="button">👤 '+esc(P.name||'Explorer')+' ▾</button><button class="btn sm" id="guBtn" type="button">📊 For grown-ups</button><button class="btn sm rdSw" id="rmBtn" type="button" aria-pressed="'+(P.readMe===true)+'">'+rmLabel()+'</button>'+(PACK.homeLink?'<button class="btn sm" id="hlBtn" type="button">'+esc(PACK.homeLink.text)+'</button>':'')+'</div></div>';
  scr().innerHTML=h;
  var stg=$('hstage'),bub=$('bub');stg.appendChild(bub);bub.style.position='absolute';
  var sh='',ns=Math.max(6,gadgets.length+1);for(var i=0;i<ns;i++)sh+=gadgets[i]?'<div class="slot has" title="'+esc(gadgets[i])+'">'+ART.gadget(gadgets[i])+'</div>':'<div class="slot">?</div>';
  $('shelf').innerHTML=sh;
  var c='';
  CRATES.forEach(function(k){
    var eps=worldEps(k.id),ready=eps.length>0,nx=ready?nextEpOf(k.id):null;if(nx&&!isOpen(nx))nx=null;var doneN=eps.filter(function(e){return done(e.id);}).length;
    /* every world has an open chapter, so only a world already started wobbles (or the first world for a brand-new explorer, with a START tag) */
    var first=k===CRATES[0]&&!Object.keys(P.done||{}).length;
    var wob=nx&&(doneN>0||first);
    c+='<button class="crate'+(wob?' rec':'')+(ready?'':' soon')+'" type="button" data-c="'+k.id+'">'+(nx?'<span class="tag">'+(doneN?'NEXT':first?'START':'NEW')+'</span>':'')+ART.prop(k.prop)+'<span>'+esc(k.name)+'</span>'+(ready?'<small>'+doneN+' of '+eps.length+' stories</small>':'<small>soon</small>')+'</button>';
  });
  c+='<button class="crate" type="button" data-c="book">'+ART.prop('book')+'<span>My Word Book</span><small>'+n+' words</small></button>';
  var pool=B.pool().length;
  if(pool){var dc=B.dueCount();c+='<button class="crate'+(dc?' rec':'')+'" type="button" data-c="riddles">'+(dc?'<span class="tag">READY</span>':'')+ART.prop(ART.props.riddle?'riddle':'book')+'<span>'+esc(T('riddleCrate','Riddles'))+'</span><small>'+(dc?'some are ready':'all caught up')+'</small></button>';}
  var lo=laterOpen().length;
  if(lo)c+=LATER1?'<button class="crate rec" type="button" data-c="later"><span class="tag">'+lo+'</span><span class="lateIc" aria-hidden="true">🙋</span><span>My questions for later</span><small>ask '+esc(askWho())+'</small></button>'
    :'<button class="crate" type="button" data-c="later">'+ART.prop('book')+'<span>My questions for later</span><small>'+lo+' saved</small></button>';
  $('crates').innerHTML=c;
  Array.prototype.forEach.call(document.querySelectorAll('.crate'),function(b){b.onclick=function(){
    SFX.tap();var id=b.getAttribute('data-c');
    if(id==='book'){go('words');return;}
    if(id==='riddles'){SFX.swish();go('riddles');return;}
    if(id==='later'){if(LATER1)SFX.swish();go('later');return;}
    var eps=worldEps(id);
    if(eps.length){SFX.swish();go('world',{id:id});}
    else{castSfx(RIDDLER);teacherSay(pickOne(SOON));}
  };});
  bind('whoBtn',function(){go('who');});bind('guBtn',function(){go('gu',{});});
  bind('rmBtn',function(){P.readMe=P.readMe!==true;PL.save();var b=$('rmBtn');b.innerHTML=rmLabel();b.setAttribute('aria-pressed',String(P.readMe));if(P.readMe)PL.readAloud('I will read the stories to you.');});
  if(PACK.homeLink)bind('hlBtn',function(){SFX.tap();location.href=PACK.homeLink.href;});
  bub.onclick=function(){SFX.tap();teacherSay(pickOne(greets()));};
  typeText(bub,pickOne(greets()),TEACHER);
  clearInterval(homeTimer);homeTimer=setInterval(function(){if($('crates')&&!document.hidden&&Math.random()<.35)castSfx(RIDDLER);},9000);
}

/* ---------- who is exploring? Each child types a name once and keeps their own progress ---------- */
function hasProgress(d){return !!d&&((d.done&&Object.keys(d.done).length>0)||Object.keys(d.words||{}).length>0);}
/* PACK.oldProfiles = {ids:['A','B'], seenKey:'migrated'}: progress that an earlier build saved under other profile ids. It is never deleted:
   on "Who is exploring?" a grown-up can copy it into a profile once (KEY+seenKey remembers which ones have been dealt with) */
var OLDP=PACK.oldProfiles&&Array.isArray(PACK.oldProfiles.ids)&&PACK.oldProfiles.seenKey?PACK.oldProfiles:null;
function oldSeen(){return safe(function(){return JSON.parse(localStorage.getItem(PL.KEY+OLDP.seenKey)||'{}');},{})||{};}
function oldOffer(){
  if(!OLDP)return [];
  var seen=oldSeen(),out=[];
  OLDP.ids.forEach(function(p){var d=PL.peek(p);if(hasProgress(d)&&!seen[p])out.push({p:p,d:d});});
  return out;
}
function oldCopy(p,t){
  return safe(function(){var raw=localStorage.getItem(PL.KEY+p);if(!raw)return false;var o=JSON.parse(raw);o.name=nameOf(t);o.avatar=avatarOf(t);var s=JSON.stringify(o);localStorage.setItem(PL.KEY+t,s);return localStorage.getItem(PL.KEY+t)===s;},false);
}
function oldMark(p){safe(function(){var m=JSON.parse(localStorage.getItem(PL.KEY+OLDP.seenKey)||'{}');m[p]=1;localStorage.setItem(PL.KEY+OLDP.seenKey,JSON.stringify(m));});}
function signHTML(){var s=PACK.sign||['',PACK.title||'Story Lab'];return '<div class="sign" role="heading" aria-level="1"><span>'+esc(s[0]||'')+'</span>'+esc(s[1]||'')+'</div>';}
function headSVG(w){return ART.head(w,'head');}
var NMAX=24;   /* the longest name */
/* the apostrophe of a name such as Ma'az stays, as a curly one (a straight one could end an attribute) */
function cleanName(v){return String(v||'').replace(/['`]/g,'\u2019').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,NMAX).trim();}
function who(){
  stopSim();stopTyper();closeSheet();document.onkeydown=null;clearInterval(homeTimer);
  var ids=PL.profiles(),cards='';
  ids.forEach(function(id,i){
    var d=PL.peek(id),n=d?Object.keys(d.words||{}).length:0,e=d&&d.done?Object.keys(d.done).length:0;
    cards+='<button class="whoCard" type="button" data-p="'+id+'">'+headSVG(avatarOf(id,i))+'<b>'+esc(nameOf(id))+'</b><small>'+(n||e?e+(e===1?' story':' stories')+' · '+n+' words':'ready to start')+'</small></button>';
  });
  if(ids.length&&ids.length<PL.MAXP)cards+='<button class="whoCard add" type="button" id="addBtn"><span class="plus">＋</span><b>New explorer</b></button>';
  var oh=PACK.homeLink&&PACK.homeLink.welcome!==false?'<div style="margin-top:18px"><a class="btn sm" style="text-decoration:none" href="'+esc(PACK.homeLink.href)+'">← '+esc(PACK.homeLink.text)+'</a></div>':'';
  var off=oldOffer();
  if(off.length){
    oh+='<div class="card legacy"><b>Grown-ups: earlier preview progress found</b>'+off.map(function(o){
      var e=o.d.done?Object.keys(o.d.done).length:0,n=Object.keys(o.d.words||{}).length;
      return '<div class="lg" data-p="'+esc(o.p)+'"><span>'+e+(e===1?' story':' stories')+' · '+n+' words</span>'+(ids.length?ids.map(function(id){return '<button class="btn sm" type="button" data-t="'+id+'">Give to '+esc(nameOf(id))+'</button>';}).join(''):'<em class="muted">Add an explorer first, then choose who gets it.</em>')+'<button class="btn sm" type="button" data-t="">Not needed</button></div>';}).join('')
      +'<p class="muted" style="font-size:.85rem;margin:6px 0 0">Nothing is deleted either way.</p></div>';
  }
  scr().innerHTML='<div class="bar" style="justify-content:center">'+signHTML()+sndHTML()+'</div><div class="panel" style="text-align:center"><h2 style="font-size:1.4rem;margin:18px 0 10px">'+(ids.length?'Who is exploring today?':'Welcome! Who is exploring?')+'</h2><div class="whoRow">'+cards+'</div><div id="addBox"></div>'+oh+'</div>';
  function showAdd(){
    var first=!ids.length,av=AVATARS[ids.length%AVATARS.length],fam=PL.famNames().map(cleanName).filter(Boolean);
    $('addBox').innerHTML='<div class="card addCard"><p style="margin:0 0 8px;font-weight:700">'+(first?(fam.length?'Tap your name, or type a new one. Then pick a buddy.':'Type a name, and pick a buddy.'):'What should '+esc(NAMES[TEACHER]||'we')+' call you?'+(fam.length?' Tap your name, or type a new one.':''))+'</p>'
      +(fam.length?'<div class="famRow" id="famRow">'+fam.map(function(n){return '<button type="button" class="btn sm">'+esc(n)+'</button>';}).join('')+'</div>':'')+'<input id="nm" class="nmIn" maxlength="'+NMAX+'" autocomplete="off" autocapitalize="words" placeholder="Name" aria-label="Name"><div class="avRow" id="avRow">'+AVATARS.map(function(a){return '<button type="button" class="av'+(a===av?' on':'')+'" data-a="'+a+'" aria-label="'+esc(NAMES[a]||a)+'">'+headSVG(a)+'</button>';}).join('')+'</div><div style="margin-top:10px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn go" id="nmOk" type="button">Let’s go! ➤</button>'+(first?'':'<button class="btn sm" id="nmNo" type="button">Cancel</button>')+'</div></div>';
    var inp=$('nm'),fb=$('famRow')?$('famRow').querySelectorAll('button'):[];
    if(fb.length)fb[0].focus();else inp.focus();   /* names to tap: do not bring up the keyboard over them */
    Array.prototype.forEach.call(fb,function(b,i){b.onclick=function(){SFX.pop();inp.value=fam[i];};});
    Array.prototype.forEach.call(document.querySelectorAll('#avRow .av'),function(b){b.onclick=function(){SFX.pop();av=b.getAttribute('data-a');Array.prototype.forEach.call(document.querySelectorAll('#avRow .av'),function(x){x.classList.toggle('on',x===b);});};});
    function fin(){
      var v=cleanName(inp.value);
      if(!v){SFX.almost();PL.toast('Type a name first.');inp.focus();return;}
      if(ids.some(function(id){return nameOf(id).toLowerCase()===v.toLowerCase();})){SFX.almost();PL.toast('Someone here is already called '+esc(v)+'. Add a letter or a number.');inp.focus();return;}
      var id=PL.newProfileId();PL.load(id);PL.P.name=v;PL.P.avatar=av;PL.save();PL.famSync(id,true);SFX.tada();go('home');
    }
    bind('nmOk',fin);bind('nmNo',function(){$('addBox').innerHTML='';focusOn(scr().querySelector('h2'));});
    inp.onkeydown=function(e){if(e.key==='Enter')fin();};
    $('addBox').scrollIntoView({behavior:SB,block:'nearest'});
  }
  if(!ids.length)showAdd();
  var ab=$('addBtn');if(ab)ab.onclick=function(){SFX.tap();showAdd();};
  Array.prototype.forEach.call(document.querySelectorAll('.whoCard[data-p]'),function(b){b.onclick=function(){
    SFX.pop();PL.load(b.getAttribute('data-p'));go('home');
  };});
  Array.prototype.forEach.call(document.querySelectorAll('.lg button[data-t]'),function(b){b.onclick=function(){
    SFX.tap();var p=b.parentNode.getAttribute('data-p'),t=b.getAttribute('data-t'),msg='',finished=true;
    if(t){
      if(hasProgress(PL.peek(t))){msg=nameOf(t)+' already has progress, so nothing was copied.';finished=false;}
      else if(oldCopy(p,t))msg='Copied to '+nameOf(t)+'.';
      else{msg='Could not copy.';finished=false;}
    }
    if(finished)oldMark(p);
    PL.toast(esc(msg||'OK'));again(function(){who();});
  };});
}

/* ---------- navigation ---------- */
var cur={s:'home',p:{}},NAV=0;   /* NAV counts the screen changes: a chapter (E.nav) that is no longer on screen must not act or save from a late timer */
function go(s,p){PL.stopSpeak();clearInterval(homeTimer);stopSim();stopTyper();closeSheet();stageOff();NAV++;cur={s:s,p:p||{}};try{history.pushState({s:s,p:p||{}},'');}catch(e){}render();}
window.addEventListener('popstate',function(e){PL.stopSpeak();clearInterval(homeTimer);stopSim();stopTyper();closeSheet();stageOff();NAV++;cur=(e.state&&e.state.s)?{s:e.state.s,p:e.state.p||{}}:{s:'home',p:{}};render();});
function render(){
  var fn={home:home,ep:episode,words:wordBook,world:worldMap,riddles:riddles,gu:grownups,who:who,later:laterScreen}[cur.s]||home;
  PL.chapter=cur.s==='ep'?String(cur.p.id||''):'';
  var f0=FOCN;
  if(cur.s!=='who'&&!PL.P)who();
  else if(cur.s!=='who'&&PL.tooNew)newerScreen();
  else{fn(cur.p);scr().scrollTop=0;}
  if(FOCN===f0&&(focusLost()||!scr().contains(document.activeElement)))focusOn(headOf());
  BOOT=false;
}

/* this progress was saved by a newer version of the app than the one on screen (an old copy from the cache): never play on, never save over it */
function newerScreen(){
  clearInterval(homeTimer);stopSim();stopTyper();closeSheet();stageOff();document.onkeydown=null;
  scr().innerHTML='<div class="bar" style="justify-content:center">'+signHTML()+sndHTML()+'</div><div class="panel" style="text-align:center"><div class="card"><h2>Please ask a grown-up</h2><p>This page is a little out of date. All the progress is safe.</p><p>Grown-ups: this progress was saved by a newer version of the app. Please reload the page to get it.</p><div class="btnRow mid"><button class="btn go" id="nwR" type="button">↻ Reload the page</button><button class="btn" id="nwW" type="button">Choose another explorer</button></div></div></div>';
  bind('nwR',function(){location.reload();});bind('nwW',function(){go('who');});
}
PL.onTooNew=function(){if(cur.s!=='who'){newerScreen();focusOn(headOf());}};

/* ---------- word card ---------- */
var sheetFrom=null;   /* the word that opened the card: it gets the focus back */
function closeSheet(){
  var o=$('sheetOv'),f=sheetFrom;if(!o)return;
  var was=!o.hidden&&!!o.firstChild;o.hidden=true;o.innerHTML='';sheetFrom=null;scr().inert=false;
  if(was&&f&&document.documentElement.contains(f)&&(focusLost()||f===document.activeElement))focusOn(f);
}
function re(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function openWord(id){
  var w=PL.words[id];if(!w)return;
  var fresh=PL.collect(id);var o=$('sheetOv');if(o.hidden||!o.firstChild)sheetFrom=focusLost()?null:document.activeElement;o.hidden=false;scr().inert=true;   /* the page behind the card cannot be reached until it closes */
  var ex=w.ex?esc(w.ex).replace(new RegExp('\\b'+re(esc(w.w))+'\\w*','i'),function(m){return '<b>'+m+'</b>';}):'';
  o.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(w.w)+'"><div class="wtop"><div class="wbig">'+esc(w.w)+'</div>'
   +(PL.voice()?'<button class="btn sm" id="wsay" type="button">🔊 Say it</button>':'')+'<button class="btn sm" id="wx" type="button" aria-label="Close">✕</button></div>'
   +(w.say?'<div class="muted" style="font-weight:700;margin:2px 0 6px">Say: '+esc(w.say)+'</div>':'')
   +'<div class="blk"><b class="l">What it means</b>'+PL.fmt(esc(PL.plain(w.mean)))+'</div>'+(ex?'<div class="blk"><b class="l">Example</b>'+ex+'</div>':'')
   +(w.root?'<div class="blk"><b class="l">Where the word comes from</b>'+esc(w.root)+'</div>':'')
   +(w.ur&&PACK.helper?'<div class="blk ur" dir="'+esc(PACK.helper.dir||'auto')+'"><b class="l">'+esc(PACK.helper.label||'Helper')+'</b>'+esc(w.ur)+'</div>':'')+(w.formal?'<div class="blk"><b class="l">Exam wording</b>'+PL.fmt(w.formal)+'</div>':'')+'</div>';
  if(fresh)SFX.ok();$('wx').onclick=function(){SFX.tap();closeSheet();};o.onclick=function(e){if(e.target===o)closeSheet();};
  var s=$('wsay');if(s)s.onclick=function(){PL.speak(w.w);};
  var wc=$('wc');if(wc)wc.textContent='📚 '+PL.collected().length;
  focusOn(o.querySelector('.sheet'));
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.wd,[data-w]');if(b&&b.getAttribute('data-w')){e.preventDefault();openWord(b.getAttribute('data-w'));}});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){closeSheet();return;}
  var o=$('sheetOv');if(e.key!=='Tab'||!o||o.hidden)return;   /* Tab goes round inside the card */
  var l=o.querySelectorAll('button'),a=document.activeElement,i=Array.prototype.indexOf.call(l,a);if(!l.length)return;
  if(e.shiftKey?i<=0:i===l.length-1){e.preventDefault();l[e.shiftKey?l.length-1:0].focus();}
});
function wordBook(){
  var ws=PL.collected(),h='<div class="bar"><button class="btn sm" id="back" type="button">◀ Workshop</button><h1>My Word Book</h1>'+sndHTML()+'</div><div class="panel">';
  h+=ws.length?'<div class="chips">'+ws.map(function(w){return '<button type="button" class="chip" data-w="'+w.id+'">'+esc(w.w)+'</button>';}).join('')+'</div>':'<div class="card">Nothing here yet. Words jump into this book when you discover them in a story!</div>';
  scr().innerHTML=h+'</div>';bind('back',function(){go('home');});
}

/* ---------- the story map of a world ---------- */
function worldMap(p){
  stopSim();stopTyper();document.onkeydown=null;
  var w=NEXT.WORLDS.filter(function(x){return x.id===p.id;})[0],eps=worldEps(p.id);
  if(!w||!eps.length){go('home');return;}
  var h='<div class="bar"><button class="btn sm" id="back" type="button">◀ Workshop</button><h1>'+esc(w.name)+'</h1>'+sndHTML()+'</div><div class="panel"><div class="series"><small>THE STORY SO FAR</small><b>'+esc(SERIES[p.id]||w.name)+'</b></div><div class="chapters">';

  var sug=OPEN_ALL?nextEpOf(p.id):null;   /* PACK.openAll: the suggested chapter is the first unfinished one */
  eps.forEach(function(e,i){
    var dn=done(e.id),open=dn||isOpen(e),isNext=OPEN_ALL?(!dn&&sug===e):(!dn&&open&&(!i||done(eps[i-1].id)||PACK.openWorlds===false)),prev=i?eps[i-1]:leadsFrom(e);
    var pg=open?progOf(e):null,pgs=pg&&pg.on?pg.name:'';   /* they stopped part-way through this one */
    /* a world can hold several serials: a chapter with a `serial` that differs from the one before it starts a new case */
    if(e.serial&&e.serial!==(i&&eps[i-1].serial?eps[i-1].serial:(SERIES[p.id]||w.name)))h+='<div class="series" style="margin:16px 0 8px"><small>A NEW CASE</small><b>'+esc(e.serial)+'</b></div>';
    h+='<button class="chap'+(dn?' done':'')+(isNext?' next':'')+(open?'':' lock')+'" type="button" data-e="'+e.id+'" data-o="'+(open?1:0)+'"><span class="no">'+(i+1)+'</span><span class="ic">'+(dn?ART.gadget(e.gadget.id):(open?ART.prop(w.prop):'<span class="lk">🔒</span>'))+'</span>'
      +'<span class="tx"><b>'+esc(e.title)+' '+ageTag(e)+'</b><small>'+(pgs?'🔖 Carry on from: '+esc(pgs):dn?'✔ Done · '+esc(e.gadget.name):(OPEN_ALL?(isNext?'⭐ Start here · '+(e.opener?esc(e.opener):(prev&&prev.next?esc(prev.next.teaser):'A new adventure')):(e.opener?esc(e.opener):(prev&&prev.next?esc(prev.next.teaser):'Jump in any time')))
        :(isNext?(e.opener?esc(e.opener):(prev&&prev.next?esc(prev.next.teaser):'A new adventure')):(prev?'Finish “'+esc(prev.title)+'” first':'Finish the chapter before this one first'))))+'</small></span></button>';
  });
  scr().innerHTML=h+'</div></div>';
  bind('back',function(){go('home');});
  Array.prototype.forEach.call(document.querySelectorAll('.chap'),function(b){b.onclick=function(){
    if(b.getAttribute('data-o')==='1'){SFX.swish();go('ep',{id:b.getAttribute('data-e')});}
    else{SFX.almost();PL.toast('Finish the chapter before this one first. The story goes in order!');}
  };});
}

/* ---------- the toy: simulation API with chunky controls ---------- */
function makeApi(canvas,ctrl,E){
  var api={state:{},tickFn:null,drawFn:null,ptr:null,canvas:canvas,ctx:PL.ctx,cleanup:null,
    onTick:function(f){this.tickFn=f;},onDraw:function(f){this.drawFn=f;},onPointer:function(h){this.ptr=h;},
    say:function(html,who){who=who||TEACHER;var s=$('say'),w=$('who');if(!s)return;w.textContent=NAMES[who]||who;w.className='who '+who;s.className='say';typeText(s,PL.fmt(html),who);},
    ran:function(info){E.ran++;E.last=info;var b=$('doneBtn');if(b)b.disabled=false;},
    stepper:function(label,min,max,v0,cb,opt){
      opt=opt||{};var d=document.createElement('div');d.className='stepper';
      d.innerHTML='<button class="step" type="button" aria-label="Less">−</button><div><div class="lab"></div><div class="dots"></div></div><button class="step" type="button" aria-label="More">+</button>';
      var v=v0,lab=d.querySelector('.lab'),dots=d.querySelector('.dots'),bs=d.querySelectorAll('.step');
      /* the name a screen reader hears: what the button changes and the value now, e.g. "Less Heat, now 3 of 5" */
      function name(less){return (less?'Less ':'More ')+label+', now '+v+(min===0||min===1?' of '+max:', from '+min+' to '+max);}
      function paint(){lab.textContent=label;var h='';for(var i=1;i<=max;i++)h+='<i class="'+(i<=v?'on':'')+'"></i>';dots.innerHTML=h;bs[0].setAttribute('aria-label',name(true));bs[1].setAttribute('aria-label',name(false));}
      paint();
      bs[0].onclick=function(){if(v>min){v--;paint();cb(v,-1);}};bs[1].onclick=function(){if(v<max){v++;paint();cb(v,1);}};
      ctrl.appendChild(d);return d;
    },
    button:function(label,cb,cls){var b=document.createElement('button');b.type='button';b.className='btn '+(cls||'');b.innerHTML=label;b.onclick=function(){SFX.tap();cb();};ctrl.appendChild(b);return b;},
    toggle:function(label,cb){var b=document.createElement('button');b.type='button';b.className='btn sm';b.setAttribute('aria-pressed','false');b.innerHTML=label;var on=false;
      b.onclick=function(){SFX.tap();on=!on;b.setAttribute('aria-pressed',String(on));b.style.background=on?'#ffe9a8':'';cb(on);};ctrl.appendChild(b);return b;}
  };
  return api;
}
/* a toy type redraws itself after every tap, which throws away the button that had the keyboard focus. For keyboard users only (a touch or
   a click switches this off) put the focus back on the same control, or on its nearest neighbour when it is gone. It also lets Enter and
   Space work on a control that is not a real button (role="button"). One place, so every toy type gets it. */
function toyKeys(dom){
  var kb=false,want=null;
  function all(){return Array.prototype.slice.call(dom.querySelectorAll('button,[tabindex="0"],input,select,a[href]'));}
  function sig(e){return e.tagName+Array.prototype.map.call(e.attributes,function(a){return a.name.indexOf('data-')===0?' '+a.name+'='+a.value:'';}).join('');}
  function note(e){want=e&&dom.contains(e)?{s:sig(e),i:all().indexOf(e)}:null;}
  dom.addEventListener('keydown',function(e){
    kb=true;var t=e.target;
    if(e.defaultPrevented||e.repeat||(e.key!=='Enter'&&e.key!==' ')||t.tagName==='BUTTON'||t.getAttribute('role')!=='button')return;
    e.preventDefault();e.stopPropagation();t.click();
  });
  dom.addEventListener('pointerdown',function(){kb=false;want=null;});
  dom.addEventListener('focusin',function(e){note(e.target);});
  dom.addEventListener('focusout',function(e){if(e.relatedTarget&&!dom.contains(e.relatedTarget))want=null;});
  if(!window.MutationObserver)return;
  new MutationObserver(function(){
    var a=document.activeElement;
    if(!kb||!want||(a&&a!==document.body))return;
    var l=all(),e=l.filter(function(x){return sig(x)===want.s;})[0];
    if(e&&e.disabled)return;   /* it is only resting (an animation): wait for it */
    if(!e){var ok=l.filter(function(x){return !x.disabled;});e=ok[Math.min(want.i,ok.length-1)];}
    if(e)e.focus({preventScroll:true});
  }).observe(dom,{childList:true,subtree:true});
}
function toyErr(E,e){PL.errs.push('toy '+E.d.id+': '+e.message);PL.logErr('toy: '+e.message,'',0);}
function startSim(E){
  var canvas=$('toyCv'),ctrl=$('ctrl'),dom=$('toyDom');
  /* a way past ANY toy for someone using a keyboard or a switch (a drawing cannot be played by keyboard alone, and a toy type can have up to
     90 stops): a "skip link", the first stop in the toy, seen only while it has the keyboard focus (css .skipToy) */
  if(!$('skipToy')){
    canvas.insertAdjacentHTML('beforebegin','<button type="button" class="btn sm skipToy" id="skipToy">Skip this toy</button>');
    bind('skipToy',function(){var b=$('doneBtn');if(b){b.disabled=false;b.focus();}});
  }
  /* a toy type from js/toykit.js: the type draws into #toyDom and calls api.ran() itself */
  if(typeof E.d.toy==='object'){
    canvas.hidden=true;dom.hidden=false;
    var T=NEXT.TOYS&&NEXT.TOYS[E.d.toy.type],api0=makeApi(canvas,ctrl,E);api0.dom=dom;sim.api=api0;sim.on=false;
    if(!T){PL.errs.push('toy type '+E.d.toy.type+' is not built');return api0;}
    toyKeys(dom);
    try{T.mount(dom,E.d.toy,api0);}catch(e){toyErr(E,e);}
    return api0;
  }
  canvas.hidden=false;dom.hidden=true;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',PL.spoken(E.d.toyTip)||(E.d.title+' toy'));
  var dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(PL.W*dpr);canvas.height=Math.round(PL.H*dpr);
  PL.cvEl=canvas;PL.ctx=canvas.getContext('2d');PL.ctx.setTransform(dpr,0,0,dpr,0,0);
  var api=makeApi(canvas,ctrl,E);sim.api=api;
  try{E.d.toy(api);}catch(e){toyErr(E,e);}
  function pt(e){var r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*PL.W/r.width,y:(e.clientY-r.top)*PL.H/r.height};}
  canvas.onpointerdown=function(e){if(api.ptr&&api.ptr.down){e.preventDefault();var q=pt(e);api.ptr.down(q.x,q.y);try{canvas.setPointerCapture(e.pointerId);}catch(x){}}};
  canvas.onpointermove=function(e){if(api.ptr&&api.ptr.move){var q=pt(e);api.ptr.move(q.x,q.y);}};
  canvas.onpointerup=function(e){if(api.ptr&&api.ptr.up){var q=pt(e);api.ptr.up(q.x,q.y);}};
  sim.on=true;sim.last=performance.now();
  function loop(now){
    if(!sim.on)return;sim.raf=requestAnimationFrame(loop);
    var real=clamp((now-sim.last)/1000,0,.25);sim.last=now;
    var n=Math.max(1,Math.ceil(real/(1/30))),dt=real/n,c=PL.ctx;
    c.setTransform(dpr,0,0,dpr,0,0);c.lineWidth=1;c.setLineDash([]);c.globalAlpha=1;c.textAlign='left';
    try{if(api.tickFn){for(var s=0;s<n;s++)api.tickFn(dt);}if(api.drawFn)api.drawFn();}
    catch(e){toyErr(E,e);stopSim();}
  }
  sim.raf=requestAnimationFrame(loop);
  return api;
}

/* ---------- the question card: one place for every kind of question ----------
   types: mc, teach (the pupil), fill (word bank), num (dial a number), order (tap in order), think (not scored)
   Before the answer is judged the child says how sure they are (guess / think so / sure).
   HINT AND RETRY: a wrong FIRST answer to mc/teach/fill/num is not revealed yet. The child gets a short hint (q.hint, else the
   misconception text of the wrong choice, else a gentle nudge) and one more try, without the "how sure?" step.
   Only the FIRST attempt is recorded (B.record, cx.done), exactly as before; the second try is never recorded.
   q.transfer:true shows a "New situation!" tag (the same idea in a new everyday setting).
   cx = {label, ep, qid, kind, last, react(ok,conf), done(res), next(), practice (not recorded, with a tag; cx.tag = its text),
         free (not recorded, no "how sure?", no save-for-later: worked examples and the ready check), noRetry, onEnd(ok)} */
var CONF_TXT={g:'🤷 Just guessing',t:'🤔 I think so',s:'😎 Totally sure'};
function feedback(q,ok,conf,m){
  var h,md=m&&NEXT.miscs[m];
  if(ok)h=conf==='s'?pickOne(['Yes! You knew it!','Right! Brilliant!','Spot on!']):(conf==='g'?'Right! A lucky guess? Now you will know WHY.':'Yes! Your hunch was right.');
  else{
    if(conf==='s')h='😮 Surprise! You felt SURE and it turned out different. That is the best kind of wrong: brains remember surprises.';
    else if(conf==='g')h='Good thing you said you were guessing! Now you know.';
    else h=q.type==='order'?'Nearly!':'Not this time.';
    if(md)h+=' '+md.kid;
  }
  return h;
}
/* the hint after a wrong first try: the question's own hint, else the misconception text, else a gentle nudge */
function hintFor(q,t,m,v){
  if(q.hint)return q.hint;
  var md=m&&NEXT.miscs[m];if(md&&md.kid)return md.kid;
  if(t==='num'&&typeof v==='number'&&typeof q.a==='number'&&v!==q.a)return (v>q.a?'Your number is too big.':'Your number is too small.')+' '+T('hintNum','Look again at the numbers in the question. Which job do you need to do with them?');
  if(t==='fill')return T('hintFill','Read the whole sentence again with each word in the gap. Which one makes it true?');
  if(t==='teach')return T('hintTeach','Read each answer slowly. Which one is true every time, not just sometimes?');
  return T('hintMc','Read the question again slowly. Which words in it matter most?');
}
function askQ(host,q,cx){
  var t=q.think?'think':(q.type||'mc'),S={done:false,pick:null,v:null,errs:0,second:false,conf:null,v1:null};
  var quiet=cx.free||cx.practice,canRetry=!cx.noRetry&&(t==='mc'||t==='teach'||t==='fill'||t==='num')&&q.a!=null;
  if(!cx.free&&!cx.again)B.met(qWords(q));
  var h='<div class="card qc'+(t==='teach'?' teach':'')+'"><div class="muted qlab">'+esc(cx.label||'')+'</div>';
  var qhtml=PL.fmt(q.q||q.think||'');
  if(t==='fill'){var pr=String(q.q).split('___');qhtml=PL.fmt(pr[0])+'<span class="blank" id="blank">&nbsp;</span>'+PL.fmt(pr[1]||'');}
  if(t==='teach')h+='<div class="teachRow">'+ART.head(PUPIL,'mini')+'<p class="qtext">'+qhtml+'</p></div>';
  else h+='<p class="qtext">'+qhtml+'</p>';
  if(q.hard)h=h.replace('<div class="muted qlab">','<div class="bbTag">⭐ Brain-buster <small>a stretch question: skip it if you like</small></div><div class="muted qlab">');
  if(q.transfer)h=h.replace('<div class="muted qlab">','<div class="newTag">🌍 New situation! <small>the same idea, somewhere new</small></div><div class="muted qlab">');
  if(cx.practice)h=h.replace('<div class="muted qlab">','<div class="pracTag">🔁 '+esc(cx.tag||'Practice: your first answer is already saved')+'</div><div class="muted qlab">');
  var canLater=t!=='think'&&cx.qid&&cx.kind!=='later'&&!quiet;
  h+=rdHTML('q','Read it to me')+'<div class="qbody" id="qbody"></div><div class="conf" id="cf" hidden></div><div class="fb" id="fb"></div><div id="nx"></div>'
   +((canLater||(q.hard&&!cx.free))?'<div class="qfoot" id="qfoot">'+(q.hard&&!cx.free?'<button class="btn sm" id="bbSkip" type="button">Skip this one ▸</button>':'')+(canLater?'<button class="btn sm later" id="later" type="button">🙋 Save it for later: ask '+esc(askWho())+'</button>':'')+'</div>':'')+'</div>';
  host.innerHTML=h;
  var body=$('qbody'),cf=$('cf'),fb=$('fb');
  body.setAttribute('role','group');body.setAttribute('aria-label','Your answer');
  if(!cx.noFocus)focusOn(host.querySelector('.qtext'));   /* the move waits until the card is complete */
  function leave(how){
    if(S.done)return;S.done=true;var f=$('qfoot');if(f)f.hidden=true;
    if(how==='later'){laterAdd(cx.qid,cx.ep);SFX.ok();PL.toast('Saved! It is in “My questions for later”.');}else SFX.swish();
    if(cx.done&&!S.second)cx.done({ok:false,conf:null,m:null,skipped:true});
    cx.next();
  }
  bind('bbSkip',function(){leave('skip');});bind('later',function(){leave('later');});
  function nextBtn(){
    $('nx').innerHTML='<button class="btn go" id="nxb" type="button">'+(cx.last?'Finish ➤':'Next ➤')+'</button>';
    bind('nxb',function(){cx.next();});
    $('nx').scrollIntoView({behavior:SB,block:'nearest'});
  }
  /* the first answer is the one that counts: record it (unless practice/free) and tell the caller */
  function logFirst(ok,conf,m){
    if(!quiet)B.record(q,{ok:ok,conf:conf,m:m||null,kind:cx.kind,ep:cx.ep,qid:cx.qid});
    if(cx.done)cx.done({ok:ok,conf:conf,m:m||null});
  }
  /* a wrong first try: keep the answer hidden, give a hint, allow one more try */
  function retry(conf,m){
    S.second=true;S.conf=conf;cf.hidden=true;var qf=$('qfoot');if(qf)qf.hidden=true;
    logFirst(false,conf,m);
    SFX.almost();if(cx.react)cx.react(false,null);
    fb.innerHTML='<div class="fbHead no">'+esc(conf==='s'?'Hmm, a surprise! Not quite.':'Not quite yet.')+'</div><div class="hint">💡 <b>Hint:</b> '+PL.fmt(hintFor(q,t,m,S.v))+'</div><div class="tryAgain">Have one more try!</div>'+rdHTML('fb','Read');
    if(!(autoRead()&&PL.readAloud(domText(fb),{auto:true})))announce(domText(fb));
    fb.scrollIntoView({behavior:SB,block:'nearest'});
    focusOn(body);
  }
  /* judge the answer and show what it means */
  function resolve(ok,conf,m,extra){
    if(S.done)return;S.done=true;cf.hidden=true;var qf=$('qfoot');if(qf)qf.hidden=true;
    var fbk=S.second?(ok?'Got it on the second try! 🎉':'Not this time. Here is the answer.'):feedback(q,ok,conf,m);
    fb.innerHTML='<div class="fbHead '+(ok?'ok':(conf==='s'&&!S.second?'wow':'no'))+'">'+esc(fbk)+'</div>'+(extra?'<div class="fbAns">'+extra+'</div>':'')+(q.why?'<div class="why">💡 '+PL.fmt(q.why)+'</div>':'')+rdHTML('fb','Read');
    if(autoRead())PL.readAloud(domText(fb),{auto:true});
    if(ok){SFX.ok();if(conf==='s')SFX.sparkle();}else{SFX.almost();}
    if(cx.react)cx.react(ok,S.second?null:conf);
    if(!S.second)logFirst(ok,conf,m);
    if(cx.onEnd)cx.onEnd(ok);
    nextBtn();
    focusOn(fb.querySelector('.fbHead'));
  }
  function askConf(go){
    if(S.done)return;
    if(cx.free||S.second){go(S.second?S.conf:null);return;}
    cf.hidden=false;
    cf.innerHTML='<div class="cfq">How sure are you? <small>'+esc(T('confHint','Clever people always say.'))+'</small></div><div class="cfrow"><button type="button" data-c="g">'+CONF_TXT.g+'</button><button type="button" data-c="t">'+CONF_TXT.t+'</button><button type="button" data-c="s">'+CONF_TXT.s+'</button></div><button type="button" class="cfskip" data-c="">Just check my answer ▸</button>';
    Array.prototype.forEach.call(cf.querySelectorAll('button'),function(b){b.onclick=function(){SFX.pop();go(b.getAttribute('data-c')||null);};});
    cf.scrollIntoView({behavior:SB,block:'nearest'});
    if(!focusOn(cf.querySelector('.cfq')))announce('How sure are you?');
  }
  if(t==='think'){
    body.innerHTML='<button class="btn" id="peek" type="button">Peek at the answer 👀</button>';
    qAuto(host);
    bind('peek',function(){fb.innerHTML='<div class="why">💡 '+PL.fmt(q.peek)+'</div>'+rdHTML('fb','Read');if(autoRead())PL.readAloud(domText(fb),{auto:true});SFX.ok();$('peek').disabled=true;if(cx.onEnd)cx.onEnd(true);nextBtn();focusOn(fb.querySelector('.why'));});
    return;
  }
  if(t==='mc'||t==='teach'){
    var opts=shuffle(q.opts.map(function(o,k){return typeof o==='object'?{t:o.t,m:o.m,ok:k===q.a}:{t:o,ok:k===q.a};}));
    body.innerHTML=opts.map(function(o,k){return '<button class="opt" type="button" data-k="'+k+'">'+esc(o.t)+'</button>';}).join('');
    var bs=body.querySelectorAll('.opt');
    Array.prototype.forEach.call(bs,function(b){b.onclick=function(){
      if(S.done||b.disabled)return;S.pick=+b.getAttribute('data-k');SFX.pop();
      Array.prototype.forEach.call(bs,function(x){x.classList.toggle('picked',x===b);});
      askConf(function(conf){
        var o=opts[S.pick];
        if(!o.ok&&canRetry&&!S.second){b.classList.remove('picked');b.classList.add('almost','tried');b.disabled=true;retry(conf,o.m);return;}
        Array.prototype.forEach.call(bs,function(x){var oo=opts[+x.getAttribute('data-k')];x.disabled=true;x.classList.remove('picked');if(oo.ok)x.classList.add('good');else if(x===b)x.classList.add('almost');});
        resolve(o.ok,conf,o.m,S.second&&!o.ok?'The right answer is <b>'+esc(String(rightText(q)).replace(/[.]$/,''))+'</b>.':'');
      });
    };});
  }else if(t==='fill'){
    var bank=shuffle(q.bank.map(function(o){return typeof o==='object'?{t:o.t,m:o.m}:{t:o};}));
    body.innerHTML='<div class="bankRow">'+bank.map(function(o,k){return '<button class="chip bk" type="button" data-k="'+k+'">'+esc(o.t)+'</button>';}).join('')+'</div>';
    var cs=body.querySelectorAll('.bk');
    Array.prototype.forEach.call(cs,function(b){b.onclick=function(){
      if(S.done||b.disabled)return;S.pick=+b.getAttribute('data-k');SFX.pop();var bl=$('blank');bl.textContent=bank[S.pick].t;bl.className='blank has';
      Array.prototype.forEach.call(cs,function(x){x.classList.toggle('sel',x===b);});
      askConf(function(conf){
        var o=bank[S.pick],ok=o.t===q.a;
        if(!ok&&canRetry&&!S.second){b.classList.remove('sel');b.classList.add('tried');b.disabled=true;bl.className='blank';bl.innerHTML='&nbsp;';retry(conf,o.m);return;}
        bl.classList.add(ok?'good':'almost');
        Array.prototype.forEach.call(cs,function(x){x.disabled=true;});
        resolve(ok,conf,ok?null:o.m,ok?'':'The missing word is <b>'+esc(q.a)+'</b>.');
      });
    };});
  }else if(t==='num'){
    var step=q.step||1,big=(q.max-q.min)>40?step*10:step*5;S.v=q.min;
    body.innerHTML='<div class="numpad"><button class="step" type="button" data-d="-'+big+'" aria-label="Minus '+big+'">−'+big+'</button><button class="step" type="button" data-d="-'+step+'" aria-label="Minus '+step+'">−'+step+'</button><div class="numv"><b id="nv">'+S.v+'</b><span>'+esc(q.unit||'')+'</span></div><button class="step" type="button" data-d="'+step+'" aria-label="Plus '+step+'">+'+step+'</button><button class="step" type="button" data-d="'+big+'" aria-label="Plus '+big+'">+'+big+'</button></div><div style="text-align:center;margin-top:10px"><button class="btn go" id="numOk" type="button">That is my answer ✔</button></div>';
    Array.prototype.forEach.call(body.querySelectorAll('.step'),function(b){b.onclick=function(){
      if(S.done)return;SFX.tap();S.v=Math.round(clamp(S.v+(+b.getAttribute('data-d')),q.min,q.max)*1000)/1000;$('nv').textContent=S.v;$('nv').parentNode.classList.remove('almost');cf.hidden=true;};});
    bind('numOk',function(){
      if(S.done)return;
      if(S.second&&S.v===S.v1){PL.toast('That was your first answer. Change the number, then try again.');return;}
      askConf(function(conf){
        var ok=S.v===q.a,m=!ok&&q.wrong?q.wrong[String(S.v)]:null;
        if(!ok&&canRetry&&!S.second){S.v1=S.v;$('nv').parentNode.classList.add('almost');retry(conf,m);return;}
        Array.prototype.forEach.call(body.querySelectorAll('button'),function(x){x.disabled=true;});
        $('nv').parentNode.classList.remove('almost');$('nv').parentNode.classList.add(ok?'good':'almost');
        resolve(ok,conf,m,ok?'':'The answer is <b>'+q.a+'</b> '+esc(q.unit||'')+'.');
      });
    });
  }else if(t==='order'){
    var items=shuffle(q.items.map(function(x,i){return {t:x,i:i};})),nextI=0;
    body.innerHTML='<ol class="slots">'+q.items.map(function(x,i){return '<li class="slot2" id="sl'+i+'"><span>'+(i+1)+'</span></li>';}).join('')+'</ol><div class="bankRow">'+items.map(function(o,k){return '<button class="chip bk" type="button" data-k="'+k+'">'+esc(o.t)+'</button>';}).join('')+'</div>';
    var oc=body.querySelectorAll('.bk');
    Array.prototype.forEach.call(oc,function(b){b.onclick=function(){
      if(S.done)return;var o=items[+b.getAttribute('data-k')];
      if(o.i===nextI){
        SFX.pop();var sl=$('sl'+nextI);sl.innerHTML='<span>'+(nextI+1)+'</span>'+esc(o.t);sl.classList.add('in');b.disabled=true;b.style.visibility='hidden';nextI++;fb.innerHTML='';
        if(nextI<items.length)focusOn(Array.prototype.filter.call(oc,function(x){return !x.disabled;})[0]);
        if(nextI>=items.length){resolve(S.errs===0,null,null,S.errs?'You got the whole order in the end! There was a slip on the way, so this one will come back for more practice.':'');}
      }else{
        S.errs++;SFX.almost();b.classList.add('shake');setTimeout(function(){b.classList.remove('shake');},500);
        fb.innerHTML='<div class="fbHead no">'+(nextI?'Not that one yet. What comes next?':'Not that one yet. What comes first?')+'</div>';announce(fb.textContent);
      }
    };});
  }
  qAuto(host);
}

function qAuto(host){if(autoRead()){var c=host.querySelector('.qc');if(c)PL.readAloud(qReadText(c),{auto:true,queue:true});}}   /* queue: after the line in the bubble */

/* ---------- riddles (the RIDDLER role): older ideas come back, dressed as a different little puzzle ---------- */
function rf(face){var f={};f[RIDDLER]=face;return f;}
function castSfx(who){var c=CAST[who];if(c&&c.sfx&&SFX[c.sfx])SFX[c.sfx]();}
function warmPhase(E,items){   /* E.practise = an idea's id: the "Practise" button of the grown-ups page */
  stageOff();
  E.phase='warm';E.warm={items:items,i:0,ok:0};$('ep').classList.add('asking');
  $('stg').style.display='';$('stg').innerHTML=stageSVG(RIDDLER,rf('happy'));
  var w=$('who');w.textContent=NAMES.narrator;w.className='who narrator';$('say').className='say narr';castSfx(RIDDLER);
  typeText($('say'),E.practise?'Practice time! A few questions on one idea.':E.riddleMode?T('riddleOpen','Riddle time!'):pickT('riddleIntro','Riddles first. Story after.'),'narrator');
  $('panel').innerHTML='<div id="qhost"></div>'+(E.riddleMode?'':'<button class="btn sm skip" id="skipW" type="button">Skip the riddles ▸▸</button>');
  if(!E.riddleMode)bind('skipW',function(){stopTyper();hookStart(E);});
  warmCard(E);
}
function warmCard(E){
  var W=E.warm,it=W.items[W.i];
  if(!it){warmEnd(E);return;}
  askQ($('qhost'),it.q,{label:(E.practise?'Question ':'Riddle ')+(W.i+1)+' of '+W.items.length+(E.riddleMode?'':' · from a chapter you have done'),ep:it.ep,qid:it.qid,kind:E.riddleMode?'riddle':'warm',last:W.i+1>=W.items.length,
    react:function(ok){var st=$('stg');if(st){st.innerHTML=stageSVG(RIDDLER,rf(ok?'cheer':'worry'));if(ok){burst(st);castSfx(RIDDLER);}else (SFX[(PACK.sfx||{}).riddleMiss]||SFX.almost)();}},
    done:function(r){if(r.ok)W.ok++;},next:function(){W.i++;warmCard(E);}});
}
function warmEnd(E){
  var W=E.warm;
  if(E.riddleMode){
    var st=$('stg');st.innerHTML=stageSVG(RIDDLER,rf('cheer'));SFX.tada();
    var w=$('who');w.textContent=NAMES.narrator;w.className='who narrator';typeText($('say'),E.practise?'Practice done!':T('riddleDone','Riddles done!'),'narrator');
    $('panel').innerHTML='<div class="card final"><h2>'+(E.practise?'Practice done!':'Riddles done!')+'</h2><p style="font-weight:700;font-size:1.1rem">You got '+W.ok+' of '+W.items.length+' right.</p><p class="muted">Any you missed will come back in a few days, wearing a different costume. That is how brains keep ideas for a long time.</p><button class="btn go big" id="fin" type="button">'+(E.practise?'Back to the grown-ups page':'Back to the workshop')+'</button></div>';
    bind('fin',E.leave);focusOn($('panel').querySelector('h2'));return;
  }
  $('stg').innerHTML=stageSVG(RIDDLER,rf('happy'));
  var w2=$('who');w2.textContent=NAMES.narrator;w2.className='who narrator';
  typeText($('say'),T('riddleStep','The story can begin!'),'narrator',function(){setTimeout(function(){if(E.nav===NAV)hookStart(E);},900);});
  $('panel').innerHTML='';focusOn($('dlg'));
}
function riddles(p){
  stopSim();stopTyper();closeSheet();
  var c=p&&p.c&&NEXT.concepts[p.c]?p.c:null;
  var E={d:{id:'riddles',title:c?'Practise: '+NEXT.concepts[c].name:T('riddleCrate','Riddles')},kind:'riddles',riddleMode:true,practise:c,phase:'warm',ran:0,leave:function(){if(c)go('gu',{});else go('home');}};
  shell(E.d.title,E.leave,E);
  var items=c?B.pickIdea(c,5):B.pick(3,null);
  if(!items.length){$('stg').innerHTML=stageSVG(RIDDLER,rf('happy'));$('panel').innerHTML='<div class="card">'+esc(T('riddleNone','No riddles yet. Finish a story first, and there will be something to ask.'))+'</div>';return;}
  warmPhase(E,items);
}

/* ---------- the episode player ---------- */
function shell(title,back,E){
  scr().innerHTML='<div class="ep land" id="ep"><div class="bar"><button class="btn sm" id="back" type="button">◀ Back</button><h1>'+esc(title)+' '+ageTag(E&&E.d,true)+'</h1><span class="pill" id="wc">📚 '+PL.collected().length+'</span>'+sndHTML()+'</div>'
   +'<div class="stageBox" id="stg"></div><div class="right">'+(STRIP?'<div class="stops" id="stops" hidden></div>':'')+'<div class="toyWrap" id="toy" role="group" aria-label="The toy" hidden><canvas id="toyCv" aria-label="'+esc(title)+' toy"></canvas><div class="toyDom" id="toyDom" hidden></div><div class="ctrl" id="ctrl"></div></div>'
   +'<div class="dlg" id="dlg" role="group" aria-label="The story"><div class="who" id="who"></div><div class="say" id="say"></div><div class="dlgFoot">'+rdHTML('dlg','Read')+'<div class="more" id="more" hidden>▶</div></div></div><div class="panel" id="panel"></div></div></div>';
  bind('back',back);
  $('dlg').onclick=function(e){if(e.target.closest&&e.target.closest('.wd'))return;advance(E);};   /* a tap on a word opens its card and does not move the story on */
  document.onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&$('dlg')&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')&&!(e.target&&e.target.closest&&e.target.closest('button,[role=button],.sheetOv'))){e.preventDefault();advance(E);}};
}
function episode(p){
  var d=NEXT.byId[p.id];if(!d){go('home');return;}
  var E={d:d,phase:'hook',i:0,pred:null,ran:0,last:null,newWords:0,beats:d.hook,turnI:0,qa:{},whyI:0,replay:done(d.id),kind:'ep',stop:0,far:0,P:PL.P,nav:NAV};
  E.S=stopList(d);E.shape=shapeOf(d);
  if(STRIP&&E.replay)E.far=E.S.length-1;   /* a finished chapter: every step of the strip is open */
  stageOn(d);
  shell(d.title,function(){go('world',{id:d.world});},E);
  function cont(){var items=E.replay?[]:B.pick(2,d.id);if(items.length)warmPhase(E,items);else hookStart(E);}
  /* they left this chapter part-way: the answers they gave still count, and they may carry on at the same step */
  var pg=progOf(d);
  if(pg){E.far=Math.max(E.far,pg.far);E.pred=pg.pred;E.guessed=pg.g;E.qa=pg.qa;}
  if(pg&&pg.on){
    E.phase='resume';
    $('stg').innerHTML=stageSVG(TEACHER,rfT('happy'),{});
    var w=$('who');w.textContent=NAMES[TEACHER]||'';w.className='who '+TEACHER;$('say').className='say';
    typeText($('say'),esc(T('resumeSay','Welcome back! Shall we carry on where you stopped?')),TEACHER);
    $('panel').innerHTML='<div class="card ageCard"><div class="resIc">🔖</div><p><b>You stopped at: '+esc(pg.name)+'</b></p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn go big" id="resGo" type="button">Carry on ➤</button><button class="btn big" id="resNew" type="button">Start from the beginning</button></div></div>';
    bind('resGo',function(){stopTyper();goStop(E,pg.s,pg);});
    bind('resNew',function(){stopTyper();$('panel').innerHTML='';hookStart(E);});
    focusOn($('panel').querySelector('.ageCard p'));
    return;
  }
  /* PACK.ageNote: a chapter for older children says so first, and the child decides */
  if(AGE_NOTE&&!E.replay&&ageN(d)>8){ageNote(E,cont);return;}
  /* a 12+ chapter offers a ready check first (optional, never saved) */
  if(!E.replay&&String(d.age)==='12+')readyCheck(E,cont);else cont();
}
function ageNote(E,cont){
  var d=E.d,ag=ageN(d);
  E.phase='age';   /* so a tap on the speech bubble or Enter cannot start the story behind the note */
  $('stg').innerHTML=stageSVG(TEACHER,rfT('think'),{});
  var w=$('who');w.textContent=NAMES[TEACHER]||'';w.className='who '+TEACHER;$('say').className='say';
  typeText($('say'),esc(ag>=12?T('ageSay12','This one is a real brain-stretcher. It is best for age 12 and up.'):T('ageSay10','This one has some tricky ideas. It is best for explorers aged 10 and up.')),TEACHER);
  $('panel').innerHTML='<div class="card ageCard"><div class="ageBig a'+ag+'">'+ag+'+</div><p><b>Best for age '+ag+' and up.</b> You can try it now, or pick another story and come back later. Both are good choices.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn go big" id="ageGo" type="button">Let’s go ➤</button><button class="btn big" id="agePick" type="button">Pick another story</button></div></div>';
  bind('ageGo',function(){stopTyper();$('panel').innerHTML='';if(ag>=12)readyCheck(E,cont);else cont();});
  bind('agePick',function(){go('world',{id:d.world});});
  focusOn($('panel').querySelector('.ageCard p'));
}
function hookStart(E,from){stageOn(E.d);E.phase='hook';E.beats=E.d.hook;E.i=from||0;stopTyper();var s=$('stg');if(s)s.style.display='';var ep=$('ep');if(ep)ep.classList.remove('asking');markStop(E,'hook');beat(E,true);}

/* ---------- the place inside a chapter ("Carry on") ----------
   A chapter is a row of stops: the story, the guess, the toy, what happened, the words, then one stop for each Your Turn question.
   The stop the child has reached is kept in the profile as P.prog[chapterId], a field that is only ever ADDED (made here the first time it
   is needed, so a save that was never played part-way stays as it was; an older engine keeps the field and does not read it):
     {s: stop number, far: furthest stop reached, pred: the guess, g: 1 once the guess is made, qa: {question number: {ok}} first answers,
      t: when, c: the chapter's shape, b: story line inside the story or "what happened" (only past the first), w: place in the worked examples}
   It is taken away when the chapter is finished. The riddles before a story and the ready check are not stops.
   A place is used only if it still fits the chapter: the same number of story lines, guess choices and questions as when it was saved (c).
   If the chapter has changed, it simply starts at its opening. Nothing a toy reports (E.last) is saved: function beats must cope with null. */
function stopList(d){
  var S=[{k:'hook',name:T('stopHook','The story'),lab:T('stripStory','📖 Story')}];
  if(d.predict)S.push({k:'predict',name:T('stopGuess','Your guess'),lab:T('stripGuess','🤔 Guess')});
  S.push({k:'toy',name:T('stopToy','The toy'),lab:T('stripToy','🔬 Try it')});
  S.push({k:'reveal',name:T('stopReveal','What happened'),lab:T('stripReveal','💡 What happened')});
  S.push({k:'after',name:T('stopWords','The new words'),lab:T('stripWords','📚 Words')});
  (d.turn||[]).forEach(function(q,i){S.push({k:'turn',i:i,name:'Question '+(i+1),lab:'Q'+(i+1)});});
  return S;
}
/* PACK.stepStrip: the row of steps at the top of a chapter (lab = the short name on a pill). The child can jump back to any step, and forward
   again as far as they have been (E.far). Inside a story the back arrow goes back one line. A pill turns green or red once its question has a
   first answer. Hidden on the Carry on card, the age note, the riddles and the end card. */
function drawStops(E){
  var el=STRIP&&E.kind==='ep'&&E.S?$('stops'):null;if(!el)return;el.hidden=false;
  var fa=document.activeElement,fk=fa&&el.contains(fa)?(fa.id?'#'+fa.id:'[data-n="'+fa.getAttribute('data-n')+'"]'):'';   /* the strip is drawn again: keep the focus on the same control */
  var inBeats=(E.phase==='hook'||E.phase==='reveal')&&E.i>0;
  var h='<button class="sArr" id="sPrev" type="button" aria-label="Go back a step"'+(E.stop<=0&&!inBeats?' disabled':'')+'>◀</button><div class="sRow">';
  E.S.forEach(function(s,n){
    var a=E.qa&&s.k==='turn'&&E.qa[s.i];
    h+='<button class="sPill'+(n===E.stop?' on':'')+(a?(a.ok?' ok':' no'):'')+'" type="button" data-n="'+n+'"'+(n>E.far?' disabled':'')+'>'+esc(s.lab)+'</button>';
  });
  h+='</div><button class="sArr" id="sNext" type="button" aria-label="Go forward a step"'+(E.stop>=E.far?' disabled':'')+'>▶</button>';
  el.innerHTML=h;
  Array.prototype.forEach.call(el.querySelectorAll('.sPill'),function(b){b.onclick=function(){var n=+b.getAttribute('data-n');if(n<=E.far&&n!==E.stop){SFX.tap();goStop(E,n);}};});
  bind('sPrev',function(){
    if((E.phase==='hook'||E.phase==='reveal')&&E.i>0){stopTyper();E.typing=false;E.i--;SFX.tap();beat(E);return;}
    if(E.stop>0){SFX.tap();goStop(E,E.stop-1);}
  });
  bind('sNext',function(){if(E.stop<E.far){SFX.tap();goStop(E,E.stop+1);}});
  var row=el.querySelector('.sRow'),on=el.querySelector('.sPill.on');
  if(row&&on)row.scrollLeft=Math.max(0,on.offsetLeft-row.offsetLeft-row.clientWidth/2+on.offsetWidth/2);
  if(fk){var fb=el.querySelector(fk);if(fb&&!fb.disabled)safe(function(){fb.focus({preventScroll:true});});}
}
function shapeOf(d){return [(d.hook||[]).length,d.predict?(d.predict.opts||[]).length:0,(d.reveal||[]).length,d.worked?1+(d.fade||[]).length:0,(d.turn||[]).length].join('.');}
function stopIdx(E,k,i){for(var n=0;n<E.S.length;n++)if(E.S[n].k===k&&(k!=='turn'||E.S[n].i===i))return n;return 0;}
function whole(v){return typeof v==='number'&&v>=0&&v%1===0;}
function progAll(){var P=PL.P,a=P&&P.prog;return a&&typeof a==='object'&&!Array.isArray(a)?a:null;}
/* the saved place in chapter d, checked against the chapter as it is now. null = none (or it no longer fits: start at the opening).
   .on = there is something to carry on (they got past the first line) */
function progOf(d){
  var all=progAll(),g=all&&Object.prototype.hasOwnProperty.call(all,d.id)?all[d.id]:null;
  if(!g||typeof g!=='object'||Array.isArray(g))return null;
  var S=stopList(d),st=whole(g.s)?S[g.s]:null,P=PL.P;
  if(!st)return null;
  if(g.c!=null&&g.c!==shapeOf(d))return null;                 /* the chapter has changed since */
  if(P.done&&+P.done[d.id]>(+g.t||0))return null;            /* finished since, in an older copy of the app that does not tidy this away */
  var r={s:g.s,b:0,w:0,far:Math.max(g.s,Math.min(whole(g.far)?g.far:0,S.length-1)),pred:null,g:false,qa:{},name:st.name};
  var bl=st.k==='hook'?d.hook:(st.k==='reveal'?d.reveal:null);
  if(bl&&whole(g.b)&&g.b<bl.length)r.b=g.b;
  if(st.k==='after'&&d.worked&&whole(g.w)&&g.w>0&&(g.w===1||(d.fade||[])[g.w-2])){r.w=g.w;r.name=T('stopWorked','The examples');}
  if(d.predict&&g.pred!=null&&(d.predict.opts||[]).some(function(o){return o.k===g.pred;})){r.pred=g.pred;r.g=!!g.g;}
  if(g.qa&&typeof g.qa==='object')Object.keys(g.qa).forEach(function(k){if(/^\d+$/.test(k)&&(d.turn||[])[+k]&&g.qa[k])r.qa[+k]={ok:!!g.qa[k].ok};});
  r.on=r.s>0||r.b>0;
  return r;
}
function saveProg(E){
  var P=PL.P;if(E.kind!=='ep'||!E.S||E.fin||!P||P!==E.P||E.nav!==NAV)return;   /* only for the child and the chapter now on screen */
  var all=progAll(),story=E.phase==='hook'||E.phase==='reveal',b=story&&E.i>0&&E.i<E.beats.length?E.i:0;
  if(!E.stop&&!b&&!(all&&all[E.d.id]))return;   /* still on the first line of a chapter with no place yet: nothing to keep */
  if(!all)all=P.prog={};
  var g={s:E.stop,far:E.far,pred:typeof E.pred==='string'&&/^[\w\-]{1,40}$/.test(E.pred)?E.pred:null,g:E.guessed?1:0,qa:E.qa,t:Date.now(),c:E.shape};
  if(b)g.b=b;
  if(E.phase==='worked'&&E.wk&&E.wk.at)g.w=E.wk.at;
  all[E.d.id]=g;PL.save();
}
function markStop(E,k,i){if(E.kind!=='ep'||!E.S)return false;E.stop=stopIdx(E,k,i);if(E.stop>E.far)E.far=E.stop;drawStops(E);return true;}
function atStop(E,k,i){if(markStop(E,k,i))saveProg(E);}
/* open the chapter at stop n. o = the saved place (o.b: story line, o.w: place in the worked examples) */
function goStop(E,n,o){
  var s=E.S[n],d=E.d;if(!s)return;o=o||{};
  stopSim();stopTyper();E.typing=false;closeSheet();ST.scene=d.scene||null;
  var t=$('toy');if(t)t.hidden=true;var st=$('stg');if(st)st.style.display='';
  var ep=$('ep');if(ep){ep.classList.remove('toying');ep.classList.remove('asking');}
  var mo=$('more');if(mo)mo.hidden=true;var dl=$('dlg');if(dl)dl.classList.remove('beats');
  var w=$('who');w.textContent=NAMES[TEACHER]||'';w.className='who '+TEACHER;$('say').className='say';
  if(s.k==='hook')hookStart(E,o.b);
  else if(s.k==='predict')predictPhase(E);
  else if(s.k==='toy')toyPhase(E);
  else if(s.k==='reveal')revealStart(E,o.b);
  else if(s.k==='after'){
    E.phase='after';markStop(E,'after');
    if(o.w&&d.worked)workedStart(E,o.w);
    else{typeText($('say'),esc(T('resumeWords','Here are the words from this story.')),TEACHER);afterReveal(E);}
  }
  else if(s.k==='turn'){E.phase='turn';E.turnI=s.i;E.agDone=false;if(ep)ep.classList.add('asking');typeText($('say'),'Question '+(s.i+1)+'. Take your time.',TEACHER);turnCard(E);}
}
function revealStart(E,from){stopSim();E.phase='reveal';E.beats=E.d.reveal;E.i=from||0;$('toy').hidden=true;$('stg').style.display='';$('ep').classList.remove('toying');markStop(E,'reveal');beat(E,true);}
function beat(E,first){
  var b=E.beats[E.i];if(!b){endBeats(E);return;}
  /* a line worked out from the guess and the toy (a function). After "Carry on" or the keyboard Skip the toy has reported nothing (E.last is null):
     a line that cannot cope is noted for the grown-ups' problem list and left out, so the story never stops dead */
  var txt=b.say;
  if(typeof txt==='function'){try{txt=b.say(E);}catch(e){PL.errs.push('story line '+E.d.id+': '+e.message);PL.logErr('story line: '+e.message,'',0);txt='';}if(!txt){E.i++;beat(E,first);return;}}
  var who=b.who||'narrator';
  var faces={};faces[who]=b.face||'happy';if(b.faces)for(var k in b.faces)faces[k]=b.faces[k];
  ST.scene=E.d.scene||null;for(var q=0;q<=E.i;q++)if(E.beats[q]&&E.beats[q].scene)ST.scene=E.beats[q].scene;
  $('stg').innerHTML=stageSVG(who,faces,b.holds,b.sky||E.d.sky,b.radio);
  var w=$('who');w.textContent=NAMES[who]||who;w.className='who '+who;
  var s=$('say');s.className='say'+(who==='narrator'?' narr':'');
  $('dlg').classList.add('beats');   /* keeps a row free for the tap cue, so it never covers the words */
  var more=$('more');more.hidden=true;E.typing=true;
  if(b.fx&&SFX[b.fx])SFX[b.fx]();
  castSfx(who);
  B.met(wordsIn(txt));
  if(E.phase==='hook'||E.phase==='reveal'){saveProg(E);drawStops(E);}
  more.innerHTML='Tap to go on ▶'+(E.beats&&E.beats.length>1?' <small>'+Math.min(E.i+1,E.beats.length)+' of '+E.beats.length+'</small>':'');
  typeText(s,PL.fmt(txt),who,function(){E.typing=false;more.hidden=false;});
  $('panel').innerHTML='<button class="btn sm skip" id="skip" type="button">Skip the story ▸▸</button>';
  bind('skip',function(){if(typer)typer.finish();E.typing=false;E.i=E.beats.length;endBeats(E);});
  if(first||focusLost())focusOn($('dlg'));
}
function advance(E){
  if(typer){typer.finish();return;}
  if(E.typing)return;
  if(E.phase!=='hook'&&E.phase!=='reveal'&&E.phase!=='cliff')return;
  PL.stopSpeak();SFX.tap();E.i++;beat(E);
}
function endBeats(E){
  ST.scene=E.d.scene||null;
  $('more').hidden=true;$('dlg').classList.remove('beats');
  if(E.phase==='hook')predictPhase(E);
  else if(E.phase==='reveal')afterReveal(E);
  else if(E.phase==='cliff')tbc(E);
}

/* predict: a guess before the experiment (logged as a "pre-test": it never counts against the child) */
function predictPhase(E){
  var d=E.d,pr=d.predict;E.phase='predict';atStop(E,'predict');
  var s=$('say');$('who').textContent=NAMES[TEACHER];$('who').className='who '+TEACHER;s.className='say';
  $('stg').innerHTML=stageSVG(TEACHER,rfT('smug'),HOLDS);
  B.met(wordsIn(pr.q));
  typeText(s,PL.fmt(pr.q),TEACHER);
  var h='<h2>What do you think?</h2><div class="choices">';
  pr.opts.forEach(function(o){h+='<button class="choice'+(E.guessed&&E.pred===o.k?' picked':'')+'" type="button" data-k="'+o.k+'"><span class="ci" aria-hidden="true">'+o.icon+'</span><span>'+esc(o.label)+'</span></button>';});
  $('panel').innerHTML=h+'</div>'+(E.guessed?'<p class="muted" style="text-align:center">Your first guess is marked. Tap any answer to go on.</p>':'');
  focusOn($('panel').querySelector('h2'));
  Array.prototype.forEach.call(document.querySelectorAll('.choice'),function(b){b.onclick=function(){
    var k=b.getAttribute('data-k');SFX.pop();
    Array.prototype.forEach.call(document.querySelectorAll('.choice'),function(x){x.onclick=null;x.classList.remove('picked');});b.classList.add('picked');
    /* only the first guess counts: a child who comes back to this step has made it already */
    if(!E.guessed){
      E.pred=k;E.guessed=true;
      var oo=pr.opts.filter(function(o){return o.k===E.pred;})[0]||{};
      B.record({c:pr.c,type:'mc',opts:pr.opts},{ok:E.pred===pr.truth,kind:'predict',ep:d.id,m:oo.m||null});saveProg(E);
    }
    typeText($('say'),'Locked in! Let us find out.',TEACHER,function(){setTimeout(function(){if(E.nav!==NAV)return;SFX.swish();toyPhase(E);},500);});
  };});
}

/* play with the toy */
function toyPhase(E){
  E.phase='toy';atStop(E,'toy');$('stg').style.display='none';$('toy').hidden=false;$('ep').classList.add('toying');
  $('panel').innerHTML='<div style="text-align:center"><button class="btn go big" id="doneBtn" type="button" disabled>I think I get it! ➤</button></div>';
  bind('doneBtn',function(){SFX.swish();revealStart(E);});
  startSim(E);
  if(E.far>E.stop){var db=$('doneBtn');if(db)db.disabled=false;}   /* they have been past this toy before */
  var w=$('who');w.textContent=NAMES[TEACHER];w.className='who '+TEACHER;$('say').className='say';typeText($('say'),PL.fmt(E.d.toyTip),TEACHER);
  focusOn($('toy'));   /* the next Tab is "Skip this toy", then the toy's own controls */
}
function rfT(face){var f={};f[TEACHER]=face;return f;}

/* after the reveal: the words, then "but WHY?", then Your Turn */
function afterReveal(E){
  var d=E.d;E.phase='after';E.whyI=0;atStop(E,'after');
  var chips='';E.newWords=0;
  (d.words||[]).forEach(function(id){if(PL.words[id]){if(PL.collect(id))E.newWords++;chips+='<button type="button" class="chip" data-w="'+id+'">'+esc(PL.words[id].w)+'</button>';}});
  var wc=$('wc');if(wc)wc.textContent='📚 '+PL.collected().length;
  if(E.newWords){SFX.tada();SFX.sparkle();}
  var h='<h2>'+(E.newWords?'🎉 '+E.newWords+' new word'+(E.newWords>1?'s':'')+' for your Word Book!':'Your words')+'</h2><div class="muted">Tap one to hear it.</div><div class="chips">'+chips+'</div>'
   +'<div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">'+(d.why&&d.why.length?'<button class="btn" id="why" type="button">🤔 But WHY?</button>':'')+'<button class="btn go" id="turn" type="button">Your turn! ➤</button></div><div class="chat" id="chat"></div>';
  $('panel').innerHTML=h;
  focusOn($('panel').querySelector('h2'));
  bind('why',function(){whyNext(E);});bind('turn',function(){if(d.worked&&!E.wkDone)workedStart(E);else yourTurn(E);});
}
function whyNext(E){
  var d=E.d,w=d.why[E.whyI];if(!w)return;E.whyI++;
  var chat=$('chat');B.met(wordsIn(w.q+' '+w.a));
  chat.insertAdjacentHTML('beforeend','<div class="msg q"><b>'+esc(NAMES[ASKER]||'')+'</b>'+PL.fmt(w.q)+'</div>');if(autoRead())PL.readAloud(PL.fmt(w.q),{auto:true});SFX.pop();chat.lastElementChild.scrollIntoView({behavior:SB,block:'nearest'});
  setTimeout(function(){if(!chat.parentNode||$('chat')!==chat)return;chat.insertAdjacentHTML('beforeend','<div class="msg a"><b>'+esc(NAMES[TEACHER]||'')+'</b>'+PL.fmt(w.a)+rdHTML('msg','Read')+'</div>');if(autoRead())PL.readAloud(PL.fmt(w.a),{auto:true,queue:true});SFX.ok();chat.lastElementChild.scrollIntoView({behavior:SB,block:'nearest'});var b=$('why');if(b){if(E.whyI>=d.why.length){b.disabled=true;b.textContent='That is all the whys!';}else b.textContent='🤔 But WHY again?';}},600);
}
function yourTurn(E){
  E.phase='turn';E.turnI=0;E.agDone=false;$('ep').classList.add('asking');
  var w=$('who');w.textContent=NAMES[TEACHER];w.className='who '+TEACHER;typeText($('say'),T('turnIntro','Your Turn to Play! Choose, then tell me how sure you are.'),TEACHER);
  turnCard(E);
}
function turnCard(E){
  var d=E.d,q=d.turn[E.turnI];
  if(!q){againStart(E);return;}
  react('calm');var ti=E.turnI;atStop(E,'turn',ti);
  /* E.qa[ti] = the first answer to this question, kept with the place. A question met again (after "Carry on") is practice: it is not logged twice */
  askQ($('panel'),q,{label:'Your Turn · '+(ti+1)+' of '+d.turn.length,ep:d.id,qid:d.id+':t'+ti,kind:'turn',last:ti+1>=d.turn.length,practice:!!E.qa[ti],
    react:function(ok,conf){react(ok?'cheer':(conf==='s'?'wow':'think'));},
    done:function(r){if(!r.skipped&&!E.qa[ti]){E.qa[ti]={ok:!!r.ok};saveProg(E);drawStops(E);}},next:function(){E.turnI=ti+1;turnCard(E);}});
}
function endEpisode(E){
  var d=E.d,P=PL.P,all=progAll();E.phase='end';E.fin=true;if(all&&all[d.id])delete all[d.id];   /* finished: no place to keep (saved just below) */
  var sp=$('stops');if(sp)sp.hidden=true;
  var first=!P.done||!P.done[d.id];
  P.done=P.done||{};if(first)P.done[d.id]=Date.now();P.gadgets=P.gadgets||[];if(P.gadgets.indexOf(d.gadget.id)<0)P.gadgets.push(d.gadget.id);PL.save();PL.touchStreak();if(first)keepAsk();
  SFX.tada();
  var w=$('who');w.textContent=NAMES[TEACHER];w.className='who '+TEACHER;typeText($('say'),PL.fmt(d.gadget.line),TEACHER);
  var cf2={};Object.keys(STG.people||{}).forEach(function(k){cf2[k]='cheer';});
  $('stg').innerHTML=stageSVG(TEACHER,cf2,HOLDS).replace(/class="pl /g,'class="pl cheering ');burst($('stg'));
  var ks=Object.keys(E.qa),n=ks.length,right=ks.filter(function(k){return E.qa[k].ok;}).length;
  $('panel').innerHTML='<div class="card final"><h2>🎉 '+esc(T('gadgetTitle','A new prize for your shelf!'))+'</h2>'+ART.gadget(d.gadget.id)+'<p style="font-weight:700;font-size:1.1rem;margin:6px 0">'+esc(d.gadget.name)+'</p>'
   +(n?'<p class="muted">'+right+' of '+n+' right the first time. Every wrong answer is a clue about what to learn next.</p>':'')+'<button class="btn go big" id="fin" type="button">'+esc(T('gadgetBtn','Put it on the shelf ➤'))+'</button></div>';
  bind('fin',function(){cliff(E);});
  focusOn($('panel').querySelector('h2'));
}
/* the cliffhanger into the next chapter */
function cliff(E){
  var d=E.d;$('ep').classList.remove('asking');
  if(!d.next||!d.next.beats||!d.next.beats.length){go('world',{id:d.world});return;}
  E.phase='cliff';E.beats=d.next.beats;E.i=0;$('stg').style.display='';SFX.swish();beat(E,true);
}
function tbc(E){
  var d=E.d,nx=followOn(d);
  $('more').hidden=true;
  var w=$('who');w.textContent=NAMES.narrator;w.className='who narrator';$('say').className='say narr';
  typeText($('say'),'To be continued…','narrator');
  $('panel').innerHTML='<div class="card final"><h2>To be continued…</h2><p class="muted" style="font-weight:700">'+esc(d.next.teaser)+'</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">'
   +(nx&&nx.id!==d.id?'<button class="btn go big" id="nxt" type="button">Next chapter ➤</button>':'')+'<button class="btn big" id="wk" type="button">Back to the workshop</button></div></div>';
  bind('nxt',function(){SFX.swish();go('ep',{id:nx.id});});bind('wk',function(){go('home');});
  focusOn($('panel').querySelector('h2'));
}

/* ---------- "Let's try that one again": Your Turn questions missed on the first try come back once, at the end of the set ----------
   Practice only: nothing is recorded (cx.practice), the first answer already counts. Brain-busters and think questions are left out. */
function againStart(E){
  var d=E.d,list=[];
  if(!E.agDone)Object.keys(E.qa).map(Number).sort(function(a,b){return a-b;}).filter(function(i){return !E.qa[i].ok;}).forEach(function(i){var q=d.turn[i];if(q&&!q.hard&&!q.think&&list.indexOf(i)<0)list.push(i);});
  E.agDone=true;
  if(!list.length){endEpisode(E);return;}
  E.phase='again';E.ag={list:list.slice(0,3),i:0};
  var w=$('who');w.textContent=NAMES[TEACHER];w.className='who '+TEACHER;$('say').className='say';
  typeText($('say'),T('againIntro','Let’s try that one again! Just practice: your first answer is already saved.'),TEACHER);
  againCard(E);
}
function againCard(E){
  var A=E.ag,ti=A.list[A.i];
  if(ti==null){endEpisode(E);return;}
  react('calm');
  askQ($('panel'),E.d.turn[ti],{label:'Let’s try that one again · '+(A.i+1)+' of '+A.list.length,ep:E.d.id,kind:'turn',practice:true,again:true,tag:'Practice: your first answer is already saved',last:A.i+1>=A.list.length,
    react:function(ok){react(ok?'cheer':'think');},next:function(){A.i++;againCard(E);}});
}

/* ---------- faded worked examples (optional chapter fields `worked` and `fade`), between the words and Your Turn ----------
   worked:{q, steps:[...], a?}         1. a fully worked example: tap to reveal each step
   fade:[{q, steps:[...], blank:i, ask}, 2. a near-identical problem with step i blank: the child answers `ask` (num, mc or fill)
         {q, steps?, ask}]               3. a new problem the child solves alone (steps, if given, are shown afterwards)
   Nothing here is recorded (cx.free). Chapters without `worked` go straight to Your Turn, as before. */
function stepsHTML(steps,blank,filled){
  return '<ol class="wkSteps">'+(steps||[]).map(function(s,i){
    if(i===blank&&!filled)return '<li class="wkBlank">❓ <b>Your job:</b> work out this step below.</li>';
    if(typeof blank==='number'&&i>blank&&!filled)return '<li class="wkLater">… comes after your step</li>';
    return '<li'+(i===blank?' class="wkFilled"':'')+'>'+PL.fmt(s)+'</li>';}).join('')+'</ol>';
}
function workedStart(E,at){   /* at (after "Carry on"): 1 = the worked example, k+2 = item k of the ones the child helps with */
  var d=E.d;E.phase='worked';E.wk={shown:0,at:1};$('ep').classList.add('asking');
  var w=$('who');w.textContent=NAMES[TEACHER];w.className='who '+TEACHER;$('say').className='say';
  if(at>1&&(d.fade||[])[at-2]){typeText($('say'),esc(T('resumeWorked','Let us carry on with the examples.')),TEACHER);fadeItem(E,at-2);return;}
  typeText($('say'),PL.fmt(d.worked.intro||T('workedIntro','Watch me solve one first. Then you help me, then you do one alone.')),TEACHER);
  workedShow(E);saveProg(E);
}
function wkTotal(E){return 1+(E.d.fade||[]).length;}
function workedShow(E){
  var W=E.d.worked,n=E.wk.shown,all=n>=W.steps.length;
  $('panel').innerHTML='<div class="card wk"><div class="wkTag">👀 Watch me <small>1 of '+wkTotal(E)+'</small></div><p class="qtext">'+PL.fmt(W.q)+'</p>'+stepsHTML(W.steps.slice(0,n))
   +(all&&W.a?'<div class="why">✅ '+PL.fmt(W.a)+'</div>':'')
   +'<div style="text-align:center;margin-top:8px"><button class="btn go" id="wkNext" type="button">'+(all?((E.d.fade||[]).length?'Now you help ➤':'Your turn! ➤'):'Show step '+(n+1)+' of '+W.steps.length+' ▸')+'</button></div></div>'
   +'<button class="btn sm skip" id="wkSkip" type="button">Skip the examples ▸▸</button>';
  bind('wkNext',function(){if(E.wk.shown<W.steps.length){E.wk.shown++;workedShow(E);}else fadeItem(E,0);});
  bind('wkSkip',function(){E.wkDone=true;yourTurn(E);});
  var wc=$('panel').querySelector('.card.wk');focusOn(n?wc.querySelector('.wkSteps li:last-child'):wc.querySelector('.wkTag'));   /* the step just shown */
}
function fadeItem(E,k){
  var F=(E.d.fade||[])[k];
  if(!F){E.wkDone=true;yourTurn(E);return;}
  E.wk.at=k+2;saveProg(E);
  var solo=typeof F.blank!=='number',tag=solo?'🧠 Now you, on your own':'🤝 You help me',tot=wkTotal(E);
  function card(filled){return '<div class="card wk"><div class="wkTag">'+tag+' <small>'+(k+2)+' of '+tot+'</small></div><p class="qtext">'+PL.fmt(F.q)+'</p>'+(solo?(filled&&F.steps?stepsHTML(F.steps):''):stepsHTML(F.steps,F.blank,filled))+'</div>';}
  $('panel').innerHTML='<div id="wkCard">'+card(false)+'</div><div id="wkAsk"></div><button class="btn sm skip" id="wkSkip" type="button">Skip the examples ▸▸</button>';
  bind('wkSkip',function(){E.wkDone=true;yourTurn(E);});
  askQ($('wkAsk'),F.ask,{label:solo?'Solve it on your own':'Fill in the missing step',kind:'worked',free:true,last:false,noFocus:true,
    onEnd:function(){var c=$('wkCard');if(c)c.innerHTML=card(true);},
    next:function(){fadeItem(E,k+1);}});
  focusOn($('wkCard').querySelector('.wkTag'));
}

/* ---------- ready check before a 12+ chapter: two warm-up questions on the skill it needs ----------
   episode.ready = {skill:'...', qs:[two questions]} (or false for none); otherwise PACK.ready is the default for the subject.
   It never locks the chapter and nothing is saved (cx.free). */
function readyOf(d){if(d.ready===false)return null;var R=d.ready||PACK.ready;return R&&R.qs&&R.qs.length?R:null;}
function readyCheck(E,cont){
  var R=readyOf(E.d);if(!R){cont();return;}
  E.phase='ready';E.rd={i:0,ok:0,R:R};
  $('stg').innerHTML=stageSVG(TEACHER,rfT('think'),HOLDS);
  var w=$('who');w.textContent=NAMES[TEACHER];w.className='who '+TEACHER;$('say').className='say';
  typeText($('say'),(AGE_NOTE?'':'This chapter is for age 12 and up. ')+'Want a quick warm-up first? Two small questions about '+esc(R.skill||'the skill it uses')+'.',TEACHER);
  $('panel').innerHTML='<div class="card ageCard"><div class="ageBig a12">12+</div><p><b>Ready check</b>: two quick questions on '+esc(R.skill||'the skill this chapter uses')+'. Nothing is saved, and you can skip it.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn go big" id="rdGo" type="button">Warm me up ➤</button><button class="btn big" id="rdSkip" type="button">Skip ▸</button></div></div>';
  bind('rdGo',function(){stopTyper();readyCard(E,cont);});
  bind('rdSkip',function(){stopTyper();$('panel').innerHTML='';cont();});
  focusOn($('panel').querySelector('.ageCard p'));
}
function readyCard(E,cont){
  var D=E.rd,qs=D.R.qs,q=qs[D.i];
  if(!q){
    var all=D.ok>=qs.length;
    $('stg').innerHTML=stageSVG(TEACHER,rfT(all?'cheer':'happy'),HOLDS);
    $('panel').innerHTML='<div class="card ageCard"><h2>'+(all?'You are ready! 🎉':'Good warm-up!')+'</h2><p>'+(all?'Your brain is switched on. Let the story begin.':'If those felt tricky, ask '+esc(askWho())+' to practise '+esc(D.R.skill||'this skill')+' with you some time. You can still go on now!')+'</p><button class="btn go big" id="rdOk" type="button">I’m ready ➤</button></div>';
    bind('rdOk',function(){$('panel').innerHTML='';cont();});
    focusOn($('panel').querySelector('h2'));
    return;
  }
  $('panel').innerHTML='<div id="rdq"></div><button class="btn sm skip" id="rdSkip" type="button">Skip ▸▸</button>';
  bind('rdSkip',function(){$('panel').innerHTML='';cont();});
  askQ($('rdq'),q,{label:'Ready check · '+(D.i+1)+' of '+qs.length,kind:'ready',free:true,last:D.i+1>=qs.length,
    done:function(r){if(r.ok)D.ok++;},next:function(){D.i++;readyCard(E,cont);}});
}

/* ---------- the grown-up report ---------- */
function copyText(text){
  function fallback(){try{var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();return ok;}catch(e){return false;}}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){PL.toast('Copied!');},function(){PL.toast(fallback()?'Copied!':'Could not copy');});}
  else PL.toast(fallback()?'Copied!':'Could not copy');
}
function errText(l){return l.slice().reverse().map(function(x){var d=new Date(+x.t||0);return d.toLocaleString('en-GB')+' · '+x.m+(x.f?' · '+x.f+':'+x.l:'')+(x.ch?' · chapter '+x.ch:'')+(x.n>1?' · '+x.n+' times':'');}).join('\n');}

/* ---------- backup and restore (the work is done in core.js: backupData, checkBackup, restoreBackup, undoRestore) ---------- */
function dayText(t){var d=new Date(t);return isNaN(d.getTime())?'an unknown date':d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}
function chN(n){return n+' chapter'+(n===1?'':'s')+' finished';}
/* Safari (every browser on an iPhone or iPad is Safari inside). It clears what a site has saved after 7 days of use without a tap on that site */
var SAFARI=(function(){var u=navigator.userAgent||'',v=navigator.vendor||'';return /iPhone|iPad|iPod/.test(u)||(/Apple/.test(v)&&/Safari/.test(u));})();
/* the day of the last backup (KEY+'bkuDay', additive) */
function bkuWhen(){var t=+safe(function(){return localStorage.getItem(PL.KEY+'bkuDay');},0)||0;return t?'Last backup file: '+esc(dayText(t))+'.':'No backup file has been saved from this browser yet.';}
/* ask the browser to keep this site's data when it is short of room. Chrome, Edge and Safari decide by themselves without a question; Firefox would show one, so it is not asked */
function keepAsk(){safe(function(){var s=navigator.storage;if(!s||!s.persist||/firefox|fxios/i.test(navigator.userAgent))return;s.persisted().then(function(y){if(!y)return s.persist();}).catch(function(){});});}
function safeHTML(){
  var u=PL.undoInfo();
  return '<h3 class="gh">Keep the progress safe</h3><div class="card" id="bkuCard"><p>Progress is kept in this browser only. A backup file protects it, and can move it to another device.</p>'
   +'<div class="btnRow"><button class="btn sm" id="bkuSave" type="button">💾 Save a backup file</button><button class="btn sm" id="bkuLoad" type="button">📂 Load a backup file</button></div><input type="file" id="bkuFile" hidden aria-label="Choose a backup file"><div id="bkuBox" role="status"></div>'
   +'<p class="sm2" id="bkuWhen">'+bkuWhen()+'</p>'
   +(SAFARI?'<p class="sm2"><b>iPhone, iPad and Safari:</b> Safari can delete what a site has saved if nobody taps on the site for 7 days of browsing. Before a break, save a backup file.</p>':'')
   +(u?'<div class="btnRow"><button class="btn sm" id="bkuUndo" type="button">↩ Undo the last restore</button></div><p class="sm2">The last restore was on '+esc(dayText(u.t))+'.</p>':'')+'</div>';
}
function bindSafe(){
  var box=$('bkuBox'),inp=$('bkuFile');
  function msg(t){box.innerHTML='<p class="bkuMsg">'+esc(t)+'</p>';}
  function ask(html,yes,run){
    box.innerHTML='<div class="bkuAsk">'+html+'<div class="btnRow"><button class="btn sm go" id="bkuYes" type="button">'+yes+'</button><button class="btn sm" id="bkuNo" type="button">Cancel</button></div></div>';
    bind('bkuNo',function(){box.innerHTML='';focusOn($('bkuCard').querySelector('p'));});
    bind('bkuYes',function(){if(run())location.reload();else msg('There was not enough room in this browser to do that. Nothing was changed.');});
    box.scrollIntoView({behavior:SB,block:'nearest'});
  }
  /* what putting `data` back would do, one line for each explorer */
  function changes(data){
    var now=PL.whoIn(PL.backupData().data),inn=PL.whoIn(data),h='';
    inn.forEach(function(f){
      var c=now.filter(function(x){return x.id===f.id;})[0];
      h+='<li>'+(c?'<b>'+esc(c.name)+'</b> ('+chN(c.done)+') will be <b>replaced</b> by <b>'+esc(f.name)+'</b> ('+chN(f.done)+').'+(f.done<c.done?' That is fewer chapters than now.':''):'<b>'+esc(f.name)+'</b> ('+chN(f.done)+') will be added.')+'</li>';
    });
    now.forEach(function(c){if(!(PL.KEY+c.id in data))h+='<li><b>'+esc(c.name)+'</b> is not in it and stays as now.</li>';else if(data[PL.KEY+c.id]===null)h+='<li><b>'+esc(c.name)+'</b> ('+chN(c.done)+') will be taken off this device again.</li>';});
    return '<ul>'+h+'</ul>';
  }
  bind('bkuSave',function(){
    try{
      var f=PL.backupData(),url=URL.createObjectURL(new Blob([JSON.stringify(f,null,1)],{type:'application/json'})),a=document.createElement('a');
      a.href=url;a.download=String(PACK.title||'story-lab').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-backup-'+PL.today()+'.json';
      document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(url);},60000);
      safe(function(){localStorage.setItem(PL.KEY+'bkuDay',String(Date.now()));});$('bkuWhen').textContent='Last backup file: '+dayText(Date.now())+'.';
      msg('Your browser is saving “'+a.download+'”. Look in your downloads, and keep the file somewhere safe.');
    }catch(e){msg('This browser could not save the file.');}
  });
  bind('bkuLoad',function(){inp.value='';inp.click();});
  inp.onchange=function(){
    var f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>12e6){msg('This file is too big to be a backup file. Nothing was changed.');return;}
    var rd=new FileReader();
    rd.onerror=function(){msg('This file could not be read. Nothing was changed.');};
    rd.onload=function(){
      var r=PL.checkBackup(String(rd.result||''));
      if(!r.ok){msg(r.why);return;}
      ask('<p><b>In this file</b> (saved on '+esc(dayText(r.file.date))+'):</p><ul>'+PL.whoIn(r.file.data).map(function(x){return '<li><b>'+esc(x.name)+'</b>: '+chN(x.done)+'</li>';}).join('')+'</ul><p><b>What will change on this device:</b></p>'+changes(r.file.data)+'<p>You can undo this afterwards.</p>','Yes, load it',function(){return PL.restoreBackup(r.file);});
    };
    rd.readAsText(f);
  };
  bind('bkuUndo',function(){var u=PL.undoInfo();if(!u)return;ask('<p><b>This puts back what was here before the last restore:</b></p>'+changes(u.keys)+'<p>If you change your mind, press the undo button again.</p>','Yes, undo it',function(){return PL.undoRestore();});});
}
function grownups(p){
  stopSim();stopTyper();closeSheet();document.onkeydown=null;clearInterval(homeTimer);
  if(p&&p.p&&p.p!==PL.pid)PL.load(p.p);
  if(PL.tooNew){newerScreen();return;}
  var r=B.report(),lines=B.summaryLines(r),nm=r.name||nameOf(PL.pid);
  var h='<div class="bar"><button class="btn sm" id="back" type="button">◀ Workshop</button><h1>For grown-ups</h1>'+sndHTML()+'</div><div class="panel gu">';
  h+='<div class="tabs">'+PL.profiles().map(function(x){return '<button type="button" class="tab'+(x===PL.pid?' on':'')+'" data-p="'+x+'">'+esc(nameOf(x))+'</button>';}).join('')+'</div>';
  h+='<div class="card sumc"><h3>'+esc(nm)+' at a glance <button class="btn sm" id="rn" type="button" style="margin-left:8px;padding:2px 12px">✏ Rename</button></h3><div id="rnBox"></div>'+lines.map(function(l){return '<p>'+esc(l)+'</p>';}).join('')+'<button class="btn sm" id="cp" type="button">📋 Copy this summary</button></div>';
  h+=keepCard()+safeHTML();
  if(LATER1)h+=later1HTML(nm);
  if(!r.worlds.length)h+='<div class="card">Nothing to show yet. After a story and a few questions, each idea will appear here with how it is going.</div>';
  else h+='<p class="sm2 rule">An idea is called Strong only after right answers on at least two different days. If it is not revisited for a long time, it fades.</p>';
  var canP={};B.pool().forEach(function(it){canP[it.q.c]=1;});
  r.worlds.forEach(function(w){
    h+='<h3 class="gh">'+esc(w.name)+'</h3>';
    w.list.forEach(function(c){
      h+='<div class="cpt '+c.key+'"><div class="cptTop"><b>'+esc(c.name)+'</b><span class="lbl">'+esc(c.label)+'</span></div><div class="bar2"><i style="width:'+Math.max(4,c.pct)+'%"></i></div>'
       +'<div class="ev">'+(c.n?c.ok+' of '+c.n+' right':'No questions yet')+(c.pre[1]?' · guessed right before playing '+c.pre[0]+' of '+c.pre[1]:'')+(c.sureWrong?' · '+c.sureWrong+' sure but wrong':'')+(c.last?' · last seen '+esc(c.lastText):'')+(c.due&&c.n?' · ready to revisit':'')+'</div>'
       +'<div class="sm2">'+esc(c.sum)+'</div>'
       +(canP[c.id]&&/^(visit|growing|today|faded)$/.test(c.key)?'<button class="btn sm prac" type="button" data-pr="'+esc(c.id)+'" aria-label="Practise: '+esc(c.name)+'">Practise</button>':'')+'</div>';
    });
  });
  if(r.cal.sureTotal+r.cal.guessTotal+r.cal.thinkTotal>=4){
    function pc(a,b){return b?Math.round(100*a/b)+'% right ('+a+' of '+b+')':'no answers yet';}
    h+='<h3 class="gh">How well do they know what they know?</h3><div class="card"><p>When they said <b>totally sure</b>: '+pc(r.cal.sureRight,r.cal.sureTotal)+'.<br>When they said <b>I think so</b>: '+pc(r.cal.thinkRight,r.cal.thinkTotal)+'.<br>When they said <b>just guessing</b>: '+pc(r.cal.guessRight,r.cal.guessTotal)+'.</p><p class="sm2">Good learners’ “sure” answers are right most of the time. A “sure but wrong” answer is a useful moment: that is exactly when an idea is worth talking about.</p></div>';
  }
  if(r.miscs.length){
    h+='<h3 class="gh">Wrong ideas that showed up</h3>';
    r.miscs.slice(0,6).forEach(function(m){h+='<div class="card mis"><b>'+esc(m.cname)+'</b> <span class="muted">· seen '+m.n+' time'+(m.n>1?'s':'')+', '+esc(m.lastText)+'</span><p>'+esc(m.parent)+'</p><p class="talk">Conversation starter: '+esc(m.talk)+'</p></div>';});
  }
  var all=[];r.worlds.forEach(function(w){w.list.forEach(function(c){all.push(c);});});
  var todo=all.filter(function(c){return c.key==='visit'||c.key==='early'||c.key==='growing'||c.key==='faded';}).sort(function(a,c){return a.p-c.p;}).slice(0,2);
  if(todo.length){h+='<h3 class="gh">Try together this week</h3>';todo.forEach(function(c){h+='<div class="card try"><b>'+esc(c.name)+'</b><p><b>Dinner question:</b> '+esc(c.dinner||'')+'</p><p><b>Five-minute experiment:</b> '+esc(c.home||'')+'</p></div>';});}
  var lat=LATER1?[]:laterOpen();
  if(lat.length){
    h+='<h3 class="gh" id="latH">Questions saved for you</h3><div class="card"><p class="sm2">'+esc(nm)+' tapped “save it for later” on these. They are waiting for a chat with you.</p>';
    lat.forEach(function(x){var q=qById(x.qid),e=NEXT.byId[x.ep]||{};h+='<div class="lat"><b>'+PL.fmt(q.q||q.think||'')+'</b><div class="sm2">'+esc(e.title||'')+' · '+esc(B.when(x.t))+'</div><div class="sm2"><b>Answer:</b> '+esc(rightText(q))+(q.why?' · '+PL.fmt(q.why):'')+'</div><button class="btn sm" type="button" data-lq="'+esc(x.qid)+'">✔ We talked about it</button></div>';});
    h+='</div>';
  }
  h+='<h3 class="gh">Words</h3><div class="card"><p>'+r.words.collected+' collected. '+r.words.often+' met several times already.'+(r.words.dueN?' <b>Ready to practise:</b> '+esc(r.words.due.join(', '))+'.':'')+(r.words.once.length?' <b>Met only once so far:</b> '+esc(r.words.once.join(', '))+'.':'')+'</p></div>';
  var el=PL.errList();
  if(el.length)h+='<h3 class="gh">Something went wrong?</h3><div class="card"><p>The app noted '+(el.length===1?'a problem':'these problems')+' on this device. Nothing was sent to anyone. If a screen looked broken, copy this list so you can pass it on.</p><pre class="errs">'+esc(errText(el))+'</pre><div class="btnRow"><button class="btn sm" id="erCp" type="button">📋 Copy</button><button class="btn sm" id="erCl" type="button">Clear the list</button></div></div>';
  var G=PACK.grownups||{};
  h+='<div class="card note"><b>How to read this.</b> Each idea is checked with a few different kinds of questions over several days, so the picture gets clearer with time. “Too early to tell” means fewer than three answers. It is a gentle guide, not a test score.'
   /* PACK.grownups.html (the pack's own HTML, trusted like the rest of the pack) takes the place of the sentences below */
   +(typeof G.html==='string'?G.html:' Chapters carry an age tag (8+, 10+, 12+); ⭐ Brain-buster questions are optional stretch questions and a miss counts only half.'
   +(PACK.helper&&PACK.helper.note?' '+esc(PACK.helper.note):'')+(G.note?'<br><br>'+esc(G.note):'')
   +((G.links||[]).length?'<br><br>'+G.links.map(function(l){return '<a href="'+esc(l.href)+'">'+esc(l.text)+'</a>';}).join(' · '):''))+'</div>';
  scr().innerHTML=h+'</div>';
  bind('back',function(){go('home');});
  bind('cp',function(){copyText(lines.join('\n'));});
  if(LATER1){
    Array.prototype.forEach.call(document.querySelectorAll('.latg .btn'),function(b){b.onclick=function(){SFX.ok();laterDrop(b.getAttribute('data-q'));again(function(){grownups({});},'#latH');};});
    bind('awOk',function(){var v=String($('awIn').value||'').replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,20);safe(function(){if(v)localStorage.setItem(PL.KEY+'askWho',v);else localStorage.removeItem(PL.KEY+'askWho');});PL.toast('Saved.');$('awNow').textContent=askWho();});
  }
  bind('erCp',function(){copyText((PACK.title||'App')+' problem list\n'+errText(PL.errList()));});bind('erCl',function(){PL.clearErrs();again(function(){grownups({});});});
  bindSafe();
  bind('rn',function(){
    $('rnBox').innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><input id="rnIn" class="nmIn" style="max-width:300px" maxlength="'+NMAX+'" autocomplete="off" aria-label="Name" value="'+esc(PL.P.name||'')+'"><button class="btn sm" id="rnOk" type="button">Save name</button></div>';
    $('rnIn').focus();
    function fin(){var v=cleanName($('rnIn').value);if(!v){PL.toast('Type a name first.');return;}if(PL.profiles().some(function(id){return id!==PL.pid&&nameOf(id).toLowerCase()===v.toLowerCase();})){PL.toast('Someone here already has that name.');return;}PL.P.name=v;PL.save();PL.famSync(PL.pid,true);again(function(){grownups({});},'.sumc h3');}
    bind('rnOk',fin);$('rnIn').onkeydown=function(e){if(e.key==='Enter')fin();};
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-pr]'),function(b){b.onclick=function(){SFX.swish();go('riddles',{c:b.getAttribute('data-pr')});};});
  Array.prototype.forEach.call(document.querySelectorAll('[data-lq]'),function(b){b.onclick=function(){SFX.ok();laterList().forEach(function(x){if(x.qid===b.getAttribute('data-lq'))x.done=Date.now();});PL.save();again(function(){grownups({});},'#latH');};});
  Array.prototype.forEach.call(document.querySelectorAll('.tab'),function(b){b.onclick=function(){SFX.tap();var x=b.getAttribute('data-p');if(x!==PL.pid){PL.load(x);}again(function(){grownups({});});scr().scrollTop=0;};});
}

/* ---------- PACK.laterClassic: the grown-ups section and the child's list in their first form (Physics Lab's) ---------- */
function later1HTML(nm){
  var ll=laterOpen(),dflt=T('askWho','a grown-up'),h='<h3 class="gh" id="latH">🙋 Questions saved for later'+(ll.length?' ('+ll.length+')':'')+'</h3>';
  if(!ll.length)h+='<div class="card">None right now. When a question feels too hard, '+esc(nm)+' can tap “Save it for later” and it will appear here, ready to talk about.</div>';
  ll.forEach(function(x){var q=qById(x.qid),d=NEXT.byId[x.ep];h+='<div class="card latg"><small class="muted">'+esc(d?d.title:'')+' · saved '+esc(B.when(x.t))+'</small><p><b>'+esc(PL.plain(q.q||''))+'</b></p><p><b>Answer:</b> '+esc(PL.plain(String(rightText(q))))+'</p>'+(q.why?'<p class="sm2">'+esc(PL.plain(q.why))+'</p>':'')+'<button class="btn sm" type="button" data-q="'+esc(x.qid)+'">✔ We talked about it</button></div>';});
  return h+'<div class="card"><b>Who should they ask?</b> The button says “Save it for later: ask <span id="awNow">'+esc(askWho())+'</span>”.<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><input id="awIn" aria-label="Who should they ask?" class="nmIn" style="max-width:220px" maxlength="20" autocomplete="off" placeholder="'+esc(dflt)+'" value="'+esc(askWho()===dflt?'':askWho())+'"><button class="btn sm" id="awOk" type="button">Save</button></div><span class="sm2">For example “Dad”, “Mum” or “my teacher”. Leave it empty for “'+esc(dflt)+'”. It applies to everyone on this device.</span></div>';
}
function later1Screen(){
  stopSim();stopTyper();closeSheet();document.onkeydown=null;
  var l=laterOpen();
  var h='<div class="bar"><button class="btn sm" id="back" type="button">◀ Workshop</button><h1>My questions for later</h1>'+sndHTML()+'</div><div class="panel">';
  h+='<div class="card">These are questions you saved to talk about with '+esc(askWho())+'. Try one again any time. When you get it right, it leaves the list.</div>';
  if(!l.length)h+='<div class="card">Nothing saved right now. Well done!</div>';
  l.forEach(function(x,i){var q=qById(x.qid),d=NEXT.byId[x.ep];h+='<div class="card lat1"><small class="muted">'+esc(d?d.title:'')+'</small><p class="qtext">'+PL.fmt(q.q||'')+'</p><button class="btn sm go" type="button" data-i="'+i+'">Try it again</button><div id="lq'+i+'"></div></div>';});
  scr().innerHTML=h+'</div>';
  bind('back',function(){go('home');});
  Array.prototype.forEach.call(document.querySelectorAll('.lat1>.btn'),function(b){b.onclick=function(){
    SFX.tap();var i=+b.getAttribute('data-i'),x=l[i],host=$('lq'+i);b.style.display='none';
    askQ(host,qById(x.qid),{label:'Trying again',ep:x.ep,qid:x.qid,kind:'later',last:true,done:function(r){if(r.ok)laterDrop(x.qid);},next:function(){later1Screen();focusOn(headOf());}});
  };});
}
/* ---------- the child's own list of questions saved for later ---------- */
function laterScreen(){
  if(LATER1){later1Screen();return;}
  var L=laterOpen(),h='<div class="bar"><button class="btn sm" id="back" type="button">◀ Back</button><h1>My questions for later</h1>'+sndHTML()+'</div><div class="panel">';
  if(!L.length)h+='<div class="card">Nothing saved. When a question puzzles you, tap “Save it for later” and it waits here.</div>';
  else{
    h+='<div class="card"><p>Ask '+esc(askWho())+' about these. You can also try one again now.</p></div>';
    L.forEach(function(x,i){var q=qById(x.qid),e=NEXT.byId[x.ep]||{};h+='<div class="card lat"><b>'+PL.fmt(q.q||'')+'</b><div class="sm2">'+esc(e.title||'')+'</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" type="button" data-try="'+i+'">Try it now</button><button class="btn sm" type="button" data-ok="'+i+'">✔ I asked</button></div></div>';});
  }
  scr().innerHTML=h+'<div id="qhost"></div></div>';
  bind('back',function(){go('home');});
  Array.prototype.forEach.call(document.querySelectorAll('[data-ok]'),function(b){b.onclick=function(){SFX.ok();L[+b.getAttribute('data-ok')].done=Date.now();PL.save();laterScreen();focusOn(headOf());};});
  Array.prototype.forEach.call(document.querySelectorAll('[data-try]'),function(b){b.onclick=function(){
    var x=L[+b.getAttribute('data-try')];SFX.tap();
    askQ($('qhost'),qById(x.qid),{label:'A question you saved',ep:x.ep,qid:x.qid,kind:'later',last:true,done:function(r){if(r.ok){x.done=Date.now();PL.save();}},next:function(){laterScreen();focusOn(headOf());}});
    $('qhost').scrollIntoView({behavior:SB,block:'start'});
  };});
}
NEXT.boot=function(){
  scr().setAttribute('role','main');if(!window.LM)document.documentElement.classList.add('noKit');   /* noKit: no shared Home button, so the bar need not leave room for it */
  var last=PL.lastProfile();
  PL.famSync();
  if(last){PL.load(last);history.replaceState({s:'home',p:{}},'');cur={s:'home',p:{}};}
  else{history.replaceState({s:'who',p:{}},'');cur={s:'who',p:{}};}
  render();keepTell();
  var u=PL.undoInfo();if(u&&Date.now()-u.t<20000)PL.toast('✔ The saved progress is loaded.');
};
window.__next={go:go,sim:sim,PL:PL,B:B,cur:function(){return cur;},askQ:askQ,react:react,laterAdd:laterAdd,qById:qById};
})();
