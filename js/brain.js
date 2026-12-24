/* Story Lab engine: the "brain" (no screens here, only data and logic). Subject-neutral: worlds and cast come from window.PACK.
   1. registries that content files call: NEXT.episode, NEXT.concept, NEXT.misc
   2. a checker for episode content (used by the build, never at play time)
   (the learning model, warm-up picking and the grown-up report are added below in part 2) */
(function(){
'use strict';
var NEXT=window.NEXT=window.NEXT||{};
NEXT.episodes=[];NEXT.byId={};NEXT.concepts={};NEXT.miscs={};NEXT.errs=[];

NEXT.episode=function(d){
  /* an app whose chapter files carry no `age` (Physics Lab) lists the ages in its pack: PACK.ages = {chapter id: '10+'}; not listed = '8+' */
  var ages=window.PACK&&window.PACK.ages;
  if(ages&&d&&d.age==null)d.age=Object.prototype.hasOwnProperty.call(ages,d.id)?ages[d.id]:'8+';
  if(NEXT.byId[d.id])NEXT.errs.push('duplicate episode '+d.id);
  NEXT.episodes.push(d);NEXT.byId[d.id]=d;
};
/* a concept = one idea a child should understand (a row in the grown-up report)
   NEXT.concept({id,name,world,room,sum,dinner,home}) */
NEXT.concept=function(d){
  if(NEXT.concepts[d.id])NEXT.errs.push('duplicate concept '+d.id);
  NEXT.concepts[d.id]=d;
};
/* a misconception = a very common wrong idea. A wrong answer that is tagged with one lets us say something kind and useful.
   NEXT.misc({id,c,kid,parent,talk}) */
NEXT.misc=function(d){
  if(NEXT.miscs[d.id])NEXT.errs.push('duplicate misconception '+d.id);
  NEXT.miscs[d.id]=d;
};

/* ---------- content checker ---------- */
var TYPES={mc:1,teach:1,fill:1,order:1,num:1};
NEXT.checkQuestion=function(q,where,PLw){
  var p=[],t=q.type||'mc',c=q.c;
  function bad(m){p.push(where+': '+m);}
  if(q.think){ if(!q.peek)bad('think without peek'); return p; }
  if(!TYPES[t])bad('unknown type '+t);
  if(!c)bad('missing concept c');else if(!NEXT.concepts[c])bad('concept "'+c+'" is not registered');
  if(!q.q)bad('missing q');
  if(!q.why)bad('missing why');
  (q.uses||[]).forEach(function(w){if(PLw&&!PLw[w])bad('uses unknown word '+w);});
  function chkM(m){if(m&&!NEXT.miscs[m])bad('misconception "'+m+'" is not registered');}
  if(t==='mc'||t==='teach'){
    if(!q.opts||q.opts.length<3||q.opts.length>4)bad('needs 3 or 4 options');
    else{
      if(typeof q.a!=='number'||q.a<0||q.a>=q.opts.length)bad('a must be the index of the right option');
      q.opts.forEach(function(o,i){var m=typeof o==='object'?o.m:null;chkM(m);if(typeof o==='object'&&!o.t)bad('option '+i+' has no t');if(i===q.a&&m)bad('the right option must not carry a misconception');});
      var txt=q.opts.map(function(o){return typeof o==='object'?o.t:o;});
      if(new Set(txt).size!==txt.length)bad('two options are identical');
    }
  }else if(t==='fill'){
    if(String(q.q).split('___').length!==2)bad('q must contain exactly one ___');
    if(!q.bank||q.bank.length<3||q.bank.length>5)bad('bank needs 3 to 5 items');
    else{var bt=q.bank.map(function(o){return typeof o==='object'?o.t:o;});
      if(bt.indexOf(q.a)<0)bad('a must be one of the bank items (the text)');
      q.bank.forEach(function(o){if(typeof o==='object')chkM(o.m);});}
  }else if(t==='order'){
    if(!q.items||q.items.length<3||q.items.length>5)bad('order needs 3 to 5 items');
  }else if(t==='num'){
    ['a','min','max','step'].forEach(function(k){if(typeof q[k]!=='number')bad('num needs numeric '+k);});
    if(typeof q.a==='number'&&(q.a<q.min||q.a>q.max))bad('a outside min..max');
    if(q.wrong)Object.keys(q.wrong).forEach(function(k){chkM(q.wrong[k]);});
  }
  return p;
};
NEXT.checkEpisode=function(d,PLw){
  var p=[],id=d.id||'?';
  function bad(m){p.push(id+': '+m);}
  ['id','title','world','room','age','concepts','words','hook','predict','toyTip','toy','reveal','why','turn','recall','gadget','next'].forEach(function(k){if(d[k]==null)bad('missing '+k);});
  if(p.length)return p;
  if(NEXT.AGES.indexOf(d.age)<0)bad('age must be one of '+NEXT.AGES.join(' '));
  if(!NEXT.WORLDS.some(function(w){return w.id===d.world;}))bad('world "'+d.world+'" is not in PACK.worlds');
  if(typeof d.toy==='object'){
    var T=NEXT.TOYS&&NEXT.TOYS[d.toy.type];
    if(!T)bad('toy type "'+d.toy.type+'" is not built (js/toykit.js)');
    else{if((window.PACK.toyTypes||[]).indexOf(d.toy.type)<0)bad('toy type "'+d.toy.type+'" is not listed in PACK.toyTypes');
      (T.check?T.check(d.toy):[]).forEach(function(m){bad('toy: '+m);});}
  }else if(typeof d.toy!=='function')bad('toy must be a function (canvas) or an object {type:...}');
  else if((window.PACK.toyTypes||['canvas']).indexOf('canvas')<0)bad('canvas toys are not listed in PACK.toyTypes');
  (d.concepts||[]).forEach(function(c){if(!NEXT.concepts[c])bad('concept "'+c+'" is not registered');});
  (d.words||[]).forEach(function(w){if(PLw&&!PLw[w])bad('word "'+w+'" is not defined');});
  function beats(arr,nm){
    if(!arr||!arr.length){bad(nm+' is empty');return;}
    arr.forEach(function(b,i){
      if(!b.say)bad(nm+'['+i+'] has no say');
      if(b.who&&!(window.PACK.cast||{})[b.who])bad(nm+'['+i+'] unknown speaker '+b.who+' (not in PACK.cast)');
      if(typeof b.say==='string'&&b.say.length>240)bad(nm+'['+i+'] is long ('+b.say.length+' chars): split it');
    });
  }
  beats(d.hook,'hook');beats(d.reveal,'reveal');beats(d.next&&d.next.beats,'next.beats');
  if(d.hook&&d.hook.length<4)bad('hook should have at least 4 beats');
  if(d.hook&&d.hook.length>9)bad('hook should have at most 9 beats');
  var pr=d.predict||{};
  if(!pr.q||!pr.opts||pr.opts.length<2||pr.opts.length>3)bad('predict needs q and 2 or 3 opts');
  else{var ks=pr.opts.map(function(o){return o.k;});if(ks.indexOf(pr.truth)<0)bad('predict.truth must be one of the opt keys');
    pr.opts.forEach(function(o){if(!o.icon||!o.label)bad('predict opt needs icon and label');if(o.m&&!NEXT.miscs[o.m])bad('predict misconception "'+o.m+'" is not registered');});
    if(!pr.c||!NEXT.concepts[pr.c])bad('predict.c must be a registered concept');}
  if(!d.why||d.why.length<2||d.why.length>4)bad('why needs 2 to 4 entries');
  (d.why||[]).forEach(function(w,i){if(!w.q||!w.a)bad('why['+i+'] needs q and a');});
  var nT=(d.turn||[]).filter(function(q){return !q.transfer;}).length;
  if(!d.turn||nT<4||nT>6)bad('turn needs 4 to 6 questions (not counting transfer ones)');
  if(d.turn&&d.turn.length>7)bad('turn has '+d.turn.length+' questions: at most 7, transfer ones included');
  /* Brain-busters (hard:true) are optional, so the required mix must be met WITHOUT them; at most 2 per chapter */
  var types={},nHard=0;(d.turn||[]).forEach(function(q,i){if(q.hard)nHard++;else types[q.think?'think':(q.type||'mc')]=1;NEXT.checkQuestion(q,id+' turn['+i+']',PLw).forEach(function(m){p.push(m);});});
  (d.recall||[]).forEach(function(q){if(q.hard)nHard++;});
  if(nHard>2)bad('at most 2 Brain-buster (hard) questions per chapter');
  if(!(types.fill||types.num||types.order))bad('turn needs at least one fill, num or order question (recall, not only recognising)');
  if(!types.teach)bad('turn needs at least one teach question (Biscuit)');
  if(!d.recall||d.recall.length<2||d.recall.length>4)bad('recall needs 2 to 4 questions');
  (d.recall||[]).forEach(function(q,i){if(q.think)bad('recall['+i+'] cannot be a think question');NEXT.checkQuestion(q,id+' recall['+i+']',PLw).forEach(function(m){p.push(m);});});
  if(!d.gadget||!d.gadget.id||!d.gadget.name||!d.gadget.line)bad('gadget needs id, name, line');
  if(!d.next||!d.next.teaser)bad('next.teaser missing');
  /* optional teaching fields (all additive; chapters without them play exactly as before):
     q.hint (string), q.transfer (true = "New situation!"), worked {intro?, q, steps, a?}, fade [{q, steps?, blank?, ask}], ready false|{skill, qs} */
  var nTr=0;(d.turn||[]).concat(d.recall||[]).forEach(function(q,i){
    if(q.hint!=null&&(typeof q.hint!=='string'||!q.hint.trim()))bad('a question has an empty or non-text hint');
    if(q.transfer!=null&&q.transfer!==true)bad('transfer must be true (or left out)');
  });
  (d.turn||[]).forEach(function(q){if(q.transfer)nTr++;});
  if(nTr>2)bad('at most 2 transfer ("New situation!") questions per chapter');
  function askChk(q,where){
    if(!q||typeof q!=='object'){bad(where+' is missing');return;}
    var t=q.type||'mc';if(q.think||['mc','num','fill'].indexOf(t)<0)bad(where+' must be an mc, num or fill question');
    NEXT.checkQuestion(q,id+' '+where,PLw).forEach(function(m){if(!/missing concept c$/.test(m))p.push(m);});
  }
  function strs(a,where,lo,hi){if(!Array.isArray(a)||a.length<lo||a.length>hi){bad(where+' needs '+lo+' to '+hi+' steps');return;}a.forEach(function(s,i){if(typeof s!=='string'||!s.trim())bad(where+'['+i+'] must be text');else if(s.length>160)bad(where+'['+i+'] is long ('+s.length+' chars): split it');});}
  if(d.worked!=null){
    var W=d.worked;
    if(typeof W!=='object'||!W.q)bad('worked needs q');
    else{strs(W.steps,'worked.steps',2,6);Object.keys(W).forEach(function(k){if(['intro','q','steps','a'].indexOf(k)<0)bad('worked has unknown field "'+k+'"');});}
    if(!Array.isArray(d.fade)||d.fade.length<1||d.fade.length>3)bad('worked needs fade: 1 to 3 items (a step to fill, then one to solve alone)');
  }
  if(d.fade!=null){
    if(d.worked==null)bad('fade needs worked');
    (Array.isArray(d.fade)?d.fade:[]).forEach(function(F,k){
      var w='fade['+k+']';
      if(!F||!F.q){bad(w+' needs q');return;}
      Object.keys(F).forEach(function(x){if(['q','steps','blank','ask'].indexOf(x)<0)bad(w+' has unknown field "'+x+'"');});
      if(F.blank!=null){
        if(typeof F.blank!=='number'||F.blank%1)bad(w+'.blank must be a step index');
        strs(F.steps,w+'.steps',2,6);
        if(Array.isArray(F.steps)&&(F.blank<0||F.blank>=F.steps.length))bad(w+'.blank is outside its steps');
      }else if(F.steps!=null)strs(F.steps,w+'.steps',2,6);
      askChk(F.ask,w+'.ask');
    });
    if(Array.isArray(d.fade)&&d.fade.length&&typeof d.fade[d.fade.length-1].blank==='number')bad('the last fade item should have no blank: the child solves it alone');
  }
  if(d.ready!=null&&d.ready!==false){
    var R=d.ready;
    if(typeof R!=='object'||!R.skill)bad('ready needs skill (or ready:false)');
    if(!R||!Array.isArray(R.qs)||R.qs.length<1||R.qs.length>3)bad('ready.qs needs 1 to 3 questions');
    else R.qs.forEach(function(q,i){askChk(q,'ready.qs['+i+']');});
  }
  return p;
};

/* =====================================================================================
   part 2: the learning model. Everything a child does in a question is logged here, by concept.
   Saved inside the child's own save (PL.P.brain) under the NEW key family plabNext_.
   ===================================================================================== */
var PL=window.PL,DAY=864e5,GAPS=[0,1,3,7,14,30];
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
NEXT.WORLDS=(window.PACK&&window.PACK.worlds)||[];
NEXT.AGES=['8+','10+','12+'];
var B=NEXT.B={};

B.store=function(){
  var P=PL.P;if(!P.brain||typeof P.brain!=='object'||Array.isArray(P.brain))P.brain={};
  var b=P.brain;['c','m','w','q'].forEach(function(k){if(!b[k]||typeof b[k]!=='object'||Array.isArray(b[k]))b[k]={};});
  if(!Array.isArray(b.log))b.log=[];
  return b;
};
B.conc=function(id){
  var b=B.store();
  return b.c[id]||(b.c[id]={n:0,ok:0,p:.2,box:0,due:0,last:0,first:0,pre:[0,0],cf:{g:[0,0],t:[0,0],s:[0,0]}});
};
function chance(q){
  var t=q.type||'mc';
  if(t==='fill')return 1/Math.max(2,(q.bank||[]).length||3);
  if(t==='order')return .1;
  if(t==='num')return .05;
  return 1/Math.max(2,(q.opts||[]).length||3);
}
B.noteMisc=function(id,c){
  if(!id)return;var b=B.store(),m=b.m[id]||(b.m[id]={n:0,last:0,c:c||''});m.n++;m.last=Date.now();
};
/* a word shown to the child inside a question or story (encounters), and a word the child actually had to USE (use / miss) */
B.met=function(ids){
  var b=B.store(),now=Date.now();
  (ids||[]).forEach(function(id){if(!PL.words[id])return;var w=b.w[id]||(b.w[id]={enc:0,use:0,miss:0,last:0});w.enc++;w.last=now;});
};
/* record one answer.  q = the question object; res = {ok, conf:'g'|'t'|'s'|null, m, kind:'predict'|'turn'|'recall'|'warm'|'riddle', ep, qid} */
B.record=function(q,res){
  var b=B.store(),now=Date.now(),c=q.c,ok=!!res.ok,conf=res.conf||null;
  if(!c)return;
  var cc=B.conc(c);
  if(res.kind==='predict'){cc.pre[1]++;if(ok)cc.pre[0]++;if(res.m)B.noteMisc(res.m,c);PL.save();return;}
  var mult=conf==='s'?.5:(conf==='g'?1.6:1),g=clamp(chance(q)*mult,.03,.6),s=conf==='s'?.04:(conf==='g'?.2:.1),p=cc.p;
  var p0=p;
  p=ok?p*(1-s)/(p*(1-s)+(1-p)*g):p*s/(p*s+(1-p)*(1-g));
  /* a Brain-buster (q.hard) is an optional stretch question: a miss counts only half as much against the idea */
  if(q.hard&&!ok)p=(p0+p)/2;
  p=clamp(p+(1-p)*.12,.02,.98);
  cc.p=p;cc.n++;if(ok)cc.ok++;if(!cc.first)cc.first=now;
  if(conf){var bucket=cc.cf[conf]||(cc.cf[conf]=[0,0]);bucket[1]++;if(ok)bucket[0]++;}
  var gap=now-(cc.last||0);
  if(ok){if(!cc.last||gap>12*36e5)cc.box=Math.min(5,cc.box+1);}else cc.box=Math.max(0,cc.box-1);
  cc.due=now+GAPS[cc.box]*DAY;cc.last=now;
  if(!ok&&res.m)B.noteMisc(res.m,c);
  if(res.qid){var qq=b.q[res.qid]||(b.q[res.qid]={n:0,ok:0,last:0});qq.n++;if(ok)qq.ok++;qq.last=now;}
  (q.uses||[]).forEach(function(wid){
    if(!PL.words[wid])return;
    var w=b.w[wid]||(b.w[wid]={enc:0,use:0,miss:0,last:0});if(ok)w.use++;else w.miss++;w.last=now;
    if(PL.wstate&&PL.wstate(wid))PL.grade(wid,ok);
  });
  b.log.push([now,res.ep||'',c,ok?1:0,conf||'',res.kind||'']);
  if(b.log.length>400)b.log.splice(0,b.log.length-400);
  PL.save();
};

/* how a concept is going. The label is worked out here each time and never saved. "Strong" needs right answers on at least two different
   days (box 2 or more: the box only goes up again after 12 hours), and it fades when the review is more than 14 days overdue. */
var LABELS={early:'Too early to tell',visit:'Needs a visit',growing:'Getting there',today:'Right so far: check again another day',faded:'Was strong: time for a revisit',strong:'Strong'};
B.state=function(id){
  var b=B.store(),cc=b.c[id];
  if(!cc||!cc.n)return {id:id,n:0,p:.2,key:'new',label:'Not started'};
  var key=cc.n<3?'early':(cc.p<.55?'visit':(cc.p<.8||cc.n<4?'growing':((+cc.box||0)<2?'today':(Date.now()-(+cc.due||0)>14*DAY?'faded':'strong'))));
  return {id:id,n:cc.n,ok:cc.ok,p:cc.p,key:key,label:LABELS[key],last:cc.last};
};
B.dueCount=function(){var b=B.store(),now=Date.now(),n=0;for(var k in b.c)if(b.c[k].n&&b.c[k].due<=now)n++;return n;};

/* questions we may ask again: the "recall" and "more" (practice) items, and, as a back-up, the Your Turn items, of finished episodes */
B.pool=function(){
  var out=[];
  Object.keys(PL.P.done||{}).forEach(function(eid){
    var d=NEXT.byId[eid];if(!d)return;
    (d.recall||[]).forEach(function(q,i){out.push({q:q,ep:eid,qid:eid+':r'+i,pri:0});});
    (Array.isArray(d.more)?d.more:[]).forEach(function(q,i){if(q&&!q.think)out.push({q:q,ep:eid,qid:eid+':m'+i,pri:0});});
    (d.turn||[]).forEach(function(q,i){if(!q.think)out.push({q:q,ep:eid,qid:eid+':t'+i,pri:1});});
  });
  return out;
};
/* the pool grouped by idea, best question of each idea first:
   tier 0 = not asked yet; tier 1 = asked 3 days ago or more (and Brain-busters: one the child keeps skipping is never "asked", so it must not
   stand at the front for ever); tier 2 = asked in the last 3 days, longest ago first. "Save it for later" counts as asked. */
function byIdea(pool){
  var b=B.store(),now=Date.now(),later={},g={};
  (Array.isArray(PL.P.later)?PL.P.later:[]).forEach(function(x){if(x&&x.qid)later[x.qid]=Math.max(later[x.qid]||0,+x.t||0);});
  pool.forEach(function(it){
    var cc=b.c[it.q.c],p=cc&&cc.n?cc.p:.2,over=cc&&cc.n?clamp((now-cc.due)/DAY,0,3):0,qq=b.q[it.qid];
    var at=Math.max(qq?+qq.last||0:0,later[it.qid]||0);
    it.days=at?(now-at)/DAY:99;
    it.tier=it.days<3?2:(at||it.q.hard?1:0);
    it.s=(1-p)*2+over*.4+(it.tier===0?.4:0)-it.pri*.7-(it.tier===2?1.2:0)+Math.random()*.4;
    (g[it.q.c]||(g[it.q.c]=[])).push(it);
  });
  Object.keys(g).forEach(function(c){g[c].sort(function(a,d){return a.tier-d.tier||(a.tier===2?d.days-a.days:d.s-a.s);});});
  return g;
}
/* choose k questions to revisit: weakest and most overdue ideas first, different ideas first, nothing asked in the last day,
   and nothing asked in the last 3 days while its idea has another question to offer */
B.pick=function(k,exceptEp){
  var g=byIdea(B.pool().filter(function(it){return it.ep!==exceptEp;})),top=[],rest=[];
  Object.keys(g).forEach(function(c){g[c].forEach(function(it,i){if(it.days<1)return;if(!i)top.push(it);else if(it.tier<2)rest.push(it);});});
  function best(a,d){return d.s-a.s;}
  return top.sort(best).concat(rest.sort(best)).slice(0,k);
};
/* "Practise" on the grown-ups page: up to k questions on one idea; ones asked lately only fill the places that are left */
B.pickIdea=function(c,k){return (byIdea(B.pool().filter(function(it){return it.q.c===c;}))[c]||[]).slice(0,k);};

/* ---------- the grown-up report ---------- */
function daysAgo(t){return t?Math.max(0,Math.floor((Date.now()-t)/DAY)):null;}
function when(t){var d=daysAgo(t);return d===null?'never':(d===0?'today':(d===1?'yesterday':d+' days ago'));}
B.when=when;
B.report=function(){
  var b=B.store(),P=PL.P,now=Date.now(),out={name:P.name||'',worlds:[],cal:{},miscs:[],words:{},week:{},totals:{}};
  var met={};Object.keys(b.c).forEach(function(k){if(b.c[k].n||b.c[k].pre[1])met[k]=1;});
  Object.keys(P.done||{}).forEach(function(eid){var d=NEXT.byId[eid];if(d)(d.concepts||[]).forEach(function(c){met[c]=1;});});
  var sureR=0,sureT=0,gR=0,gT=0,tR=0,tT=0;
  NEXT.WORLDS.forEach(function(w){
    var list=[];
    Object.keys(NEXT.concepts).forEach(function(cid){
      var c=NEXT.concepts[cid];if(c.world!==w.id||!met[cid])return;
      var cc=b.c[cid]||{n:0,ok:0,p:.2,cf:{g:[0,0],t:[0,0],s:[0,0]},pre:[0,0]},st=B.state(cid);
      var sw=(cc.cf.s?cc.cf.s[1]-cc.cf.s[0]:0);
      sureR+=cc.cf.s?cc.cf.s[0]:0;sureT+=cc.cf.s?cc.cf.s[1]:0;gR+=cc.cf.g?cc.cf.g[0]:0;gT+=cc.cf.g?cc.cf.g[1]:0;tR+=cc.cf.t?cc.cf.t[0]:0;tT+=cc.cf.t?cc.cf.t[1]:0;
      var ms=[];Object.keys(b.m).forEach(function(mid){if(b.m[mid].c===cid)ms.push(mid);});
      list.push({id:cid,name:c.name,room:c.room,sum:c.sum,dinner:c.dinner,home:c.home,n:cc.n,ok:cc.ok||0,p:st.p,pct:Math.round(st.p*100),key:st.key,label:st.label,
        sureWrong:sw,pre:cc.pre||[0,0],last:cc.last||0,lastText:when(cc.last),due:cc.due&&cc.due<=now,miscs:ms});
    });
    if(list.length)out.worlds.push({id:w.id,name:w.name,list:list});
  });
  out.cal={sureRight:sureR,sureTotal:sureT,guessRight:gR,guessTotal:gT,thinkRight:tR,thinkTotal:tT};
  Object.keys(b.m).forEach(function(mid){var m=b.m[mid],d=NEXT.miscs[mid];if(!d)return;out.miscs.push({id:mid,c:d.c,cname:(NEXT.concepts[d.c]||{}).name||d.c,parent:d.parent,talk:String(d.talk||'').replace(/^\s*(ask|say|try)\s*:\s*/i,'').replace(/^./,function(ch){return ch.toUpperCase();}),n:m.n,last:m.last,lastText:when(m.last)});});
  out.miscs.sort(function(a,c){return c.n-a.n||c.last-a.last;});
  var wid=Object.keys(P.words||{}),once=[],often=0,due=(PL.dueWords?PL.dueWords():[]).filter(function(w){return now-((P.words[w.id]||{}).seen||0)>12*36e5;});
  wid.forEach(function(id){var w=b.w[id]||{enc:0,use:0};var meets=(w.enc||0)+(w.use||0);if(meets>=4||(w.use||0)>=2)often++;else if(meets<=1&&PL.words[id])once.push(PL.words[id].w);});
  out.words={collected:wid.length,often:often,once:once.slice(0,12),due:due.slice(0,12).map(function(w){return w.w;}),dueN:due.length};
  var wk=now-7*DAY,eps=0;Object.keys(P.done||{}).forEach(function(k){if(P.done[k]>wk)eps++;});
  var q7=0,r7=0;b.log.forEach(function(e){if(e[0]>wk&&e[5]!=='predict'){q7++;r7+=e[3];}});
  out.week={eps:eps,q:q7,right:r7};
  out.later=(P.later||[]).filter(function(x){return !x.done;});
  out.totals={eps:Object.keys(P.done||{}).length,questions:b.log.length};
  return out;
};
/* a short, plain-English summary a parent can read in 20 seconds (or paste into a message) */
B.summaryLines=function(r){
  r=r||B.report();var L=[],nm=r.name||'Your explorer';
  var all=[];r.worlds.forEach(function(w){w.list.forEach(function(c){all.push(c);});});
  L.push(nm+' this week: '+r.week.eps+' '+(r.week.eps===1?'story':'stories')+' finished'+(r.week.q?', '+r.week.right+' of '+r.week.q+' questions right':'')+'. '+r.words.collected+' '+((window.PACK||{}).wordsLabel||'words')+' collected.');
  var strong=all.filter(function(c){return c.key==='strong';}),today=all.filter(function(c){return c.key==='today';}),faded=all.filter(function(c){return c.key==='faded';}),growing=all.filter(function(c){return c.key==='growing';}),visit=all.filter(function(c){return c.key==='visit';}).sort(function(a,c){return a.p-c.p;}),early=all.filter(function(c){return c.key==='early'||c.key==='new';});
  if(strong.length)L.push('Going well: '+strong.map(function(c){return c.name;}).join('; ')+'.');
  if(today.length)L.push('Right so far, check again another day: '+today.map(function(c){return c.name;}).join('; ')+'.');
  if(faded.length)L.push('Was strong, time for a revisit: '+faded.map(function(c){return c.name;}).join('; ')+'.');
  if(growing.length)L.push('Getting there: '+growing.map(function(c){return c.name;}).join('; ')+'.');
  if(visit.length)L.push('Worth another look: '+visit.slice(0,3).map(function(c){return c.name+' ('+c.ok+' of '+c.n+' right)';}).join('; ')+'.');
  if(early.length)L.push('Too early to judge ('+early.length+' topic'+(early.length>1?'s':'')+'): only a few questions answered so far.');
  if(r.miscs.length){var m=r.miscs[0];L.push('A common wrong idea that showed up'+(m.n>1?' '+m.n+' times':'')+': '+m.parent+' Conversation starter: '+m.talk);}
  var sw=0;all.forEach(function(c){sw+=c.sureWrong;});
  if(sw>=2)L.push('There were '+sw+' answers where they felt SURE but were wrong. That is useful: those are the ideas worth talking about.');
  if(r.later&&r.later.length&&!(window.PACK||{}).laterClassic)L.push(r.later.length+' question'+(r.later.length===1?' was':'s were')+' saved to ask you about (see “Questions saved for you”).');
  if(r.words.dueN)L.push(r.words.dueN+' word'+(r.words.dueN===1?' is':'s are')+' ready to be practised again.');
  return L;
};
})();
