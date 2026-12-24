/* World 1 "The Old Inn", chapter 3 (1.3): The City That Barley Built. Canvas toy: twelve families, choose how many farm and what field they have.
   Clue 3: the guest book gives two causes (a new road, a low well), and the clay camel is made of the yard's own clay. The numbers are pretend. */
(function(){
PL.word({id:'cause',w:'cause',say:'KAWZ',room:'1.3',mean:'Something that helps to make another thing happen.',ex:'One cause of the puddle was a leaking pot.'});
PL.word({id:'consequence',w:'consequence',say:'KON-si-kwens',room:'1.3',mean:'What happens because of something else.',ex:'The path was blocked, and the consequence was a longer walk home.'});

NEXT.concept({id:'city-spare',name:'Spare food frees people for other jobs',world:'w1',room:'1.3',sum:'When some people grow spare food, others can do other jobs. Some villages grew slowly into cities.',dinner:'Which jobs could nobody at this table do if we all had to grow our own food?',home:'With a grown-up, name twelve people and the work they do. Count how many of them grow food.'});
NEXT.concept({id:'city-cause',name:'One change leads to another',world:'w1',room:'1.3',sum:'Most big changes have more than one cause, and what comes after can be both good and hard.',dinner:'What is one change near us that had more than one cause?',home:'With a grown-up, pick one change at home, such as a moved chair. Draw what led to it, and what it led to.'});

NEXT.misc({id:'city-everyone',c:'city-spare',kid:'If farmers grow spare food, others can help in different ways. A potter helps too, with pots.',parent:'Children may think everybody has to grow food, or they are not helping.',talk:'Ask: who helps us eat without growing anything?'});
NEXT.misc({id:'city-sudden',c:'city-spare',kid:'Cities did not pop up in one day. Some villages grew bit by bit, over a very long time.',parent:'Children may picture a city appearing all at once.',talk:'Ask: what would a village need to add, one thing at a time, to grow?'});
NEXT.misc({id:'city-single',c:'city-cause',kid:'Look for a second reason. Big changes usually have more than one cause.',parent:'Children often stop at the first cause they find.',talk:'Ask: and what else helped that to happen?'});
NEXT.misc({id:'city-good',c:'city-cause',kid:'A change can bring good things and hard things together. A full city also meant crowding.',parent:'Children may think a change is either all good or all bad.',talk:'Ask: what got better, and what got harder?'});

var FIELD=[
  {n:'Dry ground',f:1,soil:'#d9b77e'},
  {n:'By the river',f:2,soil:'#b99a63'},
  {n:'River with canals',f:3,soil:'#a9885a'}
];
var JOBS=[
  {p:'paintedPot',n:['potter']},{p:'loom',n:['weaver']},{p:'brickPile',n:['builder']},{p:'bread',n:['baker']},
  {p:'reedBoat',n:['boat','maker']},{p:'toolHoe',n:['tool','maker']},{p:'basket',n:['basket','maker']},{p:'clayTablet',n:['record','keeper']},
  {p:'basket',n:['helper']}
];
/* the numbers behind the ten dots of the first stepper (twelve dots do not fit the smallest phone) */
var COUNT=[1,2,3,4,5,6,7,8,10,12];
var COL=['#2a7f8c','#b5543b','#7a5a9c','#3f7d4a','#a86b1f','#46647f'];

NEXT.episode({
  id:'w1-city',title:'The City That Barley Built',world:'w1',room:'1.3',age:'8+',scene:'saraiYard',
  concepts:['city-spare','city-cause'],words:['cause','consequence'],
  hook:[
    {who:'narrator',fx:'whoosh',say:'In the yard of Kahani Sarai lies the old guest book. A sarai is an inn for travellers. One corner has goat teeth marks.'},
    {who:'mirchi',face:'smug',say:'I ate the month. It was a bit dry. Meh-eh!'},
    {who:'shahmir',face:'think',holds:{shahmir:'guestBook'},say:'The year is still there. Page after page shows full rooms. Then there are fewer names. Then there are none.'},
    {who:'zimal',face:'wow',holds:{shahmir:'guestBook'},say:'Here is the last line! “Today we shut the doors.” And that was 60 years ago.'},
    {who:'shahmir',face:'think',say:'Let me write that down. A busy inn went quiet. Why?'},
    {who:'zimal',face:'think',say:'Maybe a giant sat on it! The Great Sitting of Somebody!'},
    {who:'nilofar',face:'happy',say:'Places grow and shrink for reasons. Before we ask about this inn, let us run a whole village.'},
    {who:'narrator',say:'Nilofar Khanum (“Khanum” is a polite word for a lady) draws twelve little houses on an old board.'},
    {who:'nilofar',face:'think',say:'Twelve families, and each one has to eat. Who grows the food?'}
  ],
  predict:{q:'A village has twelve families. Must all twelve of them grow food?',c:'city-spare',truth:'depends',opts:[
    {k:'all',label:'Yes, all twelve must',icon:ART.prop('toolHoe'),m:'city-everyone'},
    {k:'depends',label:'No, it depends on the field',icon:ART.prop('barleyEars')}]},
  toyTip:'Choose how many families farm and which field. A canal is a ditch that brings river water to a field. Run three different years, with more than one field.',
  toy:function(api){
    var S=api.state;
    S.farm=12;S.field=1;S.mode='';S.t=0;S.tried={};S.nTried=0;S.fields={};S.nFields=0;S.done=false;
    function clear(){S.mode='';S.t=0;}
    function check(){
      if(!S.done&&S.nTried>=3&&S.nFields>=2){S.done=true;api.ran({years:S.nTried,fields:S.nFields});}
    }
    api.stepper('Families who farm',1,10,10,function(v){S.farm=COUNT[v-1];clear();});
    api.stepper('Field',1,3,1,function(v){S.field=v;clear();});
    api.button('Run the year ▶',function(){
      if(S.mode==='run')return;
      S.mode='run';S.t=0;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      if(S.mode!=='run')return;
      S.t+=dt;
      if(S.t<1.4)return;
      S.mode='done';
      var k=S.farm+'-'+S.field,fed=S.farm*FIELD[S.field-1].f,free=12-S.farm;
      if(!S.tried[k]){S.tried[k]=true;S.nTried++;}
      if(!S.fields[S.field]){S.fields[S.field]=true;S.nFields++;}
      api.say(fed<12?'Food for '+fed+' of 12 families. More hands in the field, please.':free===0?'Everyone eats, but nobody is free for another job.':'Everyone eats. Families free for other jobs: '+free+'.');
      check();
    });
    api.onDraw(function(){
      MK.bg('plain');
      var F=FIELD[S.field-1],fed=S.farm*F.f,done=S.mode==='done',ok=done&&fed>=12,i;
      txt(F.n+': 1 farming family feeds '+F.f,260,22,18,'#17395c','center','800');
      for(i=0;i<12;i++){
        var x=4+(i%6)*86,y=32+Math.floor(i/6)*108,farm=i<S.farm;
        if(farm){
          panel(x,y,82,104,'#fffdf6','#b89868');
          rr2(x+4,y+48,74,32,6);ctx.fillStyle=F.soil;ctx.fill();
          if(S.field>1){rr2(x+4,y+74,74,7,3);ctx.fillStyle='#3f8fc4';ctx.fill();}
          if(S.field===3){line2(x+30,y+50,x+30,y+76,'#3f8fc4',4);line2(x+62,y+50,x+62,y+76,'#3f8fc4',4);}
          var g=S.mode===''?0:done?1:clamp(S.t/1.4,0,1);
          if(g>0)MK.pic('barleyEars',x+56,y+44,14+32*g);
          MK.folk(x+24,y+78,62,COL[i%6]);
          txt('farms',x+41,y+99,17,'#6b4a1f','center','800');
        }else if(ok){
          var J=JOBS[Math.min(i-S.farm,JOBS.length-1)];
          panel(x,y,82,104,'#eaf4ff','#5f93b8');
          MK.pic(J.p,x+41,y+32,50);
          if(J.n.length>1){txt(J.n[0],x+41,y+78,17,'#17395c','center','800');txt(J.n[1],x+41,y+97,17,'#17395c','center','800');}
          else txt(J.n[0],x+41,y+88,17,'#17395c','center','800');
        }else{
          panel(x,y,82,104,'#f4efe3','#c9b995');
          MK.folk(x+41,y+78,62,COL[i%6]);
          txt('at home',x+41,y+99,17,'#46647f','center','700');
        }
      }
      if(done){
        txt('Food for '+Math.min(12,fed)+' of 12 families.',12,272,20,'#17395c','left','800');
        txt(fed<12?'More hands in the field, please.':'Free for other jobs: '+(12-S.farm),12,299,18,fed<12?'#8a3b12':'#1f6b32','left','800');
      }else{
        txt('Farming families: '+S.farm+' of 12',12,272,20,'#17395c','left','800');
        txt(S.mode==='run'?'The barley is growing...':'Press “Run the year”.',12,299,18,'#46647f','left','700');
      }
      txt('Different years run: '+S.nTried,12,328,17,'#46647f','left','700');
      MK.pic('spareJar',362,286,64);
      txt('In store:',456,268,17,'#7a4300','center','800');
      if(ok&&fed>12){txt('food for',456,290,17,'#7a4300','center','800');txt((fed-12)+' more',456,312,17,'#7a4300','center','800');}
      else txt(done?'nothing':'...',456,290,17,'#7a4300','center','800');
      MK.note('pretend numbers');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='depends'?'You said it depends on the field. That is right! ':'You said all twelve. On dry ground that is true, but not everywhere. ')+'Dry ground needs 12 farming families.';}},
    {who:'shahmir',face:'think',say:'By the river, 6 farming families can feed all 12. With canals, 4 can. That leaves 8 free for other jobs.'},
    {who:'nilofar',face:'happy',say:'Spare food lets some people be potters, weavers or builders. Water is one {{cause}} of more food. Hard work is another.'},
    {who:'nilofar',face:'think',say:'A {{consequence}} is what comes next: more food, then free hands, then new jobs. One change leads to another.'},
    {who:'nilofar',face:'happy',scene:'riverCity',say:'Shut your eyes. Picture a wide river. Farming began about 12,000 years ago in part of western Asia, and separately in other places.'},
    {who:'nilofar',face:'think',scene:'riverCity',say:'It came slowly, and it was hard work. Historians, the people who work out what happened in the past, still discuss why people started.'},
    {who:'nilofar',face:'happy',scene:'riverCity',say:'Some villages grew, bit by bit, into cities. Uruk, in Iraq today, was one of the first cities.'},
    {who:'shahmir',face:'wow',scene:'riverCity',say:'About 5,000 years ago Uruk may have had up to 50,000 people. Historians’ numbers differ. Let me write “may”.'},
    {who:'nilofar',face:'think',scene:'riverCity',say:'City life was not all good. It was crowded, and illness spread more easily.'},
    {who:'zimal',face:'think',scene:'saraiYard',holds:{shahmir:'guestBook'},say:'The guest book has two more notes! “New road open on the far side of the hill.” And “Well very low again.”'},
    {who:'nilofar',face:'happy',scene:'saraiYard',say:'We can read two notes. We are guessing they were causes. The consequence: fewer travellers, then shut doors, then empty rooms.'}
  ],
  why:[
    {q:'But WHY did people start farming?',a:'Historians still discuss it. It came slowly, and it happened separately in several places.'},
    {q:'If there is spare food, can everyone stop farming?',a:'No. Somebody still has to grow the food. Spare food frees some people, not all of them.'},
    {q:'Is a city better than a village?',a:'It is different. A city can hold many kinds of work. It was also crowded, and illness spread more easily.'},
    {q:'Why do historians give different numbers for Uruk?',a:'Nobody can go and count people from so long ago. Historians have to work it out, so their answers differ.'}
  ],
  turn:[
    {type:'teach',c:'city-spare',q:'Mirchi asks: “The potter grew no barley. So why did he get bread? Meh-eh!” What do you tell her?',opts:['Farmers grew spare food, and he made things',{t:'He did not help, so he should have had none',m:'city-everyone'},{t:'A city appeared one day with bread in it',m:'city-sudden'}],a:0,why:'Spare barley could feed people who did other work, such as making pots.',hint:'What happens to the food the farmers do not eat?'},
    {type:'fill',c:'city-cause',q:'A new road opened, so fewer travellers came to the inn. Having fewer travellers was a ___ of the new road.',bank:['consequence','cause',{t:'reward',m:'city-good'}],a:'consequence',why:'It happened because of the road, so it is a consequence. The road was a cause.',uses:['consequence','cause'],hint:'Which came first, the road or the quiet inn?'},
    {type:'order',c:'city-spare',q:'Put this chain of changes in order.',items:['Water is brought to the fields','Each farming family grows more food','Some families are free for other jobs','Some villages slowly grow into cities'],why:'More water helped more food to grow. Spare food freed people, and some villages slowly grew.',hint:'Start with what the fields need.'},
    {c:'city-cause',q:'Think of the two notes in the guest book. What is the best guess about why the inn went quiet?',opts:[{t:'Just the new road, and nothing else at all',m:'city-single'},'Perhaps the new road and the low well, both',{t:'Not the road, as a new road is just good',m:'city-good'}],a:1,why:'The book notes a new road and a low well. Both may be causes. Most big changes have more than one.',hint:'What did each note say?'},
    {c:'city-cause',q:'A village grew into a big town. What is the fairest thing to say?',opts:[{t:'Everything became better for every family',m:'city-good'},{t:'It happened for one reason and no other',m:'city-single'},'There were new jobs, and also more crowding'],a:2,why:'A change can bring good things and hard things together.',hint:'Think of what was hard about living close together.'},
    {type:'num',c:'city-spare',hard:true,q:'By the river, one farming family feeds 2 families. 7 families farm. How many families can they feed?',a:14,unit:'families',min:0,max:30,step:1,why:'7 farming families, 2 each: 7 + 7 = 14.',hint:'Each of the 7 feeds two.'},
    {c:'city-cause',transfer:true,q:'Your family’s plant has drooped. You find dry soil and very hot sun. What do you say?',opts:[{t:'It must be the sun, so stop looking there',m:'city-single'},'Both may be causes, so think about each',{t:'Sunshine is good, so it did no harm here',m:'city-good'}],a:1,why:'One change often has more than one cause.',hint:'How many things did you find?'}
  ],
  more:[
    {c:'city-spare',q:'Farmers on an island grow more fish and fruit than they eat. What could this let happen?',opts:['Some people can spend time making boats',{t:'Everyone must still spend all day on food',m:'city-everyone'},{t:'A huge city will stand there by morning',m:'city-sudden'}],a:0,why:'Spare food frees some people for other jobs.'},
    {c:'city-spare',q:'How did some villages become cities?',opts:[{t:'They turned into cities in a single night',m:'city-sudden'},{t:'Every person there began to grow barley',m:'city-everyone'},'They grew bit by bit, over a long time'],a:2,why:'Some villages grew slowly. It did not happen all at once.'},
    {c:'city-cause',q:'A shop gets busy after a bus stop opens nearby and a new baker joins. Why is it busy?',opts:[{t:'The bus stop alone, as one reason is enough',m:'city-single'},'Both the bus stop and the new baker may help',{t:'Busy shops are good, so no reason is needed',m:'city-good'}],a:1,why:'A change can have more than one cause.'},
    {c:'city-cause',q:'A new bridge opens in a town. Later the town is busier, and noisier too. Which is the fairest guess?',opts:['The bridge may be one cause of good and hard things',{t:'The bridge made each single thing in town better',m:'city-good'},{t:'The bridge is the one cause, so nobody need look further',m:'city-single'}],a:0,why:'A change can bring good and hard things, and it often has more than one cause.'}
  ],
  recall:[
    {c:'time-bce',q:'One old jar is from 2000 BCE and another is from 700 BCE. Which was made longer ago?',opts:[{t:'The one from 700 BCE is the older jar',m:'time-bigger'},'The one from 2000 BCE is the older jar',{t:'Neither, as BCE years come after CE years',m:'time-swap'}],a:1,why:'BCE years count down as time goes on, so the bigger number is longer ago.',hint:'BCE numbers count backwards.'},
    {c:'clue-see',q:'A red balloon is caught in a tree, and nobody is near. Which of these can you see?',opts:['A red balloon among the branches',{t:'A sad child who let go by mistake',m:'clue-guess'},{t:'Nothing useful, as it is not gold',m:'clue-gold'}],a:0,why:'The balloon is what you see. Who lost it, and how, is a guess.',hint:'What is really in front of your eyes?'},
    {c:'time-order',q:'Workers dig into a road. Black tar is on top, and old bricks lie under it. Which was laid first?',opts:[{t:'The tar, since the top layer is the oldest',m:'time-under'},{t:'Both at once, since old roads are all one age',m:'time-mixed'},'The bricks, since they lie under the tar'],a:2,why:'A layer on top was usually put there later.',hint:'Which layer had to be there already?'}
  ],
  gadget:{id:'spareJar',name:'Spare-Food Jar',line:'It holds the food left over after everyone has eaten. Spare food leaves time for other jobs.'},
  next:{beats:[
    {who:'zimal',face:'wow',scene:'saraiYard',holds:{shahmir:'clayCamel'},say:'Look at the camel! We can see chopped straw in its clay, just like the bricks of the inn.'},
    {who:'nilofar',face:'happy',scene:'saraiYard',say:'So we are guessing it is the yard’s own clay, shaped by someone who lived here. That is a strong guess, and not yet a fact.'},
    {who:'mirchi',face:'think',scene:'saraiYard',say:'Straw? Then I will look at it very closely. With my mouth. Meh-eh!'},
    {who:'shahmir',face:'think',scene:'saraiYard',holds:{shahmir:'foldedList'},say:'You will not. I am unfolding the paper from the box now.'},
    {who:'narrator',scene:'saraiYard',fx:'swish',holds:{shahmir:'listOpen'},say:'It is not Urdu, not English, not any writing Shahmir knows. It has no words at all.'}
  ],teaser:'Coming next: The List With No Words'}
});
})();
