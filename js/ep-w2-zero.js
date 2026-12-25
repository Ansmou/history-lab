/* World 2, chapter 2 (2.2): The Little Round Nothing. Canvas toy: write a number with beads, our digits and Roman letters, then take the zeros away.
   Clue 2: the page numbers of the old book are written in four different ways. */
(function(){
PL.word({id:'digit',w:'digit',say:'DIJ-it',room:'2.2',mean:'One of the ten signs, 0 to 9, that we write numbers with.',ex:'The number 47 has two digits.'});
PL.word({id:'zero',w:'zero',say:'ZEER-oh',room:'2.2',mean:'The sign 0. It means none, and it keeps an empty place in a number.',ex:'There is a zero in the middle of 305.'});

NEXT.concept({id:'zero-place',name:'Zero keeps an empty place',world:'w2',room:'2.2',sum:'In our numbers the place of a sign matters, and zero keeps an empty place from closing up.',dinner:'What would change if every price in a shop lost its zeros?',home:'With a grown-up, find a number with a zero in it. Read it again without the zero. How different is it?'});
NEXT.concept({id:'zero-path',name:'The long road of our digits',world:'w2',room:'2.2',sum:'Our digits began in India and travelled through many lands, changing shape. It took hundreds of years.',dinner:'How many ways of writing the number five have we seen?',home:'With a grown-up, look for Roman letters on a clock or in a book, and for numbers in other scripts on food packets.'});

NEXT.misc({id:'zero-nothing',c:'zero-place',kid:'Zero means none, but it is still doing a job. It holds a place open.',parent:'Children may think zero can be left out because it means nothing.',talk:'Ask: is 205 the same as 25?'});
NEXT.misc({id:'zero-long',c:'zero-place',kid:'More signs do not make a bigger number. Look at what the signs mean.',parent:'Children may think a number with more signs must be bigger, whichever way it is written.',talk:'Ask: which is bigger, VIII or L? VIII is 8 and L is 50.'});
NEXT.misc({id:'zero-name',c:'zero-path',kid:'A name can tell you who you learnt a thing from, not where it began.',parent:'Children may think a name such as “Arabic numerals” shows where a thing began.',talk:'Ask: who might have named them, and who did they learn from?'});
NEXT.misc({id:'zero-quick',c:'zero-path',kid:'A good idea can take hundreds of years to spread.',parent:'Children may think everybody takes up a good idea at once.',talk:'Ask: why might a shopkeeper stay with the old way?'});

var ROM=[['','C','CC','CCC','CD','D','DC','DCC','DCCC','CM'],['','X','XX','XXX','XL','L','LX','LXX','LXXX','XC'],['','I','II','III','IV','V','VI','VII','VIII','IX']];
function roman(h,t,o){return ROM[0][h]+ROM[1][t]+ROM[2][o];}
function noZeros(h,t,o){return String(h*100+t*10+o).split('').filter(function(c){return c!=='0';}).join('');}

NEXT.episode({
  id:'w2-zero',title:'The Little Round Nothing',world:'w2',room:'2.2',age:'10+',scene:'bookRoom',guest:'rubina',
  concepts:['zero-place','zero-path'],words:['digit','zero'],
  hook:[
    {who:'narrator',fx:'whoosh',holds:{shahmir:'pageNumbers'},say:'Rain taps on the window of the reading room. Shahmir has copied the page numbers of the old book on to one sheet. Everybody is frowning at it.'},
    {who:'narrator',say:'Nilofar Khanum lights the lamp (“Khanum” is a polite word for a lady). Beside her is Rubina Apa, who mends old books. “Apa” is a polite word for an older sister.'},
    {who:'shahmir',face:'worry',holds:{shahmir:'pageNumbers'},say:'Page one says 1 and page four says 4. But page two says ٢, page three says ३, page five says ٥, and page six says VI.'},
    {who:'rubina',face:'happy',say:'I have mended books in all of those. They are numbers, every one. Two, three, five and six.'},
    {who:'zimal',face:'wow',say:'Four ways to write numbers in one tiny book? Show-off!'},
    {who:'nilofar',face:'think',say:'The VI is the old Roman way, with letters. It works. But long numbers get very long, and it has no sign for nothing at all.'},
    {who:'mirchi',face:'smug',say:'A sign for nothing? I have a bowl for that. It is empty. Look at it. Meh-eh!'},
    {who:'nilofar',face:'happy',say:'Mirchi, you are nearer to it than you know. Let us fetch the counting tray.'},
    {who:'shahmir',face:'happy',say:'Riddle: I am worth nothing alone. Write me after a one, and I turn it into ten. What am I?'}
  ],
  predict:{q:'Take the zero out of 205. What do you have now?',c:'zero-place',truth:'other',opts:[
    {k:'same',label:'The same number: zero is nothing',icon:ART.prop('countTray'),m:'zero-nothing'},
    {k:'other',label:'A different number',icon:ART.prop('zeroStone')}]},
  toyTip:'Set the beads and write the number. Try three numbers, then take the zeros away from one that has a zero.',
  toy:function(api){
    var S=api.state;
    S.h=2;S.t=0;S.o=5;S.show=false;S.cut=0;S.k=0;S.nums={};S.cutOk=false;S.cuts=0;S.done=false;
    function clear(){S.show=false;S.cut=0;S.k=0;}
    function check(){var n=Object.keys(S.nums).length;if(!S.done&&((S.cutOk&&n>=3)||(S.cuts>=3&&n>=5))){S.done=true;api.ran({numbers:n});}}
    api.stepper('Hundreds',0,9,2,function(v){S.h=v;clear();});
    api.stepper('Tens',0,9,0,function(v){S.t=v;clear();});
    api.stepper('Ones',0,9,5,function(v){S.o=v;clear();});
    api.button('Write it ▶',function(){
      S.show=true;S.cut=0;S.k=0;S.nums[S.h*100+S.t*10+S.o]=true;if(window.SFX&&SFX.pop)SFX.pop();
      api.say(S.h+S.t+S.o===0?'Nothing in any tray. We have a sign for that. The Romans had none.':'Written! Look at our digits, then at the Roman letters.');check();
    },'go big');
    api.button('Take the zeros away',function(){
      var n=S.h*100+S.t*10+S.o,left=noZeros(S.h,S.t,S.o),has=String(n).indexOf('0')>=0;
      S.show=true;S.cut=has?1:2;S.k=0;S.cuts++;
      if(has)S.cutOk=true;
      api.say(!has?'There is no zero to take away here. Try 205.':left===''?'Now there is nothing left to read!':'The number '+n+' has turned into '+left+'!');check();
    });
    api.button('Start again',function(){clear();});
    api.onTick(function(dt){if(S.k<1)S.k=Math.min(1,S.k+dt*2);});
    api.onDraw(function(){
      MK.bg('plain');
      var v=[S.h,S.t,S.o],nm=['hundreds','tens','ones'],col=['#8a3b3f','#2348a8','#3f7f62'],i,j,x;
      for(i=0;i<3;i++){
        x=12+i*168;
        panel(x,8,160,108,'#fffdf6','#a8683a');
        txt(nm[i],x+80,28,17,col[i],'center','800');
        for(j=0;j<v[i];j++)circ(x+24+(j%5)*28,52+Math.floor(j/5)*30,11,col[i],shade2(col[i],-40),2);
        if(v[i]===0)txt('empty',x+80,72,17,'#8a7a5a','center','700');
      }
      txt('Our way',12,148,18,'#17395c','left','800');
      txt('Roman way',12,240,18,'#17395c','left','800');
      panel(130,124,378,76,'#fffdf6','#17395c');
      panel(130,208,378,60,'#fffdf6','#94743a');
      var n=S.h*100+S.t*10+S.o,s=String(n),r=roman(S.h,S.t,S.o);
      if(!S.show){
        txt('Press “Write it”',319,170,18,'#8a7a5a','center','700');
        txt('?',319,246,22,'#8a7a5a','center','800');
      }else{
        if(S.cut===1){
          var left=noZeros(S.h,S.t,S.o);
          for(j=0;j<s.length;j++){x=200+(j-(s.length-1)/2)*32;txt(s[j],x,180,44,s[j]==='0'?'#c9b995':'#17395c','center','800');if(s[j]==='0')MK.cross(x,165,12);}
          arrow(266,166,328,166,'#c4442e',4);
          txt(left===''?'?':left,396,182,48*(.6+.4*S.k),'#8a2a12','center','800');
        }else{
          txt(s,319,182,48,'#17395c','center','800');
        }
        txt(r===''?'no sign for it':r,319,246,r.length>9?23:28,r===''?'#8a2a12':'#5a3b2a','center','800');
      }
      if(S.show){
        txt(S.cut===2?'No zero here to take away.':S.cut===1?'Not the same number any more!':'Ours: '+s.length+(s.length===1?' sign.':' signs.')+' Roman: '+(r===''?'none.':r.length+(r.length===1?' sign.':' signs.')),260,298,19,S.cut===1?'#8a2a12':'#7a4300','center','800');
      }else txt('Each place has its own job.',260,298,18,'#46647f','center','700');
      txt('Numbers written: '+Object.keys(S.nums).length,12,330,17,'#17395c','left','800');
      txt('Zero taken away: '+(S.cutOk?'yes':'not yet'),508,330,17,S.cutOk?'#1f6b32':'#7a4300','right','800');
    });
  },
  reveal:[
    {who:'nilofar',face:'happy',say:function(E){return (E.pred==='other'?'You said a different number. Yes! ':'You said it stays the same. It feels right, because zero means none. ')+'Without its zero, 205 closes up and turns into 25.';}},
    {who:'nilofar',face:'think',say:'Each sign from 0 to 9 is a {{digit}}. Where it stands tells you what it is worth. In 205, the 2 means two hundreds.'},
    {who:'rubina',face:'happy',say:'And {{zero}} keeps the empty place open, like a coat left on a chair. “Nobody here, but do not sit down.”'},
    {who:'shahmir',face:'happy',say:'Zero was my riddle. It is worth nothing alone, and it is my new favourite.'},
    {who:'nilofar',face:'happy',say:'Our digits began in India. A stone carved in Gwalior more than 1,100 years ago has 270 and 50 on it. The zeros are small circles.'},
    {who:'nilofar',face:'think',say:'About 1,400 years ago in India, Brahmagupta wrote down rules for doing sums with zero. It was not just a gap now. It was a number.'},
    {who:'nilofar',face:'happy',scene:'roundCity',say:'Shut your eyes. Picture a brick city on a wide river: Baghdad, in Iraq today. About 1,200 years ago al-Khwarizmi wrote a book there on counting the Indian way.'},
    {who:'rubina',face:'happy',scene:'roundCity',say:'From there the digits went west to North Africa and Spain. Later a young Italian, Fibonacci, learnt them in Algeria. In 1202 he put them in a book of his own.'},
    {who:'shahmir',face:'think',say:'So people in Europe called them Arabic numbers, because they learnt them from Arabic speakers. And Arabic books called them Indian!'},
    {who:'zimal',face:'happy',say:'And the shapes changed on the way. That is why a two can be 2, or ٢, or २. They are cousins!'},
    {who:'mirchi',face:'happy',say:'Zero biscuits is a number. I do not like it. Put a one in front of it, please. Meh-eh!'}
  ],
  why:[
    {q:'But WHY did it take so long to spread?',a:'People already had ways that worked, such as counting boards and Roman letters. Changing meant learning again. In much of Europe the new digits were still rare 200 years after Fibonacci’s book.'},
    {q:'Did zero come from only one place?',a:'No. In Mexico and Central America the Maya used a zero too, often drawn like a shell. It was worked out separately there, perhaps by people before the Maya.'},
    {q:'Did nobody mark an empty place before?',a:'Some did. More than 2,000 years ago people in Babylon, in Iraq today, used a mark for a gap. India’s zero became a number you can do sums with.'},
    {q:'Where does the word zero come from?',a:'It travelled too. India’s word meant “empty”. Arabic speakers used their own word for empty, sifr. In Latin and Italian that slowly changed into zero.'}
  ],
  turn:[
    {type:'teach',c:'zero-place',q:'Mirchi has written “I ate 30 leaves”. She rubs out the zero because “it is nothing”. What do you tell her?',opts:['Now it says 3, so the zero did a job',{t:'It still says 30, as zero is nothing',m:'zero-nothing'},'It says more now, with fewer signs'],a:0,why:'Without the zero, 30 closes up and reads as 3.',hint:'Read out what is left on her sheet.'},
    {type:'fill',c:'zero-place',q:'The number 604 has three of them. Each sign from 0 to 9 is called a ___.',bank:[{t:'letter',m:'zero-long'},'tray','digit'],a:'digit',why:'The digits are the ten signs 0 to 9.',uses:['digit'],hint:'It is the word for one number sign.'},
    {type:'order',c:'zero-path',q:'Put the journey of our digits in order.',items:['Written and used in India','Explained in a book in Baghdad','Learnt by Fibonacci in Algeria','Used by printers all over Europe'],why:'India, then Baghdad, then North Africa, then most of Europe.',hint:'Where did they begin?'},
    {c:'zero-path',q:'A game is called “Turkish chess” in one town. What can you be sure of?',opts:[{t:'It was first invented there, in Turkey',m:'zero-name'},'That is what people there call it',{t:'Everyone in the world plays it',m:'zero-quick'}],a:1,why:'A name may tell you who people learnt it from, or nothing at all. You need more clues.',hint:'Who called our digits Arabic, and who called them Indian?'},
    {c:'zero-place',q:'In Roman letters, VIII is 8 and C is 100. What does that show?',opts:[{t:'The longer number must be the bigger one',m:'zero-long'},{t:'Romans used zero at the end of 100',m:'zero-nothing'},'More signs need not mean a bigger number'],a:2,why:'Four signs make 8 here, and one sign makes 100.',hint:'Count the signs in each one.'},
    {type:'num',c:'zero-place',hard:true,q:'A tray has 3 beads in the hundreds, none in the tens and 7 in the ones. What number is it?',a:307,unit:'',min:0,max:900,step:1,why:'3 hundreds, an empty tens place kept by a zero, and 7 ones: 307.',hint:'What do you write for the empty tens?'},
    {c:'zero-path',transfer:true,q:'Your aunt knows a quicker way to tie shoelaces. She shows the family. A year later half of them still tie the old way. Why?',opts:['The old way still works, and habits are slow',{t:'Her way must be worse than the old way is',m:'zero-quick'},{t:'It is called “Aunty’s way”, so only she may',m:'zero-name'}],a:0,why:'Even a good idea spreads slowly when people already have a way that works.',hint:'What do you have to do before you can use a new way?'}
  ],
  more:[
    {c:'zero-place',q:'A shop sign should say 108. The zero has fallen off. What does it say now?',opts:[{t:'Still 108, as zero is nothing',m:'zero-nothing'},'18, which is a smaller number','81, as the two signs swap round'],a:1,why:'Without the zero the 1 and the 8 close up, and it reads as 18.'},
    {c:'zero-place',q:'What job does the 0 do in the number 70?',opts:['It keeps the 7 in the tens place',{t:'It adds a sign, and more signs mean more',m:'zero-long'},{t:'No job at all, because 0 is nothing',m:'zero-nothing'}],a:0,why:'The place of the 7 tells you what it is worth. Without the 0 it would mean only seven ones.'},
    {c:'zero-path',q:'Why were our digits called Arabic numbers in Europe?',opts:[{t:'They were first invented by people in Arabia',m:'zero-name'},{t:'Everyone began to use them at once',m:'zero-quick'},'Europeans learnt them from Arabic books'],a:2,why:'They began in India and reached Europe through the Arabic-speaking world.'},
    {c:'zero-path',q:'Fibonacci’s book of 1202 explained the new digits. What happened next in Europe?',opts:['They spread slowly, over hundreds of years',{t:'Roman numbers vanished within a year',m:'zero-quick'},{t:'They were given back to North Africa',m:'zero-name'}],a:0,why:'It was slow. Printed books, more than 200 years later, helped a great deal.'}
  ],
  recall:[
    {c:'paper-suit',q:'A new kind of bag is very strong, but it costs more than a bicycle. Will most people change to it?',opts:[{t:'Yes, because it is the newest bag',m:'paper-new'},{t:'Yes, because strong is all that counts',m:'paper-one'},'Probably not, as it costs too much'],a:2,why:'Being good in one way may not be enough.',hint:'What else does a buyer think about, besides strength?'},
    {c:'paper-change',q:'Kites are flown in many lands, in many shapes. Why are they not all the same?',opts:['People changed them as the idea travelled',{t:'Most of the makers copied them badly',m:'paper-copy'},{t:'Kites were all finished when first invented',m:'paper-finished'}],a:0,why:'An idea changes as it passes from place to place.',hint:'Does every place have the same wind and the same wood?'},
    {c:'clue-join',q:'You find muddy paw prints and one white hair on a sofa. What is best to say?',opts:[{t:'One hair is enough to name the pet',m:'clue-one'},'Together they point to a white pet',{t:'Look longer and you will learn its name',m:'clue-all'}],a:1,why:'Clues are stronger together, and some things stay unknown.',hint:'What do the two clues say when you put them side by side?'}
  ],
  gadget:{id:'countTray',name:'Counting Tray',line:'An empty place still counts. Put a zero in it, so that nothing gets lost.'},
  next:{beats:[
    {who:'shahmir',face:'happy',holds:{shahmir:'pageNumbers'},say:'New idea for my list. The writer was one very clever person who knew four ways to write numbers.'},
    {who:'rubina',face:'think',say:'Perhaps. But I have mended books for thirty years. Clever people mostly choose one way and stay with it.'},
    {who:'zimal',face:'wow',holds:{zimal:'innMap'},say:'Look at page three. It is a map of an inn. It is a map of OUR inn!'},
    {who:'zimal',face:'worry',holds:{zimal:'innMap'},say:'But the well is on the wrong side! And so are the stairs! Whoever drew this map got everything upside down.'}
  ],teaser:'Coming next: The Map That Was Upside Down'}
});
})();
