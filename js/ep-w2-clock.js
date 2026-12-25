/* World 2, chapter 4 (2.4): The Elephant That Told the Time. Canvas toy: build a clock from old ideas and see where it works.
   Clue 4: page 4 says its maker knew the bowl from a home far away, and took the numbers from page 2. */
(function(){
PL.word({id:'waterclock',w:'water clock',say:'WAW-ter klok',room:'2.4',mean:'A clock that tells the time by water running in or out.',ex:'The water clock dripped all through the night.'});
PL.word({id:'combine',w:'combine',say:'kum-BINE',room:'2.4',mean:'To put things together to make one thing.',ex:'Combine flour and water to make dough.'});

NEXT.concept({id:'clock-limit',name:'Problems start new ideas',world:'w2',room:'2.4',sum:'Each way of telling the time works in some places and fails in others, so people looked for new ways.',dinner:'What little problem at home needs a clever idea?',home:'With a grown-up, tell the time by a shadow. Mark where a stick’s shadow falls, and look again after an hour.'});
NEXT.concept({id:'clock-mix',name:'New inventions join old ideas',world:'w2',room:'2.4',sum:'Many inventions put together older ideas, often from different places, and add something new.',dinner:'Which two things could we join to make a useful new one?',home:'Ask a grown-up to make a tiny hole in a yoghurt pot. Put a few coins inside, beside the hole, and float it in a deep bowl of water. Count how long it takes to sink.'});

NEXT.misc({id:'clock-best',c:'clock-limit',kid:'There is no best clock for everywhere. Ask where and when it will be used.',parent:'Children may think one kind of clock is best in every place.',talk:'Ask: what good is a sundial at bedtime?'});
NEXT.misc({id:'clock-silly',c:'clock-limit',kid:'People long ago were just as clever as we are. They had other tools.',parent:'Children may think people long ago were not clever.',talk:'Ask: could you build a clock with just a bowl and some water?'});
NEXT.misc({id:'clock-scratch',c:'clock-mix',kid:'Inventors look at older ideas and join them in a new way.',parent:'Children may think an inventor starts from nothing.',talk:'Ask: what older ideas are inside a bicycle?'});
NEXT.misc({id:'clock-cheat',c:'clock-mix',kid:'Using an older idea is not cheating. Say where you learnt it, and add your own.',parent:'Children may think using an older idea is cheating.',talk:'Ask: does a cook have to invent flour?'});

var RUN=[{n:'sunlight',pic:'sundial'},{n:'water',pic:'waterClock'},{n:'a falling weight',pic:'weightClock'}];
var TELL=[{n:'a pointer',pic:'pointerHand'},{n:'a bell',pic:'bellBig'}];
var WHEN=['a sunny day','a cloudy day','a dark night','a freezing night'];
function tryClock(r,t,w){
  if(r===1&&t===2)return {ok:false,why:'A shadow is too weak to ring a bell.'};
  if(r===1&&w!==1)return {ok:false,why:'No sunshine, so there is no shadow.'};
  if(r===2&&w===4)return {ok:false,why:'The water has turned to ice.'};
  if(t===1&&w>=3)return {ok:false,why:'It runs, but it is too dark to see.'};
  return {ok:true,why:t===2?(w>=3?'Ding! You can hear it in the dark.':'Ding! Everybody hears it.'):'Everybody can see the time.'};
}

NEXT.episode({
  id:'w2-clock',title:'The Elephant That Told the Time',world:'w2',room:'2.4',age:'8+',scene:'bookRoom',
  concepts:['clock-limit','clock-mix'],words:['waterclock','combine'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{zimal:'bowlPage'},say:'Evening in the reading room of Kahani Sarai, the old inn. The rain is back, and then the lights go out. Nilofar Khanum (“Khanum” is a polite word for a lady) finds a lamp.'},
    {who:'zimal',face:'worry',say:'My clock has stopped too. How will we know when it is supper time?'},
    {who:'mirchi',face:'smug',say:'It is always supper time. Next question. Meh-eh!'},
    {who:'shahmir',face:'think',holds:{shahmir:'bowlPage'},say:'Page four! A bowl with a tiny hole, for floating in water. Next to it is a bell. There are some words and numbers too, but they are too tiny for me.'},
    {who:'nilofar',face:'happy',say:'Let us try it. Shahmir, count. The water comes in through the hole... slowly... and down it goes.'},
    {who:'shahmir',face:'wow',say:'It sank after 300 counts. And again after 300. The same each time. It is a clock! Somebody put a hole in a bowl on purpose!'},
    {who:'nilofar',face:'smug',say:'The Sun can help us tell the time too. But where is the Sun tonight?'},
    {who:'shahmir',face:'happy',say:'Riddle: I go to bed when the Sun does. I am long at breakfast and short at lunch. What am I?'}
  ],
  predict:{q:'Which old clock would work best everywhere, by day and by night?',c:'clock-limit',truth:'none',opts:[
    {k:'sun',label:'The shadow clock',icon:ART.prop('sundial'),m:'clock-best'},
    {k:'water',label:'The water clock',icon:ART.prop('waterClock'),m:'clock-best'},
    {k:'none',label:'It depends where and when',icon:ART.prop('bellBig')}]},
  toyTip:'Choose what makes the clock run, how it tells you, and when you need it. Try three clocks. Can you build one for a freezing night?',
  toy:function(api){
    var S=api.state;
    S.r=2;S.t=1;S.w=3;S.mode='';S.k=0;S.res=null;S.tried={};S.good={};S.ok=false;S.done=false;S.time=0;
    function clear(){S.mode='';S.k=0;S.res=null;}
    api.stepper('Runs on',1,3,2,function(v){S.r=v;clear();});
    api.stepper('Tells you by',1,2,1,function(v){S.t=v;clear();});
    api.stepper('When',1,4,3,function(v){S.w=v;clear();});
    api.button('Try the clock ▶',function(){
      if(S.mode==='go')return;
      S.mode='go';S.k=0;S.res=null;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      S.time+=dt;
      if(S.mode!=='go')return;
      S.k+=dt;if(S.k<1.2)return;
      S.mode='';S.res=tryClock(S.r,S.t,S.w);S.tried[S.r+'-'+S.t+'-'+S.w]=true;
      if(S.res.ok){S.ok=true;S.good[S.w]=true;if(S.t===2&&window.SFX&&SFX.ding)SFX.ding();}
      api.say(S.res.ok?'It works! Will it work at another time too?':'Not this time. Change one part and try again.');
      if(!S.done&&S.ok&&Object.keys(S.tried).length>=3){S.done=true;api.ran({clocks:Object.keys(S.tried).length});}
    });
    api.onDraw(function(){
      var w=S.w,i,g=ctx.createLinearGradient(0,0,0,340),c=[['#a9dcf6','#fdf3d2'],['#b4bec8','#e2e4de'],['#141c46','#3d4280'],['#1a2a58','#7f9cc4']][w-1],dark=w>=3,ink=dark?'#fff':'#17395c';
      g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.fillRect(0,0,520,340);
      if(w===1){circ(468,46,24,'#ffd166','#e0a030',3);}
      if(w===2){cloud(420,44,1.3);cloud(70,58,1.1);}
      if(dark){for(i=0;i<14;i++)dot((i*83+30)%510,(i*37+14)%120+34,1.8,'#fff');circ(472,54,17,'#fff3c4');}
      if(w===4){for(i=0;i<16;i++)dot((i*61+20)%510,((i*47+S.time*18)%230)+40,3,'#eaf4ff');}
      txt('On '+WHEN[w-1],260,28,21,ink,'center','800');
      panel(20,44,218,172,'#fffdf6','#a8683a');panel(282,44,218,172,'#fffdf6','#a8683a');
      txt('It runs on',129,66,17,'#46647f','center','700');txt(RUN[S.r-1].n,129,206,18,'#17395c','center','800');
      txt('It tells you by',391,66,17,'#46647f','center','700');txt(TELL[S.t-1].n,391,206,18,'#17395c','center','800');
      MK.pic(RUN[S.r-1].pic,129,130,108);
      var sw=S.mode==='go'||(S.res&&S.res.ok)?Math.sin(S.time*9)*(S.t===2&&S.r!==1?.16:0):0;
      ctx.save();ctx.translate(391,86);ctx.rotate(sw);MK.pic(TELL[S.t-1].pic,0,44,102);ctx.restore();
      arrow(242,130,278,130,dark?'#ffd98a':'#8a5a2a',5);
      if(S.r===2&&S.w===4){ctx.fillStyle='rgba(214,236,250,.72)';rr2(72,76,114,112,14);ctx.fill();txt('ice',129,138,24,'#2f5f8a','center','800');}
      panel(20,226,480,42,'#fffdf6',S.res?(S.res.ok?'#1f7a3a':'#b5301c'):'#c9b995');
      if(S.res){if(S.res.ok)MK.tick(46,247,10);else MK.cross(46,247,8);}
      txt(S.res?S.res.why:S.mode==='go'?'Tick... drip... wait...':'Will this clock work?',S.res?70:260,253,18,S.res?(S.res.ok?'#1f6b32':'#8a2a12'):'#46647f',S.res?'left':'center','800');
      txt('You have a clock for',260,290,17,ink,'center','800');
      ['sunny','cloudy','dark','freezing'].forEach(function(n,j){
        var x=20+j*122;panel(x,300,114,32,S.good[j+1]?'#e4f3e4':'#fffdf6',j===w-1?'#c4442e':'#c9b995');
        txt(n,x+36+(n.length>6?4:0),322,17,'#17395c','center','700');
        if(S.good[j+1])MK.tick(x+96,316,8);else txt('?',x+96,322,18,'#8a7a5a','center','800');
      });
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='none'?'You said it depends. That is just what a clockmaker would say! ':'You chose the '+(E.pred==='sun'?'shadow clock. It is lovely in sunshine, and no use at night. ':'water clock. It is good in the dark, until it freezes. '))+'The shadow clock and the water clock each fail somewhere.';}},
    {who:'nilofar',face:'think',say:'Shadow clocks and water clocks were both used in Egypt about 3,500 years ago. A {{waterclock}} could go on in the dark, when a shadow could not.'},
    {who:'shahmir',face:'happy',say:'My riddle was a shadow. And a bowl that sinks was a clock in India. Our page four is not silly at all.'},
    {who:'nilofar',face:'happy',scene:'clockTown',say:'Shut your eyes. Picture a tall tower at night in China, more than 900 years ago. Water turned a great wheel, and 133 little figures came out to show and sound the hours. Su Song wrote a book about it.'},
    {who:'nilofar',face:'think',scene:'clockTown',say:'In cold winters water froze and clocks went wrong. So another Chinese clockmaker had used mercury, a runny metal that does not freeze so easily. It is poisonous, so nobody should copy that.'},
    {who:'nilofar',face:'happy',holds:{nilofar:'elephantClock'},say:'And al-Jazari, in Türkiye today, finished his book of machines in 1206. In it is a clock as an elephant! Inside sat a bowl with a hole, an idea from India. It sank every half hour.'},
    {who:'zimal',face:'wow',holds:{nilofar:'elephantClock'},say:'The Great Ticking Elephant! It had dragons too! And it banged a drum!'},
    {who:'nilofar',face:'happy',say:'He did not start from nothing. He could {{combine}} ideas: a bowl from India, water tricks from the Greeks, dragons as in China. Then he added much of his own.'},
    {who:'shahmir',face:'think',say:'Later, clocks in Europe ran on falling weights. Weights do not freeze! But somebody had to wind them up again, and nobody could carry a tower. So people went on looking.'},
    {who:'mirchi',face:'happy',say:'I am also a clock. I shout at breakfast, lunch and supper. I do not freeze. Meh-eh!'}
  ],
  why:[
    {q:'But WHY did people need to know the time at night?',a:'For many jobs. Guards changed places through the night, sky watchers timed the stars, and a traveller might want to start before dawn.'},
    {q:'Is it fair to use somebody else’s idea?',a:'Yes, if you say where you learnt it, and add something of your own. Nearly every clock in this story uses an older idea.'},
    {q:'Were old clocks as exact as ours?',a:'No. They drifted, and had to be put right. For most jobs then, that was good enough.'},
    {q:'Who invented the clock?',a:'There is no one answer. Shadows, bowls, wheels, bells and weights came from many people in many lands.'}
  ],
  turn:[
    {type:'teach',c:'clock-mix',q:'Mirchi asks: “He took the bowl from India. So did he cheat?” What do you tell her?',opts:['No, he joined old ideas and added new ones',{t:'Yes, as real inventors must start from nothing',m:'clock-scratch'},{t:'Yes, as each idea belongs to one person',m:'clock-cheat'}],a:0,why:'Most inventions are built from older ideas.',hint:'Does a cook have to invent flour?'},
    {type:'fill',c:'clock-mix',q:'A cook puts eggs and flour together to make one dough. The cook has to ___ them.',bank:['forget',{t:'copy',m:'clock-cheat'},'combine'],a:'combine',why:'To combine is to put things together to make one thing.',uses:['combine'],hint:'It means to join together.'},
    {type:'order',c:'clock-limit',q:'Each clock was a problem for somebody. Put this story in order.',items:['A shadow clock is no use after dark','People let water drip to count the hours','In a hard winter the water freezes','A falling weight drives the clock instead'],why:'Dark, then water, then ice, then weights: each problem needs a new idea. In real life the old kinds were used side by side.',uses:['waterclock'],hint:'Start with the clock that needs the Sun.'},
    {c:'clock-limit',q:'A guard works on dark nights in a warm land. Which clock helps the most?',opts:[{t:'A shadow clock, the best one of all',m:'clock-best'},'A water clock that rings a small bell',{t:'None, as people then knew nothing of clocks',m:'clock-silly'}],a:1,why:'Water runs in the dark, it will not freeze there, and a bell can be heard.',hint:'What can the guard not see?'},
    {c:'clock-limit',q:'A friend says: “They used bowls of water. They cannot have been very clever.” What is the best answer?',opts:[{t:'Right, clever people have real clocks',m:'clock-silly'},{t:'Right, water is the worst sort of clock',m:'clock-best'},'It is clever to make a clock from a bowl'],a:2,why:'They solved a hard problem with the things they had.',hint:'Could you do it, with no clock to copy?'},
    {type:'num',c:'clock-limit',hard:true,q:'A bowl takes half an hour to sink. Then it is lifted and floated again at once. How many times does it sink in 3 hours?',a:6,unit:'times',min:0,max:12,step:1,why:'It sinks twice in each hour, and 3 lots of 2 make 6.',hint:'How many times does it sink in one hour?'},
    {c:'clock-mix',transfer:true,q:'A girl puts a wheel, an old box and a rope together. Now she has a new kind of cart for wood. Is it an invention?',opts:[{t:'No, because the wheel is an old idea',m:'clock-cheat'},'Yes, she joined old things in a new way',{t:'No, she would have to start from nothing',m:'clock-scratch'}],a:1,why:'New things are often old things joined in a new way.',hint:'Who thought of putting those three together?'}
  ],
  more:[
    {c:'clock-limit',q:'Why did people go on looking for new kinds of clock?',opts:['Each kind failed at some time or place',{t:'Their old clocks were made by fools',m:'clock-silly'},{t:'One kind was perfect, so all wanted it',m:'clock-best'}],a:0,why:'A problem with one kind pushed people to try another.'},
    {c:'clock-limit',q:'A shadow clock stands in a sunny yard. When is it no use?',opts:[{t:'Never, as it is the best clock',m:'clock-best'},{t:'All day long, as old things are silly',m:'clock-silly'},'After sunset and under thick cloud'],a:2,why:'It needs sunshine to make a shadow.'},
    {c:'clock-mix',q:'What do most new inventions have in common?',opts:[{t:'They use no older ideas at all',m:'clock-scratch'},'They join older ideas in a new way',{t:'They are copies, so they are cheating',m:'clock-cheat'}],a:1,why:'Inventors build on what others found.'},
    {c:'clock-mix',q:'You make a lamp from a jar, using an idea your cousin showed you. What is fair?',opts:['Say who showed you, and add your own touch',{t:'Hide it, because using an idea is cheating',m:'clock-cheat'},{t:'Throw it away and begin with no ideas at all',m:'clock-scratch'}],a:0,why:'Using ideas is fine when you say where they came from.'}
  ],
  recall:[
    {c:'map-join',q:'You want to know how a market looked fifty years ago. Who should you ask?',opts:[{t:'One person, as one memory is plenty',m:'map-alone'},'Several people, and then compare them',{t:'Anyone, and believe all that is said',m:'map-all'}],a:1,why:'Join many reports and look where they do not agree.',hint:'Can one person see and remember everything?'},
    {c:'map-view',q:'A plan of a ship has the front pointing to the left. Another has it pointing up. Which is right?',opts:['Both can be right, just turned',{t:'The one pointing up, like north',m:'map-north'},{t:'Neither, as a turned plan is wrong',m:'map-wrong'}],a:0,why:'Turning a plan does not move anything on the ship.',hint:'Does the ship change when you turn the paper?'},
    {c:'zero-path',q:'About how long did our digits take to get from India to most of Europe?',opts:[{t:'A few weeks, as it was a good idea',m:'zero-quick'},{t:'No time, as they began with the Arabs',m:'zero-name'},'Many hundreds of years, land by land'],a:2,why:'The digits spread slowly, from land to land.',hint:'Was the journey quick?'}
  ],
  gadget:{id:'dripBowl',name:'Sinking Bowl',line:'When something fails, ask when and where. The next good idea may be hiding there.'},
  next:{beats:[
    {who:'narrator',say:'The lights come back. Nilofar Khanum has a friend on the telephone who can read the tiny writing on page four. She writes down what he says.'},
    {who:'nilofar',face:'think',holds:{nilofar:'bowlPage'},say:'It says: “The bowl I knew from my home, far away. The numbers I took from page two.”'},
    {who:'shahmir',face:'wow',say:'Far away! So this one was a traveller. It was not somebody who had lived here for years and years.'},
    {who:'zimal',face:'think',say:'And they had read page two! You do not say “I took it from page two” if you wrote page two. Do you?'},
    {who:'mirchi',face:'wow',holds:{zimal:'crossedPage'},say:'Look at page five! Somebody has scribbled all over it! For once it was not me. Meh-eh!'}
  ],teaser:'Coming next: The Famous Book Was Wrong'}
});
})();
