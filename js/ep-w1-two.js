/* World 1 "The Old Inn", chapter 6 (1.6): Two People, One Day. Canvas toy: hold two accounts side by side and try a clue on each question.
   The answer to the mystery: Gulzar and Rukhsana, 60 years ago, on the day the inn closed. */
(function(){
PL.word({id:'source',w:'source',say:'SORSS',room:'1.6',mean:'Where a piece of evidence comes from.',ex:'The old letter was a source about the move.'});
PL.word({id:'account',w:'account',say:'uh-KOWNT',room:'1.6',mean:'Somebody’s telling of what happened.',ex:'Saima gave her account of the picnic.'});

NEXT.concept({id:'two-differ',name:'Honest people can differ',world:'w1',room:'1.6',sum:'Two honest people can remember the same day differently. Different is not the same as lying.',dinner:'Is there a day that two of us remember differently?',home:'With a grown-up, each draw the same meal from yesterday without looking. Compare your drawings kindly.'});
NEXT.concept({id:'two-check',name:'Check an account with clues',world:'w1',room:'1.6',sum:'Check an account against other evidence. A new clue can change the answer.',dinner:'What could we check when two of us remember something differently?',home:'With a grown-up, remember where one thing was put. Then go and check. Say what the check showed.'});

NEXT.misc({id:'two-lie',c:'two-differ',kid:'Two stories can differ with nobody lying. Memories change, even honest ones.',parent:'Children often think that if two stories differ, somebody is lying.',talk:'Ask: have you ever been sure and then found you were wrong?'});
NEXT.misc({id:'two-sure',c:'two-differ',kid:'Sounding sure does not make a memory right. Look at what can be checked.',parent:'Children may think that whoever sounds surest is right.',talk:'Ask: can a person be very sure and still be mistaken?'});
NEXT.misc({id:'two-like',c:'two-check',kid:'The story you like best may not be the one the clues support.',parent:'Children may choose the account they like best.',talk:'Ask: which do you hope is true, and which do the clues fit?'});
NEXT.misc({id:'two-fixed',c:'two-check',kid:'A new clue can change an answer. Good detectives look again.',parent:'Children may think that once an answer is decided it cannot change.',talk:'Ask: what would make you change your mind?'});

var QS=[
  {q:'What season was it?',g:['Hot. The tree was','full of leaves.'],r:['Winter,','with fog.'],clue:2,shows:'Winter strips a mulberry: fits Gulzar.'},
  {q:'How many people hid it?',g:['Two.'],r:['Two.'],clue:4,shows:'3 beads, 1 in the box, 2 kept: fits both.'},
  {q:'How long ago?',g:['I was 6. I am 66.','So 60 years.'],r:['I was 10. I am 70.','So 60 years.'],clue:1,shows:'65 to 55 years ago: fits both.'},
  {q:'Who laid the bricks?',g:['Gulzar did,','all of them.'],r:['Rukhsana did,','all of them.'],clue:3,shows:'Two thumb sizes: each is half right.'},
  {q:'Why hide it?',g:['It was treasure.'],r:['The inn was closing.','To show we lived here.'],clue:5,shows:'A shut door: fits the letter.'}
];
var CLUES=[
  {n:'the paint',pic:'paintLayers'},
  {n:'the dried leaf',pic:'dryLeaf'},
  {n:'the thumbprints',pic:'thumbPrints'},
  {n:'the beads',pic:'threeBeads'},
  {n:'the paper',pic:'listOpen'}
];
var NOHELP='This clue does not help with that question.';

NEXT.episode({
  id:'w1-two',title:'Two People, One Day',world:'w1',room:'1.6',age:'8+',scene:'saraiYard',guest:'gulzar',
  concepts:['two-differ','two-check'],words:['source','account'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{gulzar:'blueBead'},say:'In the yard of Kahani Sarai, an old inn (“sarai” means inn), Mistri Gulzar turns the blue bead over. “Mistri” means a master builder.'},
    {who:'gulzar',face:'think',holds:{gulzar:'blueBead'},say:'My sister Rukhsana gave it to me on the day we left. I was six.'},
    {who:'gulzar',face:'happy',say:'My family ran this inn. I had forgotten that box completely! Now a little of it is coming back.'},
    {who:'gulzar',face:'happy',say:'It was hot, and the mulberry tree was full of leaves. Two of us hid the box. I was 6 and I am 66: 60 years ago. I laid all the bricks myself, and we hid it because it was treasure.'},
    {who:'narrator',holds:{nilofar:'letterSheet'},say:'His sister lives far away. In time a letter comes from her. Nilofar Khanum (“Khanum” is a polite word for a lady) reads it aloud.'},
    {who:'nilofar',face:'think',holds:{nilofar:'letterSheet'},say:'“It was winter, with fog. Two of us hid the box. I was 10 and I am 70: 60 years ago. I laid all the bricks. The inn was closing, and we wanted someone to know we had lived there.”'},
    {who:'zimal',face:'wow',say:'The Great Muddle of Room Four! Hot or foggy? Treasure or goodbye?'},
    {who:'shahmir',face:'worry',say:'I made two lists and they do not agree. Now even my lists are quarrelling.'},
    {who:'mirchi',face:'happy',say:'I remember it too. It was yesterday, and it was tasty. Meh-eh!'}
  ],
  predict:{q:'Two stories do not match. Does that always mean somebody is lying?',c:'two-differ',truth:'no',opts:[
    {k:'yes',label:'Yes, one must be',icon:ART.prop('letterSheet'),m:'two-lie'},
    {k:'no',label:'No, not always',icon:ART.prop('storyScales')}]},
  toyTip:'Choose a question and a clue, then put them together. Try three pairs and settle at least one.',
  toy:function(api){
    var S=api.state;
    S.q=1;S.clue=3;S.mode='';S.t=9;S.shown=null;S.tried={};S.settled=[false,false,false,false,false];S.done=false;
    function clear(){S.mode='';S.shown=null;S.t=9;}
    api.stepper('Question',1,5,1,function(v){S.q=v;clear();});
    api.stepper('Clue',1,5,3,function(v){S.clue=v;clear();});
    api.button('Put them together ▶',function(){
      if(S.mode!=='')return;
      S.mode='weigh';S.t=0;S.shown=null;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      S.t+=dt;
      if(S.mode!=='weigh'||S.t<1)return;
      S.mode='';
      var Q=QS[S.q-1],ok=Q.clue===S.clue;
      S.shown={ok:ok};S.tried[S.q+'-'+S.clue]=true;
      if(ok)S.settled[S.q-1]=true;
      api.say(ok?'That clue helps. One more question is settled.':'No help there. Try another clue.');
      if(!S.done&&Object.keys(S.tried).length>=3&&S.settled.indexOf(true)>-1){S.done=true;api.ran({pairs:Object.keys(S.tried).length});}
    });
    api.onDraw(function(){
      MK.bg('plain');
      var Q=QS[S.q-1],C=CLUES[S.clue-1],i;
      txt('Question '+S.q+': '+Q.q,260,24,19,'#17395c','center','800');
      [[8,'Gulzar says',Q.g,'#8a6a2a'],[264,'The letter says',Q.r,'#3f7fa4']].forEach(function(c){
        panel(c[0],36,248,96,'#fffdf6',c[3]);
        txt(c[1],c[0]+124,60,18,c[3],'center','800');
        c[2].forEach(function(s,j){txt(s,c[0]+124,92+j*24,17,'#17395c','center','700');});
      });
      var rise=S.mode==='weigh'?Math.sin(S.t*9)*6:0;
      MK.pic('storyScales',70,186,84);
      MK.pic(C.pic,190,186+rise,72);
      txt('Clue '+S.clue+':',244,178,18,'#46647f','left','800');
      txt(C.n,244,204,20,'#17395c','left','800');
      panel(8,232,504,40,'#fffdf6',S.shown?(S.shown.ok?'#1f7a3a':'#b5301c'):'#c9b995');
      if(S.shown){
        if(S.shown.ok)MK.tick(32,252,10);else MK.cross(32,252,8);
        txt(S.shown.ok?Q.shows:NOHELP,56,258,17,S.shown.ok?'#1f6b32':'#8a2a12','left','800');
      }else txt(S.mode==='weigh'?'Weighing it up...':'Try this clue on this question.',260,258,17,'#46647f','center','700');
      txt('Settled questions',260,295,17,'#7a4300','center','800');
      for(i=0;i<5;i++){
        var x=40+i*92;
        panel(x,302,72,32,S.settled[i]?'#e4f3e4':'#fffdf6',i===S.q-1?'#17395c':'#c9b995');
        txt(String(i+1),x+18,324,18,'#17395c','center','800');
        if(S.settled[i])MK.tick(x+48,318,10);else txt('?',x+48,324,18,'#8a95a0','center','800');
      }
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='no'?'You said not always. Good detective! ':'You said one must be lying. Many people think so. ')+'Two honest people can remember one day differently.';}},
    {who:'nilofar',face:'think',say:'We build a memory again each time we think of it. So an honest person can be wrong.'},
    {who:'shahmir',face:'think',say:'What somebody tells us happened is their {{account}}. We have two of them, and they need checking.'},
    {who:'nilofar',face:'happy',say:'A {{source}} is where evidence comes from. The letter, the paint and the leaf are all sources.'},
    {who:'shahmir',face:'think',say:'Winters are cold here, so our mulberry drops its leaves and stands bare. We are guessing the leaf was picked that day. That fits Gulzar.'},
    {who:'nilofar',face:'happy',scene:'roomOpen',say:'The paint says between 65 and 55 years ago. The list has three beads, but the box has one. So we are guessing two were kept, one each. Both stories fit.'},
    {who:'nilofar',face:'think',scene:'roomOpen',say:'We can see thumbprints of two sizes. So we are guessing you both laid bricks. Each of you was half right.'},
    {who:'zimal',face:'wow',scene:'roomOpen',say:'And we can see a shut door with two people on the paper! That fits the goodbye in the letter better than treasure.'},
    {who:'gulzar',face:'happy',scene:'roomOpen',say:'So I did not do all that wall. I am glad. It was a long wall for a small boy.'},
    {who:'shahmir',face:'happy',scene:'roomOpen',say:'Best answer: Gulzar and Rukhsana hid it 60 years ago, on the day the inn shut, to say “we lived here”. The tree was in full leaf. They each kept a bead.'},
    {who:'nilofar',face:'happy',scene:'saraiYard',say:'You solved the Case of the Box in the Wall. And if a new clue turns up, we will look again.'}
  ],
  why:[
    {q:'But WHY do honest memories differ?',a:'We build a memory again each time we think of it. Small parts can change without anyone noticing.'},
    {q:'Is a letter right because it is written down?',a:'No. Writing keeps what she said. It cannot tell us that she remembered it right.'},
    {q:'Why use clues when two people were there?',a:'Anyone can look at a clue and check it again. That helps where two memories differ.'},
    {q:'Could our answer change one day?',a:'Yes. If a new clue did not fit, we would look again and change what we think.'}
  ],
  turn:[
    {type:'teach',c:'two-differ',q:'Mirchi asks: “Two stories, and they do not match. So who is telling a lie?” What do you tell her?',opts:['Maybe nobody: memories can change',{t:'The one who sounds less sure of it',m:'two-sure'},{t:'One of them, or they would agree',m:'two-lie'}],a:0,why:'Honest people can remember the same day differently.',hint:'Think of how a memory is built.'},
    {type:'fill',c:'two-differ',q:'What a person tells us happened is their ___.',bank:[{t:'lie',m:'two-lie'},{t:'proof',m:'two-sure'},'account'],a:'account',why:'It is their telling of it. It can be checked.',uses:['account'],hint:'Shahmir had two of them.'},
    {type:'order',c:'two-check',q:'Put the detective’s steps in order.',items:['Hear both stories','Find where they differ','Look for a clue that helps','Say what fits, and stay ready to change'],why:'Listen first, then compare, then check.',hint:'You cannot compare stories you have not heard.'},
    {c:'two-check',q:'A new clue turns up that does not fit our answer. What should we do?',opts:[{t:'Keep the answer, as it was decided',m:'two-fixed'},'Look again, ready to change the answer',{t:'Skip the clue, as we like our own story',m:'two-like'}],a:1,why:'A new clue can change the answer.',hint:'What did Nilofar Khanum say at the end?'},
    {c:'two-check',q:'Rehan says the kite was red. Saima says it was green. What would help most?',opts:[{t:'Picking the colour that you like better',m:'two-like'},{t:'Asking which of them is the more sure',m:'two-sure'},'A colour photo of the kite that day'],a:2,why:'Evidence from the day can be checked.',uses:['source'],hint:'What could show the kite itself?'},
    {type:'num',c:'two-check',hard:true,q:'Rukhsana was 10 when Gulzar was 6. How old was he on the day she turned 40?',a:36,unit:'years old',min:20,max:50,step:1,why:'She is 4 years older than he is, and 40 take away 4 is 36.',hint:'How many years older is she?'},
    {c:'two-differ',transfer:true,q:'Two friends disagree: did they drink juice or water at the picnic? What is a fair thing to think?',opts:[{t:'One of them must be telling a lie',m:'two-lie'},'Both may be honest, so go and check',{t:'The one who says it loudest is right',m:'two-sure'}],a:1,why:'Memories differ without anyone lying, and a check can help.',hint:'What happened with Gulzar and his sister?'}
  ],
  more:[
    {c:'two-differ',q:'Two neighbours tell of the same outing. One says it rained and one says it did not. What is the fairest thing to think?',opts:['Both may be honest, with different memories',{t:'One of them is telling a lie about the rain',m:'two-lie'},{t:'The one who sounds surer has it right',m:'two-sure'}],a:0,why:'Honest memories can differ.'},
    {c:'two-differ',q:'Huma says loudly that a door was blue. Adeel says softly that it was green. Who is right?',opts:[{t:'Huma, because she sounds so sure',m:'two-sure'},{t:'Adeel, as the loud one must be lying',m:'two-lie'},'We cannot tell that from their voices'],a:2,why:'Being loud or sure does not show who is right.'},
    {c:'two-check',q:'You think a cup broke on Monday. A dated photo shows it whole on Tuesday. What now?',opts:[{t:'Stay with Monday, as you said it first',m:'two-fixed'},'Change your answer to fit the photo',{t:'Choose whichever day you like better',m:'two-like'}],a:1,why:'New evidence can change an answer.'},
    {c:'two-check',q:'Two people differ about when a tree was planted. What is the best way to decide?',opts:['Look for a dated note or a photo of it',{t:'Take the story that sounds nicer',m:'two-like'},{t:'Keep the answer that was given first',m:'two-fixed'}],a:0,why:'Check each story against other evidence.'}
  ],
  recall:[
    {c:'trade-far',q:'A spice from a far island is sold in a town a long way inland. How did it most likely get there?',opts:[{t:'With one trader who took it all the way',m:'trade-one'},'From trader to trader, maybe with ideas too',{t:'From trader to trader, but never with ideas',m:'trade-things'}],a:1,why:'Goods can travel far through many hands, and ideas can travel with people.',hint:'Who might meet along the way, and what might they share?'},
    {c:'city-cause',q:'A village gets a new bridge and a new well. Soon it is much busier. What is fairest to say?',opts:[{t:'The bridge did it: one cause is enough',m:'city-single'},{t:'Busy is good in every way, for everybody',m:'city-good'},'The bridge and the well may both be causes'],a:2,why:'A change often has more than one cause, and it can bring good things and hard things.',hint:'How many new things are there?'},
    {c:'sign-keep',q:'A club wants to know next month who has paid. What is safest?',opts:['A written list of all the names',{t:'The keeper’s very sharp memory',m:'sign-memory'},{t:'A long story told about each one',m:'sign-story'}],a:0,why:'A record stays the same when people forget.',hint:'What keeps a number safe?'}
  ],
  gadget:{id:'storyScales',name:'Story Scales',line:'Put a story in one pan and a clue in the other. Listen kindly, then check.'},
  next:{beats:[
    {who:'nilofar',face:'happy',scene:'saraiYard',holds:{nilofar:'newBox'},say:'Let us make a new box, for people 60 years from now. What would you put in it?'},
    {who:'narrator',scene:'saraiYard',holds:{nilofar:'newBox'},say:'In go a mulberry leaf, a page from Shahmir’s notebook, Zimal’s drawing and one chewed label from Mirchi.'},
    {who:'shahmir',face:'happy',scene:'saraiYard',holds:{shahmir:'noteBook'},say:'And I am writing the date, in words. Nobody will have to guess when we did it.'},
    {who:'narrator',scene:'saraiYard',holds:{gulzar:'threeBeads'},say:'Rukhsana had sent her bead in the envelope. Three blue beads lie together again. Then one goes back in the old box.'},
    {who:'mirchi',face:'happy',scene:'saraiYard',say:'I will guard the new box. I will start by tasting one corner. Meh-eh!'}
  ],teaser:'The case is closed.'}
});
})();
