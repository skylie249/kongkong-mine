'use strict';
// ===== 콩콩펫 보석 광산 =====
const GAME_VER='1.0',SAVE_V=1,KEY='kongMine.save';
const COLS=9,ROWS=10,T=16,WW=COLS*T,WH=ROWS*T;
const $=id=>document.getElementById(id);

// ----- 광산 구역 (20층마다) -----
const ZONES=[
 {n:'포근 흙 동굴',bg:'#2a1c14',soft:['#a8774f','#c99a6a','#7d5536'],hard:['#8a8a90','#b5b5bc','#5e5e66']},
 {n:'이끼 바위 동굴',bg:'#16241c',soft:['#6f9a5a','#9cc47a','#4b6e3c'],hard:['#6b7a72','#95a59c','#47524c']},
 {n:'푸른 수정 동굴',bg:'#141a33',soft:['#6a7bc4','#95a8ea','#465394'],hard:['#4d5a8a','#7685ba','#323b63']},
 {n:'분홍 사탕 동굴',bg:'#2e1628',soft:['#e48fb5','#ffc2dc','#b2638a'],hard:['#a86a8f','#d698ba','#7a4766']},
 {n:'용암 동굴',bg:'#260e0e',soft:['#b5523a','#e27e52','#7e3324'],hard:['#5a3a3a','#7f5454','#3b2424']},
 {n:'반짝 별 동굴',bg:'#0e0e22',soft:['#5a4a9a','#8c7ad2','#3a2f6a'],hard:['#3a3a5a','#61618c','#25253d']},
];
const SEASONS={
 winter:{n:'눈꽃 얼음 광산',e:'❄️',sn:'겨울',bg:'#14223a',soft:['#b9d9f2','#e4f3ff','#89b2d6'],hard:['#7fa6cf','#a8cbea','#557ba3'],gem:{n:'눈꽃 보석',c:['#5ab8ff','#e8f8ff','#2a6ab8'],sh:4},pet:'snow',skin:'snow'},
 spring:{n:'벚꽃 광산',e:'🌸',sn:'봄',bg:'#2e1a24',soft:['#ffc7d9','#ffe8f0','#e895b0'],hard:['#b58a6a','#d8b08e','#80604a'],gem:{n:'벚꽃 보석',c:['#ff9ec0','#ffe6ee','#d05a88'],sh:3},pet:'bom',skin:'sakura'},
 summer:{n:'산호 바다 광산',e:'🐚',sn:'여름',bg:'#0e2430',soft:['#f2dca8','#fff3d0','#c9b07a'],hard:['#4fa8b8','#82d2de','#2f7686'],gem:{n:'진주',c:['#fff4fa','#ffffff','#d8b8d0'],sh:0},pet:'pado',skin:'shell'},
 autumn:{n:'단풍 광산',e:'🍁',sn:'가을',bg:'#2a160c',soft:['#e0864a','#ffb070','#a8522a'],hard:['#8a6a4a','#b08e6a','#5e4630'],gem:{n:'단풍 보석',c:['#ff6a3a','#ffc070','#b8301a'],sh:1},pet:'bam',skin:'maple'},
};
// ----- 보석 -----
const GEMS=[
 {n:'석영',c:['#e2e2ee','#ffffff','#a2a2b6'],d:1,w:30,m:3,sh:5},
 {n:'자수정',c:['#a66bd9','#dab6ff','#6b3a99'],d:3,w:24,m:5,sh:0},
 {n:'토파즈',c:['#ffb340','#ffe0a0','#c77a10'],d:8,w:18,m:8,sh:1},
 {n:'에메랄드',c:['#3ac46b','#a6f2bc','#1f7a40'],d:15,w:15,m:12,sh:2},
 {n:'하트 보석',c:['#ff6fae','#ffc2dc','#c23a78'],d:12,w:3,m:60,sh:3},
 {n:'사파이어',c:['#3a6be0','#a0c2ff','#1f3a8a'],d:25,w:12,m:18,sh:1},
 {n:'루비',c:['#e03a4f','#ffa0ae','#8a1f2e'],d:35,w:10,m:26,sh:0},
 {n:'별 보석',c:['#ffe14a','#fff7b8','#d0a010'],d:40,w:3,m:120,sh:4},
 {n:'오팔',c:['#a0e4e4','#fff2ff','#7aa0d6'],d:50,w:8,m:40,sh:2},
 {n:'다이아몬드',c:['#c8f4ff','#ffffff','#6ac0dc'],d:70,w:6,m:60,sh:1},
 {n:'무지개 보석',d:90,w:2,m:250,sh:5,rb:1},
];
GEMS.forEach(g=>{g.img=gemSprite(g)});
for(const k in SEASONS){const s=SEASONS[k];s.gem.img=gemSprite(s.gem)}
PETS.forEach((p,i)=>{p.img=petSprite(p);p.img2=petSprite(p,1);p.i=i});
const PET_BY={};PETS.forEach(p=>PET_BY[p.id]=p);

// ----- 저장 -----
function fresh(){return{v:SAVE_V,coin:0,total:0,depth:1,runMax:1,maxEver:1,reb:0,
 pick:{pow:1,spd:0,size:0,luck:0},pets:{},stars:0,sp:0,perks:{start:0,pet:0,luck:0,combo:0,off:0,rich:0},
 dex:{},sgem:{},sea:{id:'',depth:1,pts:0,got:[]},skins:[],skin:'',badges:[],where:'main',snd:1,buyN:1,tab:'pick',t:Date.now(),played:0}}
const MIGRATE={}; // MIGRATE[n]=s=>{...} : 저장 형식 n → n+1
function fixSave(s){
 const d=fresh();
 for(const k in d){if(s[k]===undefined||typeof s[k]!==typeof d[k]||Array.isArray(d[k])!==Array.isArray(s[k]))s[k]=d[k]}
 for(const k of ['pick','perks','sea'])for(const j in d[k])if(typeof s[k][j]!==typeof d[k][j])s[k][j]=d[k][j];
 for(const k in s.pets)if(!PET_BY[k]||!(s.pets[k]>=1))delete s.pets[k];else s.pets[k]=Math.floor(s.pets[k]);
 for(const k of ['coin','total','stars','sp'])if(!isFinite(s[k])||s[k]<0)s[k]=0;
 for(const k of ['depth','runMax','maxEver'])if(!(s[k]>=1))s[k]=1;
 s.skins=s.skins.filter(k=>SKINS[k]);if(s.skin&&!s.skins.includes(s.skin))s.skin='';
 if(!['main','season'].includes(s.where))s.where='main';
 return s;
}
function load(){
 let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}
 if(!raw)return fresh();
 try{let s=JSON.parse(raw);if(!s||typeof s!=='object')throw 0;
  while((s.v||0)<SAVE_V){const f=MIGRATE[s.v||0];if(!f)throw 0;s=f(s)||s;s.v=(s.v||0)+1}
  return fixSave(s);
 }catch(e){try{localStorage.setItem(KEY+'.old',raw)}catch(_){}return fresh()}
}
let S=load();
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

// ----- 숫자 -----
const UNITS=['','만','억','조','경','해','자','양','구','간','정','재','극'];
function fmt(n){
 n=Math.floor(n);if(n<10000)return String(n);
 const u=Math.floor(Math.log10(n)/4);if(u>=UNITS.length)return n.toExponential(2);
 const v=n/Math.pow(10,4*u);return(v<10?(Math.floor(v*10)/10):Math.floor(v))+UNITS[u];
}

// ----- 시즌 -----
function seasonNow(d){
 d=d||new Date();const m=d.getMonth()+1,y=d.getFullYear();
 const k=(m===12||m<=2)?'winter':m<=5?'spring':m<=8?'summer':'autumn';
 const yy=(k==='winter'&&m<=2)?y-1:y;
 const end=k==='winter'?new Date(yy+1,2,1):k==='spring'?new Date(y,5,1):k==='summer'?new Date(y,8,1):new Date(y,11,1);
 return{k,id:yy+k,end,th:SEASONS[k],year:yy};
}
let SEA=seasonNow();
function checkSeason(){
 SEA=seasonNow();
 if(S.sea.id!==SEA.id){S.sea={id:SEA.id,depth:1,pts:0,got:[]};if(S.where==='season')S.where='main';return true}
 return false;
}
const SP_T=[10,30,60,100,150,220,300,400,520,666];
const SP_R=[{coin:120},{star:2},{skin:1},{coin:300},{star:4},{pet:1},{coin:600},{star:6},{coin:1200},{badge:1,star:10}];
function spRewardText(r){
 const th=SEA.th;
 if(r.skin)return '🎁 '+SKINS[th.skin].n;
 if(r.pet){const p=PET_BY[th.pet];return '🐾 시즌 펫 '+p.n+'('+p.k+')'}
 if(r.badge)return '🏅 '+th.sn+' 광부 배지 + ✨'+r.star;
 if(r.star)return '✨ 별가루 '+r.star;
 return '🪙 동전 '+(r.coin/60)+'분치';
}

// ----- 경제 -----
const hpAt=d=>3*Math.pow(1.3,d-1);
const valAt=d=>Math.pow(1.17,d-1);
const starMul=()=>1+0.1*S.stars;
function dexMul(){let f=0,st=0;for(const k in S.dex){f++;st+=dexStars(S.dex[k])}return 1+0.05*f+0.02*st}
const dexStars=n=>n>=1000?3:n>=100?2:n>=10?1:0;
const coinMul=()=>starMul()*dexMul()*(1+0.15*S.perks.rich);
const dmgAt=L=>L*Math.pow(2,Math.floor(L/25));
const pickDmg=()=>dmgAt(S.pick.pow)*starMul();
const pickCd=()=>0.34*Math.pow(0.93,S.pick.spd);
const pickR=()=>2+3*S.pick.size;
const critP=()=>0.04+0.01*S.pick.luck;
const gemP=()=>0.07+0.004*S.pick.luck+0.01*S.perks.luck;
const comboCap=()=>50+10*S.perks.combo;
const offCap=()=>(2+S.perks.off)*3600;
const UPS=[
 {id:'pow',n:'곡괭이 힘',ic:'💪',max:1e9,cost:L=>8*Math.pow(1.16,L-1),
  d:L=>'한 번에 '+fmt(dmgAt(L)*starMul())+' 깨기'+(L%25===24?' · 다음 레벨 2배!':'')},
 {id:'spd',n:'휘두르기 속도',ic:'⚡',max:20,cost:L=>40*Math.pow(1.6,L),
  d:L=>'같은 블록 다시 치기 '+(0.34*Math.pow(0.93,L)).toFixed(2)+'초'},
 {id:'size',n:'곡괭이 크기',ic:'🔍',max:8,cost:L=>150*Math.pow(3.3,L),
  d:L=>L===0?'손가락 밑 블록만':'둘레 '+(2+3*L)+'칸 조각까지 함께'},
 {id:'luck',n:'행운',ic:'🍀',max:40,cost:L=>60*Math.pow(1.42,L),
  d:L=>'보석 '+Math.round((0.07+0.004*L+0.01*S.perks.luck)*1000)/10+'% · 치명타 '+Math.round((0.04+0.01*L)*100)+'%'},
];
function petEco(p){const i=p.sea?5:p.i;return{cost:50*Math.pow(12,i),base:1.5*Math.pow(7,i)}}
function petPow(p,L){const e=petEco(p);return e.base*L*Math.pow(2,Math.floor(L/25))*starMul()*(1+0.2*S.perks.pet)}
function petUpCost(p,L){return petEco(p).cost*0.4*Math.pow(1.15,L-1)}
const PET_CD=1.0;
function petDps(){let s=0;for(const k in S.pets)s+=petPow(PET_BY[k],S.pets[k])/PET_CD;return s}
const starsFor=d=>d<25?0:Math.floor(3*Math.pow((d-20)/5,1.5));
const PERKS=[
 {id:'start',n:'지름길 사다리',ic:'🪜',max:10,cost:L=>4*Math.pow(1.8,L),d:L=>'환생하면 B'+(1+5*L)+'층부터'},
 {id:'pet',n:'펫 간식',ic:'🍖',max:50,cost:L=>3*Math.pow(1.5,L),d:L=>'펫 힘 +'+(20*L)+'%'},
 {id:'rich',n:'부자 주머니',ic:'👛',max:50,cost:L=>4*Math.pow(1.55,L),d:L=>'동전 +'+(15*L)+'%'},
 {id:'luck',n:'네잎 클로버',ic:'🍀',max:10,cost:L=>5*Math.pow(1.7,L),d:L=>'보석 확률 +'+L+'%'},
 {id:'combo',n:'콤보 장갑',ic:'🧤',max:5,cost:L=>6*Math.pow(2,L),d:L=>'콤보 최대 '+(50+10*L)},
 {id:'off',n:'펫 야근',ic:'🌙',max:10,cost:L=>3*Math.pow(1.5,L),d:L=>'자리 비운 동안 '+(2+L)+'시간까지'},
];
function bulk(costF,L,max,money,n){ // 레벨 L에서 n개(또는 'max') 살 때 개수와 값
 let c=0,k=0;const lim=n==='max'?1000:n;
 while(k<lim&&L+k<max){const x=costF(L+k);if(n==='max'&&c+x>money)break;c+=x;k++}
 if(n==='max'&&k===0&&L<max){c=costF(L);k=1}
 return{k,c};
}

// ----- 소리 -----
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,dur,type,vol,slide,delay){
 if(!S.snd)return;const a=ac();if(!a)return;const t=a.currentTime+(delay||0);
 const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
 g.gain.setValueAtTime(vol||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02);
}
let lastTick=0;
const SFX={
 hit(){const n=performance.now();if(n-lastTick<45)return;lastTick=n;tone(180+Math.random()*60,.05,'square',.025,90)},
 brk(){tone(320,.08,'square',.035,160)},
 gem(){tone(880,.08,'triangle',.06);tone(1320,.12,'triangle',.05,null,.07)},
 big(){[523,659,784,1047].forEach((f,i)=>tone(f,.14,'triangle',.06,null,i*.08))},
 buy(){tone(660,.06,'square',.04);tone(990,.08,'square',.04,null,.05)},
 coin(){tone(1200,.05,'square',.03);tone(1600,.07,'square',.03,null,.04)},
};

// ----- 화면 -----
const cv=$('cv'),cx=cv.getContext('2d');
const buf=mkC(WW,WH),bx=buf.getContext('2d');
let SC=1,BW=WW,BH=WH,OX=0,OY=0,DPR=1;
function layout(){
 // 세로 전용: 넓은 화면(PC·가로 태블릿)은 가운데에 세로 기둥으로, 가로로 눕힌 휴대폰은 돌려 달라고 안내
 const W=innerWidth,H=innerHeight,app=$('app');
 const cw=W>H*0.72?Math.round(Math.min(W,H*0.62)):W;
 app.style.setProperty('--cw',cw+'px');
 const phoneSide=W>H&&H<520&&matchMedia('(pointer:coarse)').matches;
 $('rot').classList.toggle('on',phoneSide);
 const pad=12,hudH=44,gap=12;
 const gameIdeal=(cw-pad)*WH/WW;
 let ph=H-pad-hudH-gap-gameIdeal;
 ph=Math.max(230,H*0.34,Math.min(ph,H*0.5));
 app.style.setProperty('--ph',Math.round(ph)+'px');
 requestAnimationFrame(sizeCanvas);
}
function sizeCanvas(){
 DPR=Math.min(3,window.devicePixelRatio||1);
 const r=$('game').getBoundingClientRect();
 cv.width=Math.max(1,Math.round(r.width*DPR));cv.height=Math.max(1,Math.round(r.height*DPR));
 const fit=Math.min(cv.width/WW,cv.height/WH);
 SC=fit>=1&&Math.floor(fit)/fit>.86?Math.floor(fit):fit;
 BW=Math.ceil(cv.width/SC);BH=Math.ceil(cv.height/SC);
 buf.width=BW;buf.height=BH;OX=Math.floor((BW-WW)/2);OY=Math.floor((BH-WH)/2);
}
addEventListener('resize',layout);

// ----- 광산 층 -----
let F=null; // 지금 층
const FLOORS={}; // main/season 층 기억
function curDepth(){return S.where==='season'?S.sea.depth:S.depth}
function zoneOf(where,d){
 if(where==='season')return SEASONS[SEA.k];
 return ZONES[Math.floor((d-1)/20)%ZONES.length];
}
function pickGem(d){
 const list=GEMS.filter(g=>g.d<=d);let tw=0;list.forEach(g=>tw+=g.w);
 let r=Math.random()*tw;for(const g of list){r-=g.w;if(r<=0)return GEMS.indexOf(g)}return 0;
}
function genFloor(where,d){
 const z=zoneOf(where,d),blocks=[],sea=where==='season';
 const hardP=Math.min(.7,.15+((d-1)%20)/20*.55);
 const mulV=sea?0.7:1,boss=d%10===0;
 const hp=hpAt(d),val=valAt(d)*mulV;
 const covered=(c,r)=>boss&&c>=3&&c<=5&&r>=4&&r<=6;
 if(boss){
  const g=pickGemTop(d);
  blocks.push({x:3*T,y:4*T,w:3*T,h:3*T,hard:1,hp:hp*40,max:hp*40,val:val*90,gem:sea?'S':g,sp:'geode',v:0,cd:0,sh:0});
 }
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
  if(covered(c,r))continue;
  const hard=Math.random()<hardP?1:0;
  let gem=-1,sp=0,h=hp*(hard?2.2:1),v=val*(hard?2:1);
  const q=Math.random();
  if(q<1/160){sp='chest';h*=2;v*=40}
  else if(q<1/160+1/110){sp='gold';h*=3;v*=15}
  else if(sea&&Math.random()<.2){gem='S';h*=1.3;v*=4}
  else if(Math.random()<gemP()*(sea?.5:1)){gem=pickGem(d);h*=1.4;v*=GEMS[gem].m}
  blocks.push({x:c*T,y:r*T,w:T,h:T,hard,hp:h,max:h,val:v,gem,sp,v:(Math.random()*4)|0,cd:0,sh:0});
 }
 return{where,d,z,blocks,left:blocks.length,total:blocks.length,slide:WH,boss};
}
function pickGemTop(d){let best=0;GEMS.forEach((g,i)=>{if(g.d<=d&&g.m>GEMS[best].m)best=i});return best}
function enterFloor(){
 const d=curDepth(),key=S.where;
 if(FLOORS[key]&&FLOORS[key].d===d&&FLOORS[key].left>0)F=FLOORS[key];
 else F=FLOORS[key]=genFloor(key,d);
 F.slide=WH;updMineName();
 actors.forEach(a=>{a.t=null;a.y=-12-Math.random()*20});
}
function updMineName(){
 const d=curDepth();
 $('mineName').textContent=(S.where==='season'?SEA.th.e+' '+SEA.th.n:zoneOf('main',d).n)+(F&&F.boss?' · 왕 원석!':'');
}

// ----- 효과 -----
const parts=[],floats=[];
function burst(x,y,cols,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=20+Math.random()*60;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,c:cols[i%cols.length],l:.5+Math.random()*.4,z:Math.random()<.3?2:1})}}
function floatTxt(x,y,t,col,big){floats.push({x,y,t,col:col||'#ffe36a',l:1,big:big||0})}
let toastT=0;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');toastT=2.4}

// ----- 블록 치기 -----
let combo=0,comboT=0,shake=0;
function hitBlock(b,dmg,byMe){
 if(b.hp<=0)return;
 let crit=false;
 if(byMe&&Math.random()<critP()){dmg*=3;crit=true}
 b.hp-=dmg;b.sh=.12;
 const z=F.z,pal=b.hard?z.hard:z.soft;
 burst(b.x+b.w/2,b.y+b.h/2,[pal[0],pal[2]],crit?5:2);
 if(crit)floatTxt(b.x+b.w/2,b.y,'치명타!','#ff8a5a');
 if(b.hp<=0)breakBlock(b,byMe);else if(byMe)SFX.hit();
}
function breakBlock(b,byMe){
 F.left--;
 const cx0=b.x+b.w/2,cy0=b.y+b.h/2,z=F.z,pal=b.hard?z.hard:z.soft;
 if(byMe){combo++;comboT=1.6}
 const cm=byMe?1+Math.min(combo,comboCap())*0.02:1;
 let gain=Math.max(1,b.val*coinMul()*cm);
 burst(cx0,cy0,[pal[0],pal[1],pal[2]],b.sp==='geode'?40:9);
 if(b.gem==='S'){
  const pts=b.sp==='geode'?10:1;S.sea.pts+=pts;S.sgem[S.sea.id]=(S.sgem[S.sea.id]||0)+pts;
  burst(cx0,cy0,SEA.th.gem.c,10);floatTxt(cx0,b.y-2,SEA.th.gem.n+' +'+pts,'#bfe9ff');SFX.gem();
  if(claimable()>0)$('tabs').querySelector('[data-t=sea]')?.classList.add('new');
 }else if(b.gem>=0){
  const g=GEMS[b.gem],first=!S.dex[b.gem];
  S.dex[b.gem]=(S.dex[b.gem]||0)+(b.sp==='geode'?5:1);
  burst(cx0,cy0,g.c||['#ff5a6e','#ffe14a','#4aa8ff'],12);
  floatTxt(cx0,b.y-2,g.n+'!',g.c?g.c[1]:'#fff');SFX.gem();
  if(first){toast('✨ 새 보석 발견: '+g.n+'! (동전 +5%)');SFX.big();$('tabs').querySelector('[data-t=dex]')?.classList.add('new')}
  const st=dexStars(S.dex[b.gem]);if(st>dexStars(S.dex[b.gem]-1))toast('⭐ '+g.n+' '+S.dex[b.gem]+'개! 보석함 별 '+st);
 }
 if(b.sp==='chest'){floatTxt(cx0,b.y-8,'보물상자!','#ffd34d',1);SFX.big();
  if(Math.random()<.35){S.stars+=1;S.sp+=1;toast('📦 보물상자에서 별가루 ✨1!')}}
 if(b.sp==='gold'){floatTxt(cx0,b.y-8,'황금 블록!','#ffd34d',1);SFX.coin()}
 if(b.sp==='geode'){shake=.4;SFX.big()}
 else SFX.brk();
 addCoin(gain);
 floatTxt(cx0,cy0,'+'+fmt(gain),'#ffe36a');
 if(F.left<=0)floorClear();
}
function addCoin(n,noRate){S.coin+=n;S.total+=n;if(!noRate)earnNow+=n;const b=$('vCoin');b.classList.add('pop');clearTimeout(addCoin.t);addCoin.t=setTimeout(()=>b.classList.remove('pop'),120)}
function floorClear(){
 const d=curDepth();
 if(S.where==='season'){S.sea.depth++;S.sea.pts+=2}
 else{S.depth++;S.runMax=Math.max(S.runMax,S.depth);S.maxEver=Math.max(S.maxEver,S.depth);
  if(S.runMax===25&&S.reb===0)toast('🌟 B25 도착! 환생할 수 있어요');
  if(d%20===0)toast('🗺️ 새 동굴: '+zoneOf('main',S.depth).n)}
 floatTxt(WW/2,WH/2,'B'+d+' 클리어!','#ffffff',2);SFX.big();
 setTimeout(()=>{enterFloor();save()},350);
}

// ----- 펫 움직임 -----
let actors=[];
function syncActors(){
 const ids=Object.keys(S.pets);
 actors=actors.filter(a=>ids.includes(a.id));
 ids.forEach(id=>{if(!actors.find(a=>a.id===id))actors.push({id,x:Math.random()*WW,y:-12,t:null,cd:Math.random(),hop:0,face:1,bl:0})});
}
function petTarget(a){
 const alive=F.blocks.filter(b=>b.hp>0);if(!alive.length)return null;
 const taken=new Set(actors.map(o=>o!==a&&o.t).filter(Boolean));
 let best=null,bd=1e9;
 for(const b of alive){const dx=b.x+b.w/2-a.x,dy=b.y-a.y;let d=Math.hypot(dx,dy)+Math.random()*40;if(taken.has(b))d+=60;if(d<bd){bd=d;best=b}}
 return best;
}
function stepPets(dt){
 if(!F||F.slide>0)return;
 for(const a of actors){
  const p=PET_BY[a.id];
  a.bl-=dt;if(a.bl<-3)a.bl=.15;
  a.hop=Math.max(0,a.hop-dt*4);
  if(!a.t||a.t.hp<=0)a.t=petTarget(a);
  if(!a.t)continue;
  const tx=a.t.x+a.t.w/2+(a.i||0),ty=a.t.y+a.t.h/2-6;
  const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
  if(d>2){const s=Math.min(d,90*dt);a.x+=dx/d*s;a.y+=dy/d*s;if(Math.abs(dx)>1)a.face=dx>0?1:-1}
  else{a.cd-=dt;if(a.cd<=0){a.cd=PET_CD;a.hop=1;hitBlock(a.t,petPow(p,S.pets[a.id]),false)}}
 }
}

// ----- 손가락 / 마우스 -----
const P={on:false,x:-99,y:-99,hov:false,sw:0,lx:0,ly:0,mv:0};
function toWorld(e){const r=cv.getBoundingClientRect();const bx0=(e.clientX-r.left)*DPR/SC,by0=(e.clientY-r.top)*DPR/SC;return[bx0-OX,by0-OY]}
cv.addEventListener('pointerdown',e=>{ac();cv.setPointerCapture?.(e.pointerId);const[x,y]=toWorld(e);P.on=true;P.x=P.lx=x;P.y=P.ly=y;P.touch=e.pointerType!=='mouse';tryHit(x,y,x,y);e.preventDefault()});
cv.addEventListener('pointermove',e=>{const[x,y]=toWorld(e);P.hov=true;if(P.on){tryHit(P.x,P.y,x,y)}P.x=x;P.y=y});
const up=()=>{P.on=false};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',e=>{P.hov=false;if(e.pointerType==='mouse')P.on=false});
function tryHit(x0,y0,x1,y1){
 if(!F||F.slide>0)return;
 const R=pickR(),cd=pickCd(),dm=pickDmg();
 // 빠르게 문질러도 지나간 길의 블록을 모두 치도록 선을 따라 검사
 const steps=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/6));
 let any=false;
 for(let s=1;s<=steps;s++){
  const x=x0+(x1-x0)*s/steps,y=y0+(y1-y0)*s/steps;
  for(const b of F.blocks){
   if(b.hp<=0||b.cd>0)continue;
   const nx=Math.max(b.x,Math.min(x,b.x+b.w)),ny=Math.max(b.y,Math.min(y,b.y+b.h));
   if((nx-x)**2+(ny-y)**2<=R*R){b.cd=cd;hitBlock(b,dm,true);any=true;if(!F||F.slide>0)return}
  }
 }
 if(any){P.sw=1;hideHint()}
}
let hinted=false;function hideHint(){if(hinted)return;hinted=true;$('hint').style.opacity=0}

// ----- 그리기 -----
let tm=0;
function draw(){
 const z=F.z;bx.imageSmoothingEnabled=false;
 // 바깥 동굴 벽
 bx.fillStyle=z.bg;bx.fillRect(0,0,BW,BH);
 const wt=blockTex(z.hard,3,1);
 for(let y=(OY%T)-T;y<BH;y+=T)for(let x=(OX%T)-T;x<BW;x+=T){if(x>=OX-0&&x<OX+WW&&y>=OY&&y<OY+WH)continue;bx.drawImage(wt,x,y)}
 bx.fillStyle='rgba(0,0,0,.55)';bx.fillRect(0,0,BW,BH);
 // 횃불
 if(OX>12){for(let y=OY+24;y<OY+WH;y+=64){[OX-9,OX+WW+4].forEach(x=>{bx.fillStyle='#6a4a2a';bx.fillRect(x+1,y,2,7);const f=Math.sin(tm*12+y)>0;bx.fillStyle=f?'#ffb03a':'#ff7a2a';bx.fillRect(x,y-3,4,3);bx.fillStyle='#ffe36a';bx.fillRect(x+1,y-(f?4:3),2,2)})}}
 // 파낸 바닥
 bx.fillStyle=z.bg;bx.fillRect(OX,OY,WW,WH);
 bx.fillStyle='rgba(255,255,255,.05)';
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){bx.fillRect(OX+c*T+3+(r*5+c*3)%9,OY+r*T+4+(c*7)%8,1,1);bx.fillRect(OX+c*T,OY+r*T+15,16,1)}
 const sl=Math.round(F.slide);
 bx.save();bx.beginPath();bx.rect(OX,OY,WW,WH);bx.clip();
 for(const b of F.blocks){
  if(b.hp<=0)continue;
  let x=OX+b.x,y=OY+b.y+sl;
  if(b.sh>0){x+=Math.random()<.5?-1:1}
  const pal=b.sp==='gold'?['#ffcf3a','#fff0a0','#c9951a']:b.hard?F.z.hard:F.z.soft;
  if(b.sp==='geode'){
   for(let j=0;j<3;j++)for(let i=0;i<3;i++)bx.drawImage(blockTex(F.z.hard,(i+j)%4,1),x+i*T,y+j*T);
   bx.fillStyle='rgba(0,0,0,.35)';bx.fillRect(x+8,y+8,32,32);
   const gi=b.gem==='S'?SEA.th.gem.img:GEMS[b.gem].img;
   bx.drawImage(gi,x+10,y+10,28,28);
   if(Math.sin(tm*5)>.6){bx.fillStyle='#fff';bx.fillRect(x+16,y+14,2,2)}
   const st=b.hp/b.max<.25?3:b.hp/b.max<.5?2:b.hp/b.max<.75?1:0;
   if(st)bx.drawImage(CRACKS[st],x,y,48,48);
   // 체력 막대
   bx.fillStyle='#1a0f14';bx.fillRect(x+4,y-4,40,3);bx.fillStyle='#ff6a8a';bx.fillRect(x+4,y-4,Math.ceil(40*b.hp/b.max),3);
   continue;
  }
  bx.drawImage(blockTex(pal,b.v,b.hard),x,y);
  if(b.gem==='S')bx.drawImage(SEA.th.gem.img,x+4,y+4);
  else if(b.gem>=0)bx.drawImage(GEMS[b.gem].img,x+4,y+4);
  if(b.sp==='chest')bx.drawImage(CHEST,x+3,y+4);
  if((b.gem!==-1||b.sp)&&Math.sin(tm*4+b.x*.3+b.y*.2)>.85){bx.fillStyle='#fff';bx.fillRect(x+10,y+4,1,1);bx.fillRect(x+9,y+5,3,1);bx.fillRect(x+10,y+6,1,1)}
  const st=b.hp/b.max<.3?3:b.hp/b.max<.6?2:b.hp<b.max?1:0;
  if(st)bx.drawImage(CRACKS[st],x,y);
  if(F.left<=8&&Math.sin(tm*8)>0){bx.fillStyle='rgba(255,255,255,.18)';bx.fillRect(x,y,16,16)}
 }
 bx.restore();
 // 펫
 for(const a of actors){
  const p=PET_BY[a.id],img=a.bl>0?p.img2:p.img;
  const x=Math.round(OX+a.x-6),y=Math.round(OY+a.y-6-Math.sin(a.hop*Math.PI)*5+Math.sin(tm*6+p.i)*.8);
  bx.fillStyle='rgba(0,0,0,.3)';bx.fillRect(x+2,Math.round(OY+a.y+6),8,2);
  if(a.face<0){bx.save();bx.translate(x+12,y);bx.scale(-1,1);bx.drawImage(img,0,0);bx.restore()}else bx.drawImage(img,x,y);
 }
 // 조각
 for(const q of parts){bx.fillStyle=q.c;bx.fillRect(Math.round(OX+q.x),Math.round(OY+q.y),q.z,q.z)}
 // 곡괭이
 if(P.on||P.hov){
  const sk=S.skin&&SKINS[S.skin],pt=curPick(),img=pickImg();
  const ox=P.touch?10:4,oy=P.touch?-16:-10;
  bx.save();bx.translate(Math.round(OX+P.x+ox),Math.round(OY+P.y+oy));
  bx.rotate(P.sw*0.9-0.2);bx.drawImage(img,-6,-6);bx.restore();
  if(S.pick.size>0&&P.on){bx.strokeStyle='rgba(255,255,255,.25)';bx.beginPath();bx.arc(OX+P.x,OY+P.y,pickR(),0,7);bx.stroke()}
 }
 // 화면으로
 cx.imageSmoothingEnabled=false;
 const sx=shake>0?(Math.random()-.5)*6*DPR:0,sy=shake>0?(Math.random()-.5)*6*DPR:0;
 cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);
 cx.drawImage(buf,0,0,BW,BH,sx,sy,BW*SC,BH*SC);
 // 글자
 cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
 for(const f of floats){
  const fs=(f.big===2?30:f.big?20:15)*DPR;
  cx.font=fs+'px Jua, "Apple SD Gothic Neo", sans-serif';
  cx.globalAlpha=Math.min(1,f.l*2);
  const X=(OX+f.x)*SC,Y=(OY+f.y)*SC;
  cx.lineWidth=4*DPR;cx.strokeStyle='#2b1a24';cx.strokeText(f.t,X,Y);cx.fillStyle=f.col;cx.fillText(f.t,X,Y);
 }
 cx.globalAlpha=1;
 if(F.slide>0){
  cx.font=36*DPR+'px Jua, sans-serif';cx.lineWidth=6*DPR;cx.strokeStyle='#2b1a24';
  const t=(S.where==='season'?SEA.th.e+' ':'')+'B'+curDepth()+(F.boss?' 왕 원석':'');
  cx.strokeText(t,cv.width/2,cv.height/2);cx.fillStyle='#ffd34d';cx.fillText(t,cv.width/2,cv.height/2);
 }
}
function curPick(){let t=PICKS[0];for(const p of PICKS)if(S.pick.pow>=p.at)t=p;return t}
const PICK_IMG={};
function pickImg(){const sk=S.skin&&SKINS[S.skin];const key=sk?S.skin:curPick().n;if(!PICK_IMG[key])PICK_IMG[key]=sk?pickSprite(sk.c,sk.rb):pickSprite(curPick().c);return PICK_IMG[key]}

// ----- 진행 -----
let earnNow=0;const earnHist=[];let earnAcc=0,rateShown=0;
function step(dt){
 tm+=dt;
 if(F.slide>0)F.slide=Math.max(0,F.slide-dt*WH*2.4);
 for(const b of F.blocks){if(b.cd>0)b.cd-=dt;if(b.sh>0)b.sh-=dt}
 // 손가락을 가만히 대고 있어도 계속 캐기
 if(P.on)tryHit(P.x,P.y,P.x,P.y);
 P.sw=Math.max(0,P.sw-dt*6);
 stepPets(dt);
 for(let i=parts.length;i--;){const q=parts[i];q.l-=dt;q.vy+=200*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.l<=0)parts.splice(i,1)}
 for(let i=floats.length;i--;){const f=floats[i];f.l-=dt*(f.big?.6:1.1);f.y-=dt*(f.big?8:18);if(f.l<=0)floats.splice(i,1)}
 if(parts.length>400)parts.splice(0,parts.length-400);
 if(floats.length>40)floats.splice(0,floats.length-40);
 if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 if(shake>0)shake-=dt;
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
 earnAcc+=dt;if(earnAcc>=1){earnAcc-=1;earnHist.push(earnNow);earnNow=0;if(earnHist.length>10)earnHist.shift();rateShown=earnHist.reduce((a,b)=>a+b,0)/earnHist.length}
 S.played+=dt;
}
function incomeRate(){return Math.max(rateShown,offRate(),valAt(S.depth)*0.5)}
function offRate(){
 const d=S.depth,hardP=Math.min(.7,.15+((d-1)%20)/20*.55);
 const avgHp=hpAt(d)*(1+hardP*1.2)*1.05,avgV=valAt(d)*(1+hardP)*(1+gemP()*8);
 return petDps()/avgHp*avgV*coinMul()*0.6;
}

// ----- HUD -----
let hudCache={};
function setT(id,t){if(hudCache[id]!==t){hudCache[id]=t;$(id).textContent=t}}
function hud(){
 setT('vCoin',fmt(S.coin));
 setT('vDepth',(S.where==='season'?SEA.th.e+' ':'')+'B'+curDepth());
 setT('vStar',fmt(S.stars));
 setT('rate',rateShown>0?'초당 '+fmt(rateShown):'');
 const ce=$('combo');
 if(combo>=5){setT('combo','콤보 '+combo+(combo>=comboCap()?' MAX':'')+' · ×'+(1+Math.min(combo,comboCap())*0.02).toFixed(2));ce.classList.add('on')}else ce.classList.remove('on');
 $('bSnd').textContent=S.snd?'🔊':'🔇';
}

// ----- 패널 -----
const TABS=[{t:'pick',e:'⛏️',n:'곡괭이'},{t:'pet',e:'🐾',n:'펫'},{t:'dex',e:'💎',n:'보석함'},{t:'reb',e:'🌟',n:'환생'},{t:'sea',e:'',n:'시즌'}];
function buildTabs(){
 $('tabs').innerHTML=TABS.map(x=>`<button data-t="${x.t}" class="${S.tab===x.t?'on':''}"><span>${x.t==='sea'?SEA.th.e:x.e}</span>${x.n}<i class="dot"></i></button>`).join('');
}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.tab=b.dataset.t;b.classList.remove('new');buildTabs();lastHTML='';renderPanel();$('pbody').scrollTop=0});
const URL_CACHE=new Map();
function img(c,k){if(!URL_CACHE.has(c))URL_CACHE.set(c,dataURL(c,k||4));return URL_CACHE.get(c)}
function buyBar(){return `<div class="bar">한 번에 ${[1,10,'max'].map(n=>`<button data-act="n" data-v="${n}" class="${S.buyN==n?'on':''}">${n==='max'?'최대':'×'+n}</button>`).join('')}</div>`}
function costBtn(act,id,c,k,cls,label){const ok=S.coin>=c;return `<button class="buy ${cls||''}" data-act="${act}" data-id="${id}" ${ok?'':'disabled'}>${label||('🪙 '+fmt(c))}<small>${k>1?'+'+k+' 레벨':''}</small></button>`}
function panelPick(){
 let h=buyBar();
 for(const u of UPS){
  const L=S.pick[u.id];
  const ic=u.id==='pow'?`<img src="${img(pickImg())}">`:u.ic;
  if(L>=u.max){h+=`<div class="row"><div class="ic">${ic}</div><div class="tx"><b>${u.n} Lv.${L} (최고)</b><small>${u.d(L)}</small></div></div>`;continue}
  const q=bulk(u.cost,L,u.max,S.coin,S.buyN);
  h+=`<div class="row"><div class="ic">${ic}</div><div class="tx"><b>${u.n} Lv.${L}</b><small>${u.d(L)}</small></div>${costBtn('up',u.id,q.c,q.k)}</div>`;
 }
 const nx=PICKS.find(p=>p.at>S.pick.pow);
 h+=`<div class="big">지금 곡괭이: <b>${S.skin?SKINS[S.skin].n:curPick().n}</b>${nx?'<br>곡괭이 힘 Lv.'+nx.at+'에 '+nx.n+'(으)로 바뀌어요':''}</div>`;
 if(S.skins.length){
  h+=`<div class="bar">꾸미기</div><div class="row" style="flex-wrap:wrap">`;
  h+=`<button class="buy ${!S.skin?'mint':''}" data-act="skin" data-id="">기본</button>`;
  S.skins.forEach(k=>{h+=`<button class="buy ${S.skin===k?'mint':'sky'}" data-act="skin" data-id="${k}"><img src="${img(pickSprite(SKINS[k].c,SKINS[k].rb))}" style="width:28px;height:28px;image-rendering:pixelated">${SKINS[k].n}</button>`});
  h+='</div>';
 }
 return h;
}
function panelPet(){
 let h=buyBar()+`<div class="big">펫들이 알아서 캐요 · 펫 힘 합계 초당 <b>${fmt(petDps())}</b></div>`;
 let shownLocked=false;
 for(const p of PETS){
  const L=S.pets[p.id];
  if(p.sea&&!L)continue;
  if(L){
   const q=bulk(l=>petUpCost(p,l),L,1e9,S.coin,S.buyN);
   h+=`<div class="row"><div class="ic"><img src="${img(p.img)}"></div><div class="tx"><b>${p.n} Lv.${L}</b><small>${p.k} · 한 번에 ${fmt(petPow(p,L))}${(L%25===24)?' · 다음 레벨 2배!':''}</small></div>${costBtn('pet',p.id,q.c,q.k,'mint')}</div>`;
  }else if(!shownLocked){
   shownLocked=true;const c=petEco(p).cost;
   h+=`<div class="row"><div class="ic"><img src="${img(p.img)}"></div><div class="tx"><b>${p.n} 데려오기</b><small>${p.k} · 한 번에 ${fmt(petEco(p).base*starMul()*(1+0.2*S.perks.pet))}</small></div>${costBtn('newpet',p.id,c,1,'pink','🪙 '+fmt(c))}</div>`;
  }
 }
 if(shownLocked)h+=`<div class="row lock"><div class="ic">❓</div><div class="tx"><b>다음 친구는 비밀</b><small>앞 친구를 데려오면 보여요</small></div></div>`;
 for(const p of PETS)if(p.sea&&!S.pets[p.id]&&p.sea===SEA.k)h+=`<div class="row lock"><div class="ic"><img src="${img(p.img)}" style="filter:brightness(0) opacity(.6)"></div><div class="tx"><b>${p.n} (${p.k})</b><small>${SEASONS[p.sea].e} ${SEASONS[p.sea].sn} 시즌 선물 6단계에서 만나요</small></div></div>`;
 return h;
}
function panelDex(){
 let f=0;for(const k in S.dex)f++;
 let h=`<div class="big">찾은 보석 <b>${f}/${GEMS.length}</b> · 동전 <b>×${dexMul().toFixed(2)}</b><br><small>보석 종류마다 +5%, 10·100·1000개마다 별 하나(+2%)</small></div><div class="dex">`;
 GEMS.forEach((g,i)=>{const n=S.dex[i]||0;h+=`<div class="${n?'':'no'}"><img src="${img(g.img,6)}">${n?g.n:'B'+g.d+'~'}<br>${n?fmt(n)+'개':'???'}<br><span class="st">${'★'.repeat(dexStars(n))}${'☆'.repeat(3-dexStars(n))}</span></div>`});
 h+='</div>';
 const ss=Object.keys(S.sgem);
 if(ss.length){h+=`<div class="bar">시즌 보석</div><div class="dex">`;ss.forEach(id=>{const k=id.replace(/^\d+/,''),th=SEASONS[k];if(!th)return;h+=`<div><img src="${img(th.gem.img,6)}">${id.slice(0,4)} ${th.gem.n}<br>${fmt(S.sgem[id])}개</div>`});h+='</div>'}
 if(S.badges.length)h+=`<div class="big">🏅 배지: ${S.badges.map(b=>b.slice(0,4)+'년 '+(SEASONS[b.slice(4)]||{sn:''}).sn).join(', ')}</div>`;
 h+=`<div class="big">가장 깊이 간 곳 <b>B${S.maxEver}</b> · 환생 <b>${S.reb}</b>번<br>지금까지 모은 동전 <b>${fmt(S.total)}</b></div>`;
 return h;
}
function panelReb(){
 const g=starsFor(S.runMax);
 let h=`<div class="big">별가루 ✨<b>${fmt(S.stars)}</b> 모음 → 동전·곡괭이·펫 힘 <b>×${starMul().toFixed(1)}</b><br>쓸 수 있는 별가루 ✨<b>${fmt(S.sp)}</b></div>`;
 if(S.runMax<25)h+=`<div class="row lock"><div class="ic">🌟</div><div class="tx"><b>환생</b><small>B25층까지 가면 할 수 있어요 (지금 최고 B${S.runMax})</small></div></div>`;
 else h+=`<div class="row"><div class="ic">🌟</div><div class="tx"><b>환생하면 ✨${g}</b><small>동전·곡괭이·펫 레벨이 처음으로 돌아가요. 펫 친구, 보석함, 별가루는 그대로!</small></div><button class="buy pink" data-act="reb">환생</button></div>`;
 h+=`<div class="bar">별가루 상점 (쓴 별가루도 힘은 그대로)</div>`;
 for(const p of PERKS){const L=S.perks[p.id];
  if(L>=p.max){h+=`<div class="row"><div class="ic">${p.ic}</div><div class="tx"><b>${p.n} Lv.${L} (최고)</b><small>${p.d(L)}</small></div></div>`;continue}
  const c=Math.ceil(p.cost(L));
  h+=`<div class="row"><div class="ic">${p.ic}</div><div class="tx"><b>${p.n} Lv.${L}</b><small>${p.d(L)} → ${p.d(L+1).replace(/^.*?(\d)/,'$1')}</small></div><button class="buy sky" data-act="perk" data-id="${p.id}" ${S.sp>=c?'':'disabled'}>✨ ${fmt(c)}</button></div>`}
 if(!S.skins.includes('rainbow'))h+=`<div class="row"><div class="ic"><img src="${img(pickSprite(SKINS.rainbow.c,1))}"></div><div class="tx"><b>무지개 곡괭이</b><small>반짝이는 꾸미기 곡괭이</small></div><button class="buy sky" data-act="rbskin" ${S.sp>=40?'':'disabled'}>✨ 40</button></div>`;
 return h;
}
function claimable(){let n=0;SP_T.forEach((t,i)=>{if(S.sea.pts>=t&&!S.sea.got.includes(i))n++});return n}
function panelSea(){
 const th=SEA.th,days=Math.max(0,Math.ceil((SEA.end-new Date())/864e5));
 let h=`<div class="big">${th.e} <b>${SEA.year}년 ${th.sn} 시즌</b> · ${th.n}<br>남은 날 <b>${days}</b>일 · ${th.gem.n} <b>${fmt(S.sea.pts)}</b>점</div>`;
 h+=S.where==='season'?`<button class="buy" data-act="go" data-id="main" style="width:100%;padding:10px">⛏️ 원래 광산으로 돌아가기 (B${S.depth})</button>`
  :`<button class="buy sky" data-act="go" data-id="season" style="width:100%;padding:10px">${th.e} 시즌 광산 들어가기 (B${S.sea.depth})</button>`;
 h+=`<div class="bar">${th.gem.n}를 모아 선물 받기 · 시즌이 끝나면 시즌 광산은 새로 시작해요 (받은 선물은 그대로)</div><div class="pass">`;
 SP_T.forEach((t,i)=>{const got=S.sea.got.includes(i),ok=S.sea.pts>=t;
  h+=`<div class="row ${ok||got?'':'lock'}"><div class="ic"><img src="${img(th.gem.img,5)}"></div><div class="tx"><b>${i+1}단계 · ${t}점</b><small>${spRewardText(SP_R[i])}</small><div class="prog"><i style="width:${Math.min(100,S.sea.pts/t*100)}%"></i></div></div>${got?'<button class="buy" disabled>받음</button>':`<button class="buy mint" data-act="claim" data-id="${i}" ${ok?'':'disabled'}>받기</button>`}</div>`});
 return h+'</div>';
}
let lastHTML='';
function renderPanel(){
 const f={pick:panelPick,pet:panelPet,dex:panelDex,reb:panelReb,sea:panelSea}[S.tab]||panelPick;
 const h=f();if(h!==lastHTML){lastHTML=h;$('pbody').innerHTML=h}
}
$('pbody').addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;ac();
 const a=b.dataset.act,id=b.dataset.id;
 if(a==='n'){S.buyN=b.dataset.v==='max'?'max':+b.dataset.v}
 else if(a==='up'){const u=UPS.find(x=>x.id===id),q=bulk(u.cost,S.pick[id],u.max,S.coin,S.buyN);if(q.k&&S.coin>=q.c){S.coin-=q.c;S.pick[id]+=q.k;SFX.buy();if(id==='pow'&&PICKS.some(p=>p.at>S.pick.pow-q.k&&p.at<=S.pick.pow))toast('⛏️ '+curPick().n+'(으)로 바뀌었어요!')}}
 else if(a==='pet'){const p=PET_BY[id],q=bulk(l=>petUpCost(p,l),S.pets[id],1e9,S.coin,S.buyN);if(q.k&&S.coin>=q.c){S.coin-=q.c;S.pets[id]+=q.k;SFX.buy()}}
 else if(a==='newpet'){const p=PET_BY[id],c=petEco(p).cost;if(S.coin>=c){S.coin-=c;S.pets[id]=1;syncActors();SFX.big();petModal(p,'새 친구가 왔어요!')}}
 else if(a==='perk'){const p=PERKS.find(x=>x.id===id),c=Math.ceil(p.cost(S.perks[id]));if(S.sp>=c&&S.perks[id]<p.max){S.sp-=c;S.perks[id]++;SFX.buy()}}
 else if(a==='rbskin'){if(S.sp>=40){S.sp-=40;S.skins.push('rainbow');S.skin='rainbow';SFX.big();toast('🌈 무지개 곡괭이!')}}
 else if(a==='skin'){S.skin=id||'';SFX.buy()}
 else if(a==='reb'){rebirthAsk()}
 else if(a==='go'){S.where=id;enterFloor();SFX.buy()}
 else if(a==='claim'){claim(+id)}
 save();renderPanel();hud();
});
function claim(i){
 if(S.sea.got.includes(i)||S.sea.pts<SP_T[i])return;
 S.sea.got.push(i);const r=SP_R[i],th=SEA.th;
 if(r.coin){const c=incomeRate()*r.coin;addCoin(c,1);toast('🪙 동전 '+fmt(c)+'!')}
 if(r.star){S.stars+=r.star;S.sp+=r.star}
 if(r.skin&&!S.skins.includes(th.skin)){S.skins.push(th.skin);S.skin=th.skin;toast('🎁 '+SKINS[th.skin].n+'!')}
 if(r.pet&&!S.pets[th.pet]){S.pets[th.pet]=1;syncActors();petModal(PET_BY[th.pet],th.sn+' 시즌 친구가 왔어요!')}
 if(r.badge){if(!S.badges.includes(S.sea.id))S.badges.push(S.sea.id);toast('🏅 '+th.sn+' 광부 배지!')}
 if(r.star&&!r.badge)toast('✨ 별가루 '+r.star+'!');
 SFX.big();
 if(!claimable())$('tabs').querySelector('[data-t=sea]')?.classList.remove('new');
}

// ----- 창 -----
function modal(html,btns){
 $('mcard').innerHTML=html+'<div class="btns">'+btns.map((b,i)=>`<button data-i="${i}" class="${b.sub?'sub':''}">${b.t}</button>`).join('')+'</div>';
 $('modal').classList.add('on');
 $('mcard').querySelectorAll('.btns button').forEach(el=>el.onclick=()=>{$('modal').classList.remove('on');const f=btns[+el.dataset.i].f;f&&f()});
}
function petModal(p,t){modal(`<h2>${t}</h2><img class="hero" src="${img(p.img,8)}"><p><b>${p.n}</b> (${p.k})</p><p>블록을 혼자서도 콩콩 캐 줄 거예요.</p>`,[{t:'좋아!'}])}
function rebirthAsk(){
 const g=starsFor(S.runMax);
 modal(`<h2>🌟 환생할까요?</h2><p>별가루 <b>✨${g}</b>를 받아요.<br>모은 별가루마다 모든 힘 +10%!</p><p style="font-size:14px;color:#7a5a40">동전, 곡괭이 레벨, 펫 레벨, 층은 처음으로 돌아가요.<br>펫 친구, 보석함, 꾸미기, 시즌은 그대로예요.</p>`,
  [{t:'환생!',f:rebirth},{t:'아직',sub:1}]);
}
function rebirth(){
 const g=starsFor(S.runMax);if(g<=0)return;
 S.stars+=g;S.sp+=g;S.reb++;
 S.coin=0;S.pick={pow:1,spd:0,size:0,luck:0};
 for(const k in S.pets)S.pets[k]=1;
 S.depth=1+5*S.perks.start;S.runMax=S.depth;S.where='main';delete FLOORS.main;
 enterFloor();save();lastHTML='';renderPanel();SFX.big();
 toast('🌟 별가루 ✨'+g+'! 다시 출발!');
}
$('bSnd').onclick=()=>{S.snd=S.snd?0:1;ac();save();hud()};
$('bSet').onclick=()=>{
 modal(`<h2>⚙️ 도움말</h2><p style="text-align:left;font-size:15px;line-height:1.5">· 블록 위를 손가락(마우스 누르고)으로 쓱쓱 문지르면 깨져요.<br>· 보석이 박힌 블록은 동전을 많이 줘요. 처음 찾은 보석은 보석함에!<br>· 10층마다 큰 <b>왕 원석</b>이 나와요.<br>· 펫은 혼자서도 캐고, 게임을 꺼도 조금씩 모아 둬요.<br>· B25부터 <b>환생</b>으로 별가루를 받아 더 세져요.<br>· 계절마다 <b>시즌 광산</b>이 열려요. 시즌 보석을 모아 선물을 받아요.</p><p style="font-size:13px;color:#7a5a40">버전 ${GAME_VER} · 저장은 이 기기 브라우저에만 돼요</p>`,
  [{t:'닫기'},{t:'처음부터 다시',sub:1,f:()=>modal('<h2>정말 처음부터?</h2><p>모든 기록이 지워져요.</p>',[{t:'아니요'},{t:'지우기',sub:1,f:()=>{S=fresh();checkSeason();save();location.reload()}}])}]);
};

// ----- 자리 비움 보상 -----
function awayReward(sec){
 if(sec<60||!Object.keys(S.pets).length)return;
 const s=Math.min(sec,offCap()),c=offRate()*s;if(c<1)return;
 addCoin(c,1);
 const h=Math.floor(s/3600),m=Math.floor(s%3600/60);
 const p=PET_BY[Object.keys(S.pets)[0]];
 modal(`<h2>다녀왔어요?</h2><img class="hero" src="${img(p.img,8)}"><p>${h?h+'시간 ':''}${m}분 동안 펫들이 캐 둔 동전</p><p style="font-size:26px">🪙 ${fmt(c)}</p>${sec>offCap()?`<p style="font-size:13px;color:#7a5a40">펫들은 ${offCap()/3600}시간까지만 일해요 (환생 상점 '펫 야근')</p>`:''}`,[{t:'고마워!'}]);
 SFX.coin();
}
let lastWall=Date.now();
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();P.on=false}
 else{const away=(Date.now()-lastWall)/1000;lastWall=Date.now();awayReward(away);if(checkSeason()){buildTabs();enterFloor()}}
});
addEventListener('pagehide',save);

// ----- 시작 -----
function loop(){
 let last=performance.now(),acc=0,pt=0;
 function f(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(!document.hidden){
   const wall=Date.now();if(wall-lastWall>5000){const away=(wall-lastWall)/1000;lastWall=wall;awayReward(away)}lastWall=wall;
   step(dt);draw();hud();
   pt+=dt;if(pt>.25){pt=0;renderPanel()}
   acc+=dt;if(acc>5){acc=0;save()}
  }
  requestAnimationFrame(f);
 }
 requestAnimationFrame(f);
}
(function init(){
 $('iCoin').src=img(COIN,4);
 checkSeason();
 const away=(Date.now()-S.t)/1000;
 syncActors();layout();buildTabs();enterFloor();renderPanel();hud();
 if(S.total>0){hinted=true;$('hint').style.opacity=0}
 if(claimable())$('tabs').querySelector('[data-t=sea]')?.classList.add('new');
 sizeCanvas();loop();
 setTimeout(()=>awayReward(away),300);
})();

// 테스트용
window.__mn={get S(){return S},get F(){return F},hitBlock,tryHit,step,starsFor,petDps,offRate,save,rebirth,enterFloor,syncActors};
