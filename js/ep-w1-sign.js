/* World 1 "The Old Inn", chapter 4 (1.4): The List With No Words. Canvas toy: keep a store in Uruk, press a tablet, wait a year.
   Clue 4: the paper is a list of the box (three beads, two people), but the box holds one bead. */
(function(){
PL.word({id:'record',w:'record',say:'REK-ord',room:'1.4',mean:'Something written down or marked, to keep for later.',ex:'The shopkeeper kept a record of who had paid.'});
PL.word({id:'cuneiform',w:'cuneiform',say:'KYOO-ni-form',room:'1.4',mean:'Old writing made by pressing a cut reed into wet clay.',ex:'The signs on the tablet were cuneiform.',root:'It means “wedge-shaped”, from the Latin word for a wedge.'});

NEXT.concept({id:'sign-keep',name:'Writing began as record keeping',world:'w1',room:'1.4',sum:'In Mesopotamia (mostly Iraq today), writing began as a way to keep records. A record remembers when people forget.',dinner:'What do we write down at home so that nobody has to remember it?',home:'With a grown-up, count the books on one shelf and write it down. Tomorrow, say the number from memory, then check the paper.'});
NEXT.concept({id:'sign-code',name:'Signs work because people agree',world:'w1',room:'1.4',sum:'A sign works because people agree what it means. Writing was invented in more than one place.',dinner:'Which signs do we all understand without any words?',home:'With a grown-up, invent three signs for three things at home. See if another person can read them after you explain.'});

NEXT.misc({id:'sign-story',c:'sign-keep',kid:'Most of the oldest tablets are not stories. They are records: who had what, and how many.',parent:'Children often think people first wrote to tell stories.',talk:'Ask: what would a storekeeper need to remember?'});
NEXT.misc({id:'sign-memory',c:'sign-keep',kid:'Even a good memory can change. Marks on clay stay as they were pressed.',parent:'Children may think a good memory is as safe as a record.',talk:'Ask: have two of us ever remembered a day differently?'});
NEXT.misc({id:'sign-look',c:'sign-code',kid:'A sign does not have to look like its thing. It works because people agree what it means.',parent:'Children may think a sign must be a picture of what it means.',talk:'Ask: does the number 7 look like seven things?'});
NEXT.misc({id:'sign-once',c:'sign-code',kid:'Writing was invented more than once: in Mesopotamia (mostly Iraq today), and also in places such as China.',parent:'Children may think one person invented writing for the whole world.',talk:'Ask: could two groups of people have the same good idea?'});

/* the numbers behind the ten dots of the first stepper: close together round ten, so the round dent is easy to find */
var COUNT=[1,2,3,7,9,10,11,12,16,20];
var THING=[
  {one:'sheep',many:'sheep',sign:'sheepSign',note:'The sheep sign is a real early sign.'},
  {one:'jar',many:'jars',sign:'jarSign',note:'The jar sign is our own drawing.'},
  {one:'cloth',many:'cloths',sign:'clothSign',note:'The cloth sign is our own drawing.'}
];
function words(n,w){return n+' '+(n===1?THING[w].one:THING[w].many);}
function smallDent(x,y,ten){ctx.save();ctx.translate(x,y);ctx.scale(.55,.55);MK.dent(0,0,ten);ctx.restore();}

NEXT.episode({
  id:'w1-sign',title:'The List With No Words',world:'w1',room:'1.4',age:'8+',scene:'roomOpen',
  concepts:['sign-keep','sign-code'],words:['record','cuneiform'],
  hook:[
    {who:'narrator',fx:'whoosh',say:'Back in room four, the paper from the little box lies open. It has small pictures, with little strokes beside them.'},
    {who:'zimal',face:'wow',holds:{shahmir:'listOpen'},say:'It is a secret code! No... a map! The Great Map of Somebody!'},
    {who:'shahmir',face:'think',holds:{shahmir:'listOpen'},say:'Let me write that down. “Code, crossed out. Map, not yet proved.”'},
    {who:'mirchi',face:'happy',say:'It is a snack with pictures on. I will read it with my teeth. Meh-eh!'},
    {who:'shahmir',face:'worry',say:'Paper is not goat food. Riddle: I have no mouth, yet I can tell you a number years later. What am I?'},
    {who:'nilofar',face:'happy',say:'Think about that. The oldest writing we know of did not look like our words either.'},
    {who:'narrator',say:'Nilofar Khanum (“Khanum” is a polite word for a lady) sets a lump of damp clay on the floor.'},
    {who:'nilofar',face:'think',say:'Long ago, people pressed marks into clay to keep hold of something. What do you think it was?'}
  ],
  predict:{q:'In the oldest writing we know of, what did people mostly write down?',c:'sign-keep',truth:'lists',opts:[
    {k:'stories',label:'Stories',icon:ART.prop('scroll'),m:'sign-story'},
    {k:'lists',label:'Lists of things',icon:ART.prop('jar')}]},
  toyTip:'Choose how many and what. Press three different tablets, and wait a year at least once.',
  toy:function(api){
    var S=api.state;
    S.n=12;S.what=1;S.shelf=[];S.tried={};S.nTried=0;S.t=9;S.mode='';S.waited=false;S.done=false;S.cloud=null;
    function clear(){S.shelf=[];S.cloud=null;S.mode='';S.t=9;}
    function check(){
      if(!S.done&&S.nTried>=3&&S.waited){S.done=true;api.ran({tablets:S.nTried});}
    }
    api.stepper('How many',1,10,8,function(v){S.n=COUNT[v-1];S.mode='';S.t=9;S.cloud=null;});
    api.stepper('What',1,3,1,function(v){S.what=v;S.mode='';S.t=9;S.cloud=null;});
    api.button('Press the clay ▶',function(){
      if(S.mode!=='')return;
      S.mode='press';S.t=0;S.cloud=null;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Wait a year',function(){
      if(S.mode!=='')return;
      if(!S.shelf.length){api.say('Press a tablet first, so there is something to remember.');return;}
      S.mode='wait';S.t=0;S.cloud=null;
    });
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      S.t+=dt;
      if(S.mode==='press'&&S.t>=1.2){
        S.mode='';
        var k=S.n+'-'+S.what;
        if(!S.tried[k]){S.tried[k]=true;S.nTried++;}
        S.shelf.push({n:S.n,what:S.what-1});if(S.shelf.length>3)S.shelf.shift();
        api.say('A tablet for '+words(S.n,S.what-1)+' goes on the shelf.');
        check();
      }else if(S.mode==='wait'&&S.t>=1.5){
        S.mode='';S.waited=true;
        var last=S.shelf[S.shelf.length-1];S.cloud={n:last.n,what:last.what};
        api.say(last.n<=3?'A small number is easy to remember. The tablet still says the same.':'The keeper is not sure. The tablet still says the same.');
        check();
      }
    });
    api.onDraw(function(){
      MK.bg('plain');
      var w=S.what-1,T=THING[w],tens=Math.floor(S.n/10),ones=S.n%10,shown=S.mode==='press'?Math.floor(clamp(S.t/1,0,1)*(tens+ones)):tens+ones,i;
      txt('Your tablet: '+words(S.n,w),152,22,18,'#17395c','center','800');
      MK.tablet(12,30,280,190);
      MK.pic(T.sign,152,76,72);
      for(i=0;i<tens&&i<shown;i++)MK.dent(50+i*46,150,true);
      for(i=0;i<ones&&tens+i<shown;i++)MK.dent(146+(i%5)*30,135+Math.floor(i/5)*32,false);
      txt('round dent = 10, small dent = 1',152,208,17,'#4a3015','center','700');
      txt(T.note,152,240,17,'#46647f','center','700');
      /* the keeper */
      MK.folk(462,226,108,'#7a5a9c');
      txt('keeper',462,246,17,'#17395c','center','800');
      if(S.mode==='wait'){
        panel(304,30,208,76,'#fffdf6','#9cc0d8');
        txt('A year goes by...',408,62,17,'#17395c','center','800');
        for(i=0;i<3;i++)circ(380+i*28,86,7,S.t>i*.4?'#3f8fc4':'#dbe8f2');
      }else if(S.cloud){
        panel(304,30,208,76,'#fffdf6','#7a5a9c');
        circ(440,114,7,'#fffdf6','#7a5a9c');circ(450,108,3,'#fffdf6','#7a5a9c');
        txt('A year later:',408,54,17,'#46647f','center','700');
        if(S.cloud.n<=3)txt(words(S.cloud.n,S.cloud.what)+'!',408,86,20,'#1f6b32','center','800');
        else txt('Lots... I think?',408,86,20,'#8a3b12','center','800');
      }
      /* the shelf */
      line2(8,332,404,332,'#8a5a2a',6);
      for(i=0;i<3;i++){
        var x=12+i*132,t=S.shelf[i];
        if(!t){panel(x,252,122,74,'rgba(255,253,246,.6)','#c9b995');txt('empty',x+61,295,17,'#8a95a0','center','700');continue;}
        MK.tablet(x,252,122,74);
        MK.pic(THING[t.what].sign,x+24,289,36);
        var a=Math.floor(t.n/10),b=t.n%10,j;
        for(j=0;j<a;j++)smallDent(x+55+j*20,269,true);
        for(j=0;j<b;j++)smallDent(x+52+(j%5)*15,292+Math.floor(j/5)*16,false);
      }
      txt('the shelf',462,280,17,'#7a4300','center','800');
      if(S.cloud){txt('same marks',462,304,17,'#1f6b32','center','800');txt('as before',462,324,17,'#1f6b32','center','800');}
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='lists'?'You said lists. That is right! ':'You said stories. Stories are lovely, but here is a surprise. ')+'Most of the oldest tablets are records: who had what, and how many.';}},
    {who:'shahmir',face:'think',say:'My riddle’s answer is a {{record}}. After a year, a big number is hard to remember. The clay still keeps it.'},
    {who:'nilofar',face:'happy',scene:'riverCity',say:'Shut your eyes. Picture a wide river. The oldest writing we know of comes from Mesopotamia, “the land between two rivers”.'},
    {who:'nilofar',face:'think',scene:'riverCity',say:'That is mostly Iraq today, and the writing is more than 5,000 years old. Uruk, one of the first cities, was there.'},
    {who:'nilofar',face:'happy',scene:'riverCity',say:'That early writing had one mark for one and a different mark for ten. An early sign for a sheep was a circle with a cross in it.'},
    {who:'nilofar',face:'think',scene:'riverCity',say:'At first the signs were pictures. Later they were made of wedges pressed with a cut reed. We call that {{cuneiform}}.'},
    {who:'shahmir',face:'wow',scene:'riverCity',say:'In time, people forgot how to read it. Until about 200 years ago, nobody alive could. Those lists waited a very long time for a reader!'},
    {who:'nilofar',face:'happy',scene:'riverCity',say:'A sign can stand for a thing or a number, and later for a sound. It works because people agree what it means.'},
    {who:'nilofar',face:'think',scene:'riverCity',say:'Writing was invented in other places too, such as China and Mesoamerica. That is Mexico and its neighbours today.'},
    {who:'mirchi',face:'smug',scene:'roomOpen',say:'I invented a sign. It is a bite. It means “mine”. Meh-eh!'}
  ],
  why:[
    {q:'But WHY use clay?',a:'Damp clay takes a mark when you press it. Many tablets were then dried in the sun, so the marks stayed.'},
    {q:'Did every tablet get baked in an oven?',a:'No. Many were dried in the sun. Some were baked hard in ovens, or by accident in a fire.'},
    {q:'How can a sign mean a sheep if it does not look like one?',a:'The people using it agreed what it meant. Our number signs work in the same way.'},
    {q:'Did one person invent writing for everybody?',a:'No. It was invented in more than one place, such as Mesopotamia, China and Mesoamerica.'}
  ],
  turn:[
    {type:'teach',c:'sign-keep',q:'Mirchi says: “My memory has holes. Clay has not. The clay wins.” Zimal is not so sure. What do you tell Zimal?',opts:[{t:'A really good memory is just as safe',m:'sign-memory'},{t:'Clay was for stories, not for counting',m:'sign-story'},'Mirchi is right: the marks do not change'],a:2,why:'People can forget or mix things up. The pressed marks stay as they are.',hint:'Which can change in a year: a thought, or a mark in dry clay?'},
    {type:'fill',c:'sign-keep',q:'A storekeeper marks on clay how many jars came in. She has made a ___.',bank:[{t:'story',m:'sign-story'},'record','riddle'],a:'record',why:'It is something written down to keep, so that nobody has to remember it.',uses:['record'],hint:'It keeps a number safe for later.'},
    {type:'order',c:'sign-code',q:'Put the story of cuneiform in order.',items:['The signs are small pictures','The signs are made of wedges','Nobody alive can read them','People can read them again'],why:'Pictures came first, wedges later. About 200 years ago people could read them again.',uses:['cuneiform'],hint:'Which looks more like a drawing: the early signs or the late ones?'},
    {c:'sign-code',q:'Why could a circle with a cross in it mean “sheep” to a storekeeper?',opts:['People had agreed that it meant sheep',{t:'It was drawn to look just like a sheep',m:'sign-look'},{t:'One person taught it to the whole world',m:'sign-once'}],a:0,why:'A sign works when the people using it agree what it means.',hint:'Does a circle really look like a sheep?'},
    {c:'sign-code',q:'Zimal asks: “Did one clever person give writing to everybody?” What is true?',opts:[{t:'Yes, one person made it for every land',m:'sign-once'},{t:'Yes, and each sign was a perfect picture',m:'sign-look'},'No, it was invented in several places'],a:2,why:'Writing was invented in Mesopotamia, and also in places such as China and Mesoamerica.',hint:'Think of the other places Nilofar Khanum named.'},
    {type:'num',c:'sign-code',hard:true,q:'A tablet has one round dent for ten and seven small dents for one each. How many is that?',a:17,unit:'',min:0,max:30,step:1,why:'One ten and seven ones make 17.',hint:'What is the round dent worth?'},
    {c:'sign-keep',transfer:true,q:'Your family lends books to friends. How can you know next month who has which?',opts:[{t:'Trust whoever has the best memory',m:'sign-memory'},'Write each name and book on a list',{t:'Tell a long tale about each of the books',m:'sign-story'}],a:1,why:'A list is a record. It stays the same when people forget.',hint:'What did the storekeeper do?'}
  ],
  more:[
    {c:'sign-keep',q:'A gardener has planted many seeds. She wants to know the number next spring. What is safest?',opts:['Write the number down and keep it',{t:'Trust her memory, which is very good',m:'sign-memory'},{t:'Make up a story about the seeds',m:'sign-story'}],a:0,why:'A record keeps the number safe when memory changes.'},
    {c:'sign-keep',q:'What were most of the oldest clay tablets used for?',opts:[{t:'Telling long tales for fun at night',m:'sign-story'},{t:'Very little, as memory was just as safe',m:'sign-memory'},'Showing who had what, and how many'],a:2,why:'Most of the oldest clay tablets found so far are records.'},
    {c:'sign-code',q:'In a club room, a green dot on a box means “books”. Why does the dot work?',opts:[{t:'A dot looks exactly like a book',m:'sign-look'},'The members agree what it means',{t:'One person chose every sign there is',m:'sign-once'}],a:1,why:'A sign works because people agree on its meaning.'},
    {c:'sign-code',q:'Old writing is found in China, and also far away in Mesoamerica (Mexico and its neighbours today). Which is true?',opts:['People invented writing more than once',{t:'One inventor went to every land to teach',m:'sign-once'},{t:'Each sign had to be a perfect picture',m:'sign-look'}],a:0,why:'Writing was invented in more than one place.'}
  ],
  recall:[
    {c:'city-spare',q:'A village’s farmers grow more rice than they eat. What can some other people now do?',opts:[{t:'Nothing else, as all must grow rice',m:'city-everyone'},'Spend their days making tools or mats',{t:'Wake up in a great city the next day',m:'city-sudden'}],a:1,why:'Spare food frees some people for other jobs.',hint:'Who eats the extra rice?'},
    {c:'time-bce',q:'A card says 300 BCE and another says 900 BCE. Which date is nearer to today?',opts:['300 BCE, the smaller BCE number',{t:'900 BCE, the bigger BCE number',m:'time-bigger'},{t:'Neither, since BCE years come after CE',m:'time-swap'}],a:0,why:'BCE numbers count down as time goes on, so 300 BCE is nearer to us.',hint:'Think of counting backwards.'},
    {c:'city-cause',q:'A park gets new swings and new benches. Soon it is full of people. What is fairest to say?',opts:[{t:'The swings did it, and nothing else did',m:'city-single'},{t:'It is all good, with nothing hard in it',m:'city-good'},'Both may have helped, and it may be noisy'],a:2,why:'A change often has more than one cause, and it can bring good things and hard things.',hint:'Count the new things. Then think of a very full park.'}
  ],
  gadget:{id:'clayTablet',name:'Clay Tablet',line:'Press it and it keeps your number. It does not forget, even if you do.'},
  next:{beats:[
    {who:'shahmir',face:'think',scene:'roomOpen',holds:{shahmir:'listOpen'},say:'Now I can read our paper. Camel, 1 stroke. Leaf, 1 stroke. Bead, 3 strokes. Then a shut door with two people, one tall and one small.'},
    {who:'zimal',face:'wow',scene:'roomOpen',say:'It is a list of what is in the box! But wait. The list says three beads, and the box has one.'},
    {who:'nilofar',face:'think',scene:'roomOpen',say:'Would a thief draw the hiding place, with two people beside it? We are guessing no. But we can see three strokes beside that bead.'},
    {who:'narrator',scene:'roomOpen',holds:{shahmir:'noteBook'},say:'Shahmir underlines two things: the two missing beads, and the two people. He says nothing at all.'},
    {who:'zimal',face:'think',scene:'roomOpen',holds:{zimal:'blueBead'},say:'Where does such a blue stone come from? And who has the other two?'}
  ],teaser:'Coming next: The Bead That Crossed the Mountains'}
});
})();
