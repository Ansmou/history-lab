/* World 2, chapter 5 (2.5): The Famous Book Was Wrong. Canvas toy: test three made-up cures for a made-up illness, with and without a group to compare.
   Clue 5: page 5 has been crossed out and answered in two more inks, so at least three people wrote on it. */
(function(){
PL.word({id:'translate',w:'translate',say:'trans-LATE',room:'2.5',mean:'To put the meaning of words into another language.',ex:'Can you translate this letter into English?'});
PL.word({id:'compare',w:'compare',say:'kum-PAIR',room:'2.5',mean:'To look at two things to see what is the same and what is different.',ex:'Compare the two shells. Which is bigger?'});

NEXT.concept({id:'heal-test',name:'Compare before you believe',world:'w2',room:'2.5',sum:'To find out if a cure works, compare with people who did not have it. Even a famous book can be wrong.',dinner:'What do people say cures hiccups? How could we find out fairly?',home:'With a grown-up, put one flower in water and one in an empty cup. Compare them tomorrow. Why do you need both?'});
NEXT.concept({id:'heal-pass',name:'Knowledge needs many hands',world:'w2',room:'2.5',sum:'Knowledge lasts because people copy it, translate it, check it and add to it.',dinner:'What do we know only because somebody older told us?',home:'With a grown-up, ask an older person for a recipe or a tip. Write it down with the name and the date.'});

NEXT.misc({id:'heal-famous',c:'heal-test',kid:'Famous people make mistakes too. A good book can be checked.',parent:'Children may think a famous book or person must be right.',talk:'Ask: how could we check what a book says?'});
NEXT.misc({id:'heal-after',c:'heal-test',kid:'You may have got better anyway. Compare with people who did nothing.',parent:'Children may think that if you get better after a cure, the cure worked.',talk:'Ask: would the cold have gone away without the purple hat?'});
NEXT.misc({id:'heal-lost',c:'heal-pass',kid:'Books burn, get wet and are forgotten. They need people to copy and read them.',parent:'Children may think that once a thing is written down it is safe for good.',talk:'Ask: what would happen to the only copy of a book in a flood?'});
NEXT.misc({id:'heal-plain',c:'heal-pass',kid:'A translator must understand it all, and often finds mistakes to put right.',parent:'Children may think translating is just copying.',talk:'Ask: could you translate a joke word by word?'});

var CURES=[
  {n:'an onion in a sock',pic:'onionSock',one:1,ten:5},
  {n:'a purple hat',pic:'purpleHat',one:0,ten:5},
  {n:'starleaf tea',pic:'starTea',one:0,ten:9}
];
var NONE=5;
/* which of ten people are better: a mixed-up order, so that it looks like a real crowd */
var MIX=[3,7,0,8,5,1,9,4,2,6];

NEXT.episode({
  id:'w2-heal',title:'The Famous Book Was Wrong',world:'w2',room:'2.5',age:'10+',scene:'bookRoom',guest:'rubina',
  concepts:['heal-test','heal-pass'],words:['translate','compare'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{zimal:'crossedPage'},say:'In the reading room of Kahani Sarai, the old inn, everybody is bent over page five. Rubina Apa has come to look at the two stuck pages. “Apa” is a polite word for an older sister.'},
    {who:'rubina',face:'worry',holds:{rubina:'eyeGlass'},say:'My poor patient! Who scribbled on you? Hold still. The page is in brown ink. The scribble is in blue.'},
    {who:'shahmir',face:'think',holds:{shahmir:'crossedPage'},say:'The brown ink says: “For a cough, sleep with an onion in your sock.” Then a blue line goes right through it.'},
    {who:'zimal',face:'happy',say:'An onion! In a sock! The Smelliest Doctor in the World!'},
    {who:'rubina',face:'think',holds:{rubina:'eyeGlass'},say:'And under that, in blue: “I tried this. It did nothing. Rest helped.” So somebody read the page, and tested it.'},
    {who:'nilofar',face:'smug',say:'Good for them. But is one person trying it once enough? How would you find out for certain?'},
    {who:'mirchi',face:'worry',say:'I once had a cough. I ate the onion and then the sock. The cough went away, but nobody would sit with me. Meh-eh!'},
    {who:'shahmir',face:'happy',say:'Riddle: I can cross the sea and stay on a shelf. I speak only when you open me. I can be wrong. What am I?'}
  ],
  predict:{q:'Ten people with a cough try the onion sock. A week later, five are better. Did it work?',c:'heal-test',truth:'cannot',opts:[
    {k:'yes',label:'Yes, five got better',icon:ART.prop('onionSock'),m:'heal-after'},
    {k:'cannot',label:'You cannot tell yet',icon:ART.prop('fairCards')}]},
  toyTip:'Choose a cure and who tries it, then wait a week. Try three tests, and use two groups at least once.',
  toy:function(api){
    var S=api.state;
    S.c=1;S.g=2;S.mode='';S.k=0;S.res=null;S.tried={};S.fair=false;S.log={};S.done=false;
    function clear(){S.mode='';S.k=0;S.res=null;}
    api.stepper('Cure',1,3,1,function(v){S.c=v;clear();});
    api.stepper('Try it on',1,3,2,function(v){S.g=v;clear();});
    api.button('Wait a week ▶',function(){
      if(S.mode==='go')return;
      S.mode='go';S.k=0;S.res=null;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      if(S.mode!=='go')return;
      S.k+=dt;if(S.k<1.4)return;
      var C=CURES[S.c-1];
      S.mode='';S.res={n:S.g===1?C.one:C.ten};S.tried[S.c+'-'+S.g]=true;
      if(S.g===3){S.fair=true;S.log[S.c]=C.ten>NONE+1?'yes':'no';}
      api.say(S.g===1?'One person. That could be luck, good or bad.':S.g===2?C.ten+' of 10 got better. But is that more than with no cure?':C.ten>NONE+1?'Many more got better than with no cure. That is a real clue.':'Just the same as with no cure at all!');
      if(!S.done&&S.fair&&Object.keys(S.tried).length>=3){S.done=true;api.ran({tests:Object.keys(S.tried).length});}
    });
    function face(x,y,better,r){
      circ(x,y,r,better?'#bfe3b4':'#f3d9a8',better?'#1f7a3a':'#a0702a',2.4);
      dot(x-r*.35,y-r*.15,r*.13,'#3a2618');dot(x+r*.35,y-r*.15,r*.13,'#3a2618');
      ctx.strokeStyle='#3a2618';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();
      if(better)ctx.arc(x,y+r*.12,r*.45,.3,Math.PI-.3);else ctx.arc(x,y+r*.8,r*.42,Math.PI+.4,-.4);
      ctx.stroke();
    }
    function crowd(y,total,better){
      for(var i=0;i<total;i++){
        var b=S.res&&(total===1?better>0:MIX[i]<better);
        face(total===1?230:146+i*29,y,b,total===1?20:13);
      }
    }
    api.onDraw(function(){
      MK.bg('room');
      var C=CURES[S.c-1],i,t;
      txt('A cure for the sneezles: '+C.n,260,28,19,'#17395c','center','800');
      panel(8,40,504,66,'#fffdf6','#3f7fa4');
      MK.pic(C.pic,38,73,50);txt('With it',72,79,17,'#17395c','left','800');
      crowd(73,S.g===1?1:10,S.res?S.res.n:0);
      txt(S.res?S.res.n+' of '+(S.g===1?1:10):'?',476,79,17,'#1f6b32','center','800');
      panel(8,114,504,66,S.g===3?'#fffdf6':'rgba(255,253,246,.45)',S.g===3?'#a0702a':'#c9b995');
      if(S.g===3){
        txt('Without it',18,153,17,'#17395c','left','800');
        for(i=0;i<10;i++)face(146+i*29,147,!!S.res&&MIX[i]<NONE,13);
        txt(S.res?NONE+' of 10':'?',476,153,17,'#1f6b32','center','800');
      }else txt('No second group to compare with',260,153,17,'#6b5a3a','center','700');
      t=S.mode==='go'?'Day '+Math.min(7,1+Math.floor(S.k*5))+' of 7...':!S.res?'Who will be better in a week?':S.g===1?(S.res.n?'Better! But was it the cure, or luck?':'Not better. Bad cure, or bad luck?'):S.g===2?'Would they be better without it too?':C.ten>NONE+1?C.ten+' with it, '+NONE+' without: it helps!':NONE+' with it, '+NONE+' without: it did nothing.';
      panel(8,190,504,36,'#fffdf6',S.res&&S.g===3?(C.ten>NONE+1?'#1f7a3a':'#b5301c'):'#c9b995');
      txt(t,260,214,18,S.res&&S.g===3?(C.ten>NONE+1?'#1f6b32':'#8a2a12'):'#46647f','center','800');
      txt('Tested with two groups',260,250,17,'#7a4300','center','800');
      for(i=0;i<3;i++){
        var x=16+i*166;
        panel(x,258,156,46,i===S.c-1?'#fff6dc':'#fffdf6',i===S.c-1?'#17395c':'#c9b995');
        MK.pic(CURES[i].pic,x+28,281,36);
        var l=S.log[i+1];
        if(l==='yes'){MK.tick(x+62,281,9);txt('helps',x+80,287,17,'#1f6b32','left','800');}
        else if(l==='no'){MK.cross(x+62,281,7);txt('no help',x+80,287,17,'#8a2a12','left','800');}
        else txt('?',x+92,288,20,'#8a7a5a','center','800');
      }
      MK.note('a made-up illness, pretend numbers');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='cannot'?'You said you cannot tell yet. That is a doctor’s answer! ':'You said yes, as five got better. It does look like that. ')+'But in our toy, five of ten got better with no cure at all. So the onion did nothing.';}},
    {who:'nilofar',face:'think',say:'Many illnesses go away by themselves. So you must {{compare}}: one group with the cure, and one group without it.'},
    {who:'nilofar',face:'happy',scene:'roundCity',say:'Shut your eyes. Picture Baghdad, in Iraq today, about 1,100 years ago. The doctor al-Razi worked there and in Iran. He wrote that he gave one group a treatment and left another without it, to find out.'},
    {who:'rubina',face:'happy',scene:'roundCity',say:'And the city was full of books! Teams there would {{translate}} books from Greek, Persian and Indian languages into Arabic. They looked for good copies, and put mistakes right.'},
    {who:'nilofar',face:'happy',say:'About 1,000 years ago Ibn Sina put a huge amount of what doctors knew into one great book. Students in Asia and in Europe used it for hundreds of years.'},
    {who:'nilofar',face:'think',say:'Now for the famous mistake. Long before, a great Greek doctor called Galen wrote that blood goes through tiny holes in the wall inside the heart. For about a thousand years most doctors believed it.'},
    {who:'nilofar',face:'happy',say:'Then, nearly 800 years ago, Ibn al-Nafis, a doctor from Damascus who worked in Cairo, wrote: there are no holes there. The blood goes round through the lungs. He was right.'},
    {who:'zimal',face:'wow',say:'He told the most famous doctor of all that he was wrong? The Bravest Pen of All!'},
    {who:'rubina',face:'worry',say:'But for a long time few people far away knew of it. In 1924 an Egyptian doctor found a copy of his words in a library in Berlin. A book can sleep for a very long time.'},
    {who:'shahmir',face:'happy',say:'My riddle was a book. And if you are really ill, ask a grown-up and a real doctor. Not a page. And not a goat.'},
    {who:'mirchi',face:'smug',say:'I do take questions. My answer is always lunch. Meh-eh!'}
  ],
  why:[
    {q:'But WHY did people believe Galen for so long?',a:'He was right about many things, and his books were the best they had. It is hard to doubt a teacher whom everybody trusts.'},
    {q:'Was Galen a bad doctor?',a:'No. He looked hard and wrote down what he thought. A good helper of knowledge can still be wrong, and later people can put it right.'},
    {q:'Why is one person not enough for a test?',a:'One person can be lucky or unlucky. In our toy the onion looked good on one person, and the tea that helped looked bad. Real tests use many more people, and doctors run them with great care. Children never test medicines.'},
    {q:'Why did translating matter so much?',a:'It let people read what others had worked out in far-off lands, long before. Without copies and translations many old books would be gone.'}
  ],
  turn:[
    {type:'teach',c:'heal-test',q:'Mirchi says: “I had hiccups. I stood on a brick. They stopped. So bricks cure hiccups!” What do you tell her?',opts:[{t:'Yes, as they stopped right after it',m:'heal-after'},'They may have stopped without a brick',{t:'Look in a famous book, and trust it',m:'heal-famous'}],a:1,why:'Hiccups go away by themselves. You would have to compare with no brick.',hint:'What happens to hiccups if you do nothing?'},
    {type:'fill',c:'heal-pass',q:'A book is in Greek. You put its meaning into Arabic. You ___ it.',bank:['translate',{t:'photograph',m:'heal-plain'},'invent'],a:'translate',why:'To translate is to put the meaning into another language.',uses:['translate'],hint:'It is about two languages.'},
    {type:'order',c:'heal-pass',q:'Put the journey of the idea about the heart in order.',items:['Galen writes that there are tiny holes','Galen’s books are put into Arabic','Ibn al-Nafis writes that there are none','The page by Ibn al-Nafis is found again'],why:'First Galen, then the translators, then Ibn al-Nafis, then the find in 1924.',hint:'The mistake has to come before it is put right.'},
    {c:'heal-test',q:'A shop says: “Eight of ten people slept well with our pillow!” What should you ask?',opts:[{t:'Is the shop a very famous one?',m:'heal-famous'},{t:'Nothing: eight is more than two',m:'heal-after'},'How many sleep well without it?'],a:2,why:'You need something to compare with.',uses:['compare'],hint:'Eight sounds like a lot. What would you need to know to be sure?'},
    {c:'heal-pass',q:'There is just one copy of a good book in the whole world. Why is that a worry?',opts:['If it burns or is lost, so is what it says',{t:'It is no worry, as written things are safe',m:'heal-lost'},{t:'It cannot be put into other languages now',m:'heal-plain'}],a:0,why:'Copies in many places keep knowledge safe.',hint:'What might damp do to it? Ask Rubina Apa.'},
    {type:'num',c:'heal-test',hard:true,q:'With starleaf tea, 9 of 10 people were better. Without it, 5 of 10 were. How many more got better with the tea?',a:4,unit:'people',min:0,max:10,step:1,why:'9 take away 5 is 4. That difference is what tells you something.',hint:'Take one number away from the other.'},
    {c:'heal-test',transfer:true,q:'You sing to your bean plant and it grows. Does singing help beans?',opts:[{t:'Yes, because it grew after the singing',m:'heal-after'},'Grow some without it, then compare',{t:'Ask the best-known singer in the town',m:'heal-famous'}],a:1,why:'It might have grown as well in silence. Compare some beans with singing and some without.',hint:'What do beans do when nobody sings?'}
  ],
  more:[
    {c:'heal-test',q:'A well-known writer says that carrots make you run faster. What is the best way to find out?',opts:['Time a group with and a group without',{t:'Believe it, since the writer is famous',m:'heal-famous'},{t:'Eat one, run, and see if it feels fast',m:'heal-after'}],a:0,why:'Two groups give you something to compare.'},
    {c:'heal-test',q:'A boy wears special socks and his cold goes away in a week. What is most likely?',opts:[{t:'The socks have cured his cold',m:'heal-after'},{t:'They work: a famous singer has some',m:'heal-famous'},'It would have gone in any case'],a:2,why:'Most colds go away by themselves.'},
    {c:'heal-pass',q:'Why did translators long ago look for several copies of the same book?',opts:[{t:'Just to have more books on the shelf',m:'heal-plain'},'To find mistakes and put them right',{t:'They did not: one copy is always safe',m:'heal-lost'}],a:1,why:'Comparing copies shows where somebody made a slip.'},
    {c:'heal-pass',q:'A clever idea was written down once, and then forgotten for hundreds of years. What does that show?',opts:['Ideas need readers as well as writers',{t:'It was safe, so nobody had to read it',m:'heal-lost'},{t:'Its words were copied without thinking',m:'heal-plain'}],a:0,why:'A page that nobody reads cannot help anybody.'}
  ],
  recall:[
    {c:'clock-mix',q:'A boy joins an old lamp and a bicycle bell to make a new kind of night signal. Is that a real invention?',opts:[{t:'No, since the lamp is an old idea',m:'clock-cheat'},{t:'No, as he did not start from nothing',m:'clock-scratch'},'Yes, he joined old things in a new way'],a:2,why:'Inventions often join older ideas in a new way.',hint:'What was inside the elephant clock?'},
    {c:'clock-limit',q:'Which way of telling the time is best?',opts:['It depends on where and when you use it',{t:'A shadow clock, in any place at all',m:'clock-best'},{t:'A new one, as old ones were all silly',m:'clock-silly'}],a:0,why:'Each one works in some places and fails in others.',hint:'Think of a cloudy day, and then of a freezing night.'},
    {c:'map-join',q:'Four friends each know one part of a forest. How do they make a map of it all?',opts:[{t:'Pick one friend to draw it alone',m:'map-alone'},'Join the four parts and check the edges',{t:'Draw every story anybody tells them',m:'map-all'}],a:1,why:'Join the reports, and check where they do not agree.',hint:'Does any one of them know the whole forest?'}
  ],
  gadget:{id:'fairCards',name:'Fair-Test Cards',line:'One card says “with”. One says “without”. Do not believe a cure until you have both.'},
  next:{beats:[
    {who:'rubina',face:'wow',holds:{rubina:'eyeGlass'},say:'Wait. There is a third ink here, right at the bottom. It is green. Two tiny words: “Here too.”'},
    {who:'shahmir',face:'wow',holds:{shahmir:'crossedPage'},say:'Brown wrote it. Blue tested it. Green tested it again. Three inks, and three kinds of handwriting. That is three people on ONE page!'},
    {who:'zimal',face:'think',say:'Then my rich writer is out. And the clever one. And the one who lived here for years. I am running out of writers!'},
    {who:'rubina',face:'happy',holds:{rubina:'stuckPages'},say:'The two stuck pages are nearly free. Give me one more day, and no goats.'},
    {who:'nilofar',face:'think',holds:{nilofar:'archPage'},say:'Then tomorrow we look at page six. It is a doorway made of stones, with no mud between them. How does that stay up?'}
  ],teaser:'Coming next: The Stone in the Middle'}
});
})();
