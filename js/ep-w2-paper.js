/* World 2 "Roads and Ideas", chapter 1 (2.1): The Sheet Made of Rags. Canvas toy: pack a book for a long journey, on clay, bamboo, silk or paper.
   Clue 1: the six pages of the old book are four kinds of paper. World 2 can be opened first: never say who hid the box of World 1. */
(function(){
PL.word({id:'invention',w:'invention',say:'in-VEN-shun',room:'2.1',mean:'A new thing or a new way that somebody has worked out.',ex:'The umbrella was a clever invention.'});
PL.word({id:'material',w:'material',say:'muh-TEER-ee-ul',room:'2.1',mean:'What a thing is made from.',ex:'Wool is a warm material for a hat.'});

NEXT.concept({id:'paper-suit',name:'A new thing must suit the job',world:'w2',room:'2.1',sum:'People change to a new material when it suits the job better, not just because it is new.',dinner:'What do we use that is good in more than one way?',home:'With a grown-up, find three things to write a shopping list on. Which would you carry to the shop, and why?'});
NEXT.concept({id:'paper-change',name:'Inventions change as they travel',world:'w2',room:'2.1',sum:'An invention is improved, and changed to suit each place, as it passes from people to people.',dinner:'Which dish do two families you know cook in different ways?',home:'With a grown-up, fold a paper boat. Pass it round. Each person makes one small change that helps it.'});

NEXT.misc({id:'paper-new',c:'paper-suit',kid:'New is not enough. A thing has to do the job better.',parent:'Children may think new things win simply because they are new.',talk:'Ask: is there an old thing at home that nobody has replaced?'});
NEXT.misc({id:'paper-one',c:'paper-suit',kid:'Good in one way may not be enough. Check the weight and the price too.',parent:'Children may judge a material by one good point.',talk:'Ask: what is good about silk for writing, and what is not?'});
NEXT.misc({id:'paper-finished',c:'paper-change',kid:'An invention can go on getting better for hundreds of years.',parent:'Children may think an invention is finished on the day it is made.',talk:'Ask: how have bicycles or phones changed?'});
NEXT.misc({id:'paper-copy',c:'paper-change',kid:'Each place used what it had, so the paper was not all the same.',parent:'Children may think every place made a copied thing in exactly the same way.',talk:'Ask: if you had no tree bark, what else could you try?'});

var MATS=[
  {n:'clay tablets',pic:'clayTablet',load:20,coin:1},
  {n:'bamboo strips',pic:'bambooSlips',load:5,coin:1},
  {n:'silk',pic:'silkSheet',load:1,coin:20},
  {n:'paper',pic:'paperSheet',load:1,coin:2}
];
var PAGES=[1,5,10,20,50],MAX=100;

NEXT.episode({
  id:'w2-paper',title:'The Sheet Made of Rags',world:'w2',room:'2.1',age:'8+',scene:'bookRoom',guest:'rubina',
  serial:'The Case of the Book With No Author',opener:'An old book. No title. No name. So who wrote it?',
  concepts:['paper-suit','paper-change'],words:['invention','material'],
  hook:[
    {who:'narrator',fx:'whoosh',say:'It is a rainy autumn at Kahani Sarai (“sarai” means an inn). The crew is mending the little reading room under the stairs. Nilofar Khanum is in charge. “Khanum” is a polite word for a lady.'},
    {who:'nilofar',face:'happy',say:'This is Rubina Apa. She mends old books. “Apa” is a polite word for an older sister.'},
    {who:'rubina',face:'happy',say:'Good morning, books. Now then, where does it hurt? And no tea near the patients, please.'},
    {who:'zimal',face:'wow',holds:{zimal:'oldBook'},say:'This one was behind all the others. It has no title and no name! The Secret Book of Nobody At All!'},
    {who:'rubina',face:'think',holds:{rubina:'oldBook'},say:'Six pages have writing on them. Then two pages are stuck together by damp. I can free them, but it will take days. Pulling would tear them.'},
    {who:'shahmir',face:'think',say:'Then we have days to find out who wrote it. I have started a list. It says: 1. Who?'},
    {who:'mirchi',face:'happy',say:'I will help. I know paper very well. It is crunchy. Meh-eh!'},
    {who:'rubina',face:'worry',say:'That goat is looking at my patient. Paper is not goat food. Let me tell you how hard it was to get paper at all.'},
    {who:'shahmir',face:'happy',say:'Riddle: I was a shirt. Then I was soup. Now I am flat, and people tell me everything. What am I?'}
  ],
  predict:{q:'You must send a long book, 50 pages, a long way by donkey. What will you write it on?',c:'paper-suit',truth:'paper',opts:[
    {k:'silk',label:'Silk: light as air',icon:ART.prop('silkSheet'),m:'paper-one'},
    {k:'bamboo',label:'Bamboo: very cheap',icon:ART.prop('bambooSlips'),m:'paper-one'},
    {k:'paper',label:'Paper',icon:ART.prop('paperSheet')}]},
  toyTip:'Choose what to write on and how many pages. Pack three different books and see which can travel.',
  toy:function(api){
    var S=api.state;
    S.m=2;S.p=3;S.mode='';S.t=0;S.res=null;S.best=[0,0,0,0];S.tried={};S.any=false;S.done=false;
    function clear(){S.mode='';S.t=0;S.res=null;}
    api.stepper('Write on',1,4,2,function(v){S.m=v;clear();});
    api.stepper('Pages',1,5,3,function(v){S.p=v;clear();});
    api.button('Pack it ▶',function(){
      if(S.mode==='go')return;
      S.mode='go';S.t=0;S.res=null;if(window.SFX&&SFX.pop)SFX.pop();
    },'go big');
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){
      if(S.mode!=='go')return;
      S.t+=dt;if(S.t<1.2)return;
      var M=MATS[S.m-1],n=PAGES[S.p-1],load=M.load*n,coin=M.coin*n;
      S.mode='';S.res={heavy:load>MAX,dear:coin>MAX};S.res.ok=!S.res.heavy&&!S.res.dear;
      S.tried[S.m+'-'+S.p]=true;
      if(S.res.ok){S.any=true;S.best[S.m-1]=Math.max(S.best[S.m-1],n);}
      api.say(S.res.ok?'Off it goes! That book can travel.':S.res.heavy?'Too heavy. The donkey is sitting down.':'Too dear. The purse is empty.');
      if(!S.done&&S.any&&Object.keys(S.tried).length>=3){S.done=true;api.ran({books:Object.keys(S.tried).length});}
    });
    function bar(y,label,v,col){
      var w=Math.min(v,MAX*1.25)/(MAX*1.25)*230,k=S.mode==='go'?Math.min(1,S.t/1):S.res?1:0;
      txt(label,12,y+18,17,'#17395c','left','800');
      panel(150,y,230,24,'#fffdf6','#c9b995');
      if(k>0){rr2(152,y+2,Math.max(8,(w-4)*k),20,8);ctx.fillStyle=v>MAX?'#c4553d':col;ctx.fill();}
      line2(334,y-3,334,y+27,'#17395c',3);
      txt(k>=1?String(v):'?',392,y+18,18,v>MAX&&k>=1?'#8a2a12':'#17395c','left','800');
      if(k>=1){if(v>MAX)MK.cross(452,y+12,7);else MK.tick(452,y+12,8);}
    }
    api.onDraw(function(){
      MK.bg('road');
      var M=MATS[S.m-1],n=PAGES[S.p-1],i;
      txt(n+(n===1?' page':' pages')+' on '+M.n,260,27,21,'#17395c','center','800');
      MK.pic(M.pic,58,86,84);
      ctx.save();if(S.res&&S.res.ok)ctx.translate(Math.sin(1)*6,0);MK.pic('donkey',430,86,92);ctx.restore();
      txt('Each page:',122,66,17,'#46647f','left','700');
      txt('load '+M.load,122,92,18,'#17395c','left','800');
      txt(M.coin===1?'1 coin':M.coin+' coins',122,117,18,'#17395c','left','800');
      txt('Limit for each:',238,79,17,'#46647f','left','700');
      txt('100',272,105,20,'#17395c','left','800');
      bar(140,'Load',M.load*n,'#7aa35a');bar(174,'Coins',M.coin*n,'#d9a63a');
      panel(8,208,504,34,'#fffdf6',S.res?(S.res.ok?'#1f7a3a':'#b5301c'):'#c9b995');
      txt(S.res?(S.res.ok?'It can travel!':S.res.heavy?'Too heavy for the donkey.':'Too many coins.'):S.mode==='go'?'Packing...':'Will it be light enough and cheap enough?',260,231,17,S.res?(S.res.ok?'#1f6b32':'#8a2a12'):'#46647f','center','800');
      txt('Longest book that got there',260,264,17,'#7a4300','center','800');
      for(i=0;i<4;i++){
        var x=68+i*128;
        MK.pic(MATS[i].pic,x-28,290,36);
        txt(S.best[i]?String(S.best[i]):'?',x+6,297,20,S.best[i]?'#1f6b32':'#8a7a5a','left','800');
      }
      MK.note('pretend numbers');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='paper'?'You said paper. Well chosen! ':'You said '+(E.pred==='silk'?'silk. It is light, but it costs too much. ':'bamboo. It is cheap, but it is heavy. '))+'Only paper carried all 50 pages, because it was light and cheap at the same time.';}},
    {who:'nilofar',face:'think',say:'Long ago in China, people really did write on strips of bamboo, and sometimes on silk. An old Chinese book says that bamboo was heavy and silk was dear.'},
    {who:'rubina',face:'happy',say:'What a thing is made from is its {{material}}. The best one depends on the job.'},
    {who:'nilofar',face:'happy',scene:'paperYard',say:'Shut your eyes. Picture a yard by a stream. People soak old rags and plants, and beat them to a wet mush. A sieve lifts out one thin layer. It dries into a sheet.'},
    {who:'shahmir',face:'happy',scene:'paperYard',say:'A shirt, then soup, then flat. My riddle was paper!'},
    {who:'nilofar',face:'think',scene:'paperYard',say:'The oldest scrap found so far is from China, a little over 2,100 years old. About 1,900 years ago Cai Lun, at the court there, made it better with bark, hemp, rags and old fishing nets.'},
    {who:'rubina',face:'happy',say:'Paper is a famous {{invention}}, but it was not finished in a day. By about 1,300 years ago people used it in Samarkand, in Uzbekistan today. Paper makers there mostly used rags.'},
    {who:'nilofar',face:'happy',say:'Then Baghdad, in Iraq today. Then Egypt, Morocco, Spain and Italy. That took about 500 years. Each place used what it had, and changed it a little.'},
    {who:'zimal',face:'think',say:'So one book is a bit of China, a bit of Samarkand, and somebody’s old shirt?'},
    {who:'mirchi',face:'smug',say:'I ate a sock once. I was nearly a library. Meh-eh!'}
  ],
  why:[
    {q:'But WHY did people not just stay with bamboo?',a:'Some did, for hundreds of years. As paper got better and cheaper, a long book on paper was much easier to carry and to store.'},
    {q:'Did Cai Lun invent paper?',a:'He is often called the inventor. But older scraps have been found, so he made paper better. That matters just as much.'},
    {q:'How did paper reach Samarkand?',a:'Nobody is sure. One old story says it came all at once, in a single year. But scraps show that paper was already known there earlier.'},
    {q:'Why does it matter that paper is cheap?',a:'When a sheet costs little, more people can own books, write letters and send ideas to each other.'}
  ],
  turn:[
    {type:'teach',c:'paper-suit',q:'Mirchi says: “Paper was the newest. New things always win. Meh-eh!” What do you tell her?',opts:[{t:'Yes, people always drop the old thing',m:'paper-new'},'It won because it was light and cheap',{t:'It won just because it was so light',m:'paper-one'}],a:1,why:'Silk was light too, but it cost too much. Paper was good in both ways.',hint:'Silk was light as well. What went wrong with silk?'},
    {type:'fill',c:'paper-suit',q:'Wool, wood and clay are each a ___ that things can be made from.',bank:['material',{t:'price',m:'paper-one'},'journey'],a:'material',why:'A material is what a thing is made from.',uses:['material'],hint:'It is the word for what a thing is made from.'},
    {type:'order',c:'paper-change',q:'Put the paper maker’s work in order.',items:['Soak the old rags in water','Beat them into a wet mush','Lift out a thin layer on a sieve','Leave the sheet to dry'],why:'Soak, beat, lift, dry.',hint:'You cannot beat it into mush while it is still a dry shirt.'},
    {c:'paper-change',q:'Paper from two old cities is not quite the same. What is the best reason?',opts:[{t:'One of the two cities must have got it wrong',m:'paper-copy'},{t:'Paper was finished before it left China',m:'paper-finished'},'Each city used the plants and rags it had'],a:2,why:'People changed the recipe to suit what they had.',uses:['invention'],hint:'What if there is no tree bark where you live?'},
    {c:'paper-suit',q:'A village needs a sign for outdoors, in the rain. Paper is cheap and light. Is it the best choice?',opts:['No, a painted board suits that job better',{t:'Yes, as being cheap is all that matters here',m:'paper-one'},{t:'Yes, as paper is newer than boards are',m:'paper-new'}],a:0,why:'The best material depends on the job. Rain spoils paper.',hint:'What happens to paper in the rain?'},
    {type:'num',c:'paper-suit',hard:true,q:'One bamboo page has a load of 5. How big is the load of a book with 10 bamboo pages?',a:50,unit:'',min:0,max:100,step:5,why:'10 pages of 5 make 50.',hint:'Count in fives, ten times.'},
    {c:'paper-change',transfer:true,q:'Flatbread is made in many lands. In some it is thick, in some thin, in some full of seeds. What does that show?',opts:[{t:'All but one of the lands copied it badly',m:'paper-copy'},'People changed it to suit their own kitchens',{t:'Bread has not changed since it was invented',m:'paper-finished'}],a:1,why:'A good idea is changed a little in each new place.',hint:'Would every kitchen have the same flour?'}
  ],
  more:[
    {c:'paper-suit',q:'A glass lunch box is new and pretty, but heavy, and it breaks. Would it suit a child who walks far each day?',opts:[{t:'Yes, because the box is a new one',m:'paper-new'},{t:'Yes, because it is so very pretty',m:'paper-one'},'No, a light, strong one is better'],a:2,why:'A thing has to suit the job.'},
    {c:'paper-suit',q:'Long ago, why was a long book on silk rare?',opts:['Silk was light, but it cost a lot',{t:'Silk was a new idea at that time',m:'paper-new'},'Silk was too heavy to carry far'],a:0,why:'Silk is light, but it was too dear for most books.'},
    {c:'paper-change',q:'The first bicycles had no pedals. What does a bicycle of today show us?',opts:[{t:'Inventions are finished on day one',m:'paper-finished'},'People went on improving the idea',{t:'Each maker built the same bicycle',m:'paper-copy'}],a:1,why:'Inventions go on changing after they are first made.'},
    {c:'paper-change',q:'Paper makers in one land had few of the trees used in another land. What did they most likely do?',opts:['They tried rags and other plants',{t:'They waited for the same trees to grow',m:'paper-copy'},{t:'They said paper was complete',m:'paper-finished'}],a:0,why:'People used what they had.'}
  ],
  recall:[
    {c:'trade-far',q:'A new way to plait hair spreads through many far-off towns. How might it have travelled?',opts:[{t:'It could not, as only goods travel',m:'trade-things'},'People met on the way and shared it',{t:'One person must have visited them all',m:'trade-one'}],a:1,why:'Ideas travel with people, from one to the next.',hint:'Can a person carry an idea without a bag?'},
    {c:'two-check',q:'A friend says the library shuts at five. You think it shuts at six. What is the best next step?',opts:['Look at the sign on the library door',{t:'Go with the time that you like more',m:'two-like'},{t:'Keep your answer, as you said it first',m:'two-fixed'}],a:0,why:'Check an account against other evidence.',hint:'What could settle it for both of you?'},
    {c:'sign-keep',q:'In the oldest writing we know of, what did people mostly write down?',opts:[{t:'Long stories to read at bedtime',m:'sign-story'},{t:'Nothing, as memory was enough',m:'sign-memory'},'Lists of things and how many'],a:2,why:'Most of the oldest tablets are records of who had what.',hint:'Think of a storekeeper with too much to remember.'}
  ],
  gadget:{id:'paperFrame',name:'Paper Frame',line:'Before you say a new thing is better, ask: better for which job?'},
  next:{beats:[
    {who:'rubina',face:'think',holds:{rubina:'eyeGlass'},say:'Now, hold the patient up to the lamp. Look through the pages. What can we see?'},
    {who:'shahmir',face:'wow',holds:{shahmir:'paperKinds'},say:'One has thin lines in it. One has lines the other way. One has bits of straw. One has tiny specks. There are six pages, but four kinds of paper!'},
    {who:'zimal',face:'cheer',say:'I know! The writer was very rich, and bought fancy paper from all over the world!'},
    {who:'nilofar',face:'smug',say:'That is a guess. A good one. Put it on the list, with a question mark.'},
    {who:'shahmir',face:'worry',holds:{shahmir:'pageNumbers'},say:'I am copying the page numbers too. Wait. These are not all numbers. Or are they?'}
  ],teaser:'Coming next: The Little Round Nothing'}
});
})();
