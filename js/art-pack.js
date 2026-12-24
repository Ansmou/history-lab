/* Story Lab: subject art for World History (cast, places, props and a few canvas helpers). Loaded after art.js.
   Cast: nilofar, zimal, shahmir (ART.person), mirchi the young goat (small, drawn by hand, six faces), and the guest gulzar.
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
/* Nilofar Khanum: maroon headscarf with a cream edge, teal kameez, a sand work apron with two pockets */
ART.cast.nilofar={fn:ART.person({skin:'#b67d55',hair:'hijab',scarf:'#7b2d43',top:'#4f8a94',topDark:'#3a6a73',bottom:'#f3ead9',shoes:'#5a3b2a',
  extra:hem('#4f8a94','#3a6a73')+'<path d="M22 104 Q60 120 98 104 L101 116 Q80 128 60 124 Q40 128 19 116Z" fill="#7b2d43"/><path d="M26 112 Q60 126 94 112" fill="none" stroke="#f0d9b8" stroke-width="1.8"/>'
    +'<path d="M42 122 Q60 118 78 122 L84 168 Q60 175 36 168Z" fill="#d9bd8b" stroke="#a88a58" stroke-width="1.5"/><path d="M36 128 H84" stroke="#a88a58" stroke-width="2"/><path d="M42 142 h14 v13 h-14z M64 142 h14 v13 h-14z" fill="#e8d2a8" stroke="#a88a58" stroke-width="1.4"/><path d="M68 142 l2 -9 M73 142 l3 -8" stroke="#8a5a2a" stroke-width="2.4" stroke-linecap="round"/>'})};
/* Zimal: two plaits with coral ties, turquoise kameez with yellow dots, a coral dupatta round her shoulders */
ART.cast.zimal={fn:ART.person({skin:'#c58a5c',hair:'short',hairCol:'#251a15',top:'#1fa2a6',topDark:'#167b7e',bottom:'#f7e6b8',shoes:'#e4572e',
  extra:NECK('#c58a5c')+hem('#1fa2a6','#167b7e')+'<g fill="none" stroke="#251a15" stroke-width="8" stroke-linecap="round"><path d="M33 58 Q22 76 27 98"/><path d="M87 58 Q98 76 93 98"/></g><g stroke="#4a3528" stroke-width="1.6"><path d="M24 74 l7 4 M23 84 l8 3 M96 74 l-7 4 M97 84 l-8 3"/></g><circle cx="27" cy="101" r="4.6" fill="#ff8a65"/><circle cx="93" cy="101" r="4.6" fill="#ff8a65"/>'
    +'<path d="M36 100 Q60 122 84 100 L87 113 Q60 136 33 113Z" fill="#ff8a65" stroke="#d9623f" stroke-width="1.2"/><path d="M72 116 L86 111 L90 146 L78 149Z" fill="#ff8a65" stroke="#d9623f" stroke-width="1.2"/><path d="M79 143 l10 -3" stroke="#fff3d6" stroke-width="2"/>'
    +'<g fill="#ffd166"><circle cx="44" cy="136" r="2.2"/><circle cx="58" cy="140" r="2.2"/><circle cx="50" cy="150" r="2.2"/><circle cx="66" cy="152" r="2.2"/><circle cx="38" cy="150" r="2.2"/></g>'})};
/* Shahmir: glasses, indigo kurta, a sand waistcoat with three pencils and a label */
ART.cast.shahmir={fn:ART.person({skin:'#a9744a',hair:'curly',hairCol:'#1f1916',glasses:true,top:'#5468b8',topDark:'#3e4f92',bottom:'#eee6d6',shoes:'#3f3a52',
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

/* ==================== canvas helpers for the toys (global ctx, 520 x 340) ==================== */
var MK=window.MK={};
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
