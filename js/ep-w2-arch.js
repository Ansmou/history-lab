/* World 2, chapter 6 (2.6): The Stone in the Middle. Canvas toy: build a doorway, then take the wooden frame away.
   The answer to the case: nobody and everybody wrote the book. Each traveller took an idea and left one. Who began it stays unknown. */
(function(){
PL.word({id:'arch',w:'arch',say:'ARCH',room:'2.6',mean:'A curved shape that holds up a wall over a gap.',ex:'We walked under the stone arch of the bridge.'});
PL.word({id:'inventor',w:'inventor',say:'in-VEN-tor',room:'2.6',mean:'A person who works out a new thing or a new way.',ex:'The inventor tried forty times before it worked.'});

NEXT.concept({id:'arch-alike',name:'Alike is a clue, not proof',world:'w2',room:'2.6',sum:'If two things look alike, the idea may have travelled, or two groups may have found it separately. Look for more clues.',dinner:'Did two of us ever have the same idea without telling each other?',home:'With a grown-up, build a doorway from books or cushions. What is the widest gap it can cross?'});
NEXT.concept({id:'arch-many',name:'Most inventions have many makers',world:'w2',room:'2.6',sum:'Most inventions were made better by many people. Often nobody can say who was first.',dinner:'Who helped to make the thing we are eating? Count as many people as you can.',home:'With a grown-up, start a family idea book. Each person writes one useful idea and leaves room for the next.'});

NEXT.misc({id:'arch-copied',c:'arch-alike',kid:'Two people can find the same answer without ever meeting.',parent:'Children may think that if two things look alike, one must be a copy.',talk:'Ask: why do boats look alike in lands that never met?'});
NEXT.misc({id:'arch-never',c:'arch-alike',kid:'People did travel and share ideas, even over long distances.',parent:'Children may think far-off people never shared ideas.',talk:'Ask: how did paper get from China to Spain?'});
NEXT.misc({id:'arch-first',c:'arch-many',kid:'Many things have no single inventor, and often we do not know a name.',parent:'Children may think every invention has one inventor whose name we know.',talk:'Ask: who invented bread?'});
NEXT.misc({id:'arch-guess',c:'arch-many',kid:'If nobody knows, say so. “We do not know” is an honest answer.',parent:'Children may think a guess is better than saying that we do not know.',talk:'Ask: is it all right for a history book to say “nobody knows”?'});

var SHAPES=[{n:'one flat stone'},{n:'a round arch'},{n:'a pointed arch'}];
/* the widest gap (stepper value) that stands: [thin walls, thick walls] */
var HOLDS=[[1,1],[2,3],[3,4]];
var FLOOR=292,TOP=190;

NEXT.episode({
  id:'w2-arch',title:'The Stone in the Middle',world:'w2',room:'2.6',age:'8+',scene:'saraiYard',guest:'rubina',
  concepts:['arch-alike','arch-many'],words:['arch','inventor'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{nilofar:'archPage'},say:'A clear, cold morning at Kahani Sarai, the old inn. Nilofar Khanum (“Khanum” is a polite word for a lady) stands in the yard with a copy of page six.'},
    {who:'nilofar',face:'happy',holds:{nilofar:'archPage'},say:'Look at our doors. Page six is one of them. Somebody drew each stone, and gave each one a number.'},
    {who:'shahmir',face:'think',say:'There is no mud between the stones. And one stone in the middle is painted orange. Why does the middle one get a colour?'},
    {who:'zimal',face:'worry',say:'If there is no mud, why does it not fall on our heads?'},
    {who:'mirchi',face:'wow',say:'I am going to stand over here now. Far away. No reason. Meh-eh!'},
    {who:'rubina',face:'happy',say:'“Apa”, they call me, big sister, so I will be brave. I have walked under these doors all week. My stuck pages are nearly dry, by the way.'},
    {who:'nilofar',face:'smug',say:'While we wait, let us build one. A small one, in the toy yard. Grown-ups build the real ones.'},
    {who:'shahmir',face:'happy',say:'Riddle: We all want to fall down. So we lean on each other, and nobody can. What are we?'}
  ],
  predict:{q:'Stone arches were built in many far-off lands. What does that prove?',c:'arch-alike',truth:'more',opts:[
    {k:'copy',label:'They all copied one builder',icon:ART.prop('roundArch'),m:'arch-copied'},
    {k:'more',label:'Nothing yet: we need more clues',icon:ART.prop('keyStone')}]},
  toyTip:'Choose a shape, a gap and the side walls. Then take the wooden frame away. Try three, and find one that stands.',
  toy:function(api){
    var S=api.state;
    S.s=1;S.g=2;S.w=1;S.mode='';S.k=0;S.res=null;S.best=[0,0,0];S.tried={};S.ok=false;S.done=false;
    function clear(){S.mode='';S.k=0;S.res=null;}
    api.stepper('Shape',1,3,1,function(v){S.s=v;clear();});
    api.stepper('Gap',1,4,2,function(v){S.g=v;clear();});
    api.stepper('Side walls',1,2,1,function(v){S.w=v;clear();});
    api.button('Take the frame away ▶',function(){
      if(S.mode==='go')return;
      S.mode='go';S.k=0;S.res=null;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      if(S.mode!=='go')return;
      S.k+=dt;if(S.k<1.3)return;
      var ok=S.g<=HOLDS[S.s-1][S.w-1];
      S.mode='';S.k=1.3;S.res={ok:ok};S.tried[S.s+'-'+S.g+'-'+S.w]=true;
      if(ok){S.ok=true;S.best[S.s-1]=Math.max(S.best[S.s-1],S.g*2);}
      api.say(ok?(S.s===1?'It stands! A short flat stone is strong enough.':'It stands! The stones lean on each other.'):S.s===1?'Crack! A long flat stone breaks in the middle.':'The stones pushed the side walls apart. It is down.');
      if(!S.done&&S.ok&&Object.keys(S.tried).length>=3){S.done=true;api.ran({doors:Object.keys(S.tried).length});}
    });
    api.onDraw(function(){
      MK.bg('road');
      var half=22+S.g*17,wall=S.w===1?18:40,i,cx=176,n=9;
      var bad=S.mode==='go'?!(S.g<=HOLDS[S.s-1][S.w-1]):!!(S.res&&!S.res.ok);
      var drop=bad?clamp((S.k-.6)/.7,0,1):0,lean=bad&&S.s>1?drop*.13:0,frame=S.mode==='go'?1-clamp(S.k/.5,0,1):S.res?0:1;
      txt(SHAPES[S.s-1].n+' over '+S.g*2+' steps',cx,28,18,'#17395c','center','800');
      ctx.fillStyle='#cdbb86';ctx.fillRect(0,FLOOR,352,48);line2(0,FLOOR,352,FLOOR,'#94784a',4);
      /* side walls */
      [-1,1].forEach(function(d){
        ctx.save();ctx.translate(cx+d*(half+(d>0?wall:wall)),FLOOR);ctx.rotate(d*lean);
        ctx.fillStyle='#dcc39c';ctx.strokeStyle='#7d6040';ctx.lineWidth=2.4;
        var x0=d>0?-wall:0,h=FLOOR-TOP;ctx.fillRect(x0,-h,wall,h);ctx.strokeRect(x0,-h,wall,h);
        for(i=1;i<5;i++)line2(x0,-h+i*h/5,x0+wall,-h+i*h/5,'#a88a60',2);
        ctx.restore();
      });
      /* the wooden frame under the stones */
      if(frame>0){
        ctx.save();ctx.globalAlpha=frame;
        line2(cx-half+6,FLOOR,cx-half+6,TOP+4,'#a8683a',6);line2(cx+half-6,FLOOR,cx+half-6,TOP+4,'#a8683a',6);line2(cx-half+6,TOP+6,cx+half-6,TOP+6,'#a8683a',7);
        if(S.s>1){line2(cx,TOP+6,cx,TOP-half*(S.s===3?1.36:.94),'#a8683a',6);line2(cx-half*.6,TOP+6,cx,TOP-half*.55,'#a8683a',5);line2(cx+half*.6,TOP+6,cx,TOP-half*.55,'#a8683a',5);}
        ctx.restore();
      }
      if(S.s===1){
        ctx.save();ctx.translate(cx,TOP-11);
        [-1,1].forEach(function(d){ctx.save();ctx.translate(d*(half+10),0);ctx.rotate(-d*drop*.55);ctx.fillStyle='#cdb08a';ctx.strokeStyle='#7d6040';ctx.lineWidth=2.6;var w=half+10;ctx.fillRect(d>0?-w:0,-10,w,21);ctx.strokeRect(d>0?-w:0,-10,w,21);ctx.restore();});
        if(!drop){ctx.fillStyle='#cdb08a';ctx.fillRect(-4,-8.6,8,18.4);}
        ctx.restore();
      }else{
        var mid=Math.PI/2,pointed=S.s===3;
        for(i=0;i<n;i++){
          var a0=Math.PI-i*Math.PI/n,a1=Math.PI-(i+1)*Math.PI/n,mx=0,my=0;
          var P=(i===4?[[a0,0],[a0,20],[mid,20],[a1,20],[a1,0],[mid,0]]:[[a0,0],[a0,20],[a1,20],[a1,0]]).map(function(q){var z=MK.arch(q[0],half,q[1],pointed);return [z[0],-z[1]];});
          P.forEach(function(p){mx+=p[0]/P.length;my+=p[1]/P.length;});
          var fall=drop*drop*(FLOOR-12-(TOP+my)-(i%3)*12),tw=drop*((i*37)%7-3)*.35;
          ctx.save();ctx.translate(cx+mx*(1-drop*.25),TOP+my+Math.max(0,fall));ctx.rotate(tw);
          ctx.beginPath();P.forEach(function(p,j){var x=p[0]-mx,y=p[1]-my;if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.closePath();
          ctx.fillStyle=i===4?'#e4884a':'#dcc39c';ctx.fill();ctx.strokeStyle='#7d6040';ctx.lineWidth=2.4;ctx.lineJoin='round';ctx.stroke();ctx.restore();
        }
      }
      txt((S.w===1?'thin':'thick')+' side walls',cx,322,17,'#4a3015','center','700');
      /* the board on the right */
      panel(358,8,154,128,'#fffdf6',S.res?(S.res.ok?'#1f7a3a':'#b5301c'):'#c9b995');
      if(S.res){
        if(S.res.ok)MK.tick(435,38,13);else MK.cross(435,36,11);
        txt(S.res.ok?'It stands!':'It fell!',435,78,21,S.res.ok?'#1f6b32':'#8a2a12','center','800');
        txt(S.res.ok?(S.g===4?'The widest gap!':'Try it wider.'):S.s===1?'The stone broke.':'Walls pushed out.',435,108,17,'#46647f','center','700');
      }else{
        txt(S.mode==='go'?'Careful...':'Will it stand',435,62,18,'#46647f','center','700');
        if(S.mode!=='go')txt('on its own?',435,88,18,'#46647f','center','700');
      }
      txt('Widest so far',435,164,17,'#7a4300','center','800');
      ['flatStone','roundArch','pointArch'].forEach(function(p,j){
        var y=196+j*42;
        MK.pic(p,388,y,38);
        txt(S.best[j]?S.best[j]+' steps':'?',S.best[j]?416:440,y+7,18,S.best[j]?'#1f6b32':'#8a7a5a','left','800');
      });
      MK.note('pretend numbers');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='more'?'You asked for more clues. Good detective! ':'You said they all copied. That can happen, but it is not the only way. ')+'Stones behave the same in every land. So two builders can find the same answer and never meet.';}},
    {who:'nilofar',face:'think',say:'In an {{arch}}, each stone wants to fall. It pushes the next one, down and sideways, into the walls. Until the last stone is in, a wooden frame must hold it.'},
    {who:'shahmir',face:'happy',say:'We lean on each other, so nobody can fall. My riddle was the stones!'},
    {who:'nilofar',face:'happy',say:'Arches were built in Iraq thousands of years ago. The Romans built huge numbers. Old pointed ones are found in Syria, Iraq, Egypt and Cyprus. Later they were used in tall buildings in many parts of Europe.'},
    {who:'nilofar',face:'think',say:'Did the pointed arch travel to Europe, or did builders there work it out? Some historians say one and some say the other. It may be a bit of both.'},
    {who:'nilofar',face:'happy',say:'And in Mexico and Central America the Maya built stepped arches, where each stone sticks out a little past the one below. As far as we know, no builder from Asia or Europe had shown them how.'},
    {who:'rubina',face:'cheer',scene:'bookRoom',holds:{rubina:'stuckPages'},say:'Everybody inside! Quickly! No, slowly! The patient has opened its eyes. The two pages have come apart!'},
    {who:'shahmir',face:'wow',scene:'bookRoom',holds:{shahmir:'sixMarks'},say:'“Take an idea. Leave an idea.” That is the first line. Under it there are six little drawings: a leaf, a ring, a compass, a drop, a ladle and a doorway. In six different inks!'},
    {who:'zimal',face:'cheer',scene:'bookRoom',holds:{shahmir:'sixMarks'},say:'Six pages, six inks, six people! That is why the paper and the numbers kept changing, and the tree grew. Nobody wrote the book. EVERYBODY wrote the book!'},
    {who:'nilofar',face:'happy',scene:'bookRoom',say:'Travellers stopped here for a night, over many years. Each one took an idea and left one. Paper, numbers, maps and clocks were made in just the same way.'},
    {who:'shahmir',face:'think',scene:'bookRoom',say:'So who was the first {{inventor}} of the book? There is no name. I will write: “We do not know.” It is not a hole in my list. It is an answer.'}
  ],
  why:[
    {q:'But WHY does the middle stone get a colour?',a:'It is usually the last one in. Until then the arch cannot stand alone. But all the stones matter: take out any one, and it falls.'},
    {q:'How can we tell if an idea travelled?',a:'Look for more clues: letters, traders, the same names, or places in between where it also turns up. Old paper, for example, has been found in many places between China and Europe.'},
    {q:'Does nobody deserve to be thanked, then?',a:'Many people do! Some names we know, such as Cai Lun and al-Jazari. Many we do not. We can thank them too.'},
    {q:'Could we ever find out who began the book?',a:'Perhaps. A new clue might turn up, such as a letter or a guest’s name. Until then the honest answer is that nobody knows.'}
  ],
  turn:[
    {type:'teach',c:'arch-many',q:'Mirchi asks: “So who invented the arch? Give me one name.” What do you tell her?',opts:[{t:'There must be just one, so look for the name',m:'arch-first'},{t:'Say “a Roman”, as any name will do',m:'arch-guess'},'Nobody knows: many builders worked on it'],a:2,why:'Arches are thousands of years old, and many people made them better.',hint:'Was anybody there to write down a name?'},
    {type:'fill',c:'arch-alike',q:'A curved shape of stones that holds up a wall over a gap is an ___.',bank:['arch','oven',{t:'accident',m:'arch-guess'}],a:'arch',why:'The stones of an arch lean on each other.',uses:['arch'],hint:'The inn’s doors have one at the top.'},
    {type:'order',c:'arch-many',q:'Put the building of an arch in order.',items:['Build the two side walls','Put up a wooden frame','Lay the stones from both sides','Fit the last stone in the middle','Take the frame away'],why:'The frame can go only when the last stone is in.',hint:'What holds the stones before the middle one is in?'},
    {c:'arch-alike',q:'Two far-off islands use the same kind of fish trap. What is the best thing to say?',opts:['Maybe it travelled, or maybe both found it',{t:'One of the islands must have copied the other',m:'arch-copied'},{t:'Far-off islands can share nothing at all',m:'arch-never'}],a:0,why:'Being alike is a clue. You need more clues to choose.',hint:'Do fish behave the same on both islands?'},
    {c:'arch-many',q:'A book says: “We do not know the inventor of soap.” Is that a bad book?',opts:[{t:'Yes, it should give us its best name',m:'arch-guess'},'No, it is honest about what is not known',{t:'Yes, as each thing has just one known maker',m:'arch-first'}],a:1,why:'“We do not know” is a true and useful answer.',uses:['inventor'],hint:'Would a made-up name be better?'},
    {type:'num',c:'arch-many',hard:true,q:'An arch has 6 stones on the left, 6 on the right and 1 in the middle. How many stones is that?',a:13,unit:'stones',min:0,max:30,step:1,why:'6 and 6 make 12, and the middle one makes 13.',hint:'Do not forget the one in the middle.'},
    {c:'arch-alike',transfer:true,q:'You and a new friend both fold your socks into balls. You had never met before. What happened?',opts:[{t:'One of you must have copied the other',m:'arch-copied'},{t:'Nothing, as people never share ideas',m:'arch-never'},'You may both have found a handy way'],a:2,why:'The same small problem can lead two people to the same answer.',hint:'What problem do both of you have with socks?'}
  ],
  more:[
    {c:'arch-alike',q:'Two old lands both had round clay pots. How could you find out if the idea travelled?',opts:['Look for traders or pots in between',{t:'No need, as looking alike means copied',m:'arch-copied'},{t:'No need, as far lands never met',m:'arch-never'}],a:0,why:'Finds along the way would be a stronger clue.'},
    {c:'arch-alike',q:'People in many lands made boats with a pointed front. What is a good reason?',opts:[{t:'They all copied the very same boat',m:'arch-copied'},'Water pushes on boats alike everywhere',{t:'It is just chance, as ideas stay at home',m:'arch-never'}],a:1,why:'The same problem can lead to the same answer.'},
    {c:'arch-many',q:'Who invented the bicycle that we ride today?',opts:[{t:'One person, on one day, all alone',m:'arch-first'},{t:'Any name will do if nobody checks',m:'arch-guess'},'Many people, each adding something'],a:2,why:'Pedals, chains and air-filled tyres came from different makers.'},
    {c:'arch-many',q:'You are writing about an old tool. Nobody knows who made the first one. What should you write?',opts:['“We do not know who made the first one.”',{t:'The name of somebody who sounds right',m:'arch-guess'},{t:'Nothing, until the one maker is found',m:'arch-first'}],a:0,why:'Say what is known, and say what is not.'}
  ],
  recall:[
    {c:'heal-test',q:'A friend says a green scarf stops headaches. Hers went away in an hour. What do you say?',opts:[{t:'It worked, since the headache went',m:'heal-after'},'It might have gone without the scarf',{t:'It works if somebody very famous says so',m:'heal-famous'}],a:1,why:'Compare with no scarf before you believe it.',hint:'What do many headaches do in an hour?'},
    {c:'clock-mix',q:'Long ago al-Jazari built a clock shaped like an elephant. What went into it?',opts:['Older ideas from many lands, joined up',{t:'New ideas only, with nothing borrowed',m:'clock-scratch'},{t:'Stolen ideas, so it does not count',m:'clock-cheat'}],a:0,why:'He joined older ideas and added his own.',hint:'Where did the sinking bowl come from?'},
    {c:'heal-pass',q:'Some books were first written 2,000 years ago. Why can we still read them?',opts:[{t:'Anything written down lasts by itself',m:'heal-lost'},{t:'They were copied without being read',m:'heal-plain'},'People copied and translated them'],a:2,why:'Knowledge lasts when people copy it, translate it and check it.',hint:'What happens to old paper that is left alone?'}
  ],
  gadget:{id:'keyStone',name:'Middle Stone',line:'It gets the paint, but it stands because all the others push. Remember the others.'},
  next:{beats:[
    {who:'nilofar',face:'smug',scene:'bookRoom',holds:{nilofar:'bookOpen'},say:'You solved the Case of the Book With No Author. And there is one clean page left. You know the rule.'},
    {who:'shahmir',face:'happy',scene:'bookRoom',holds:{shahmir:'bookOpen'},say:'“Page seven. Ask two things. What can we see? And what are we guessing?” That is our idea. We leave it here.'},
    {who:'zimal',face:'cheer',scene:'bookRoom',say:'And I drew our mark! It is a magnifying glass with horns! What would YOU leave on the page?'},
    {who:'rubina',face:'happy',scene:'bookRoom',holds:{rubina:'oldBook'},say:'The patient is well again. Back to the shelf, my dear. Somebody will need you one day.'},
    {who:'mirchi',face:'smug',scene:'bookRoom',say:'I left my idea too. It is a small bite, in the corner. You are welcome. Meh-eh!'}
  ],teaser:'The case is closed.'}
});
})();
