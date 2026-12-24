/* Story Lab engine: the TOY KIT. Toys that are not canvas simulations.
   An episode uses one with   toy:{type:'sort', ...config}   (a function toy is still a canvas toy, see simlib.js).
   Every toy type has the same four parts (full API and the planned types: references/toy-types.md in the story-lab skill):
     check(cfg)  -> [problems]            static checks of the config (run by the checker; no DOM)
     model       = {init(cfg) -> state,   act(state, action) -> {ok, msg?, m?},   done(state) -> bool,   solve(cfg) -> [actions]}
                   pure logic, no DOM: the checker plays solve() to prove the toy can be finished, and plays random actions to prove it never throws
     mount(host, cfg, api)                draws the toy into host (a div), wires taps, calls api.ran(info) when the child has done the thing,
                                          api.say(html, who) for a short reaction, and sets api.botStep = function(){...} (one random sensible move, for the bot test)
   Rules for every type: finger-only (tap to pick, tap to place; dragging is optional extra), works at 375px wide, text at least 17px,
   no stuck states (a Reset button), never needs typing, api.ran() only after the child has done enough to see the idea.
   Build a new type only when a subject needs it; list it in PACK.toyTypes. */
(function(){
'use strict';
var NEXT=window.NEXT=window.NEXT||{};
var TOYS=NEXT.TOYS=NEXT.TOYS||{};
function esc(s){return String(s==null?'':s).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c];});}
function fmt(s){return window.PL&&PL.fmt?PL.fmt(s):esc(s);}
function sfx(k){try{if(window.SFX&&SFX[k])SFX[k]();}catch(e){}}

/* =====================================================================================
   type 'sort': drag-and-sort (tap an item, then tap a box). Instant feedback; a wrong box bounces back with the item's hint.
   cfg = {type:'sort', prompt:'Sort each one.', bins:[{id,label}], items:[{t:'Ice cube', bin:'solid', hint?:'why it goes there', m?:'misc-id'}],
          need?: number of correct placements before api.ran() (default: all), reset?:true}
   ran(info): {wrong: number of wrong tries, tries: [{t, bin, ok}]}
   ===================================================================================== */
TOYS.sort={
  check:function(c){
    var p=[];
    if(!c.prompt)p.push('sort needs prompt');
    if(!Array.isArray(c.bins)||c.bins.length<2||c.bins.length>4)p.push('sort needs 2 to 4 bins');
    if(!Array.isArray(c.items)||c.items.length<4||c.items.length>10)p.push('sort needs 4 to 10 items');
    var ids={};(c.bins||[]).forEach(function(b,i){if(!b.id||!b.label)p.push('bin '+i+' needs id and label');if(String(b.label).length>24)p.push('bin label "'+b.label+'" is over 24 chars');ids[b.id]=1;});
    var seen={};
    (c.items||[]).forEach(function(it,i){
      if(!it.t)p.push('item '+i+' needs t');else if(String(it.t).length>28)p.push('item "'+it.t+'" is over 28 chars');
      if(!ids[it.bin])p.push('item "'+it.t+'" has an unknown bin '+it.bin);
      if(seen[it.t])p.push('two items are called "'+it.t+'"');seen[it.t]=1;
      if(it.m&&!(NEXT.miscs||{})[it.m])p.push('item "'+it.t+'" misconception '+it.m+' is not registered');
    });
    (c.bins||[]).forEach(function(b){if(!(c.items||[]).some(function(it){return it.bin===b.id;}))p.push('bin '+b.id+' gets no items');});
    if(c.need&&(c.need<2||c.need>(c.items||[]).length))p.push('need must be between 2 and the number of items');
    return p;
  },
  model:{
    init:function(c){return {c:c,placed:{},wrong:0,tries:[]};},
    /* action = {item: index, bin: id} */
    act:function(s,a){
      var it=s.c.items[a.item];if(!it)throw new Error('no item '+a.item);
      if(s.placed[a.item])return {ok:false,msg:'already placed'};
      var ok=it.bin===a.bin;s.tries.push({t:it.t,bin:a.bin,ok:ok});
      if(ok)s.placed[a.item]=a.bin;else s.wrong++;
      return {ok:ok,msg:ok?'':(it.hint||''),m:ok?null:(it.m||null)};
    },
    done:function(s){var n=Object.keys(s.placed).length;return n>=(s.c.need||s.c.items.length);},
    solve:function(c){return c.items.map(function(it,i){return {item:i,bin:it.bin};});}
  },
  mount:function(host,c,api){
    var M=TOYS.sort.model,s=M.init(c),sel=-1,ranDone=false;
    function draw(){
      var tray=c.items.map(function(it,i){return s.placed[i]?'':'<button type="button" class="sortItem'+(sel===i?' sel':'')+'" data-i="'+i+'" aria-pressed="'+(sel===i)+'">'+esc(it.t)+'</button>';}).join('');
      var bins=c.bins.map(function(b){
        var got=c.items.map(function(it,i){return s.placed[i]===b.id?'<span class="sortItem good">'+esc(it.t)+'</span>':'';}).join(' ');
        return '<div class="sortBin'+(sel>=0?' hot':'')+'" data-b="'+esc(b.id)+'" role="button" tabindex="0"><h4>'+esc(b.label)+'</h4>'+got+'</div>';
      }).join('');
      host.innerHTML='<p class="tk">'+fmt(c.prompt)+'</p><div class="sortTray">'+(tray||'<b>All sorted!</b>')+'</div><div class="sortBins">'+bins+'</div>';
      Array.prototype.forEach.call(host.querySelectorAll('.sortItem[data-i]'),function(b){b.onclick=function(){sfx('pop');sel=+b.getAttribute('data-i');draw();};});
      Array.prototype.forEach.call(host.querySelectorAll('.sortBin'),function(b){b.onclick=function(){place(b.getAttribute('data-b'));};});
    }
    function place(bin){
      if(sel<0){api.say('Tap a thing first, then tap a box.');return;}
      var r=M.act(s,{item:sel,bin:bin}),it=c.items[sel];sel=-1;
      if(r.ok)sfx('ok');else{sfx('almost');api.say(r.msg?fmt(r.msg):'Not that box. Try another one!');}
      draw();
      if(!ranDone&&M.done(s)){ranDone=true;sfx('tada');api.ran({wrong:s.wrong,tries:s.tries.slice()});}
    }
    api.botStep=function(){
      var left=c.items.map(function(it,i){return i;}).filter(function(i){return !s.placed[i];});
      if(!left.length)return false;
      sel=left[Math.floor(Math.random()*left.length)];
      var b=Math.random()<.7?c.items[sel].bin:c.bins[Math.floor(Math.random()*c.bins.length)].id;
      place(b);return true;
    };
    if(c.reset!==false)api.button('↺ Start again',function(){s=M.init(c);sel=-1;draw();});
    draw();
  }
};
/* ===== merged toy: code ===== */
/* =====================================================================================
   type 'code': step through plain pseudocode and watch the variable boxes change.
   Paste INSIDE the toykit.js IIFE (uses esc, fmt, sfx, TOYS). The whole type lives in one inner function, so no helper leaks out.
   SAFETY: the program is AUTHOR-written config text. It is read by a hand-written tokenizer + recursive-descent parser and run by a
   fixed interpreter below. There is no eval, no new Function, no network, no storage. Children only pick input chips and press STEP.
   cfg = {type:'code', prompt, lines:[...<=14], watch:[...<=4], inputs?:[{name,label,options:[2..5]}], lists?:{Name:[..]},
          table?:true, need?:n, expect?:{default:'20'}}      (full reference: coding-notes/TOY-CODE.md)
   ===================================================================================== */
TOYS.code=(function(){
'use strict';
var CAP=500,MAXLINES=14,MAXWATCH=4;
var KW={IF:1,THEN:1,ELSE:1,ENDIF:1,FOR:1,TO:1,STEP:1,NEXT:1,WHILE:1,DO:1,ENDWHILE:1,REPEAT:1,UNTIL:1,INPUT:1,OUTPUT:1,AND:1,OR:1,NOT:1,TRUE:1,FALSE:1,DIV:1,MOD:1,LENGTH:1};
var CMP={'=':1,'<>':1,'<':1,'<=':1,'>':1,'>=':1};
function isKw(w){return Object.prototype.hasOwnProperty.call(KW,w);}
function nullobj(){return Object.create(null);}
function CErr(msg){this.msg=msg;}
function fail(msg){throw new CErr(msg);}

/* ---------- values ---------- */
function rnd(x){return Math.abs(x)<1e9?Math.round(x*1e9)/1e9:x;}
function str(v){
  if(typeof v==='number')return String(rnd(v));
  if(typeof v==='boolean')return v?'TRUE':'FALSE';
  if(v==null)return '';
  return String(v);
}
function show(v){return typeof v==='string'?'"'+v+'"':str(v);}
function typeName(v){return typeof v==='number'?'a number':typeof v==='string'?'text':'TRUE or FALSE';}

/* ---------- tokenizer ---------- */
function tokenize(src){
  var t=[],i=0,n=src.length,c,j,two;
  while(i<n){
    c=src.charAt(i);
    if(c===' '||c==='\t'){i++;continue;}
    if(c==='"'||c==='\u201c'||c==='\u201d'){
      j=i+1;
      while(j<n&&src.charAt(j)!=='"'&&src.charAt(j)!=='\u201d'&&src.charAt(j)!=='\u201c')j++;
      if(j>=n)fail('A piece of text needs a closing quote mark ".');
      t.push({t:'str',v:src.substring(i+1,j)});i=j+1;continue;
    }
    if(c>='0'&&c<='9'){
      j=i;while(j<n&&src.charAt(j)>='0'&&src.charAt(j)<='9')j++;
      if(src.charAt(j)==='.'&&src.charAt(j+1)>='0'&&src.charAt(j+1)<='9'){j++;while(j<n&&src.charAt(j)>='0'&&src.charAt(j)<='9')j++;}
      if(/[A-Za-z_]/.test(src.charAt(j)))fail('A number should not have letters stuck to it: "'+src.substring(i,j+1)+'".');
      t.push({t:'num',v:parseFloat(src.substring(i,j))});i=j;continue;
    }
    if(/[A-Za-z_]/.test(c)){
      j=i;while(j<n&&/[A-Za-z0-9_]/.test(src.charAt(j)))j++;
      t.push({t:'id',v:src.substring(i,j)});i=j;continue;
    }
    two=src.substr(i,2);
    if(two==='<>'||two==='<='||two==='>='){t.push({t:'op',v:two});i+=2;continue;}
    if(two==='<-'){t.push({t:'op',v:'\u2190'});i+=2;continue;}
    if(c==='\u2190'){t.push({t:'op',v:'\u2190'});i++;continue;}
    if(c==='\u2264'){t.push({t:'op',v:'<='});i++;continue;}
    if(c==='\u2265'){t.push({t:'op',v:'>='});i++;continue;}
    if(c==='\u2260'){t.push({t:'op',v:'<>'});i++;continue;}
    if('+-*/()[],=<>&'.indexOf(c)>=0){t.push({t:'op',v:c});i++;continue;}
    fail('I do not know this character: "'+c+'".');
  }
  return t;
}
function tokDesc(tk){
  if(!tk)return 'the end of the line';
  if(tk.t==='str')return 'the text "'+tk.v+'"';
  return '"'+(tk.t==='num'?String(tk.v):tk.v)+'"';
}

/* ---------- expression parser (recursive descent) ---------- */
function isId(P,w){var k=P.t[P.p];return !!k&&k.t==='id'&&k.v===w;}
function isOp(P,v){var k=P.t[P.p];return !!k&&k.t==='op'&&k.v===v;}
function needId(P,w){if(!isId(P,w))fail('I expected '+w+' here but found '+tokDesc(P.t[P.p])+'.');P.p++;}
function needOp(P,v,why){if(!isOp(P,v))fail('I expected "'+v+'" '+(why||'here')+' but found '+tokDesc(P.t[P.p])+'.');P.p++;}
function nameTok(P){
  var k=P.t[P.p];
  if(!k||k.t!=='id')fail('I expected a name here but found '+tokDesc(k)+'.');
  if(isKw(k.v))fail('"'+k.v+'" is a special word. Pick another name.');
  if(isKw(k.v.toUpperCase()))fail('"'+k.v+'" looks like the special word '+k.v.toUpperCase()+'. Special words are written in CAPITALS; pick another name.');
  P.p++;return k.v;
}
function pOr(P){var a=pAnd(P);while(isId(P,'OR')){P.p++;a={t:'bin',op:'OR',a:a,b:pAnd(P)};}return a;}
function pAnd(P){var a=pNot(P);while(isId(P,'AND')){P.p++;a={t:'bin',op:'AND',a:a,b:pNot(P)};}return a;}
function pNot(P){if(isId(P,'NOT')){P.p++;return {t:'un',op:'NOT',a:pNot(P)};}return pCmp(P);}
function pCmp(P){
  var a=pAdd(P),k=P.t[P.p];
  if(k&&k.t==='op'&&CMP[k.v]===1){P.p++;return {t:'bin',op:k.v,a:a,b:pAdd(P)};}
  return a;
}
function pAdd(P){
  var a=pMul(P),k;
  for(;;){k=P.t[P.p];
    if(k&&k.t==='op'&&(k.v==='+'||k.v==='-'||k.v==='&')){P.p++;a={t:'bin',op:k.v,a:a,b:pMul(P)};}
    else return a;}
}
function pMul(P){
  var a=pUn(P),k;
  for(;;){k=P.t[P.p];
    if(k&&((k.t==='op'&&(k.v==='*'||k.v==='/'))||(k.t==='id'&&(k.v==='DIV'||k.v==='MOD')))){P.p++;a={t:'bin',op:k.v,a:a,b:pUn(P)};}
    else return a;}
}
function pUn(P){if(isOp(P,'-')){P.p++;return {t:'un',op:'NEG',a:pUn(P)};}return pPrim(P);}
function pPrim(P){
  var k=P.t[P.p],e,name;
  if(!k)fail('The line stops too early. I expected a number, a name or a piece of text.');
  if(k.t==='num'){P.p++;return {t:'num',v:k.v};}
  if(k.t==='str'){P.p++;return {t:'str',v:k.v};}
  if(k.t==='op'&&k.v==='('){P.p++;e=pOr(P);needOp(P,')','to close the bracket');return e;}
  if(k.t==='id'){
    if(k.v==='TRUE'||k.v==='FALSE'){P.p++;return {t:'bool',v:k.v==='TRUE'};}
    if(k.v==='LENGTH'){P.p++;needOp(P,'(','after LENGTH');name=nameTok(P);needOp(P,')','to close LENGTH');return {t:'len',n:name};}
    name=nameTok(P);
    if(isOp(P,'[')){P.p++;e=pOr(P);needOp(P,']','to close the list place');return {t:'idx',n:name,i:e};}
    return {t:'var',n:name};
  }
  fail('I expected a number, a name or a piece of text but found '+tokDesc(k)+'.');
}

/* ---------- statement parser: one line -> one node ---------- */
function parseLine(src){
  var toks=tokenize(src),P,h,nd,a,b,s,list,name;
  if(!toks.length)fail('This line is empty.');
  P={t:toks,p:0};h=toks[0];
  if(h.t==='id'&&isKw(h.v)){
    P.p=1;
    switch(h.v){
      case 'IF':nd={k:'IF',c:pOr(P),els:null,end:null};needId(P,'THEN');break;
      case 'ELSE':nd={k:'ELSE',end:null};break;
      case 'ENDIF':nd={k:'ENDIF'};break;
      case 'FOR':
        name=nameTok(P);needOp(P,'\u2190','after the loop name (write it like  FOR I \u2190 1 TO 5)');
        a=pOr(P);needId(P,'TO');b=pOr(P);s=null;
        if(isId(P,'STEP')){P.p++;s=pOr(P);}
        nd={k:'FOR',name:name,a:a,b:b,s:s,nxt:null};break;
      case 'NEXT':nd={k:'NEXT',name:nameTok(P),fi:null};break;
      case 'WHILE':nd={k:'WHILE',c:pOr(P),endw:null};needId(P,'DO');break;
      case 'ENDWHILE':nd={k:'ENDWHILE',wh:null};break;
      case 'REPEAT':nd={k:'REPEAT'};break;
      case 'UNTIL':nd={k:'UNTIL',c:pOr(P),rep:null};break;
      case 'INPUT':nd={k:'INPUT',name:nameTok(P)};break;
      case 'OUTPUT':
        list=[pOr(P)];
        while(isOp(P,',')){P.p++;list.push(pOr(P));}
        nd={k:'OUTPUT',list:list};break;
      default:fail('A line cannot start with '+h.v+'.');
    }
  }else{
    name=nameTok(P);a=null;
    if(isOp(P,'[')){P.p++;a=pOr(P);needOp(P,']','to close the list place');}
    if(isOp(P,'='))fail('Use \u2190 to put a value in a box. The = sign is only for comparing.');
    needOp(P,'\u2190','after '+name+' (write it like  '+name+' \u2190 5)');
    nd={k:'ASSIGN',name:name,ix:a,e:pOr(P)};
  }
  if(P.p<toks.length)fail('There is something extra at the end of this line: '+tokDesc(toks[P.p])+'.');
  return nd;
}

/* ---------- compile: parse every line and join the blocks (IF/ELSE/ENDIF, FOR/NEXT, WHILE/ENDWHILE, REPEAT/UNTIL) ---------- */
var CLOSE={IF:'ENDIF',FOR:'NEXT',WHILE:'ENDWHILE',REPEAT:'UNTIL'};
function compile(lines){
  var nodes=[],st=[],i,nd,top,t;
  function bad(ln,msg){return {error:'Line '+(ln+1)+': '+msg,line:ln};}
  if(!Array.isArray(lines))return {error:'lines must be a list of text lines.',line:0};
  for(i=0;i<lines.length;i++){
    try{nd=parseLine(String(lines[i]));}
    catch(e){if(e instanceof CErr)return bad(i,e.msg);throw e;}
    nd.line=i;nodes.push(nd);
    top=st.length?st[st.length-1]:-1;t=top>=0?nodes[top]:null;
    switch(nd.k){
      case 'IF':case 'FOR':case 'WHILE':case 'REPEAT':st.push(i);break;
      case 'ELSE':
        if(!t||t.k!=='IF'||t.els!==null)return bad(i,'This ELSE has no IF waiting for it.');
        t.els=i;nd.end=top;break;
      case 'ENDIF':
        if(!t||t.k!=='IF')return bad(i,t?'This ENDIF does not match: the '+t.k+' on line '+(top+1)+' still needs '+CLOSE[t.k]+'.':'This ENDIF has no IF before it.');
        t.end=i;if(t.els!==null)nodes[t.els].end=i;st.pop();break;
      case 'NEXT':
        if(!t||t.k!=='FOR')return bad(i,t?'This NEXT does not match: the '+t.k+' on line '+(top+1)+' still needs '+CLOSE[t.k]+'.':'This NEXT has no FOR before it.');
        if(t.name!==nd.name)return bad(i,'This NEXT says '+nd.name+' but the FOR on line '+(top+1)+' uses '+t.name+'.');
        t.nxt=i;nd.fi=top;st.pop();break;
      case 'ENDWHILE':
        if(!t||t.k!=='WHILE')return bad(i,t?'This ENDWHILE does not match: the '+t.k+' on line '+(top+1)+' still needs '+CLOSE[t.k]+'.':'This ENDWHILE has no WHILE before it.');
        t.endw=i;nd.wh=top;st.pop();break;
      case 'UNTIL':
        if(!t||t.k!=='REPEAT')return bad(i,t?'This UNTIL does not match: the '+t.k+' on line '+(top+1)+' still needs '+CLOSE[t.k]+'.':'This UNTIL has no REPEAT before it.');
        nd.rep=top;st.pop();break;
    }
  }
  if(st.length){top=st[st.length-1];return bad(top,'This '+nodes[top].k+' is never closed. It needs '+CLOSE[nodes[top].k]+' later.');}
  return {nodes:nodes,n:nodes.length};
}

/* ---------- interpreter ---------- */
function inputsOf(c){return Array.isArray(c.inputs)?c.inputs:[];}
function newMachine(prog,c,picks){
  var m={prog:prog,pc:0,steps:0,vars:nullobj(),lists:nullobj(),picks:nullobj(),out:[],trace:[],fin:false,error:null,capped:false,errLine:-1,
         loops:nullobj(),touched:[],said:[],wrote:nullobj(),cur:nullobj(),lastLine:-1,lastOut:null,counted:false,watch:c.watch||[]},k;
  if(c.lists&&typeof c.lists==='object'){for(k in c.lists)if(Object.prototype.hasOwnProperty.call(c.lists,k))m.lists[k]=c.lists[k].slice();}
  if(picks)for(k in picks)m.picks[k]=picks[k];
  norm(m);return m;
}
function norm(m){   /* skip lines that are only structure, so the arrow always rests on a line that does something */
  var nd;
  while(m.pc<m.prog.n){
    nd=m.prog.nodes[m.pc];
    if(nd.k==='ENDIF'||nd.k==='REPEAT')m.pc++;
    else if(nd.k==='ELSE')m.pc=nd.end+1;
    else if(nd.k==='ENDWHILE')m.pc=nd.wh;
    else break;
  }
  if(m.pc>=m.prog.n)m.fin=true;
}
function touch(m,name){if(m.touched.indexOf(name)<0)m.touched.push(name);}
function setVar(m,name,v){
  if(name in m.lists)fail(name+' is a list. Say which place, like '+name+'[1].');
  m.vars[name]=v;touch(m,name);m.said.push(name+' is now '+show(v)+'.');
}
function getList(m,name){if(!(name in m.lists))fail(name+' is not a list.');return m.lists[name];}
function toIndex(lst,name,v){
  if(typeof v!=='number'||v!==Math.floor(v)||v<1||v>lst.length)
    fail(name+' only has places 1 to '+lst.length+', but the place asked for is '+show(v)+'.');
  return v;
}
function needNums(op,a,b){
  if(typeof a!=='number'||typeof b!=='number')
    fail('The '+op+' sign needs two numbers, but I found '+typeName(a)+' and '+typeName(b)+'.'+((op==='+'&&(typeof a==='string'||typeof b==='string'))?' Use & to join text.':''));
}
function fin(x){if(!isFinite(x))fail('That number got far too big.');return rnd(x);}
function ev(m,e){
  var a,b,r;
  switch(e.t){
    case 'num':case 'str':case 'bool':return e.v;
    case 'var':
      if(e.n in m.lists)fail(e.n+' is a list. Say which place, like '+e.n+'[1].');
      if(!(e.n in m.vars))fail(e.n+' has no value yet. Give it one first, like  '+e.n+' \u2190 0');
      return m.vars[e.n];
    case 'idx':
      a=getList(m,e.n);b=toIndex(a,e.n,ev(m,e.i));m.cur[e.n]=b;return a[b-1];
    case 'len':return getList(m,e.n).length;
    case 'un':
      a=ev(m,e.a);
      if(e.op==='NOT'){if(typeof a!=='boolean')fail('NOT needs a TRUE or FALSE answer.');return !a;}
      if(typeof a!=='number')fail('A minus sign in front needs a number.');return -a;
    case 'bin':
      if(e.op==='AND'||e.op==='OR'){
        a=ev(m,e.a);if(typeof a!=='boolean')fail(e.op+' needs TRUE or FALSE answers on both sides.');
        if(e.op==='AND'&&!a)return false;if(e.op==='OR'&&a)return true;
        b=ev(m,e.b);if(typeof b!=='boolean')fail(e.op+' needs TRUE or FALSE answers on both sides.');return b;
      }
      a=ev(m,e.a);b=ev(m,e.b);
      switch(e.op){
        case '&':return str(a)+str(b);
        case '+':needNums('+',a,b);return fin(a+b);
        case '-':needNums('-',a,b);return fin(a-b);
        case '*':needNums('*',a,b);return fin(a*b);
        case '/':needNums('/',a,b);if(b===0)fail('You cannot divide by zero.');return fin(a/b);
        case 'DIV':needNums('DIV',a,b);if(b===0)fail('You cannot divide by zero.');r=a/b;return r<0?Math.ceil(r):Math.floor(r);
        case 'MOD':needNums('MOD',a,b);if(b===0)fail('You cannot divide by zero.');return a%b;
        case '=':return typeof a===typeof b&&a===b;
        case '<>':return !(typeof a===typeof b&&a===b);
        default:
          if(typeof a!==typeof b||(typeof a!=='number'&&typeof a!=='string'))fail('You can only compare two numbers or two pieces of text with '+e.op+'.');
          return e.op==='<'?a<b:e.op==='<='?a<=b:e.op==='>'?a>b:a>=b;
      }
  }
  fail('I could not work this out.');
}
function test(m,nd,what){
  var r=ev(m,nd.c);
  if(typeof r!=='boolean')fail(what+' needs a test that is TRUE or FALSE.');
  m.said.push('The test is '+(r?'TRUE':'FALSE')+'.');return r;
}
function inRange(v,end,step){return step>0?v<=end:v>=end;}
function needNum(v,what){if(typeof v!=='number')fail(what+' needs numbers, but I found '+typeName(v)+'.');return v;}
function exec(m,nd){
  var v,i,lst,lp,a,b,s,parts,j;
  switch(nd.k){
    case 'ASSIGN':
      v=ev(m,nd.e);
      if(nd.ix){
        lst=getList(m,nd.name);i=toIndex(lst,nd.name,ev(m,nd.ix));lst[i-1]=v;
        m.cur[nd.name]=i;m.wrote[nd.name]=i;touch(m,nd.name);m.said.push(nd.name+'['+i+'] is now '+show(v)+'.');
      }else setVar(m,nd.name,v);
      m.pc++;break;
    case 'INPUT':
      if(!(nd.name in m.picks))fail('Tap a button to pick a value for '+nd.name+' first.');
      setVar(m,nd.name,m.picks[nd.name]);m.pc++;break;
    case 'OUTPUT':
      parts=[];for(j=0;j<nd.list.length;j++)parts.push(str(ev(m,nd.list[j])));
      m.lastOut=parts.join(' ');m.out.push(m.lastOut);m.pc++;break;
    case 'IF':
      if(test(m,nd,'IF'))m.pc++;else m.pc=nd.els!==null?nd.els+1:nd.end;break;
    case 'WHILE':
      if(test(m,nd,'WHILE'))m.pc++;else m.pc=nd.endw+1;break;
    case 'UNTIL':
      if(test(m,nd,'UNTIL'))m.pc++;else m.pc=nd.rep+1;break;
    case 'FOR':
      a=needNum(ev(m,nd.a),'FOR');b=needNum(ev(m,nd.b),'FOR');s=nd.s?needNum(ev(m,nd.s),'STEP'):1;
      if(s===0)fail('STEP cannot be 0, because the loop would never move.');
      setVar(m,nd.name,a);m.loops[nd.line]={end:b,step:s};
      if(inRange(a,b,s))m.pc++;else m.pc=nd.nxt+1;break;
    case 'NEXT':
      lp=m.loops[nd.fi];if(!lp)fail('This NEXT came before its FOR started.');
      if(!(nd.name in m.vars))fail(nd.name+' has no value yet.');
      v=fin(needNum(m.vars[nd.name],'NEXT')+lp.step);setVar(m,nd.name,v);
      if(inRange(v,lp.end,lp.step))m.pc=nd.fi+1;else m.pc++;break;
    default:fail('I cannot run this line.');
  }
}
function snapshot(m){
  var vals=nullobj(),i,n,l;
  for(i=0;i<m.watch.length;i++){
    n=m.watch[i];
    if(n in m.lists)vals[n]=m.lists[n].map(str).join(' ');
    else vals[n]=(n in m.vars)?show(m.vars[n]):'';
  }
  return vals;
}
function stepM(m){
  var nd,ch,i;
  if(m.fin)return;
  if(m.steps>=CAP){m.fin=true;m.capped=true;m.error='This program has run for '+CAP+' steps, so Bolt stopped it kindly. Maybe a loop never ends?';return;}
  nd=m.prog.nodes[m.pc];m.touched=[];m.said=[];m.wrote=nullobj();m.lastOut=null;m.lastLine=m.pc;
  try{exec(m,nd);m.steps++;}
  catch(e){
    m.fin=true;m.errLine=nd.line;
    m.error='Line '+(nd.line+1)+': '+(e instanceof CErr?e.msg:'something went wrong here.');
    return;
  }
  if(m.lastOut!==null)m.said.push('Printed: '+m.lastOut);
  ch=[];for(i=0;i<m.touched.length;i++)if(m.watch.indexOf(m.touched[i])>=0)ch.push(m.touched[i]);
  if(ch.length)m.trace.push({step:m.steps,line:nd.line+1,vals:snapshot(m),changed:ch});
  norm(m);
}
function result(m){
  var vars={},k,lists={};
  for(k in m.vars)vars[k]=m.vars[k];
  for(k in m.lists)lists[k]=m.lists[k].slice();
  var r={output:m.out.join(' '),outputs:m.out.slice(),steps:m.steps,vars:vars,lists:lists,trace:m.trace};
  if(m.error){r.error=m.error;if(m.capped)r.capped=true;}
  return r;
}
function picksFrom(c,input){
  var ins=inputsOf(c),p=nullobj(),k;
  if(!ins.length)return p;
  if(input&&typeof input==='object'&&!Array.isArray(input)){for(k in input)if(Object.prototype.hasOwnProperty.call(input,k))p[k]=input[k];}
  else if(input!==undefined&&ins.length===1)p[ins[0].name]=input;
  return p;
}
function run(c,input){
  var prog=compile(c.lines),m;
  if(prog.error)return {output:'',outputs:[],steps:0,vars:{},lists:{},trace:[],error:prog.error};
  m=newMachine(prog,c,picksFrom(c,input));
  while(!m.fin)stepM(m);
  return result(m);
}

/* ---------- input combinations (one option of each input) ---------- */
function combos(c){
  var ins=inputsOf(c),out=[{}],i,j,next,k;
  for(i=0;i<ins.length;i++){
    next=[];
    for(j=0;j<out.length;j++)for(k=0;k<ins[i].options.length;k++){
      var o={},q;for(q in out[j])o[q]=out[j][q];o[ins[i].name]=ins[i].options[k];next.push(o);
    }
    out=next;
  }
  return out;
}
function keyOf(c,picks){
  var ins=inputsOf(c);
  if(!ins.length)return 'default';
  return ins.map(function(d){return str(picks[d.name]);}).join(',');
}
function expectFor(c,key){
  var e=c.expect;
  if(!e||typeof e!=='object')return null;
  if(Object.prototype.hasOwnProperty.call(e,key))return String(e[key]);
  if(Object.prototype.hasOwnProperty.call(e,'default'))return String(e['default']);
  return null;
}
function needOf(c){var n=combos(c).length;return Math.max(1,Math.min(c.need||1,n));}
function usedNames(lines){
  var u={},i,t,j;
  for(i=0;i<lines.length;i++){t=tokenize(String(lines[i]));for(j=0;j<t.length;j++)if(t[j].t==='id'&&!isKw(t[j].v))u[t[j].v]=1;}
  return u;
}

/* ---------- check ---------- */
function check(c){
  var p=[],prog,used,ins,lists,names,cs,i,r,key,exp,seenKeys,ok,wset;
  if(!c.prompt)p.push('code needs prompt');
  if(!Array.isArray(c.lines)||c.lines.length<1||c.lines.length>MAXLINES){p.push('code needs 1 to '+MAXLINES+' lines');return p;}
  for(i=0;i<c.lines.length;i++){
    if(typeof c.lines[i]!=='string'){p.push('line '+(i+1)+' must be text');return p;}
    if(c.lines[i].replace(/^\s+/,'').length>50)p.push('line '+(i+1)+' is over 50 characters (it must read well on a phone)');
  }
  prog=compile(c.lines);
  if(prog.error){p.push(prog.error);return p;}
  used=usedNames(c.lines);
  if(!prog.nodes.some(function(n){return n.k==='OUTPUT';}))p.push('code needs at least one OUTPUT line');
  /* lists */
  lists=c.lists;
  if(lists!==undefined){
    if(!lists||typeof lists!=='object'||Array.isArray(lists))p.push('lists must be an object like {Scores:[4,8,2]}');
    else{
      names=Object.keys(lists);
      if(names.length>2)p.push('at most 2 lists');
      names.forEach(function(n){
        var a=lists[n];
        if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(n)||isKw(n.toUpperCase()))p.push('list name "'+n+'" is not allowed');
        if(!Array.isArray(a)||a.length<1||a.length>10)p.push('list '+n+' needs 1 to 10 items');
        else a.forEach(function(v){if(typeof v!=='number'&&typeof v!=='string')p.push('list '+n+' items must be numbers or text');else if(typeof v==='string'&&v.length>8)p.push('list '+n+' text items are at most 8 characters');});
        if(!used[n])p.push('list '+n+' is never used in the program');
      });
    }
  }
  /* watch */
  if(!Array.isArray(c.watch)||c.watch.length<1||c.watch.length>MAXWATCH)p.push('watch needs 1 to '+MAXWATCH+' names');
  else{
    wset={};
    c.watch.forEach(function(n){
      if(wset[n])p.push('watch name '+n+' is listed twice');wset[n]=1;
      if(!used[n])p.push('watch name '+n+' is not used in the program');
    });
  }
  /* inputs */
  ins=c.inputs;
  if(ins!==undefined){
    if(!Array.isArray(ins)||ins.length<1||ins.length>2)p.push('inputs needs 1 or 2 entries');
    else ins.forEach(function(d,k){
      var seen={};
      if(!d||!/^[A-Za-z][A-Za-z0-9_]*$/.test(d.name||'')||isKw(String(d.name).toUpperCase())){p.push('input '+k+' needs a valid name');return;}
      if(!d.label)p.push('input '+d.name+' needs a label');else if(String(d.label).length>36)p.push('input '+d.name+' label is over 36 characters');
      if(!Array.isArray(d.options)||d.options.length<2||d.options.length>5)p.push('input '+d.name+' needs 2 to 5 options');
      else d.options.forEach(function(o){
        if(typeof o!=='number'&&typeof o!=='string')p.push('input '+d.name+' options must be numbers or text');
        else if(String(o).length>10)p.push('input '+d.name+' option "'+o+'" is over 10 characters');
        if(seen[String(o)])p.push('input '+d.name+' has the option '+o+' twice');seen[String(o)]=1;
      });
      if(!prog.nodes.some(function(n){return n.k==='INPUT'&&n.name===d.name;}))p.push('input '+d.name+' has no INPUT '+d.name+' line in the program');
    });
  }
  prog.nodes.forEach(function(n){
    if(n.k==='INPUT'&&!inputsOf(c).some(function(d){return d.name===n.name;}))p.push('line '+(n.line+1)+': INPUT '+n.name+' needs an entry in inputs');
  });
  if(p.length)return p;
  /* table, need */
  if(c.table!==undefined&&typeof c.table!=='boolean')p.push('table must be true or false');
  cs=combos(c);
  if(c.need!==undefined&&(c.need!==Math.floor(c.need)||c.need<1||c.need>cs.length))p.push('need must be a whole number from 1 to '+cs.length+' (the number of input choices)');
  /* every combination runs to the end; expect matches */
  seenKeys={};
  if(c.expect!==undefined){
    if(!c.expect||typeof c.expect!=='object'||Array.isArray(c.expect))p.push('expect must be an object like {"default":"20"}');
    else Object.keys(c.expect).forEach(function(k){if(k!=='default'&&!cs.some(function(q){return keyOf(c,q)===k;}))p.push('expect has the key "'+k+'" but no input choice gives that key');});
  }
  ok=false;wset={};
  cs.forEach(function(q){
    key=keyOf(c,q);r=run(c,q);seenKeys[key]=1;
    if(r.error){p.push('with '+key+': '+r.error);return;}
    exp=expectFor(c,key);
    if(exp!==null&&exp!==r.output)p.push('with '+key+': expect says "'+exp+'" but the program prints "'+r.output+'"');
    (c.watch||[]).forEach(function(n){if(n in r.vars||n in r.lists)wset[n]=1;});
  });
  (c.watch||[]).forEach(function(n){if(!wset[n]&&!p.length)p.push('watch name '+n+' never gets a value');});
  return p;
}

/* ---------- model (pure) ---------- */
function fresh(s){return newMachine(s.prog,s.c,s.picks);}
function picksReady(s){return inputsOf(s.c).every(function(d){return d.name in s.picks;});}
function started(s){return s.m.steps>0||!!s.m.error;}
function finishRun(s){
  var m=s.m,key,ins=inputsOf(s.c),shown;
  if(m.counted)return;
  m.counted=true;
  if(m.error)return;
  key=keyOf(s.c,s.picks);
  shown=ins.length===1?s.picks[ins[0].name]:key;   /* no inputs: nothing to list */
  if(!s.tried.some(function(t){return t.key===key;}))s.tried.push({key:key,shown:shown});
  s.runs++;s.lastOutput=m.out.join(' ');s.lastSteps=m.steps;
}
var model={
  init:function(c){
    var s={c:c,prog:compile(c.lines),picks:nullobj(),tried:[],runs:0,lastOutput:'',lastSteps:0,m:null};
    if(!s.prog.error)s.m=fresh(s);
    return s;
  },
  /* a = {pick:value, name?:inputName} | {step:true} | {runall:true} | {reset:true} */
  act:function(s,a){
    var ins,d,i,opt,k,guard,wasFin;
    if(!a||typeof a!=='object')return {ok:false,msg:'Nothing to do.',m:null};
    if(s.prog.error||!s.m)return {ok:false,msg:s.prog.error||'The program could not be read.',m:null};
    ins=inputsOf(s.c);
    if(a.reset){s.m=fresh(s);return {ok:true,msg:'',m:null};}
    if('pick' in a){
      if(!ins.length)return {ok:false,msg:'There is nothing to pick in this one.',m:null};
      d=null;for(i=0;i<ins.length;i++)if(a.name===undefined?i===0:ins[i].name===a.name)d=ins[i];
      if(!d)return {ok:false,msg:'There is no input with that name.',m:null};
      opt=undefined;for(k=0;k<d.options.length;k++)if(String(d.options[k])===String(a.pick))opt=d.options[k];
      if(opt===undefined)return {ok:false,msg:'That is not one of the choices.',m:null};
      if(started(s)&&!s.m.fin)return {ok:false,msg:'Finish this run, or press Start again, before you pick another value.',m:null};
      s.picks[d.name]=opt;s.m=fresh(s);
      return {ok:true,msg:'',m:null};
    }
    if(a.step||a.runall){
      if(!picksReady(s)){
        for(i=0;i<ins.length;i++)if(!(ins[i].name in s.picks))return {ok:false,msg:'Tap a button above first ('+lowerFirst(String(ins[i].label))+').',m:null};
      }
      if(s.m.fin)return {ok:false,msg:ins.length?'This run has finished. Pick a value to run it again.':'The program has finished. Press Start again to watch it once more.',m:null};
      wasFin=false;
      if(a.step)stepM(s.m);
      else{guard=0;while(!s.m.fin&&guard++<CAP+5)stepM(s.m);}
      if(s.m.fin&&!wasFin)finishRun(s);
      return {ok:!s.m.error,msg:s.m.error||'',m:null,finished:s.m.fin};
    }
    return {ok:false,msg:'I do not know that move.',m:null};
  },
  done:function(s){return !!s.m&&s.tried.length>=needOf(s.c);},
  solve:function(c){
    var cs=combos(c),n=needOf(c),acts=[],i,ins=inputsOf(c);
    cs.slice(0,n).forEach(function(q){
      ins.forEach(function(d,k){acts.push(k===0?{pick:q[d.name]}:{pick:q[d.name],name:d.name});});
      acts.push({runall:true});
    });
    return acts;
  },
  info:function(s){
    return {output:s.lastOutput,steps:s.lastSteps,inputs:inputsOf(s.c).length?s.tried.map(function(t){return t.shown;}):[],runs:s.runs};
  },
  randomize:function(c,a){
    var ins=inputsOf(c),r=Math.random(),d,q;
    if(ins.length&&r<.3){
      d=ins[Math.floor(Math.random()*ins.length)];
      q=d.options[Math.floor(Math.random()*d.options.length)];
      return ins[0]===d?{pick:q}:{pick:q,name:d.name};
    }
    if(r<.75)return {step:true};
    if(r<.9)return {runall:true};
    return {reset:true};
  }
};

/* ---------- display helpers ---------- */
function hl(src){   /* escape a code line and colour the special words and the "text" pieces */
  var out='',i=0,n=src.length,ch,j,w;
  while(i<n){
    ch=src.charAt(i);
    if(ch==='"'||ch==='\u201c'){
      j=i+1;while(j<n&&src.charAt(j)!=='"'&&src.charAt(j)!=='\u201d')j++;
      out+='<span class="cd-s">'+esc(src.substring(i,Math.min(j+1,n)))+'</span>';i=j+1;
    }else if(/[A-Za-z_]/.test(ch)){
      j=i;while(j<n&&/[A-Za-z0-9_]/.test(src.charAt(j)))j++;
      w=src.substring(i,j);out+=isKw(w)?'<span class="cd-k">'+w+'</span>':esc(w);i=j;
    }else{out+=esc(ch);i++;}
  }
  return out;
}
function lowerFirst(t){return t?t.charAt(0).toLowerCase()+t.slice(1):t;}

/* ---------- mount ---------- */
function mount(host,c,api){
  var M=model,s=M.init(c),ins=inputsOf(c),auto=false,timer=null,autoN=0,ranDone=false,status='',watch=c.watch||[];
  function stopAuto(){auto=false;if(timer){clearTimeout(timer);timer=null;}}
  api.cleanup=stopAuto;

  function codeHtml(){
    var m=s.m,cur=m&&!m.fin?m.pc:-1,h='',i,raw,sp,txt,cls,ar;
    for(i=0;i<c.lines.length;i++){
      raw=String(c.lines[i]);sp=raw.match(/^\s*/)[0].length;txt=raw.replace(/^\s+/,'');
      cls='cd-line'+(i===cur?' cur':'')+(m&&m.error&&m.errLine===i?' err':'');
      ar=i===cur?'\u25B6':(m&&m.error&&m.errLine===i?'!':'');
      h+='<div class="'+cls+'"><span class="cd-ar">'+ar+'</span><span class="cd-n">'+(i+1)+'</span><span class="cd-t" style="padding-left:'+Math.min(sp,8)+'ch">'+hl(txt)+'</span></div>';
    }
    return h;
  }
  function varsHtml(){
    var m=s.m,h='';
    watch.forEach(function(n){
      var chg=m.touched.indexOf(n)>=0,lst,v,i,cells='';
      if(n in m.lists){
        lst=m.lists[n];
        for(i=1;i<=lst.length;i++)
          cells+='<span class="cd-cell'+(m.cur[n]===i?' cur':'')+(chg&&m.wrote[n]===i?' chg':'')+'"><i>'+i+'</i><b>'+esc(str(lst[i-1]))+'</b></span>';
        h+='<div class="cd-list"><span class="cd-bn">'+esc(n)+'</span><div class="cd-cells">'+cells+'</div></div>';
      }else{
        v=n in m.vars;
        h+='<div class="cd-box'+(chg?' chg':'')+'"><span class="cd-bn">'+esc(n)+'</span><span class="cd-bv'+(v?'':' unset')+'">'+(v?esc(show(m.vars[n])):'?')+'</span></div>';
      }
    });
    return h;
  }
  function chipsHtml(){
    var h='',lock=started(s)&&!s.m.fin;
    ins.forEach(function(d){
      var chips='';
      d.options.forEach(function(o,k){
        var sel=s.picks[d.name]!==undefined&&s.picks[d.name]===o;
        var tried=ins.length===1&&s.tried.some(function(t){return t.key===str(o);});
        chips+='<button type="button" class="cd-chip'+(sel?' sel':'')+(lock?' lock':'')+(tried?' tried':'')+'" data-act="pick" data-n="'+esc(d.name)+'" data-v="'+k+'" aria-pressed="'+(sel?'true':'false')+'">'+esc(str(o))+'</button>';
      });
      h+='<div class="cd-inrow"><span class="cd-inl">'+fmt(d.label)+'</span>'+chips+'</div>';
    });
    return h;
  }
  function outHtml(){
    var m=s.m,h='';
    m.out.forEach(function(o){h+='<div>'+esc(o)+'</div>';});
    return '<div class="cd-out"><b>Output:</b><div class="cd-outl">'+(h||'<i class="cd-none">nothing yet</i>')+'</div></div>';
  }
  function traceHtml(){
    var m=s.m,rows=m.trace.slice(-8),h='<th>Line</th>';
    watch.forEach(function(n){h+='<th>'+esc(n)+'</th>';});
    var body='';
    rows.forEach(function(r){
      body+='<tr><td class="cd-tl">'+r.line+'</td>';
      watch.forEach(function(n){body+='<td'+(r.changed.indexOf(n)>=0?' class="chg"':'')+'>'+esc(r.vals[n])+'</td>';});
      body+='</tr>';
    });
    return '<div class="cd-trace"><div class="cd-th">Trace table</div><div class="cd-tscroll"><table><thead><tr>'+h+'</tr></thead><tbody>'+
      (body||'<tr><td colspan="'+(watch.length+1)+'" class="cd-note">A row appears each time a box changes.</td></tr>')+'</tbody></table></div></div>';
  }
  function ctlHtml(){
    var m=s.m;
    if(m.fin)return '<div class="cd-ctl"><button type="button" class="btn go big" data-act="again">\u21BA Watch it again</button></div>';
    return '<div class="cd-ctl"><button type="button" class="btn go big" data-act="step">STEP \u25B6</button>'+
      '<button type="button" class="btn big" data-act="run">'+(auto?'\u23F8 Pause':'RUN ALL \u23E9')+'</button></div>';
  }
  function draw(){
    var h,tr;
    if(s.prog.error){host.innerHTML='<p class="tk">'+esc(s.prog.error)+'</p>';return;}
    h='<p class="tk">'+fmt(c.prompt)+'</p>';
    if(ins.length)h+=chipsHtml();
    h+='<div class="cd-code">'+codeHtml()+'</div><div class="cd-vars">'+varsHtml()+'</div>'+ctlHtml();
    h+='<div class="cd-msg" aria-live="polite">'+status+'</div>'+outHtml();
    if(c.table)h+=traceHtml();
    host.innerHTML=h;
    tr=host.querySelector('.cd-tscroll');if(tr)tr.scrollTop=tr.scrollHeight;
  }
  function startStatus(){
    return ins.length&&!picksReady(s)?'Tap a button above to pick a value, then press <b>STEP</b>.':'The arrow \u25B6 shows the line that runs next. Press <b>STEP</b>.';
  }
  function finishedHtml(){
    var m=s.m,h;
    if(m.error)return '<b>Oops.</b> '+esc(m.error)+' Press <b>Start again</b> to try once more.';
    h='The program finished. It printed: <b>'+(m.out.length?esc(m.out.join(' ')):'nothing')+'</b> ('+m.steps+' steps).';
    if(ins.length&&!M.done(s))h+=' Pick a different value to see what changes ('+s.tried.length+' of '+needOf(c)+' tried).';
    return h;
  }
  function stepHtml(){
    var m=s.m,h='<b>Line '+(m.lastLine+1)+'.</b> ';
    h+=m.said.length?m.said.map(esc).join(' '):'Nothing changed.';
    return h;
  }
  /* run one model action and update the screen; returns the model result */
  function doAct(a){
    var was=s.m.fin,r=M.act(s,a),m=s.m;
    if(a.reset){status=startStatus();}
    else if('pick' in a){status=r.ok?'Now press <b>STEP</b> to start.':esc(r.msg);if(!r.ok)api.say(esc(r.msg));}
    else if(m.fin&&!was){
      status=finishedHtml();
      if(m.error){sfx('almost');api.say(status);}
      else{api.say(status);sfx('ok');}
    }else if(r.ok)status=stepHtml();
    else{status=esc(r.msg);api.say(status);}
    draw();
    if(!ranDone&&M.done(s)){ranDone=true;sfx('tada');api.ran(M.info(s));}
    return r;
  }
  function tick(){
    timer=null;if(!auto)return;
    doAct({step:true});autoN++;
    if(s.m.fin)auto=false;
    if(auto){timer=setTimeout(tick,autoN<25?320:60);draw();}
    else draw();
  }
  host.onclick=function(e){
    var t=e.target,a,d,k;
    while(t&&t!==host){
      a=t.getAttribute?t.getAttribute('data-act'):null;
      if(a){
        if(a==='pick'){
          stopAuto();
          for(k=0;k<ins.length;k++)if(ins[k].name===t.getAttribute('data-n'))d=ins[k];
          if(d){sfx('pop');doAct({pick:d.options[+t.getAttribute('data-v')],name:d.name});}
        }else if(a==='step'){stopAuto();sfx('pop');doAct({step:true});}
        else if(a==='run'){
          if(auto){stopAuto();draw();}
          else if(!s.m.fin){
            if(!picksReady(s)){doAct({step:true});}
            else{auto=true;autoN=0;tick();}
          }
        }else if(a==='again'){stopAuto();doAct({reset:true});}
        return;
      }
      t=t.parentNode;
    }
  };
  api.botStep=function(){
    var m=s.m,cs,untried,q,k;
    stopAuto();
    if(!m)return false;
    if(M.done(s)&&m.fin)return false;
    if(m.fin&&m.error){doAct({reset:true});m=s.m;}
    if(ins.length&&(m.fin||!picksReady(s))){
      cs=combos(c);
      untried=cs.filter(function(x){var key=keyOf(c,x);return !s.tried.some(function(t){return t.key===key;});});
      q=(untried.length?untried:cs)[Math.floor(Math.random()*(untried.length||cs.length))];
      for(k=0;k<ins.length;k++)doAct(k===0?{pick:q[ins[k].name]}:{pick:q[ins[k].name],name:ins[k].name});
    }else if(m.fin){doAct({reset:true});}
    doAct(Math.random()<.6?{step:true}:{runall:true});
    return true;
  };
  if(c.reset!==false)api.button('\u21BA Start again',function(){stopAuto();doAct({reset:true});});
  status=startStatus();
  draw();
}

return {check:check,model:model,mount:mount,run:run,compile:compile};
})();
/* ===== end merged toy: code ===== */
/* ===== merged toy: simple ===== */
/* =====================================================================================
   THE SIMPLE THREE: 'cards' (search / sort / rebuild), 'bits' (number / pixels), 'order' (strict / free with Bolt).
   Statements only: paste INSIDE the toykit.js IIFE (uses esc, fmt, sfx, TOYS, NEXT). One helper object: SMP.
   Config references: coding-notes/TOY-CARDS.md, TOY-BITS.md, TOY-ORDER.md.
   ===================================================================================== */
var SMP={
  isNum:function(v){return typeof v==='number'&&isFinite(v);},
  isInt:function(v){return typeof v==='number'&&isFinite(v)&&Math.floor(v)===v;},
  val:function(cd){return cd&&typeof cd==='object'?cd.n:cd;},
  lab:function(cd){var v=(cd&&typeof cd==='object'&&cd.t!=null)?cd.t:SMP.val(cd);return String(v);},
  at:function(el,k){var v=el.getAttribute(k);return (v==null||v==='')?-1:parseInt(v,10);},
  /* every tappable element in a drawn toy carries data-a (what), data-i, data-j (which) */
  wire:function(host,fn){
    var els=host.querySelectorAll('[data-a]'),k;
    for(k=0;k<els.length;k++){(function(el){el.onclick=function(){fn(el.getAttribute('data-a'),SMP.at(el,'data-i'),SMP.at(el,'data-j'));};})(els[k]);}
  },
  rnd:function(n){return Math.floor(Math.random()*n);},
  pickOne:function(a){return a[SMP.rnd(a.length)];},
  seed:function(strs){var x=strs.length+7,i,k;for(i=0;i<strs.length;i++)for(k=0;k<String(strs[i]).length;k++)x=(x*31+String(strs[i]).charCodeAt(k))%100003;return x;},
  /* deterministic shuffle of 0..n-1 that is never the identity */
  perm:function(n,seed){
    var a=[],i,j,t,x=(seed*9301+49297)%233280,same=true;
    for(i=0;i<n;i++)a.push(i);
    for(i=n-1;i>0;i--){x=(x*9301+49297)%233280;j=x%(i+1);t=a[i];a[i]=a[j];a[j]=t;}
    for(i=0;i<n;i++)if(a[i]!==i)same=false;
    if(same)a.push(a.shift());
    return a;
  },
  cols:function(n){return n<=5?n:Math.ceil(n/2);},
  /* a pair is out of order when the left one should come after the right one */
  badPair:function(asc,x,y){var a=SMP.val(x),b=SMP.val(y);return asc?a>b:a<b;},
  isSorted:function(arr,asc){var i;for(i=0;i<arr.length-1;i++)if(SMP.badPair(asc,arr[i],arr[i+1]))return false;return true;},
  /* how many cards sit where they belong (rebuild/sort) */
  inPlace:function(arr,asc){
    var srt=arr.slice().sort(function(x,y){return asc?SMP.val(x)-SMP.val(y):SMP.val(y)-SMP.val(x);}),n=0,i;
    for(i=0;i<arr.length;i++)if(SMP.val(arr[i])===SMP.val(srt[i]))n++;
    return n;
  },
  plural:function(n,w){return n+' '+w+(n===1?'':'s');},
  bval:function(s){var v=0,i;for(i=0;i<s.b.length;i++)v=v*2+s.b[i];return v;},
  bstr:function(b){return b.join('');},
  pv:function(n,i){return Math.pow(2,n-1-i);},
  ordDone:function(s){var k;if(s.c.free)return !!s.won;for(k=0;k<s.n;k++)if(s.slots[k]!==k)return false;return true;},
  pxWon:function(s){var r,k;for(r=0;r<s.c.h;r++)for(k=0;k<s.c.w;k++)if(s.g[r][k]!==(s.c.target[r].charAt(k)==='1'?1:0))return false;return true;},
  rowStr:function(row){return row.join('');},
  /* Bolt, the little tin robot (original art): the state class on the wrapper picks the mouth and the motion */
  bolt:'<svg viewBox="0 0 100 110" width="84" height="92" role="img" aria-label="Bolt the robot">'
    +'<line x1="50" y1="18" x2="50" y2="30" stroke="#5d6b75" stroke-width="4" stroke-linecap="round"/>'
    +'<circle cx="50" cy="11" r="7" fill="#ffb64d" stroke="#c98a22" stroke-width="3"/>'
    +'<path d="M14 72 L5 84" stroke="#5d6b75" stroke-width="5" stroke-linecap="round"/>'
    +'<path d="M86 72 L95 84" stroke="#5d6b75" stroke-width="5" stroke-linecap="round"/>'
    +'<rect x="29" y="100" width="16" height="8" rx="3" fill="#5d6b75"/><rect x="55" y="100" width="16" height="8" rx="3" fill="#5d6b75"/>'
    +'<circle cx="50" cy="66" r="38" fill="#c9d3da" stroke="#5d6b75" stroke-width="4"/>'
    +'<path d="M15 70 Q50 58 85 70" fill="none" stroke="#9aa8b2" stroke-width="3"/>'
    +'<circle cx="22" cy="84" r="2.5" fill="#8896a1"/><circle cx="78" cy="84" r="2.5" fill="#8896a1"/>'
    +'<circle cx="50" cy="56" r="17" fill="#fff" stroke="#5d6b75" stroke-width="4"/>'
    +'<circle class="ord-pupil" cx="52" cy="57" r="8" fill="#3a2418"/>'
    +'<circle cx="55" cy="53" r="2.6" fill="#fff"/>'
    +'<path class="ord-m ord-m-flat" d="M40 88 L60 88" fill="none" stroke="#3a2418" stroke-width="3.5" stroke-linecap="round"/>'
    +'<path class="ord-m ord-m-ok" d="M38 84 Q50 97 62 84" fill="none" stroke="#3a2418" stroke-width="3.5" stroke-linecap="round"/>'
    +'<path class="ord-m ord-m-oops" d="M38 90 Q44 83 50 90 T62 90" fill="none" stroke="#3a2418" stroke-width="3.5" stroke-linecap="round"/>'
    +'</svg>'
};

/* =====================================================================================
   type 'cards': search / sort / rebuild   (full reference: coding-notes/TOY-CARDS.md)
   ===================================================================================== */
SMP.cNext=function(s){s.round++;s.flips=0;s.up=s.a.map(function(){return false;});};
/* sorted deck: do the face-up cards already prove the target is missing? (two face-up neighbours with the target between them) */
SMP.cProven=function(s,t){
  var lo=-1,hi=s.a.length,i,v;
  for(i=0;i<s.a.length;i++){
    if(!s.up[i])continue;
    v=SMP.val(s.a[i]);
    if(v<t&&i>lo)lo=i;
    if(v>t&&i<hi)hi=i;
  }
  return hi===lo+1;
};
SMP.cSearch=function(s,a){
  var tg=s.c.targets,t,i,v,f,up;
  if(s.round>=tg.length)return {ok:false,msg:'All the rounds are finished.'};
  t=tg[s.round];
  if(a.flip!=null){
    i=a.flip;
    if(!SMP.isInt(i)||i<0||i>=s.a.length)return {ok:false,msg:'There is no such card.'};
    if(s.up[i])return {ok:false,msg:'That card is already face up.'};
    s.up[i]=true;s.flips++;s.total++;
    v=SMP.val(s.a[i]);
    if(v===t){
      f=s.flips;up=s.up.slice();
      s.rounds.push({target:t,flips:f,found:true});
      var idx=i,rd=s.round;
      SMP.cNext(s);
      return {ok:true,ended:true,found:true,up:up,round:rd,idx:idx,flips:f,msg:'Found '+t+'! That took '+SMP.plural(f,'flip')+'.'};
    }
    if(s.c.sorted)return {ok:true,flips:s.flips,msg:v+(v<t?' is too small. The number is further right.':' is too big. The number is further left.')};
    return {ok:true,flips:s.flips,msg:'That is '+v+'. Not '+t+'. Keep looking.'};
  }
  if(a.notHere){
    var all=true,k;
    for(k=0;k<s.up.length;k++)if(!s.up[k])all=false;
    if(!all&&!(s.c.sorted&&SMP.cProven(s,t)))return {ok:false,msg:s.c.sorted?'Not sure yet. Flip the cards where the number would sit.':'Check every card first. It might be hiding.'};
    f=s.flips;up=s.up.slice();
    s.rounds.push({target:t,flips:f,found:false});
    var rd2=s.round;
    SMP.cNext(s);
    return {ok:true,ended:true,found:false,up:up,round:rd2,idx:-1,flips:f,msg:'Yes, '+t+' is not in this row. You looked at '+SMP.plural(f,'card')+'.'};
  }
  return {ok:false,msg:'No such move.'};
};
SMP.cSort=function(s,a){
  var asc=s.c.dir!=='desc',n=s.a.length,i,j,tmp;
  if(s.won)return {ok:false,msg:'Already in order. Well done!'};
  if(a.swap!=null){
    if(!Array.isArray(a.swap)||!SMP.isInt(a.swap[0])||!SMP.isInt(a.swap[1]))return {ok:false,msg:'Pick two cards.'};
    i=a.swap[0];j=a.swap[1];
    if(i<0||j<0||i>=n||j>=n||i===j)return {ok:false,msg:'Pick two different cards.'};
    if(Math.abs(i-j)!==1)return {ok:false,msg:'Only cards side by side can swap. Pick a neighbour.'};
    var L=Math.min(i,j),wrong=SMP.badPair(asc,s.a[L],s.a[L+1]);
    tmp=s.a[L];s.a[L]=s.a[L+1];s.a[L+1]=tmp;
    s.swaps++;s.manual++;if(!wrong)s.wasted++;
    s.won=SMP.isSorted(s.a,asc);
    return {ok:true,fixed:wrong,msg:wrong?'Good swap! That pair was the wrong way round.':'Those two were already in order. No problem, swap them back.'};
  }
  if(a.pass){
    var steps=[],sw=0;
    for(i=0;i<n-1;i++){
      var bad=SMP.badPair(asc,s.a[i],s.a[i+1]);
      if(bad){tmp=s.a[i];s.a[i]=s.a[i+1];s.a[i+1]=tmp;sw++;}
      steps.push({i:i,swapped:bad});
    }
    s.passes++;s.swaps+=sw;s.autoSwaps+=sw;
    s.won=SMP.isSorted(s.a,asc);
    return {ok:true,steps:steps,swapped:sw,pass:s.passes,msg:'Pass '+s.passes+' done: '+(sw===0?'no swaps needed.':SMP.plural(sw,'swap')+'.')};
  }
  return {ok:false,msg:'No such move.'};
};
SMP.cBuild=function(s,a){
  var asc=true,n=s.a.length,i,j,tmp,before,after;
  if(s.won)return {ok:false,msg:'Already rebuilt. Well done!'};
  if(a.swap!=null){
    if(!Array.isArray(a.swap)||!SMP.isInt(a.swap[0])||!SMP.isInt(a.swap[1]))return {ok:false,msg:'Pick two packets.'};
    i=a.swap[0];j=a.swap[1];
    if(i<0||j<0||i>=n||j>=n||i===j)return {ok:false,msg:'Pick two different packets.'};
    before=SMP.inPlace(s.a,asc);
    tmp=s.a[i];s.a[i]=s.a[j];s.a[j]=tmp;
    s.swaps++;
    after=SMP.inPlace(s.a,asc);
    s.won=SMP.isSorted(s.a,asc);
    return {ok:true,inPlace:after,msg:s.won?'All '+n+' packets are in place!':after+' of '+n+' packets are in the right place'+(after>before?'. Better!':'.')};
  }
  return {ok:false,msg:'No such move.'};
};
TOYS.cards={
  check:function(c){
    var p=[],i,vals=[],seen={},bad=false;
    if(!c||typeof c!=='object')return ['cards config is missing'];
    if(!c.prompt)p.push('cards needs a prompt');
    if(c.mode!=='search'&&c.mode!=='sort'&&c.mode!=='rebuild'){p.push('cards mode must be search, sort or rebuild');return p;}
    if(!Array.isArray(c.cards)||c.cards.length<(c.mode==='rebuild'?3:4)||c.cards.length>9){p.push('cards needs '+(c.mode==='rebuild'?3:4)+' to 9 cards');return p;}
    for(i=0;i<c.cards.length;i++){
      var cd=c.cards[i],v=SMP.val(cd);
      if(!SMP.isNum(v)||Math.abs(v)>9999||String(v).length>6){p.push('card '+i+' needs a number (within -9999..9999, at most 6 characters)');bad=true;continue;}
      if(cd&&typeof cd==='object'){
        if(c.mode==='rebuild'&&(typeof cd.t!=='string'||!cd.t.length))p.push('rebuild card '+i+' needs a text t');
        if(cd.t!=null&&String(cd.t).length>8)p.push('card '+i+' text "'+cd.t+'" is over 8 characters');
      }
      if(seen[v]&&c.mode!=='search')p.push('two cards have the number '+v+' (the numbers must differ)');
      seen[v]=(seen[v]||0)+1;vals.push(v);
    }
    if(bad)return p;
    if(c.mode==='search'){
      if(!Array.isArray(c.targets)||c.targets.length<1||c.targets.length>4)p.push('search needs targets: 1 to 4 numbers');
      else c.targets.forEach(function(t){
        if(!SMP.isNum(t))p.push('target '+t+' is not a number');
        else if(seen[t]>1)p.push('target '+t+' appears '+seen[t]+' times in the cards (0 or 1 allowed)');
      });
    }else{
      if(c.sorted)p.push('sorted:true only belongs to search');
      var asc=c.dir!=='desc';
      if(c.dir&&c.dir!=='asc'&&c.dir!=='desc')p.push('dir must be asc or desc');
      if(c.mode==='sort'&&SMP.isSorted(c.cards,asc))p.push('the cards start already in order: shuffle them');
      if(c.mode==='rebuild'&&SMP.isSorted(c.cards,true))p.push('the packets start already in order: shuffle them');
    }
    if(c.join!=null&&typeof c.join!=='string')p.push('join must be a string');
    return p;
  },
  model:{
    init:function(c){
      var a=c.cards.slice(),s;
      if(c.mode==='search'&&c.sorted)a.sort(function(x,y){return SMP.val(x)-SMP.val(y);});
      s={c:c,mode:c.mode,a:a,swaps:0,manual:0,wasted:0,autoSwaps:0,passes:0,won:false,up:a.map(function(){return false;}),round:0,flips:0,total:0,rounds:[]};
      return s;
    },
    act:function(s,a){
      if(!a||typeof a!=='object')return {ok:false,msg:'No move.'};
      if(s.mode==='search')return SMP.cSearch(s,a);
      if(s.mode==='sort')return SMP.cSort(s,a);
      return SMP.cBuild(s,a);
    },
    done:function(s){
      if(s.mode==='search')return s.round>=s.c.targets.length;
      return !!s.won;
    },
    info:function(s){
      if(s.mode==='search')return {rounds:s.rounds.map(function(r){return {target:r.target,flips:r.flips,found:r.found};}),total:s.total};
      if(s.mode==='sort')return {swaps:s.swaps,passes:s.passes,auto:s.passes>0,manual:s.manual,wasted:s.wasted};
      return {swaps:s.swaps,text:s.a.map(SMP.lab).join(s.c.join==null?'':String(s.c.join))};
    },
    solve:function(c){
      var out=[],a=c.cards.slice(),n=a.length,i,k,q,tmp,asc=c.dir!=='desc';
      if(c.mode==='search'){
        if(c.sorted)a.sort(function(x,y){return SMP.val(x)-SMP.val(y);});
        c.targets.forEach(function(t){
          var idx=-1;
          for(k=0;k<n;k++)if(SMP.val(a[k])===t){idx=k;break;}
          if(idx>=0){for(k=0;k<=idx;k++)out.push({flip:k});}
          else{for(k=0;k<n;k++)out.push({flip:k});out.push({notHere:true});}
        });
        return out;
      }
      if(c.mode==='sort'){
        var guard=0;
        while(!SMP.isSorted(a,asc)&&guard++<50){
          out.push({pass:true});
          for(i=0;i<n-1;i++)if(SMP.badPair(asc,a[i],a[i+1])){tmp=a[i];a[i]=a[i+1];a[i+1]=tmp;}
        }
        return out;
      }
      for(i=0;i<n;i++){
        q=i;
        for(k=i+1;k<n;k++)if(SMP.val(a[k])<SMP.val(a[q]))q=k;
        if(q!==i){out.push({swap:[i,q]});tmp=a[i];a[i]=a[q];a[q]=tmp;}
      }
      return out;
    },
    randomize:function(c,action){
      var n=c.cards.length,r=Math.random();
      if(c.mode==='search')return r<.8?{flip:SMP.rnd(n)}:{notHere:true};
      if(c.mode==='sort')return r<.7?{swap:[SMP.rnd(n),SMP.rnd(n)]}:{pass:true};
      return {swap:[SMP.rnd(n),SMP.rnd(n)]};
    }
  },
  mount:function(host,c,api){
    var M=TOYS.cards.model,s=M.init(c),sel=-1,busy=false,hold=null,anim=null,tms=[],ranDone=false,asc=c.dir!=='desc';
    function later(fn,ms){var t=setTimeout(fn,ms);tms.push(t);return t;}
    function clearT(){while(tms.length)clearTimeout(tms.pop());}
    function finish(){if(!ranDone&&M.done(s)){ranDone=true;sfx('tada');api.ran(M.info(s));}}
    function cardLabel(cd){return esc(SMP.lab(cd)).replace(/ /g,'\u00b7');}
    /* ---------- search ---------- */
    function drawSearch(){
      var len=c.targets.length,fin=s.round>=len&&!hold,rd=hold?hold.round:Math.min(s.round,len-1),up=hold?hold.up:s.up,n=s.a.length,i,h;
      h='<p class="tk">'+fmt(c.prompt)+'</p>';
      if(fin)h+='<div class="cd-goal"><b>All '+len+' rounds done!</b></div>';
      else h+='<div class="cd-goal"><span>Round '+(rd+1)+' of '+len+'</span><b class="cd-want">Find '+esc(c.targets[rd])+'</b></div>';
      if(c.sorted)h+='<div class="cd-note">The cards are in order, smallest first.</div>';
      h+='<div class="cd-row" style="grid-template-columns:repeat('+SMP.cols(n)+',1fr)">';
      for(i=0;i<n;i++){
        var on=!!up[i];
        h+='<button type="button" class="cd-card '+(on?'up':'down')+(hold&&hold.idx===i?' found':'')+'" data-a="flip" data-i="'+i+'" aria-label="Card '+(i+1)+(on?', '+cardLabel(s.a[i]):', face down')+'"><span>'+(on?cardLabel(s.a[i]):'?')+'</span></button>';
      }
      h+='</div>';
      if(!fin)h+='<div class="cd-stat">Cards flipped this round: <b>'+(hold?hold.flips:s.flips)+'</b></div><button type="button" class="btn big cd-not" data-a="not">It is not here</button>';
      if(s.rounds.length){
        h+='<ul class="cd-hist">';
        s.rounds.forEach(function(r){h+='<li>'+esc(r.target)+': '+(r.found?'found after '+SMP.plural(r.flips,'flip'):'not in the row ('+SMP.plural(r.flips,'card')+' checked)')+'</li>';});
        h+='</ul>';
      }
      host.innerHTML=h;
      SMP.wire(host,tapSearch);
    }
    function tapSearch(a,i){
      if(busy||s.round>=c.targets.length)return;
      var r=a==='not'?M.act(s,{notHere:true}):M.act(s,{flip:i});
      if(!r.ok){sfx('almost');if(r.msg)api.say(r.msg);draw();return;}
      if(r.ended){
        sfx('ok');api.say(r.msg);
        hold={up:r.up,round:r.round,idx:r.idx,flips:r.flips};busy=true;draw();finish();
        later(function(){hold=null;busy=false;draw();},1200);
        return;
      }
      sfx('pop');if(r.msg)api.say(r.msg);draw();
    }
    /* ---------- sort ---------- */
    function drawSort(){
      var arr=anim?anim.arr:s.a,n=arr.length,i,h;
      h='<p class="tk">'+fmt(c.prompt)+'</p>';
      h+='<div class="cd-note">'+(asc?'Smallest on the left, biggest on the right.':'Biggest on the left, smallest on the right.')+(s.won?'':' Tap a card, then the card next to it, to swap them.')+'</div>';
      h+='<div class="cd-row" style="grid-template-columns:repeat('+SMP.cols(n)+',1fr)">';
      for(i=0;i<n;i++){
        var cls='cd-card up';
        if(sel===i)cls+=' sel';
        if(anim&&(anim.cmp===i||anim.cmp+1===i))cls+=anim.swapped?' swp':' cmp';
        if(s.won)cls+=' found';
        h+='<button type="button" class="'+cls+'" data-a="pick" data-i="'+i+'" aria-pressed="'+(sel===i)+'" aria-label="Card '+(i+1)+': '+cardLabel(arr[i])+'"><span>'+cardLabel(arr[i])+'</span>'+(n>=6?'<small class="cd-pos">'+(i+1)+'</small>':'')+'</button>';
      }
      h+='</div>';
      h+='<div class="cd-stat">Swaps: <b>'+s.swaps+'</b> &nbsp; Passes: <b>'+s.passes+'</b></div>';
      if(s.won)h+='<div class="cd-ok">In order! '+SMP.plural(s.swaps,'swap')+' in all.</div>';
      else h+='<button type="button" class="btn big cd-pass" data-a="pass"'+(busy?' disabled':'')+'>Do one pass for me</button>';
      host.innerHTML=h;
      SMP.wire(host,tapSort);
    }
    function runPass(){
      var before=s.a.slice(),r=M.act(s,{pass:true}),arr=before.slice(),k=0,steps=r.steps;
      sel=-1;busy=true;
      function tick(){
        if(k>=steps.length){anim=null;busy=false;sfx(r.swapped?'ok':'pop');api.say(r.msg);draw();finish();return;}
        var st=steps[k];
        anim={arr:arr.slice(),cmp:st.i,swapped:false};draw();
        later(function(){
          if(st.swapped){var t=arr[st.i];arr[st.i]=arr[st.i+1];arr[st.i+1]=t;anim={arr:arr.slice(),cmp:st.i,swapped:true};sfx('pop');draw();}
          later(function(){k++;tick();},st.swapped?380:220);
        },st.swapped?320:300);
      }
      tick();
    }
    function tapSort(a,i){
      if(busy||s.won)return;
      if(a==='pass'){runPass();return;}
      if(a!=='pick')return;
      if(sel<0){sel=i;sfx('pop');draw();return;}
      if(sel===i){sel=-1;draw();return;}
      var r=M.act(s,{swap:[sel,i]});
      if(!r.ok){sfx('almost');api.say(r.msg);sel=i;draw();return;}
      sel=-1;sfx(r.fixed?'ok':'pop');api.say(r.msg);draw();finish();
    }
    /* ---------- rebuild ---------- */
    function drawBuild(){
      var n=s.a.length,i,h,text=s.a.map(SMP.lab).join(c.join==null?'':String(c.join));
      h='<p class="tk">'+fmt(c.prompt)+'</p>';
      if(!s.won)h+='<div class="cd-note">Tap one packet, then another, to swap them.</div>';
      h+='<div class="cd-flex">';
      for(i=0;i<n;i++){
        h+='<button type="button" class="cd-card up cd-pk'+(sel===i?' sel':'')+(s.won?' found':'')+'" data-a="pick" data-i="'+i+'" aria-pressed="'+(sel===i)+'" aria-label="Packet '+(i+1)+': '+cardLabel(s.a[i])+'"><span>'+cardLabel(s.a[i])+'</span>'+(c.showNumbers?'<small class="cd-pos">'+esc(SMP.val(s.a[i]))+'</small>':'')+'</button>';
      }
      h+='</div>';
      h+='<div class="cd-msg" aria-live="polite">'+esc(text)+'</div>';
      h+='<div class="cd-stat">Swaps: <b>'+s.swaps+'</b> &nbsp; In the right place: <b>'+SMP.inPlace(s.a,true)+' of '+n+'</b></div>';
      if(s.won)h+='<div class="cd-ok">Rebuilt! The message arrived.</div>';
      host.innerHTML=h;
      SMP.wire(host,tapBuild);
    }
    function tapBuild(a,i){
      if(busy||s.won||a!=='pick')return;
      if(sel<0){sel=i;sfx('pop');draw();return;}
      if(sel===i){sel=-1;draw();return;}
      var r=M.act(s,{swap:[sel,i]});
      sel=-1;
      if(!r.ok){sfx('almost');api.say(r.msg);draw();return;}
      sfx(s.won?'ok':'pop');api.say(r.msg);draw();finish();
    }
    function draw(){if(c.mode==='search')drawSearch();else if(c.mode==='sort')drawSort();else drawBuild();}
    /* ---------- bot ---------- */
    api.botStep=function(){
      var n=s.a.length,i,list=[];
      if(busy)return true;
      if(M.done(s))return false;
      if(c.mode==='search'){
        for(i=0;i<n;i++)if(!s.up[i])list.push(i);
        if(list.length)tapSearch('flip',SMP.pickOne(list));else tapSearch('not',-1);
        return true;
      }
      if(c.mode==='sort'){
        for(i=0;i<n-1;i++)if(SMP.badPair(asc,s.a[i],s.a[i+1]))list.push(i);
        sel=-1;
        if(Math.random()<.15){tapSort('pass',-1);return true;}
        i=(list.length&&Math.random()<.85)?SMP.pickOne(list):SMP.rnd(n-1);
        tapSort('pick',i);tapSort('pick',i+1);return true;
      }
      var wrong=[],srt=s.a.slice().sort(function(x,y){return SMP.val(x)-SMP.val(y);}),q;
      for(i=0;i<n;i++)if(SMP.val(s.a[i])!==SMP.val(srt[i]))wrong.push(i);
      sel=-1;
      i=SMP.pickOne(wrong);
      if(Math.random()<.8){for(q=0;q<n;q++)if(SMP.val(s.a[q])===SMP.val(srt[i]))break;}
      else q=SMP.rnd(n);
      if(q===i)q=(i+1)%n;
      tapBuild('pick',i);tapBuild('pick',q);return true;
    };
    api.cleanup=clearT;
    if(c.reset!==false)api.button('\u21ba Start again',function(){clearT();s=M.init(c);sel=-1;busy=false;hold=null;anim=null;draw();});
    draw();
  }
};

/* =====================================================================================
   type 'bits': number lights / pixel picture   (full reference: coding-notes/TOY-BITS.md)
   ===================================================================================== */
TOYS.bits={
  check:function(c){
    var p=[],i,max;
    if(!c||typeof c!=='object')return ['bits config is missing'];
    if(!c.prompt)p.push('bits needs a prompt');
    if(c.mode!=='number'&&c.mode!=='pixels'){p.push('bits mode must be number or pixels');return p;}
    if(c.mode==='number'){
      if(!SMP.isInt(c.bits)||c.bits<1||c.bits>8){p.push('bits needs bits: 1 to 8');return p;}
      max=Math.pow(2,c.bits)-1;
      if(!Array.isArray(c.targets)||c.targets.length<1||c.targets.length>6)p.push('bits needs targets: 1 to 6 numbers');
      else c.targets.forEach(function(t){
        if(!SMP.isInt(t)||t<1||t>max)p.push('target '+t+' must be a whole number from 1 to '+max+' (the lights start off, so 0 is not a challenge)');
      });
    }else{
      if(!SMP.isInt(c.w)||!SMP.isInt(c.h)||c.w<4||c.w>8||c.h<4||c.h>8){p.push('pixels needs w and h from 4 to 8');return p;}
      if(!Array.isArray(c.target)||c.target.length!==c.h)p.push('target needs exactly h ('+c.h+') row strings');
      else{
        var ones=0;
        c.target.forEach(function(r,k){
          if(typeof r!=='string'||r.length!==c.w||!/^[01]+$/.test(r))p.push('target row '+k+' must be a string of '+c.w+' characters, 0 or 1');
          else for(i=0;i<r.length;i++)if(r.charAt(i)==='1')ones++;
        });
        if(!ones)p.push('the target picture is empty: it needs at least one 1');
      }
      if(c.data&&c.data!=='show'&&c.data!=='hide'&&c.data!=='only')p.push('data must be show, hide or only');
    }
    return p;
  },
  model:{
    init:function(c){
      var i,r,g;
      if(c.mode==='pixels'){
        g=[];for(r=0;r<c.h;r++){g.push([]);for(i=0;i<c.w;i++)g[r].push(0);}
        return {c:c,mode:'pixels',g:g,moves:0,won:false};
      }
      var b=[];for(i=0;i<c.bits;i++)b.push(0);
      return {c:c,mode:'number',b:b,r:0,moves:0,phase:c.explore?'explore':'play',matched:false,cleared:0};
    },
    act:function(s,a){
      var c=s.c,i,j,v,k;
      if(!a||typeof a!=='object')return {ok:false,msg:'No move.'};
      if(s.mode==='pixels'){
        if(s.won)return {ok:false,msg:'The picture is finished. Press Start again to draw it again.'};
        if(a.toggle==null)return {ok:false,msg:'No such move.'};
        if(Array.isArray(a.toggle)){i=a.toggle[0];j=a.toggle[1];}
        else if(SMP.isInt(a.toggle)){i=Math.floor(a.toggle/c.w);j=a.toggle%c.w;}
        else return {ok:false,msg:'Pick a square.'};
        if(!SMP.isInt(i)||!SMP.isInt(j)||i<0||j<0||i>=c.h||j>=c.w)return {ok:false,msg:'There is no such square.'};
        s.g[i][j]=s.g[i][j]?0:1;s.moves++;
        if(SMP.pxWon(s)){s.won=true;return {ok:true,matched:true,msg:'The picture matches!'};}
        return {ok:true,matched:false,msg:''};
      }
      if(a.toggle!=null){
        i=a.toggle;
        if(!SMP.isInt(i)||i<0||i>=c.bits)return {ok:false,msg:'There is no such light.'};
        if(s.phase==='play'&&s.matched)return {ok:false,msg:'You made it! Press the button for the next number.'};
        s.b[i]=s.b[i]?0:1;s.moves++;
        v=SMP.bval(s);
        if(s.phase==='play'&&v===c.targets[s.r]){
          s.matched=true;s.cleared++;
          return {ok:true,matched:true,value:v,msg:'Yes! '+SMP.bstr(s.b)+' is '+v+'.'};
        }
        return {ok:true,matched:false,value:v,msg:''};
      }
      if(a.next){
        if(s.phase==='explore'){
          s.phase='play';for(k=0;k<s.b.length;k++)s.b[k]=0;
          return {ok:true,msg:'Here comes the first number.'};
        }
        if(!s.matched)return {ok:false,msg:'Make the number first.'};
        if(s.r>=c.targets.length-1)return {ok:true,msg:'All the numbers are done!'};
        s.r++;s.matched=false;for(k=0;k<s.b.length;k++)s.b[k]=0;
        return {ok:true,msg:'Next number!'};
      }
      return {ok:false,msg:'No such move.'};
    },
    done:function(s){return s.mode==='pixels'?!!s.won:s.cleared>=s.c.targets.length;},
    info:function(s){
      if(s.mode==='pixels'){var n=0,r,k;for(r=0;r<s.c.h;r++)for(k=0;k<s.c.w;k++)if(s.g[r][k])n++;return {cells:n,moves:s.moves};}
      return {targets:s.c.targets.slice(),moves:s.moves};
    },
    solve:function(c){
      var out=[],r,i;
      if(c.mode==='pixels'){
        for(r=0;r<c.h;r++)for(i=0;i<c.w;i++)if(c.target[r].charAt(i)==='1')out.push({toggle:[r,i]});
        return out;
      }
      if(c.explore)out.push({next:true});
      c.targets.forEach(function(t,k){
        for(i=0;i<c.bits;i++)if(Math.floor(t/SMP.pv(c.bits,i))%2===1)out.push({toggle:i});
        if(k<c.targets.length-1)out.push({next:true});
      });
      return out;
    },
    randomize:function(c,action){
      var r=Math.random();
      if(c.mode==='pixels')return {toggle:[SMP.rnd(c.h),SMP.rnd(c.w)]};
      return r<.9?{toggle:SMP.rnd(c.bits)}:{next:true};
    }
  },
  mount:function(host,c,api){
    var M=TOYS.bits.model,s=M.init(c),ranDone=false;
    function finish(){if(!ranDone&&M.done(s)){ranDone=true;sfx('tada');api.ran(M.info(s));}}
    /* ---------- number lights ---------- */
    function drawNum(){
      var n=c.bits,len=c.targets.length,play=s.phase==='play',v=SMP.bval(s),i,h,L=n>=7?28:(n>=5?34:42),parts=[];
      h='<p class="tk">'+fmt(c.prompt)+'</p>';
      if(!play)h+='<div class="bt-goal">Play with the lights. Tap them and watch the number change.</div>';
      else if(M.done(s))h+='<div class="bt-goal"><b>All '+len+' numbers made!</b></div>';
      else h+='<div class="bt-goal"><span>Number '+(s.r+1)+' of '+len+'</span><b class="bt-want">Make '+c.targets[s.r]+'</b></div>';
      h+='<div class="bt-row">';
      for(i=0;i<n;i++){
        var on=s.b[i]===1,pv=SMP.pv(n,i);
        if(on)parts.push(pv);
        h+='<button type="button" class="bt-col'+(on?' on':'')+(s.matched?' ok':'')+'" data-a="bit" data-i="'+i+'" aria-pressed="'+(on?'true':'false')+'" aria-label="Light worth '+pv+', '+(on?'on':'off')+'">'
          +(c.place===false?'':'<span class="bt-pv">'+pv+'</span>')
          +'<span class="bt-lamp" style="width:'+L+'px;height:'+L+'px"></span><span class="bt-d">'+s.b[i]+'</span></button>';
      }
      h+='</div>';
      h+='<div class="bt-read" aria-live="polite">'+(c.place===false?'':(parts.length?parts.join(' + '):'0')+' = ')+'<b>'+v+'</b></div>';
      h+='<div class="bt-stat">Taps: <b>'+s.moves+'</b></div>';
      if(!play)h+='<button type="button" class="btn go big bt-next" data-a="next">Ready for a challenge \u25b6</button>';
      else if(s.matched&&s.r<len-1)h+='<div class="bt-ok">Yes! '+SMP.bstr(s.b)+' is '+v+'.</div><button type="button" class="btn go big bt-next" data-a="next">Next number \u25b6</button>';
      else if(s.matched)h+='<div class="bt-ok">Yes! '+SMP.bstr(s.b)+' is '+v+'. You made every number!</div>';
      host.innerHTML=h;
      SMP.wire(host,tapNum);
    }
    function tapNum(a,i){
      var r;
      if(a==='bit'){
        r=M.act(s,{toggle:i});
        if(!r.ok){sfx('almost');if(r.msg)api.say(r.msg);}
        else if(r.matched){sfx('ok');api.say(r.msg);}
        else sfx('pop');
        draw();finish();return;
      }
      if(a==='next'){
        r=M.act(s,{next:true});
        if(!r.ok){sfx('almost');api.say(r.msg);}else{sfx('pop');api.say(r.msg);}
        draw();
      }
    }
    /* ---------- pixels ---------- */
    function drawPx(){
      var w=c.w,hh=c.h,data=c.data||'show',pic=data!=='only',nums=data!=='hide',digits=data!=='hide'||s.won,cell=w>=8?37:(w===7?40:44),r,i,h;
      h='<p class="tk">'+fmt(c.prompt)+'</p>';
      h+='<div class="bt-tgt">';
      if(pic){
        h+='<div class="bt-tcol"><div class="bt-cap">The picture</div><div class="bt-mini" style="grid-template-columns:repeat('+w+',14px)">';
        for(r=0;r<hh;r++)for(i=0;i<w;i++)h+='<i class="'+(c.target[r].charAt(i)==='1'?'on':'')+'"></i>';
        h+='</div></div>';
      }
      if(nums){
        h+='<div class="bt-tcol"><div class="bt-cap">The numbers</div><div class="bt-nums">';
        for(r=0;r<hh;r++)h+='<div>'+esc(c.target[r])+'</div>';
        h+='</div></div>';
      }
      h+='</div>';
      h+='<div class="bt-cap">Your drawing</div><div class="bt-grid" style="grid-template-columns:repeat('+w+','+cell+'px)">';
      for(r=0;r<hh;r++)for(i=0;i<w;i++){
        var on=s.g[r][i]===1;
        h+='<button type="button" class="bt-px'+(on?' on':'')+(s.won?' ok':'')+'" style="width:'+cell+'px;height:'+cell+'px" data-a="px" data-i="'+r+'" data-j="'+i+'" aria-label="Row '+(r+1)+', column '+(i+1)+', '+(on?'on':'off')+'">'+(digits?(on?'1':'0'):'')+'</button>';
      }
      h+='</div>';
      h+='<div class="bt-stat">Taps: <b>'+s.moves+'</b></div>';
      if(s.won)h+='<div class="bt-ok">The picture matches! '+(data==='hide'?'Look at the numbers your squares make.':'Every row is a number made of 0s and 1s.')+'</div>';
      host.innerHTML=h;
      SMP.wire(host,tapPx);
    }
    function tapPx(a,i,j){
      if(a!=='px')return;
      var r=M.act(s,{toggle:[i,j]});
      if(!r.ok){sfx('almost');if(r.msg)api.say(r.msg);}
      else if(r.matched){sfx('ok');api.say(r.msg);}
      else sfx('pop');
      draw();finish();
    }
    function draw(){if(c.mode==='pixels')drawPx();else drawNum();}
    /* ---------- bot ---------- */
    api.botStep=function(){
      var i,j,list=[];
      if(M.done(s))return false;
      if(c.mode==='pixels'){
        for(i=0;i<c.h;i++)for(j=0;j<c.w;j++)if(s.g[i][j]!==(c.target[i].charAt(j)==='1'?1:0))list.push([i,j]);
        var q=(list.length&&Math.random()<.9)?SMP.pickOne(list):[SMP.rnd(c.h),SMP.rnd(c.w)];
        tapPx('px',q[0],q[1]);return true;
      }
      if(s.phase==='explore'){
        if(s.moves>=2)tapNum('next',-1);else tapNum('bit',SMP.rnd(c.bits));
        return true;
      }
      if(s.matched){tapNum('next',-1);return true;}
      var t=c.targets[s.r];
      for(i=0;i<c.bits;i++)if((Math.floor(t/SMP.pv(c.bits,i))%2)!==s.b[i])list.push(i);
      tapNum('bit',(list.length&&Math.random()<.9)?SMP.pickOne(list):SMP.rnd(c.bits));
      return true;
    };
    if(c.reset!==false)api.button('\u21ba Start again',function(){s=M.init(c);draw();});
    draw();
  }
};

/* =====================================================================================
   type 'order': put steps in order. STRICT (tap a step, tap a box) or FREE (any order, RUN, Bolt acts it out)
   (full reference: coding-notes/TOY-ORDER.md)
   ===================================================================================== */
TOYS.order={
  check:function(c){
    var p=[],seen={},n;
    if(!c||typeof c!=='object')return ['order config is missing'];
    if(!c.prompt)p.push('order needs a prompt');
    if(!Array.isArray(c.items)||c.items.length<3||c.items.length>8){p.push('order needs 3 to 8 items');return p;}
    n=c.items.length;
    c.items.forEach(function(t,i){
      if(typeof t!=='string'||!t.length){p.push('item '+i+' needs text');return;}
      if(t.length>60)p.push('item "'+t.slice(0,20)+'..." is over 60 characters');
      if(seen[t])p.push('two items say "'+t+'"');
      seen[t]=1;
    });
    if(c.free){
      if(!Array.isArray(c.oops)||c.oops.length!==n)p.push('free mode needs oops: one line per item ('+n+')');
      else c.oops.forEach(function(t,i){
        if(typeof t!=='string'||!t.length)p.push('oops '+i+' needs text');
        else if(t.length>110)p.push('oops '+i+' is over 110 characters');
      });
      if(typeof c.good!=='string'||!c.good.length)p.push('free mode needs good (what Bolt says when the order is right)');
      else if(c.good.length>110)p.push('good is over 110 characters');
    }
    if(c.hints!=null){
      if(!Array.isArray(c.hints)||c.hints.length!==n)p.push('hints must have one line per item ('+n+')');
      else c.hints.forEach(function(t,i){if(t!=null&&String(t).length>110)p.push('hint '+i+' is over 110 characters');});
    }
    return p;
  },
  model:{
    init:function(c){
      var n=c.items.length,slots=[],where=[],i;
      for(i=0;i<n;i++){slots.push(-1);where.push(-1);}
      return {c:c,n:n,slots:slots,where:where,perm:SMP.perm(n,SMP.seed(c.items)),misses:0,runs:0,log:[],won:false};
    },
    act:function(s,a){
      var n=s.n,c=s.c,i,j,k,old;
      if(!a||typeof a!=='object')return {ok:false,msg:'No move.'};
      if(a.run){
        if(!c.free)return {ok:false,msg:'There is nothing to run here. Just put each step in its box.'};
        if(s.won)return {ok:false,msg:'Already done. Well done!'};
        for(k=0;k<n;k++)if(s.slots[k]<0)return {ok:false,msg:'Fill every box first.'};
        var wrongAt=-1;
        for(k=0;k<n;k++)if(s.slots[k]!==k){wrongAt=k;break;}
        s.runs++;
        if(wrongAt<0){
          s.won=true;s.log.push(0);
          return {ok:true,ran:true,good:true,wrongAt:-1,msg:c.good};
        }
        s.misses++;s.log.push(wrongAt+1);
        old=s.slots[wrongAt];
        return {ok:false,ran:true,good:false,wrongAt:wrongAt,item:old,msg:(c.oops&&c.oops[old])||'Oh dear! That step did not work at that moment.'};
      }
      if(a.unplace!=null){
        j=a.unplace;
        if(!SMP.isInt(j)||j<0||j>=n)return {ok:false,msg:'There is no such box.'};
        if(SMP.ordDone(s))return {ok:false,msg:'All done. Press Start again to try again.'};
        if(s.slots[j]<0)return {ok:false,msg:'That box is empty.'};
        s.where[s.slots[j]]=-1;s.slots[j]=-1;
        return {ok:true,msg:''};
      }
      if(a.item!=null){
        i=a.item;j=a.slot;
        if(!SMP.isInt(i)||i<0||i>=n)return {ok:false,msg:'There is no such step.'};
        if(!SMP.isInt(j)||j<0||j>=n)return {ok:false,msg:'There is no such box.'};
        if(SMP.ordDone(s))return {ok:false,msg:'All done. Press Start again to try again.'};
        if(!c.free){
          if(s.where[i]>=0)return {ok:false,msg:'That step is already in a box.'};
          if(i!==j){
            s.misses++;
            return {ok:false,msg:(c.hints&&c.hints[i])||'Not that box yet. Think about what has to happen before it.'};
          }
          s.slots[j]=i;s.where[i]=j;
          return {ok:true,msg:''};
        }
        if(s.where[i]>=0)s.slots[s.where[i]]=-1;
        if(s.slots[j]>=0&&s.slots[j]!==i)s.where[s.slots[j]]=-1;
        s.slots[j]=i;s.where[i]=j;
        return {ok:true,msg:''};
      }
      return {ok:false,msg:'No such move.'};
    },
    done:function(s){return SMP.ordDone(s);},
    info:function(s){return {misses:s.misses,runs:s.runs,firstWrongAtEachRun:s.log.slice()};},
    solve:function(c){
      var out=[],i;
      for(i=0;i<c.items.length;i++)out.push({item:i,slot:i});
      if(c.free)out.push({run:true});
      return out;
    },
    randomize:function(c,action){
      var n=c.items.length,r=Math.random();
      if(r<.6)return {item:SMP.rnd(n),slot:SMP.rnd(n)};
      if(r<.8)return {unplace:SMP.rnd(n)};
      return c.free?{run:true}:{item:SMP.rnd(n),slot:SMP.rnd(n)};
    }
  },
  mount:function(host,c,api){
    var M=TOYS.order.model,s=M.init(c),sel=-1,busy=false,tms=[],ranDone=false,view,idle='Put the steps in order. Then press RUN and I will do exactly what you say!';
    function later(fn,ms){var t=setTimeout(fn,ms);tms.push(t);return t;}
    function clearT(){while(tms.length)clearTimeout(tms.pop());}
    function resetView(){view={k:-1,bolt:'idle',say:idle,okUpTo:0,badAt:-1,bounce:-1};}
    function finish(){if(!ranDone&&M.done(s)){ranDone=true;sfx('tada');api.ran(M.info(s));}}
    function allFull(){var k;for(k=0;k<s.n;k++)if(s.slots[k]<0)return false;return true;}
    function draw(){
      var n=s.n,j,i,h,free=!!c.free,left=0;
      h='<p class="tk">'+fmt(c.prompt)+'</p>';
      if(free)h+='<div class="ord-stage"><div class="ord-bolt ord-'+view.bolt+'">'+SMP.bolt+'</div><div class="ord-say" aria-live="polite">'+fmt(view.say)+'</div></div>';
      h+='<ol class="ord-slots">';
      for(j=0;j<n;j++){
        var it=s.slots[j],cls='ord-slot'+(it>=0?' filled':'');
        if(sel>=0&&it<0)cls+=' hot';
        if(j<view.okUpTo)cls+=' okstep';
        if(j===view.badAt)cls+=' badstep';
        if(j===view.k)cls+=' act';
        if(j===view.bounce)cls+=' no';
        h+='<li><button type="button" class="'+cls+'" data-a="slot" data-i="'+j+'"><b class="ord-n">'+(j+1)+'</b><span class="ord-t">'+(it>=0?fmt(c.items[it]):(sel>=0?'Put it here':'Empty'))+'</span></button></li>';
      }
      h+='</ol>';
      h+='<div class="ord-tray">';
      for(i=0;i<s.perm.length;i++){
        var q=s.perm[i];
        if(s.where[q]>=0)continue;
        left++;
        h+='<button type="button" class="ord-item'+(sel===q?' sel':'')+'" data-a="item" data-i="'+q+'" aria-pressed="'+(sel===q)+'">'+fmt(c.items[q])+'</button>';
      }
      if(!left)h+='<p class="ord-note">'+(M.done(s)?'All in order!':'Every step is in a box. Tap a box to take its step back.')+'</p>';
      h+='</div>';
      if(free&&allFull()&&!s.won)h+='<button type="button" class="btn go big ord-run" data-a="run"'+(busy?' disabled':'')+'>RUN \u25b6</button>';
      host.innerHTML=h;
      SMP.wire(host,tap);
    }
    function tap(a,i){
      var r,j;
      if(busy)return;
      if(a==='item'){sel=(sel===i)?-1:i;sfx('pop');draw();return;}
      if(a==='run'){doRun();return;}
      if(a!=='slot')return;
      j=i;
      if(sel<0){
        if(s.slots[j]>=0){
          r=M.act(s,{unplace:j});
          if(r.ok){resetView();sfx('pop');draw();}
        }else api.say('Tap a step first, then tap a box.');
        return;
      }
      r=M.act(s,{item:sel,slot:j});
      if(!r.ok){
        sfx('almost');if(r.msg)api.say(r.msg);
        view.bounce=j;draw();
        later(function(){view.bounce=-1;draw();},600);
        return;
      }
      sel=-1;resetView();sfx('ok');draw();finish();
    }
    function doRun(){
      var r=M.act(s,{run:true}),k=0,last;
      if(!r.ran){sfx('almost');if(r.msg)api.say(r.msg);return;}
      busy=true;sel=-1;view.okUpTo=0;view.badAt=-1;
      last=r.good?s.n-1:r.wrongAt;
      function step(){
        view.k=k;view.bolt='act';view.say='Step '+(k+1)+': '+c.items[s.slots[k]];
        draw();
        later(function(){
          if(!r.good&&k===r.wrongAt){
            view.bolt='oops';view.badAt=k;view.k=-1;view.say=r.msg;sfx('almost');busy=false;draw();return;
          }
          view.okUpTo=k+1;
          if(k>=last){view.bolt='ok';view.k=-1;view.say=r.msg;sfx('ok');busy=false;draw();finish();return;}
          k++;step();
        },700);
      }
      step();
    }
    api.botStep=function(){
      var k,list=[],q,p;
      if(busy)return true;
      if(M.done(s))return false;
      sel=-1;
      if(c.free&&allFull()){
        for(k=0;k<s.n;k++)if(s.slots[k]!==k)list.push(k);
        if(!list.length||(s.runs===0&&Math.random()<.5)){doRun();return true;}
        tap('slot',SMP.pickOne(list));return true;
      }
      var items=[],slots=[];
      for(k=0;k<s.n;k++){if(s.where[k]<0)items.push(k);if(s.slots[k]<0)slots.push(k);}
      q=SMP.pickOne(items);
      p=(Math.random()<(s.runs>0?1:.6))?q:SMP.pickOne(slots);
      tap('item',q);tap('slot',p);
      return true;
    };
    api.cleanup=clearT;
    if(c.reset!==false)api.button('\u21ba Start again',function(){clearT();s=M.init(c);sel=-1;busy=false;resetView();draw();});
    resetView();
    draw();
  }
};
/* ===== end merged toy: simple ===== */
/* ===== merged toy: robot ===== */
/* =====================================================================================
   type 'robot': Bolt on a grid, programmed with blocks (sequences, debugging, loops, patterns, decisions, while).
   Config reference: coding-notes/TOY-ROBOT.md. Plans are DATA (nested arrays) run by the fixed interpreter below (no eval).
   TOYS.robot.simulate(cfg, plan) and TOYS.robot.count(plan) are pure helpers.
   ran(info): {blocks, steps, bumps, wastedPicks, runs}
   ===================================================================================== */
TOYS.robot=(function(){
var DX=[0,1,0,-1],DY=[-1,0,1,0],NESW='NESW',MAXSTEPS=400,MAXTICKS=1500,MAXPLAN=40,MAXDEPTH=3,U=60;
var CONDS=['wallAhead','notWallAhead','atFlag','notAtFlag','gemHere','notGemHere'];
var SIMPLE=['fwd','left','right','pick'],COMPOUND=['repeat','while','if'],KEYS=['body','then','else'];
var QTXT={wallAhead:'Is a wall ahead?',notWallAhead:'Is the way clear?',atFlag:'Is {L} on the flag?',notAtFlag:'Is {L} still away from the flag?',gemHere:'Is there a gem here?',notGemHere:'Is there no gem here?'};
var CTXT={wallAhead:'a wall is ahead',notWallAhead:'no wall ahead',atFlag:'{L} is on the flag',notAtFlag:'{L} is not on the flag',gemHere:'there is a gem here',notGemHere:'there is no gem here'};
var BLK={fwd:'\u25B2 Go forward',left:'\u21B6 Turn left',right:'\u21B7 Turn right',pick:'\u25C6 Pick up gem'};
function isArr(a){return Array.isArray(a);}
function has(a,v){return a.indexOf(v)>=0;}
function clone(o){return JSON.parse(JSON.stringify(o));}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function sub(t,lab){return String(t).replace(/\{L\}/g,lab);}
function count(list){var n=0,i,x;if(!isArr(list))return 0;for(i=0;i<list.length;i++){x=list[i];n++;if(x&&typeof x==='object')n+=count(x.body)+count(x.then)+count(x['else']);}return n;}

/* ---------- grid ---------- */
function gridOf(c){
  var g={w:0,h:0,rock:[],flag:[],gem:[],sx:0,sy:0,gems:0,flags:0},rows=isArr(c.grid)?c.grid:[],y,x,row,ch;
  g.h=rows.length;g.w=g.h?String(rows[0]).length:0;
  for(y=0;y<g.h;y++){
    row=String(rows[y]);g.rock[y]=[];g.flag[y]=[];g.gem[y]=[];
    for(x=0;x<g.w;x++){
      ch=row.charAt(x);
      g.rock[y][x]=ch==='#';g.flag[y][x]=ch==='F';g.gem[y][x]=ch==='G';
      if(ch==='B'){g.sx=x;g.sy=y;}
      if(ch==='G')g.gems++;
      if(ch==='F')g.flags++;
    }
  }
  return g;
}
function targetSet(c){
  var t={},rows=isArr(c.target)?c.target:[],y,x,row;
  for(y=0;y<rows.length;y++){row=String(rows[y]);for(x=0;x<row.length;x++)if(row.charAt(x)==='*')t[x+','+y]=1;}
  return t;
}
function bfsToFlag(g,sx,sy){
  var seen={},q=[[sx,sy,0]],i,n,d;
  seen[sx+','+sy]=1;
  for(i=0;i<q.length;i++){
    n=q[i];if(g.flag[n[1]][n[0]])return n[2];
    for(d=0;d<4;d++){
      var nx=n[0]+DX[d],ny=n[1]+DY[d];
      if(nx<0||ny<0||nx>=g.w||ny>=g.h||g.rock[ny][nx]||seen[nx+','+ny])continue;
      seen[nx+','+ny]=1;q.push([nx,ny,n[2]+1]);
    }
  }
  return -1;
}

/* ---------- the interpreter (pure) ---------- */
function simulate(c,plan){
  var g=gridOf(c),lab=c.label||'Bolt',goal=c.goal||'flag',d0=NESW.indexOf(c.dir||'E');
  if(d0<0)d0=1;
  var st={x:g.sx,y:g.sy,d:d0,steps:0,ticks:0,bumps:0,picks:0,wasted:0,picked:{},painted:{},trace:[],stop:null,passed:false};
  st.painted[g.sx+','+g.sy]=1;
  function wallAt(nx,ny){return nx<0||ny<0||nx>=g.w||ny>=g.h||g.rock[ny][nx];}
  function test(cn){
    if(cn==='wallAhead')return !!wallAt(st.x+DX[st.d],st.y+DY[st.d]);
    if(cn==='notWallAhead')return !wallAt(st.x+DX[st.d],st.y+DY[st.d]);
    if(cn==='atFlag')return !!g.flag[st.y][st.x];
    if(cn==='notAtFlag')return !g.flag[st.y][st.x];
    if(cn==='gemHere')return !!g.gem[st.y][st.x]&&!st.picked[st.x+','+st.y];
    if(cn==='notGemHere')return !(g.gem[st.y][st.x]&&!st.picked[st.x+','+st.y]);
    return false;
  }
  function ev(k,p,t){st.trace.push({k:k,p:p,x:st.x,y:st.y,d:st.d,t:t||''});}
  function tickOk(){if(st.stop)return false;if(st.ticks>=MAXTICKS){st.stop='dizzy';return false;}st.ticks++;return true;}
  function cmd(name,p){
    if(st.steps>=MAXSTEPS){st.stop='dizzy';return;}
    if(!tickOk())return;
    st.steps++;
    if(name==='fwd'){
      var nx=st.x+DX[st.d],ny=st.y+DY[st.d];
      if(wallAt(nx,ny)){st.bumps++;ev('bump',p);}
      else{st.x=nx;st.y=ny;st.painted[nx+','+ny]=1;if(g.flag[ny][nx])st.passed=true;ev('fwd',p);}
    }else if(name==='left'){st.d=(st.d+3)%4;ev('left',p);}
    else if(name==='right'){st.d=(st.d+1)%4;ev('right',p);}
    else if(name==='pick'){
      var key=st.x+','+st.y;
      if(g.gem[st.y][st.x]&&!st.picked[key]){st.picked[key]=1;st.picks++;ev('pick',p);}
      else{st.wasted++;ev('nopick',p);}
    }
  }
  function exec(list,lp){
    if(!isArr(list))return;
    for(var i=0;i<list.length&&!st.stop;i++){
      var n=list[i],p=lp.concat([i]),v,r,k;
      if(typeof n==='string'){if(has(SIMPLE,n))cmd(n,p);}
      else if(n&&typeof n==='object'){
        if(n.repeat!==undefined){
          k=Math.min(99,Math.max(0,Math.floor(+n.repeat)||0));
          for(r=1;r<=k&&!st.stop;r++){if(!tickOk())break;ev('head',p,'Round '+r+' of '+k);exec(n.body,p.concat(['body']));}
        }else if(n.while!==undefined){
          while(!st.stop){
            if(!tickOk())break;
            v=test(n.while);ev('head',p,sub(QTXT[n.while]||'?',lab)+(v?' Yes.':' No.'));
            if(!v)break;
            exec(n.body,p.concat(['body']));
          }
        }else if(n['if']!==undefined){
          if(!tickOk())break;
          v=test(n['if']);ev('head',p,sub(QTXT[n['if']]||'?',lab)+(v?' Yes.':' No.'));
          exec(v?n.then:n['else'],p.concat([v?'then':'else']));
        }
      }
    }
  }
  exec(plan,[]);
  var atF=!!g.flag[st.y][st.x],keys=Object.keys(st.painted).sort(function(a,b){
    var A=a.split(','),B=b.split(',');return (A[1]-B[1])||(A[0]-B[0]);}),ok=false,hint='';
  var res={ok:false,steps:st.steps,bumps:st.bumps,picks:st.picks,wastedPicks:st.wasted,painted:keys,
    end:{x:st.x,y:st.y,dir:NESW.charAt(st.d)},dizzy:st.stop==='dizzy',passedFlag:st.passed,trace:st.trace,blocks:count(plan),hint:''};
  function bumpPart(){return st.bumps?' '+lab+' bumped into something '+(st.bumps===1?'once':st.bumps+' times')+'.':'';}
  function flagPart(){
    if(st.passed&&!atF)return lab+' walked over the flag but kept going. The plan has to end on the flag.';
    var dist=bfsToFlag(g,st.x,st.y);
    return dist>0?lab+' stopped '+plural(dist,'step')+' from the flag.':lab+' did not reach the flag.';
  }
  function gemPart(){return lab+' picked up '+st.picks+' of '+g.gems+' gems.'+(st.wasted?' '+plural(st.wasted,'pick')+' found no gem.':'');}
  var miss=0,extra=0,tset,key;
  if(goal==='flag')ok=atF;
  else if(goal==='gems')ok=st.picks===g.gems;
  else if(goal==='both')ok=st.picks===g.gems&&atF;
  else if(goal==='paint'){
    tset=targetSet(c);
    for(key in tset)if(!st.painted[key])miss++;
    for(key in st.painted)if(!tset[key])extra++;
    ok=miss===0&&extra===0;
  }
  if(st.stop==='dizzy'){
    ok=false;
    hint=st.steps>=MAXSTEPS?lab+' went round and round and got dizzy after '+MAXSTEPS+' steps. Does your loop ever stop?'
      :lab+' got dizzy: a loop kept checking and checking. Does anything inside it ever change the answer?';
  }else if(ok){hint=lab+' did it!';}
  else if(goal==='flag')hint=flagPart()+bumpPart();
  else if(goal==='gems')hint=gemPart()+bumpPart();
  else if(goal==='both')hint=(st.picks<g.gems?gemPart():flagPart())+bumpPart();
  else{
    hint=(miss?plural(miss,'dashed square')+(miss===1?' still needs':' still need')+' paint.':'')
      +(extra?(miss?' ':'')+plural(extra,'square')+(extra===1?' was':' were')+' painted that should stay empty.':'')+bumpPart();
  }
  res.ok=ok;res.hint=hint;
  return res;
}

/* ---------- palette and plan validation (used by check) ---------- */
function normPalette(c){
  var out={list:[],map:{},problems:[]},b=isArr(c.blocks)?c.blocks:[],i,e,id;
  for(i=0;i<b.length;i++){
    e=b[i];id=(e&&typeof e==='object')?e.id:e;
    if(typeof e==='string'){
      if(has(COMPOUND,e)){out.problems.push('block "'+e+'" must be an object like {id:\''+e+'\', '+(e==='repeat'?'ns:[2,3,4]':'conds:[...]')+'}');continue;}
      if(!has(SIMPLE,e)){out.problems.push('block id "'+e+'" is not one of fwd left right pick repeat while if');continue;}
      e={id:e};
    }else if(e&&typeof e==='object'){
      if(!has(COMPOUND,id)){out.problems.push('block object id "'+id+'" must be repeat, while or if');continue;}
      if(id==='repeat'){
        if(!isArr(e.ns)||!e.ns.length||e.ns.length>4)out.problems.push('repeat needs ns with 1 to 4 counts');
        else e.ns.forEach(function(n){if(n%1!==0||n<2||n>9)out.problems.push('repeat count '+n+' must be a whole number 2..9');});
      }else{
        if(!isArr(e.conds)||!e.conds.length)out.problems.push(id+' needs conds (at least one)');
        else e.conds.forEach(function(q){if(!has(CONDS,q))out.problems.push('condition "'+q+'" is not one of '+CONDS.join(' '));});
      }
    }else{out.problems.push('block '+i+' is not valid');continue;}
    if(out.map[e.id]){out.problems.push('block "'+e.id+'" is listed twice');continue;}
    out.map[e.id]=e;out.list.push(e);
  }
  return out;
}
function validatePlan(plan,pal,name,depth,out){
  if(!isArr(plan)){out.push(name+' must be an array');return;}
  plan.forEach(function(n,i){
    var w=name+'['+i+']',e;
    if(typeof n==='string'){
      if(!has(SIMPLE,n))out.push(w+': "'+n+'" is not fwd/left/right/pick');
      else if(!pal.map[n])out.push(w+': block "'+n+'" is not in the palette');
      return;
    }
    if(!n||typeof n!=='object'){out.push(w+' is not a block');return;}
    if(depth>=MAXDEPTH){out.push(w+': blocks are nested more than '+MAXDEPTH+' deep');return;}
    if(n.repeat!==undefined){
      e=pal.map.repeat;if(!e){out.push(w+': repeat is not in the palette');return;}
      if(!has(e.ns||[],n.repeat))out.push(w+': repeat '+n.repeat+' is not in the palette ns '+JSON.stringify(e.ns));
      validatePlan(n.body||[],pal,w+'.body',depth+1,out);
    }else if(n.while!==undefined){
      e=pal.map.while;if(!e){out.push(w+': while is not in the palette');return;}
      if(!has(e.conds||[],n.while))out.push(w+': while condition "'+n.while+'" is not in the palette conds');
      validatePlan(n.body||[],pal,w+'.body',depth+1,out);
    }else if(n['if']!==undefined){
      e=pal.map['if'];if(!e){out.push(w+': if is not in the palette');return;}
      if(!has(e.conds||[],n['if']))out.push(w+': if condition "'+n['if']+'" is not in the palette conds');
      validatePlan(n.then||[],pal,w+'.then',depth+1,out);
      if(n['else']!==undefined){
        if(!e['else'])out.push(w+': this plan has an else but the palette if has no else:true');
        validatePlan(n['else'],pal,w+'.else',depth+1,out);
      }
    }else out.push(w+' is not a known block');
  });
}
function checkInner(c,p){
  var rows=c.grid,w,y,x,ch,nB=0,nF=0,nG=0,goal=c.goal||'flag',pal,ok;
  if(!c.prompt||typeof c.prompt!=='string')p.push('robot needs a prompt');
  if(!isArr(rows)||rows.length<3||rows.length>6){p.push('grid needs 3 to 6 rows');return;}
  w=String(rows[0]).length;
  if(w<3||w>7){p.push('grid width must be 3 to 7 characters');return;}
  for(y=0;y<rows.length;y++){
    if(typeof rows[y]!=='string'||rows[y].length!==w){p.push('grid row '+y+' must be a string of '+w+' characters');return;}
    for(x=0;x<w;x++){
      ch=rows[y].charAt(x);
      if('.#FGB'.indexOf(ch)<0){p.push('grid row '+y+' has the character "'+ch+'" (use . # F G B)');return;}
      if(ch==='B')nB++;if(ch==='F')nF++;if(ch==='G')nG++;
    }
  }
  if(nB!==1)p.push('grid needs exactly one B (found '+nB+')');
  if(c.dir!==undefined&&NESW.indexOf(c.dir)<0)p.push('dir must be N, E, S or W');
  if(!has(['flag','gems','both','paint'],goal)){p.push('goal must be flag, gems, both or paint');return;}
  if((goal==='flag'||goal==='both')&&nF<1)p.push('goal '+goal+' needs at least one F in the grid');
  if((goal==='gems'||goal==='both')&&nG<1)p.push('goal '+goal+' needs at least one G in the grid');
  if(c.max!==undefined&&(c.max%1!==0||c.max<1||c.max>30))p.push('max must be a whole number 1..30');
  if(c.need!==undefined&&(c.need%1!==0||c.need<1||c.need>5))p.push('need must be a whole number 1..5');
  pal=normPalette(c);pal.problems.forEach(function(m){p.push(m);});
  if(!pal.list.length)p.push('blocks needs at least one block');
  if(pal.list.length>6)p.push('blocks has '+pal.list.length+' tiles; use at most 6 so the controls stay under 8 buttons');
  if((goal==='gems'||goal==='both')&&!pal.map.pick)p.push('goal '+goal+' needs the pick block');
  if(goal==='paint'){
    var t=c.target;
    if(!isArr(t)||t.length!==rows.length)p.push('paint target must have '+rows.length+' rows');
    else{
      var tn=0;
      t.forEach(function(r,i){
        if(typeof r!=='string'||r.length!==w||/[^.*]/.test(r))p.push('target row '+i+' must be '+w+' characters of . and *');
        else tn+=r.replace(/\./g,'').length;
      });
      if(!tn)p.push('target needs at least one *');
    }
  }
  if(!isArr(c.solution)||!c.solution.length){p.push('robot needs a solution plan');}
  if(p.length)return;
  var m=[];
  validatePlan(c.solution,pal,'solution',0,m);
  if(c.program!==undefined)validatePlan(c.program,pal,'program',0,m);
  m.forEach(function(q){p.push(q);});
  if(p.length)return;
  var sr=simulate(c,c.solution);
  if(!sr.ok)p.push('solution does not reach the goal: '+sr.hint);
  if(c.max&&count(c.solution)>c.max)p.push('solution uses '+count(c.solution)+' blocks but max is '+c.max);
  if(c.program!==undefined){
    if(c.max&&count(c.program)>c.max)p.push('program already has more than max blocks');
    ok=simulate(c,c.program);
    if(ok.ok)p.push('program already reaches the goal; a debug chapter needs a bug');
  }
}

/* ---------- the model (pure) ---------- */
function validLp(lp){
  if(!isArr(lp)||lp.length%2)return false;
  for(var i=0;i<lp.length;i+=2)if(typeof lp[i]!=='number'||lp[i]%1!==0||lp[i]<0||!has(KEYS,lp[i+1]))return false;
  return true;
}
function getList(prog,lp){
  if(!validLp(lp))return null;
  var l=prog,i,n;
  for(i=0;i<lp.length;i+=2){
    n=l[lp[i]];if(!n||typeof n!=='object')return null;
    l=n[lp[i+1]];if(!isArr(l))return null;
  }
  return l;
}
function getNode(prog,np){
  if(!isArr(np)||!np.length)return null;
  var l=getList(prog,np.slice(0,-1)),i=np[np.length-1];
  if(!l||typeof i!=='number'||i%1!==0||i<0||i>=l.length)return null;
  return l[i];
}
function samePrefix(a,b,n){for(var i=0;i<n;i++)if(a[i]!==b[i])return false;return true;}
function paletteOf(c){return normPalette(c);}
function push(s){s.hist.push(JSON.stringify({p:s.prog,c:s.cursor}));if(s.hist.length>60)s.hist.shift();}
function init(c){return {c:c,prog:clone(c.program||[]),cursor:[],hist:[],runs:0,wins:0,won:false,last:null,lastWin:null};}
function act(s,a){
  var c=s.c,pal=paletteOf(c),max=c.max||MAXPLAN,need=c.need||1;
  if(!a||typeof a!=='object')return {ok:false,msg:'not a move',m:null};
  if(a.add!==undefined){
    var node,id;
    if(typeof a.add==='string'){id=a.add;if(!has(SIMPLE,id)||!pal.map[id])return {ok:false,msg:'That block is not in the palette.',m:null};node=id;}
    else if(a.add&&typeof a.add==='object'){
      var e;
      if(a.add.repeat!==undefined){e=pal.map.repeat;if(!e||!has(e.ns,a.add.repeat))return {ok:false,msg:'That block is not in the palette.',m:null};node={repeat:a.add.repeat,body:[]};}
      else if(a.add.while!==undefined){e=pal.map.while;if(!e||!has(e.conds,a.add.while))return {ok:false,msg:'That block is not in the palette.',m:null};node={while:a.add.while,body:[]};}
      else if(a.add['if']!==undefined){e=pal.map['if'];if(!e||!has(e.conds,a.add['if']))return {ok:false,msg:'That block is not in the palette.',m:null};node={'if':a.add['if'],then:[]};if(e['else'])node['else']=[];}
      else return {ok:false,msg:'not a block',m:null};
      if(s.cursor.length/2>=MAXDEPTH)return {ok:false,msg:'Blocks inside blocks inside blocks: that is deep enough. Finish a block first.',m:null};
    }else return {ok:false,msg:'not a block',m:null};
    if(count(s.prog)>=max)return {ok:false,msg:c.max?'The plan is full ('+max+' blocks). Remove one or tap Undo.':'That is plenty of blocks. Remove one first.',m:null};
    var l=getList(s.prog,s.cursor);if(!l){s.cursor=[];l=s.prog;}
    push(s);l.push(node);
    if(typeof node==='object')s.cursor=s.cursor.concat([l.length-1,node.repeat!==undefined||node.while!==undefined?'body':'then']);
    return {ok:true,m:null};
  }
  if(a.n!==undefined){
    var nd=getNode(s.prog,a.n);
    if(!nd||typeof nd!=='object')return {ok:false,msg:'no such block',m:null};
    if(nd.repeat!==undefined){if(!pal.map.repeat||!has(pal.map.repeat.ns,a.v))return {ok:false,msg:'not a choice',m:null};push(s);nd.repeat=a.v;return {ok:true,m:null};}
    var kk=nd.while!==undefined?'while':nd['if']!==undefined?'if':'';
    if(!kk||!pal.map[kk]||!has(pal.map[kk].conds,a.v))return {ok:false,msg:'not a choice',m:null};
    push(s);nd[kk]=a.v;return {ok:true,m:null};
  }
  if(a.del!==undefined){
    var dn=getNode(s.prog,a.del);
    if(dn===null||dn===undefined)return {ok:false,msg:'no such block',m:null};
    var lp=a.del.slice(0,-1),di=a.del[a.del.length-1];
    push(s);getList(s.prog,lp).splice(di,1);
    if(s.cursor.length>lp.length&&samePrefix(s.cursor,lp,lp.length)){
      if(s.cursor[lp.length]===di)s.cursor=lp.slice();
      else if(s.cursor[lp.length]>di)s.cursor[lp.length]--;
    }
    return {ok:true,m:null};
  }
  if(a.focus!==undefined){
    var fp=a.focus===null?[]:a.focus;
    if(!getList(s.prog,fp))return {ok:false,msg:'no such place',m:null};
    s.cursor=fp.slice();return {ok:true,m:null};
  }
  if(a.undo){
    if(!s.hist.length)return {ok:false,msg:'Nothing to undo yet.',m:null};
    var o=JSON.parse(s.hist.pop());s.prog=o.p;s.cursor=o.c;return {ok:true,m:null};
  }
  if(a.reset){s.prog=clone(c.program||[]);s.cursor=[];s.hist=[];return {ok:true,m:null};}
  if(a.run){
    if(!count(s.prog))return {ok:false,msg:'Add some blocks first.',m:null};
    var r=simulate(c,s.prog);
    s.runs++;s.last=r;
    if(r.ok){s.wins++;s.lastWin=r;}
    s.won=s.wins>=need;
    return {ok:r.ok,msg:r.hint,m:null};
  }
  return {ok:false,msg:'not a move',m:null};
}
function done(s){return s.wins>=(s.c.need||1);}
function solve(c){
  var out=[],i;
  for(i=(c.program||[]).length-1;i>=0;i--)out.push({del:[i]});
  function build(list,lp){
    list.forEach(function(n,i){
      if(typeof n==='string'){out.push({add:n});return;}
      if(n.repeat!==undefined){out.push({add:{repeat:n.repeat}});build(n.body||[],lp.concat([i,'body']));}
      else if(n.while!==undefined){out.push({add:{while:n.while}});build(n.body||[],lp.concat([i,'body']));}
      else{
        out.push({add:{'if':n['if']}});build(n.then||[],lp.concat([i,'then']));
        if(n['else']&&n['else'].length){out.push({focus:lp.concat([i,'else'])});build(n['else'],lp.concat([i,'else']));}
      }
      if(!(lp.length===0&&i===list.length-1))out.push({focus:lp.slice()});
    });
  }
  build(c.solution||[],[]);
  for(i=0;i<(c.need||1);i++)out.push({run:true});
  return out;
}
function info(s){
  var r=s.lastWin||s.last||{};
  return {blocks:r.blocks||0,steps:r.steps||0,bumps:r.bumps||0,wastedPicks:r.wastedPicks||0,runs:s.runs};
}
function rnd(n){return Math.floor(Math.random()*n);}
function randomize(c,a){
  var pal=paletteOf(c).list,r=Math.random(),b,t;
  function rp(){var p=[rnd(3)],k=rnd(3);if(k===0)p.push('body');else if(k===1)p.push('then');else p.push('else');if(Math.random()<.4){p.push(rnd(2));}return p;}
  if(r<.5&&pal.length){
    b=pal[rnd(pal.length)];
    if(b.id==='repeat')return {add:{repeat:b.ns[rnd(b.ns.length)]}};
    if(b.id==='while')return {add:{while:b.conds[rnd(b.conds.length)]}};
    if(b.id==='if')return {add:{'if':b.conds[rnd(b.conds.length)]}};
    return {add:b.id};
  }
  if(r<.6){t=[rnd(3)];if(Math.random()<.5){t.push('body');t.push(rnd(2));}return {del:t};}
  if(r<.67)return {undo:true};
  if(r<.77)return {focus:Math.random()<.3?null:rp().slice(0,2)};
  if(r<.85){t=[rnd(3)];return {n:t,v:Math.random()<.5?rnd(10):CONDS[rnd(6)]};}
  if(r<.88)return {reset:true};
  return {run:true};
}

/* ---------- the toy (DOM) ---------- */
function mount(host,c,api){
  var M=TOYS.robot.model,s=M.init(c),g=gridOf(c),lab=c.label||'Bolt',goal=c.goal||'flag',palI=paletteOf(c),pal=palI.list,palMap=palI.map;
  var tset=goal==='paint'?targetSet(c):{},startRot=Math.max(0,NESW.indexOf(c.dir||'E'))*90;
  var running=false,timer=null,pend=null,ranDone=false,idx=0,curSim=null,rot=startRot,hlEl=null,botPh=0,botQ=[],botN=0;
  var W=g.w*U,H=g.h*U,x,y,h;
  /* ---- board svg ---- */
  h='<svg class="rbt-svg" viewBox="0 0 '+W+' '+H+'" style="max-width:'+(g.w*84)+'px" role="img" aria-label="The grid where '+esc(lab)+' drives">';
  for(y=0;y<g.h;y++)for(x=0;x<g.w;x++){
    var X=x*U,Y=y*U;
    h+='<rect x="'+(X+1)+'" y="'+(Y+1)+'" width="'+(U-2)+'" height="'+(U-2)+'" rx="8" fill="'+(g.rock[y][x]?'#8f8a84':'#fff0d2')+'" stroke="'+(g.rock[y][x]?'#6f6a64':'#ecd7ae')+'" stroke-width="2"/>';
    if(g.rock[y][x])h+='<ellipse cx="'+(X+22)+'" cy="'+(Y+22)+'" rx="10" ry="7" fill="#aaa59f"/><ellipse cx="'+(X+40)+'" cy="'+(Y+40)+'" rx="8" ry="5" fill="#7a756f"/>';
  }
  for(y=0;y<g.h;y++)for(x=0;x<g.w;x++){
    if(tset[x+','+y])h+='<rect x="'+(x*U+6)+'" y="'+(y*U+6)+'" width="'+(U-12)+'" height="'+(U-12)+'" rx="8" fill="none" stroke="#3f87c9" stroke-width="3" stroke-dasharray="7 5"/>';
  }
  for(y=0;y<g.h;y++)for(x=0;x<g.w;x++){
    if(!g.rock[y][x])h+='<rect class="rbt-pt" data-xy="'+x+','+y+'" x="'+(x*U+4)+'" y="'+(y*U+4)+'" width="'+(U-8)+'" height="'+(U-8)+'" rx="8" fill="#ff9f43" opacity="0"/>';
  }
  for(y=0;y<g.h;y++)for(x=0;x<g.w;x++){
    X=x*U;Y=y*U;
    if(g.flag[y][x])h+='<g><line x1="'+(X+20)+'" y1="'+(Y+10)+'" x2="'+(X+20)+'" y2="'+(Y+50)+'" stroke="#6b4a36" stroke-width="4" stroke-linecap="round"/><polygon points="'+(X+22)+','+(Y+10)+' '+(X+50)+','+(Y+21)+' '+(X+22)+','+(Y+32)+'" fill="#e2574c" stroke="#a82f26" stroke-width="2" stroke-linejoin="round"/><ellipse cx="'+(X+20)+'" cy="'+(Y+51)+'" rx="10" ry="3.5" fill="#d9c19a"/></g>';
    if(g.gem[y][x])h+='<g class="rbt-gem" data-xy="'+x+','+y+'"><polygon points="'+(X+30)+','+(Y+10)+' '+(X+47)+','+(Y+26)+' '+(X+30)+','+(Y+50)+' '+(X+13)+','+(Y+26)+'" fill="#4aa8e8" stroke="#1d6fa5" stroke-width="3" stroke-linejoin="round"/><polygon points="'+(X+30)+','+(Y+10)+' '+(X+38)+','+(Y+26)+' '+(X+30)+','+(Y+26)+' '+(X+22)+','+(Y+26)+'" fill="#bfe6ff" opacity=".8"/></g>';
  }
  h+='<g class="rbt-bolt" style="transform:translate('+(g.sx*U)+'px,'+(g.sy*U)+'px)"><g class="rbt-fx"><g class="rbt-face" style="transform:rotate('+startRot+'deg)">'
    +'<line x1="30" y1="48" x2="30" y2="56" stroke="#6b4a36" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="56" r="3.5" fill="#e2574c"/>'
    +'<circle cx="30" cy="30" r="21" fill="#b9c7d6" stroke="#4a5d73" stroke-width="3"/><circle cx="30" cy="30" r="15" fill="#dbe5ef"/>'
    +'<circle cx="30" cy="26" r="9" fill="#fff" stroke="#3a2418" stroke-width="2"/><circle cx="30" cy="23.5" r="4.5" fill="#3a2418"/>'
    +'<polygon points="23,12 37,12 30,4" fill="#ff9f43" stroke="#b86a14" stroke-width="2" stroke-linejoin="round"/></g></g></g></svg>';
  var goalTxt=goal==='flag'?'Goal: stop on the flag.':goal==='gems'?'Goal: pick up '+(g.gems===1?'the gem':'all '+g.gems+' gems')+'.':goal==='both'?'Goal: pick up '+(g.gems===1?'the gem':'all '+g.gems+' gems')+', then stop on the flag.':'Goal: paint every dashed square, and nothing else.';
  var tiles='';
  pal.forEach(function(e,i){
    var lbl=e.id==='repeat'?'Repeat':e.id==='while'?'While':e.id==='if'?(e['else']?'If / else':'If'):BLK[e.id];
    tiles+='<button type="button" class="rbt-tile rbt-t-'+(e.id==='fwd'?'mv':e.id==='pick'?'pk':(e.id==='left'||e.id==='right')?'tn':'cmp')+'" data-i="'+i+'">'+esc(lbl)+'</button>';
  });
  host.innerHTML='<p class="tk">'+fmt(c.prompt)+'</p><div class="rbt-goal">'+esc(goalTxt)+'</div>'+h
    +'<div class="rbt-msg" aria-live="polite"></div>'
    +'<div class="rbt-ph"><span>'+esc(lab)+'\u2019s plan</span><span class="rbt-count"></span></div>'
    +'<div class="rbt-plan"></div><div class="rbt-pal">'+tiles+'</div>'
    +'<div class="rbt-ctl"><button type="button" class="rbt-undo">\u21B6 Undo</button><button type="button" class="rbt-go">GO \u25B6</button></div>';
  function q(sel){return host.querySelector(sel);}
  var svg=q('.rbt-svg'),msgEl=q('.rbt-msg'),countEl=q('.rbt-count'),plan=q('.rbt-plan'),goBtn=q('.rbt-go'),undoBtn=q('.rbt-undo');
  var boltEl=q('.rbt-bolt'),fxEl=q('.rbt-fx'),faceEl=q('.rbt-face'),gemEls={},ptEls={};
  Array.prototype.forEach.call(svg.querySelectorAll('.rbt-gem'),function(e){gemEls[e.getAttribute('data-xy')]=e;});
  Array.prototype.forEach.call(svg.querySelectorAll('.rbt-pt'),function(e){ptEls[e.getAttribute('data-xy')]=e;});
  function msg(t){msgEl.textContent=t;}
  function parseKey(k){if(!k)return [];return k.split('.').map(function(t){return /^\d+$/.test(t)?+t:t;});}
  /* ---- board helpers ---- */
  function setBolt(x2,y2){boltEl.style.transform='translate('+(x2*U)+'px,'+(y2*U)+'px)';}
  function setRot(r){faceEl.style.transform='rotate('+r+'deg)';}
  function noTrans(fn){
    boltEl.setAttribute('class','rbt-bolt rbt-nt');faceEl.setAttribute('class','rbt-face rbt-nt');
    fn();boltEl.getBoundingClientRect();
    boltEl.setAttribute('class','rbt-bolt');faceEl.setAttribute('class','rbt-face');
  }
  function fx(cls){fxEl.setAttribute('class','rbt-fx');fxEl.getBoundingClientRect();fxEl.setAttribute('class','rbt-fx '+cls);}
  function paintAt(x2,y2){if(goal!=='paint')return;var e=ptEls[x2+','+y2];if(e)e.setAttribute('opacity','.8');}
  function clearHl(){if(hlEl){hlEl.classList.remove('rbt-run');hlEl=null;}}
  function hl(p){
    clearHl();if(!p)return;
    var e=plan.querySelector('[data-row="'+p.join('.')+'"]');
    if(e){e.classList.add('rbt-run');hlEl=e;if(e.scrollIntoView&&!running)e.scrollIntoView({block:'nearest'});}
  }
  function resetView(){
    var k;rot=startRot;
    noTrans(function(){setBolt(g.sx,g.sy);setRot(rot);});
    fxEl.setAttribute('class','rbt-fx');
    for(k in gemEls)gemEls[k].setAttribute('opacity','1');
    for(k in ptEls){ptEls[k].setAttribute('opacity','0');ptEls[k].setAttribute('fill','#ff9f43');}
    clearHl();
  }
  function applyEv(e,quiet){
    hl(e.p);
    if(e.k==='head'){msg(e.t);return;}
    if(e.k==='fwd'){setBolt(e.x,e.y);paintAt(e.x,e.y);msg('Go forward');if(!quiet){fx('rbt-hop');sfx('tap');}}
    else if(e.k==='bump'){msg('Bonk! Something is in the way, so '+lab+' stays here.');if(!quiet){fx('rbt-bonk');sfx('thud');}}
    else if(e.k==='left'){rot-=90;setRot(rot);msg('Turn left');if(!quiet)sfx('swish');}
    else if(e.k==='right'){rot+=90;setRot(rot);msg('Turn right');if(!quiet)sfx('swish');}
    else if(e.k==='pick'){var ge=gemEls[e.x+','+e.y];if(ge)ge.setAttribute('opacity','0');msg('Picked up a gem!');if(!quiet){fx('rbt-hop');sfx('ok');}}
    else if(e.k==='nopick'){msg('There is no gem here.');if(!quiet){fx('rbt-bonk');sfx('almost');}}
  }
  /* ---- plan view ---- */
  function condText(cn){return sub(CTXT[cn]||cn,lab);}
  function curKey(){return s.cursor.join('.');}
  function rowHtml(k,cls,inner){return '<div class="rbt-row '+cls+(pend===k?' rbt-del':'')+'" data-row="'+k+'">'+inner+'<span class="rbt-x">\u2715 tap again to remove</span></div>';}
  function labBtn(k,t){return '<button type="button" class="rbt-lab" data-a="rm" data-k="'+k+'" aria-label="'+(pend===k?'Press again to remove: ':'Remove: ')+esc(String(t).replace(/^[^A-Za-z0-9]+/,''))+'">'+esc(t)+'</button>';}
  function chipBtn(k,t){return '<button type="button" class="rbt-chip" data-a="n" data-k="'+k+'">'+esc(t)+'</button>';}
  function footBtn(k,t){return '<button type="button" class="rbt-foot" data-a="focus" data-k="'+k+'">'+t+'</button>';}
  function bodyHtml(list,lpath,cap){
    var lk=lpath.join('.'),here=curKey()===lk,i,inner='';
    for(i=0;i<list.length;i++)inner+=nodeHtml(list[i],lpath.concat([i]),lpath);
    if(here)inner+='<div class="rbt-cur">\u25B8 the next block goes here</div>';
    else if(!list.length)inner+='<div class="rbt-empty">(empty)</div>';
    return (cap?'<div class="rbt-sub">'+cap+'</div>':'')+'<div class="rbt-body'+(here?' rbt-here':'')+'">'+inner+'</div>';
  }
  function nodeHtml(n,p,lp){
    var k=p.join('.'),ck=curKey(),out;
    if(typeof n==='string')return rowHtml(k,'rbt-'+(n==='fwd'?'mv':n==='pick'?'pk':'tn'),labBtn(k,BLK[n]||n));
    if(!n||typeof n!=='object')return '';
    var up=lp.join('.');
    if(n.repeat!==undefined){
      out=rowHtml(k,'rbt-cmp',labBtn(k,'Repeat')+chipBtn(k,n.repeat+' times'))+bodyHtml(n.body||[],p.concat(['body']));
      var bk=p.concat(['body']).join('.');
      out+=ck===bk?footBtn(up,'\u2714 finish this block'):footBtn(bk,'\uFF0B add inside');
      return out;
    }
    if(n.while!==undefined){
      out=rowHtml(k,'rbt-cmp',labBtn(k,'While')+chipBtn(k,condText(n.while)))+bodyHtml(n.body||[],p.concat(['body']));
      var wk=p.concat(['body']).join('.');
      out+=ck===wk?footBtn(up,'\u2714 finish this block'):footBtn(wk,'\uFF0B add inside');
      return out;
    }
    var hasElse=isArr(n['else']),tk=p.concat(['then']).join('.'),ek=p.concat(['else']).join('.');
    out=rowHtml(k,'rbt-cmp',labBtn(k,'If')+chipBtn(k,condText(n['if'])))+bodyHtml(n.then||[],p.concat(['then']),hasElse?'then':'');
    if(hasElse)out+=bodyHtml(n['else'],p.concat(['else']),'else');
    if(ck===tk)out+=(hasElse?footBtn(ek,'Next: the ELSE part \u25B8'):'')+footBtn(up,'\u2714 finish this block');
    else if(hasElse&&ck===ek)out+=footBtn(up,'\u2714 finish this block');
    else out+=hasElse?footBtn(tk,'\uFF0B add to THEN')+footBtn(ek,'\uFF0B add to ELSE'):footBtn(tk,'\uFF0B add inside');
    return out;
  }
  function render(){
    var i,ph='',n=count(s.prog);
    for(i=0;i<s.prog.length;i++)ph+=nodeHtml(s.prog[i],[i],[]);
    if(!s.prog.length)ph='<div class="rbt-begin">Tap a block below to begin</div>';
    plan.innerHTML=ph;hlEl=null;
    countEl.textContent=n+(c.max?' of '+c.max:'')+(n===1?' block':' blocks');
    Array.prototype.forEach.call(host.querySelectorAll('.rbt-tile'),function(t){
      if(c.max&&n>=c.max)t.classList.add('rbt-full');else t.classList.remove('rbt-full');
    });
    goBtn.textContent=running?'\u25A0 Stop':'GO \u25B6';
  }
  /* ---- actions ---- */
  function doAct(a){
    var r=M.act(s,a);
    if(!r.ok&&r.msg&&!a.run)msg(r.msg);
    if(a.add!==undefined||a.n!==undefined||a.del!==undefined||a.undo||a.reset){pend=null;resetView();}
    render();return r;
  }
  function stopTimer(){if(timer){clearTimeout(timer);timer=null;}}
  function finishRun(sim){
    var t;
    running=false;stopTimer();clearHl();
    if(goal==='paint'&&!sim.ok){var k;for(k in ptEls)if(ptEls[k].getAttribute('opacity')!=='0'&&!tset[k])ptEls[k].setAttribute('fill','#e2574c');}
    if(sim.ok){
      sfx('tada');fx('rbt-hop');
      t=lab+' did it! '+plural(sim.blocks,'block')+', '+plural(sim.steps,'command')+(sim.bumps?', '+plural(sim.bumps,'bump'):', no bumps')+'.';
      if(!M.done(s))t+=' That is '+s.wins+' of '+(c.need||1)+'. Press GO to see it again.';
    }else{
      sfx('almost');if(sim.dizzy)fx('rbt-wob');
      t=sim.hint+' Change the plan, then press GO again.';
    }
    msg(t);api.say(esc(t));render();
    if(!ranDone&&M.done(s)){ranDone=true;api.ran(M.info(s));}
  }
  function play(sim,instant){
    var i;
    stopTimer();resetView();running=true;pend=null;render();curSim=sim;idx=0;
    paintAt(g.sx,g.sy);
    if(instant){for(i=0;i<sim.trace.length;i++)applyEv(sim.trace[i],true);finishRun(sim);return;}
    function tick(){
      timer=null;if(!running)return;
      if(idx>=sim.trace.length){finishRun(sim);return;}
      var e=sim.trace[idx++];
      applyEv(e,false);
      timer=setTimeout(tick,e.k==='head'?210:(idx>40?14:330));
    }
    timer=setTimeout(tick,200);
  }
  function skipRun(){
    if(!running||!curSim)return;
    stopTimer();
    while(idx<curSim.trace.length)applyEv(curSim.trace[idx++],true);
    finishRun(curSim);
  }
  function runGo(instant){
    if(!count(s.prog)){msg('Add some blocks first. Tap a block below to begin.');return;}
    M.act(s,{run:true});
    play(s.last,instant);
  }
  goBtn.onclick=function(){sfx('tap');if(running)skipRun();else runGo(false);};
  undoBtn.onclick=function(){sfx('tap');if(running)return;var r=doAct({undo:true});if(r.ok)msg('Took the last change back.');};
  function bindTile(btn){
    btn.onclick=function(){
      if(running){msg('Wait for '+lab+' to finish, or tap Stop.');return;}
      var e=pal[+btn.getAttribute('data-i')],a;
      sfx('pop');
      if(e.id==='repeat')a={add:{repeat:e.ns[0]}};
      else if(e.id==='while')a={add:{while:e.conds[0]}};
      else if(e.id==='if')a={add:{'if':e.conds[0]}};
      else a={add:e.id};
      var r=doAct(a);
      if(r.ok){
        if(typeof a.add==='object')msg('Now tap blocks to put them inside. Tap "finish this block" when you are done.');
        else msg(s.cursor.length?'Added inside the block.':'Added. Press GO when you are ready.');
      }
    };
  }
  Array.prototype.forEach.call(host.querySelectorAll('.rbt-tile'),bindTile);
  plan.onclick=function(ev){
    var el=ev.target,a=null;
    while(el&&el!==plan){if(el.getAttribute&&el.getAttribute('data-a')){a=el.getAttribute('data-a');break;}el=el.parentNode;}
    if(!a||!el||el===plan)return;
    if(running){msg('Wait for '+lab+' to finish, or tap Stop.');return;}
    var k=el.getAttribute('data-k'),path=parseKey(k),node;
    sfx('tap');
    if(a==='rm'){
      if(pend===k){pend=null;doAct({del:path});msg('Removed. You can tap Undo to bring it back.');return;}
      node=getNode(s.prog,path);
      pend=k;render();
      msg('Tap it again to remove it'+(node&&typeof node==='object'?' and the blocks inside it':'')+'. Tap anything else to keep it.');
    }else if(a==='n'){
      node=getNode(s.prog,path);if(!node)return;
      var e,list,cur,v;
      if(node.repeat!==undefined){list=palMap.repeat.ns;v=list[(list.indexOf(node.repeat)+1)%list.length];}
      else{e=node.while!==undefined?palMap.while:palMap['if'];cur=node.while!==undefined?node.while:node['if'];list=e.conds;v=list[(list.indexOf(cur)+1)%list.length];}
      doAct({n:path,v:v});
      msg(node.repeat!==undefined?'Changed the number to '+v+'.':'Changed the question.');
    }else if(a==='focus'){
      pend=null;doAct({focus:path});
      msg(path.length?'New blocks go inside now.':'New blocks go at the end of the plan now.');
    }
  };
  api.cleanup=function(){running=false;stopTimer();};
  /* ---- bot: replays the solution, after one honest wrong try ---- */
  api.botStep=function(){
    if(running)return true;
    if(M.done(s))return false;
    botN++;
    var simple=pal.filter(function(e){return has(SIMPLE,e.id);}),e,a;
    if(botPh===0){
      if(c.program){botPh=2;runGo(true);return true;}
      botPh=1;e=simple.length?simple[rnd(simple.length)]:null;
      if(e)doAct({add:e.id});
      return true;
    }
    if(botPh===1){botPh=2;runGo(true);return true;}
    if(botPh===2){botPh=3;doAct({reset:true});botQ=M.solve(c);return true;}
    if(!botQ.length){botPh=2;return true;}
    a=botQ.shift();
    if(a.run)runGo(true);else doAct(a);
    return true;
  };
  api.button('\u21BA Start again',function(){running=false;stopTimer();pend=null;doAct({reset:true});resetView();msg(s.prog.length?'Back to the start. Press GO when you are ready.':'Tap a block below to begin.');});
  render();
  msg(s.prog.length?'Look at the plan, then press GO to see what '+lab+' does.':'Tap a block below to begin.');
}

return {check:function(c){var p=[];try{checkInner(c,p);}catch(e){p.push('robot config is malformed ('+e.message+')');}return p;},
  model:{init:init,act:act,done:done,solve:solve,info:info,randomize:randomize},
  mount:mount,simulate:simulate,count:count};
})();
/* ===== end merged toy: robot ===== */
/* ===== merged toy: highlight ===== */
/* =====================================================================================
   type 'highlight': tap words, phrases or whole sentences INSIDE a passage (find the evidence, or fix a mistake in place).
   cfg = {type:'highlight', prompt:'Tap the words that show Bilal is nervous.',      // required, 120 chars max, {{links}} allowed
          text:'Bilal [[checked his bat three times]]. The sky was sunny. ...',        // required; 20 to 140 words; spans in [[ ]]
          unit?:'word'|'sentence',                                                    // default 'word'
          need?: targets to find before api.ran() (default: all; 1..number of spans),
          decoys?:[{t:'sunny', hint:'The weather does not tell us how Bilal feels.', m?:'misc-id'}],   // 0 to 4; t = whole word(s) outside every span
          notes?:['one line per span, in text order, said when that span is found'], miss?:'hint for any other wrong tap', done?:'said when need is reached'}
   Span syntax in text:  [[target]] = a FIND span (tap it, it is highlighted);  [[shown|fixed]] = a FIX span (tap the wrong text, it changes to fixed).
   A span is ONE tappable unit (at most 8 words in word mode). Punctuation stuck to a span ("[[Lahore]]." or '"[[Hi]]') stays outside it, not tappable.
   unit:'sentence': the text is split after . ? ! (followed by a space or the end), every sentence is ONE unit, a target span must be a whole
   sentence ([[The fair is on Saturday.]]), no FIX spans, decoy t = a whole sentence. (Writers: avoid "Mr." and "Dr." in sentence mode.)
   ran(info): {wrong, found, need, total, tries:[{t,ok,m}], fixed:[fixed texts found, in TEXT order], text:'the passage as now shown (fixes applied)'}
   ===================================================================================== */
(function(){
var HL_KEYS={type:1,prompt:1,text:1,unit:1,need:1,decoys:1,notes:1,miss:1,done:1};
function hlWords(s){return String(s==null?'':s).split(/\s+/).filter(Boolean);}
/* a word with its edge punctuation removed and lower-cased (for decoy matching) */
function hlNorm(w){return String(w).toLowerCase().replace(/^[^A-Za-z0-9\u00C0-\u1FFF\u2C00-\uFFFF]+|[^A-Za-z0-9\u00C0-\u1FFF\u2C00-\uFFFF]+$/g,'');}
/* cut text into pieces: plain, span, plain, span ... plain (always starts and ends with a plain piece, which may be empty) */
function hlScan(text,errs){
  var pieces=[],plain='',buf='',open=false,i,n=text.length,two;
  for(i=0;i<n;i++){
    two=text.substr(i,2);
    if(two==='[['){if(open){errs.push('[[ inside a span (spans cannot be nested)');}else{pieces.push({span:false,s:plain});plain='';buf='';open=true;}i++;continue;}
    if(two===']]'){if(!open){errs.push(']] without a [[ before it');}else{pieces.push({span:true,raw:buf});open=false;}i++;continue;}
    if(open)buf+=text.charAt(i);else plain+=text.charAt(i);
  }
  if(open)errs.push('a [[ is never closed by ]]');
  pieces.push({span:false,s:plain});
  return pieces;
}
/* sentences: cut after . ? ! (and any closing quote or bracket after it) when a space or the end follows */
function hlSplit(str){
  var out=[],cur='',i,n=str.length,ch;
  for(i=0;i<n;i++){
    ch=str.charAt(i);cur+=ch;
    if(ch==='.'||ch==='?'||ch==='!'){
      while(i+1<n&&/[.?!"'\u201D\u2019)\]]/.test(str.charAt(i+1)))cur+=str.charAt(++i);
      if(i+1>=n||/\s/.test(str.charAt(i+1))){out.push(cur.trim());cur='';while(i+1<n&&/\s/.test(str.charAt(i+1)))i++;}
    }
  }
  if(cur.trim())out.push(cur.trim());
  return out;
}
/* build(cfg) -> {units, errs, spans, targets}. Pure; never throws on a bad config (the problems go in errs). */
function hlBuild(c){
  var errs=[],units=[],text=String(c&&c.text!=null?c.text:''),sent=c&&c.unit==='sentence',decoys=(c&&Array.isArray(c.decoys))?c.decoys:[],spans=0,targets=0,i,k;
  var pieces=hlScan(text,errs);
  function addSpan(raw,fixOk){
    var parts=raw.split('|'),shown=parts[0].trim(),fixed=null;
    spans++;
    if(parts.length>2)errs.push('span "'+raw+'" has more than one |');
    if(parts.length>1){
      fixed=parts[1].trim();
      if(!fixOk)errs.push('FIX spans ([[a|b]]) are not allowed in sentence mode: "'+raw+'"');
      if(!fixed)errs.push('FIX span "'+raw+'" has an empty fixed part');
      else if(fixed===shown)errs.push('FIX span "'+raw+'" shows and fixes the same text');
    }
    if(!shown)errs.push('a span has empty text');
    return {shown:shown,fixed:fixed};
  }
  if(sent){
    hlSplit(text).forEach(function(se){
      var m=/^\[\[([\s\S]*)\]\]$/.exec(se),inner=m?m[1]:null;
      if(inner!==null&&inner.indexOf('[[')<0&&inner.indexOf(']]')<0){
        var sp=addSpan(inner,false);units.push({t:sp.shown,kind:'target',ti:targets++,di:null,fix:null,pre:'',post:'',sp:true});
      }else{
        if(se.indexOf('[[')>-1||se.indexOf(']]')>-1)errs.push('in sentence mode a span must be exactly one whole sentence: "'+se.slice(0,40)+'..."');
        units.push({t:se.replace('[[','').replace(']]',''),kind:'plain',ti:null,di:null,fix:null,pre:'',post:'',sp:true});
      }
    });
    units.forEach(function(u,ix){if(u.kind==='plain')decoys.forEach(function(d,di){if(d&&typeof d.t==='string'&&d.t.trim().toLowerCase().replace(/\s+/g,' ')===u.t.toLowerCase().replace(/\s+/g,' ')){u.kind='decoy';u.di=di;}});});
    decoys.forEach(function(d,di){if(d&&typeof d.t==='string'&&!units.some(function(u){return u.di===di;}))errs.push('decoy "'+d.t+'" is not a whole sentence outside the spans');});
    return {units:units,errs:errs,spans:spans,targets:targets};
  }
  /* ---- word mode, phase 1: items = tokens and spans ---- */
  var items=[],ck=0,prevSpan=null,pendingPre='';
  for(i=0;i<pieces.length;i++){
    var pc=pieces[i];
    if(pc.span){
      var sp2=addSpan(pc.raw,true),it={span:true,shown:sp2.shown,fixed:sp2.fixed,pre:pendingPre,post:'',adj:!!(i>0&&!pieces[i-1].s&&items.length&&items[items.length-1].span)};
      pendingPre='';items.push(it);prevSpan=it;continue;
    }
    var chunk=pc.s,ws=hlWords(chunk),lead=/^\s/.test(chunk)||i===0,trail=/\s$/.test(chunk)||i===pieces.length-1;
    if(i>0&&!lead&&ws.length){prevSpan.post=ws.shift();}              /* "[[Lahore]]." : the dot stays with the span, untappable */
    if(i<pieces.length-1&&!trail&&ws.length){pendingPre=ws.pop();} /* '"[[Hello]]' */
    ck++;
    ws.forEach(function(w){items.push({span:false,w:w,ck:ck});});
  }
  /* ---- phase 2: decoys (whole words or runs of whole words inside one plain run; every occurrence) ---- */
  var claim={},occ=0;
  decoys.forEach(function(d,di){
    var dw=(d&&typeof d.t==='string')?hlWords(d.t).map(hlNorm):[],found=0,clash=false;
    if(!dw.length||dw.some(function(w){return !w;}))return;
    for(i=0;i<items.length;i++){
      if(items[i].span)continue;
      var ok=true;
      for(k=0;k<dw.length;k++){var x=items[i+k];if(!x||x.span||x.ck!==items[i].ck||hlNorm(x.w)!==dw[k]){ok=false;break;}}
      if(!ok)continue;
      var busy=false;for(k=0;k<dw.length;k++)if(claim[i+k]!=null)busy=true;
      if(busy){clash=true;continue;}
      occ++;for(k=0;k<dw.length;k++)claim[i+k]={di:di,occ:occ};
      found++;i+=dw.length-1;
    }
    if(clash)errs.push('decoy "'+d.t+'" overlaps another decoy');
    else if(!found)errs.push('decoy "'+d.t+'" is not in the text outside the spans as whole words');
  });
  /* ---- phase 3: units ---- */
  for(i=0;i<items.length;i++){
    var x2=items[i],first=!units.length;
    if(x2.span){
      units.push({t:x2.shown,kind:'target',ti:targets++,di:null,fix:x2.fixed,pre:x2.pre,post:x2.post,sp:!(first||x2.adj)});
    }else if(claim[i]){
      var cl=claim[i],tx=[];while(i<items.length&&claim[i]&&claim[i].occ===cl.occ){tx.push(items[i].w);i++;}i--;
      units.push({t:tx.join(' '),kind:'decoy',ti:null,di:cl.di,fix:null,pre:'',post:'',sp:!first});
    }else units.push({t:x2.w,kind:'plain',ti:null,di:null,fix:null,pre:'',post:'',sp:!first});
  }
  return {units:units,errs:errs,spans:spans,targets:targets};
}
function hlNeed(c,units){var n=0;units.forEach(function(u){if(u.kind==='target')n++;});return c.need||n;}

TOYS.highlight={
  check:function(c){
    var p=[],text=typeof c.text==='string'?c.text:'';
    Object.keys(c).forEach(function(k){if(!HL_KEYS[k])p.push('highlight has an unknown field "'+k+'"');});
    if(!c.prompt||typeof c.prompt!=='string')p.push('highlight needs prompt');else if(c.prompt.length>120)p.push('prompt is '+c.prompt.length+' chars (max 120)');
    if(!text)p.push('highlight needs text');
    if(c.unit!=null&&c.unit!=='word'&&c.unit!=='sentence')p.push('unit must be "word" or "sentence"');
    ['miss','done'].forEach(function(k){if(c[k]!=null&&(typeof c[k]!=='string'||/[<>]/.test(c[k])))p.push(k+' must be text without < or >');});
    if(!text)return p;
    if(/\{\{|[<>]/.test(text))p.push('text must not contain {{, < or > (links are only allowed in prompt)');
    var B=hlBuild(c),sent=c.unit==='sentence';
    B.errs.forEach(function(e){p.push(e);});
    if(B.spans<1||B.spans>8)p.push('text needs 1 to 8 spans (it has '+B.spans+')');
    if(/\|/.test(B.units.map(function(u){return u.t+u.pre+u.post;}).join(' ')))p.push('a | is left in the text outside a span');
    var seen={};
    B.units.forEach(function(u){
      if(u.kind==='target'){
        var wc=hlWords(u.t).length;
        if(!sent&&wc>8)p.push('span "'+u.t+'" has '+wc+' words (max 8)');
        if(!sent){var key=u.t.toLowerCase();if(seen[key])p.push('two spans show the same text "'+u.t+'"');seen[key]=1;}
      }
    });
    var words=0;B.units.forEach(function(u){words+=hlWords(u.t).length;});
    if(words<20||words>140)p.push('the passage has '+words+' words (20 to 140; aim for 60 to 120)');
    if(sent&&B.units.length<3)p.push('sentence mode needs at least 3 sentences');
    if(c.need!=null&&(typeof c.need!=='number'||c.need%1||c.need<1||c.need>B.targets))p.push('need must be a whole number from 1 to the number of spans ('+B.targets+')');
    if(c.decoys!=null){
      if(!Array.isArray(c.decoys)||c.decoys.length>4)p.push('decoys must be a list of at most 4');
      else c.decoys.forEach(function(d,i){
        if(!d||typeof d.t!=='string'||!d.t.trim())p.push('decoy '+i+' needs t');
        if(!d||!d.hint||typeof d.hint!=='string'||/[<>]/.test(d.hint))p.push('decoy '+i+' needs a hint (text without < or >)');
        if(d&&d.m&&NEXT.miscs&&!NEXT.miscs[d.m])p.push('decoy "'+d.t+'" misconception '+d.m+' is not registered');
      });
    }
    if(c.notes!=null){
      if(!Array.isArray(c.notes)||c.notes.length!==B.targets)p.push('notes needs exactly one line per span ('+B.targets+')');
      else c.notes.forEach(function(n,i){if(typeof n!=='string'||!n||n.length>120||/[<>]/.test(n))p.push('note '+i+' must be text of 1 to 120 chars without < or >');});
    }
    return p;
  },
  model:{
    parse:function(c){return hlBuild(c).units;},
    init:function(c){return {c:c,units:hlBuild(c).units,found:{},wrong:0,tries:[]};},
    /* action = {u: unit index}. A repeat tap on a found target counts nothing. */
    act:function(s,a){
      var u=s.units[a&&a.u];if(!u)throw new Error('no unit '+(a&&a.u));
      if(u.kind==='target'){
        if(s.found[a.u])return {ok:true,msg:''};
        s.found[a.u]=true;s.tries.push({t:u.t,ok:true,m:null});
        return {ok:true,msg:(s.c.notes&&s.c.notes[u.ti])||''};
      }
      s.wrong++;
      var d=u.kind==='decoy'?s.c.decoys[u.di]:null,m=d?(d.m||null):null;
      s.tries.push({t:u.t,ok:false,m:m});
      return {ok:false,msg:d?d.hint:(s.c.miss||'Not that one. Read that part again.'),m:m};
    },
    done:function(s){return Object.keys(s.found).length>=hlNeed(s.c,s.units);},
    solve:function(c){var r=[];hlBuild(c).units.forEach(function(u,i){if(u.kind==='target')r.push({u:i});});return r;},
    info:function(s){
      var fixed=[],txt=[],n=0;
      s.units.forEach(function(u,i){
        var f=u.kind==='target'&&s.found[i];if(f)n++;
        if(f&&u.fix)fixed.push(u.fix);
        txt.push((i&&u.sp?' ':'')+u.pre+(f&&u.fix?u.fix:u.t)+u.post);
      });
      var total=s.units.filter(function(u){return u.kind==='target';}).length;
      return {wrong:s.wrong,found:n,need:hlNeed(s.c,s.units),total:total,tries:s.tries.map(function(t){return {t:t.t,ok:t.ok,m:t.m};}),fixed:fixed,text:txt.join('')};
    },
    randomize:function(c){var n=hlBuild(c).units.length;return {u:Math.floor(Math.random()*n)};}
  },
  mount:function(host,c,api){
    var M=TOYS.highlight.model,s=M.init(c),shown={},ranDone=false,dead=false,restBtn=null,tgt=0;
    s.units.forEach(function(u){if(u.kind==='target')tgt++;});
    var need=hlNeed(c,s.units);
    host.innerHTML='<p class="tk">'+fmt(c.prompt)+'</p><div class="hlCount" aria-live="polite"></div><div class="hlBox" role="group" aria-label="The passage"></div>';
    var box=host.querySelector('.hlBox'),cnt=host.querySelector('.hlCount');
    function el(i){return box.querySelector('[data-u="'+i+'"]');}
    function count(){var f=0;Object.keys(s.found).forEach(function(){f++;});cnt.textContent='Found '+Math.min(f,need)+' of '+need+(M.done(s)?' \u2713':'');}
    function draw(){
      var h='',sent=c.unit==='sentence';
      s.units.forEach(function(u,i){h+=(i&&u.sp?' ':'')+esc(u.pre)+'<span class="hlU'+(sent?' hlS':'')+'" role="button" tabindex="0" data-u="'+i+'">'+esc(u.t)+'</span>'+esc(u.post);});
      box.innerHTML=h;
      Object.keys(s.found).forEach(paint);Object.keys(shown).forEach(paint);count();
    }
    function paint(i){
      var u=s.units[i],e=el(i);if(!e||u.kind!=='target')return;
      if(u.fix){e.textContent=u.fix;e.className=e.className.replace(/ ?hlFix/,'')+' hlFix';e.setAttribute('aria-label','changed '+u.t+' to '+u.fix);}
      else{e.className=e.className.replace(/ ?hlFind/,'')+' hlFind';e.setAttribute('aria-pressed','true');}
      if(shown[i]&&!s.found[i])e.className+=' hlRev';
    }
    function wobble(i){
      var e=el(i);if(!e)return;e.classList.remove('hlWob');void e.offsetWidth;e.classList.add('hlWob');
      setTimeout(function(){if(!dead)e.classList.remove('hlWob');},320);
    }
    function showRest(){return !!restBtn&&!!restBtn.style;}
    function updateRest(){
      if(!showRest())return;
      var left=false;s.units.forEach(function(u,i){if(u.kind==='target'&&!s.found[i]&&!shown[i])left=true;});
      restBtn.style.display=(ranDone&&left)?'':'none';
    }
    function tap(i){
      var u=s.units[i];if(!u||shown[i])return;
      var was=!!s.found[i],r=M.act(s,{u:i});
      if(u.kind==='target'){
        if(was)return;
        paint(i);count();
        if(!ranDone&&M.done(s)){
          ranDone=true;sfx('tada');
          api.say(((r.msg?r.msg+' ':'')+(c.done||'You found them all!')));
          api.ran(M.info(s));updateRest();
        }else{sfx('ok');if(r.msg)api.say(r.msg);}
      }else{
        wobble(i);sfx('almost');api.say(r.msg);
      }
    }
    box.onclick=function(e){
      var t=e.target;while(t&&t!==box&&!(t.getAttribute&&t.getAttribute('data-u')!==null))t=t.parentNode;
      if(t&&t!==box)tap(+t.getAttribute('data-u'));
    };
    box.onkeydown=function(e){
      var k=e.key||e.keyCode;if(k!=='Enter'&&k!==' '&&k!=='Spacebar'&&k!==13&&k!==32)return;
      var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-u')!==null){e.preventDefault();tap(+t.getAttribute('data-u'));}
    };
    api.botStep=function(){
      var left=[],other=[];
      s.units.forEach(function(u,i){
        if(u.kind==='target'&&!s.found[i])left.push(i);
        if(!(u.kind==='target'&&s.found[i]))other.push(i);
      });
      if(!left.length)return false;
      var pool=(Math.random()<.7||!other.length)?left:other;
      tap(pool[Math.floor(Math.random()*pool.length)]);return true;
    };
    api.cleanup=function(){dead=true;};
    if(c.reset!==false)api.button('\u21BA Start again',function(){s=M.init(c);shown={};ranDone=false;draw();updateRest();});
    restBtn=api.button('Show the rest',function(){
      if(!ranDone)return;
      s.units.forEach(function(u,i){if(u.kind==='target'&&!s.found[i]){shown[i]=true;paint(i);}});
      updateRest();api.say('Here are the others.');
    });
    if(showRest())restBtn.style.display='none';
    draw();
  }
};
})();
/* ===== end merged toy: highlight ===== */
})();
