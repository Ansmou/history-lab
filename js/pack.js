/* Story Lab: the SUBJECT PACK (runtime part). Everything subject-dependent that the engine needs lives here.
   The engine files (core, brain, engine, art, sfx, simlib, toykit) must never name a subject, a cast member or a world.
   Full format: references/pack-format.md in the story-lab skill. Subject: World History.
   Planning notes (outside git): history-notes/PACK.md, PLAN.md and BRIEFING-WORLD1.md. */
window.PACK={
  /* ---- identity ---- */
  subject:'World History',              /* shown on the grown-ups page */
  syllabus:'a story-led first look at the skills used later in Cambridge IGCSE History 0470 and O Level History 2147: sources, order, cause and consequence; foundation only',
  title:'World History',                /* browser tab + og title */
  sign:['The Old Inn','Kahani Sarai'],  /* the wooden sign on the home screen: small line, big line */
  keyPrefix:'historyLab_',              /* NEVER change after publishing */
  voiceLang:'en-GB',                    /* device voice for "Say it" */
  wordsLabel:'history words',
  openWorlds:true,                      /* every world's first chapter is open from the start */

  /* ---- the cast (Kahani Sarai: a made-up old travellers' inn that a small crew is mending).
     nilofar = teacher, zimal = asker, shahmir = riddler, mirchi the young goat (she) = pupil.
     gulzar is the World 1 GUEST: not on PACK.stage, he joins a chapter via episode.guest or a beat's who.
     His plumb line has a blue bead on it in every picture: a clue. Do not tidy it away.
     voice = [pitch Hz, loudness]. ---- */
  cast:{
    nilofar:{name:'Nilofar Khanum',art:'nilofar',color:'#e8c0c8',voice:[200,.3],hold:'softBrush'},
    zimal:{name:'Zimal',art:'zimal',color:'#a8e0dc',voice:[340,.4],hold:'handTorch'},
    shahmir:{name:'Shahmir',art:'shahmir',color:'#c3cdf2',voice:[275,.35],hold:'noteBook'},
    mirchi:{name:'Mirchi',art:'mirchi',color:'#ffd9a8',voice:[480,.3],small:true,sfx:'boing'},
    gulzar:{name:'Mistri Gulzar',art:'gulzar',color:'#dccfae',voice:[130,.3],hold:'plumbLine'},
    rubina:{name:'Rubina Apa',art:'rubina',color:'#d5dba8',voice:[225,.33],hold:'eyeGlass'},   /* the World 2 GUEST: mends old books */
    narrator:{name:'The story',color:'#e8dcc8',voice:[230,.2]}
  },
  roles:{teacher:'nilofar',asker:'zimal',pupil:'mirchi',riddler:'shahmir'},
  avatars:['zimal','shahmir','mirchi'], /* buddies on the "Who is exploring?" screen */
  /* everything inside x 226..574: that is all a tall phone shows. Mirchi stands on the ground at the left */
  stage:{
    people:{zimal:[318,.84],nilofar:[416,.96],shahmir:[514,.88]},
    small:{mirchi:[254,336,.52]},
    withGuest:{people:{zimal:[302,.62],nilofar:[370,.73],shahmir:[440,.65]},small:{mirchi:[249,336,.4]},guest:[513,.76]}
  },
  scene:'saraiYard',                    /* the home scene; chapters and beats move elsewhere with scene:'roomFour', 'roomOpen', 'riverCity', 'stoneRoad' (js/art-pack.js) */

  /* ---- worlds: one crate each on the bench. Later worlds are added to this list, never renumbered. ---- */
  worlds:[
    {id:'w1',name:'The Old Inn',prop:'wallBox',serial:'The Case of the Box in the Wall'},
    {id:'w2',name:'Roads and Ideas',prop:'oldBook',serial:'The Case of the Book With No Author'}
  ],

  /* ---- words the engine says (in the cast's voice) ---- */
  text:{
    greets:['Welcome back, {name}! Mind the goat. She has eaten two labels already today.','Ah, {name}! There is tea in the pot and a mystery in the wall.','Good, {name} is here. What can we see today? And what are we guessing?'],
    soon:['That room is still shut. We mend one room at a time.','Not ready yet. Mirchi is guarding that one.'],
    riddleCrate:'Shahmir’s Riddles',
    riddleIntro:['Shahmir opens his notebook at the page called Riddles. Riddle first. Story after.','Shahmir has a list of riddles. He also has a list of his lists. “Answer one, please.”'],
    riddleOpen:'Shahmir turns to a clean page. Riddle time! Read it slowly.',
    riddleDone:'Shahmir puts a neat tick in his notebook. “Written down. Well done.”',
    riddleStep:'Shahmir shuts his notebook before Mirchi can reach it. The story can begin!',
    confHint:'Good detectives say how sure they are.',
    turnIntro:'Your Turn to Play! Choose, then tell me how sure you are.',
    gadgetTitle:'A new tool for your history kit!',
    gadgetBtn:'Put it on the shelf ➤',
    askWho:'a grown-up'
  },

  /* ---- the home-language helper on word cards: OFF (owner's decision, 22 Dec 2026). Writers add no ur:'...' words. ---- */
  helper:null,

  /* ---- the grown-ups page ---- */
  grownups:{note:'World History is a story-led first look at how we know about the past, for children aged 8 to 12: clues and guesses, putting time in order, cause and consequence, the first cities, the beginnings of writing, early trade, and what to do when two accounts differ. The second world is about how ideas travelled and changed: paper, zero and our digits, maps, clocks, medicine and arches. These are the skills used later in Cambridge IGCSE History and O Level History, but this is a foundation only. It does not cover the content of those courses, it is not exam practice, and it makes no claim to make a child exam-ready. Dates of long ago are given with “about”, and the story says so when historians disagree. The numbers in many of the toys are pretend, and the screen says so; they keep the sums small. The story begins with farming; what came before is left to families, and there is no religious teaching. Every “try it at home” idea uses things already at home and is meant to be done with a grown-up. Kahani Sarai and everyone in it are made up.',links:[]},

  homeLink:{text:'🦉 Learn with Famza',href:'/learnwithfamza/history/'},

  /* ---- toy types this subject uses (the checker fails an episode that uses another one) ---- */
  toyTypes:['canvas']
};
