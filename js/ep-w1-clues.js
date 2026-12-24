/* World 1 "The Old Inn", chapter 1 (1.1): The Box in the Wall. Canvas toy: six travellers; lay clues on the tray and see who still fits. */
(function(){
PL.word({id:'history',w:'history',say:'HISS-tuh-ree',room:'1.1',mean:'Working out what happened in the past.',ex:'We used history to find out who slept in room four.',formal:'History is the study of the past, using evidence.'});
PL.word({id:'evidence',w:'evidence',say:'EV-ih-dunss',room:'1.1',mean:'Something we can see or check, which helps us work out what happened.',ex:'A tuft of wool on the floor is evidence.',formal:'Evidence is information used to support or test an idea about what happened.'});

NEXT.concept({id:'clue-see',name:'Seeing and guessing are different',world:'w1',room:'1.1',sum:'What we can see is evidence. What we work out from it is a guess until more evidence backs it. Everyday things count.',dinner:'Look at the table after a meal. What can we see, and what are we guessing?',home:'With a grown-up, pick one shelf. Say three things you can see, then one thing you are guessing from them.'});
NEXT.concept({id:'clue-join',name:'Clues are stronger together',world:'w1',room:'1.1',sum:'One clue often fits many answers. Clues together make a stronger answer, and some things stay unknown.',dinner:'Can you think of a question where one clue is not enough?',home:'With a grown-up, hide a spoon. Give one clue, then another, and see how many places still fit after each.'});

NEXT.misc({id:'clue-guess',c:'clue-see',kid:'A good guess is still a guess. Say what you can see first, and then what you are guessing.',parent:'Children often treat a sensible guess as if it were something they had seen.',talk:'Ask: which part did you see, and which part did you work out?'});
NEXT.misc({id:'clue-gold',c:'clue-see',kid:'Crumbs and wool can tell us about the past too. A thing does not need to be gold or grand.',parent:'Children may think only treasure and grand things tell us about the past.',talk:'Ask: what could someone learn about us from our bin of scraps?'});
NEXT.misc({id:'clue-one',c:'clue-join',kid:'One clue often fits many answers. Look for another before you make up your mind.',parent:'Children often settle on the first answer that fits one clue.',talk:'Ask: who else would that clue fit?'});
NEXT.misc({id:'clue-all',c:'clue-join',kid:'Some things stay unknown, however long we look. It is fine to say “we do not know”.',parent:'Children may think that enough staring at clues will tell us everything.',talk:'Ask: what could these clues never tell us?'});

var PEOPLE=[
  {n:'weaver',col:'#c9746a',has:['wool','thread','dye']},
  {n:'shepherd',col:'#8a9a5b',has:['wool']},
  {n:'farmer',col:'#b08a4f',has:['wool']},
  {n:'tailor',col:'#6f87a8',has:['thread']},
  {n:'potter',col:'#b96f45',has:['dye']},
  {n:'baker',col:'#9b7aa5',has:['flour']}
];
var PIC={wool:'woolTuft',thread:'blueThread',dye:'blueDrips',drips:'blueDrips',crumbs:'crumbs'};
var CLUE={wool:{need:'wool',word:'wool'},thread:{need:'thread',word:'thread'},crumbs:{need:null,word:'crumbs'},drips:{need:'dye',word:'drips'}};

function fits(p,tray){
  return tray.every(function(k){var need=CLUE[k].need;return !need||p.has.indexOf(need)>-1;});
}
function sack(x,y){
  ctx.fillStyle='#fbf7ec';ctx.strokeStyle='#7a5320';ctx.lineWidth=2;
  rr2(x-9,y-7,18,18,6);ctx.fill();ctx.stroke();
  line2(x-6,y-11,x,y-7,'#7a5320',2);line2(x+6,y-11,x,y-7,'#7a5320',2);
}

NEXT.episode({
  id:'w1-clues',title:'The Box in the Wall',world:'w1',room:'1.1',age:'8+',scene:'roomFour',guest:'gulzar',
  serial:'The Case of the Box in the Wall',opener:'A hollow brick. A little box. Who hid it, when, and why?',
  concepts:['clue-see','clue-join'],words:['history','evidence'],
  hook:[
    {who:'narrator',fx:'whoosh',say:'Kahani Sarai is an old inn for travellers, with rooms round a yard. “Sarai” means an inn. A small crew is mending it.'},
    {who:'narrator',say:'Nilofar Khanum mends old buildings. “Khanum” is a polite word for a lady. In room four, Mistri Gulzar taps the wall. “Mistri” means a master builder.'},
    {who:'gulzar',face:'happy',say:'Good morning, bricks. Tock. Tock. TOCK. Hear that? This low one sounds hollow.'},
    {who:'zimal',face:'wow',say:'Treasure! The Lost Gold of Room Four!'},
    {who:'shahmir',face:'think',say:'Let me write that down. One hollow brick. I will stick on a label: Number One.'},
    {who:'mirchi',face:'happy',say:'I ate Number One. It was tasty. Meh-eh!'},
    {who:'nilofar',face:'smug',say:'Paper is not goat food, Mirchi. Do not rush the brick. It has been waiting. Gulzar will ease it out, as old walls are for grown-ups.'},
    {who:'nilofar',face:'happy',say:'First, let us practise. Pretend that a hundred years ago someone slept here and left four small things on the floor. Who was it?'},
    {who:'zimal',face:'think',say:'Wool, a blue thread, some crumbs and blue drips. But how do we KNOW who?'}
  ],
  predict:{q:'Is one good clue enough to find the right traveller?',c:'clue-join',truth:'not',opts:[
    {k:'yes',label:'Yes, one good clue will do',icon:ART.prop('woolTuft'),m:'clue-one'},
    {k:'not',label:'No, one is not enough',icon:ART.prop('clueTray')}]},
  toyTip:'Lay clues on the tray. Try three different clues and get down to one traveller. Then ask for the name.',
  toy:function(api){
    var S=api.state;
    S.tray=[];S.used={};S.asked=false;
    function left(){return PEOPLE.filter(function(p){return fits(p,S.tray);}).length;}
    function check(){
      if(Object.keys(S.used).length>=3&&left()===1)api.ran({clues:Object.keys(S.used).length,left:1});
    }
    function lay(k){
      if(S.tray.indexOf(k)<0)S.tray.push(k);
      S.used[k]=true;
      if(window.SFX&&SFX.pop)SFX.pop();
      var n=left();
      api.say(k==='crumbs'?'Everybody eats bread. Crumbs rule nobody out.':n===1?'One traveller still fits.':n+' travellers still fit.');
      check();
    }
    api.button('Wool',function(){lay('wool');});
    api.button('Blue thread',function(){lay('thread');});
    api.button('Crumbs',function(){lay('crumbs');});
    api.button('Blue drips',function(){lay('drips');});
    api.button('Find the name',function(){S.asked=true;api.say('No clue here tells us a name.');});
    api.button('Start again',function(){S.tray=[];S.asked=false;});
    api.onTick(function(){});
    api.onDraw(function(){
      MK.bg('room');
      panel(6,4,508,74);
      txt('Everybody here eats bread.',260,26,17,'#17395c','center','800');
      txt('On the tray:',16,62,17,'#46647f','left','700');
      if(!S.tray.length)txt('no clues yet',130,62,17,'#7a5320','left','700');
      S.tray.forEach(function(k,i){
        var x=138+i*98;
        MK.pic(PIC[k],x,56,34);txt(CLUE[k].word,x+19,62,17,'#17395c','left','700');
      });
      PEOPLE.forEach(function(p,i){
        var cx=44+i*86.4,ok=fits(p,S.tray);
        panel(cx-42,82,84,208,ok?'#fff6dc':'#e6e6e6',ok?'#e0b86a':'#b9b9b9');
        MK.folk(cx,172,84,p.col,{dim:!ok});
        txt(p.n,cx,194,17,ok?'#17395c':'#6b7480','center','800');
        p.has.forEach(function(h,j){
          var y=214+j*29;
          if(h==='flour')sack(cx-30,y);else MK.pic(PIC[h],cx-30,y,20);
          txt(h,cx-19,y+6,17,ok?'#17395c':'#6b7480','left','700');
        });
        if(!ok)MK.cross(cx,128,28);
      });
      var n=left();
      txt('Still fit: '+n,260,312,26,'#7a4300','center','800');
      if(S.asked)txt('Name: no clue here tells us.',260,334,17,'#a5301c','center','800');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='not'?'You said one clue would not be enough. Right! ':'You said one good clue would do. It feels that way, until you count. ')+'Wool fits three travellers, and blue thread fits two.';}},
    {who:'nilofar',face:'think',say:'Join two clues, such as wool and thread, and one traveller is left: the weaver. But no clue gave us a name, so the name stays unknown.'},
    {who:'shahmir',face:'think',say:'Crumbs looked like a clue, but they ruled out nobody. I am writing that down twice.'},
    {who:'nilofar',face:'happy',say:'The things on your tray are {{evidence}}: what we can see. “It was the weaver” is what we worked out. More clues could back it up.'},
    {who:'nilofar',face:'happy',say:'{{history|History}} is working out what happened in the past, and a historian is someone who does that. Wool and crumbs count, just as gold does. Old rubbish heaps can show what people ate.'},
    {who:'narrator',scene:'roomOpen',fx:'swish',say:'Out comes the brick. Inside sits a little box: a clay camel, one blue bead, a dried leaf and a folded paper covered in marks.'},
    {who:'narrator',scene:'roomOpen',say:'The hole is low, about as high as Zimal’s shoulder. In the old mud between the bricks are thumbprints: some small, some a bit bigger.'},
    {who:'nilofar',face:'think',scene:'roomOpen',say:'We can see small thumbprints. We are guessing that children made them. Well done: you kept the two apart like a historian.'},
    {who:'gulzar',face:'think',scene:'roomOpen',say:'I lived here when I was very small. I remember the mulberry tree, and the smell of tea. Not much else.'},
    {who:'mirchi',face:'happy',scene:'roomOpen',say:'I can see a dried leaf. I am guessing it is my lunch. Meh-eh!'}
  ],
  why:[
    {q:'But WHY is one clue not enough?',a:'One clue often fits many people. Wool fits a weaver, a shepherd and a farmer who keeps sheep.'},
    {q:'Can old crumbs really tell us anything?',a:'Yes. Old rubbish shows what people ate and used. These crumbs just could not tell one traveller from another.'},
    {q:'Will clues ever tell us everything?',a:'No. Some things stay unknown, like the name here. It is fine to say “we do not know”.'},
    {q:'What if I find something old?',a:'Leave it where it is and tell a grown-up. Where it lies is a clue too. Old walls and holes are for grown-ups to check.'}
  ],
  turn:[
    {type:'teach',c:'clue-see',q:'Mirchi says: “I see crumbs. So the baker slept here. Meh-eh!” What do you tell her?',opts:[{t:'Yes, bakers make bread, so that settles it',m:'clue-guess'},'Crumbs are real, but anybody can eat bread',{t:'No, crumbs are far too small and dull to count',m:'clue-gold'}],a:1,why:'The crumbs are what we can see. “The baker” is a guess, and crumbs fit everybody.',hint:'Who eats bread?'},
    {type:'fill',c:'clue-join',q:'Wool fits three travellers. Wool and blue drips together fit one. Joining clues made the answer ___.',bank:['stronger',{t:'sure about everything',m:'clue-all'},{t:'no different at all',m:'clue-one'}],a:'stronger',why:'Two clues together leave fewer travellers, so the answer is stronger. Some things still stay unknown.',uses:['evidence'],hint:'Count how many fit before and after.'},
    {type:'order',c:'clue-see',q:'Put the steps in order, from looking to checking.',items:['Look closely at the floor','Say what you can see','Guess what it might mean','Hunt for more clues to back the guess'],why:'Seeing comes before guessing, and a guess needs more evidence behind it.',hint:'What must you do before you can say anything?'},
    {c:'clue-see',q:'A digger finds an old clay pot with some grains inside. Which of these can she SEE?',opts:[{t:'That a big family once cooked the grains',m:'clue-guess'},{t:'Nothing useful at all, as a pot is not gold',m:'clue-gold'},'Some grains lying inside the old clay pot'],a:2,why:'She can see the pot and the grains. Who cooked them is a guess.',uses:['evidence'],hint:'Which one could a camera show?'},
    {type:'num',c:'clue-join',hard:true,q:'Start with an empty tray. Then lay down two clues: wool and crumbs. How many travellers still fit?',a:3,unit:'travellers',min:0,max:6,step:1,wrong:{'1':'clue-one'},why:'Wool leaves the weaver, the shepherd and the farmer. Crumbs rule out nobody, so it stays 3.',hint:'Who eats bread?'},
    {c:'clue-join',transfer:true,q:'You find muddy paw marks by the door. What would help you learn whose they are?',opts:[{t:'Nothing: paw marks always mean the cat',m:'clue-one'},{t:'Staring until the marks tell you all',m:'clue-all'},'Another clue, such as a tuft of fur'],a:2,why:'Two clues together can rule out more animals than one. They may still not tell you its name.',hint:'What did the second clue do for the travellers?'}
  ],
  more:[
    {c:'clue-see',q:'A muddy boot stands by a gate. What are we guessing, not seeing?',opts:['That its owner has been out in a field',{t:'That there is some mud stuck on the boot',m:'clue-guess'},{t:'Nothing, as an old boot tells us nothing',m:'clue-gold'}],a:0,why:'We can see the mud. Where the owner walked is something we work out.'},
    {c:'clue-see',q:'Which could help someone learn what people ate long ago?',opts:[{t:'A gold ring, since only treasure helps',m:'clue-gold'},'Fruit stones from an old rubbish heap',{t:'A good guess about their favourite dinner',m:'clue-guess'}],a:1,why:'Old rubbish shows what people ate and used.'},
    {c:'clue-join',q:'A ball is missing. You know only that a child took it, and five children were there. What should you do next?',opts:[{t:'Pick one child, as one clue is plenty',m:'clue-one'},'Look for a second clue before you decide',{t:'Keep thinking until that clue names the child',m:'clue-all'}],a:1,why:'One clue that fits five children cannot pick one of them.'},
    {c:'clue-join',q:'An old cup has a chip and tea stains. Who last drank from it?',opts:['We may never know, as the cup does not say',{t:'Look long enough and the cup will tell us',m:'clue-all'},{t:'A tea seller, as one stain is enough proof',m:'clue-one'}],a:0,why:'The stains show that somebody used the cup. They do not tell us who.'}
  ],
  recall:[
    {c:'clue-see',q:'A bird’s feather lies on a windowsill. What can you say for sure from seeing it?',opts:[{t:'A bird has made a nest inside the room',m:'clue-guess'},'A feather is lying on the windowsill now',{t:'Nothing, because a feather is not precious',m:'clue-gold'}],a:1,why:'You can see the feather. Anything about how it got there is a guess.',hint:'Say only what your eyes show.'},
    {c:'clue-join',q:'A lost glove is small and red. Three friends have small hands and two have red gloves. How can you find the owner?',opts:['Use both clues together and see who fits',{t:'Use one clue, since one is always enough',m:'clue-one'},{t:'Wait, as the glove will tell you everything',m:'clue-all'}],a:0,why:'Two clues together can rule out more friends than one.',hint:'Who fits both?'},
    {c:'clue-see',q:'There are wet footprints on a dry step. Which part is a guess?',opts:[{t:'No part, since footprints are just dirty water',m:'clue-gold'},{t:'That the step has wet marks on it',m:'clue-guess'},'That somebody walked through water'],a:2,why:'The marks are what you can see. The walk through water is worked out from them.',hint:'Which part did nobody see happen?'}
  ],
  gadget:{id:'clueTray',name:'Clue Tray',line:'Lay clues side by side and see who still fits. It holds crumbs too, though Mirchi has views on that.'},
  next:{beats:[
    {who:'shahmir',face:'think',scene:'roomOpen',say:'So: what we can see goes in one list, and what we are guessing goes in another. And a list of the lists.'},
    {who:'zimal',face:'cheer',scene:'roomOpen',say:'I name it the Great Camel Box of Room Four! Look how dusty it is.'},
    {who:'zimal',face:'cheer',scene:'roomOpen',say:'It must be thousands of years old!'},
    {who:'nilofar',face:'smug',scene:'roomOpen',say:'Must it? Then let us ask the wall.'}
  ],teaser:'Coming next: Everything Was Yesterday'}
});
})();
