/* Story Lab: subject art for World History (cast, places, props and a few canvas helpers). Loaded after art.js.
   Cast: nilofar, zimal, shahmir (ART.person), mirchi the young goat (small, drawn by hand, six faces), and the guests gulzar (World 1) and rubina (World 2).
   World 2 scenes: bookRoom (real) and four pictures in the mind: paperYard, roundCity, seaCity, clockTown.
   Scenes (800 x 340, each ends with o.inner): saraiYard (home), roomFour (the wall is whole), roomOpen (one brick is out and the box shows),
   and two pictures in the mind with a soft cloud edge: riverCity and stoneRoad.
   What a tall phone shows is x 226..574: everything the story needs sits inside that.
   THE BLUE BEAD: Mistri Gulzar's plumb line (props.plumbLine) has one small blue bead on its string in every picture.
   It is the clue to the whole case: do not "tidy" it, and do not let the story mention it before the end of chapter 5.
   MK.* = canvas helpers for the chapters' toys (backgrounds, clay marks, people of long ago, ticks and crosses). */
(function(){
'use strict';
if(!ART.ctx)ART.ctx={world:null,scene:null};
var FONT='Quicksand,Segoe UI,sans-serif';
function r1(n){return Math.round(n*10)/10;}

/* ==================== people ==================== */
var NECK=function(c){return '<rect x="51" y="83" width="18" height="15" fill="'+c+'"/>';};
function hem(col,line){return '<path d="M28 155 L92 155 L95 176 Q60 183 25 176Z" fill="'+col+'"/><path d="M26 173 Q60 180 94 173" fill="none" stroke="'+line+'" stroke-width="2"/>';}
function waistcoat(col,line){
  return '<path d="M38 100 Q46 97 51 99 L55 156 L33 156 L36 118Z" fill="'+col+'" stroke="'+line+'" stroke-width="1.4" stroke-linejoin="round"/><path d="M82 100 Q74 97 69 99 L65 156 L87 156 L84 118Z" fill="'+col+'" stroke="'+line+'" stroke-width="1.4" stroke-linejoin="round"/>';
}
/* World 2 is in autumn: over the same clothes everybody wears a warm shawl (the engine tells us the world in ART.ctx) */
function shawl(col,line){return '<path d="M31 99 Q60 118 89 99 L95 122 Q60 146 25 122Z" fill="'+col+'" stroke="'+line+'" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 118 Q60 140 93 118" fill="none" stroke="#fff3d6" stroke-width="2" stroke-dasharray="4 3"/><path d="M70 126 L86 121 L89 158 L75 161Z" fill="'+col+'" stroke="'+line+'" stroke-width="1.6" stroke-linejoin="round"/><path d="M75 161 v6 M80 160 v6 M85 159 v6" stroke="'+line+'" stroke-width="2" stroke-linecap="round"/>';}
function dressed(col,line,o){
  var base=ART.person(o),warm=null;
  return function(f,h){
    if(!(ART.ctx&&ART.ctx.world==='w2'))return base(f,h);
    if(!warm){var w={},k;for(k in o)w[k]=o[k];w.extra=(o.extra||'')+shawl(col,line);warm=ART.person(w);}
    return warm(f,h);
  };
}
/* Nilofar Khanum: maroon headscarf with a cream edge, teal kameez, a sand work apron with two pockets */
ART.cast.nilofar={fn:dressed('#c9803a','#8f5520',{skin:'#b67d55',hair:'hijab',scarf:'#7b2d43',top:'#4f8a94',topDark:'#3a6a73',bottom:'#f3ead9',shoes:'#5a3b2a',
  extra:hem('#4f8a94','#3a6a73')+'<path d="M22 104 Q60 120 98 104 L101 116 Q80 128 60 124 Q40 128 19 116Z" fill="#7b2d43"/><path d="M26 112 Q60 126 94 112" fill="none" stroke="#f0d9b8" stroke-width="1.8"/>'
    +'<path d="M42 122 Q60 118 78 122 L84 168 Q60 175 36 168Z" fill="#d9bd8b" stroke="#a88a58" stroke-width="1.5"/><path d="M36 128 H84" stroke="#a88a58" stroke-width="2"/><path d="M42 142 h14 v13 h-14z M64 142 h14 v13 h-14z" fill="#e8d2a8" stroke="#a88a58" stroke-width="1.4"/><path d="M68 142 l2 -9 M73 142 l3 -8" stroke="#8a5a2a" stroke-width="2.4" stroke-linecap="round"/>'})};
/* Zimal: two plaits with coral ties, turquoise kameez with yellow dots, a coral dupatta round her shoulders */
ART.cast.zimal={fn:dressed('#7a4fa0','#54336f',{skin:'#c58a5c',hair:'short',hairCol:'#251a15',top:'#1fa2a6',topDark:'#167b7e',bottom:'#f7e6b8',shoes:'#e4572e',
  extra:NECK('#c58a5c')+hem('#1fa2a6','#167b7e')+'<g fill="none" stroke="#251a15" stroke-width="8" stroke-linecap="round"><path d="M33 58 Q22 76 27 98"/><path d="M87 58 Q98 76 93 98"/></g><g stroke="#4a3528" stroke-width="1.6"><path d="M24 74 l7 4 M23 84 l8 3 M96 74 l-7 4 M97 84 l-8 3"/></g><circle cx="27" cy="101" r="4.6" fill="#ff8a65"/><circle cx="93" cy="101" r="4.6" fill="#ff8a65"/>'
    +'<path d="M36 100 Q60 122 84 100 L87 113 Q60 136 33 113Z" fill="#ff8a65" stroke="#d9623f" stroke-width="1.2"/><path d="M72 116 L86 111 L90 146 L78 149Z" fill="#ff8a65" stroke="#d9623f" stroke-width="1.2"/><path d="M79 143 l10 -3" stroke="#fff3d6" stroke-width="2"/>'
    +'<g fill="#ffd166"><circle cx="44" cy="136" r="2.2"/><circle cx="58" cy="140" r="2.2"/><circle cx="50" cy="150" r="2.2"/><circle cx="66" cy="152" r="2.2"/><circle cx="38" cy="150" r="2.2"/></g>'})};
/* Shahmir: glasses, indigo kurta, a sand waistcoat with three pencils and a label */
ART.cast.shahmir={fn:dressed('#3f7f62','#285541',{skin:'#a9744a',hair:'curly',hairCol:'#1f1916',glasses:true,top:'#5468b8',topDark:'#3e4f92',bottom:'#eee6d6',shoes:'#3f3a52',
  extra:NECK('#a9744a')+hem('#5468b8','#3e4f92')+waistcoat('#e0c592','#a98a54')+'<path d="M37 118 h13 v11 h-13z" fill="#cda96c" stroke="#a98a54" stroke-width="1.2"/><g stroke-width="2.6" stroke-linecap="round"><path d="M40 118 v-8" stroke="#e4572e"/><path d="M44 118 v-10" stroke="#2f8f46"/><path d="M48 118 v-7" stroke="#17395c"/></g><path d="M70 122 l12 -2 l1 9 l-12 2z" fill="#fff" stroke="#8a95a0" stroke-width="1"/><path d="M72 126 l8 -1.4" stroke="#17395c" stroke-width="1.4"/>'})};
/* Mistri Gulzar: grey hair and beard, brown kurta, moss waistcoat, a little brick dust */
ART.cast.gulzar={fn:ART.person({skin:'#9a6a46',hair:'short',hairCol:'#d6d1c6',beard:true,top:'#b98b62',topDark:'#94693f',bottom:'#e6dcc8',shoes:'#5a3b2a',
  extra:hem('#b98b62','#94693f')+waistcoat('#77865a','#59673f')+'<path d="M36 72 Q40 97 60 99 Q80 97 84 72" fill="none" stroke="#b5afa2" stroke-width="1.4"/><g fill="#d08a63"><circle cx="42" cy="146" r="2"/><circle cx="48" cy="151" r="1.6"/><circle cx="78" cy="148" r="2"/><circle cx="73" cy="153" r="1.5"/></g>'})};

/* ==================== Mirchi the young goat (100 x 100, small, she): faces happy cheer wow think smug worry ==================== */
function mirchi(f){
  f=f||'happy';
  var K='#3a2418',C='#f7ead2',CD='#cdb48c',B='#b06a3a',eyes,mouth,extra='',ear=0;
  function eye(x,y,r,dx,dy){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r1(r+1.3)+'" ry="'+r1(r+1.8)+'" fill="#fff" stroke="'+CD+'" stroke-width="1"/><circle cx="'+r1(x+(dx||0))+'" cy="'+r1(y+(dy||0))+'" r="'+r1(r*.76)+'" fill="'+K+'"/><circle cx="'+r1(x+1+(dx||0))+'" cy="'+r1(y-1.2+(dy||0))+'" r="1" fill="#fff"/>';}
  function ln(d,w){return '<path d="'+d+'" fill="none" stroke="'+K+'" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round"/>';}
  if(f==='cheer'){eyes=ln('M26 34 Q30.5 28 35 34 M45 34 Q49.5 28 54 34',2.6);mouth='<path d="M33 53 Q40 62 47 53Z" fill="#c4442e" stroke="'+K+'" stroke-width="1.6" stroke-linejoin="round"/>';ear=-16;extra=ln('M8 22 L3 16 M72 14 L78 8',2);}
  else if(f==='wow'){eyes=eye(31,33,4.6)+eye(49,33,4.6);mouth='<ellipse cx="40" cy="56" rx="3.6" ry="4.6" fill="#8f3a2c" stroke="'+K+'" stroke-width="1.6"/>';ear=-22;extra=ln('M8 26 L2 24 M14 12 L9 6 M68 12 L74 6',2);}
  else if(f==='think'){eyes=eye(31,33,3.8,-1.2,-1.4)+eye(49,33,3.8,-1.2,-1.4);mouth=ln('M36 55 Q41 53 45 56',2);extra=ln('M44 24 L55 22',2.3)+'<circle cx="74" cy="20" r="2.2" fill="#bcd"/><circle cx="80" cy="11" r="3.4" fill="#bcd"/>';}
  else if(f==='smug'){eyes='<path d="M26 33 A5 5 0 0 0 36 33Z M44 33 A5 5 0 0 0 54 33Z" fill="'+K+'"/>'+ln('M25 33 H37 M43 33 H55',2.4);mouth=ln('M33 54 Q41 60 48 52',2.2)+'<path d="M47 52 l9 3 l-2 6 l-9 -3z" fill="#fff" stroke="#8a95a0" stroke-width="1.2"/>';}
  else if(f==='worry'){eyes=eye(31,34,3.7)+eye(49,34,3.7);mouth=ln('M35 57 Q40 53 45 57',2);ear=10;extra=ln('M25 26 L35 23 M55 26 L45 23',2.3)+'<path d="M70 14 Q74 22 70 26 Q66 22 70 14Z" fill="#8fd0f5"/>';}
  else{eyes=eye(31,33,4)+eye(49,33,4);mouth=ln('M34 54 Q40 59 46 54',2);}
  return '<g class="ch mirchi"><ellipse cx="54" cy="96.4" rx="32" ry="3.2" fill="rgba(60,40,20,.2)"/>'
    /* legs */
    +'<g fill="'+C+'" stroke="'+CD+'" stroke-width="1.4"><rect x="37" y="76" width="8" height="18" rx="3"/><rect x="48" y="78" width="8" height="16" rx="3"/><rect x="68" y="78" width="8" height="16" rx="3"/><rect x="78" y="76" width="8" height="18" rx="3"/></g><g fill="#5a3b2a"><rect x="37" y="90" width="8" height="5" rx="2"/><rect x="48" y="90" width="8" height="5" rx="2"/><rect x="68" y="90" width="8" height="5" rx="2"/><rect x="78" y="90" width="8" height="5" rx="2"/></g>'
    /* tail, body, patches */
    +'<path d="M86 58 Q96 48 95 42 Q88 44 82 54Z" fill="'+C+'" stroke="'+CD+'" stroke-width="1.4"/>'
    +'<path d="M36 58 Q38 50 52 51 L78 51 Q91 54 90 68 Q89 82 76 83 H46 Q34 82 34 68Z" fill="'+C+'" stroke="'+CD+'" stroke-width="1.5"/><path d="M62 51 H79 Q90 55 88 66 Q76 72 68 65 Q61 59 62 51Z" fill="'+B+'"/><circle cx="52" cy="73" r="5" fill="'+B+'" opacity=".8"/>'
    /* ears behind the head, two little horns */
    +'<g transform="rotate('+ear+' 24 34)"><path d="M23 30 Q8 31 6 42 Q14 47 25 40Z" fill="'+B+'" stroke="#8a4f28" stroke-width="1.3"/></g><g transform="rotate('+(-ear)+' 56 34)"><path d="M57 30 Q72 31 74 42 Q66 47 55 40Z" fill="'+B+'" stroke="#8a4f28" stroke-width="1.3"/></g>'
    +'<path d="M31 18 Q28 9 32 4 Q37 9 37 17Z M43 17 Q43 9 48 4 Q52 9 49 18Z" fill="#cbbfa6" stroke="#8f8269" stroke-width="1.3" stroke-linejoin="round"/>'
    /* head: wide at the top, soft muzzle, brown blaze on one side */
    +'<path d="M22 30 Q22 14 40 14 Q58 14 58 30 Q58 42 53 50 Q51 63 40 63 Q29 63 27 50 Q22 42 22 30Z" fill="'+C+'" stroke="'+CD+'" stroke-width="1.5"/><path d="M42 14 Q58 15 58 30 Q58 38 55 44 Q44 40 42 14Z" fill="'+B+'" opacity=".85"/>'
    +'<path d="M37 47 Q40 45 43 47 Q42 50.4 40 50.6 Q38 50.4 37 47Z" fill="#8a4f3a"/><path d="M38 63 Q40 71 43 63Z" fill="'+C+'" stroke="'+CD+'" stroke-width="1.2"/>'
    /* red collar with a small bell */
    +'<path d="M29 61 Q41 69 53 59 L54 64 Q41 74 28 66Z" fill="#d1362f" stroke="#94221d" stroke-width="1.2"/><circle cx="41" cy="73" r="4" fill="#e8b948" stroke="#a87a14" stroke-width="1.3"/><path d="M41 73 v3" stroke="#a87a14" stroke-width="1.4"/>'
    +'<g class="eye" style="transform-box:fill-box;transform-origin:center">'+eyes+'</g>'+mouth+extra+'</g>';
}
ART.cast.mirchi={fn:mirchi,small:true,headBox:'-3 -1 106 106'};

/* ==================== building bits ==================== */
function bricks(x,y,w,h,bw,bh,line,op){
  var d='',r,c,n=Math.ceil(h/bh);
  for(r=0;r<=n;r++){if(r*bh<=h)d+='M'+x+' '+r1(y+r*bh)+' h'+w+' ';if(r<n)for(c=(r%2?bw/2:bw);c<w;c+=bw)d+='M'+r1(x+c)+' '+r1(y+r*bh)+' v'+r1(Math.min(bh,h-r*bh))+' ';}
  return '<path d="'+d+'" fill="none" stroke="'+line+'" stroke-width="1.4" opacity="'+(op||.55)+'"/>';
}
/* a pointed arch, x = middle, w wide, from top y0 down to base */
function archPath(x,w,y0,base){var a=x-w/2,b=x+w/2,s=y0+w*.62;return 'M'+r1(a)+' '+base+' V'+r1(s)+' Q'+r1(a)+' '+r1(y0+w*.2)+' '+x+' '+y0+' Q'+r1(b)+' '+r1(y0+w*.2)+' '+r1(b)+' '+r1(s)+' V'+base+'Z';}
function mulberry(x,base,s){
  return '<g transform="translate('+x+' '+base+') scale('+s+')"><path d="M-14 0 Q-8 -50 -16 -104 L14 -104 Q8 -50 16 0 Q0 -8 -14 0Z" fill="#8a6848" stroke="#5f4630" stroke-width="2.4"/><path d="M-10 -96 Q-34 -124 -58 -130 M8 -96 Q34 -128 60 -132" fill="none" stroke="#8a6848" stroke-width="9" stroke-linecap="round"/>'
    +'<g fill="#4f9443"><circle cx="-58" cy="-138" r="32"/><circle cx="60" cy="-140" r="34"/><circle cx="0" cy="-154" r="46"/><circle cx="-32" cy="-164" r="30"/><circle cx="34" cy="-166" r="32"/><circle cx="-26" cy="-122" r="22"/><circle cx="28" cy="-122" r="22"/></g><g fill="#74b85c"><circle cx="-50" cy="-148" r="14"/><circle cx="6" cy="-172" r="20"/><circle cx="58" cy="-152" r="15"/><circle cx="-16" cy="-138" r="13"/></g>'
    +'<g fill="#5b2a5e"><circle cx="-66" cy="-126" r="3.4"/><circle cx="-38" cy="-134" r="3.4"/><circle cx="-8" cy="-124" r="3.4"/><circle cx="22" cy="-140" r="3.4"/><circle cx="48" cy="-124" r="3.4"/><circle cx="70" cy="-134" r="3.4"/><circle cx="-24" cy="-160" r="3.4"/><circle cx="38" cy="-160" r="3.4"/></g></g>';
}
function dateTree(x,base,s){
  var h='<g transform="translate('+x+' '+base+') scale('+s+')"><path d="M-5 0 Q-2 -50 0 -96 L7 -96 Q7 -50 8 0Z" fill="#a07a4e" stroke="#76552f" stroke-width="1.6"/><path d="M-3 -18 h10 M-2 -36 h9 M-1 -54 h8 M0 -72 h7" stroke="#76552f" stroke-width="1.6"/>',i,a;
  for(i=0;i<8;i++){a=-172+i*23.4;h+='<path d="M3 -96 q26 -13 46 8 q-24 -2 -46 -4z" transform="rotate('+r1(a+82)+' 3 -96)" fill="'+(i%2?'#5a9c4c':'#3f7d3a')+'"/>';}
  return h+'<g fill="#a8562a"><circle cx="-4" cy="-88" r="4"/><circle cx="4" cy="-85" r="4"/><circle cx="11" cy="-88" r="4"/></g></g>';
}
/* the soft edge that says "this is a picture in the mind" */
function dream(){
  var h='<g fill="#fff" opacity=".93">',i;
  for(i=0;i<=20;i++)h+='<circle cx="'+(i*40)+'" cy="'+(i%2?-2:-9)+'" r="'+(i%2?20:25)+'"/>';
  for(i=0;i<5;i++)h+='<circle cx="-4" cy="'+(i*76+30)+'" r="34"/><circle cx="804" cy="'+(i*76+30)+'" r="34"/>';
  return h+'</g>';
}

/* ==================== the courtyard (home) ==================== */
ART.scenes.saraiYard=function(o){
  var night=o.sky==='night',dusk=o.sky==='dusk',h='',i,x,doors=['#d99a2b','#c4553d','#3f8f6b','#2f79ab','#d99a2b','#8a4a7d','#c4553d','#3f8f6b'];
  h+='<defs><linearGradient id="hy1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(night?'#0b1030':dusk?'#5a4a86':'#9fd2ee')+'"/><stop offset="1" stop-color="'+(night?'#3b3f7a':dusk?'#ffb877':'#fff0cf')+'"/></linearGradient></defs><rect width="800" height="250" fill="url(#hy1)"/>';
  if(!night)h+='<circle cx="690" cy="34" r="22" fill="#ffe08a"/><g fill="none" stroke="#4a5568" stroke-width="2" stroke-linecap="round"><path d="M540 20 q7 -7 12 0 q6 -7 12 0 M590 34 q6 -6 10 0 q5 -6 10 0"/></g>';
  /* the long wall with its row of rooms */
  h+='<rect y="46" width="800" height="192" fill="#dfb27e"/>'+bricks(0,46,800,192,34,12,'#b98550',.4)+'<path d="M0 46 H800" stroke="#9c6b3a" stroke-width="5"/><path d="M0 40 ';
  for(i=0;i<40;i++)h+='h7 v-7 h6 v7 h7 ';
  h+='V48 H0Z" fill="#dfb27e" stroke="#b98550" stroke-width="1.2"/>';
  for(i=0;i<8;i++){x=52+i*100;
    h+='<path d="'+archPath(x,78,64,238)+'" fill="#c98f58" stroke="#9c6b3a" stroke-width="2.4"/><path d="'+archPath(x,56,90,238)+'" fill="'+doors[i]+'" stroke="#5f4630" stroke-width="2.4"/><path d="M'+x+' 94 V238 M'+(x-22)+' 150 h16 v34 h-16z M'+(x+6)+' 150 h16 v34 h-16z" fill="none" stroke="#fff" stroke-width="1.8" opacity=".45"/><circle cx="'+(x+4)+'" cy="196" r="2.6" fill="#ffe08a"/>'
      +'<circle cx="'+x+'" cy="80" r="7.4" fill="#fff6dc" stroke="#9c6b3a" stroke-width="1.4"/><text x="'+x+'" y="84.4" font-size="12" font-weight="800" text-anchor="middle" fill="#5f4630" font-family="'+FONT+'">'+(i+1)+'</text>';
  }
  /* paving */
  h+='<rect y="236" width="800" height="104" fill="#e3c99c"/><g fill="none" stroke="#c4a46e" stroke-width="1.8"><path d="M0 236 H800 M0 258 H800 M0 286 H800 M0 318 H800"/><path d="M60 236 l-16 22 M180 236 l-10 22 M300 236 l-5 22 M420 236 v22 M540 236 l6 22 M660 236 l12 22 M110 258 l-26 28 M250 258 l-15 28 M390 258 l-3 28 M530 258 l11 28 M680 258 l24 28 M40 286 l-30 32 M200 286 l-20 32 M370 286 l-5 32 M540 286 l14 32 M700 286 l30 32"/></g>';
  /* the well, right (seen on wide screens) and the tree, left */
  h+='<g><path d="M640 236 V150 M720 236 V150" stroke="#7a4a28" stroke-width="7"/><path d="M628 152 L680 124 L732 152Z" fill="#b5533a" stroke="#7a2f1d" stroke-width="2.4" stroke-linejoin="round"/><path d="M640 172 H720" stroke="#7a4a28" stroke-width="7" stroke-linecap="round"/><path d="M680 174 V212" stroke="#c9a46a" stroke-width="3"/><path d="M670 210 h20 l-3 16 h-14z" fill="#8a95a0" stroke="#5f6a76" stroke-width="2"/><ellipse cx="680" cy="232" rx="58" ry="12" fill="#5a4634"/><path d="M622 232 V264 Q680 284 738 264 V232 Q680 252 622 232Z" fill="#cf9f6c" stroke="#9c6b3a" stroke-width="2.4"/><path d="M624 248 Q680 268 736 248 M650 243 v14 M680 246 v16 M710 243 v14" fill="none" stroke="#9c6b3a" stroke-width="1.6"/></g>';
  h+=mulberry(236,250,.86)+'<g fill="#5b2a5e" opacity=".8"><circle cx="196" cy="262" r="3"/><circle cx="284" cy="270" r="3"/><circle cx="222" cy="282" r="3"/><circle cx="300" cy="256" r="2.6"/><circle cx="172" cy="276" r="2.6"/></g>';
  h+=(night?'<rect width="800" height="340" fill="#0b1030" opacity=".4"/>':dusk?'<rect width="800" height="340" fill="#4a2a5a" opacity=".16"/>':'');
  return h+(o.inner||'');
};
ART.scenes.saraiYard.label='The courtyard of an old inn, with a row of coloured doors, a mulberry tree and a well';

/* ==================== room four ==================== */
function room(open){
  return function(o){
    var h='<rect width="800" height="262" fill="#c98d63"/>'+bricks(0,0,800,262,40,16,'#9c6544',.6);
    /* green paint, then white paint on top of it; both have peeled, so all the layers show */
    h+='<path d="M0 0 H800 V262 H560 Q548 232 566 206 Q580 176 552 160 Q532 146 548 118 Q556 92 528 84 Q498 76 470 92 Q436 108 430 84 Q424 64 392 70 L300 74 Q292 120 306 150 Q318 178 300 196 Q292 210 296 262 H214 Q222 226 206 196 Q190 160 210 128 Q222 100 196 96 Q160 92 140 118 Q110 150 116 190 Q122 230 96 262 H0Z" fill="#8fb98e" stroke="#6d9a6d" stroke-width="2"/>'
      +'<path d="M0 0 H800 V262 H596 Q580 236 596 206 Q612 172 584 152 Q566 138 580 108 Q590 74 552 62 Q510 50 470 66 Q440 78 424 56 Q404 40 380 50 L290 54 Q276 100 290 140 Q300 170 284 188 Q276 200 280 172 Q250 150 226 178 Q206 176 200 150 Q196 120 214 90 Q214 66 184 70 Q140 72 118 104 Q88 144 94 190 Q98 236 70 262 H0Z" fill="#f4efe3" stroke="#d8cfbb" stroke-width="2"/>';
    /* a high arched window with mulberry leaves outside */
    h+='<path d="'+archPath(350,76,10,104)+'" fill="#b98550" stroke="#7a4a28" stroke-width="2.6"/><path d="'+archPath(350,58,22,98)+'" fill="'+(o.sky==='night'?'#14204a':'#d3ecf6')+'"/><g fill="#5a9c4c"><circle cx="330" cy="56" r="10"/><circle cx="344" cy="46" r="11"/><circle cx="372" cy="62" r="9"/></g><path d="M350 24 V98 M321 70 H379" stroke="#7a4a28" stroke-width="3.6"/>';
    /* the door, right (wide screens), with its number */
    h+='<path d="'+archPath(690,96,48,262)+'" fill="#7a4a28"/><path d="'+archPath(690,80,60,262)+'" fill="#2f79ab" stroke="#1f5a80" stroke-width="2"/><path d="M690 64 V262" stroke="#1f5a80" stroke-width="2.4"/><circle cx="690" cy="110" r="15" fill="#fff6dc" stroke="#7a4a28" stroke-width="2.4"/><text x="690" y="117" font-size="20" font-weight="800" text-anchor="middle" fill="#5f4630" font-family="'+FONT+'">4</text>';
    /* a shelf with Nilofar Khanum's much-mended cup (left, wide screens) */
    h+='<rect x="40" y="128" width="120" height="8" rx="2" fill="#8a5a2a"/><path d="M70 104 h30 q-1 24 -15 24 q-14 0 -15 -24z" fill="#5fa3b8" stroke="#3a7288" stroke-width="2"/><path d="M100 108 q12 2 2 13" fill="none" stroke="#3a7288" stroke-width="3"/><path d="M76 105 l5 9 l-4 7 M90 105 l-4 10 l6 6" fill="none" stroke="#f0d9a0" stroke-width="1.8"/><rect x="116" y="110" width="28" height="18" rx="2" fill="#c98f58" stroke="#8a5a2a" stroke-width="2"/>';
    /* the floor */
    h+='<rect y="260" width="800" height="80" fill="#b98f66"/><path d="M0 260 H800" stroke="#7a5333" stroke-width="4"/><g stroke="#a07850" stroke-width="1.8"><path d="M0 284 H800 M0 312 H800 M90 262 l-18 22 M230 262 l-10 22 M380 262 l-2 22 M530 262 l8 22 M680 262 l16 22 M150 284 l-20 28 M320 284 l-8 28 M480 284 l5 28 M640 284 l18 28"/></g>';
    /* the low place in the wall */
    if(open){
      h+='<rect x="229" y="196" width="60" height="44" fill="#7d6a55"/><rect x="233" y="200" width="52" height="36" fill="#3a2a20"/><path d="M229 196 h60 v44 h-60z" fill="none" stroke="#5f4630" stroke-width="2.4"/><g transform="translate(236 198) scale(.46 .4)">'+ART.props.wallBox+'</g>'
        +'<g fill="#5f5040"><ellipse cx="238" cy="193" rx="3" ry="4"/><ellipse cx="252" cy="244" rx="3" ry="4"/><ellipse cx="282" cy="244" rx="4.2" ry="5.4"/><ellipse cx="270" cy="192" rx="4.2" ry="5.2"/></g>'
        +'<g transform="translate(196 246)"><rect width="38" height="16" rx="2" fill="#b5714a" stroke="#7d4628" stroke-width="2"/><path d="M4 5 h12 M22 10 h10" stroke="#7d4628" stroke-width="1.4"/></g>';
    }else{
      h+='<rect x="229" y="200" width="60" height="38" fill="#a98f74" stroke="#7d6a55" stroke-width="2"/><rect x="235" y="205" width="48" height="28" rx="2" fill="#bf7c52" stroke="#7d4628" stroke-width="2"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"><path d="M222 210 q-7 9 0 18 M214 204 q-11 15 0 30"/></g>';
    }
    return h+(o.sky==='night'?'<rect width="800" height="340" fill="#0b1030" opacity=".4"/>':'')+(o.inner||'');
  };
}

/* ==================== props (100 x 100) ==================== */
var P=ART.props;
P.wallBox='<path d="M10 40 L90 40 L86 92 L14 92Z" fill="#a8683a" stroke="#6b3f20" stroke-width="4" stroke-linejoin="round"/><path d="M8 26 Q50 10 92 26 V42 H8Z" fill="#c27f48" stroke="#6b3f20" stroke-width="4" stroke-linejoin="round"/><path d="M14 58 H88 M14 76 H87" stroke="#8a5228" stroke-width="2.4"/><rect x="42" y="36" width="16" height="18" rx="3" fill="#e8b948" stroke="#8a6a1a" stroke-width="3"/><path d="M50 43 v5" stroke="#5a3d06" stroke-width="3.4" stroke-linecap="round"/><path d="M20 28 v13 M80 28 v13" stroke="#6b3f20" stroke-width="4"/>';
P.clayCamel='<path d="M22 88 V62 Q20 48 30 44 Q36 22 48 42 Q58 40 66 46 L72 26 Q72 14 86 16 L94 22 Q92 30 82 30 L78 56 Q74 66 68 66 V88 H60 V66 H34 V88Z" fill="#cf8a5a" stroke="#8a4f28" stroke-width="4" stroke-linejoin="round"/><circle cx="83" cy="21" r="2.4" fill="#5a3018"/><g stroke="#e8c08a" stroke-width="2.4" stroke-linecap="round"><path d="M32 54 l5 2 M46 56 l6 -2 M58 52 l5 2 M40 48 l3 -4"/></g><path d="M22 58 Q14 62 16 72" fill="none" stroke="#8a4f28" stroke-width="3.4" stroke-linecap="round"/>';
function bead(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#2348a8" stroke="#14286a" stroke-width="'+r1(Math.max(1.2,r*.13))+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r1(r*.24)+'" fill="#0d1a48"/><circle cx="'+r1(x-r*.4)+'" cy="'+r1(y-r*.42)+'" r="'+r1(r*.17)+'" fill="#a8c0ff"/><g fill="#e8c65a"><circle cx="'+r1(x+r*.45)+'" cy="'+r1(y-r*.3)+'" r="'+r1(r*.08)+'"/><circle cx="'+r1(x+r*.3)+'" cy="'+r1(y+r*.55)+'" r="'+r1(r*.07)+'"/><circle cx="'+r1(x-r*.55)+'" cy="'+r1(y+r*.3)+'" r="'+r1(r*.08)+'"/></g>';}
P.blueBead=bead(50,50,34);
P.threeBeads=bead(27,62,20)+bead(73,62,20)+bead(50,28,20);
P.dryLeaf='<path d="M52 8 Q84 26 82 54 Q78 80 52 84 Q24 80 20 54 Q20 26 52 8Z" fill="#b08a4a" stroke="#7a5a28" stroke-width="3.6" stroke-linejoin="round"/><path d="M52 16 V96 M52 34 L70 26 M52 34 L34 28 M52 50 L75 42 M52 50 L28 44 M52 66 L72 60 M52 66 L31 60" fill="none" stroke="#7a5a28" stroke-width="3" stroke-linecap="round"/>';
P.foldedList='<path d="M12 20 L50 12 L88 20 V80 L50 88 L12 80Z" fill="#f3e6c4" stroke="#b89a5e" stroke-width="3.6" stroke-linejoin="round"/><path d="M50 12 V88 M12 50 L50 48 L88 50" stroke="#b89a5e" stroke-width="2.6"/><g stroke="#6b4a2a" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M22 34 h8 M62 32 h8 M76 34 v5"/></g>';
/* the drawing on the paper: camel 1, leaf 1, bead 3, a shut door with two people */
P.listOpen='<path d="M8 6 H92 V94 H8Z" fill="#f7ecd0" stroke="#b89a5e" stroke-width="3"/><path d="M8 50 H92 M50 6 V94" stroke="#e0cf9f" stroke-width="1.6"/><g fill="none" stroke="#5a3b2a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'
  +'<path d="M16 26 V19 Q17 15 20 15 Q23 9 27 15 Q31 14 33 17 L35 12 h4 M33 18 V26 M20 20 V26 M29 20 V26"/><path d="M48 14 v11"/>'
  +'<path d="M26 32 Q35 38 26 46 Q17 38 26 32Z M26 34 V50"/><path d="M48 34 v11"/>'
  +'<circle cx="26" cy="59" r="5.4"/><path d="M44 54 v11 M50 54 v11 M56 54 v11"/>'
  +'<path d="M66 90 V72 Q66 62 75 60 Q84 62 84 72 V90Z M75 62 V90"/><circle cx="26" cy="74" r="3.4"/><path d="M26 78 V85 M21 81 H31 M26 85 l-4 6 M26 85 l4 6"/><circle cx="44" cy="79" r="2.8"/><path d="M44 82 V87 M40 84.6 H48 M44 87 l-3 4 M44 87 l3 4"/></g>';
P.guestBook='<path d="M12 16 H80 Q88 16 88 24 V88 H20 Q12 88 12 80Z" fill="#8a3b3f" stroke="#5a2024" stroke-width="4" stroke-linejoin="round"/><path d="M20 80 H88 V88 H20 Q14 84 20 80Z" fill="#f3e6c4"/><rect x="28" y="28" width="44" height="26" rx="3" fill="#f3e6c4" stroke="#5a2024" stroke-width="2.4"/><path d="M34 37 h32 M34 45 h22" stroke="#5a3b2a" stroke-width="3" stroke-linecap="round"/><path d="M88 16 L70 16 Q73 21 78 20 Q78 26 83 26 Q82 32 88 33Z" fill="#fffdf6"/>';
P.thumbPrints='<rect x="4" y="22" width="92" height="56" rx="6" fill="#b79c7e" stroke="#7d6a55" stroke-width="3.6"/><g fill="#8f765b" stroke="#6d583f" stroke-width="2"><ellipse cx="28" cy="50" rx="10" ry="14"/><ellipse cx="68" cy="50" rx="16" ry="21"/></g><g fill="none" stroke="#6d583f" stroke-width="1.8"><path d="M22 50 q6 -9 12 0 M23 56 q5 -7 10 0 M58 50 q10 -15 20 0 M59 58 q9 -12 18 0 M61 65 q7 -9 14 0"/></g>';
P.paintLayers='<rect x="4" y="10" width="92" height="80" rx="5" fill="#c98d63" stroke="#7d4628" stroke-width="3"/>'+bricks(6,12,88,76,24,12,'#9c6544',.8)+'<path d="M30 10 H91 Q96 10 96 15 V85 Q96 90 91 90 H36 Q46 70 34 52 Q24 32 30 10Z" fill="#8fb98e" stroke="#5f8f5f" stroke-width="2.6"/><path d="M62 10 H91 Q96 10 96 15 V85 Q96 90 91 90 H68 Q76 70 66 52 Q56 34 62 10Z" fill="#fbf7ec" stroke="#cbbf9f" stroke-width="2.6"/>';
P.letterSheet='<path d="M8 30 L50 6 L92 30 V88 H8Z" fill="#dcebf2" stroke="#6fa3c0" stroke-width="3.6" stroke-linejoin="round"/><rect x="18" y="18" width="64" height="50" rx="2" fill="#fffdf6" stroke="#b9ccd6" stroke-width="2.4"/><path d="M26 30 h46 M26 40 h48 M26 50 h34" stroke="#3a5a78" stroke-width="3" stroke-linecap="round"/><path d="M8 88 L44 58 H56 L92 88Z M8 36 L44 60 M92 36 L56 60" fill="#eef6fa" stroke="#6fa3c0" stroke-width="3" stroke-linejoin="round"/>';
P.newBox='<path d="M10 42 H90 L86 92 H14Z" fill="#3f8f6b" stroke="#23573f" stroke-width="4" stroke-linejoin="round"/><path d="M6 28 H94 V44 H6Z" fill="#5fb08a" stroke="#23573f" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="54" width="52" height="24" rx="3" fill="#fff6dc" stroke="#23573f" stroke-width="2.4"/><path d="M31 62 h38 M31 70 h24" stroke="#17395c" stroke-width="3" stroke-linecap="round"/><path d="M50 28 q-14 -20 -20 -8 q-2 8 20 8 q22 0 20 -8 q-6 -12 -20 8z" fill="none" stroke="#e4572e" stroke-width="4" stroke-linejoin="round"/>';
/* things in hands. The plumb line: a string with one blue bead near the top and a brass weight at the bottom */
P.softBrush='<path d="M44 4 h12 l3 44 h-18z" fill="#c98f58" stroke="#7a4a28" stroke-width="3"/><rect x="36" y="46" width="28" height="14" rx="3" fill="#aab4bd" stroke="#6b7480" stroke-width="3"/><path d="M37 60 H63 Q68 82 60 96 Q54 88 50 97 Q46 88 40 96 Q32 82 37 60Z" fill="#f3e3bd" stroke="#b89a5e" stroke-width="3" stroke-linejoin="round"/>';
P.handTorch='<path d="M20 38 H44 V64 H20 Q14 64 14 58 V44 Q14 38 20 38Z" fill="#e4572e" stroke="#94321a" stroke-width="3.4"/><path d="M44 34 L60 26 V76 L44 68Z" fill="#ff8a65" stroke="#94321a" stroke-width="3.4" stroke-linejoin="round"/><path d="M62 30 L96 14 V88 L62 72Z" fill="#ffe27a" opacity=".85"/><rect x="26" y="33" width="10" height="7" rx="2" fill="#17395c"/>';
P.noteBook='<rect x="18" y="8" width="64" height="84" rx="6" fill="#3e4f92" stroke="#26315e" stroke-width="4"/><rect x="28" y="20" width="44" height="26" rx="3" fill="#fff6dc"/><path d="M34 29 h32 M34 37 h22" stroke="#26315e" stroke-width="3" stroke-linecap="round"/><g stroke="#d6dbe8" stroke-width="4" stroke-linecap="round"><path d="M13 20 h12 M13 36 h12 M13 52 h12 M13 68 h12 M13 82 h12"/></g><path d="M58 62 L86 90" stroke="#f2b134" stroke-width="7" stroke-linecap="round"/><path d="M54 58 l9 3 l-6 6z" fill="#5a3b2a"/>';
P.plumbLine='<path d="M50 4 V66" stroke="#efe3c4" stroke-width="7"/><path d="M50 4 V66" stroke="#8a6a48" stroke-width="3.4"/><rect x="34" y="0" width="32" height="9" rx="4" fill="#a8683a" stroke="#6b3f20" stroke-width="2.4"/>'+bead(50,34,19)+'<path d="M34 62 H66 L63 78 L50 99 L37 78Z" fill="#e8b948" stroke="#8a6a1a" stroke-width="3.4" stroke-linejoin="round"/><path d="M37 72 H63" stroke="#8a6a1a" stroke-width="2.4"/>';
/* chapter 1 */
P.woolTuft='<g fill="#fbf5e6" stroke="#b9ab8c" stroke-width="3"><circle cx="34" cy="58" r="19"/><circle cx="64" cy="60" r="20"/><circle cx="48" cy="40" r="19"/><circle cx="50" cy="68" r="17"/></g><g fill="none" stroke="#b9ab8c" stroke-width="2.6" stroke-linecap="round"><path d="M30 56 q6 -8 12 0 M56 60 q7 -8 14 0 M43 38 q6 -7 11 0"/></g>';
P.blueThread='<rect x="28" y="10" width="44" height="13" rx="4" fill="#c98f58" stroke="#7a4a28" stroke-width="3"/><rect x="28" y="77" width="44" height="13" rx="4" fill="#c98f58" stroke="#7a4a28" stroke-width="3"/><rect x="34" y="23" width="32" height="54" fill="#2f79c4" stroke="#1d4e89" stroke-width="3"/><path d="M34 32 L66 28 M34 42 L66 38 M34 52 L66 48 M34 62 L66 58 M34 72 L66 68" stroke="#9cc8f0" stroke-width="2.6"/><path d="M66 70 Q88 74 84 92" fill="none" stroke="#2f79c4" stroke-width="4" stroke-linecap="round"/>';
P.crumbs='<g fill="#d9a35f" stroke="#94642c" stroke-width="2.6"><path d="M18 56 l14 -9 l11 9 l-5 14 l-16 2z"/><path d="M50 36 l13 -4 l8 11 l-9 10 l-12 -5z"/><path d="M62 66 l12 -6 l11 9 l-7 12 l-14 -2z"/></g><g fill="#c48a48"><circle cx="40" cy="34" r="4"/><circle cx="50" cy="78" r="5"/><circle cx="82" cy="46" r="4"/><circle cx="24" cy="82" r="3.6"/><circle cx="44" cy="60" r="3"/></g>';
P.blueDrips='<g fill="#2f79c4" stroke="#1d4e89" stroke-width="3" stroke-linejoin="round"><path d="M32 14 Q50 42 48 54 A17 17 0 0 1 16 54 Q15 42 32 14Z"/><path d="M70 40 Q82 60 81 68 A11.5 11.5 0 0 1 59 68 Q58 60 70 40Z"/></g><ellipse cx="42" cy="86" rx="11" ry="5" fill="#2f79c4"/><path d="M25 52 q1 8 7 10" fill="none" stroke="#bfe0ff" stroke-width="3.6" stroke-linecap="round"/>';
P.loom='<path d="M14 10 V92 M86 10 V92 M10 16 H90 M10 84 H90" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/><path d="M26 18 V82 M36 18 V82 M46 18 V82 M56 18 V82 M66 18 V82 M75 18 V82" stroke="#d9c7a6" stroke-width="2.4"/><path d="M22 80 H78 V50 H22Z" fill="#c4553d"/><path d="M22 72 H78 M22 58 H78" stroke="#ffd166" stroke-width="4"/><path d="M22 65 H78" stroke="#2f79c4" stroke-width="4"/>';
P.crook='<path d="M40 96 V34 Q40 8 62 10 Q82 14 76 34 Q72 44 62 40" fill="none" stroke="#6b3f20" stroke-width="10" stroke-linecap="round"/><path d="M40 96 V34 Q40 8 62 10 Q82 14 76 34 Q72 44 62 40" fill="none" stroke="#c98f58" stroke-width="5" stroke-linecap="round"/>';
P.scissorsBig='<g fill="none" stroke="#6b7480" stroke-width="6"><circle cx="30" cy="78" r="13"/><circle cx="70" cy="78" r="13"/></g><path d="M37 67 L64 10 L69 14 L48 70Z M63 67 L36 10 L31 14 L52 70Z" fill="#c9d2da" stroke="#6b7480" stroke-width="2.6" stroke-linejoin="round"/><circle cx="50" cy="52" r="4" fill="#5f6a76"/>';
P.paintedPot='<path d="M36 12 H64 L60 26 Q88 40 82 64 Q76 90 50 90 Q24 90 18 64 Q12 40 40 26Z" fill="#d08a5a" stroke="#8a4f28" stroke-width="4" stroke-linejoin="round"/><path d="M19 52 l9 -9 l9 9 l9 -9 l9 9 l9 -9 l9 9 l8 -8" fill="none" stroke="#2f79c4" stroke-width="5" stroke-linejoin="round"/><path d="M21 68 Q50 78 79 68" fill="none" stroke="#2f79c4" stroke-width="4"/>';
P.barleyEars='<g stroke="#a8842a" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="M50 96 V44 M50 96 Q34 70 26 48 M50 96 Q66 70 74 48"/></g><g fill="#e8bd4a" stroke="#a8842a" stroke-width="1.8">'
  +[[50,44,0],[26,48,-22],[74,48,22]].map(function(q){var s='<g transform="translate('+q[0]+' '+q[1]+') rotate('+q[2]+')">',i;for(i=0;i<4;i++)s+='<ellipse cx="-5" cy="'+(-i*8)+'" rx="4.6" ry="7" transform="rotate(-24 -5 '+(-i*8)+')"/><ellipse cx="5" cy="'+(-i*8)+'" rx="4.6" ry="7" transform="rotate(24 5 '+(-i*8)+')"/>';return s+'<ellipse cx="0" cy="-32" rx="4" ry="7"/><path d="M-6 -30 L-13 -46 M0 -38 V-52 M6 -30 L13 -46" fill="none"/></g>';}).join('')+'</g>';
P.bread='<ellipse cx="50" cy="56" rx="43" ry="30" fill="#e2b06c" stroke="#94642c" stroke-width="4"/><ellipse cx="50" cy="50" rx="35" ry="21" fill="#efc88c"/><g fill="#b9803e"><circle cx="36" cy="46" r="3.6"/><circle cx="52" cy="56" r="4.2"/><circle cx="66" cy="45" r="3.4"/><circle cx="48" cy="40" r="2.8"/></g><path d="M40 20 q-6 -7 0 -14 M58 20 q-6 -7 0 -14" fill="none" stroke="#cfd9e2" stroke-width="3.6" stroke-linecap="round" class="steam"/>';
P.nameTag='<path d="M10 34 L34 16 H92 V84 H34 L10 66Z" fill="#fff6dc" stroke="#8a6a48" stroke-width="4" stroke-linejoin="round"/><circle cx="26" cy="50" r="5" fill="#fff" stroke="#8a6a48" stroke-width="3"/><text x="62" y="66" font-size="44" font-weight="800" text-anchor="middle" fill="#8a3b3f" font-family="'+FONT+'">?</text>';
/* chapter 2 */
P.telephone='<path d="M14 36 Q14 14 50 14 Q86 14 86 36 L82 46 H66 L63 34 Q50 30 37 34 L34 46 H18Z" fill="#3a4048" stroke="#1d2126" stroke-width="3" stroke-linejoin="round"/><path d="M34 40 H66 L84 88 H16Z" fill="#4f5862" stroke="#1d2126" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="64" r="16" fill="#e8d9b0" stroke="#1d2126" stroke-width="3"/><g fill="#3a4048"><circle cx="50" cy="54" r="2.6"/><circle cx="59" cy="59" r="2.6"/><circle cx="59" cy="69" r="2.6"/><circle cx="50" cy="74" r="2.6"/><circle cx="41" cy="69" r="2.6"/><circle cx="41" cy="59" r="2.6"/></g>';
P.paperScrap='<path d="M14 14 L46 10 L88 18 L84 40 L90 62 L80 90 L50 84 L18 90 L12 60 L18 40Z" fill="#efdcae" stroke="#a88a50" stroke-width="3.6" stroke-linejoin="round"/><path d="M28 32 Q44 26 54 38 T78 40 M26 50 Q40 60 54 54 T76 62 M44 24 L38 72" fill="none" stroke="#7a5a28" stroke-width="3" stroke-linecap="round"/>';
P.coins='<g fill="#e8b948" stroke="#94701a" stroke-width="3.6"><ellipse cx="36" cy="66" rx="25" ry="20"/><ellipse cx="68" cy="60" rx="24" ry="20"/><ellipse cx="50" cy="36" rx="25" ry="20"/></g><g fill="none" stroke="#b98c20" stroke-width="3" stroke-linecap="round"><path d="M40 34 h20 M44 42 h12 M27 66 h18 M60 62 h18"/></g>';
P.pyramid='<path d="M4 86 L50 12 L96 86Z" fill="#e6c27a" stroke="#94701a" stroke-width="4" stroke-linejoin="round"/><path d="M50 12 L64 86 H96Z" fill="#c99f52"/><path d="M39 30 H61 M29 46 H71 M19 62 H81 M11 76 H89" stroke="#a88238" stroke-width="2.4"/><path d="M4 86 L50 12 L96 86Z" fill="none" stroke="#94701a" stroke-width="4" stroke-linejoin="round"/>';
/* clay marks: a small slot for one, a round dent for ten */
function dentS(x,y,ten,k){k=k||1;return ten?'<circle cx="'+x+'" cy="'+y+'" r="'+r1(6.4*k)+'" fill="#8a5836" stroke="#6b4126" stroke-width="1.6"/>':'<path d="M'+r1(x-3.4*k)+' '+r1(y-7*k)+' h'+r1(6.8*k)+' q'+r1(1.2*k)+' '+r1(9*k)+' '+r1(-3.4*k)+' '+r1(14*k)+' q'+r1(-4.6*k)+' '+r1(-5*k)+' '+r1(-3.4*k)+' '+r1(-14*k)+'z" fill="#8a5836" stroke="#6b4126" stroke-width="1.3"/>';}
P.clayTablet='<path d="M18 10 Q50 4 82 10 Q92 12 92 24 Q96 50 92 76 Q92 88 82 90 Q50 96 18 90 Q8 88 8 76 Q4 50 8 24 Q8 12 18 10Z" fill="#cf9a6a" stroke="#8a5836" stroke-width="4"/><path d="M10 50 H90 M52 12 V88" stroke="#a87448" stroke-width="2.4"/>'+dentS(20,30,1)+dentS(36,30)+dentS(46,30)+dentS(20,70)+dentS(32,70)+dentS(44,70)+'<circle cx="72" cy="30" r="11" fill="none" stroke="#6b4126" stroke-width="3.4"/><path d="M61 30 H83 M72 19 V41" stroke="#6b4126" stroke-width="3.4"/><path d="M62 80 V66 Q66 58 72 58 Q78 58 82 66 V80Z" fill="none" stroke="#6b4126" stroke-width="3.4" stroke-linejoin="round"/>';
/* chapter 3 */
P.brickPile='<g fill="#cf8a5a" stroke="#8a4f28" stroke-width="3.4"><rect x="6" y="66" width="28" height="18" rx="2"/><rect x="36" y="66" width="28" height="18" rx="2"/><rect x="66" y="66" width="28" height="18" rx="2"/><rect x="20" y="46" width="28" height="18" rx="2"/><rect x="50" y="46" width="28" height="18" rx="2"/><rect x="36" y="26" width="28" height="18" rx="2"/></g><g stroke="#f0c998" stroke-width="2.4" stroke-linecap="round"><path d="M12 73 l6 3 M42 78 l7 -3 M72 73 l6 3 M26 53 l6 3 M56 58 l7 -3 M42 33 l6 3"/></g>';
P.reedBoat='<path d="M4 38 Q14 70 50 70 Q86 70 96 38 Q90 58 50 58 Q10 58 4 38Z" fill="#d9b866" stroke="#8f7330" stroke-width="3.6" stroke-linejoin="round"/><path d="M20 60 l3 9 M34 62 l2 9 M50 62 v9 M66 62 l-2 9 M80 60 l-3 9" stroke="#8f7330" stroke-width="3"/><path d="M50 58 V16" stroke="#8a5a2a" stroke-width="4.6"/><path d="M52 18 Q82 26 80 50 H52Z" fill="#fff3e0" stroke="#b9a37c" stroke-width="3"/><path d="M4 84 q12 -8 23 0 t23 0 t23 0 t23 0" fill="none" stroke="#4fa3d1" stroke-width="5" stroke-linecap="round"/>';
P.toolHoe='<path d="M28 94 L66 16" stroke="#6b3f20" stroke-width="10" stroke-linecap="round"/><path d="M28 94 L66 16" stroke="#c98f58" stroke-width="5" stroke-linecap="round"/><path d="M60 8 L92 26 Q90 44 78 50 L62 26Z" fill="#aab4bd" stroke="#5f6a76" stroke-width="3.6" stroke-linejoin="round"/>';
P.basket='<path d="M24 44 Q50 0 76 44" fill="none" stroke="#94642c" stroke-width="6"/><path d="M12 44 H88 L78 88 Q50 95 22 88Z" fill="#dcb065" stroke="#94642c" stroke-width="4" stroke-linejoin="round"/><path d="M14 56 H86 M17 68 H83 M20 80 H80 M30 45 l4 44 M50 45 V91 M70 45 l-4 44" stroke="#a87a38" stroke-width="3"/>';
P.spareJar='<path d="M34 14 H66 L63 26 Q86 38 84 62 Q82 92 50 92 Q18 92 16 62 Q14 38 37 26Z" fill="#cf9a6a" stroke="#8a5836" stroke-width="4" stroke-linejoin="round"/><ellipse cx="50" cy="14" rx="17" ry="6" fill="#e8bd4a" stroke="#8a5836" stroke-width="3.4"/><g fill="#e8bd4a"><circle cx="42" cy="9" r="4"/><circle cx="51" cy="6" r="4"/><circle cx="59" cy="10" r="4"/></g><g transform="translate(28 38) scale(.44)">'+P.barleyEars+'</g>';
/* chapter 4: things and their signs. The sheep sign (a circle with a cross) is a real early sign; the jar and cloth signs are our own */
P.sheep='<g fill="#fbf5e6" stroke="#a89a7c" stroke-width="3"><circle cx="34" cy="50" r="17"/><circle cx="54" cy="42" r="18"/><circle cx="68" cy="54" r="16"/><circle cx="48" cy="60" r="18"/></g><path d="M34 74 V90 M46 76 V90 M58 76 V90 M68 70 V90" stroke="#5a4a3a" stroke-width="6" stroke-linecap="round"/><path d="M78 36 Q96 34 94 50 Q90 62 80 60 Q70 54 78 36Z" fill="#5a4a3a"/><circle cx="86" cy="46" r="2.6" fill="#fff"/><path d="M78 40 Q68 38 68 46" fill="none" stroke="#5a4a3a" stroke-width="5" stroke-linecap="round"/>';
P.sheepSign='<circle cx="50" cy="50" r="32" fill="none" stroke="#6b4126" stroke-width="7"/><path d="M18 50 H82 M50 18 V82" stroke="#6b4126" stroke-width="7"/>';
P.jar='<path d="M38 8 H62 V22 Q84 34 80 60 Q74 86 58 94 H42 Q26 86 20 60 Q16 34 38 22Z" fill="#d08a5a" stroke="#8a4f28" stroke-width="4" stroke-linejoin="round"/><path d="M26 44 H74 M24 56 H76" stroke="#8a4f28" stroke-width="3"/><path d="M34 8 H66" stroke="#8a4f28" stroke-width="6" stroke-linecap="round"/>';
P.jarSign='<path d="M36 14 H64 M40 16 V30 Q20 42 24 62 Q30 82 50 88 Q70 82 76 62 Q80 42 60 30 V16" fill="none" stroke="#6b4126" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
P.cloth='<path d="M12 24 Q50 12 88 24 V72 Q50 62 12 72Z" fill="#c4553d" stroke="#7a2f1d" stroke-width="4" stroke-linejoin="round"/><path d="M12 38 Q50 26 88 38 M12 58 Q50 48 88 58" fill="none" stroke="#ffd166" stroke-width="5"/><path d="M16 74 v14 M28 71 v14 M40 69 v14 M50 68 v14 M60 69 v14 M72 71 v14 M84 74 v14" stroke="#7a2f1d" stroke-width="3.4" stroke-linecap="round"/>';
P.clothSign='<path d="M20 20 H80 V72 H20Z M20 37 H80 M20 55 H80 M30 74 V88 M50 74 V88 M70 74 V88" fill="none" stroke="#6b4126" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
P.scroll='<path d="M22 18 H78 V82 H22Z" fill="#f7ecd0" stroke="#b89a5e" stroke-width="3.6"/><rect x="12" y="10" width="76" height="13" rx="6" fill="#d9b866" stroke="#94701a" stroke-width="3"/><rect x="12" y="77" width="76" height="13" rx="6" fill="#d9b866" stroke="#94701a" stroke-width="3"/><path d="M32 36 q6 -8 12 0 t12 0 t12 0 M32 50 q6 -8 12 0 t12 0 t12 0 M32 64 q6 -8 12 0 t12 0" fill="none" stroke="#5a3b2a" stroke-width="3" stroke-linecap="round"/>';
/* chapter 5 */
P.donkey='<path d="M74 50 Q88 46 90 26 L84 14 L80 26 L74 12 L70 28 Q62 34 60 44Z" fill="#9a8f86" stroke="#5f5750" stroke-width="3" stroke-linejoin="round"/><path d="M88 26 Q100 32 98 42 Q92 46 82 42Z" fill="#d6cec4" stroke="#5f5750" stroke-width="3" stroke-linejoin="round"/><circle cx="84" cy="30" r="2.6" fill="#2b2420"/><path d="M14 44 H70 Q78 48 76 62 Q74 70 66 70 H20 Q10 68 10 56Z" fill="#9a8f86" stroke="#5f5750" stroke-width="3"/><path d="M18 68 V92 M30 70 V92 M58 70 V92 M68 68 V92" stroke="#7d736a" stroke-width="7" stroke-linecap="round"/><path d="M12 48 Q2 56 6 72" fill="none" stroke="#5f5750" stroke-width="4" stroke-linecap="round"/><path d="M26 34 H56 Q60 34 60 40 V60 H22 V40 Q22 34 26 34Z" fill="#c4553d" stroke="#7a2f1d" stroke-width="3"/><path d="M22 48 H60" stroke="#ffd166" stroke-width="4"/>';
P.barleySack='<path d="M22 32 Q8 62 14 84 Q18 92 50 92 Q82 92 86 84 Q92 62 78 32Z" fill="#e3cf9c" stroke="#94743a" stroke-width="4"/><path d="M22 32 Q50 24 78 32 Q66 18 72 8 Q50 16 28 8 Q34 18 22 32Z" fill="#d2ba80" stroke="#94743a" stroke-width="3.6"/><g transform="translate(28 42) scale(.44)">'+P.barleyEars+'</g>';
P.clothRoll='<path d="M20 30 H76 V74 H20Z" fill="#c4553d" stroke="#7a2f1d" stroke-width="3.6"/><path d="M34 30 V74 M62 30 V74" stroke="#ffd166" stroke-width="5"/><path d="M48 30 V74" stroke="#2f79c4" stroke-width="5"/><ellipse cx="78" cy="52" rx="11" ry="22" fill="#e07a5f" stroke="#7a2f1d" stroke-width="3.6"/><ellipse cx="78" cy="52" rx="5" ry="11" fill="none" stroke="#7a2f1d" stroke-width="3"/><ellipse cx="20" cy="52" rx="8" ry="22" fill="#a8432e" stroke="#7a2f1d" stroke-width="3.6"/>';
P.blueStone='<path d="M20 74 L10 48 L30 20 L62 12 L88 36 L90 66 L66 88 L36 88Z" fill="#2348a8" stroke="#14286a" stroke-width="4" stroke-linejoin="round"/><path d="M30 20 L44 44 L10 48 M44 44 L62 12 M44 44 L90 66 M44 44 L36 88" fill="none" stroke="#5a7fd6" stroke-width="3"/><g fill="#e8c65a"><circle cx="30" cy="62" r="3"/><circle cx="64" cy="34" r="3"/><circle cx="58" cy="72" r="3.4"/><circle cx="76" cy="50" r="2.4"/></g><path d="M52 66 l12 -6" stroke="#dfe7fb" stroke-width="3" stroke-linecap="round"/>';
P.mountain='<path d="M2 90 L34 26 L52 56 L68 34 L98 90Z" fill="#7d86b8" stroke="#4a5288" stroke-width="4" stroke-linejoin="round"/><path d="M34 26 L22 50 L30 46 L36 54 L43 42Z M68 34 L60 46 L67 50 L73 45 L78 52Z" fill="#fff"/><g fill="#2348a8"><circle cx="42" cy="76" r="5"/><circle cx="58" cy="70" r="4"/><circle cx="72" cy="80" r="5"/></g>';
P.cityGate='<path d="M6 92 V30 H24 V20 H34 V30 H66 V20 H76 V30 H94 V92Z" fill="#d9b27c" stroke="#94693a" stroke-width="4" stroke-linejoin="round"/>'+bricks(8,34,84,56,18,10,'#b98a50',.6)+'<path d="'+archPath(50,34,48,92)+'" fill="#6b4a2a" stroke="#94693a" stroke-width="3.4"/>';
/* gadgets */
P.clueTray='<rect x="4" y="44" width="92" height="40" rx="7" fill="#a8683a" stroke="#6b3f20" stroke-width="4"/><rect x="11" y="50" width="78" height="27" rx="3" fill="#f3e6c4"/><path d="M37 50 V77 M63 50 V77" stroke="#b89a5e" stroke-width="2.6"/><g fill="#fbf5e6" stroke="#b9ab8c" stroke-width="2"><circle cx="21" cy="64" r="6"/><circle cx="28" cy="63" r="6"/></g><path d="M44 58 q12 -6 8 5 q-6 8 6 9" fill="none" stroke="#2f79c4" stroke-width="4" stroke-linecap="round"/><path d="M76 56 q7 9 0 14 q-7 -5 0 -14z" fill="#2f79c4"/><circle cx="58" cy="24" r="15" fill="#dff1fa" stroke="#17395c" stroke-width="5"/><path d="M69 35 L80 46" stroke="#17395c" stroke-width="7" stroke-linecap="round"/>';
P.timeRope='<path d="M4 34 Q26 12 48 34 T96 34" fill="none" stroke="#7a5a28" stroke-width="9" stroke-linecap="round"/><path d="M4 34 Q26 12 48 34 T96 34" fill="none" stroke="#e3c98a" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 4"/><g stroke="#7a5a28" stroke-width="2.6"><path d="M20 27 V48 M50 36 V56 M80 44 V62"/></g><g stroke="#8a6a48" stroke-width="3" fill="#fff6dc"><rect x="8" y="48" width="24" height="26" rx="3"/><rect x="38" y="56" width="24" height="26" rx="3"/><rect x="68" y="62" width="24" height="26" rx="3"/></g><path d="M14 66 l6 -11 l6 11z" fill="#e6c27a" stroke="#94701a" stroke-width="1.6"/><circle cx="50" cy="69" r="6" fill="#e8b948" stroke="#94701a" stroke-width="1.8"/><path d="M74 72 h12 M74 79 h8" stroke="#17395c" stroke-width="2.8" stroke-linecap="round"/>';
P.traderPack='<path d="M20 34 Q18 14 36 16 M80 34 Q82 14 64 16" fill="none" stroke="#6b3f20" stroke-width="6" stroke-linecap="round"/><path d="M14 34 H86 Q92 34 91 42 L86 86 Q85 92 78 92 H22 Q15 92 14 86 L9 42 Q8 34 14 34Z" fill="#c98f58" stroke="#6b3f20" stroke-width="4"/><path d="M10 44 H90 L82 62 H18Z" fill="#a8683a" stroke="#6b3f20" stroke-width="3" stroke-linejoin="round"/><rect x="43" y="56" width="14" height="14" rx="3" fill="#e8b948" stroke="#8a6a1a" stroke-width="3"/>'+bead(30,24,9)+'<path d="M44 34 V14 H70 V34Z" fill="#c4553d" stroke="#7a2f1d" stroke-width="3"/><path d="M44 23 H70" stroke="#ffd166" stroke-width="4"/>';
P.storyScales='<path d="M50 12 V84 M30 90 H70" stroke="#8a6a1a" stroke-width="7" stroke-linecap="round"/><path d="M14 26 H86" stroke="#8a6a1a" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="13" r="6" fill="#e8b948" stroke="#8a6a1a" stroke-width="3"/><g fill="none" stroke="#8a6a1a" stroke-width="2.4"><path d="M18 26 L6 58 H34Z M82 26 L66 58 H94Z"/></g><path d="M4 58 H36 Q32 72 20 72 Q8 72 4 58Z M64 58 H96 Q92 72 80 72 Q68 72 64 58Z" fill="#e8b948" stroke="#8a6a1a" stroke-width="3"/><path d="M10 42 h20 v15 h-20z M70 42 h20 v15 h-20z" fill="#fffdf6" stroke="#5f6a76" stroke-width="2.4"/><path d="M14 48 h12 M14 53 h8 M74 48 h12 M74 53 h8" stroke="#17395c" stroke-width="2"/>';

ART.scenes.roomFour=room(false);ART.scenes.roomFour.label='A cool old brick room. White paint is peeling off green paint, and one low brick sounds hollow';
ART.scenes.roomOpen=room(true);ART.scenes.roomOpen.label='The old brick room. One low brick is out, and a little box sits in the hole in the wall';

/* ==================== two pictures in the mind ==================== */
ART.scenes.riverCity=function(o){
  var h='<defs><linearGradient id="hr1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset="1" stop-color="#fff4da"/></linearGradient></defs><rect width="800" height="200" fill="url(#hr1)"/><circle cx="560" cy="62" r="24" fill="#fff0b0"/>',i,x,w,t;
  /* the city on the far bank: flat mud-brick roofs and one big storehouse with a gate */
  h+='<path d="M326 178 V74 H474 V178Z" fill="#cf9f66" stroke="#9c6f3c" stroke-width="2.4" stroke-linejoin="round"/><path d="M322 74 V60 h14 v8 h14 v-8 h14 v8 h14 v-8 h14 v8 h16 v-8 h14 v8 h14 v-8 h14 v8 h14 v-8 h14 V74Z" fill="#dcb27a" stroke="#9c6f3c" stroke-width="2.2" stroke-linejoin="round"/><path d="M344 82 V178 M362 82 V178 M438 82 V178 M456 82 V178" stroke="#b5834c" stroke-width="5"/><path d="'+archPath(400,34,112,178)+'" fill="#7a5330" stroke="#9c6f3c" stroke-width="2.4"/><g fill="#7a5330"><rect x="374" y="90" width="8" height="10"/><rect x="396" y="90" width="8" height="10"/><rect x="418" y="90" width="8" height="10"/></g>';
  for(i=0;i<17;i++){x=20+i*46;w=42;t=128+((i*37)%5)*9;if(x>318&&x<470)t=150+((i*11)%3)*6;
    h+='<rect x="'+x+'" y="'+t+'" width="'+w+'" height="'+(182-t)+'" fill="'+(i%3===0?'#dcb27a':i%3===1?'#cf9f66':'#e6c08c')+'" stroke="#a87a44" stroke-width="1.8"/><rect x="'+(x+16)+'" y="'+(182-20)+'" width="10" height="20" fill="#7a5330"/>'+(182-t>40?'<rect x="'+(x+7)+'" y="'+(t+9)+'" width="7" height="7" fill="#7a5330"/><rect x="'+(x+28)+'" y="'+(t+9)+'" width="7" height="7" fill="#7a5330"/>':'');}
  h+=dateTree(262,186,.98)+dateTree(552,186,.92)+dateTree(96,186,.9)+dateTree(716,186,1);
  /* the river, a reed boat, then green barley fields with a canal on this side */
  h+='<rect y="180" width="800" height="50" fill="#5fb0d6"/><g fill="none" stroke="#bfe6f5" stroke-width="2.4" stroke-linecap="round"><path d="M40 196 q14 -6 28 0 t28 0 M260 214 q14 -6 28 0 t28 0 M430 194 q14 -6 28 0 t28 0 M640 210 q14 -6 28 0 t28 0"/></g><g transform="translate(150 160) scale(.6)">'+P.reedBoat+'</g><g transform="translate(596 154) scale(.6)">'+P.reedBoat+'</g>'
    +'<rect y="226" width="800" height="114" fill="#9cc46a"/><path d="M0 230 H800" stroke="#6f9a44" stroke-width="5"/><path d="M356 230 Q340 280 280 340 H324 Q372 280 380 230Z" fill="#5fb0d6" stroke="#6f9a44" stroke-width="2.4"/>';
  h+='<g stroke="#d9b13e" stroke-width="3" stroke-linecap="round">';
  for(i=0;i<46;i++){x=10+i*17.4;if(x>286&&x<384)continue;h+='<path d="M'+r1(x)+' '+(262+(i%4)*21)+' v-15 m-4 5 l4 -5 l4 5"/>';}
  return h+'</g>'+dream()+(o.inner||'');
};
ART.scenes.riverCity.label='A picture in the mind: a city of mud bricks beside a wide river, with date trees, reed boats and barley fields';
ART.scenes.stoneRoad=function(o){
  var h='<defs><linearGradient id="hs1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc4ea"/><stop offset="1" stop-color="#eaf5fb"/></linearGradient></defs><rect width="800" height="250" fill="url(#hs1)"/>';
  h+='<path d="M0 220 L70 96 L128 156 L214 48 L296 150 L372 34 L452 146 L528 60 L604 158 L690 70 L800 190 V260 H0Z" fill="#8b95c4" stroke="#5f699c" stroke-width="2.4" stroke-linejoin="round"/>'
    +'<path d="M214 48 L188 82 L206 80 L216 96 L230 76 L242 84Z M372 34 L346 74 L364 70 L374 90 L388 68 L402 76Z M528 60 L506 90 L522 86 L532 102 L544 82 L556 92Z M70 96 L56 120 L70 116 L80 126 L86 112Z M690 70 L668 98 L686 94 L698 108 L706 92 L716 98Z" fill="#fff"/>'
    +'<path d="M0 226 Q120 176 260 214 Q400 180 540 212 Q680 178 800 218 V260 H0Z" fill="#b7a98a"/><g fill="#2348a8" stroke="#14286a" stroke-width="1.6"><path d="M446 196 l9 -7 l9 6 l-3 9 h-12z M302 200 l7 -5 l8 5 l-3 7 h-9z M640 192 l9 -7 l9 6 l-3 9 h-12z"/></g>'
    +'<rect y="240" width="800" height="100" fill="#cdb98e"/><path d="M0 292 Q200 262 400 278 Q600 294 800 262 V322 Q600 340 400 326 Q200 312 0 340Z" fill="#e6d6ae" stroke="#b39c68" stroke-width="2"/><g fill="#a8946a"><ellipse cx="80" cy="262" rx="22" ry="7"/><ellipse cx="560" cy="256" rx="18" ry="6"/><ellipse cx="716" cy="300" rx="16" ry="6"/><ellipse cx="180" cy="326" rx="14" ry="5"/></g>'
    /* a line of donkeys far off on the path */
    +'<g transform="translate(116 206) scale(.62)">'+P.donkey+'</g><g transform="translate(588 196) scale(.62)">'+P.donkey+'</g><g transform="translate(676 192) scale(.56)">'+P.donkey+'</g>';
  return h+dream()+(o.inner||'');
};
ART.scenes.stoneRoad.label='A picture in the mind: a stony path under snowy mountains, with donkeys carrying packs';

/* ==================== WORLD 2 "Roads and Ideas" ==================== */
/* Rubina Apa mends old books: olive headscarf, plum kameez, a tool roll across her front */
ART.cast.rubina={fn:ART.person({skin:'#a8704a',hair:'hijab',scarf:'#6f7f3a',glasses:true,top:'#8a4a6e',topDark:'#693552',bottom:'#efe6d4',shoes:'#4a3428',
  extra:hem('#8a4a6e','#693552')+'<path d="M24 104 Q60 120 96 104 L99 116 Q80 127 60 123 Q40 127 21 116Z" fill="#6f7f3a"/><path d="M28 111 Q60 125 92 111" fill="none" stroke="#e6dba8" stroke-width="1.8"/><path d="M34 132 H86 V152 H34Z" fill="#c9a46a" stroke="#8a6a38" stroke-width="1.6"/><path d="M45 132 V152 M56 132 V152 M67 132 V152 M77 132 V152" stroke="#8a6a38" stroke-width="1.3"/><g stroke-width="3" stroke-linecap="round"><path d="M40 134 v-8" stroke="#f3ead9"/><path d="M51 134 v-10" stroke="#e4572e"/><path d="M62 134 v-8" stroke="#2f79ab"/><path d="M72 134 v-10" stroke="#8a5a2a"/></g>'})};

/* ---------- props: the book and its clues ---------- */
function page(inner,fill){return '<path d="M14 6 H86 V94 H14Z" fill="'+(fill||'#f7ecd0')+'" stroke="#b89a5e" stroke-width="3.4" stroke-linejoin="round"/>'+inner;}
P.oldBook='<path d="M16 12 H78 Q86 12 86 20 V90 H22 Q14 90 14 82 V18 Q14 12 16 12Z" fill="#6b4a30" stroke="#3a2618" stroke-width="4" stroke-linejoin="round"/><path d="M22 82 H86 V90 H22 Q16 86 22 82Z" fill="#f3e6c4"/><path d="M26 12 V82" stroke="#3a2618" stroke-width="3"/><path d="M36 26 H76 V66 H36Z" fill="none" stroke="#d9b866" stroke-width="3"/><path d="M56 34 L68 46 L56 58 L44 46Z" fill="none" stroke="#d9b866" stroke-width="3"/><path d="M86 20 l-9 5 l9 6 M20 60 l8 5" fill="none" stroke="#b98d5e" stroke-width="2.6"/>';
P.bookOpen='<path d="M4 22 Q28 10 50 24 Q72 10 96 22 V84 Q72 74 50 88 Q28 74 4 84Z" fill="#f7ecd0" stroke="#6b4a30" stroke-width="4" stroke-linejoin="round"/><path d="M50 24 V88" stroke="#b89a5e" stroke-width="3"/><path d="M13 36 Q28 29 42 36 M13 48 Q28 41 42 48 M13 60 Q28 53 42 60 M58 36 Q72 29 87 36 M58 48 Q72 41 87 48" fill="none" stroke="#5a3b2a" stroke-width="2.8" stroke-linecap="round"/><circle cx="72" cy="63" r="7" fill="none" stroke="#5a3b2a" stroke-width="2.8"/>';
P.paperKinds='<g stroke="#8f7440" stroke-width="2.6"><path d="M6 8 H46 V46 H6Z" fill="#f9f1da"/><path d="M54 8 H94 V46 H54Z" fill="#e9d3a0"/><path d="M6 54 H46 V92 H6Z" fill="#dfe3cf"/><path d="M54 54 H94 V92 H54Z" fill="#f3dccb"/></g><g stroke="#b59a62" stroke-width="1.6"><path d="M10 14 H42 M10 19 H42 M10 24 H42 M10 29 H42 M10 34 H42 M10 39 H42 M26 11 V43"/><path d="M60 11 V43 M68 11 V43 M76 11 V43 M84 11 V43"/></g><g fill="#8a7a4a"><path d="M12 62 l7 3 M22 74 l8 -3 M32 62 l6 5 M14 84 l7 -3 M34 82 l7 3" stroke="#8a7a4a" stroke-width="2.4" stroke-linecap="round"/></g><g fill="#c08a72"><circle cx="64" cy="64" r="2.4"/><circle cx="76" cy="70" r="2.4"/><circle cx="86" cy="62" r="2.4"/><circle cx="68" cy="82" r="2.4"/><circle cx="82" cy="84" r="2.4"/></g>';
P.pageNumbers='<g font-family="'+FONT+'" font-weight="800" font-size="25" text-anchor="middle" fill="#5a3b2a">'+[['1',20,31],['٢',50,31],['३',80,31],['4',20,79],['٥',50,79],['VI',80,79]].map(function(q){return '<path d="M'+(q[1]-13)+' '+(q[2]-24)+' h26 v38 h-26z" fill="#f7ecd0" stroke="#b89a5e" stroke-width="2.4"/><text x="'+q[1]+'" y="'+(q[2]+4)+'">'+q[0]+'</text>';}).join('')+'</g>';
P.innMap=page('<path d="M22 30 H78 V74 H22Z" fill="none" stroke="#5a3b2a" stroke-width="3"/><path d="M22 40 H34 V74 M44 30 V40 H78" fill="none" stroke="#5a3b2a" stroke-width="2.4"/><circle cx="66" cy="62" r="6.4" fill="#9ccbe0" stroke="#5a3b2a" stroke-width="2.4"/><path d="M48 66 v-7" stroke="#5a3b2a" stroke-width="2.4"/><circle cx="48" cy="56" r="4" fill="#74b85c" stroke="#3f7d3a" stroke-width="1.6"/><path d="M50 26 V12 M45 17 L50 11 L55 17" fill="none" stroke="#c4442e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 84 H58" stroke="#5a3b2a" stroke-width="3" stroke-linecap="round"/>');
P.twoTrees='<path d="M4 20 H46 V84 H4Z M54 20 H96 V84 H54Z" fill="#f7ecd0" stroke="#b89a5e" stroke-width="3"/><path d="M8 76 H42 M58 76 H92" stroke="#5a3b2a" stroke-width="2.4"/><path d="M28 76 V62 H40 V76 M26 62 L34 54 L42 62" fill="none" stroke="#5a3b2a" stroke-width="2.4"/><path d="M16 76 V68" stroke="#5a3b2a" stroke-width="2.4"/><circle cx="16" cy="65" r="4.4" fill="#74b85c" stroke="#3f7d3a" stroke-width="1.6"/><path d="M76 76 V54 H90 V76" fill="none" stroke="#5a3b2a" stroke-width="2.4"/><path d="M67 76 V46" stroke="#5a3b2a" stroke-width="4"/><circle cx="68" cy="38" r="12" fill="#74b85c" stroke="#3f7d3a" stroke-width="2"/>';
P.bowlPage=page('<path d="M24 46 H76 Q74 72 50 74 Q26 72 24 46Z" fill="#e0a868" stroke="#5a3b2a" stroke-width="3"/><circle cx="50" cy="72" r="3.4" fill="#17395c"/><path d="M50 78 v8 M45 81 l5 6 l5 -6" fill="none" stroke="#2f79ab" stroke-width="2.6" stroke-linecap="round"/><path d="M40 34 Q40 18 50 18 Q60 18 60 34Z M36 34 H64" fill="#e8b948" stroke="#5a3b2a" stroke-width="2.6"/><circle cx="50" cy="38" r="2.6" fill="#5a3b2a"/><g font-family="'+FONT+'" font-weight="800" font-size="9" text-anchor="middle" fill="#5a3b2a"><text x="24" y="20">1</text><text x="24" y="30">2</text><text x="24" y="40">3</text></g><path d="M68 16 H80 M68 22 H78 M68 28 H80 M20 80 H36 M20 86 H32 M64 80 H80 M64 86 H76" stroke="#5a3b2a" stroke-width="1.8" stroke-linecap="round"/>');
P.crossedPage=page('<path d="M24 22 H76 M24 32 H70 M24 42 H74" stroke="#5a3b2a" stroke-width="3" stroke-linecap="round"/><path d="M20 16 L80 48 M80 16 L20 48" stroke="#2f5fc4" stroke-width="4" stroke-linecap="round"/><path d="M24 62 H74 M24 71 H60" stroke="#2f5fc4" stroke-width="3" stroke-linecap="round"/><path d="M24 84 H50" stroke="#2f8f46" stroke-width="3.4" stroke-linecap="round"/>');
P.archPage=page('<path d="M26 80 V52 Q28 30 50 22 Q72 30 74 52 V80 H64 V54 Q62 40 50 34 Q38 40 36 54 V80Z" fill="#dcb27a" stroke="#5a3b2a" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 66 H36 M64 66 H74 M27 50 L37 53 M73 50 L63 53 M33 36 L41 43 M67 36 L59 43 M46 24 L47 35 M54 24 L53 35" stroke="#5a3b2a" stroke-width="2.2"/>');
P.stuckPages='<path d="M12 18 H80 V86 H12Z" fill="#e6d3a6" stroke="#8f7440" stroke-width="3.4"/><path d="M18 12 H88 V80 Q70 72 60 80 Q46 88 34 80 L18 82Z" fill="#f7ecd0" stroke="#8f7440" stroke-width="3.4" stroke-linejoin="round"/><path d="M88 80 L74 62 Q84 60 88 64Z" fill="#fff" stroke="#8f7440" stroke-width="2.4"/><path d="M28 26 h22 M28 36 h14" stroke="#a88a50" stroke-width="3" stroke-linecap="round" opacity=".6"/><g fill="#9cc4d8" opacity=".8"><ellipse cx="58" cy="46" rx="15" ry="10"/><ellipse cx="38" cy="58" rx="10" ry="7"/></g>';
/* six small drawings in six inks: a leaf, a ring, a compass, a drop, a ladle, a doorway */
P.sixMarks=page('<path d="M24 14 H76" stroke="#5a3b2a" stroke-width="3.4" stroke-linecap="round"/><path d="M24 22 H66" stroke="#5a3b2a" stroke-width="3.4" stroke-linecap="round"/><g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M31 30 Q41 38 31 50 Q21 38 31 30Z M31 34 V54" stroke="#2f8f46"/><circle cx="51" cy="42" r="8" stroke="#8a3b3f"/><circle cx="70" cy="42" r="8.6" stroke="#2f5fc4"/><path d="M70 36 V48 M64 42 H76" stroke="#2f5fc4"/><path d="M31 62 Q40 74 31 80 Q22 74 31 62Z" stroke="#1f8a9a"/><path d="M44 72 Q51 82 58 72 H44 M58 72 L60 60" stroke="#a0621a"/><path d="M64 82 V70 Q66 62 71 60 Q76 62 78 70 V82" stroke="#5a3b7a"/></g>');
P.eyeGlass='<circle cx="42" cy="38" r="26" fill="#dff1fa" stroke="#5a3b2a" stroke-width="8"/><path d="M30 28 Q36 20 46 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M61 58 L88 88" stroke="#5a3b2a" stroke-width="13" stroke-linecap="round"/><path d="M63 60 L87 87" stroke="#a8683a" stroke-width="6" stroke-linecap="round"/>';
/* ---------- props: chapter 1, things to write on ---------- */
P.bambooSlips='<g fill="#cdbb6a" stroke="#7f6e2c" stroke-width="2.4">'+[12,24,36,48,60,72].map(function(x){return '<rect x="'+x+'" y="10" width="11" height="80" rx="3"/>';}).join('')+'</g><path d="M10 28 H86 M10 72 H86" stroke="#8a3b3f" stroke-width="4"/><g stroke="#3a2618" stroke-width="2.4" stroke-linecap="round">'+[17.5,29.5,41.5,53.5,65.5,77.5].map(function(x,i){return '<path d="M'+x+' 36 v5 M'+x+' 46 v'+(4+i%3*2)+' M'+x+' 60 v4"/>';}).join('')+'</g>';
P.silkSheet='<path d="M12 22 Q30 10 50 20 Q70 30 90 16 V74 Q70 88 50 78 Q30 68 12 82Z" fill="#f6d9e2" stroke="#a8607a" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 34 Q38 28 50 36 T78 36 M24 48 Q38 42 50 50 T78 50 M24 62 Q36 56 46 62" fill="none" stroke="#5a2a3e" stroke-width="3" stroke-linecap="round"/><path d="M20 24 Q18 50 20 74" stroke="#fff" stroke-width="3" fill="none"/>';
P.paperSheet='<path d="M18 8 H70 L84 22 V92 H18Z" fill="#fffaf0" stroke="#a8936a" stroke-width="3.6" stroke-linejoin="round"/><path d="M70 8 V22 H84" fill="#efe3c4" stroke="#a8936a" stroke-width="3"/><path d="M28 34 H72 M28 46 H72 M28 58 H64 M28 70 H70" stroke="#5a3b2a" stroke-width="3" stroke-linecap="round"/>';
P.rags='<path d="M8 60 L26 34 L44 46 L38 74 L18 80Z" fill="#2f79ab" stroke="#1d4e70" stroke-width="3" stroke-linejoin="round"/><path d="M40 28 L66 20 L76 42 L58 58 L42 48Z" fill="#c4553d" stroke="#7a2f1d" stroke-width="3" stroke-linejoin="round"/><path d="M48 58 L78 50 L94 70 L76 88 L48 84Z" fill="#f0dcae" stroke="#94743a" stroke-width="3" stroke-linejoin="round"/><path d="M50 30 l16 -4 M56 66 l24 2 M58 76 l16 2 M20 58 l12 -8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>';
P.paperFrame='<rect x="8" y="16" width="84" height="66" rx="4" fill="#a8683a" stroke="#6b3f20" stroke-width="4"/><rect x="18" y="26" width="64" height="46" fill="#fbf5e6" stroke="#6b3f20" stroke-width="2.6"/><path d="M18 33 H82 M18 40 H82 M18 47 H82 M18 54 H82 M18 61 H82 M18 67 H82 M39 26 V72 M61 26 V72" stroke="#cdb98a" stroke-width="1.8"/><g fill="#6fb8dc"><path d="M26 84 q4 7 0 11 q-4 -4 0 -11z M50 84 q4 7 0 11 q-4 -4 0 -11z M74 84 q4 7 0 11 q-4 -4 0 -11z"/></g>';
/* ---------- chapter 2 ---------- */
P.countTray='<rect x="5" y="14" width="90" height="56" rx="6" fill="#a8683a" stroke="#6b3f20" stroke-width="4"/><path d="M12 21 H34 V63 H12Z M39 21 H61 V63 H39Z M66 21 H88 V63 H66Z" fill="#f3e6c4"/><g fill="#2348a8" stroke="#14286a" stroke-width="1.6"><circle cx="19" cy="54" r="5"/><circle cx="28" cy="54" r="5"/><circle cx="73" cy="54" r="5"/><circle cx="82" cy="54" r="5"/><circle cx="73" cy="43" r="5"/><circle cx="82" cy="43" r="5"/><circle cx="77" cy="32" r="5"/></g><circle cx="50" cy="42" r="8" fill="none" stroke="#c4442e" stroke-width="4"/><g font-family="'+FONT+'" font-weight="800" font-size="22" text-anchor="middle" fill="#17395c"><text x="23" y="91">2</text><text x="50" y="91">0</text><text x="77" y="91">5</text></g>';
P.zeroStone='<path d="M10 26 Q14 10 34 12 H72 Q90 12 92 30 V76 Q90 90 72 90 H28 Q10 90 10 74Z" fill="#c9b8a0" stroke="#7a6a54" stroke-width="4"/><g font-family="'+FONT+'" font-weight="800" text-anchor="middle" fill="#4a3d2e"><text x="50" y="60" font-size="32">270</text></g><path d="M22 74 H78 M22 26 H70" stroke="#8f7f68" stroke-width="3" stroke-linecap="round"/>';
P.romanCard=page('<text x="50" y="46" font-size="27" font-weight="800" text-anchor="middle" fill="#5a3b2a" font-family="'+FONT+'">CCV</text><path d="M26 62 H74 M26 74 H62" stroke="#b89a5e" stroke-width="3" stroke-linecap="round"/>');
/* ---------- chapter 3 ---------- */
P.turnMap='<path d="M10 20 L36 12 L64 22 L90 12 V78 L64 88 L36 78 L10 88Z" fill="#dfeccb" stroke="#6b7f45" stroke-width="3.6" stroke-linejoin="round"/><path d="M36 12 V78 M64 22 V88" stroke="#a8bb82" stroke-width="2.4"/><path d="M16 60 Q34 44 50 56 T86 44" fill="none" stroke="#4fa3d1" stroke-width="5"/><path d="M28 34 A24 24 0 0 1 72 34" fill="none" stroke="#c4442e" stroke-width="5" stroke-linecap="round"/><path d="M64 30 L74 37 L77 25Z" fill="#c4442e"/><circle cx="66" cy="68" r="5" fill="#e4572e" stroke="#7a2f1d" stroke-width="2"/>';
P.silverMap='<circle cx="50" cy="50" r="42" fill="#d6dee6" stroke="#7a8794" stroke-width="4"/><circle cx="50" cy="50" r="35" fill="none" stroke="#9aa7b3" stroke-width="2"/><path d="M24 46 Q30 28 46 32 Q58 24 72 38 Q78 52 64 56 Q56 70 42 64 Q26 62 24 46Z" fill="#b4c0cb" stroke="#6a7784" stroke-width="2.6"/><path d="M44 46 q6 -6 12 0" fill="none" stroke="#6a7784" stroke-width="2.6"/><path d="M18 34 Q26 18 40 14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
/* ---------- chapter 4 ---------- */
P.sundial='<ellipse cx="50" cy="66" rx="42" ry="20" fill="#d8c49a" stroke="#8a7244" stroke-width="4"/><path d="M50 66 L42 24 L62 62Z" fill="#a8683a" stroke="#6b3f20" stroke-width="3" stroke-linejoin="round"/><path d="M50 66 L82 60" stroke="#5a4a30" stroke-width="6" opacity=".55"/><g stroke="#8a7244" stroke-width="3"><path d="M14 66 h7 M86 66 h-7 M50 81 v5 M22 77 l6 -3 M78 77 l-6 -3"/></g><circle cx="20" cy="18" r="10" fill="#ffd166" stroke="#d99a2b" stroke-width="3"/>';
P.waterClock='<path d="M24 8 H76 L70 40 H30Z" fill="#cf9a6a" stroke="#8a5836" stroke-width="3.6" stroke-linejoin="round"/><path d="M28 20 H72 L70 36 H31Z" fill="#6fb8dc"/><path d="M50 42 v5 M50 52 v4" stroke="#2f79ab" stroke-width="4" stroke-linecap="round"/><path d="M20 58 H80 V92 H20Z" fill="#e8f3f8" stroke="#5f7f90" stroke-width="3.6"/><path d="M22 74 H78 V90 H22Z" fill="#6fb8dc"/><path d="M66 64 h10 M66 72 h10 M66 80 h10" stroke="#17395c" stroke-width="2.6"/>';
P.weightClock='<path d="M22 10 H78 V56 H22Z" fill="#a8683a" stroke="#6b3f20" stroke-width="4"/><circle cx="50" cy="33" r="17" fill="#fff6dc" stroke="#6b3f20" stroke-width="3"/><path d="M50 33 V21 M50 33 L58 38" stroke="#17395c" stroke-width="3.6" stroke-linecap="round"/><path d="M36 56 V74 M64 56 V66" stroke="#6b7480" stroke-width="3"/><path d="M28 74 h16 v18 h-16z M57 66 h14 v14 h-14z" fill="#8a95a0" stroke="#4f5862" stroke-width="3"/>';
P.bellBig='<path d="M20 74 Q28 66 28 44 Q28 18 50 18 Q72 18 72 44 Q72 66 80 74Z" fill="#e8b948" stroke="#8a6a1a" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="82" r="7" fill="#8a6a1a"/><path d="M44 16 Q50 4 56 16" fill="none" stroke="#8a6a1a" stroke-width="4"/><path d="M10 34 Q4 46 10 58 M90 34 Q96 46 90 58" fill="none" stroke="#c4442e" stroke-width="3.6" stroke-linecap="round"/>';
P.pointerHand='<circle cx="50" cy="50" r="40" fill="#fff6dc" stroke="#6b3f20" stroke-width="5"/><g stroke="#6b3f20" stroke-width="4"><path d="M50 14 v9 M50 77 v9 M14 50 h9 M77 50 h9"/></g><path d="M50 50 L68 28" stroke="#c4442e" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="6" fill="#c4442e"/>';
P.dripBowl='<path d="M8 52 H92 V90 H8Z" fill="#9fd2ea" stroke="#4a88a8" stroke-width="3.6"/><path d="M22 40 H78 Q76 74 50 76 Q24 74 22 40Z" fill="#e0a868" stroke="#8a5836" stroke-width="4" stroke-linejoin="round"/><ellipse cx="50" cy="40" rx="28" ry="7" fill="#c98a4c" stroke="#8a5836" stroke-width="3"/><path d="M50 74 V58 M44 64 L50 56 L56 64" fill="none" stroke="#2f79ab" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 58 q8 -5 16 0 M72 58 q8 -5 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
P.elephantClock='<path d="M14 52 Q14 36 32 36 H70 Q88 36 88 54 Q96 60 94 78 Q92 88 84 84 Q88 78 84 68 L78 66 V90 H66 V74 H36 V90 H24 V72 Q14 66 14 52Z" fill="#8f9aa8" stroke="#525c68" stroke-width="3.4" stroke-linejoin="round"/><path d="M66 42 Q54 48 60 62 Q70 66 76 54Z" fill="#a9b4c0" stroke="#525c68" stroke-width="2.6"/><circle cx="81" cy="50" r="2.4" fill="#1d2126"/><path d="M26 36 V16 H56 V36" fill="#e4572e" stroke="#7a2f1d" stroke-width="3"/><path d="M22 16 Q41 -4 60 16Z" fill="#e8b948" stroke="#8a6a1a" stroke-width="3" stroke-linejoin="round"/><path d="M41 22 v8 M41 26 h6" stroke="#fff6dc" stroke-width="3" stroke-linecap="round"/><path d="M20 40 H64 V50 H20Z" fill="#2f8f7a" stroke="#1d5f50" stroke-width="2.6"/><path d="M14 54 Q6 60 9 70" fill="none" stroke="#525c68" stroke-width="3" stroke-linecap="round"/>';
/* ---------- chapter 5: a made-up illness and three made-up cures ---------- */
P.onionSock='<path d="M34 6 H62 V46 Q64 54 78 60 Q92 68 84 82 Q78 92 60 88 L40 80 Q32 74 34 62Z" fill="#7fb0d0" stroke="#3f6f8f" stroke-width="4" stroke-linejoin="round"/><path d="M34 16 H62 M34 26 H62" stroke="#fff" stroke-width="4"/><path d="M48 68 Q36 54 48 44 Q50 38 52 44 Q64 54 54 68Z" fill="#c98ab0" stroke="#7a3f64" stroke-width="3"/><path d="M50 44 V66 M45 50 Q42 58 47 66" fill="none" stroke="#7a3f64" stroke-width="1.8"/>';
P.purpleHat='<path d="M24 64 Q22 22 50 18 Q78 22 76 64Z" fill="#7a4fa0" stroke="#4a2d66" stroke-width="4" stroke-linejoin="round"/><path d="M12 64 Q50 52 88 64 Q86 78 50 78 Q14 78 12 64Z" fill="#9468bd" stroke="#4a2d66" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="14" r="8" fill="#ffd166" stroke="#b98c20" stroke-width="3"/>';
P.starTea='<path d="M14 40 H70 Q70 82 42 84 Q14 82 14 40Z" fill="#5fa3b8" stroke="#3a7288" stroke-width="4" stroke-linejoin="round"/><path d="M70 48 Q90 46 86 60 Q82 70 66 68" fill="none" stroke="#3a7288" stroke-width="5"/><ellipse cx="42" cy="40" rx="28" ry="7" fill="#b9d98a" stroke="#3a7288" stroke-width="3"/><path d="M42 48 l4 9 l10 1 l-8 7 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -7 l10 -1z" fill="#ffe08a" stroke="#b98c20" stroke-width="2"/><path d="M32 28 q-6 -8 0 -16 M50 28 q-6 -8 0 -16" fill="none" stroke="#a9b8c4" stroke-width="4" stroke-linecap="round" class="steam"/>';
P.fairCards='<g stroke="#17395c" stroke-width="3.6" stroke-linejoin="round"><path d="M6 24 L44 16 L52 82 L14 90Z" fill="#fff6dc"/><path d="M54 16 L94 22 L86 90 L48 82Z" fill="#dcefe0"/></g><path d="M22 38 l5 6 l11 -14" fill="none" stroke="#1f7a3a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 58 l22 -4 M22 70 l20 -4 M64 56 l20 3 M62 68 l20 3" stroke="#8a6a48" stroke-width="3" stroke-linecap="round"/><circle cx="74" cy="40" r="8" fill="none" stroke="#c4442e" stroke-width="4"/>';
P.bigBook='<path d="M10 20 H78 L92 30 V88 H24 L10 78Z" fill="#7a2f3a" stroke="#45161e" stroke-width="4" stroke-linejoin="round"/><path d="M24 88 V32 H92" fill="none" stroke="#45161e" stroke-width="3"/><path d="M10 20 L24 32" stroke="#45161e" stroke-width="3"/><path d="M36 44 H80 V74 H36Z" fill="none" stroke="#e8c65a" stroke-width="3"/><path d="M46 55 H70 M46 64 H62" stroke="#e8c65a" stroke-width="3" stroke-linecap="round"/>';
/* ---------- chapter 6 ---------- */
P.flatStone='<path d="M8 28 H92 V44 H8Z" fill="#cdb08a" stroke="#7d6040" stroke-width="4" stroke-linejoin="round"/><path d="M14 46 H32 V92 H14Z M68 46 H86 V92 H68Z" fill="#dcc39c" stroke="#7d6040" stroke-width="4" stroke-linejoin="round"/>';
/* the outline of an arch at angle a (pi = left foot, 0 = right foot): h = half the gap, t = how thick. A pointed arch is two bigger circles that meet */
var MK_ARCH=function(a,h,t,pointed){
  if(!pointed)return [Math.cos(a)*(h+t),Math.sin(a)*(h+t)];
  var c=h*.62,R=h+c+t,left=a>Math.PI/2,u=left?(Math.PI-a)/(Math.PI/2):a/(Math.PI/2),th=u*Math.acos(c/R);
  return [(left?-1:1)*(R*Math.cos(th)-c),R*Math.sin(th)];
};
function archStones(pointed){
  var h='',i,j,n=9,q,a0,a1,mid=Math.PI/2;
  for(i=0;i<n;i++){
    a0=Math.PI-i*Math.PI/n;a1=Math.PI-(i+1)*Math.PI/n;
    q=i===4?[[a0,0],[a0,16],[mid,16],[a1,16],[a1,0],[mid,0]]:[[a0,0],[a0,16],[a1,16],[a1,0]];
    for(j=0;j<q.length;j++){var z=MK_ARCH(q[j][0],24,q[j][1],pointed);q[j]=r1(50+z[0])+' '+r1((pointed?62:54)-z[1]);}
    h+='<path d="M'+q.join(' L')+'Z" fill="'+(i===4?'#e4884a':'#dcc39c')+'" stroke="#7d6040" stroke-width="2.6" stroke-linejoin="round"/>';
  }
  var y=pointed?62:54;
  return h+'<path d="M10 '+y+' H26 V92 H10Z M74 '+y+' H90 V92 H74Z" fill="#dcc39c" stroke="#7d6040" stroke-width="3" stroke-linejoin="round"/>';
}
P.roundArch=archStones(false);
P.pointArch=archStones(true);
P.keyStone='<path d="M22 12 H78 L66 88 H34Z" fill="#e4884a" stroke="#8a4418" stroke-width="5" stroke-linejoin="round"/><path d="M34 26 H64 M37 42 H54" stroke="#ffd9b0" stroke-width="4" stroke-linecap="round"/><path d="M4 40 L18 46 M4 60 L22 62 M96 40 L82 46 M96 60 L78 62" stroke="#7d6040" stroke-width="5" stroke-linecap="round"/>';

/* ==================== World 2 places ==================== */
/* the reading room under the stairs: shelves, a lamp, a round table, rain on the window */
ART.scenes.bookRoom=function(o){
  var h='<rect width="800" height="262" fill="#d9b48a"/>'+bricks(0,0,800,262,44,18,'#b3885c',.35),i,j,x,cols=['#8a3b3f','#3f7f62','#c9803a','#2f5f8a','#6f7f3a','#7a4fa0','#a8683a'];
  /* the stairs going up over the room */
  h+='<path d="M520 0 H800 V118 H760 V94 H720 V70 H680 V46 H640 V24 H600 V0Z" fill="#b98550" stroke="#7a5333" stroke-width="3"/><path d="M600 24 H640 M640 46 H680 M680 70 H720 M720 94 H760" stroke="#7a5333" stroke-width="5"/>';
  /* window with rain */
  h+='<path d="'+archPath(300,104,14,150)+'" fill="#9c6b3a" stroke="#6b4526" stroke-width="2.6"/><path d="'+archPath(300,84,26,142)+'" fill="'+(o.sky==='night'?'#18244a':'#a9bccb')+'"/><g stroke="#e6f0f6" stroke-width="2" stroke-linecap="round" opacity=".9"><path d="M276 64 l-4 12 M294 54 l-4 12 M312 62 l-4 12 M328 78 l-4 12 M284 92 l-4 12 M304 98 l-4 12 M322 112 l-4 12 M272 116 l-4 12 M298 122 l-4 12"/></g><path d="M300 28 V142 M259 92 H341" stroke="#6b4526" stroke-width="4"/>';
  /* shelves */
  function shelf(x0,w,y){var s='<rect x="'+x0+'" y="'+y+'" width="'+w+'" height="8" fill="#8a5a2a" stroke="#5f3c1a" stroke-width="1.6"/>',x=x0+5,k=0;while(x<x0+w-18){var bw=9+((x*7+y)%3)*3,bh=30+((x*3+y)%4)*5;if((k+y)%9===5){x+=16;k++;continue;}s+='<rect x="'+x+'" y="'+(y-bh)+'" width="'+bw+'" height="'+bh+'" rx="1.6" fill="'+cols[(k*3+y)%7]+'" stroke="#3a2618" stroke-width="1.2"/><path d="M'+(x+2)+' '+(y-bh+7)+' h'+(bw-4)+'" stroke="#f0d9a0" stroke-width="1.6"/>';x+=bw+2;k++;}return s;}
  h+=shelf(20,190,76)+shelf(20,190,138)+shelf(20,190,200)+shelf(400,180,86)+shelf(400,180,150);
  /* a hanging lamp */
  h+='<circle cx="380" cy="60" r="60" fill="#ffe7a0" opacity=".28"/><path d="M380 0 V34" stroke="#6b4526" stroke-width="3"/><path d="M362 34 H398 L392 72 H368Z" fill="#ffe08a" stroke="#8a5a2a" stroke-width="3"/><path d="M356 34 L380 20 L404 34Z M364 72 H396" fill="#c9803a" stroke="#8a5a2a" stroke-width="3" stroke-linejoin="round"/>';
  /* floor and rug */
  h+='<rect y="260" width="800" height="80" fill="#a87850"/><path d="M0 260 H800" stroke="#6f4a2c" stroke-width="4"/><g stroke="#946640" stroke-width="1.8"><path d="M0 286 H800 M0 314 H800 M120 262 v24 M320 262 v24 M560 262 v24 M700 286 v28 M220 286 v28 M460 286 v28"/></g><ellipse cx="400" cy="306" rx="190" ry="26" fill="#8a3b3f"/><ellipse cx="400" cy="306" rx="170" ry="20" fill="none" stroke="#f0d9a0" stroke-width="3" stroke-dasharray="9 6"/>';
  return h+(o.sky==='night'?'<rect width="800" height="340" fill="#0b1030" opacity=".32"/>':'')+(o.inner||'');
};
ART.scenes.bookRoom.label='A little reading room under the stairs of the inn, with full shelves, a lamp and rain on the window';
function skyDay(id,a,b){return '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="800" height="260" fill="url(#'+id+')"/>';}
/* a paper maker's yard by a stream: vats of wet pulp, sheets drying on a line */
ART.scenes.paperYard=function(o){
  var h=skyDay('hp1','#a9d8ee','#f3f8e6'),i,x;
  h+='<path d="M0 206 Q110 140 230 190 Q350 128 470 184 Q600 134 800 198 V260 H0Z" fill="#a9c98a"/><path d="M44 220 V112 H214 V220Z" fill="#e6cfa2" stroke="#a88652" stroke-width="2.6"/><path d="M28 116 L129 66 L230 116Z" fill="#b5653d" stroke="#7a3f22" stroke-width="3" stroke-linejoin="round"/><path d="M104 220 V152 H152 V220Z" fill="#7a5330"/><path d="M600 220 V126 H780 V220Z" fill="#e6cfa2" stroke="#a88652" stroke-width="2.6"/><path d="M584 130 L690 82 L796 130Z" fill="#b5653d" stroke="#7a3f22" stroke-width="3" stroke-linejoin="round"/>';
  h+='<rect y="218" width="800" height="122" fill="#c9d59a"/><path d="M0 318 Q200 296 400 312 Q600 328 800 304 V340 H0Z" fill="#6fb8dc" stroke="#4a8fb0" stroke-width="2"/>';
  /* two lines of drying sheets */
  h+='<g stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"><path d="M236 236 V96 M410 236 V96 M584 236 V96"/></g><path d="M236 104 Q323 118 410 104 Q497 118 584 104" fill="none" stroke="#6b4a2a" stroke-width="2.6"/>';
  for(i=0;i<8;i++){x=248+i*42+(i>3?6:0);h+='<path d="M'+x+' '+(108+(i%4===1||i%4===2?4:0))+' h32 v44 q-16 5 -32 0z" fill="'+(i%3===1?'#f6ead0':'#fffaf0')+'" stroke="#b9a67a" stroke-width="1.8"/>';}
  /* vats */
  h+='<g><ellipse cx="300" cy="246" rx="48" ry="14" fill="#8a5a2a"/><path d="M252 246 V276 Q300 300 348 276 V246 Q300 268 252 246Z" fill="#a8683a" stroke="#6b3f20" stroke-width="2.6"/><ellipse cx="300" cy="247" rx="40" ry="9.6" fill="#f3ecd8"/></g><g><ellipse cx="520" cy="246" rx="48" ry="14" fill="#8a5a2a"/><path d="M472 246 V276 Q520 300 568 276 V246 Q520 268 472 246Z" fill="#a8683a" stroke="#6b3f20" stroke-width="2.6"/><ellipse cx="520" cy="247" rx="40" ry="9.6" fill="#f3ecd8"/></g><g transform="translate(392 218) scale(.5)">'+P.rags+'</g>';
  return h+dream()+(o.inner||'');
};
ART.scenes.paperYard.label='A picture in the mind: a paper maker’s yard beside a stream, with tubs of wet pulp and sheets drying on a line';
/* a round city on a wide river: brick houses, a round wall, a bridge of boats */
ART.scenes.roundCity=function(o){
  var h=skyDay('hq1','#ffcf9a','#fff3dc'),i,x,t;
  h+='<circle cx="250" cy="56" r="24" fill="#fff0b0"/>';
  for(i=0;i<18;i++){x=214+i*21;t=104+((i*29)%5)*8;h+='<rect x="'+x+'" y="'+t+'" width="20" height="'+(170-t)+'" fill="'+(i%3===0?'#dba46c':i%3===1?'#cf9358':'#e6b984')+'" stroke="#a06a38" stroke-width="1.6"/><path d="M'+(x+7)+' '+(t+20)+' v-6 q3 -5 6 0 v6z" fill="#6b4526"/>';}
  h+='<path d="M334 104 Q334 66 400 60 Q466 66 466 104Z" fill="#6fa8a0" stroke="#3f7068" stroke-width="2.6"/><path d="M400 60 V48" stroke="#8a6a1a" stroke-width="3"/><circle cx="400" cy="46" r="4" fill="#e8b948"/>';
  h+='<path d="M176 150 Q400 126 624 150 V206 Q400 226 176 206Z" fill="#c98a50" stroke="#8a5a2c" stroke-width="3"/><path d="M176 150 Q400 126 624 150 V160 Q400 136 176 160Z" fill="#dba46c" stroke="#8a5a2c" stroke-width="2"/><g fill="#b0743e" stroke="#8a5a2c" stroke-width="2.4"><rect x="222" y="132" width="34" height="80"/><rect x="544" y="132" width="34" height="80"/><rect x="164" y="134" width="30" height="76"/><rect x="606" y="134" width="30" height="76"/></g><path d="'+archPath(400,50,148,216)+'" fill="#6b4526" stroke="#8a5a2c" stroke-width="3"/>';
  h+=dateTree(120,218,.9)+dateTree(690,218,1);
  h+='<rect y="212" width="800" height="22" fill="#cfc384"/><rect y="230" width="800" height="62" fill="#5fa8cc"/><g fill="none" stroke="#c2e4f2" stroke-width="2.4" stroke-linecap="round"><path d="M50 250 q14 -6 28 0 t28 0 M230 272 q14 -6 28 0 t28 0 M500 252 q14 -6 28 0 t28 0 M660 274 q14 -6 28 0 t28 0"/></g>';
  h+='<path d="M372 218 L340 296 H460 L428 218Z" fill="#b98a56" stroke="#7a5530" stroke-width="2.4"/><path d="M366 236 H434 M358 256 H442 M350 276 H450" stroke="#7a5530" stroke-width="2.4"/><rect y="290" width="800" height="50" fill="#d8c48c"/><path d="M0 292 H800" stroke="#a88f54" stroke-width="3"/>';
  return h+dream()+(o.inner||'');
};
ART.scenes.roundCity.label='A picture in the mind: a brick city with a round wall beside a wide river';
/* a harbour town by a blue sea */
ART.scenes.seaCity=function(o){
  var h=skyDay('hc1','#7fc4ea','#e6f5fb'),i,x,t,cl=['#fff3dc','#f6d9b0','#f3c6a0','#ffe9c4'];
  h+='<path d="M0 176 L90 110 L190 160 L300 84 L420 156 L520 104 L640 160 L800 120 V220 H0Z" fill="#9dbb86" stroke="#6f9060" stroke-width="2"/>';
  for(i=0;i<16;i++){x=216+i*24;t=116+((i*31)%6)*8;h+='<rect x="'+x+'" y="'+t+'" width="24" height="'+(194-t)+'" fill="'+cl[i%4]+'" stroke="#b08a5c" stroke-width="1.6"/><path d="M'+(x-2)+' '+t+' L'+(x+12)+' '+(t-10)+' L'+(x+26)+' '+t+'Z" fill="#c9653d" stroke="#8a3f22" stroke-width="1.6"/><rect x="'+(x+8)+'" y="'+(t+12)+'" width="8" height="11" rx="3" fill="#5f8aa8"/>';}
  h+='<rect y="192" width="800" height="16" fill="#cbb58a" stroke="#94784a" stroke-width="2"/><rect y="206" width="800" height="134" fill="#3f9ac4"/><g fill="none" stroke="#a9daf0" stroke-width="2.6" stroke-linecap="round"><path d="M40 236 q14 -6 28 0 t28 0 M200 262 q14 -6 28 0 t28 0 M420 236 q14 -6 28 0 t28 0 M620 262 q14 -6 28 0 t28 0 M320 300 q14 -6 28 0 t28 0 M560 310 q14 -6 28 0 t28 0"/></g>';
  function ship(x,y,s,c){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 40 H90 Q84 62 68 64 H22 Q6 62 0 40Z" fill="#8a5a2a" stroke="#5a3818" stroke-width="3" stroke-linejoin="round"/><path d="M44 40 V-28" stroke="#5a3818" stroke-width="4"/><path d="M46 -26 Q86 -4 82 32 H46Z" fill="'+c+'" stroke="#a88a5c" stroke-width="2.6"/><path d="M42 -14 Q18 8 16 32 H42Z" fill="#fff6e2" stroke="#a88a5c" stroke-width="2.6"/></g>';}
  h+=ship(230,196,.8,'#ffd9a0')+ship(500,206,.95,'#f3b09a')+ship(90,216,.7,'#fff6e2')+ship(676,200,.8,'#ffd9a0');
  return h+dream()+(o.inner||'');
};
ART.scenes.seaCity.label='A picture in the mind: a harbour town by a blue sea, with sailing ships';
/* a tall wooden clock tower at night, lanterns, and a big wheel turned by water */
ART.scenes.clockTown=function(o){
  var h=skyDay('hk1','#101a44','#4a4f8c'),i,a;
  h+='<g fill="#fff">'+[[250,30],[300,58],[352,22],[470,30],[520,62],[560,26],[120,50],[660,44],[720,20],[60,24]].map(function(q){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2"/>';}).join('')+'</g><circle cx="600" cy="60" r="20" fill="#fff3c4"/>';
  function house(x,w,y){return '<rect x="'+(x+8)+'" y="'+y+'" width="'+(w-16)+'" height="'+(232-y)+'" fill="#7a4a34" stroke="#3f2418" stroke-width="2"/><path d="M'+(x-6)+' '+(y+4)+' Q'+(x+w*.2)+' '+(y-6)+' '+(x+w/2)+' '+(y-26)+' Q'+(x+w*.8)+' '+(y-6)+' '+(x+w+6)+' '+(y+4)+'Z" fill="#3f5a5a" stroke="#1f3232" stroke-width="2.4" stroke-linejoin="round"/><rect x="'+(x+w/2-10)+'" y="'+(y+20)+'" width="20" height="24" fill="#ffd98a" stroke="#3f2418" stroke-width="2"/>';}
  h+=house(20,110,160)+house(140,90,172)+house(228,84,150)+house(500,84,156)+house(590,100,168)+house(696,96,154);
  /* the tower: three floors */
  h+='<path d="M338 236 V96 H462 V236Z" fill="#a8562e" stroke="#4f2412" stroke-width="3"/><path d="M322 100 Q352 88 400 52 Q448 88 478 100Z" fill="#4a6a68" stroke="#1f3232" stroke-width="3" stroke-linejoin="round"/><path d="M326 146 H474 V156 H326Z M326 196 H474 V204 H326Z" fill="#7a3c20" stroke="#4f2412" stroke-width="2.4"/><g fill="#ffd98a" stroke="#4f2412" stroke-width="2"><rect x="352" y="108" width="24" height="34"/><rect x="388" y="108" width="24" height="34"/><rect x="424" y="108" width="24" height="34"/><rect x="352" y="160" width="96" height="32"/></g>';
  h+='<g fill="#c4553d">'+[364,384,404,424].map(function(x,i){return '<path d="M'+x+' 190 v-14 q6 -8 12 0 v14z"/><circle cx="'+(x+6)+'" cy="170" r="4" fill="#8a4a2c"/>';}).join('')+'</g>';
  h+='<g fill="none" stroke="#e8c08a"><circle cx="400" cy="222" r="17" stroke-width="4"/>';
  for(i=0;i<4;i++){a=i*Math.PI/4;h+='<path d="M'+r1(400-17*Math.cos(a))+' '+r1(222-17*Math.sin(a))+' L'+r1(400+17*Math.cos(a))+' '+r1(222+17*Math.sin(a))+'" stroke-width="2.4"/>';}
  h+='</g><rect y="232" width="800" height="108" fill="#5a5a7a"/><path d="M0 234 H800" stroke="#3a3a58" stroke-width="4"/><g stroke="#6e6e90" stroke-width="2"><path d="M0 262 H800 M0 294 H800 M130 236 l-20 26 M330 236 l-6 26 M470 236 l6 26 M660 236 l20 26 M230 262 l-20 32 M560 262 l16 32"/></g>';
  h+=[250,318,482,560].map(function(x){return '<circle cx="'+x+'" cy="146" r="15" fill="#ffb84a" opacity=".3"/><path d="M'+x+' 126 V136" stroke="#e8c08a" stroke-width="2"/><ellipse cx="'+x+'" cy="146" rx="8" ry="10" fill="#e4572e" stroke="#8a2a12" stroke-width="2"/>';}).join('');
  return h+dream()+(o.inner||'');
};
ART.scenes.clockTown.label='A picture in the mind: a tall wooden clock tower at night, with lanterns';


/* ==================== canvas helpers for the toys (global ctx, 520 x 340) ==================== */
var MK=window.MK={};
MK.arch=MK_ARCH;
/* a picture of a prop, centred on x,y, s wide */
MK.pic=function(name,x,y,s){var im=ART.sprite('prop|'+name,ART.props[name]||'',100,100);if(im.complete&&im.naturalWidth)ctx.drawImage(im,x-s/2,y-s/2,s,s);};
/* a cast member: x = middle, y = feet, h = height */
MK.who=function(who,face,x,y,h){var c=ART.castOf(who),im=ART.charSprite(who,face||'happy');if(!im.complete||!im.naturalWidth)return;var w=c&&c.small?h:h*.6;ctx.drawImage(im,x-w/2,y-h,w,h);};
/* a plain person of long ago in a long robe: x = middle, y = feet, h = height. opts: scarf (colour of the head cloth), dim */
MK.folk=function(x,y,h,col,opts){
  opts=opts||{};var k=h/100,sc=opts.scarf||'#f3e6c4';
  ctx.save();if(opts.dim)ctx.globalAlpha=.32;ctx.translate(x,y);ctx.scale(k,k);
  ctx.fillStyle='rgba(60,40,20,.2)';ctx.beginPath();ctx.ellipse(0,0,24,5,0,0,7);ctx.fill();
  ctx.fillStyle='#5a3b2a';rr2(-13,-7,11,7,3);ctx.fill();rr2(2,-7,11,7,3);ctx.fill();
  ctx.fillStyle=col||'#c98f58';ctx.strokeStyle=shade2(col||'#c98f58',-46);ctx.lineWidth=2.4;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-14,-64);ctx.quadraticCurveTo(0,-70,14,-64);ctx.lineTo(23,-5);ctx.quadraticCurveTo(0,1,-23,-5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-13,-60);ctx.quadraticCurveTo(-27,-46,-21,-30);ctx.lineTo(-14,-33);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(13,-60);ctx.quadraticCurveTo(27,-46,21,-30);ctx.lineTo(14,-33);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=shade2(col||'#c98f58',-34);ctx.fillRect(-18,-40,36,5);
  dot(0,-80,14,'#b97f56');
  ctx.fillStyle=sc;ctx.strokeStyle=shade2(sc,-50);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-83,15,Math.PI,0);ctx.quadraticCurveTo(0,-90,-15,-83);ctx.fill();ctx.stroke();
  dot(-5,-78,1.9,'#2b1d16');dot(5,-78,1.9,'#2b1d16');ctx.strokeStyle='#5a2f1d';ctx.lineWidth=1.8;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,-75,4.4,.35,Math.PI-.35);ctx.stroke();
  ctx.restore();
};
MK.cross=function(x,y,r){ctx.lineCap='round';line2(x-r,y-r,x+r,y+r,'#fff',9);line2(x+r,y-r,x-r,y+r,'#fff',9);line2(x-r,y-r,x+r,y+r,'#b5301c',5);line2(x+r,y-r,x-r,y+r,'#b5301c',5);};
MK.tick=function(x,y,r){ctx.lineCap='round';ctx.lineJoin='round';[['#fff',9],['#1f7a3a',5]].forEach(function(q){ctx.strokeStyle=q[0];ctx.lineWidth=q[1];ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-r*.25,y+r*.75);ctx.lineTo(x+r,y-r*.8);ctx.stroke();});};
/* one pressed mark on clay: ten = a round dent, otherwise a small slot */
MK.dent=function(x,y,ten,k){
  k=k||1;ctx.strokeStyle='#6b4126';ctx.lineWidth=1.8;
  if(ten){circ(x,y,9*k,'#8a5836','#6b4126',2);ctx.beginPath();ctx.arc(x,y,6*k,.5,2.4);ctx.strokeStyle='#c08a5c';ctx.stroke();return;}
  ctx.fillStyle='#8a5836';ctx.beginPath();ctx.moveTo(x-4.4*k,y-9*k);ctx.lineTo(x+4.4*k,y-9*k);ctx.quadraticCurveTo(x+5*k,y+3*k,x,y+10*k);ctx.quadraticCurveTo(x-5*k,y+3*k,x-4.4*k,y-9*k);ctx.closePath();ctx.fill();ctx.stroke();
};
/* a blank clay tablet */
MK.tablet=function(x,y,w,h){rr2(x+3,y+4,w,h,Math.min(18,h*.2));ctx.fillStyle='rgba(60,40,20,.22)';ctx.fill();rr2(x,y,w,h,Math.min(18,h*.2));ctx.fillStyle='#cf9a6a';ctx.fill();ctx.strokeStyle='#8a5836';ctx.lineWidth=3;ctx.stroke();rr2(x+5,y+5,w-10,h-10,Math.min(14,h*.16));ctx.strokeStyle='#dfb185';ctx.lineWidth=2;ctx.stroke();};
/* backgrounds: 'room', 'river', 'road', or plain */
MK.bg=function(kind){
  var g=ctx.createLinearGradient(0,0,0,340),c={room:['#f7efe0','#e6cfae'],river:['#fff1d4','#dcecc0'],road:['#d8ecf8','#efe3c4']}[kind]||['#fbf3e3','#f3e2c4'];
  g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.fillRect(0,0,520,340);
};
/* the small print line on a toy */
MK.note=function(s,x,y,align){txt(s,x==null?512:x,y==null?332:y,17,'#6b4a2a',align||'right','700');};
})();
