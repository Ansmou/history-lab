/* World 1 "The Old Inn", chapter 2 (1.2): Everything Was Yesterday. Canvas toy: walk back along a road of time and see what is not there yet. */
(function(){
PL.word({id:'timeline',w:'timeline',say:'TIME-line',room:'1.2',mean:'A line that shows things in the order they happened.',ex:'On our timeline, farming comes before the pyramid.',formal:'A timeline is a diagram that sets out events in time order.'});
PL.word({id:'bce',w:'BCE and CE',say:'BEE-SEE-EE and SEE-EE',room:'1.2',mean:'Two labels for years. BCE years count down as time goes on, and CE years count up.',ex:'The road sign said 500 BCE, and later 1500 CE: we read BCE and CE.',formal:'BCE means Before the Common Era and CE means Common Era. There is no year zero.'});

NEXT.concept({id:'time-order',name:'The past happened in an order',world:'w1',room:'1.2',sum:'The past is not one time. Things happened in an order, and a layer on top was put there later.',dinner:'What is the oldest thing in this room, and what came after it?',home:'With a grown-up, find three things of different ages at home and set them in order, oldest first.'});
NEXT.concept({id:'time-bce',name:'BCE years count backwards',world:'w1',room:'1.2',sum:'With BCE years, a bigger number means longer ago. CE years count up.',dinner:'Which is longer ago, 100 BCE or 900 BCE?',home:'With a grown-up, write four BCE and CE years on paper slips and lay them in order on the floor.'});

NEXT.misc({id:'time-mixed',c:'time-order',kid:'Old things are not all the same age. Some are thousands of years older than others.',parent:'Children often picture the whole past as one time, long ago.',talk:'Ask: which of these two old things came first?'});
NEXT.misc({id:'time-under',c:'time-order',kid:'A layer on top usually went on last, so it is usually the newer one. Look underneath for the older one.',parent:'Children may think the top layer is the oldest.',talk:'Ask: which went into the basket first, the top thing or the bottom one?'});
NEXT.misc({id:'time-bigger',c:'time-bce',kid:'BCE years count backwards. A bigger BCE number is longer ago.',parent:'Children often read a bigger BCE number as nearer to today.',talk:'Ask: after 10 BCE, is the next year 11 or 9?'});
NEXT.misc({id:'time-swap',c:'time-bce',kid:'BCE years came before CE years. After 1 BCE comes 1 CE.',parent:'Children may mix up which side of the count comes first.',talk:'Ask: what year follows 1 BCE?'});

/* left to right: longest ago first. gone = the first stop at which the thing is not there yet */
var THINGS=[
  {pic:'barleyEars',a:'farming',gone:7},
  {pic:'clayTablet',a:'writing',gone:6},
  {pic:'pyramid',a:'Great',b:'Pyramid',gone:5},
  {pic:'coins',a:'coins',gone:4},
  {pic:'paperScrap',a:'paper',gone:3},
  {pic:'telephone',a:'phone',gone:2}
];
var STOPS=[
  {ago:'today',year:'',say:'Today. All six things are here.'},
  {ago:'about 500 years ago',year:'about 1500 CE',say:'No telephone yet.'},
  {ago:'about 2,500 years ago',year:'about 500 BCE',say:'No paper yet. The oldest scrap found so far is younger than this.'},
  {ago:'about 3,000 years ago',year:'about 1000 BCE',say:'No coins yet, as far as we know.'},
  {ago:'about 5,000 years ago',year:'about 3000 BCE',say:'No Great Pyramid yet.'},
  {ago:'about 5,500 years ago',year:'about 3500 BCE',say:'No writing yet, as far as we have found.'},
  {ago:'about 12,500 years ago',year:'about 10,500 BCE',say:'No farming yet, as far as we know. Nothing on this road is left.'}
];
function stopX(n){return 476-(n-1)*72;}
var WALK=1.2;

NEXT.episode({
  id:'w1-time',title:'Everything Was Yesterday',world:'w1',room:'1.2',age:'10+',scene:'roomOpen',guest:'gulzar',
  concepts:['time-order','time-bce'],words:['timeline','bce'],
  hook:[
    {who:'mirchi',face:'happy',say:'Everything old happened yesterday. The pyramids: yesterday. My lunch: yesterday. Meh-eh!'},
    {who:'narrator',say:'In room four of Kahani Sarai, an old inn (“sarai” means inn), Nilofar Khanum holds the box. “Khanum” is a polite word for a lady.'},
    {who:'zimal',face:'wow',say:'This box is as old as the pyramids! I name it the Box of the Pyramid Camel!'},
    {who:'shahmir',face:'think',say:'How old are the pyramids? I need a number for my list.'},
    {who:'zimal',face:'worry',say:'Very old. Extra very old. I do not know how to say it.'},
    {who:'gulzar',face:'happy',say:'Good morning, bricks. You are older than this morning, I think.'},
    {who:'nilofar',face:'happy',say:'Then let us walk back along time, and see what is not there yet. Mistri Gulzar, our master builder, can listen to the wall meanwhile.'}
  ],
  predict:{q:'Walk back in time. Which vanishes first: paper, or writing?',c:'time-order',truth:'paper',opts:[
    {k:'paper',label:'Paper vanishes first',icon:ART.prop('paperScrap')},
    {k:'writing',label:'Writing vanishes first',icon:ART.prop('clayTablet'),m:'time-mixed'}]},
  toyTip:'Choose how far back, then walk there. Visit three different stops and watch the sign.',
  toy:function(api){
    var S=api.state;
    S.pick=2;S.at=1;S.from=1;S.t=WALK;S.walking=false;S.seen={};
    api.stepper('How far back',1,7,2,function(v){S.pick=v;});
    api.button('Walk there',function(){
      if(S.walking)return;
      S.from=S.at;S.to=S.pick;S.t=0;S.walking=true;
      if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){S.at=1;S.from=1;S.t=WALK;S.walking=false;});
    api.onTick(function(dt){
      if(!S.walking)return;
      S.t+=dt;
      if(S.t>=WALK){
        S.walking=false;S.at=S.to;S.seen[S.at]=true;
        api.say(STOPS[S.at-1].say);
        if(Object.keys(S.seen).length>=3)api.ran({stops:Object.keys(S.seen).length});
      }
    });
    api.onDraw(function(){
      MK.bg('road');
      var at=S.walking?S.to:S.at,u=S.walking?clamp(S.t/WALK,0,1):1;
      var view=S.walking?S.from:S.at,sign=STOPS[view-1],left=0;
      panel(100,4,320,70,'#fffdf6','#b4540a');
      if(sign.year){
        txt(sign.ago,260,32,23,'#17395c','center','800');
        txt(sign.year,260,62,23,'#7a4300','center','800');
      }else txt('today',260,48,28,'#17395c','center','800');
      THINGS.forEach(function(T,i){
        var cx=44+i*86.4,here=view<T.gone;
        if(here){
          left++;
          panel(cx-40,102,80,104,'#fff6dc','#e0b86a');
          MK.pic(T.pic,cx,134,56);
        }else{
          panel(cx-40,102,80,104,'rgba(255,255,255,.55)',null);
          ctx.setLineDash([5,5]);rr2(cx-40,102,80,104,10);ctx.strokeStyle='#4d5560';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
          MK.cross(cx,134,20);
        }
        txt(T.a,cx,T.b?180:188,17,'#17395c','center','800');
        if(T.b)txt(T.b,cx,200,17,'#17395c','center','800');
      });
      txt('Still on the road: '+left+' of 6',260,95,17,'#7a4300','center','800');
      /* the road: today on the right, longer ago to the left */
      rr2(8,254,504,28,8);ctx.fillStyle='#c9b393';ctx.fill();
      for(var n=1;n<=7;n++){
        circ(stopX(n),268,13,n===at?'#ffe9a8':'#fffdf6','#7a5320',2);
        txt(String(n),stopX(n),274,17,'#17395c','center','800');
      }
      var wx=stopX(S.walking?S.from:S.at)+(S.walking?(stopX(S.to)-stopX(S.from))*u:0);
      MK.folk(wx,256,44,'#c9746a',{});
      txt('long ago',10,304,17,'#46647f','left','700');
      txt('today',510,304,17,'#46647f','right','700');
      txt('The road is not drawn to scale.',260,332,17,'#7a5320','center','700');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='paper'?'You said paper would vanish first. Right! ':'You said writing would vanish first. It was paper. ')+'Writing is far older than paper.';}},
    {who:'nilofar',face:'think',say:'The six things did not all begin together. A {{timeline}} puts things in the order they happened.'},
    {who:'shahmir',face:'wow',say:'Go back stop by stop, and the signs say 500 BCE, then 1000, 3000, 3500 and 10,500 BCE. The numbers grow!'},
    {who:'nilofar',face:'happy',say:'{{bce|BCE}} means Before the Common Era, and CE means Common Era. BCE numbers count down as time goes on. After 1 BCE comes 1 CE, with no year zero.'},
    {who:'nilofar',face:'think',say:'The Hijri calendar starts counting from a different year, and its year is about 11 days shorter. So one day has a different year number there.'},
    {who:'narrator',scene:'roomOpen',say:'Now for the wall. It has layers of paint and mud. A lower layer was usually there first, unless something has disturbed it.'},
    {who:'shahmir',face:'think',scene:'roomOpen',say:'The painters wrote the year beside the door each time. I did the sum. Green paint: 65 years ago. White paint: 55 years ago.'},
    {who:'nilofar',face:'happy',scene:'roomOpen',say:'We can see that the mud round the hidden brick lies on top of the green and under the white.'},
    {who:'shahmir',face:'happy',scene:'roomOpen',say:'So the box went in between 65 and 55 years ago. You read a wall like a timeline!'},
    {who:'gulzar',face:'wow',scene:'roomOpen',say:'Green! I remember a green room.'},
    {who:'zimal',face:'worry',scene:'roomOpen',say:'Not ancient at all. Fine. I name it the Slightly Old Camel Box.'}
  ],
  why:[
    {q:'But WHY do BCE numbers get smaller as time goes on?',a:'They count down to 1 BCE, and then comes 1 CE. So 500 BCE comes after 1000 BCE, just as nine comes after ten in a countdown.'},
    {q:'Why do we keep saying “about”?',a:'We often cannot know the exact year. The oldest paper found so far is a little over 2,100 years old.'},
    {q:'How could paint tell us about a box?',a:'The mud round the brick went on after the green paint and before the white. So the box went in between them.'},
    {q:'Is a lower layer sure to be older?',a:'Usually, but not always. A repair or a dig can mix up the layers, so we look carefully first.'}
  ],
  turn:[
    {type:'teach',c:'time-bce',q:'Mirchi says: “3000 is bigger than 500. So 3000 BCE is nearer to us.” What do you tell her?',opts:[{t:'Yes, a bigger number is always nearer',m:'time-bigger'},'BCE counts down, so 3000 BCE is older',{t:'Both are so old that they happened together',m:'time-mixed'}],a:1,why:'BCE years count backwards, so the bigger number is longer ago.',uses:['bce'],hint:'What happens to BCE numbers as time goes on?'},
    {type:'order',c:'time-order',q:'Put these in order, the longest ago first.',items:['Farming begins','Writing begins','The Great Pyramid is built','The telephone is made'],why:'Farming is about 12,000 years old, writing more than 5,000, the pyramid about 4,600 and the telephone about 150.',uses:['timeline'],hint:'Think of which vanished first as you walked back.'},
    {type:'fill',c:'time-bce',q:'It is the year 500 BCE. Ten years later, it is ___.',bank:[{t:'510 BCE',m:'time-bigger'},'490 BCE',{t:'490 CE',m:'time-swap'}],a:'490 BCE',why:'BCE numbers count down, so ten years after 500 BCE is 490 BCE.',hint:'BCE is a countdown.'},
    {c:'time-order',q:'A wall has blue paint with red paint on top of it. What is the best guess?',opts:[{t:'The red went on before the blue did',m:'time-under'},{t:'Both went on at about the same moment',m:'time-mixed'},'The blue went on before the red did'],a:2,why:'A lower layer was usually there first, unless something has disturbed it.',hint:'Which colour must be there before you can paint over it?'},
    {c:'time-bce',q:'Which came first, the year 200 BCE or the year 200 CE?',opts:['The year 200 BCE came first',{t:'The year 200 CE came first',m:'time-swap'},{t:'They are two names for one year',m:'time-mixed'}],a:0,why:'BCE years came before CE years.',uses:['bce'],hint:'What does the B in BCE stand for?'},
    {type:'num',c:'time-order',hard:true,q:'Stop 5 is about 5,000 years ago. Stop 6 is about 5,500 years ago. How many years lie between them?',a:500,unit:'years',min:0,max:2000,step:100,why:'5,500 take away 5,000 is 500.',hint:'Take the smaller number from the bigger one.'},
    {c:'time-order',transfer:true,q:'Newspapers pile up in a corner, each new one put on top. Where is the oldest?',opts:[{t:'On the very top of the whole pile',m:'time-under'},'Right down at the very bottom of the pile',{t:'Anywhere, as they are all equally old',m:'time-mixed'}],a:1,why:'The bottom one went down first, so it is the oldest, unless someone has shuffled the pile.',hint:'Which one went down first?'}
  ],
  more:[
    {c:'time-order',q:'A digger finds a plastic cup. In the soil below it lies a clay pot. Nothing has disturbed the soil. Which was probably left there first?',opts:[{t:'The plastic cup, as the top layer is oldest',m:'time-under'},'The clay pot, as it lay in the lower layer',{t:'Both at once, as buried things are one age',m:'time-mixed'}],a:1,why:'A lower layer was usually there first, so what lay in it was probably left earlier.'},
    {c:'time-order',q:'An old coin and a very old pyramid are both “from long ago”. What is true?',opts:['One can be far older than the other',{t:'They must both be about the same age',m:'time-mixed'},{t:'The one found on top must be the older',m:'time-under'}],a:0,why:'The past is not one time. The Great Pyramid is about 4,600 years old, and some of the oldest coins are about 2,600.'},
    {c:'time-bce',q:'Which of these years is longest ago?',opts:[{t:'100 BCE, the smaller BCE number',m:'time-bigger'},{t:'900 CE, as CE came before BCE',m:'time-swap'},'900 BCE, the bigger BCE number'],a:2,why:'With BCE years, a bigger number is longer ago, and BCE came before CE.'},
    {type:'fill',c:'time-bce',q:'The year after 1 BCE is ___.',bank:['0',{t:'2 BCE',m:'time-bigger'},'1 CE'],a:'1 CE',why:'There is no year zero: 1 BCE is followed by 1 CE.'}
  ],
  recall:[
    {c:'clue-join',q:'One sock from a big basket is missing. You know it is blue, but many socks there are blue. What would help most?',opts:['A second clue, such as what it is made of',{t:'Nothing, as the first clue must settle it',m:'clue-one'},{t:'A long look, until blue tells you the rest',m:'clue-all'}],a:0,why:'Two clues together can rule out more socks than one.',hint:'How many socks does the first clue fit?'},
    {c:'clue-see',q:'A dry ring of tea is on a table. Which part can you actually see?',opts:[{t:'That a tired man drank tea there',m:'clue-guess'},'A brown ring on the table top',{t:'Nothing useful, as it is no treasure',m:'clue-gold'}],a:1,why:'You can see the ring. Who made it is a guess.',hint:'What would a camera show?'},
    {c:'clue-join',q:'Two clues show that a gardener left a bag. Can they also tell you her age?',opts:[{t:'Yes, clues tell everything in the end',m:'clue-all'},{t:'Yes, any one clue is enough to be sure',m:'clue-one'},'Perhaps not, as some things stay unknown'],a:2,why:'Clues can make an answer stronger and still leave things unknown.',hint:'Does a bag say how old its owner is?'}
  ],
  gadget:{id:'timeRope',name:'Time Rope',line:'A knot for each thing, in order, the oldest at one end. Mirchi thinks it is one long noodle.'},
  next:{beats:[
    {who:'nilofar',face:'happy',scene:'roomOpen',say:'An inn keeps a guest book. It will say who was here.'},
    {who:'zimal',face:'cheer',scene:'roomOpen',say:'The Great Book of Who Was Here! Open it!'},
    {who:'shahmir',face:'worry',scene:'roomOpen',say:'Mirchi. What is in your mouth?'},
    {who:'mirchi',face:'smug',scene:'roomOpen',say:'A corner. A small one. It tasted of yesterday. Meh-eh!'}
  ],teaser:'Coming next: The City That Barley Built'}
});
})();
