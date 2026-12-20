// ===== 도트 그림: 문자 지도 → 작은 캔버스 =====
function mkC(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sprite(rows,pal){
 const h=rows.length,w=rows[0].length,c=mkC(w,h),x=c.getContext('2d');
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const col=pal[rows[j][i]];if(col){x.fillStyle=col;x.fillRect(i,j,1,1)}}
 return c;
}
function rng(seed){let a=seed>>>0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function upscale(c,k){const o=mkC(c.width*k,c.height*k),x=o.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,o.width,o.height);return o}
function dataURL(c,k){return upscale(c,k||4).toDataURL()}
const OL='#2b1a24';

// ----- 보석 모양 (7×7) m 본색 l 밝은색 k 어두운색 -----
const GEM_SH=[
 ["..ooo..",".olmmo.","olmmmko","ommmmko","ommmkko",".okkko.","..ooo.."],
 ["...o...","..olo..",".olmmo.","olmmmko",".omkko.","..oko..","...o..."],
 [".ooooo.","ollmmmo","olmmmko","ommmmko","ommmkko","ommkkko",".ooooo."],
 [".oo.oo.","olmolmo","olmmmko","ommmmko",".ommko.","..oko..","...o..."],
 ["...o...","..olo..","oolmmoo","olmmmko",".ommko.",".omooko",".oo..oo"],
 ["..ooo..",".olllo.","olmmmlo","ommmmko","ommmkko",".okkko.","..ooo.."],
];
function gemSprite(g){
 if(g.rb){ // 무지개
  const rows=GEM_SH[g.sh],c=mkC(7,7),x=c.getContext('2d'),RB=['#ff5a6e','#ffa94a','#ffe14a','#5ad17a','#4aa8ff','#a86bff','#ff7ad1'];
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){const ch=rows[j][i];if(ch==='.')continue;
   x.fillStyle=ch==='o'?OL:ch==='l'?'#ffffff':RB[(i+j)%7];x.fillRect(i,j,1,1)}
  return c;
 }
 return sprite(GEM_SH[g.sh],{o:OL,m:g.c[0],l:g.c[1],k:g.c[2]});
}

// ----- 펫 (12×12, 앞모습) -----
// o 테두리 b 몸 d 무늬 l 배 e 눈 w 눈빛 p 볼터치 x 특징색
const PET_ART={
 gecko:[
 "............",
 "..oooooooo..",
 ".obbbbbbbbo.",
 "obbbbbbbbbbo",
 "oewbbbbbbweo",
 "oeebbbbbbeeo",
 "obbbbobbbbbo",
 "opbbbbbbbbpo",
 ".obblllbbbo.",
 "obbblllbbbbo",
 "obo.obbo.obo",
 ".o...oo...o."],
 crest:[
 ".x.x....x.x.",
 "..xoooooox..",
 ".obbbbbbbbo.",
 "obbbbbbbbbbo",
 "oewbbbbbbweo",
 "oeebbbbbbeeo",
 "obbbbobbbbbo",
 "opbbbbbbbbpo",
 ".obblllbbbo.",
 "obbblllbbbbo",
 "obo.obbo.obo",
 ".o...oo...o."],
 cat:[
 ".o........o.",
 "oxo......oxo",
 "obxoooooxbbo",
 "obbbbbbbbbbo",
 "obewbbbbewbo",
 "obeebbbbeebo",
 "obbbbxxbbbbo",
 "opbbboobbbpo",
 ".obbbbbbbbo.",
 "..obllllbo..",
 "..obbbbbbo..",
 "...oo..oo..."],
 dog:[
 "...oooooo...",
 "..obbbbbbo..",
 ".oobbbbbboo.",
 "oddobbbbodd o".replace(' ',''),
 "oddewbbewddo",
 "oddeebbeeddo",
 ".oobbxxbboo.",
 "..pbbooobp..".replace('ooo','boo'),
 "..obbbbbbo..",
 "..obllllbo..",
 "..obbbbbbo..",
 "...oo..oo..."],
 snake:[
 "............",
 "...oooooo...",
 "..obbbbbbo..",
 ".obewbbewbo.",
 ".obeebbeebo.",
 ".opbbxxbbpo.",
 "..obbbbbbo..",
 ".oodbdbdboo.",
 "obbbbbbbbbbo",
 "obdbdbdbdbbo",
 ".obbbbbbbbo.",
 "..oooooooo.."],
 ham:[
 "............",
 ".oo......oo.",
 "oxbooooooxbo",
 "obbbbbbbbbbo",
 "obewbbbbewbo",
 "obeebbbbeebo",
 "oplbbxxbblpo",
 "ollllooollllo".slice(0,12),
 ".olllllllllo".slice(0,12),
 ".obllllllbo.",
 "..obbbbbbo..",
 "...oo..oo..."],
 chick:[
 ".....oo.....",
 "....obbo....",
 "..oooooooo..",
 ".obbbbbbbbo.",
 "obewbbbbewbo",
 "obeebxxbeebo",
 "opbbxxxxbbpo",
 "obbbbxxbbbbo",
 "obbbbbbbbbbo",
 ".obbbbbbbbo.",
 "..oxo..oxo..",
 "..oo....oo.."],
 bun:[
 "..oo....oo..",
 ".oxbo..obxo.",
 ".oxbo..obxo.",
 ".oxbooooobxo".slice(0,12),
 "obbbbbbbbbbo",
 "obewbbbbewbo",
 "obeebbbbeebo",
 "opbbbxxbbbpo",
 ".obbboobbbo.",
 "..obllllbo..",
 "..obbbbbbo..",
 "...oo..oo..."],
 turtle:[
 "............",
 "....oooo....",
 "...obbbbo...",
 "..obewewbo..",
 "..obeeeebo..",
 "..opbbbbpo..",
 ".ooodddddoo.",
 "odxdxdxdxdxo".slice(0,12),
 "oxdxdxdxdxdo",
 "odddddddddddo".slice(0,12),
 ".obo....obo.",
 ".oo......oo."],
 hog:[
 ".d.d.d.d.d..",
 "dodododododd".slice(0,12),
 "ddooooooooddd".slice(0,12),
 "dobbbbbbbbod",
 "dobewbbewbod",
 "dobeebbeebod",
 "dopbbxxbbpod",
 ".dobbbbbbod.",
 "..obllllbo..",
 "..obbbbbbo..",
 "..obbbbbbo..",
 "...oo..oo..."],
 squir:[
 "..o......o..",
 ".oxo....oxo.",
 ".obboooobbo.",
 "obbbbbbbbbbo",
 "obewbbbbewbo",
 "obeebbbbeebo",
 "opbbbxxbbbpo",
 ".obbbbbbbbo.",
 "..obllllbo..",
 "..obllllbodd",
 "..obbbbbbodd",
 "...oo..oo.dd"],
};
for(const k in PET_ART)PET_ART[k]=PET_ART[k].map(r=>(r+'............').slice(0,12));

// 펫 목록: 기본 8 + 시즌 4
const PETS=[
 {id:'kong',n:'콩이',k:'크레스티드 게코',art:'crest',p:{b:'#f29a4a',d:'#c9692a',l:'#ffd99c',x:'#ffcf7a'}},
 {id:'leo',n:'레오',k:'레오파드 게코',art:'gecko',p:{b:'#f5cf4c',d:'#3b2a1a',l:'#fff3c8',x:'#3b2a1a'},spots:1},
 {id:'tong',n:'통통',k:'펫테일 게코',art:'gecko',p:{b:'#c98a55',d:'#6e4325',l:'#f6e3c8',x:'#6e4325'},band:1},
 {id:'nabi',n:'나비',k:'고양이',art:'cat',p:{b:'#f7f3ee',d:'#d9c9b8',l:'#ffffff',x:'#ffb0c0'}},
 {id:'mong',n:'몽이',k:'강아지',art:'dog',p:{b:'#f2d2a0',d:'#b9824e',l:'#fff3dd',x:'#3b2414'}},
 {id:'srr',n:'스르르',k:'아기 뱀',art:'snake',p:{b:'#9fd88a',d:'#5d9e4f',l:'#e8f8d8',x:'#ff7a8a'}},
 {id:'mochi',n:'모찌',k:'햄스터',art:'ham',p:{b:'#f2c08a',d:'#c98a55',l:'#fff6ea',x:'#ffb0a0'}},
 {id:'pyak',n:'삐약',k:'병아리',art:'chick',p:{b:'#ffe066',d:'#e0b020',l:'#fff6c0',x:'#ff9a3a'}},
 {id:'snow',n:'눈송이',k:'눈토끼',art:'bun',p:{b:'#ffffff',d:'#cfe4f5',l:'#ffffff',x:'#ffc0d0'},sea:'winter'},
 {id:'bom',n:'봄봄',k:'벚꽃 다람쥐',art:'squir',p:{b:'#e8a070',d:'#ffb6cf',l:'#fff0e0',x:'#ffb6cf'},sea:'spring'},
 {id:'pado',n:'파도',k:'아기 거북',art:'turtle',p:{b:'#8fd6a0',d:'#3f8f6a',l:'#d8f5e0',x:'#6ab88a'},sea:'summer'},
 {id:'bam',n:'밤송이',k:'아기 고슴도치',art:'hog',p:{b:'#f0d0a8',d:'#8a5a3a',l:'#fff3e0',x:'#3b2414'},sea:'autumn'},
];
function petSprite(pt,blink){
 const pal=Object.assign({o:OL,e:'#1a1010',w:'#ffffff',p:'#ff8fa8'},pt.p);
 let rows=PET_ART[pt.art].slice();
 if(blink)rows=rows.map((r,j)=>r.includes('e')?r.replace(/w/g,'e').replace(/e/g,(j%2?'e':'b')):r);
 const c=sprite(rows,pal),x=c.getContext('2d');
 if(pt.spots){x.fillStyle=pt.p.d;[[3,2],[8,3],[2,8],[9,9],[6,2]].forEach(([a,b])=>x.fillRect(a,b,1,1))}
 if(pt.band){x.fillStyle=pt.p.l;x.fillRect(2,3,8,1)}
 return c;
}

// ----- 곡괭이 (12×12) h 머리 k 머리 그림자 l 머리 빛 w 자루 s 자루 그림자 -----
const PICK_ART=[
 "...ooooo....",
 ".oolllhhoo..",
 "ollhhhhhkko.",
 "oho.oowokko.",
 "oo..owso.oko",
 "...owso...oo",
 "..owso......",
 ".owso.......",
 "owso........",
 "oso.........",
 ".o..........",
 "............"];
const PICKS=[ // 힘 레벨에 따라 바뀌는 기본 곡괭이
 {n:'나무 곡괭이',c:['#b08050','#d8a870','#7a5030'],at:1},
 {n:'돌 곡괭이',c:['#9a9aa2','#cfcfd6','#62626a'],at:10},
 {n:'구리 곡괭이',c:['#e0864a','#ffb680','#a0542a'],at:25},
 {n:'철 곡괭이',c:['#c8d0dc','#ffffff','#7a8496'],at:50},
 {n:'금 곡괭이',c:['#ffd34d','#fff2a0','#c9951a'],at:100},
 {n:'다이아 곡괭이',c:['#7fe6ff','#e0fbff','#2aa6d0'],at:200},
 {n:'루비 곡괭이',c:['#ff5a78','#ffb0c0','#b02040'],at:400},
];
const SKINS={
 snow:{n:'눈꽃 곡괭이',c:['#cfeeff','#ffffff','#6fb7e8']},
 sakura:{n:'벚꽃 곡괭이',c:['#ffb6cf','#ffe6ee','#e0709a']},
 shell:{n:'조개 곡괭이',c:['#ffd8b8','#fff4ea','#e09a7a']},
 maple:{n:'단풍 곡괭이',c:['#ff7a3a','#ffc070','#b8401a']},
 rainbow:{n:'무지개 곡괭이',c:['#ff7ad1','#ffffff','#7a5aff'],rb:1},
};
function pickSprite(c,rb){
 const s=sprite(PICK_ART,{o:OL,h:c[0],l:c[1],k:c[2],w:'#c08a50',s:'#7a5030'});
 if(rb){const x=s.getContext('2d'),RB=['#ff5a6e','#ffa94a','#ffe14a','#5ad17a','#4aa8ff','#a86bff'];
  for(let i=1;i<11;i++){x.fillStyle=RB[i%6];[[i,1],[i,2]].forEach(([a,b])=>{const d=x.getImageData(a,b,1,1).data;if(d[3]&&!(d[0]===0x2b&&d[1]===0x1a))x.fillRect(a,b,1,1)})}}
 return s;
}

// ----- 동전 (8×8) -----
const COIN=sprite([
 "..oooo..",".oyyyyo.","oyywyyko","oywyyyko","oyyyyyko","oyyyykko",".okkkko.","..oooo.."],{o:OL,y:'#ffd34d',w:'#fff6b0',k:'#c9951a'});
// 보물상자 (10×8)
const CHEST=sprite([
 ".oooooooo.","owwwwwwwwo","owssyysssо".replace('о','o'),"oooooyoooo".replace(/^(.{5})y/,'$1y'),"owwwwywwwo","owsssssswo","owsssssswo","oooooooooo"].map(r=>(r+'..........').slice(0,10)),
 {o:OL,w:'#c88a4a',s:'#9a6030',y:'#ffd34d'});

// ----- 블록 무늬 (16×16, 팔레트마다 저장) -----
const TEX={};
function blockTex(pal,v,hard){
 const key=pal.join()+v+(hard?'h':'');
 if(TEX[key])return TEX[key];
 const c=mkC(16,16),x=c.getContext('2d'),r=rng(v*977+pal[0].charCodeAt(2)*31+(hard?7:0));
 x.fillStyle=pal[0];x.fillRect(0,0,16,16);
 for(let i=0;i<(hard?18:12);i++){x.fillStyle=pal[2];const a=1+r()*13|0,b=1+r()*13|0;x.fillRect(a,b,r()<.4?2:1,1)}
 for(let i=0;i<8;i++){x.fillStyle=pal[1];x.fillRect(1+r()*13|0,1+r()*13|0,1,1)}
 if(hard){x.fillStyle=pal[2];x.fillRect(2,5,5,1);x.fillRect(9,10,5,1);x.fillRect(6,13,3,1);x.fillStyle=pal[1];x.fillRect(2,4,4,1);x.fillRect(9,9,4,1)}
 x.fillStyle=pal[1];x.fillRect(0,0,16,1);x.fillRect(0,0,1,16);
 x.fillStyle=pal[2];x.fillRect(0,15,16,1);x.fillRect(15,0,1,16);
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(15,15,1,1);
 return TEX[key]=c;
}
const CRACK=[null,
 ["..........o.....",".........o......","........o.......","..........oo....","............o...","................","................","................","................","................","................","................","................","................","................","................"],
 ["..........o.....",".........o......","...o....o.......","....o.....oo....",".....oo.....o...",".......o........",".......o........","......o.........","................","................","..........o.....",".........o......","........o.......","................","................","................"],
 ["..........o.....",".o.......o......","..oo....o.......","....o.....oo...o",".....oo.....o.o.",".......o.....o..",".......oo.......","......o..o......","..o......o......","...o.....oo.....","....oo....o.....",".......o...o....","......o.....o...","....oo.......o..","................","................"]];
const CRACKS=CRACK.map(r=>r&&sprite(r,{o:'rgba(20,10,15,.75)'}));
