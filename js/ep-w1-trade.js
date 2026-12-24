/* World 1 "The Old Inn", chapter 5 (1.5): The Bead That Crossed the Mountains. Canvas toy: load a donkey and send it along eight stops.
   Clue 5: the guest book says the stone trader gave the children three blue beads. The bead on the plumb line is noticed in the last beats only.
   Gulzar is on stage all chapter (guest), so his plumb line can be seen while everybody talks about the stone, and is in the picture when it is noticed. */
(function(){
PL.word({id:'trade',w:'trade',say:'TRAYD',room:'1.5',mean:'Giving one thing to get another thing.',ex:'Rehan made a trade: two shells for one smooth pebble.'});
PL.word({id:'lapis',w:'lapis lazuli',say:'LAP-iss LAZ-you-lee',room:'1.5',mean:'A deep blue stone.',ex:'The little blue stone was lapis lazuli.'});

NEXT.concept({id:'trade-both',name:'Both sides can gain in a trade',world:'w1',room:'1.5',sum:'People trade when each side has plenty of one thing and wants another, so both can gain.',dinner:'When did a swap make both of us happy?',home:'With a grown-up, find two things at home that you have plenty of. Talk about what you might swap each one for.'});
NEXT.concept({id:'trade-far',name:'Goods and ideas travel far',world:'w1',room:'1.5',sum:'Goods can travel very far, passed from trader to trader, and ideas travel with them.',dinner:'Which things at our table came from far away? How many people might have passed them on?',home:'With a grown-up, pass a spoon and a clapping pattern along a line of people. Do both reach the end unchanged?'});

NEXT.misc({id:'trade-lose',c:'trade-both',kid:'A trade does not need a loser. Each side can get something it wanted more.',parent:'Children may think that in every trade one side loses.',talk:'Ask: why would two people agree to a swap?'});
NEXT.misc({id:'trade-plenty',c:'trade-both',kid:'Where there is plenty of a thing, people do not need more. It is wanted where it is rare.',parent:'Children may think a thing is wanted most where there is most of it.',talk:'Ask: would you carry sand to a beach?'});
NEXT.misc({id:'trade-one',c:'trade-far',kid:'One walker did not have to do it all. Goods can pass from trader to trader.',parent:'Children may picture one trader carrying goods the whole way.',talk:'Ask: how could a parcel get far if nobody walked the whole road?'});
NEXT.misc({id:'trade-things',c:'trade-far',kid:'Ideas travel too. People who meet can show each other games and ways of doing things.',parent:'Children may think only things travel, not ideas.',talk:'Ask: who taught you a game, and who taught them?'});

var LOADS=[
  {n:'barley',pic:'barleySack'},
  {n:'cloth',pic:'clothRoll'},
  {n:'blue stone',pic:'blueStone'}
];
var PLACE=['the river city','the mountains'];
var COL=['#c9746a','#5f8f5f','#7a5a9c','#b07a2f'];
var STEP=.34,END=9;
function result(load,to){
  if(load===0)return {happy:false,why:'Nothing left to trade: the donkey ate it all.'};
  if(load===1)return to===0?{happy:false,why:'River city: “We weave plenty here.”'}:{happy:true,why:'Mountains: “Just what we want!”'};
  return to===0?{happy:true,why:'River city: “We have none. Beautiful!”'}:{happy:false,why:'Mountains: “The hill is full of it.”'};
}
/* position p (0 = setting off, 1..8 = the stops, 9 = arrived) to an x on the canvas */
function px(p,to){
  var x=p<=1?62+p*44:p<=8?106+(p-1)*44:414+(p-8)*44;
  return to===0?520-x:x;
}
function bundles(load,p){
  if(load===0)return 8-Math.min(8,Math.floor(p+.001));
  return p>=4?7:8;
}

NEXT.episode({
  id:'w1-trade',title:'The Bead That Crossed the Mountains',world:'w1',room:'1.5',age:'10+',scene:'roomOpen',guest:'gulzar',
  concepts:['trade-both','trade-far'],words:['trade','lapis'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{zimal:'blueBead'},say:'In room four of Kahani Sarai (“sarai” means an inn), Mistri Gulzar is mending the wall. Zimal holds the blue bead up to the light. Nilofar Khanum leans in. “Khanum” is a polite word for a lady.'},
    {who:'nilofar',face:'happy',holds:{zimal:'blueBead'},say:'I know this deep blue stone. It is called lapis lazuli. Long ago, the main mines for it were in high mountains, in Afghanistan today.'},
    {who:'zimal',face:'wow',holds:{zimal:'blueBead'},say:'The Royal Blue Pebble of Somebody! Did it walk here by itself?'},
    {who:'nilofar',face:'think',say:'More than 4,500 years ago, the same kind of stone was reaching the city of Ur, in Iraq today. Ur is more than 2,000 km from the mines.'},
    {who:'shahmir',face:'think',say:'There were no lorries. I have written “no lorries” and underlined it. So how?'},
    {who:'mirchi',face:'happy',say:'I could carry it. In my tummy. Very safe. Meh-eh!'},
    {who:'nilofar',face:'happy',scene:'stoneRoad',say:'Shut your eyes. Picture a stony path under snowy mountains, with donkeys carrying packs.'},
    {who:'shahmir',face:'happy',scene:'stoneRoad',say:'Riddle: I carry the load, but I do not own it. I stop for lunch, and lunch may be the load. What am I?'}
  ],
  predict:{q:'Which load is worth sending the whole long way?',c:'trade-both',truth:'stone',opts:[
    {k:'barley',label:'Sacks of barley',icon:ART.prop('barleySack'),m:'trade-plenty'},
    {k:'stone',label:'Blue stone',icon:ART.prop('blueStone')}]},
  toyTip:'Choose a load and where it goes, then set off. Try three different journeys and find a happy trade.',
  toy:function(api){
    var S=api.state;
    S.load=2;S.to=2;S.p=0;S.mode='';S.res=null;S.tried={};S.happy=false;S.done=false;
    function reset(){S.p=0;S.mode='';S.res=null;}
    api.stepper('Load',1,3,2,function(v){S.load=v;reset();});
    api.stepper('Going to',1,2,2,function(v){S.to=v;reset();});
    api.button('Set off ▶',function(){
      if(S.mode==='go')return;
      S.p=0;S.res=null;S.mode='go';if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){reset();});
    api.onTick(function(dt){
      if(S.mode!=='go')return;
      S.p+=dt/STEP;
      if(S.p<END)return;
      S.p=END;S.mode='';S.res=result(S.load-1,S.to-1);
      S.tried[S.load+'-'+S.to]=true;if(S.res.happy)S.happy=true;
      api.say(S.res.happy?'A happy trade! Both sides get something they wanted.':S.load===1?'The donkey ate the barley on the way.':'No trade. They have plenty of that already.');
      if(!S.done&&S.happy&&Object.keys(S.tried).length>=3){S.done=true;api.ran({journeys:Object.keys(S.tried).length});}
    });
    api.onDraw(function(){
      MK.bg('road');
      var l=S.load-1,to=S.to-1,L=LOADS[l],p=S.p,i;
      var who=p<=2?0:p<=4?1:p<=6?2:3,dir=to===0?-1:1,x=px(p,to),left=bundles(l,p);
      panel(8,6,504,56,'#fffdf6','#9cc0d8');
      if(S.res){
        if(S.res.happy)MK.tick(30,24,10);else MK.cross(30,22,9);
        txt(S.res.happy?'Happy trade':'No trade',52,29,19,S.res.happy?'#1f6b32':'#8a2a12','left','800');
        txt(S.res.why,20,53,17,'#17395c','left','700');
      }else{
        txt('Load: '+L.n+'. Going to '+PLACE[to]+'.',260,28,18,'#17395c','center','800');
        txt(S.mode==='go'?'Trader '+(who+1)+' leads the donkey.':'Four traders share the road.',260,52,17,'#46647f','center','700');
      }
      /* the two ends */
      MK.pic('cityGate',36,90,48);MK.pic('mountain',486,90,50);
      txt('river city',8,192,17,'#17395c','left','800');
      txt('mountains',512,192,17,'#17395c','right','800');
      line2(30,174,490,174,'#a8865a',6);
      for(i=0;i<8;i++){
        var sx=px(i+1,to);
        circ(sx,174,6,'#fffdf6','#7a5a2a',2);
        txt(String(i+1),sx,196,17,'#4a3015','center','700');
      }
      /* the four traders: each one walks two stops */
      for(i=0;i<4;i++){
        var mx=(px(2*i+1,to)+px(2*i+2,to))/2;
        line2(mx-34,204,mx+34,204,COL[i],4);
        MK.folk(mx,262,52,COL[i],{dim:i===who});
        txt('trader '+(i+1),mx,281,17,'#17395c','center','700');
      }
      /* the walker and the donkey */
      MK.folk(x+dir*30,170,62,COL[who]);
      ctx.save();ctx.translate(x-dir*6,142);ctx.scale(dir,1);MK.pic('donkey',0,0,60);ctx.restore();
      /* the bundles */
      txt('Bundles: '+left+' of 8',12,308,18,'#17395c','left','800');
      for(i=0;i<8;i++){
        var bx=190+i*40;
        if(i<left)MK.pic(L.pic,bx,302,32);
        else{panel(bx-13,289,26,26,'rgba(255,253,246,.5)','#8a7a5a');MK.cross(bx,302,7);}
      }
      if(left<8)txt(l===0?'the donkey eats 1 a stop':'1 swapped for donkey food',12,332,17,'#6b4a2a','left','700');
      MK.note('pretend numbers');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='stone'?'You said blue stone. That is right! ':'You said barley. Barley is very useful, but look what happens on a long walk. ')+'A donkey must eat, and a heavy food load can vanish on the way.';}},
    {who:'shahmir',face:'happy',say:'My riddle was the donkey. Donkeys carried packs in that part of the world by 5,000 years ago.'},
    {who:'nilofar',face:'happy',say:'Think of the river city. It had no blue stone of its own. The mountains had plenty. So the stone was wanted far from its home.'},
    {who:'nilofar',face:'think',say:'Each side has plenty of one thing and wants another. Giving one for the other is a {{trade}}, and both can gain.'},
    {who:'zimal',face:'think',say:'So what went back to the mountains?'},
    {who:'nilofar',face:'think',say:'Nobody knows for sure. We are guessing cloth. People in Mesopotamia, mostly Iraq today, wove a great deal of it and sold it far away.'},
    {who:'nilofar',face:'happy',scene:'stoneRoad',say:'Picture the stony path again. Part of the way is known. At Shahr-i Sokhta, in Iran today, workshops where {{lapis}} was cut have been dug up.'},
    {who:'nilofar',face:'happy',scene:'stoneRoad',say:'Historians, who work out what happened in the past, think many traders passed the stone along. Ours had four. Some stone may have gone part of the way by ship.'},
    {who:'nilofar',face:'smug',say:'Ideas travelled too. Boards for the same game have turned up in Iraq, Iran, Egypt and even Sri Lanka.'},
    {who:'mirchi',face:'happy',say:'I trade too. I give a nibble and I get a label. Meh-eh!'},
    {who:'shahmir',face:'worry',say:'I did not agree to that trade. Neither did the label.'}
  ],
  why:[
    {q:'But WHY not send barley that far?',a:'A donkey has to eat on a long walk. A load of food can be eaten up before it gets there.'},
    {q:'Did one trader walk all the way?',a:'Probably not. Historians think many traders passed the stone along. Some of it may have gone part of the way by ship.'},
    {q:'Do we know what went back the other way?',a:'Not for sure. Cloth is a fair guess, because people in Mesopotamia wove a lot of it and sold it far away.'},
    {q:'How do we know that ideas travelled?',a:'Boards for the same game have been found in places far apart, such as Iraq, Egypt and Sri Lanka.'}
  ],
  turn:[
    {type:'teach',c:'trade-far',q:'Mirchi cannot decide. Did one trader take the blue stone all that way, or did many traders take short parts? What do you tell her?',opts:[{t:'One trader walked with it the whole long way',m:'trade-one'},'Many traders passed it on, and ideas went too',{t:'Many traders passed it on, but no ideas went',m:'trade-things'}],a:1,why:'Historians think the stone went from trader to trader, and ideas travelled along the way.',hint:'How many traders shared the road in your toy?'},
    {type:'fill',c:'trade-both',q:'A weaver gives some cloth and gets two pots back. That is called a ___.',bank:[{t:'loss',m:'trade-lose'},'trade','present'],a:'trade',why:'One thing is given to get another.',uses:['trade'],hint:'Something goes each way.'},
    {type:'order',c:'trade-far',q:'Put the journey of one blue stone in order.',items:['It is dug from a mine in the mountains','It is cut in a workshop on the way','More traders pass it further along','It arrives in a city far away'],why:'Mine first, then a workshop, then more traders, then the city.',uses:['lapis'],hint:'Where does the stone start?'},
    {c:'trade-both',q:'A sea village has heaps of salt. A hill village has heaps of wool. What is likely if they swap some?',opts:[{t:'One of the two villages has to lose',m:'trade-lose'},{t:'The sea village gets yet more salt',m:'trade-plenty'},'Each village gets something it needs'],a:2,why:'Each has plenty of one thing and can use some of the other.',hint:'What was each village short of?'},
    {c:'trade-far',q:'Boards for the same game turn up in places far apart. What does that suggest?',opts:['The idea of the game travelled too',{t:'Goods moved, but ideas stayed home',m:'trade-things'},{t:'One walker took a board to them all',m:'trade-one'}],a:0,why:'People who meet and trade can pass on a game too.',hint:'Is a way of playing a thing or an idea?'},
    {type:'num',c:'trade-far',hard:true,q:'A donkey sets off with 8 baskets of barley and eats 1 at each stop. How many are left after 3 stops?',a:5,unit:'baskets',min:0,max:8,step:1,why:'8 take away 3 leaves 5.',hint:'One basket goes at each stop.'},
    {c:'trade-both',transfer:true,q:'You have many star stickers. Your friend has many moon stickers. You each want some of the other kind. What is likely if you swap a few?',opts:[{t:'One of you has to lose in the swap',m:'trade-lose'},'Both of you can end up happy with it',{t:'You get more of the kind you have most of',m:'trade-plenty'}],a:1,why:'Each of you gets something you wanted.',hint:'What did you each want?'}
  ],
  more:[
    {c:'trade-both',q:'A farmer has many eggs and no pot. A potter has many pots and no eggs. What is true if they swap?',opts:['Both can end up better off',{t:'The farmer is bound to lose out',m:'trade-lose'},{t:'The potter should ask for more pots',m:'trade-plenty'}],a:0,why:'Each gets what was missing.'},
    {c:'trade-both',q:'A village in a forest has plenty of wood. Where would a load of its wood be wanted most?',opts:[{t:'In the forest village, among the trees',m:'trade-plenty'},{t:'Nowhere, since giving wood is losing',m:'trade-lose'},'In a place where there are few trees'],a:2,why:'A thing is wanted where it is rare.'},
    {c:'trade-far',q:'A hill village has sea shells. Its people also plait baskets just as a far-off sea village does. What is most likely?',opts:[{t:'One walker brought all of it up the hills',m:'trade-one'},'Many people passed on shells and ideas',{t:'The shells came far, but no idea could',m:'trade-things'}],a:1,why:'Goods can travel far through many hands, and ideas travel with people.'},
    {c:'trade-far',q:'Traders from far away stay at a village. What can reach the village with them?',opts:['New goods, and new ideas as well',{t:'Goods in packs, but no ideas',m:'trade-things'},{t:'Just what one trader grew at home',m:'trade-one'}],a:0,why:'Traders carry goods from many places, and ideas travel with people.'}
  ],
  recall:[
    {c:'sign-keep',q:'A baker lends out ten baskets. How can she be sure of the number next month?',opts:[{t:'By trusting her very good memory',m:'sign-memory'},'By marking it on a list she keeps',{t:'By telling a funny tale about them',m:'sign-story'}],a:1,why:'A record stays the same when memory changes.',hint:'What stays the same, even if she forgets?'},
    {c:'city-spare',q:'Some families by a lake catch far more fish than they eat. What can other people there now do?',opts:[{t:'Nothing else, as all must still fish',m:'city-everyone'},{t:'Wake up in a huge city the next day',m:'city-sudden'},'Spend some of their days on other jobs'],a:2,why:'Spare food frees some people for other work.',hint:'Who can eat the extra fish?'},
    {c:'sign-code',q:'In one kitchen, a red square on a jar means “rice”. Why does the square work?',opts:['The people there agree what it means',{t:'A red square looks just like rice',m:'sign-look'},{t:'One person made the signs for everyone',m:'sign-once'}],a:0,why:'A sign works when people agree on its meaning.',hint:'Does a square look like rice?'}
  ],
  gadget:{id:'traderPack',name:'Trader’s Pack',line:'Ask what is plenty here and rare over there. Then you know what is worth carrying.'},
  next:{beats:[
    {who:'shahmir',face:'wow',scene:'roomOpen',holds:{shahmir:'guestBook'},say:'I missed a line in the guest book! “Stone trader, as every spring. Gave the children three blue beads.”'},
    {who:'zimal',face:'think',scene:'roomOpen',holds:{shahmir:'guestBook'},say:'Three blue beads, like the three on our list! But whose children?'},
    {who:'gulzar',face:'happy',scene:'saraiYard',say:'Good morning, wall. Stand still, please, while I check that you are straight.'},
    {who:'narrator',scene:'saraiYard',say:'Out in the yard, Mistri Gulzar (“Mistri” means a master builder) holds up his plumb line, a weight on a string. On that string, where it has been all along, hangs a small blue bead.'},
    {who:'zimal',face:'think',scene:'saraiYard',say:'Mistri Gulzar... where did you get that bead?'}
  ],teaser:'Coming next: Two People, One Day'}
});
})();
