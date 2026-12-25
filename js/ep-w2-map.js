/* World 2, chapter 3 (2.3): The Map That Was Upside Down. Canvas toy: add six travellers' reports to one map and turn it round. Two of three agree about the lake.
   Clue 3: on page 3 the mulberry tree is shorter than the well; on page 6 it is taller than the roof. So years went by. */
(function(){
PL.word({id:'mapmaker',w:'mapmaker',say:'MAP-may-ker',room:'2.3',mean:'A person who makes maps.',ex:'The mapmaker drew every bridge.'});
PL.word({id:'report',w:'report',say:'ree-PORT',room:'2.3',mean:'What somebody tells about a thing they have seen.',ex:'The sailor gave a report of the harbour.'});

NEXT.concept({id:'map-view',name:'Somebody chose the top',world:'w2',room:'2.3',sum:'The person who makes a map chooses what goes at the top. No side is the right way up.',dinner:'If we drew a map of our street, what would we put at the top, and why?',home:'With a grown-up, draw a map of one room. Turn it round. Does it still show where things are?'});
NEXT.concept({id:'map-join',name:'Many reports make one map',world:'w2',room:'2.3',sum:'A good map joins many people’s reports, and checks the places where they do not agree.',dinner:'Which of us knows which part of our town best?',home:'With a grown-up, each draw the way to a shop from memory. Put the drawings together. Where do they differ?'});

NEXT.misc({id:'map-north',c:'map-view',kid:'North at the top is a habit. Many old maps put south or east there.',parent:'Children may think north has always been at the top of maps.',talk:'Ask: who decided what goes at the top?'});
NEXT.misc({id:'map-wrong',c:'map-view',kid:'Turn the map, and everything is still in the same place next to everything else.',parent:'Children may think a map turned round is a wrong map.',talk:'Ask: if we turn the paper, does the river move?'});
NEXT.misc({id:'map-alone',c:'map-join',kid:'One person sees only a part. A big map needs many travellers.',parent:'Children may think one traveller could see enough to map everything.',talk:'Ask: could one person walk every road in our country?'});
NEXT.misc({id:'map-all',c:'map-join',kid:'Do not draw all you are told. Where reports do not agree, ask again.',parent:'Children may think a mapmaker should put in everything they are told.',talk:'Ask: what if two people put the same lake in two places?'});

/* the land, with north at the top: x to the east, y to the south, both from -1 to 1 */
var PLACES={
  city:{n:'city',pic:'cityGate',x:-.04,y:0,s:42},
  bridge:{n:'bridge',x:.6,y:.36},
  harbour:{n:'harbour',pic:'reedBoat',x:-.24,y:.86,s:36},
  hills:{n:'hills',pic:'mountain',x:-.1,y:-.82,s:44},
  palms:{n:'palms',x:-.8,y:.42},
  lakeW:{n:'lake',x:-.78,y:-.36},
  lakeE:{n:'lake',x:.8,y:-.36}
};
var FOLK=[
  {n:'Hana',col:'#c9746a',says:'“A city, a river and a bridge.”',p:['city','bridge']},
  {n:'Bashir',col:'#5f8f5f',says:'“A harbour in the far south.”',p:['harbour']},
  {n:'Chen',col:'#7a5a9c',says:'“Hills. And a lake in the west.”',p:['hills'],lake:'W'},
  {n:'Dalia',col:'#b07a2f',says:'“Palm trees in the west.”',p:['palms']},
  {n:'Emre',col:'#3f7fa4',says:'“Hills. And a lake in the east.”',p:['hills'],lake:'E'},
  {n:'Farida',col:'#a8487a',says:'“A harbour. A lake in the east.”',p:['harbour'],lake:'E'}
];
var TOPS=['north','east','south','west'];
var CX=360,CY=176,RX=104,RY=104;

NEXT.episode({
  id:'w2-map',title:'The Map That Was Upside Down',world:'w2',room:'2.3',age:'8+',scene:'saraiYard',
  concepts:['map-view','map-join'],words:['mapmaker','report'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{zimal:'innMap'},say:'The rain has stopped at Kahani Sarai, the old inn. Nilofar Khanum (“Khanum” is a polite word for a lady) is sweeping the wet yard.'},
    {who:'narrator',holds:{zimal:'innMap'},say:'Zimal has a careful copy of page three of the old book. It is a map of the inn. She turns left. She turns right. She walks into a bucket.'},
    {who:'zimal',face:'worry',holds:{zimal:'innMap'},say:'The map says the well is on this side. It is not! The stairs are wrong too. This is the Terrible Map of Total Nonsense!'},
    {who:'shahmir',face:'think',say:'Every single thing is wrong. That is odd. When I make mistakes, I get some things right by accident.'},
    {who:'nilofar',face:'smug',say:'Good. So what can we see? One little arrow at the top. And what are we guessing?'},
    {who:'shahmir',face:'wow',say:'We are guessing that the arrow points north! What if it does not?'},
    {who:'zimal',face:'cheer',holds:{zimal:'innMap'},say:'Turn it round! The well! The stairs! They all jump into place! Now we are upside down and the map is fine.'},
    {who:'mirchi',face:'happy',say:'I am often upside down. The world looks very good from there. Meh-eh!'},
    {who:'shahmir',face:'happy',say:'Riddle: I have rivers with no water, and cities with no people. You can fold me up and sit on me. What am I?'}
  ],
  predict:{q:'An old map has south at the top. Is it wrong?',c:'map-view',truth:'no',opts:[
    {k:'yes',label:'Yes, north must be at the top',icon:ART.prop('innMap'),m:'map-north'},
    {k:'no',label:'No, it is just turned',icon:ART.prop('turnMap')}]},
  toyTip:'Add what each traveller saw. Try at least three travellers, and turn the map to a different top.',
  toy:function(api){
    var S=api.state;
    S.f=3;S.top=1;S.ang=0;S.added=[];S.heard={};S.tops={};S.flash=0;S.done=false;
    function check(){if(!S.done&&Object.keys(S.heard).length>=3&&Object.keys(S.tops).length>=2){S.done=true;api.ran({travellers:Object.keys(S.heard).length});}}
    api.stepper('Traveller',1,6,3,function(v){S.f=v;});
    api.stepper('Top of the map',1,4,1,function(v){S.top=v;});
    api.button('Add the report ▶',function(){
      var i=S.f-1,F=FOLK[i],again=S.added.indexOf(i)>=0;
      if(!again)S.added.push(i);
      S.heard[i]=true;S.tops[S.top]=true;S.flash=1;if(window.SFX&&SFX.pop)SFX.pop();
      var L=lake();
      api.say(again?F.n+' has told us that already. Ask somebody else.':F.lake&&L==='both'?'Two reports, two lakes? Ask one more person before you draw it.':F.lake==='W'&&L==='E'?'Chen says west, but two people say east. We keep the lake in the east.':F.lake&&L==='E'?'Two people agree on the east. Now we can draw the lake.':'Thank you, '+F.n+'. On to the map it goes.');
      check();
    },'go big');
    api.button('Start again',function(){S.added=[];S.flash=0;});
    /* what do the reports say about the lake? */
    function lake(){
      var w=0,e=0;S.added.forEach(function(i){if(FOLK[i].lake==='W')w++;if(FOLK[i].lake==='E')e++;});
      return e>=2?'E':w&&e?'both':w?'oneW':e?'oneE':'';
    }
    api.onTick(function(dt){
      var want=(S.top-1)*Math.PI/2,d=want-S.ang;
      while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;
      S.ang+=d*Math.min(1,dt*7);if(S.flash>0)S.flash=Math.max(0,S.flash-dt);
    });
    /* a point of the land to the canvas; with east at the top the land turns a quarter to the left */
    function at(x,y){var c=Math.cos(-S.ang),s=Math.sin(-S.ang);return [CX+(x*c-y*s)*RX,CY+(x*s+y*c)*RY];}
    function has(k){return S.added.some(function(i){return FOLK[i].p.indexOf(k)>=0;});}
    function lab(s,p,dy){txt(s,p[0],p[1]+(dy||32),17,'#3a2a18','center','800');}
    function lakeAt(k,sure){
      var p=at(PLACES[k].x,PLACES[k].y);
      ctx.beginPath();ctx.ellipse(p[0],p[1],sure?25:33,sure?14:16,0,0,7);ctx.fillStyle=sure?'#6fb8dc':'#eef6fa';ctx.fill();ctx.strokeStyle='#2f79ab';ctx.lineWidth=2.4;ctx.setLineDash(sure?[]:[5,4]);ctx.stroke();ctx.setLineDash([]);
      if(sure)lab('lake',p,31);else txt('lake?',p[0],p[1]+6,17,'#17395c','center','800');
    }
    api.onDraw(function(){
      MK.bg('room');
      var F=FOLK[S.f-1],i,p,q,a,b;
      /* the traveller */
      panel(8,8,196,30,'#fffdf6',F.col);
      txt(S.f+'. '+F.n,106,30,18,'#17395c','center','800');
      MK.folk(60,150,100,F.col);
      ctx.fillStyle='#17395c';
      panel(100,56,104,90,'#fffdf6','#c9b995');
      ctx.fillStyle='#17395c';ctx.font='700 17px Quicksand, sans-serif';ctx.textAlign='left';
      wrap(F.says,108,76,94,20);
      txt('Reports: '+S.added.length+' of 6',106,184,18,'#17395c','center','800');
      for(i=0;i<6;i++){var on=S.added.indexOf(i)>=0;circ(26+i*32,206,12,on?FOLK[i].col:'#fffdf6','#8a7a5a',2);if(on)MK.tick(26+i*32,206,5);else txt(String(i+1),26+i*32,212,17,'#6b5a3a','center','700');}
      var L=lake();
      panel(8,232,196,68,L==='both'?'#fff0c8':'#fffdf6',L==='both'?'#c98a22':'#c9b995');
      txt(L==='both'?'They do not agree.':L==='E'?'Two agree: east.':L?'One report of a lake.':'No lake so far.',106,260,17,'#17395c','center','800');
      txt(L==='both'?'Ask one more!':L==='E'?'Draw it in.':L?'Is it right?':'Ask around.',106,285,17,'#46647f','center','700');
      /* the sheet */
      panel(214,8,298,324,'#f3e6c0','#94743a');
      txt(TOPS[S.top-1]+' is at the top',363,32,18,'#8a2a12','center','800');
      /* river and sea (from the reports) */
      if(has('city')){a=[[-.98,-.6],[-.5,-.28],[-.04,.16],[.6,.36],[1,.44]].map(function(z){return at(z[0],z[1]);});ctx.strokeStyle='#6fb8dc';ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();a.forEach(function(z,j){if(j)ctx.lineTo(z[0],z[1]);else ctx.moveTo(z[0],z[1]);});ctx.stroke();}
      if(has('bridge')){p=at(PLACES.bridge.x,PLACES.bridge.y);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(-S.ang+1.3);rr2(-15,-5,30,10,3);ctx.fillStyle='#a8683a';ctx.fill();ctx.strokeStyle='#6b3f20';ctx.lineWidth=2;ctx.stroke();ctx.restore();lab('bridge',p,26);}
      if(has('city')){p=at(PLACES.city.x,PLACES.city.y);MK.pic('cityGate',p[0],p[1]-6,40);lab('city',p,30);}
      if(has('hills')){p=at(PLACES.hills.x,PLACES.hills.y);MK.pic('mountain',p[0],p[1]-2,42);lab('hills',p,32);}
      if(has('harbour')){p=at(PLACES.harbour.x,PLACES.harbour.y);MK.pic('reedBoat',p[0],p[1]-4,38);lab('harbour',p,30);}
      if(has('palms')){p=at(PLACES.palms.x,PLACES.palms.y);[-12,0,12].forEach(function(z){line2(p[0]+z,p[1]+8,p[0]+z,p[1]-6,'#8a5a2a',4);circ(p[0]+z,p[1]-10,8,'#4f9443','#2f6a2c',1.6);});lab('palms',p,27);}
      if(L==='E')lakeAt('lakeE',true);
      else{if(L==='both'||L==='oneW')lakeAt('lakeW',false);if(L==='both'||L==='oneE')lakeAt('lakeE',false);}
      /* the arrow for north */
      a=at(0,0);q=[490,54];b=[Math.sin(-S.ang)*15,-Math.cos(-S.ang)*15];
      circ(q[0],q[1],19,'#fffdf6','#94743a',2);arrow(q[0]-b[0]*.8,q[1]-b[1]*.8,q[0]+b[0],q[1]+b[1],'#c4442e',4);
      txt('N',462,60,17,'#c4442e','center','800');
      if(!S.added.length)txt('An empty sheet...',363,182,18,'#8a7a5a','center','700');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='no'?'You said it is just turned. Exactly! ':'You said it is wrong. Most of us are used to north at the top. ')+'Turn a map, and every place is still where it was next to the others.';}},
    {who:'nilofar',face:'think',say:'Somebody chooses what goes at the top. North is a habit, not a rule. One of the oldest maps we know of, on clay from Iraq today, has east at the top.'},
    {who:'shahmir',face:'happy',say:'The riddle was a map. And a {{mapmaker}} cannot walk everywhere. So he or she must ask people.'},
    {who:'nilofar',face:'happy',scene:'seaCity',say:'Shut your eyes. Picture a harbour town on the island of Sicily, nearly 900 years ago. Al-Idrisi, a traveller and scholar from North Africa, was mapping the world for King Roger of Sicily. Other scholars at the court helped him.'},
    {who:'nilofar',face:'happy',scene:'seaCity',say:'For about fifteen years travellers were asked what they had seen. Each {{report}} was compared with the others. He kept what they agreed on.'},
    {who:'nilofar',face:'think',scene:'seaCity',say:'He finished in 1154: 70 map sheets in a book, and one great map cut into a disc of silver. South was at the top.'},
    {who:'zimal',face:'wow',say:'A map made of silver! The Shiniest Way to Get Lost!'},
    {who:'shahmir',face:'think',say:'Our travellers did not agree about the lake. So a good mapmaker writes a question mark and asks one more person.'},
    {who:'nilofar',face:'happy',say:'And maps passed ideas on. In 1402 scholars in Korea drew a map that shows Africa. They used maps from China, which used reports from far to the west.'},
    {who:'mirchi',face:'smug',say:'My map has one place on it. The place is lunch. It is always at the top. Meh-eh!'}
  ],
  why:[
    {q:'But WHY is north at the top today?',a:'It became a habit, over hundreds of years. It helps that most maps agree now. But a map with another top can be just as true.'},
    {q:'Were the old maps perfect?',a:'No. Parts were missing and shapes were squashed. Our maps are made with satellites, and people still have to correct them.'},
    {q:'Why did al-Idrisi leave some reports out?',a:'They did not agree with each other. People were also sent to look and check. A map with a wrong road can be worse than a gap.'},
    {q:'Can a map show what its maker cared about?',a:'Yes. People often put their own land in the middle, and draw it with the most care. So a map also tells us about its maker.'}
  ],
  turn:[
    {type:'teach',c:'map-view',q:'Mirchi looks at a map with south at the top. She cannot decide: is the map broken, or is it just turned? What do you tell her?',opts:[{t:'Broken: north belongs at the top',m:'map-north'},{t:'Broken: the places have all moved',m:'map-wrong'},'Just turned: look for the arrow'],a:2,why:'The arrow tells you which way is which. The places have not moved.',hint:'What did Zimal do with her map in the yard?'},
    {type:'fill',c:'map-join',q:'A shepherd tells the mapmaker what he saw in the hills. That is his ___.',bank:['report',{t:'map',m:'map-alone'},{t:'proof',m:'map-all'}],a:'report',why:'A report is what somebody tells about a thing they have seen.',uses:['report'],hint:'It is a telling, and it still needs checking.'},
    {type:'order',c:'map-join',q:'Put the mapmaker’s work in order.',items:['Ask many travellers what they saw','Find the places where they disagree','Send somebody to look and check','Draw the parts that are agreed'],why:'Ask, compare, check, then draw.',hint:'You cannot compare reports before you have asked for them.'},
    {c:'map-join',q:'Two sailors put the same island in two different places. What should the mapmaker do?',opts:[{t:'Draw both, because two sailors said so',m:'map-all'},'Ask more sailors before drawing it',{t:'Go alone and map the whole sea',m:'map-alone'}],a:1,why:'Where reports do not agree, you need more evidence.',uses:['mapmaker'],hint:'What did we do about the lake?'},
    {c:'map-view',q:'You turn a map of a park so that the gate is at the top. What has changed?',opts:['Only the side that is at the top',{t:'The gate has moved to the north',m:'map-north'},{t:'The pond is in the wrong place now',m:'map-wrong'}],a:0,why:'Everything is still in the same place next to everything else.',hint:'Did anybody dig up the park?'},
    {type:'num',c:'map-join',hard:true,q:'Al-Idrisi’s book had 70 map sheets. Laid out in 7 equal rows, how many sheets are in each row?',a:10,unit:'sheets',min:0,max:35,step:1,why:'7 rows of 10 make 70. His sheets really did fit together like that.',hint:'7 times what makes 70?'},
    {c:'map-join',transfer:true,q:'Your class wants a list of every bird in the town. What is the best plan?',opts:[{t:'Send one person round the whole town',m:'map-alone'},{t:'Write down every bird that anyone names',m:'map-all'},'Many people look, then compare lists'],a:2,why:'Many reports cover more, and comparing them finds the mistakes.',hint:'What if somebody says they saw a penguin?'}
  ],
  more:[
    {c:'map-view',q:'An old map of a valley has east at the top. A friend says it must be a mistake. What is true?',opts:['The maker chose east for the top',{t:'North has always been at the top',m:'map-north'},{t:'The valley is drawn in a wrong place',m:'map-wrong'}],a:0,why:'What goes at the top is a choice.'},
    {c:'map-view',q:'How can you find out which way a strange map is turned?',opts:[{t:'No need, the top must be north',m:'map-north'},'Look for an arrow or a place you know',{t:'You cannot use a map like that at all',m:'map-wrong'}],a:1,why:'An arrow, or a place that you know, tells you how to turn it.'},
    {c:'map-join',q:'Why did makers of old world maps talk to so many travellers?',opts:[{t:'So as to draw every tale they heard',m:'map-all'},{t:'They did not: one good walker did it',m:'map-alone'},'Each person had seen only a small part'],a:2,why:'Nobody had seen it all, so the parts had to be joined.'},
    {c:'map-join',q:'Nine walkers say a path goes left. One says it goes right. What is the best next step?',opts:['Have somebody go and look again',{t:'Draw both paths on the map',m:'map-all'},{t:'Trust one walker to get it all right',m:'map-alone'}],a:0,why:'Most agree, but a look settles it.'}
  ],
  recall:[
    {c:'zero-place',q:'A bus stop says bus 50. Somebody has scratched off the 0. Which bus will people think it is?',opts:[{t:'Still bus 50, as 0 is nothing',m:'zero-nothing'},'Bus 5, which is another bus',{t:'A bigger number than bus 50',m:'zero-long'}],a:1,why:'The zero held the ones place open.',hint:'Read what is left on the sign.'},
    {c:'paper-suit',q:'Why did people in China slowly change from bamboo strips to paper?',opts:['Paper was light, and cheap enough too',{t:'Paper was new, and new things win',m:'paper-new'},{t:'Paper was pretty, which is all it needs',m:'paper-one'}],a:0,why:'Paper suited the job better in more than one way.',hint:'Think about carrying a long book, and about paying for it.'},
    {c:'zero-path',q:'A dance is called “the Paris step” in one city. Does that prove it began in Paris?',opts:[{t:'Yes, since the name says so',m:'zero-name'},{t:'Yes, or they would not all be doing it',m:'zero-quick'},'No, they may have learnt it there'],a:2,why:'A name can tell you who people learnt it from, not where it began.',hint:'Think of the name “Arabic numbers”.'}
  ],
  gadget:{id:'turnMap',name:'Turning Map',line:'If everything looks wrong, turn it round. Maybe you are the one who is upside down.'},
  next:{beats:[
    {who:'shahmir',face:'wow',holds:{shahmir:'twoTrees'},say:'Look at the mulberry tree! On the map on page three it is shorter than the well. On page six it is drawn taller than the roof. It is the same tree!'},
    {who:'nilofar',face:'happy',say:'A mulberry tree grows quickly, but it does not do that in one night. So what are we guessing?'},
    {who:'shahmir',face:'think',say:'That years went by between page three and page six. So it was not one guest on one rainy evening.'},
    {who:'zimal',face:'cheer',say:'I know! It was one writer who lived here for a very, very long time!'},
    {who:'mirchi',face:'think',holds:{zimal:'bowlPage'},say:'Page four is a bowl with a hole in the bottom. Who puts a hole in a bowl on purpose? My lunch would fall out! Meh-eh!'}
  ],teaser:'Coming next: The Elephant That Told the Time'}
});
})();
