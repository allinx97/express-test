// Draw & Guess — Major update features.
// This file adds everything new from the "Major update" plan on top of app.js.
// app.js shares its tools through window.DG (see the end of app.js).
import {AVATARS2,BANNERS2} from './art.js?v=77';
import {ico} from './icons.js?v=77';
const D=window.DG;
const {$,esc,r,get,set,update,remove,push,onValue,query,limitToLast,orderByChild,runTransaction,serverTimestamp,increment}=D;const equalTo=(...a)=>D.equalTo(...a),limitToFirst=(...a)=>D.limitToFirst(...a);
const X=window.DGX={};               // hooks that app.js calls back into
const T=k=>D.T(k),L2=a=>D.L2(a);
const ar=()=>D.ui==='ar';
const tx=(en,a)=>ar()?a:en;           // quick two-language text
const sleep=ms=>new Promise(f=>setTimeout(f,ms));
const lvl=()=>D.levelOf(D.myXp);
const svgUrl=svg=>{if(!/xmlns=/.test(svg))svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');return "url('data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg).replace(/'/g,'%27')+"')"};
const fmt=n=>Number(n||0).toLocaleString(ar()?'ar-EG':'en-US');

/* ---------- text ---------- */
Object.assign(D.L.en,{
  dmNote:'Text only, no links. Be kind 🙂',draftMax:'Your Showroom is full. Sell to game, Break or sell a painting to make room.',drafts:'Showroom',saveDraft:'Save to Showroom',savedDraft:'Saved ✓',noDrafts:'Your Showroom is empty. Save drawings after a game, or make one in Express your art.',
  titleL:'Title',myProfile:'My profile ›',levelRoadTag:'🗺️ Level road ›',dailyReady:'Daily reward ready!',claim:'Claim',expressArt:'Express your art',
  artBarSub:'Draw anything and add it to your Showroom',shop:'Shop',suggest:'Ideas',talkAdmin:'Talk to admin',rulesHow:'Rules & how to play',
});
Object.assign(D.L.ar,{
  dmNote:'نصوص بس، بدون روابط. خلك طيب 🙂',draftMax:'معرضك مليان. بيعها للعبة أو فكّكها أو بيع لوحة عشان تفضي مكان.',drafts:'المعرض',saveDraft:'احفظ في المعرض',savedDraft:'انحفظت ✓',noDrafts:'معرضك فاضي. احفظ رسمات بعد اللعبة، أو ارسم وحدة في عبّر بفنّك.',
  titleL:'اللقب',myProfile:'ملفي ›',levelRoadTag:'🗺️ طريق المستويات ›',dailyReady:'هديتك اليومية جاهزة!',claim:'استلم',expressArt:'عبّر بفنّك',
  artBarSub:'ارسم أي شي وحطه في معرضك',shop:'المتجر',suggest:'أفكار',talkAdmin:'كلّم الأدمن',rulesHow:'القوانين وطريقة اللعب',
});

/* ---------- economy numbers (plan section 16). The admin can change any of them live (config/eco). ---------- */
const ECO0={
  sellPaint:3,sellCanvas:2,sellWood:1,buyPaint:6,buyCanvas:4,buyWood:2,starterPack:90,
  finishCoins:20,winCoins:30,dailyCoins:25,likeCoins:2,
  paintPerGuess:1,canvasPerDraw:1,woodFinish:2,woodWin:2,
  firstWinXp:100,firstWinCoins:30,firstWinPaint:2,
  levelUpCoins:5,titleCoins:100,museumFee:5,minPrice:25,maxPrice:5000,
  sellBase:2,artistTip:3,dayLimitSellBreak:3,mpValue:200,commentWait:5,guessGap:1.5,farmSales:3,
  tradeXpSold:30,tradeXpBought:10,tradeXpCraft:15,tradeXpBreak:5,tradeXpSupplies:5,tradeXpCap:200,
  welcomeCoins:100,welcomePaint:5,welcomeCanvas:5,welcomeWood:10,
  marketLevel:5,showroomStart:3,showroomMax:50,
  perkNameUntitled:3,perkNameFee:10,perkRename:2,perkRenameFee:25,perkGifts:3,perkGiftCoins:200,perkGiftSup:20,
  perkClearance:1,perkForge:1,perkForgePaint:10,perkPaintOver:1,perkPaintOverPaint:5,perkSpotlight:1,
};
let ECO={...ECO0};
const E=k=>+ECO[k];

/* ---------- catalog: 20 frames (+ Masterpiece and Ramadan) ---------- */
// [id, en, ar, unlock level, coin price (0 = craft only), wood, paint, css]
const FRAMES2=[
 ['wood','Plain Wood','خشب سادة',1,20,4,1,'border:7px solid #a0703c'],
 ['pine','Pine','صنوبر',3,30,5,2,'border:7px solid #d4a45c;box-shadow:inset 0 0 0 2px #8a5a2b'],
 ['bamboo','Bamboo','خيزران',5,40,6,3,'border:7px dashed #9bbf4a;outline:3px solid #6f8f2a'],
 ['silver','Silver','فضّي',10,60,10,4,'border:7px solid;border-image:linear-gradient(135deg,#eee,#9aa,#fff,#889) 1'],
 ['shell','Seashell','صدف',13,80,12,6,'border:7px solid;border-image:linear-gradient(135deg,#fde4d8,#f7b9a8,#fff3ea,#e9a48f) 1'],
 ['pearl','Pearl','لؤلؤ',16,100,16,7,'border:7px dotted #efe9dc;outline:3px solid #d8d2c4'],
 ['gold','Gold','ذهبي',20,130,22,9,'border:7px solid;border-image:linear-gradient(135deg,#b8860b,#ffd700,#fff4b0,#b8860b) 1'],
 ['sadu','Sadu','سدو',24,160,27,11,'border:7px solid;border-image:repeating-linear-gradient(45deg,#8b1a1a 0 6px,#111 6px 12px,#f2e6c9 12px 18px) 9'],
 ['ice','Ice','ثلج',28,190,32,13,'border:7px solid;border-image:linear-gradient(135deg,#e0f7ff,#8fd8ff,#fff,#6cc4f0) 1;box-shadow:0 0 8px #8fd8ff'],
 ['crayon','Crayon','ألوان شمع',30,0,38,15,'border:7px dashed;border-image:linear-gradient(90deg,#ff4d4d,#ffb84d,#ffee4d,#4dd96b,#4da6ff,#b04dff) 1'],
 ['neon','Neon','نيون',35,240,39,17,'border:5px solid #ff2fd6;box-shadow:0 0 10px #ff2fd6,inset 0 0 8px #ff2fd6'],
 ['sand','Desert Sand','رمل الصحراء',40,280,48,19,'border:7px solid;border-image:linear-gradient(135deg,#e8c48a,#c9954f,#f3dcb0,#b07b3c) 1'],
 ['starry','Starry Night','ليل النجوم',45,320,54,22,'border:7px solid;border-image:radial-gradient(circle,#ffd34d 10%,#1d2f8a 30%,#3a55d0 60%,#14205e) 1'],
 ['lava','Lava','حمم',50,380,64,26,'border:7px solid;border-image:linear-gradient(135deg,#3a0a00,#ff4500,#ffb000,#7a1500) 1;box-shadow:0 0 8px #ff4500'],
 ['rainbow','Rainbow','قوس قزح',55,440,75,30,'border:7px solid;border-image:linear-gradient(135deg,red,orange,yellow,lime,cyan,blue,violet) 1'],
 ['crystal','Crystal','كريستال',60,0,87,36,'border:7px solid;border-image:linear-gradient(135deg,#f0e6ff,#b388ff,#fff,#7c4dff,#e1d0ff) 1;box-shadow:0 0 10px #b388ff'],
 ['ancient','Ancient','عتيق',70,600,102,41,'border:8px ridge #7a5c2e;outline:3px solid #3e2c12'],
 ['royal','Royal','ملكي',90,900,152,62,'border:8px solid;border-image:linear-gradient(135deg,#4b0082,#ffd700,#8a2be2,#ffd700,#4b0082) 1;box-shadow:0 0 8px #ffd700'],
 ['masterpiece','Masterpiece','برواز التحفة',100,0,0,0,'border:8px solid;border-image:linear-gradient(135deg,#fff8c4,#ffd700,#fff,#ffb300) 1;box-shadow:0 0 14px #ffd700'],
 ['lantern','Ramadan Lantern','فانوس رمضان',1,150,0,0,'border:7px solid;border-image:repeating-linear-gradient(90deg,#0b3d2e 0 8px,#d4af37 8px 12px) 9'],
].map(([id,en,ar,lv,price,wood,paint,css])=>({id,en,ar,lv,price,wood,paint,css,
  craftOnly:price===0&&id!=='masterpiece',titleOnly:id==='masterpiece',event:id==='lantern'?'ramadan':''}));
const FR=id=>FRAMES2.find(f=>f.id===id);
const frameName=f=>f?(ar()?f.ar:f.en):'';

/* profile backgrounds (16) and credit colours (12 + Masterpiece glow) */
const BGS=[['white','White','أبيض','#fff',0,0],['soft','Soft Blue','أزرق فاتح','#e8f0ff',0,0],['mint','Mint','نعناعي','#e6f8ef',0,0],['peach','Peach','خوخي','#ffeee4',0,0],
 ['paper','Paper','ورق','#fbf6ea',5,0],['polka','Polka Dots','نقاط','radial-gradient(#ffb3c7 18%,transparent 20%) 0 0/16px 16px,#fff5f8',10,0],
 ['stripes','Stripes','خطوط','repeating-linear-gradient(45deg,#e6ecff 0 8px,#fff 8px 16px)',15,0],
 ['grid','Grid Paper','ورق مربعات','linear-gradient(#cfe0ff 1px,transparent 1px) 0 0/14px 14px,linear-gradient(90deg,#cfe0ff 1px,#fff 1px) 0 0/14px 14px',20,0],
 ['sunset','Sunset','غروب','linear-gradient(#ffd3a8,#ffb3c7,#c9b6ff)',25,0],['starry','Starry','نجوم','radial-gradient(#fff 1px,transparent 1.5px) 0 0/18px 18px,linear-gradient(#141c4a,#2a3a8a)',35,0],
 ['sadu','Sadu','سدو','repeating-linear-gradient(90deg,#8b1a1a 0 6px,#f2e6c9 6px 12px,#111 12px 18px,#f2e6c9 18px 24px)',45,0],
 ['marble','Marble','رخام','linear-gradient(125deg,#fafafa 0%,#e6e6ea 30%,#fafafa 45%,#dcdce2 70%,#fff 100%)',55,0],
 ['night','Night','ليل','#1c2033',0,60],['ocean','Ocean','محيط','linear-gradient(#bfe9ff,#3a9bd8)',0,100],
 ['rainbow','Rainbow','قوس قزح','linear-gradient(#ffd6d6,#ffe9c7,#fff9c4,#d8f8d0,#d0ecff,#e6d6ff)',10,150],
 ['goldsh','Gold Shimmer','لمعة ذهبية','linear-gradient(135deg,#fff3b0,#ffd34d,#fff8d6,#f2b233)',50,300],
].map(([id,en,ar,css,lv,price])=>({id,en,ar,css,lv,price}));
const DARK_BG=new Set(['starry','night']);
const CCS=[['black','Black','أسود','#111',0,0],['blue','Blue','أزرق','#2f5bff',0,0],['red','Red','أحمر','#e03131',0,0],['green','Green','أخضر','#2b9a4a',0,0],
 ['purple','Purple','بنفسجي','#7c3aed',10,0],['brown','Brown','بنّي','#7a4a1e',20,0],['pink','Pink','وردي','#e64980',30,0],['navy','Navy','كحلي','#1b2a6b',40,0],
 ['silver','Silver','فضّي','linear-gradient(90deg,#8a9499,#eef1f3,#7d878c)',0,50],['ocean','Ocean Night','بحر الليل','linear-gradient(90deg,#2f5bff,#7c3aed)',0,120],
 ['rainbow','Rainbow','قوس قزح','linear-gradient(90deg,red,orange,#e6c200,green,blue,violet)',40,200],['melon','Watermelon','بطيخ','linear-gradient(90deg,#2b9a4a 0 48%,#e03131 52%)',50,250],
].map(([id,en,ar,css,lv,price])=>({id,en,ar,css,lv,price}));
const ccStyle=id=>{const c=CCS.find(x=>x.id===id)||CCS[0];return c.css.startsWith('linear')?`background:${c.css};-webkit-background-clip:text;background-clip:text;color:transparent`:`color:${c.css}`};
X.ccStyle=ccStyle;

/* events: Ramadan and Eid items only show during the event (dates set by the admin in config/events) */
let EVENTS={};
const eventOn=ev=>{const e=EVENTS[ev];return !!(e&&e.on)};

/* ---------- my economy state ---------- */
const S={sup:{paint:0,canvas:0,wood:0},frames:{},eco:{},owned:{},prof:{}};
X.S=S;
const myTitle=()=>Math.floor(lvl()/10); // 0..10
const hasPerk=minLevel=>D.isAdmin||lvl()>=minLevel;
const isOwned=(kind,id)=>!!(S.owned[kind+'_'+id]||D.myOwned[kind+'_'+id]);
function unlockState(item,kind){ // 'own' | 'free' | 'buy' | 'lock' | 'event'
  if(D.isAdmin)return 'own';
  if(item.excl)return isOwned(kind,item.id)?'own':'hidden'; // one of a kind: only the player who got it
  if(item.event&&!eventOn(item.event))return isOwned(kind,item.id)?'own':'event';
  if(isOwned(kind,item.id))return 'own';
  if(item.lv&&lvl()<item.lv)return 'lock';
  if(item.price)return 'buy';
  if(item.titleOnly&&lvl()<100)return 'lock';
  return 'free';
}
X.unlockState=unlockState;
const lockText=(item)=>item.event&&!eventOn(item.event)?tx('🌙 Comes back in '+(item.event==='eid'?'Eid':'Ramadan'),'🌙 يرجع في '+(item.event==='eid'?'العيد':'رمضان'))
  :tx(`🔒 Unlocks at level ${item.lv}${item.lv%10===0?' ('+D.titleOf(item.lv)+')':''}`,`🔒 يفتح عند المستوى ${item.lv}${item.lv%10===0?' ('+D.titleOf(item.lv)+')':''}`);

function paintWallet(){
  document.querySelectorAll('[data-sup]').forEach(e=>{e.textContent=D.isAdmin?'∞':fmt(S.sup[e.dataset.sup]||0)});
  if(D.isAdmin)document.querySelectorAll('[data-coins]').forEach(e=>e.textContent='∞');
}
let unsubs=[];
function watchEconomy(){
  for(const f of unsubs)try{f()}catch(e){}unsubs=[];
  const u=D.me;if(!u)return;
  unsubs.push(onValue(r(`users/${u}/sup`),s=>{S.sup={paint:0,canvas:0,wood:0,...(s.val()||{})};paintWallet();refreshOpen()},()=>{}));
  unsubs.push(onValue(r(`users/${u}/frames`),s=>{S.frames=s.val()||{};refreshOpen()},()=>{}));
  unsubs.push(onValue(r(`users/${u}/eco`),s=>{S.eco=s.val()||{};renderDaily();refreshOpen()},()=>{}));
  unsubs.push(onValue(r(`users/${u}/owned`),s=>{S.owned=s.val()||{};refreshOpen()},()=>{}));
  unsubs.push(onValue(r(`users/${u}/prof`),s=>{S.prof=s.val()||{};applyMenuLook()},()=>{}));
  unsubs.push(onValue(r(`users/${u}/dmw`),s=>{const f=s.val()==='f';if(!!S.dmw!==f){S.dmw=f;const p=$('setPg');if(p&&!p.hidden)openSettings()}},()=>{}));
  unsubs.push(onValue(r(`users/${u}/coins`),()=>{setTimeout(paintWallet,0)},()=>{}));
  unsubs.push(onValue(r(`gifts/${u}`),s=>{claimGifts(s.val()||{})},()=>{}));
  setTimeout(welcomeGift,1500);watchRenamed();watchName(D.me);setTimeout(exclusiveGifts,3000);
}
const openRefreshers=new Map(); // page id -> redraw function (one per page, so redraws never pile up)
let refreshing=false;
function refreshOpen(){if(refreshing)return;refreshing=true;try{for(const [id,f] of [...openRefreshers]){const el=$(id);if(!el||el.hidden){openRefreshers.delete(id);continue}try{f()}catch(e){console.warn(e)}}}finally{refreshing=false}}

/* ---------- writing economy changes (rules: supplies can only go up a little at a time, see database.rules.json) ---------- */
async function eco(upd,{coinsDelta=0,sup={},xp=0,refund=0}={}){
  // upd: extra paths (relative to root). coinsDelta / sup are added to my wallet. Admin: nothing is taken or added.
  if(!D.db||!D.me)return false;
  if(D.isAdmin){if(Object.keys(upd).length)await update(D.ref(D.db),upd);return true}
  const u=D.me,v=(await get(r('users/'+u))).val()||{},o={...upd};
  if(coinsDelta){const c=(+v.coins||0)+coinsDelta;if(c<0){D.toast(tx('Not enough coins.','ما عندك كوينز كافية.'),true);return false}o[`users/${u}/coins`]=c;if(coinsDelta>0&&!refund)o[`users/${u}/coinsAt`]=serverTimestamp()}
  const cur=v.sup||{};let up=false;
  for(const k of Object.keys(sup)){if(!sup[k])continue;const n=(+cur[k]||0)+sup[k];if(n<0){D.toast(tx('Not enough supplies.','ما عندك أدوات كافية.'),true);return false}o[`users/${u}/sup/${k}`]=n;if(sup[k]>0)up=true}
  if(up)o[`users/${u}/supAt`]=serverTimestamp();
  if(xp>0){const old=+v.xp||0;o[`users/${u}/xp`]=old+xp;o[`users/${u}/xpAt`]=serverTimestamp();
    if(D.levelOf(old+xp)>D.levelOf(old))setTimeout(()=>D.showLevelPop('up',old+xp,old),900)}
  await update(D.ref(D.db),o);return true;
}
X.eco=eco;

/* ---------- gifts inbox: admin gifts, perk gifts, Hang-on-my-wall gifts, artist tips ---------- */
const claiming=new Set();
async function claimGifts(all){
  for(const [k,g] of Object.entries(all)){
    if(!g||g.claimed||claiming.has(k)||D.isAdmin)continue;claiming.add(k);
    try{
      const v=(await get(r('users/'+D.me))).val()||{},sup=v.sup||{},o={};
      o[`gifts/${D.me}/${k}/claimed`]=true;o[`users/${D.me}/giftKey`]=k;
      if(g.coins>0)o[`users/${D.me}/coins`]=(+v.coins||0)+g.coins;
      for(const s of ['paint','canvas','wood'])if(g[s]>0)o[`users/${D.me}/sup/${s}`]=(+sup[s]||0)+g[s];
      if(g.frame&&FR(g.frame))o[`users/${D.me}/frames/${g.frame}`]=((v.frames||{})[g.frame]|0)+1;
      await update(D.ref(D.db),o);
      if(!g.silent)giftPop(g);
    }catch(e){console.warn('gift',e);claiming.delete(k)}
  }
}
async function exclusiveGifts(){
  if(!D.me||!D.acct)return;const me=String(D.acct.name||'').toLowerCase();
  for(const it of AVATARS2.filter(a=>a.excl)){
    if(isOwned('av2',it.id)&&!D.isAdmin){get(r('excl/'+it.id)).then(x=>{if(!x.exists())set(r('excl/'+it.id),D.me)}).catch(()=>{})}
    if(it.excl===me&&!isOwned('av2',it.id)){
      try{const cl=(await get(r('excl/'+it.id))).val();if(cl&&cl!==D.me)continue; // already belongs to someone (name was changed)
        if(!cl)await set(r('excl/'+it.id),D.me);
        await update(r(`users/${D.me}/owned`),{['av2_'+it.id]:true});
        popup(`<div style="display:flex;justify-content:center"><span style="width:120px;height:120px;border-radius:50%;overflow:hidden;display:block;background:${svgUrl(it.svg)} center/cover;box-shadow:0 0 0 4px #ffd34d,0 0 24px #ffd34d"></span></div><h2>🎁 ${esc(tx('A one of a kind avatar, only for you!','أفاتار ما له مثيل، بس لك!'))}</h2><p class="mjbig">${esc(itemName(it))}</p><p class="mjsub">${esc(tx('Nobody else in the game can ever have it. Find it in Edit profile.','ما أحد غيرك باللعبة يقدر ياخذه. تلقاه في تعديل الملف.'))}</p>`,[{t:tx('Wear it now','لبسه الحين'),pri:1,fn:async()=>{try{await set(r('avatars/'+D.me),{a:'d:'+it.id});D.avRefresh&&D.avRefresh(D.me,true)}catch(e){D.wErr(e)}}},{t:tx('Later','بعدين')}]);
        D.confetti&&D.confetti()}catch(e){console.warn('excl',e)}}
    if(D.isAdmin){ // send him a notification once
      try{const k='excl_'+it.id;if(localStorage.getItem('dg_'+k))continue;
        const q=(await get(query(r('users'),orderByChild('lower'),equalTo(it.excl),limitToFirst(1)))).val()||{};const uid=Object.keys(q)[0];if(!uid)continue;
        if((await get(r(`notifs/${uid}/${k}`))).exists()){localStorage.setItem('dg_'+k,'1');continue}
        await set(r(`notifs/${uid}/${k}`),{type:'excl',from:D.me,fromName:'Admin',at:serverTimestamp(),word:it.en});localStorage.setItem('dg_'+k,'1')}catch(e){console.warn('excl notif',e)}}
  }
}
X.exclusiveGifts=exclusiveGifts;
function giftPop(g){
  const parts=[];if(g.coins)parts.push('🪙 '+fmt(g.coins));for(const [s,e] of [['paint','🎨'],['canvas','🖼️'],['wood','🪵']])if(g[s])parts.push(e+' '+fmt(g[s]));const fr=g.frame&&FR(g.frame);
  const title=g.kind==='wall'?tx('👑 The admin loved your art, hung it on his Showroom wall, and sent you a gift! 🎁','👑 الأدمن عجبه رسمك، علّقه على جدار معرضه، وأرسل لك هدية! 🎁')
    :g.kind==='tip'?tx('🏛️ Someone bought your painting from the Museum Collection. Here is your tip!','🏛️ أحد اشترى لوحتك من مقتنيات المتحف. هذي إكراميتك!')
    :g.kind==='welcome'?tx('🎉 Welcome gift!','🎉 هدية الترحيب!')
    :g.kind==='sale'?tx(`💰 ${g.fromName||'Someone'} bought your painting “${g.pname||'Untitled'}”!`,`💰 ${g.fromName||'أحد'} اشترى لوحتك “${g.pname||'بدون اسم'}”!`)
    :g.kind==='refund'?tx('↩️ Your held coins came back.','↩️ رجعت لك الكوينز المحجوزة.')
    :(g.fromName?tx(`🎁 ${g.fromName} sent you a gift!`,`🎁 ${g.fromName} أرسل لك هدية!`):tx('🎁 You got a gift!','🎁 وصلتك هدية!'));
  popup(`<div class="mjpop-ic">🎁</div><h2>${esc(title)}</h2><p class="mjbig">${esc(parts.join('  ·  '))}</p>${fr?`<div style="display:flex;align-items:center;justify-content:center;gap:10px;font-weight:800"><span style="width:46px;height:46px;display:inline-block;box-sizing:border-box;background:linear-gradient(#bfe0ff 60%,#8fd18f 60%);${fr.css}"></span>+1 ${esc(frameName(fr))}</div>`:''}${g.note?`<p class="mjnote">“${esc(g.note)}”</p>`:''}`,[{t:tx('Yay!','حلو!'),pri:1}]);
  D.confetti&&D.confetti();
}

/* welcome gift for brand-new accounts (given once, through the gift inbox so the rules can check it) */
async function welcomeGift(){
  if(!D.me||D.isAdmin)return;
  try{const s=await get(r(`users/${D.me}/eco/welcome`));if(s.val())return;
    const k='welcome';await set(r(`gifts/${D.me}/${k}`),{from:D.me,kind:'welcome',coins:E('welcomeCoins'),paint:E('welcomePaint'),canvas:E('welcomeCanvas'),wood:E('welcomeWood'),frame:'wood',at:serverTimestamp()});
    await set(r(`users/${D.me}/eco/welcome`),1);
  }catch(e){console.warn('welcome',e)}
}

/* ---------- generic pop-up and sheet ---------- */
function popup(html,btns,opts={}){
  const w=document.createElement('div');w.className='mjwrap'+(opts.sheet?' sheet':'');
  w.innerHTML=`<div class="mjpop${opts.cls?' '+opts.cls:''}">${html}<div class="mjbtns">${(btns||[]).map((b,i)=>`<button data-i="${i}" class="${b.pri?'pri':''}${b.danger?' danger':''}">${esc(b.t)}</button>`).join('')}</div></div>`;
  document.body.appendChild(w);
  const close=()=>{w.remove();if(opts.onClose)opts.onClose()};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){const B=btns[+b.dataset.i],f=B.fn;if(!B.keep)close();if(f)f();return}if(e.target===w&&!opts.modal)close()});
  return {el:w,close};
}
X.popup=popup;
// fill a kept list only when it really changed (redrawing the same pictures makes them blink)
X.fill=(box,html)=>{if(box.__h===html&&box.firstChild)return false;box.innerHTML=html;box.__h=html;return true};
X.openSettings=()=>openSettings();

/* ---------- drawn avatars and banners ---------- */
const AVI=id=>AVATARS2.find(a=>a.id===id),BNI=id=>BANNERS2.find(b=>b.id===id);
X.avatarImg=id=>{const a=AVI(id);return a?svgUrl(a.svg):''};
X.bannerCss=id=>{const b=BNI(id);return b?svgUrl(b.svg):''};
const itemName=it=>ar()?it.ar:it.en;

/* ---------- styles for everything new ---------- */
const css=document.createElement('style');css.textContent=`
.mjwrap{position:fixed;inset:0;z-index:300;background:rgba(10,12,20,.5);display:grid;place-items:center;padding:16px}
.mjwrap.sheet{place-items:end center;padding:0}
.mjpop{background:var(--bg,#fff);color:var(--ink,#16171b);border-radius:24px;padding:20px 18px 16px;width:min(440px,100%);max-height:88dvh;overflow:auto;text-align:center;display:grid;gap:10px;box-shadow:0 12px 40px rgba(0,0,0,.3)}
.mjwrap.sheet .mjpop{border-radius:24px 24px 0 0;text-align:start}
.mjpop h2{margin:0;font-size:20px}.mjpop p{margin:0}
.mjpop-ic{font-size:44px;line-height:1}.mjbig{font-size:19px;font-weight:700}.mjnote{color:var(--mute);font-style:italic}
.mjbtns{display:flex;gap:8px;margin-top:6px}.mjbtns button{flex:1}
.mjbtns:empty{display:none}
.mjpage{position:fixed;inset:0;z-index:150;background:var(--bg,#fff);overflow:auto;-webkit-overflow-scrolling:touch}
.mjpage .scr{gap:12px}
.mjhead{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:0;z-index:30;background:var(--bg,#fff);margin:-14px -16px 0;padding:10px 16px 8px;box-shadow:0 1px 0 var(--line,#e6e7eb)}
.mstick{position:sticky;top:var(--mjh,60px);z-index:25;background:var(--bg,#fff);margin:0 -16px;padding:6px 16px 8px;display:grid;gap:8px;box-shadow:0 1px 0 var(--line,#e6e7eb)}
.mjhead h1{font-size:20px;margin:0;flex:1;text-align:center}
.mjtabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.mjtabs button{flex:none;min-height:36px;padding:0 13px;border-radius:12px;background:var(--panel);border:0;font-size:14px}
.mjtabs button.on{background:var(--blue);color:#fff}
.mjwal{color:#1b1d24;display:flex;justify-content:space-around;background:#fff8e6;border:1px solid #f4dfae;border-radius:14px;padding:7px;font-size:15px}
.mjwal span{display:inline-flex;gap:4px;align-items:center}
.mjgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mjgrid.g4{grid-template-columns:repeat(4,1fr)}
.mjit{position:relative;border:1px solid var(--line);border-radius:14px;padding:8px 4px;text-align:center;background:var(--bg,#fff);min-height:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:400;color:inherit}
.mjit .nm{font-weight:700;font-size:12px;line-height:1.2}
.mjit.mjlk>.pv{filter:grayscale(.85);opacity:.5}
.mjit.mp{color:#1b1d24;border:2px solid #ffd34d;background:#fff8e1}
.tg{font-size:11px;font-weight:700;border-radius:7px;padding:2px 6px}
.tg.own{background:#e2f7e6;color:#1f7a35}.tg.buy{background:#fff2c2;color:#7a5600}.tg.tlk{background:#eceef3;color:#777}.tg.new{background:#ff4d7a;color:#fff;position:absolute;top:5px;inset-inline-start:5px}
.pv{color:#1b1d24;width:64px;height:64px;border-radius:50%;background:#fff center/cover no-repeat;box-shadow:0 0 0 1px var(--line)}
.pv.sq{border-radius:10px}.pv.fr{color:#1b1d24;width:56px;height:56px;border-radius:0;box-shadow:none;background:linear-gradient(#bfe3ff 60%,#7cc36b 60%);box-sizing:border-box}
.pv.bgp{border-radius:10px;width:58px;height:66px;overflow:hidden}.pv.bgp::before{content:"";display:block;height:16px;background:linear-gradient(90deg,#3a55d0,#7fc8ff)}
.pv.dot{width:38px;height:38px}
.mjrow{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:14px;padding:10px}
.mjrow .grow{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.mjrow small{display:block;color:var(--mute)}
.mjsec{font-weight:800;font-size:15px;margin:6px 0 0;display:flex;align-items:center;gap:6px}
.mjsub{color:var(--mute);font-size:13px;margin:0}
.qbtns{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.qbtns button{min-height:34px;padding:0 12px}
.stepper{display:flex;align-items:center;justify-content:center;gap:14px}.stepper b{font-size:28px;min-width:3ch;text-align:center}.stepper button{width:52px;font-size:24px}
.help{width:26px;height:26px;min-height:0;padding:0;border-radius:50%;font-weight:800;font-size:14px;background:#eef3ff;color:var(--blue);border:0;flex:none}
.tour{position:fixed;inset:0;z-index:400;pointer-events:auto}
.tour .hole{position:absolute;border-radius:16px;box-shadow:0 0 0 9999px rgba(10,12,20,.62);transition:all .25s}
.tour .tip{position:absolute;left:16px;right:16px;background:#fff;color:#16171b;border-radius:18px;padding:14px;display:grid;gap:8px;box-shadow:0 8px 30px rgba(0,0,0,.3)}
.tour .tip .row{display:flex;justify-content:space-between;gap:8px;align-items:center}
.road .tcard{color:#1b1d24;border:2px solid #f2b233;background:#fff8e1;border-radius:16px;padding:12px;display:grid;gap:4px}
.road .tcard.done{color:#1b1d24;border-color:#bfe9cd;background:#f1fbf3}.road .tcard.lockd{border-color:var(--line);background:var(--panel);color:var(--ink)}.road .tcard.lockd small,.road .tcard.lockd span{opacity:.9}
.road .lrow{display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-inline-start:3px solid var(--line);margin-inline-start:12px}
.road .lrow .nd{width:24px;height:24px;border-radius:50%;background:var(--panel);display:grid;place-items:center;font-size:11px;flex:none;margin-inline-start:-19px}
.road .lrow.done{opacity:.6;border-color:#3cc15a}.road .lrow.done .nd{background:#3cc15a;color:#fff}
.road .lrow.now{color:#1b1d24;background:#e6ecff;border-radius:12px;border-color:var(--blue)}.road .lrow.now .nd{background:var(--blue);color:#fff}
.road .lrow.ttl{color:#1b1d24;background:#fff8e1;border-radius:12px;border-color:#f2b233}
.mpcard{position:relative;border-radius:20px;padding:16px 12px;text-align:center;overflow:hidden;color:#fff;background:radial-gradient(circle at 50% 30%,#4b2d8a,#24164d 55%,#140b2e);border:3px solid #ffd34d;box-shadow:0 0 18px #ffcf3a88}
.mpcard .gl{font-size:26px;font-weight:900;color:#ffe066;text-shadow:0 0 8px #ffd34d,0 0 18px #ffb300;animation:shim 2.4s ease-in-out infinite}
@keyframes shim{50%{text-shadow:0 0 14px #fff6b0,0 0 26px #ffb300}}
.mpcard .bar{height:9px;background:#ffffff22;border-radius:6px;overflow:hidden}.mpcard .bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd34d,#fff4b0)}
.glowname{color:#d99a00;font-weight:800;text-shadow:0 0 6px #ffd34d,0 0 12px #ffd34d;animation:shim 2.4s ease-in-out infinite}
.mjbtnrow{display:flex;gap:8px}.mjbtnrow>*{flex:1}
.warnbox{background:#fff8e1;border:1px solid #ffd98a;border-radius:14px;padding:10px;font-size:13px;color:#5a4300;text-align:start}
.mjinput{width:100%}
.adminchip{background:#7c3aed;color:#fff;font-size:11px;font-weight:800;border-radius:7px;padding:2px 7px;vertical-align:middle}
`;document.head.appendChild(css);

/* ---------- my own full-screen pages ---------- */
function page(id,title,bodyHtml,{onBack}={}){
  let el=$(id);
  if(!el){el=document.createElement('section');el.id=id;el.className='mjpage';el.hidden=true;document.body.appendChild(el)}
  if(el.hidden&&el!==document.body.lastElementChild)document.body.appendChild(el); // a newly opened page always goes on top
  const keep={};if(el.dataset.nu===(D.me||''))el.querySelectorAll('[data-keep]').forEach(k=>{if(k.firstElementChild&&!k.querySelector(':scope>[data-ph]'))keep[k.dataset.keep]={n:[...k.childNodes],h:k.__h}}); // lists that load a moment later keep what they showed before, so the page doesn't blink
  el.dataset.nu=D.me||'';
  const wasOpen=!el.hidden,[y1,y2]=wasOpen?X.scrollOf(el):[0,0];el.__b=title+'|'+bodyHtml;
  el.innerHTML=`<div class="scr"><div class="mjhead"><button class="mini" data-mjback>‹ ${esc(T('back')||tx('Back','رجوع'))}</button><h1>${esc(title)}</h1><span style="width:64px"></span></div>${bodyHtml}</div>`;
  el.querySelectorAll('[data-keep]').forEach(k=>{const o=keep[k.dataset.keep];if(o){k.replaceChildren(...o.n);k.__h=o.h}});
  el.hidden=false;if(y1)el.scrollTop=y1;else if(!wasOpen&&el.__sc&&el.__sc[0])el.scrollTop=0;if(y2)el.firstElementChild.scrollTop=y2;el.__sc=[y1,y2]; // only when needed: asking for or setting the scroll makes the phone lay the whole page out at once
  el.querySelector('[data-mjback]').onclick=()=>{el.hidden=true;openRefreshers.delete(id);if(onBack)onBack()};
  return el;
}
// where a page is scrolled to, remembered while it scrolls
document.addEventListener('scroll',e=>{const t=e.target,p=t&&t.closest&&t.closest('.mjpage');if(!p)return;const s=p.__sc=p.__sc||[0,0];if(t===p)s[0]=t.scrollTop;else if(t===p.firstElementChild)s[1]=t.scrollTop},{capture:true,passive:true});
X.scrollOf=el=>el.__sc?[...el.__sc]:[0,0];
// the page already shows exactly this: nothing to rebuild (a tap inside it always allows a rebuild)
document.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('.mjpage');if(p)p.__b=''},true);
X.samePage=(id,title,bodyHtml)=>{const el=$(id);return el&&!el.hidden&&el.dataset.nu===D.me&&el.__b===title+'|'+bodyHtml?el:null};
const closeMj=id=>{const el=$(id);if(el){el.hidden=true;openRefreshers.delete(id)}};

/* ---------- main menu: title badge, banner, background, daily reward, buttons ---------- */
let menuWired=false;
function wireMenu(){
  if(menuWired)return;menuWired=true;
  const swap=id=>{const el=$(id);if(!el)return null;const n=el.cloneNode(true);el.replaceWith(n);return n};
  const lv=swap('lvlcard');if(lv)lv.onclick=e=>{e.stopPropagation();openRoad()};
  $('myProfBtn').onclick=()=>D.openProfile(D.me,D.acct.name);
  $('pcard').addEventListener('click',e=>{if(e.target.closest('#lvlcard,#myProfBtn,#meAv'))return;D.openProfile(D.me,D.acct.name)});
  $('shopBtn').onclick=()=>openShop();
  $('artBar').onclick=()=>X.openExpress&&X.openExpress();
  $('dailyClaim').onclick=claimDaily;
  $('rulesBtn').onclick=()=>openHowTo();
  $('setBtn').onclick=()=>openSettings();
}
/* background "Pattern of my banner": the player's banner, small and repeated, behind their profile and main menu */
const BPC={}; // banner -> its small tile (made once)
function banTile(bn){
  if(!bn||!bn.t)return Promise.resolve('');const k=JSON.stringify([bn.t,bn.id,bn.pid,bn.uid,bn.k]);
  return BPC[k]||(BPC[k]=(async()=>{
    const p=document.createElement('div');await D.paintBanner(p,document.createElement('span'),bn);
    const bi=p.style.backgroundImage||'',u=(/^url\(["']?(.*?)["']?\)$/.exec(bi)||[])[1];
    if(!u)return bi&&bi!=='none'?bi:p.style.background&&!/blue2/.test(p.style.background)?p.style.background:''; // plain colour banners
    try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});
      const N=240,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),w=im.naturalWidth||N,h=im.naturalHeight||N,s=Math.min(w,h);
      x.fillStyle='#fff';x.fillRect(0,0,N,N);x.drawImage(im,(w-s)/2,(h-s)/2,s,s,0,0,N,N);return `url("${c.toDataURL('image/jpeg',.86)}")`}catch(e){return bi}
  })().then(v=>{if(!v)delete BPC[k];return v},()=>{delete BPC[k];return ''}))}
async function banPat(el,bn){ // true when the pattern is on
  const n=el._bp=(el._bp||0)+1,t=await banTile(bn);if(el._bp!==n)return false;
  el.classList.toggle('bpat',!!t);if(t)el.style.setProperty('--bp',t);else el.style.removeProperty('--bp');return !!t}
const banPatOff=el=>{el._bp=(el._bp||0)+1;el.classList.remove('bpat');el.style.removeProperty('--bp')};
Object.assign(X,{banTile,banPat,banPatOff});
/* the same pattern behind every other page of mine (not the game, the drawing pages, admin pages or somebody else's profile) */
function allPat(on){const v=on?$('home').style.getPropertyValue('--bp'):'';document.body.classList.toggle('mybp',!!v);if(v)document.documentElement.style.setProperty('--mbp',v);else document.documentElement.style.removeProperty('--mbp')}
{const c=document.createElement('style');c.textContent=`.bpat{background-color:#fff!important;background-image:linear-gradient(rgba(255,255,255,.48),rgba(255,255,255,.48)),var(--bp)!important;background-size:auto,118px 118px!important;background-repeat:repeat!important;background-position:0 0!important}
#home.bpat .mfoot,#home.bpat .mfoot button,#home.bpat #homeVer{color:#1d1b2e!important;opacity:1}#home.bpat .mfoot button,#home.bpat #homeVer{background:rgba(255,255,255,.86);border-radius:12px;padding:3px 10px}#home.bpat #homeVer{width:max-content;margin-inline:auto}
#home .pcard #lvxp{color:#fff!important;text-shadow:0 1px 3px #000a}
#prPg2.bpat .mjpname,#prPg2.bpat .plvl,#prPg2.bpat .admwh,#prPg2.bpat .admfoot{color:#16171b;text-shadow:0 0 3px #fff,0 0 5px #fff,0 0 8px #fff,0 0 12px #fff}#prPg2.bpat .tpill,#prPg2.bpat .adminb{text-shadow:none}
#prPg2.bpat{--bcard:rgba(255,255,255,.9)}#prPg2.bpat.bdk{--bcard:rgba(28,25,46,.82)}
#prPg2.bpat .mjstats.thin{background:var(--bcard)!important}#prPg2.bpat .mjstats.thin>div{background:none!important}
#prPg2.bpat .mywal,#prPg2.bpat .pbio,#prPg2.bpat .swlab,#prPg2.bpat .prbody>.mjsub,#prPg2.bpat .scr>.mjsub,#prPg2.bpat .mjgrid>.mjsub{background:rgba(255,255,255,.9);border-radius:16px;padding:7px 12px}#prPg2.bpat .pbio{background:var(--bcard)}#prPg2.bpat .swlab{padding:5px 14px;color:#16171b}
#prPg2.bpat .prbtns .big:not(.pri){background:#fff!important}
body.mybp :is(.mjpage:not(#prPg2,.admpg,.exl2,.exs2),#friendsPg,#inboxPg,#dmPg,#lbPg),body.mybp:has(#lobby:not([hidden])){background-color:#fff!important;background-image:linear-gradient(rgba(255,255,255,.48),rgba(255,255,255,.48)),var(--mbp)!important;background-size:auto,118px 118px!important;background-repeat:repeat!important;background-position:0 0!important}
body.mybp:has(#lobby:not([hidden])){min-height:100vh}body.mybp #lobby:not([hidden]),body.mybp #lobby:not([hidden])::before{background:none!important}
body.mybp .rmph,body.mybp .rmpl{background:var(--rc)}body.mybp .rmph{margin:0;padding:10px 14px 4px;border-radius:22px 22px 0 0}body.mybp .rmpl{margin-top:0;padding:20px 8px 12px;border-radius:0 0 22px 22px}
body.mybp :is(.mshead,.s2hd,.flhd,.chhd,.rmtop)>:is(h1,b),body.mybp #lobby h1{color:#1d1b2e!important;text-shadow:0 0 3px #fff,0 0 5px #fff,0 0 8px #fff,0 0 12px #fff,0 0 16px #fff}
body.mybp :is(.alsec,.stsec,.stver,.fcsec,.fcon>p,.chnone,.mosub,.s2link,.s2none,.molist>.mjsub,.road>.mjsub,.mjpage:not(#prPg2,.admpg,.exl2,.exs2)>.scr>.mjsub,.mjpage:not(#prPg2,.admpg)>.scr>.mjsec){background:rgba(255,255,255,.92)!important;border-radius:14px;padding:5px 12px!important;width:fit-content;max-width:100%;box-sizing:border-box;color:#4d4a66}
body.mybp :is(.chnone,.molist>.mjsub,.stver,.fcon>p){margin-inline:auto}
body.mybp #workPg .mjrow{background:rgba(255,255,255,.94);color:#1d1b2e;opacity:1!important}body.mybp #workPg .mjrow b{color:#1d1b2e}body.mybp #workPg .mjrow.off>*{opacity:.55}body.mybp .podium{color:#1d1b2e;background:rgba(255,255,255,.92);border-radius:22px;padding:14px 10px 0}
body.mybp .dmhead{background:var(--bg,#fff);border-radius:18px;padding:6px 8px}body.mybp .dmwrap>.note:not(:empty){background:rgba(255,255,255,.92);color:#4d4a66;border-radius:14px;padding:4px 12px;width:fit-content;margin-inline:auto}
body.mybp #privPg>.scr>div:not(.mjhead){color:#1d1b2e;background:rgba(255,255,255,.94);border-radius:20px;padding:14px 16px;margin-top:12px}
body.mybp .fcon:has([data-fco]){background:rgba(255,255,255,.92);border-radius:20px;padding:10px}`;document.head.appendChild(c)}
function applyMenuLook(){
  if(!D.acct)return;
  const l=lvl();$('mTitleN').textContent=D.isAdmin?'Admin':D.titleOf(l);
  const bg=BGS.find(b=>b.id===S.prof.bg)||BGS[0];
  const home=$('home');if(S.prof.bg==='banner')banPat(home,S.prof.bn).then(on=>allPat(on&&S.prof.bg==='banner'));else{banPatOff(home);allPat(false)}home.style.background=bg.id==='white'?'':bg.css;home.classList.toggle('darkbg',DARK_BG.has(bg.id));
  D.paintBanner&&D.paintBanner($('pcBan'),document.createElement('span'),S.prof.bn).catch(()=>{});
}
X.onHome=()=>{if(D.acct){wireMenu();applyMenuLook();paintWallet();renderDaily()}};
function renderDaily(){
  const b=$('dailyBar');if(!b||!D.acct)return;
  b.hidden=D.isAdmin||(S.eco.daily|0)===D.dayId();
  const dbl=lvl()>=90?2:1,t=b.querySelector('b');if(t&&!t.dataset.r){t.dataset.r=1;t.insertAdjacentHTML('afterend',`<small data-dr style="display:block;font-weight:700;opacity:.8"></small>`)}
  const dr=b.querySelector('[data-dr]');if(dr)dr.textContent=`🪙 +${E('dailyCoins')*dbl}  ·  🖼️ +${dbl}`;
}
async function claimDaily(){
  if((S.eco.daily|0)===D.dayId())return;
  const dbl=lvl()>=90?2:1,c=E('dailyCoins')*dbl,cv=1*dbl;
  try{const ok=await eco({[`users/${D.me}/eco/daily`]:D.dayId()},{coinsDelta:c,sup:{canvas:cv}});
    if(ok){D.confetti();
      popup(`<div class="mjpop-ic">🎁</div><h2>${esc(tx('Daily reward!','الهدية اليومية!'))}</h2><p class="mjbig">🪙 +${c}  ·  🖼️ +${cv}</p>${dbl>1?`<p>👑 ${esc(tx('Royal double! Your title doubles it.','دبل الملوك! لقبك يضاعفها.'))}</p>`:''}<p class="mjsub">${esc(tx('Come back tomorrow for another one!','ارجع باجر عشان تاخذ وحدة ثانية!'))}</p>`,[{t:tx('Yay!','حلو!'),pri:1}]);}}
  catch(e){D.wErr(e)}
}

/* ---------- Level road: titles & perks first, then every level ---------- */
const PERKS=[
 {lv:10,id:'name',en:'Name untitled paintings',ar:'تسمية اللوحات بدون اسم'},
 {lv:20,id:'gift',en:'Gifting: send coins and supplies',ar:'الإهداء: أرسل كوينز وأدوات'},
 {lv:30,id:'spot',en:'Spotlight: pin a painting at the top of the Museum for a day',ar:'الأضواء: ثبّت لوحة أول المتحف ليوم'},
 {lv:40,id:'rename',en:'Rename any painting you own',ar:'غيّر اسم أي لوحة تملكها'},
 {lv:50,id:'clear',en:'Clearance: sell below the last price',ar:'تصفية: بيع بأقل من آخر سعر'},
 {lv:60,id:'unforge',en:'Unforgeable: nobody can forge your paintings',ar:'ما ينزوّر: محد يقدر يزوّر لوحاتك'},
 {lv:70,id:'forge',en:'Forge: put your name on a painting you bought',ar:'تزوير: حط اسمك على لوحة شريتها'},
 {lv:80,id:'paint',en:'Paint over a painting',ar:'ارسم فوق لوحة'},
 {lv:90,id:'double',en:'Double daily reward',ar:'هدية يومية دبل'},
 {lv:100,id:'mp',en:'Masterpiece name value + glowing name',ar:'قيمة اسم التحفة + اسم يلمع'},
];
X.PERKS=PERKS;
function unlocksAt(l){
  const out=[];
  if(l>1)out.push('🪙 '+(E('levelUpCoins')*l)+(l%10===0?' + '+E('titleCoins'):''));
  if(l%2===0&&E('showroomStart')+l/2<=E('showroomMax'))out.push(tx('+1 Showroom slot','+1 خانة بالمعرض'));
  for(const f of FRAMES2)if(f.lv===l&&!f.event)out.push('🖼 '+frameName(f)+' '+tx('frame','برواز'));
  for(const a of AVATARS2)if(a.lv===l)out.push('🙂 '+itemName(a)+' '+tx('avatar','أفاتار'));
  for(const b of BANNERS2)if(b.lv===l)out.push('🏞 '+itemName(b)+' '+tx('banner','بنر'));
  for(const b of BGS)if(b.lv===l)out.push('🎨 '+itemName(b)+' '+tx('background','خلفية'));
  for(const c of CCS)if(c.lv===l)out.push('✍️ '+itemName(c)+' '+tx('credit colour','لون التوقيع'));
  return out;
}
function openRoad(tab){
  tab=tab||'titles';const l=lvl();
  let body=`<div class="mjtabs"><button data-rt="titles" class="${tab==='titles'?'on':''}">${esc(tx('Titles & perks','الألقاب والمزايا'))}</button><button data-rt="levels" class="${tab==='levels'?'on':''}">${esc(tx('Levels','المستويات'))}</button></div><div class="road">`;
  if(tab==='titles'){
    body+=`<p class="mjsub">${esc(tx('Every new title unlocks a perk you keep forever.','كل لقب جديد يفتح لك ميزة تبقى معك.'))}</p>`;
    for(let t=0;t<=10;t++){const L0=t===0?1:t*10,p=PERKS.find(x=>x.lv===L0);
      const st=l>=L0?'done':(Math.floor(l/10)+1===t?'':'lockd');
      body+=`<div class="tcard ${st}"><b>${l>=L0?'✅':'🔒'} ${esc(D.titleOf(L0))} · ${esc(tx('Level','مستوى'))} ${L0}</b><small>${esc(D.descOf(L0))}</small>${p?`<span>⭐ ${esc(ar()?p.ar:p.en)}</span>`:''}${t>0?`<small>🎁 ${esc(unlocksAt(L0).join(' · '))}</small>`:''}</div>`}
  }else{
    for(let L0=1;L0<=100;L0++){const u=unlocksAt(L0);const cls=L0<l?'done':L0===l?'now':L0%10===0?'ttl':'';
      body+=`<div class="lrow ${cls}" ${L0===l?'id="roadNow"':''}><span class="nd">${L0<l?'✓':L0===l?'●':L0%10===0?'🏅':'🔒'}</span><div><b>${esc(tx('Level','مستوى'))} ${L0}${L0%10===0?' · '+esc(D.titleOf(L0)):''}</b>${L0===l?' <small>· '+esc(tx('You are here','إنت هني'))+'</small>':''}<br><small>${esc(u.join(' · ')||'—')}</small></div></div>`}
  }
  body+='</div>';
  const el=page('roadPg','🗺️ '+tx('Level road','طريق المستويات'),body);
  el.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>openRoad(b.dataset.rt));
  if(tab==='levels')setTimeout(()=>{const n=$('roadNow');if(n)n.scrollIntoView({block:'center'})},50);
}
X.openRoad=openRoad;

/* ---------- Shop: Frames, Avatars, Banners, Backgrounds, Colours, Supplies ---------- */
const walletHtml=()=>`<div class="mjwal"><span>${D.COIN}<b data-coins>${D.isAdmin?'∞':fmt(D.myCoins)}</b></span><span>🎨<b data-sup="paint">${D.isAdmin?'∞':fmt(S.sup.paint)}</b></span><span>🖼️<b data-sup="canvas">${D.isAdmin?'∞':fmt(S.sup.canvas)}</b></span><span>🪵<b data-sup="wood">${D.isAdmin?'∞':fmt(S.sup.wood)}</b></span></div>`;
const tagFor=(st,item)=>st==='own'?`<span class="tg own">✓ ${esc(tx('Owned','عندك'))}</span>`:st==='free'?`<span class="tg own">✓ ${esc(tx('Free','مجاني'))}</span>`
  :st==='buy'?`<span class="tg buy">🪙 ${fmt(item.price)}</span>`:st==='event'?`<span class="tg tlk">🌙</span>`:`<span class="tg tlk">🔒 ${esc(tx('Lv','مستوى'))} ${item.lv}</span>`;
let shopTab='frames',ccPick=null;
const AVF_N={bronze:['Bronze','برونزي'],silver:['Silver','فضي'],gold:['Gold','ذهبي'],rainbow:['Rainbow','قوس قزح'],neon:['Neon','نيون'],fire:['Fire','نار'],stars:['Stars','نجوم'],ice:['Ice','ثلج']};
function openShop(tab){
  try{localStorage.setItem(`dg_shoplv_${D.me}`,String(lvl()))}catch(e){}X.redBadges&&X.redBadges();
  if(tab)shopTab=tab;
  const tabs=[['frames',tx('Frames','براويز')],['avatars',tx('Avatars','أفاتار')],['banners',tx('Banners','بنرات')],['bgs',tx('Backgrounds','خلفيات')],['colours',tx('Colours','ألوان')],['supplies',tx('Supplies','أدوات')]];
  let body=walletHtml()+`<div class="mjtabs">${tabs.map(([k,n])=>`<button data-st="${k}" class="${shopTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>`;
  if(shopTab==='frames'){
    body+=`<p class="mjsub">${esc(tx('Buy with coins, or craft in the Workshop. You can own many of the same frame.','اشترِ بالكوينز، أو اصنعها في الورشة. تقدر تملك أكثر من برواز من نفس النوع.'))}</p><div class="mjgrid">`;
    for(const f of FRAMES2){if(f.event&&!eventOn(f.event)&&!D.isAdmin)continue;const st=f.titleOnly?(lvl()>=100||D.isAdmin?'own':'lock'):unlockState(f,'fr');const n=S.frames[f.id]|0;
      body+=`<button class="mjit ${st==='lock'||st==='event'?'mjlk':''}" data-fr="${f.id}"><span class="pv fr" style="${f.css}"></span><span class="nm">${esc(frameName(f))}</span>${
        st==='lock'?tagFor('lock',f):f.titleOnly?`<span class="tg own">👑</span>`:f.craftOnly?`<span class="tg tlk">🔨 ${esc(tx('Craft only','صنع فقط'))}</span>`:`<span class="tg buy">🪙 ${fmt(f.price)}</span>`}${n?`<small>×${n}</small>`:''}</button>`}
    body+='</div>';
  }else if(shopTab==='avatars'||shopTab==='banners'){
    const list=shopTab==='avatars'?AVATARS2:BANNERS2,kind=shopTab==='avatars'?'av2':'bn2';
    body+=`<p class="mjsub">${esc(shopTab==='avatars'?tx('Title avatars unlock for free with each title.','أفاتار الألقاب تنفتح مجانًا مع كل لقب.'):tx('Banners are square, like paintings.','البنرات مربعة مثل اللوحات.'))}</p><div class="mjgrid">`;
    for(const it of list){if(it.excl)continue;if(it.event&&!eventOn(it.event)&&!isOwned(kind,it.id)&&!D.isAdmin)continue;const st=unlockState(it,kind);
      body+=`<button class="mjit ${st==='lock'||st==='event'?'mjlk':''}" data-it="${it.id}" data-kind="${kind}"><span class="pv ${kind==='bn2'?'sq':''}" style="background-image:${svgUrl(it.svg)}"></span><span class="nm">${esc(itemName(it))}</span>${tagFor(st,it)}</button>`}
    body+='</div>';
    if(shopTab==='avatars'){ // rings around your avatar
      body+=`<div class="mjsec">⭕ ${esc(tx('Avatar frames','براويز الأفاتار'))}</div><p class="mjsub">${esc(tx('A ring around your avatar. Buy once, yours forever.','حلقة حول الأفاتار. اشترِ مرة وتصير لك للأبد.'))}</p><div class="mjgrid">`;
      for(const f of D.FRAMES){if(f.id==='none')continue;const own=D.isAdmin||D.ownedItem('fr',f),lk=!own&&f.lv&&lvl()<f.lv;
        body+=`<button class="mjit ${lk?'mjlk':''}" data-avf="${f.id}"><span class="av frprev fr-${f.id}" style="width:52px;height:52px;background:#e8ecf6;color:#5b5f6b;font-weight:900;display:grid;place-items:center;border-radius:50%">${esc((D.acct.name||'?')[0].toUpperCase())}</span><span class="nm">${esc(AVF_N[f.id]?AVF_N[f.id][ar()?1:0]:f.id)}</span>${own?`<span class="tg own">✓ ${esc(tx('Owned','عندك'))}</span>`:lk?`<span class="tg tlk">🔒 ${esc(tx('Lv','مستوى'))} ${f.lv}</span>`:`<span class="tg buy">🪙 ${fmt(f.price)}</span>`}</button>`}
      body+='</div>';
    }
  }else if(shopTab==='bgs'){
    body+=`<p class="mjsub">${esc(tx('Shows on your profile and the main menu.','تطلع في ملفك وفي القائمة الرئيسية.'))}</p><div class="mjgrid">`;
    for(const it of BGS){const st=unlockState(it,'bg');
      body+=`<button class="mjit ${st==='lock'?'mjlk':''}" data-it="${it.id}" data-kind="bg"><span class="pv bgp" style="background:${it.css}"></span><span class="nm">${esc(itemName(it))}</span>${tagFor(st,it)}${S.prof.bg===it.id||(!S.prof.bg&&it.id==='white')?`<small>✓ ${esc(tx('Using','مستخدمة'))}</small>`:''}</button>`}
    body+='</div>';
  }else if(shopTab==='colours'){
    const pick=CCS.find(c=>c.id===(ccPick||S.prof.cc))||CCS[0],l=lvl();
    body+=`<div class="mpcard"><div style="font-size:12px;font-weight:800;color:#3a2600;background:linear-gradient(90deg,#b8860b,#ffd700,#fff4b0,#ffd700,#b8860b);display:inline-block;border-radius:20px;padding:3px 12px">👑 ${esc(tx('RAREST IN THE GAME','الأندر في اللعبة'))}</div>
      <div class="gl">${esc(tx('by','بريشة'))} ${esc(D.acct.name)}</div><b style="color:#ffe9a0">${esc(tx('Masterpiece Glow','توهّج التحفة'))}</b>
      <p style="color:#e9e2ff;font-size:13px">${esc(tx("Only legends who reach Masterpiece (level 100) get this. Your name shines gold on every painting you ever made, and everyone sees it. It can't be bought. It can only be earned.",'بس الأساطير اللي يوصلون تحفة فنية (مستوى ١٠٠) ياخذونه. اسمك يلمع ذهبي على كل لوحة رسمتها، والكل يشوفه. ما ينشرى… ينكسب بس.'))}</p>
      ${l>=100||D.isAdmin?`<b style="color:#bff5c9">✓ ${esc(tx('Yours','لك'))}</b>`:`<small>🔒 ${esc(tx('Your road','طريقك'))}: ${esc(tx('Level','مستوى'))} ${l} / 100</small><div class="bar"><i style="width:${l}%"></i></div><button class="pri" data-road style="background:linear-gradient(90deg,#ffd34d,#fff4b0);color:#3a2600;border:0">🗺️ ${esc(tx('See how to get there','شوف الطريق'))}</button>`}</div>
      <div class="mjrow" style="flex-direction:column;text-align:center"><small>${esc(tx('Preview: how it looks on paintings you bought','معاينة: كيف يطلع على اللوحات اللي شريتها'))}</small><span class="pv fr" style="width:120px;height:86px;border:6px solid #d4a017"></span><b style="font-size:19px;${ccStyle(pick.id)}">${esc(tx('by','بريشة'))} Ali</b></div>
      <p class="mjsub">${esc(tx('Tap a colour to preview it. Credit colours change the "by" name on paintings you bought.','اضغط لون عشان تشوفه. ألوان التوقيع تغيّر اسم الرسّام على اللوحات اللي شريتها.'))}</p><div class="mjgrid g4">`;
    for(const it of CCS){const st=unlockState(it,'cc');
      body+=`<button class="mjit ${st==='lock'?'mjlk':''}" data-it="${it.id}" data-kind="cc"><span class="pv dot" style="background:${it.css}"></span><span class="nm">${esc(itemName(it))}</span>${tagFor(st,it)}</button>`}
    body+=`<button class="mjit mp" data-mpswatch><span class="pv dot" style="background:radial-gradient(#fff4b0,#ffd34d 60%,#ffb300);box-shadow:0 0 8px #ffd34d"></span><span class="nm">${esc(tx('Masterpiece','التحفة'))}</span><span class="tg tlk">🔒 100</span></button></div>`;
  }else{
    body+=`<p class="mjsub">${esc(tx('Buy supplies with coins. Selling them back is in the Workshop.','اشترِ أدوات بالكوينز. البيع في الورشة.'))}</p>`;
    for(const [k,e,en,a] of [['paint','🎨','Paint','صبغ'],['canvas','🖼️','Canvas','كانفس'],['wood','🪵','Wood','خشب']])
      body+=`<div class="mjrow"><span style="font-size:28px">${e}</span><div class="grow"><b>${esc(tx(en,a))}</b><small>${esc(tx('You have','عندك'))} ${D.isAdmin?'∞':fmt(S.sup[k])}</small></div><button class="pri" data-buysup="${k}">🪙 ${E('buy'+en)}</button></div>`;
    body+=`<div class="mjrow spk" style="background:#fff8e1;border-color:#ffd98a"><span style="font-size:28px">📦</span><div class="grow"><b>${esc(tx('Starter pack','باقة البداية'))}</b><small>${esc(tx('10 paint + 5 canvas + 10 wood','١٠ صبغ + ٥ كانفس + ١٠ خشب'))}</small></div><button class="pri" data-pack>🪙 ${E('starterPack')}</button></div>`;
  }
  const el=page('shopPg','🛍️ '+tx('Shop','المتجر'),body);openRefreshers.set('shopPg',()=>openShop());
  el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.st;openShop()});
  el.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>shopFrame(FR(b.dataset.fr)));
  el.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>shopItem(b.dataset.kind,b.dataset.it));
  el.querySelectorAll('[data-avf]').forEach(b=>b.onclick=async()=>{const f=D.FRAMES.find(x=>x.id===b.dataset.avf);if(!f)return;
    if(D.isAdmin||D.ownedItem('fr',f)){try{const av=(await get(r('avatars/'+D.me))).val()||{};await set(r('avatars/'+D.me),{...av,f:f.id});D.avRefresh(D.me);D.toast('✓ '+tx('Frame on','تم لبس البرواز'))}catch(e){D.wErr(e)}return}
    if(f.lv&&lvl()<f.lv){D.toast(tx(`Unlocks at level ${f.lv}`,`ينفتح بمستوى ${f.lv}`),true);return}
    D.buyItem('fr',f);setTimeout(()=>openShop(),1500)});
  el.querySelectorAll('[data-buysup]').forEach(b=>b.onclick=()=>supplySheet(b.dataset.buysup,'buy'));
  const pk=el.querySelector('[data-pack]');if(pk)pk.onclick=buyPack;
  const rd=el.querySelector('[data-road]');if(rd)rd.onclick=()=>{closeMj('shopPg');openRoad('titles')};
  const ms=el.querySelector('[data-mpswatch]');if(ms)ms.onclick=()=>el.querySelector('.mpcard').scrollIntoView({behavior:'smooth'});
}
X.openShop=openShop;
function needMsg(item){popup(`<div class="mjpop-ic">🔒</div><h2>${esc(itemName(item))}</h2><p>${esc(lockText(item))}</p>`,[{t:tx('OK','تمام'),pri:1},{t:'🗺️ '+tx('Level road','طريق المستويات'),fn:()=>openRoad('levels')}])}
// a frame shown around a small example painting, plus what owning it gives you
const SAMPLE_ART=`url('data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='#cfe8ff'/><circle cx='74' cy='26' r='12' fill='#ffcf33'/><path d='M0 72l26-26 22 22 14-14 38 38v8H0z' fill='#40c37a'/><path d='M0 84c20-6 40-6 60 0s30 6 40 2v14H0z' fill='#2f9e44'/></svg>").replace(/'/g,'%27')}')`;
function framePreview(f,size=150){return `<div style="display:flex;justify-content:center;margin:4px 0 8px"><span style="display:block;box-sizing:border-box;width:${size}px;height:${size}px;background:${SAMPLE_ART} center/cover;${f.css}"></span></div>`}
function frameWhy(f){
  const fv=f.price||Math.round((f.wood*E('buyWood')+f.paint*E('buyPaint'))/0.75),sv=f.wood*E('sellWood')+f.paint*E('sellPaint'),bw=Math.floor((f.wood||0)/2);
  const cost=f.titleOnly?tx('Reward for level 100','جائزة مستوى ١٠٠'):f.craftOnly?tx(`Craft: 🪵 ${f.wood} + 🎨 ${f.paint}`,`صنع: 🪵 ${f.wood} + 🎨 ${f.paint}`):tx(`Price: 🪙 ${f.price}`,`السعر: 🪙 ${f.price}`)+(f.wood||f.paint?tx(` · or craft: 🪵 ${f.wood} + 🎨 ${f.paint}`,` · أو صنع: 🪵 ${f.wood} + 🎨 ${f.paint}`):'');
  return `<div style="display:grid;gap:6px;font-size:15px;text-align:center"><b>${esc(cost)}</b><div>✨ ${esc(tx(`Effect: makes your painting worth 🪙 ${fv} more`,`التأثير: يخلي لوحتك أغلى بـ 🪙 ${fv}`))}</div>
   <button class="mini" style="justify-self:center" onclick="const d=this.nextElementSibling;d.hidden=!d.hidden;this.textContent=d.hidden?this.dataset.m:this.dataset.l" data-m="${esc(tx('Show more details','عرض تفاصيل أكثر'))}" data-l="${esc(tx('Show less','تفاصيل أقل'))}">${esc(tx('Show more details','عرض تفاصيل أكثر'))}</button>
  <div hidden style="text-align:start;display:grid;gap:6px;font-size:14px;background:var(--panel,#f4f5f9);border-radius:12px;padding:10px">
   <div>🖼️ ${esc(tx('Put it around a painting: when you save in Express your art, or on any painting you own.','حطه حول لوحة: لما تحفظ في عبّر بفنّك، أو على أي لوحة تملكها.'))}</div>
   <div>💰 ${esc(tx(`Makes the painting worth more: buyers pay 🪙 ${fv} extra for the frame, and that money goes to you.`,`يخلي اللوحة أغلى: المشتري يدفع 🪙 ${fv} زيادة على البرواز، والفلوس لك.`))}</div>
   <div>🏛️ ${esc(tx(`Sell to game pays 🪙 ${sv} more with this frame. Break gives back 🪵 ${bw}.`,`البيع للعبة يعطيك 🪙 ${sv} زيادة مع هذا البرواز. والتفكيك يرجّع 🪵 ${bw}.`))}</div>
   <div>🔁 ${esc(tx('One frame per painting. You can own many of the same frame, and take it off to use again.','برواز واحد لكل لوحة. تقدر تملك أكثر من واحد من نفس البرواز، وتشيله وتستخدمه مرة ثانية.'))}</div></div></div>`;
}
X.framePreview=framePreview;
function shopFrame(f){
  if(!f)return;
  if(f.titleOnly){popup(`${framePreview(f)}<h2>${esc(frameName(f))}</h2><p>${esc(tx('A reward for reaching Masterpiece (level 100). It glows and can\'t be bought.','جائزة للي يوصل تحفة فنية (مستوى ١٠٠). يلمع وما ينشرى.'))}</p>${frameWhy(f)}`,[{t:tx('OK','تمام'),pri:1}]);return}
  const st=unlockState(f,'fr');if(st==='lock'||st==='event'){popup(`${framePreview(f)}<h2>${esc(frameName(f))}</h2><p>${esc(lockText(f))}</p>${frameWhy(f)}`,[{t:tx('OK','تمام'),pri:1},{t:'🗺️ '+tx('Level road','طريق المستويات'),fn:()=>openRoad('levels')}]);return}
  const craft=f.wood||f.paint?`<p>🔨 ${esc(tx('Or craft it in the Workshop','أو اصنعه في الورشة'))}: 🪵 ${f.wood} + 🎨 ${f.paint}</p>`:'';
  if(f.craftOnly){popup(`${framePreview(f)}<h2>${esc(frameName(f))}</h2>${frameWhy(f)}`,[{t:tx('Open Workshop','افتح الورشة'),pri:1,fn:openWorkshop},{t:tx('Close','إغلاق')}]);return}
  popup(`${framePreview(f)}<h2>${esc(frameName(f))}</h2><p class="mjsub">${esc(tx('You have','عندك'))}: ${S.frames[f.id]|0}</p>${frameWhy(f)}`,
    [{t:`${tx('Buy','اشترِ')} 🪙 ${f.price}`,pri:1,fn:async()=>{try{if(await eco({[`users/${D.me}/frames/${f.id}`]:(S.frames[f.id]|0)+1,[`users/${D.me}/buyAt`]:serverTimestamp()},{coinsDelta:-f.price}))D.toast('✓ '+frameName(f))}catch(e){D.wErr(e)}}},{t:tx('Close','إغلاق')}]);
}
async function shopItem(kind,id){
  const list=kind==='av2'?AVATARS2:kind==='bn2'?BANNERS2:kind==='bg'?BGS:CCS,it=list.find(x=>x.id===id);if(!it)return;
  if(kind==='cc'){ccPick=id}
  const st=unlockState(it,kind);
  if(st==='lock'||st==='event'){if(kind==='cc')openShop();needMsg(it);return}
  const prev=kind==='av2'?`<span class="pv" style="background-image:${svgUrl(it.svg)};width:110px;height:110px;margin:auto"></span>`:kind==='bn2'?`<span class="pv sq" style="background-image:${svgUrl(it.svg)};width:160px;height:160px;margin:auto"></span>`:kind==='bg'?`<span class="pv bgp" style="background:${it.css};width:110px;height:130px;margin:auto"></span>`:`<b style="font-size:24px;${ccStyle(it.id)}">${esc(tx('by','بريشة'))} ${esc(D.acct.name)}</b>`;
  const use=async()=>{try{
      if(kind==='av2'){const cur=(await D.avLoad(D.me))||{};await set(r('avatars/'+D.me),{...cur,a:'d:'+id});D.avRefresh(D.me)}
      else if(kind==='bn2')await set(r(`users/${D.me}/prof/bn`),{t:'d',id});
      else if(kind==='bg')await set(r(`users/${D.me}/prof/bg`),id);
      else await set(r(`users/${D.me}/prof/cc`),id);
      D.toast('✓ '+itemName(it));if(kind==='bn2')applyMenuLook();refreshOpen()}catch(e){D.wErr(e)}};
  if(st==='buy')popup(prev+`<h2>${esc(itemName(it))}</h2>`,[{t:`${tx('Buy','اشترِ')} 🪙 ${it.price}`,pri:1,fn:async()=>{try{if(await eco({[`users/${D.me}/owned/${kind}_${id}`]:true,[`users/${D.me}/buyAt`]:serverTimestamp()},{coinsDelta:-it.price})){D.confetti();use()}}catch(e){D.wErr(e)}}},{t:tx('Close','إغلاق')}]);
  else popup(prev+`<h2>${esc(itemName(it))}</h2>`,[{t:kind==='cc'?tx('Use as my credit colour','استخدمه لون توقيعي'):tx('Use it','استخدمه'),pri:1,fn:use},{t:tx('Close','إغلاق')}]);
  if(kind==='cc')openShop();
}
async function buyPack(){
  popup(`<div class="mjpop-ic">📦</div><h2>${esc(tx('Starter pack','باقة البداية'))}</h2><p>${esc(tx('10 paint + 5 canvas + 10 wood','١٠ صبغ + ٥ كانفس + ١٠ خشب'))}</p>`,[{t:`${tx('Buy','اشترِ')} 🪙 ${E('starterPack')}`,pri:1,fn:async()=>{try{if(await eco({[`users/${D.me}/buyAt`]:serverTimestamp()},{coinsDelta:-E('starterPack'),sup:{paint:10,canvas:5,wood:10}}))D.toast('✓ 📦')}catch(e){D.wErr(e)}}},{t:tx('Close','إغلاق')}]);
}
/* buy or sell supplies: − / + and quick 1, 5, 10, 100, All */
function supplySheet(kind,mode){
  const em={paint:'🎨',canvas:'🖼️',wood:'🪵'}[kind],nm={paint:tx('Paint','صبغ'),canvas:tx('Canvas','كانفس'),wood:tx('Wood','خشب')}[kind];
  const cap=kind[0].toUpperCase()+kind.slice(1),price=mode==='buy'?E('buy'+cap):E('sell'+cap);
  const max=()=>mode==='buy'?Math.floor((D.myCoins||0)/price):(S.sup[kind]|0);
  let n=Math.min(1,max())||1;
  const p=popup(`<div class="mjpop-ic">${em}</div><h2>${esc((mode==='buy'?tx('Buy ','اشترِ '):tx('Sell ','بيع '))+nm)}</h2>
    <div class="stepper"><button data-d="-1">−</button><b data-n>1</b><button data-d="1">+</button></div>
    <div class="qbtns">${[1,5,10,100].map(q=>`<button data-q="${q}">${q}</button>`).join('')}<button data-q="all">${esc(tx('All','الكل'))}</button></div>
    <p data-sum></p>`,[{t:mode==='buy'?tx('Buy','اشترِ'):tx('Sell','بيع'),pri:1,fn:()=>doIt()},{t:tx('Cancel','إلغاء')}],{sheet:true});
  const paint=()=>{n=Math.max(0,Math.min(n,max()));p.el.querySelector('[data-n]').textContent=n;
    p.el.querySelector('[data-sum]').textContent=mode==='buy'?tx(`Costs 🪙 ${n*price} · you'll have ${(S.sup[kind]|0)+n}`,`السعر 🪙 ${n*price} · بيصير عندك ${(S.sup[kind]|0)+n}`):tx(`You get 🪙 ${n*price} · ${(S.sup[kind]|0)-n} left`,`بيوصلك 🪙 ${n*price} · يبقى ${(S.sup[kind]|0)-n}`)};
  p.el.querySelectorAll('[data-d]').forEach(b=>{let t;const go=()=>{n+=+b.dataset.d;paint()};b.onpointerdown=()=>{go();t=setInterval(go,120)};b.onpointerup=b.onpointerleave=()=>clearInterval(t)});
  p.el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{n=b.dataset.q==='all'?max():+b.dataset.q;paint()});
  paint();
  async function doIt(){if(n<=0)return;try{
    if(mode==='buy'){if(await eco({[`users/${D.me}/buyAt`]:serverTimestamp()},{coinsDelta:-n*price,sup:{[kind]:n}}))D.toast(`✓ +${n} ${em}`)}
    else{if(await eco({[`users/${D.me}/sellAt`]:serverTimestamp()},{coinsDelta:n*price,sup:{[kind]:-n},xp:tradeXp('Supplies')}))D.toast(`✓ +🪙 ${n*price}`)}
  }catch(e){D.wErr(e)}}
}
/* XP from trading, with a daily cap */
function tradeXp(kind){
  const add=E('tradeXp'+kind),d=D.dayId(),used=(S.eco.txd===d?(S.eco.txn|0):0),room=Math.max(0,E('tradeXpCap')-used),g=Math.min(add,room);
  if(g>0)update(r(`users/${D.me}/eco`),{txd:d,txn:used+g}).catch(()=>{});
  return g;
}
X.tradeXp=tradeXp;

/* ---------- Workshop: my perks, my frames, craft, sell supplies (only you can see it) ---------- */
const PERK_LIMIT={name:['perkNameUntitled','w'],rename:['perkRename','w'],gift:['perkGifts','w'],clear:['perkClearance','d'],forge:['perkForge','d'],paint:['perkPaintOver','d'],spot:['perkSpotlight','d']};
const weekId=()=>Math.floor((D.now()+3*3600000-Date.UTC(1970,0,4))/604800000);
function perkLeft(id){
  if(D.isAdmin)return Infinity;const lim=PERK_LIMIT[id];if(!lim)return Infinity;
  const per=lim[1]==='w'?weekId():D.dayId(),u=(S.eco.perks||{})[id]||{};
  return Math.max(0,E(lim[0])-(u.p===per?(u.n|0):0));
}
function perkUsedUpd(id){const lim=PERK_LIMIT[id];if(!lim||D.isAdmin)return {};const per=lim[1]==='w'?weekId():D.dayId(),u=(S.eco.perks||{})[id]||{};
  return {[`users/${D.me}/eco/perks/${id}`]:{p:per,n:(u.p===per?(u.n|0):0)+1}}}
X.perkLeft=perkLeft;X.perkUsedUpd=perkUsedUpd;
function openWorkshop(){
  const l=lvl();
  let body=walletHtml()+`<p class="mjsub">🔒 ${esc(tx('Only you can see your coins, supplies and frames.','بس إنت تشوف كوينزك وأدواتك وبراويزك.'))}</p>`;
  body+=`<div class="mjsec">⭐ ${esc(tx('My perks','مزاياي'))} <button class="help" data-help="perks">?</button></div>`;
  for(const p of PERKS){const on=hasPerk(p.lv),left=perkLeft(p.id);
    body+=`<div class="mjrow" style="${on?'':'opacity:.55'}"><span style="font-size:22px">${on?'⭐':'🔒'}</span><div class="grow"><b>${esc(ar()?p.ar:p.en)}</b><small>${on?(left===Infinity?esc(tx('Always on','دائمًا شغّالة')):esc(tx(`${left} uses left`,`باقي ${left}`))):esc(tx('Unlocks at','تفتح عند')+' '+D.titleOf(p.lv)+' ('+tx('level','مستوى')+' '+p.lv+')')}</small></div>${on&&p.id==='gift'?`<button data-gift>${esc(tx('Use','استخدم'))}</button>`:''}</div>`}
  body+=`<div class="mjsec">🖼 ${esc(tx('My frames','براويزي'))}</div><div class="mjgrid">`;
  const mine=FRAMES2.filter(f=>(S.frames[f.id]|0)>0||D.isAdmin&&!f.event);
  body+=mine.length?mine.map(f=>`<div class="mjit"><span class="pv fr" style="${f.css}"></span><span class="nm">${esc(frameName(f))}</span><small>×${D.isAdmin?'∞':S.frames[f.id]|0}</small></div>`).join(''):`<p class="mjsub" style="grid-column:1/-1">${esc(tx('No frames yet. Craft one below or buy one in the Shop.','ما عندك براويز. اصنع واحد تحت أو اشترِ من المتجر.'))}</p>`;
  body+=`</div><div class="mjsec">🔨 ${esc(tx('Craft a frame','اصنع برواز'))} <button class="help" data-help="craft">?</button></div>`;
  for(const f of FRAMES2){if(f.titleOnly||f.event||!f.wood)continue;const okLv=D.isAdmin||l>=f.lv,can=D.isAdmin||(S.sup.wood>=f.wood&&S.sup.paint>=f.paint);
    body+=`<div class="mjrow" style="${okLv?'':'opacity:.55'}"><span class="pv fr" style="${f.css};width:44px;height:44px"></span><div class="grow"><b>${esc(frameName(f))}</b><small>🪵 ${f.wood} + 🎨 ${f.paint}${f.craftOnly?' · '+esc(tx('craft only','صنع فقط')):''}</small></div>${!okLv?`<span class="tg tlk">🔒 ${f.lv}</span>`:`<button data-craft="${f.id}" class="${can?'pri':''}" ${can?'':'disabled'}>${esc(can?tx('Craft','اصنع'):tx('Need more','تحتاج أكثر'))}</button>`}</div>`}
  body+=`<div class="mjsec">💰 ${esc(tx('Sell supplies','بيع أدوات'))}</div>`;
  for(const [k,e,en,a] of [['paint','🎨','Paint','صبغ'],['canvas','🖼️','Canvas','كانفس'],['wood','🪵','Wood','خشب']])
    body+=`<div class="mjrow"><span style="font-size:26px">${e}</span><div class="grow"><b>${esc(tx(en,a))}</b><small>${esc(tx('You have','عندك'))} ${D.isAdmin?'∞':fmt(S.sup[k])} · 🪙 ${E('sell'+en)} ${esc(tx('each','للحبة'))}</small></div><button data-sell="${k}" ${D.isAdmin||S.sup[k]>0?'':'disabled'}>${esc(tx('Sell','بيع'))}</button></div>`;
  body+=`<button data-tobuy>🛍️ ${esc(tx('Buy supplies','اشترِ أدوات'))}</button>`;
  const el=page('workPg','🔨 '+tx('Workshop','الورشة'),body);openRefreshers.set('workPg',()=>openWorkshop());
  el.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>craft(FR(b.dataset.craft)));
  el.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>supplySheet(b.dataset.sell,'sell'));
  el.querySelector('[data-tobuy]').onclick=()=>{closeMj('workPg');openShop('supplies')};
  const g=el.querySelector('[data-gift]');if(g)g.onclick=()=>pickGiftTarget();
  wireHelp(el);
}
X.openWorkshop=openWorkshop;
async function craft(f){
  if(D.isAdmin){D.toast(tx('Crafted (admin test: nothing changes).','انصنع (تجربة الأدمن: ما يتغير شي).'));return}
  try{if(await eco({[`users/${D.me}/frames/${f.id}`]:(S.frames[f.id]|0)+1,[`users/${D.me}/craftAt`]:serverTimestamp()},{sup:{wood:-f.wood,paint:-f.paint},xp:tradeXp('Craft')})){D.confetti();D.toast('🔨 ✓ '+frameName(f))}}catch(e){D.wErr(e)}
}

/* ---------- Gifting (perk at Sketcher, level 20; the admin has no limits) ---------- */
function pickGiftTarget(){
  const p=popup(`<h2>🎁 ${esc(tx('Send a gift','أرسل هدية'))}</h2><input class="mjinput" data-q placeholder="${esc(tx('Search by username','ابحث باسم اللاعب'))}" maxlength="15"><div data-res style="display:grid;gap:6px;text-align:start"></div>`,[{t:tx('Close','إغلاق')}],{sheet:true});
  const inp=p.el.querySelector('[data-q]'),res=p.el.querySelector('[data-res]');let t;
  inp.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const q=inp.value.trim().toLowerCase();if(q.length<2){res.innerHTML='';return}
    try{const s=await get(query(r('users'),orderByChild('lower'),D.equalTo?D.equalTo(q):undefined));const v=s.val()||{};
      res.innerHTML=Object.entries(v).filter(([id])=>id!==D.me).map(([id,x])=>`<button data-to="${esc(id)}" data-n="${esc(x.name)}">${D.avTag(id,x.name)} ${esc(x.name)}</button>`).join('')||esc(tx('No players found','ما لقينا أحد'));
      res.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{p.close();openGift(b.dataset.to,b.dataset.n)})}catch(e){res.textContent=tx('Not found','ما لقيناه')}},350)};
  inp.focus();
}
function openGift(to,name,opts={}){
  const admin=D.isAdmin;
  if(!admin&&!hasPerk(20)){popup(`<div class="mjpop-ic">🔒🎁</div><p>${esc(tx(`Gifting unlocks at ${D.titleOf(20)} (level 20). Keep playing!`,`الإهداء يفتح عند ${D.titleOf(20)} (مستوى ٢٠). كمّل لعب!`))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
  if(!admin&&perkLeft('gift')<=0){D.toast(tx('No gifts left this week.','خلصت هداياك هالأسبوع.'),true);return}
  const amt={coins:0,paint:0,canvas:0,wood:0};let sel='coins',frame='';
  const capOf=k=>admin?99999:Math.min(k==='coins'?E('perkGiftCoins'):E('perkGiftSup'),k==='coins'?(D.myCoins|0):(S.sup[k]|0));
  const icons={coins:'🪙',paint:'🎨',canvas:'🖼️',wood:'🪵'};
  const p=popup(`<h2>🎁 ${esc(opts.title||tx('Gift to ','هدية إلى ')+name)}</h2>
    <div class="mjgrid g4" data-boxes></div>
    <div class="stepper"><button data-d="-1">−</button><b data-n>0</b><button data-d="1">+</button></div>
    <div class="qbtns">${[1,5,10,100].map(q=>`<button data-q="${q}">${q}</button>`).join('')}<button data-q="all">${esc(tx('All','الكل'))}</button></div>
    ${admin?`<select data-fr class="mjinput"><option value="">${esc(tx('No frame','بدون برواز'))}</option>${FRAMES2.filter(f=>!f.event).map(f=>`<option value="${f.id}">🖼 ${esc(frameName(f))}</option>`).join('')}</select>`:''}
    <input class="mjinput" data-note maxlength="60" placeholder="${esc(tx('Add a note (optional)','أضف ملاحظة (اختياري)'))}">
    <small>${admin?esc(tx('Admin: no limits.','الأدمن: بدون حدود.')):esc(tx(`Gifts left this week: ${perkLeft('gift')}`,`باقي هدايا هالأسبوع: ${perkLeft('gift')}`))}</small>`,
    [{t:'🎁 '+tx('Send gift','أرسل الهدية'),pri:1,fn:()=>send()},{t:tx('Cancel','إلغاء')}],{sheet:true});
  const boxes=p.el.querySelector('[data-boxes]');
  const paint=()=>{boxes.innerHTML=Object.keys(amt).map(k=>`<button class="mjit ${sel===k?'on':''}" data-k="${k}" style="${sel===k?'border:2px solid var(--blue)':''}"><span style="font-size:22px">${icons[k]}</span><b>${amt[k]}</b></button>`).join('');
    boxes.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sel=b.dataset.k;paint()});p.el.querySelector('[data-n]').textContent=amt[sel]};
  const setN=n=>{amt[sel]=Math.max(0,Math.min(n,capOf(sel)));paint()};
  p.el.querySelectorAll('[data-d]').forEach(b=>{let t;const go=()=>setN(amt[sel]+ +b.dataset.d);b.onpointerdown=()=>{go();t=setInterval(go,110)};b.onpointerup=b.onpointerleave=()=>clearInterval(t)});
  p.el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>setN(b.dataset.q==='all'?capOf(sel):+b.dataset.q));
  const fs=p.el.querySelector('[data-fr]');if(fs)fs.onchange=()=>{frame=fs.value};
  paint();
  async function send(){
    const g={...amt,from:D.me,fromName:D.acct.name,at:serverTimestamp(),kind:opts.kind||'gift'};
    if(frame)g.frame=frame;const note=p.el.querySelector('[data-note]').value.trim();if(note)g.note=D.maskBad(note).slice(0,60);
    if(!amt.coins&&!amt.paint&&!amt.canvas&&!amt.wood&&!frame&&!opts.extra){D.toast(tx('Pick something to send.','اختر شي ترسله.'),true);return}
    const k=push(r('gifts/'+to)).key,upd={[`gifts/${to}/${k}`]:g,...perkUsedUpd('gift')};
    if(opts.extra)Object.assign(upd,opts.extra);
    try{if(await eco(upd,{coinsDelta:-amt.coins,sup:{paint:-amt.paint,canvas:-amt.canvas,wood:-amt.wood}})){
      D.toast('🎁 ✓ '+tx('Gift sent to ','الهدية وصلت ')+name);if(D.isAdmin)adminLog('gift',{to,name,...amt,frame});if(opts.done)opts.done(g)}}catch(e){D.wErr(e)}
  }
}
X.openGift=openGift;
function adminLog(what,info){if(!D.isAdmin)return;push(r('adminLog'),{what,info:JSON.parse(JSON.stringify(info||{})),at:serverTimestamp()}).catch(()=>{})}
X.adminLog=adminLog;

/* ---------- Help: ❔ tips on the trickier pages ---------- */
const HELP={
  perks:['Perks come with titles. Each one has a few uses per day or week, shown here. Higher titles keep every earlier perk.','المزايا تجي مع الألقاب. كل ميزة لها عدد استخدامات باليوم أو بالأسبوع، تشوفه هني. الألقاب الأعلى تحتفظ بكل المزايا اللي قبلها.'],
  craft:['Crafting turns wood and paint into a frame. Wood comes from finishing games, paint from guessing right. Frames make your paintings look great and add their value when you sell.','الصنع يحوّل الخشب والصبغ لبرواز. الخشب من إنهاء الألعاب، والصبغ من التخمين الصح. البراويز تحلّي لوحاتك وتزيد سعرها لما تبيع.'],
  bid:['Paintings with no price tag can get bids. Your coins are held while your bid is the highest, and come back if someone outbids you or you remove it. The artist decides when to accept.','اللوحات اللي بدون سعر تقبل مزايدات. كوينزك تنحجز وقت مزايدتك الأعلى، وترجع لك إذا أحد زايد فوقك أو شلتها. الرسّام يقرر متى يقبل.'],
  breakSell:['Sell to game gives a small price. Break gives back 1 canvas and half the frame\'s wood (never paint). Selling sends the painting to the Museum Collection. Breaking makes it disappear for good. Up to 3 a day.','البيع للعبة يعطيك سعر بسيط. التفكيك يرجّع لك كانفس وحدة ونص خشب البرواز (بدون صبغ). البيع يودّي اللوحة لمقتنيات المتحف، والتفكيك يخليها تختفي للأبد. ٣ باليوم.'],
  collection:['The Collection has paintings sold to the game. Buy one to break it or take its frame. The artist gets a small tip.','المقتنيات فيها لوحات انباعت للعبة. اشترِ وحدة عشان تفككها أو تاخذ بروازها. الرسّام ياخذ إكرامية بسيطة.'],
  gift:['Send coins and supplies to any player. You have a few gifts each week.','أرسل كوينز وأدوات لأي لاعب. عندك كم هدية كل أسبوع.'],
  express:['A painting costs 1 canvas. The pen is free; glow, spray, crayon and highlighter use 1 paint each. You only pay when you save. Normal games are always free.','اللوحة تكلف كانفس وحدة. القلم مجاني، والتوهج والبخاخ والشمع والهايلايتر كل واحد صبغة. تدفع بس لما تحفظ. الألعاب العادية دايمًا مجانية.'],
  road:['Every level gives coins and unlocks things. Every 10 levels you get a new title and a new perk.','كل مستوى يعطيك كوينز ويفتح أشياء. كل ١٠ مستويات تاخذ لقب جديد وميزة جديدة.'],
  showroom:['Your Showroom is your public gallery. It starts with 3 spots and grows as you level up (up to 50). Sell, sell to game, or break a painting to make room.','المعرض هو معرضك العام. يبدأ بـ٣ خانات ويكبر مع مستواك (لين ٥٠). بيع، أو بيع للعبة، أو فكّك لوحة عشان تفضّي مكان.'],
  party:['Party mode: the drawer picks their own word. Only in private rooms. Party turns give no XP, coins or supplies.','وضع الحفلة: الرسّام يختار كلمته بنفسه. بس بالغرف الخاصة. أدوار الحفلة ما تعطي خبرة ولا كوينز ولا أدوات.'],
  guess:['Guesses don\'t need perfect spelling. The drawer double taps a close guess to give the win. Missed guesses stay in the guess history.','التخمين ما يحتاج إملاء مضبوط. الرسّام يضغط مرتين على التخمين القريب عشان يعطيه الفوز. التخمينات تنحفظ في السجل.'],
};
function helpTip(k){const h=HELP[k];if(!h)return;popup(`<div class="mjpop-ic">❔</div><p style="text-align:start">${esc(ar()?h[1]:h[0])}</p>`,[{t:tx('Got it','فهمت'),pri:1}])}
function wireHelp(root){root.querySelectorAll('[data-help]').forEach(b=>b.onclick=e=>{e.stopPropagation();helpTip(b.dataset.help)})}
X.helpTip=helpTip;X.wireHelp=wireHelp;

/* ---------- "How guessing works": once, the first time a player starts a game ---------- */
const GUESS_TXT=['✍️ How guessing works: Guesses don\'t need perfect spelling or the exact same word. When YOU are drawing, be kind: double tap a guess that\'s close enough to give that player the win. Missed it? Guesses that fade away are saved in the guess history at the bottom, so you can double tap them there too.',
 '✍️ كيف التخمين: ما يحتاج التخمين يكون بنفس الكلمة أو نفس الإملاء بالضبط. إذا كنت إنت الرسّام، خلك طيب: اضغط مرتين على أي تخمين قريب عشان تعطيه الفوز. فاتك؟ التخمينات اللي تختفي تنحفظ تحت في سجل التخمينات، وتقدر تضغط عليها مرتين من هناك.'];
/* a small moving example: the drawer double taps a close guess to give the win */
function guessDemo(){
  const A=ar(),w=A?'قطة':'Cat',g1=A?'كلب':'Dog',g2=A?'بسّة':'Kitty',g3=A?'أسد':'Lion';
  return `<div class="gdemo"><div class="gdw">${esc(tx('Your word','كلمتك'))}: <b>${esc(w)}</b></div>
   <svg viewBox="0 0 200 120" class="gdb"><rect width="200" height="120" rx="10" fill="#fff"/><g fill="none" stroke="#333" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="100" cy="66" r="30"/><path d="M76 48 L72 22 L92 38 M124 48 L128 22 L108 38"/><circle cx="89" cy="62" r="3" fill="#333"/><circle cx="111" cy="62" r="3" fill="#333"/><path d="M96 74 q4 4 8 0 M70 70 h-22 M70 78 h-20 M130 70 h22 M130 78 h20"/></g></svg>
   <div class="gdg"><span class="gb">${esc(g1)}</span><span class="gb gt">${esc(g2)}<i class="gh">👆👆</i></span><span class="gb">${esc(g3)}</span></div>
   <div class="gdok">✅ ${esc(tx(`Close enough! ${g2} = ${w}, they win!`,`قريبة! ${g2} = ${w}، فاز!`))}</div>
   <div class="gdh">🕘 ${esc(tx('Guess history','سجل التخمينات'))}: <span style="opacity:.5">${esc(g1)}</span> · <span style="opacity:.5">${esc(g3)}</span></div></div>
  <div class="gdemo gdeq"><div class="gdcat">🐱</div><div class="gdg">${['Cat','Kitty','قطة','بسّة','قطوة'].map(x=>`<span class="gb gok2">${esc(x)}</span>`).join('<b class="eq">=</b>')}</div>
   <div class="gdh" style="font-weight:700">${esc(tx('Same thing in any language or nickname. All of them count!','نفس الشي بأي لغة أو أي اسم ثاني. كلها تنحسب!'))}</div></div>`;
}
const gcss=document.createElement('style');gcss.textContent=`
.gdemo{background:var(--panel,#f4f5f9);border-radius:16px;padding:10px;display:grid;gap:8px;margin:6px 0 10px}
.gdw{font-size:14px;text-align:center}.gdw b{background:#2f5bff;color:#fff;border-radius:8px;padding:1px 8px}
.gdb{width:100%;max-width:260px;margin:auto;display:block;border-radius:10px;box-shadow:0 1px 4px #0002}
.gdg{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.gb{position:relative;background:#fff;color:#16171b;border:1px solid #d9dce4;border-radius:14px;padding:4px 12px;font-weight:700;font-size:15px}
.gb.gt{animation:gtap 3.2s infinite}
.gh{position:absolute;bottom:-20px;inset-inline-end:-10px;font-style:normal;font-size:18px;animation:ghand 3.2s infinite}
@keyframes gtap{0%,35%{background:#fff;border-color:#d9dce4;color:#16171b}45%,100%{background:#2fbf71;border-color:#2fbf71;color:#fff}}
@keyframes ghand{0%,15%{opacity:0;transform:translateY(8px)}22%,28%{opacity:1;transform:scale(.85)}25%,32%{transform:scale(1)}36%{opacity:1;transform:scale(.85)}45%,100%{opacity:0}}
.gdok{text-align:center;font-weight:800;color:#1f9a4a;font-size:14px;animation:gok 3.2s infinite}
@keyframes gok{0%,40%{opacity:0}48%,100%{opacity:1}}
.gdcat{font-size:40px;text-align:center;line-height:1}.gdeq .gdg{align-items:center}.gb.gok2{background:#2fbf71;border-color:#2fbf71;color:#fff}.eq{font-size:18px;color:var(--mute,#6b6f7b)}
.gdh{font-size:12.5px;color:var(--mute,#6b6f7b);text-align:center}
@media (prefers-reduced-motion:reduce){.gb.gt,.gh,.gdok{animation:none}.gb.gt{background:#2fbf71;color:#fff}}`;document.head.appendChild(gcss);
function guessExplainer(after){
  popup(`<div class="mjpop-ic">👆👆</div>${guessDemo()}<p style="text-align:start;font-size:16px;line-height:1.5">${esc(ar()?GUESS_TXT[1]:GUESS_TXT[0])}</p>`,[{t:tx('Got it!','فهمت!'),pri:1,fn:after}],{modal:true});
}
function hookFirstPlay(){return; // 2.0: replaced by the one-time game hints (tut.js)
  for(const id of ['quick','create','join']){const b=$(id);if(!b||b._mj)continue;b._mj=1;
    b.addEventListener('click',e=>{if(localStorage.getItem('dg_guessHelp'))return;e.stopImmediatePropagation();e.preventDefault();
      localStorage.setItem('dg_guessHelp','1');guessExplainer(()=>b.click())},true)}
}

/* ---------- new-player tour ---------- */
const TOUR=[
 ['quick','Tap Quick play to jump into a game right away.','اضغط اللعب السريع عشان تدخل لعبة على طول.'],
 ['create','Or create your own room and invite friends with the code.','أو سوّ غرفتك وادعُ ربعك بالكود.'],
 ['wallet','Your coins and supplies: 🎨 paint, 🖼️ canvas and 🪵 wood. You earn them by playing.','كوينزك وأدواتك: 🎨 صبغ، 🖼️ كانفس، 🪵 خشب. تكسبها من اللعب.'],
 ['lvlcard','Your level. Tap it to see the Level road: everything you can unlock.','مستواك. اضغطه عشان تشوف طريق المستويات: كل شي تقدر تفتحه.'],
 ['artBar','Draw anything you like here, and save it to your Showroom.','ارسم اللي تبيه هني، واحفظه في معرضك.'],
 ['museBtn','The Museum: buy, sell and bid on players\' paintings.','المتحف: اشترِ وبيع وزايد على لوحات اللاعبين.'],
 ['shopBtn','The Shop: frames, avatars, banners and more.','المتجر: براويز وأفاتار وبنرات وأكثر.'],
 ['sugBtn','Ideas or problems? Talk to the admin here.','عندك فكرة أو مشكلة؟ كلّم الأدمن من هني.'],
];
function startTour(i=0){if(X.tour2)return X.tour2(i);
  const old=document.querySelector('.tour');if(old)old.remove();
  if(i>=TOUR.length){localStorage.setItem('dg_tour','1');return}
  const [id,en,a]=TOUR[i],t=$(id);if(!t||t.offsetParent===null){startTour(i+1);return}
  t.scrollIntoView({block:'center'});
  setTimeout(()=>{
    const rc=t.getBoundingClientRect(),w=document.createElement('div');w.className='tour';
    const below=rc.top<window.innerHeight/2;
    w.innerHTML=`<div class="hole" style="left:${rc.left-6}px;top:${rc.top-6}px;width:${rc.width+12}px;height:${rc.height+12}px"></div><div class="tip" style="${below?`top:${rc.bottom+14}px`:`bottom:${window.innerHeight-rc.top+14}px`}"><p>${esc(ar()?a:en)}</p><div class="row"><button data-skip>${esc(tx('Skip','تخطَّ'))}</button><small>${i+1} / ${TOUR.length}</small><button class="pri" data-next>${esc(i===TOUR.length-1?tx('Done!','تم!'):tx('Next','التالي'))}</button></div></div>`;
    document.body.appendChild(w);
    w.querySelector('[data-skip]').onclick=()=>{w.remove();localStorage.setItem('dg_tour','1')};
    w.querySelector('[data-next]').onclick=()=>{w.remove();startTour(i+1)};
  },250);
}
X.startTour=startTour;

/* ---------- welcome + language choice right after a new account is made ---------- */
function welcomeScreen(){
  if(localStorage.getItem('dg_welcomed_'+D.me))return false;
  localStorage.setItem('dg_welcomed_'+D.me,'1');
  const p=popup(`<div class="mjpop-ic">🎉</div><h2>Welcome! Your account is ready<br>أهلًا! حسابك جاهز</h2><p>اختار لغتك · Choose your language</p>
    <button class="pri" data-l="ar" style="font-size:19px">العربية</button><div class="warnbox" style="text-align:center">😄 نصيحة: العب بالعربي</div><button data-l="en" style="font-size:19px">English</button>`,[],{modal:true});
  p.el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{localStorage.setItem('dg_ui',b.dataset.l);if(D.ui!==b.dataset.l){const lb=document.querySelector('[data-lang]');if(lb)lb.click()}p.close();setTimeout(()=>startTour(),400)});
  return true;
}

/* ---------- Settings, How to play, Privacy policy, Delete account ---------- */
X.soundOn=()=>localStorage.getItem('dg_sound')!=='0';
X.notifOn=()=>localStorage.getItem('eya_notif')!=='0';
function openSettings(){
  const th=localStorage.getItem('dg_theme')||'light',nb=Object.keys(D.myBlocks||{}).length,adm=D.isAdmin||!D.acct;
  const row=(k,ic,bg,t,sub,right,nw)=>`<div class="strow" ${k?`data-s="${k}"`:''}><span class="sti" style="background:${bg}">${ic}</span><span class="stt"><b>${esc(t)}${nw?` <i class="stnew">${esc(tx('NEW','جديد'))}</i>`:''}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>${right||'<span class="star">›</span>'}</div>`;
  const tog=(k,on)=>`<button class="sttog${on?' on':''}" data-t="${k}" aria-pressed="${on}"><i></i></button>`;
  const body=`<div class="stsec">${esc(tx('GAME','اللعب'))}</div><div class="stcard">
    ${row('','🔊','#e1e6ff',tx('Sounds','الأصوات'),tx('Ticks, confetti and game sounds','صوت المؤقت والاحتفال وأصوات اللعب'),tog('snd',X.soundOn()))}
    ${row('','🔔','#fff3c4',tx('Notifications','التنبيهات'),tx('Offers, follows, invites','العروض، المتابعات، الدعوات'),tog('ntf',X.notifOn()),1)}
    ${row('','🌗','#eceaf3',tx('Look','المظهر'),'',`<span class="stseg">${[['auto',tx('Auto','تلقائي')],['light',tx('Light','فاتح')],['dark',tx('Dark','داكن')]].map(([k,n])=>`<button data-theme="${k}" class="${th===k?'on':''}">${esc(n)}</button>`).join('')}</span>`)}
    ${row('','🌍','#e3f6e8',tx('Language','اللغة'),'',`<span class="stseg"><button data-lng="en" class="${D.ui!=='ar'?'on':''}">English</button><button data-lng="ar" class="${D.ui==='ar'?'on':''}">العربية</button></span>`)}</div>
    <div class="stsec">${esc(tx('HELP','مساعدة'))}</div><div class="stcard">
    ${row('how','📖','#e1e6ff',tx('How to play','طريقة اللعب'))}${row('tour','🧭','#ffe1e6',tx('Replay the tour','عيد الجولة'))}${row('news','✨','#ece8ff',tx("What's new",'الجديد'))}</div>
    <div class="stsec">${esc(tx('ACCOUNT','الحساب'))}</div><div class="stcard">
    ${adm?'':row('ren','🪪','#e3f6e8',tx('Username','اسم المستخدم')+': '+D.acct.name,renameWait()?tx('You can change it again on ','تقدر تغيّره مرة ثانية يوم ')+new Date(renameWait()).toLocaleDateString(D.ui==='ar'?'ar-KW':'en-GB',{day:'numeric',month:'long'}):tx('You can change it once a month','تقدر تغيّره مرة بالشهر'))}
    ${D.isAdmin?'':`<div class="strow stk"><span class="sti" style="background:#e1e6ff">💬</span><span class="stt"><b>${esc(tx('Who can message me','منو يقدر يراسلني'))} <i class="stnew">${esc(tx('NEW','جديد'))}</i></b><small>${esc(S.dmw?tx('Only players you follow can send you messages','بس اللي تتابعهم يقدرون يرسلون لك'):tx('Every player can send you messages','كل اللاعبين يقدرون يرسلون لك'))}</small></span><span class="stseg wide"><button data-dmw="" class="${S.dmw?'':'on'}">🌍 ${esc(tx('Everyone','الكل'))}</button><button data-dmw="f" class="${S.dmw?'on':''}">👥 ${esc(tx('People I follow','اللي أتابعهم'))}</button></span></div>`}
    ${row('blk','🚫','#eceaf3',tx('Blocked players','اللاعبين المحظورين'),nb?tx(`${nb} blocked`,`${nb} محظور`):tx('Nobody','ولا أحد'),'',1)}
    ${row('priv','🔒','#fff3c4',tx('Privacy policy','سياسة الخصوصية'))}${row('out','🚪','#eceaf3',tx('Log out','تسجيل خروج'))}</div>
    ${D.isAdmin?'':`<button class="stdel" data-del>🗑️ ${esc(tx('Delete my account','احذف حسابي'))}</button>`}
    <p class="stver">${esc(tx('Version','الإصدار'))} ${esc(X.APP_VER||X.VERSION)}</p>`;
  if(X.samePage('setPg','⚙️ '+tx('Settings','الإعدادات'),body))return;
  const el=page('setPg','⚙️ '+tx('Settings','الإعدادات'),body);el.classList.add('stpg');
  el.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{const t=b.dataset.theme;try{localStorage.setItem('dg_theme',t)}catch(e){}document.documentElement.style.colorScheme=t==='auto'?'':t;if(t==='auto')delete document.documentElement.dataset.th;else document.documentElement.dataset.th=t;openSettings()});
  el.querySelector('[data-t="snd"]').onclick=()=>{localStorage.setItem('dg_sound',X.soundOn()?'0':'1');if(X.soundOn()&&X.sndWake)X.sndWake('pop');openSettings()};
  el.querySelector('[data-t="ntf"]').onclick=()=>{localStorage.setItem('eya_notif',X.notifOn()?'0':'1');openSettings()};
  el.querySelectorAll('[data-lng]').forEach(b=>b.onclick=()=>{if((D.ui==='ar')===(b.dataset.lng==='ar'))return;const lb=document.querySelector('[data-lang]');if(lb)lb.click();openSettings()});
  el.querySelectorAll('[data-dmw]').forEach(b=>b.onclick=async()=>{const f=b.dataset.dmw==='f',was=!!S.dmw;if(f===was)return;S.dmw=f;openSettings();try{await D.set(r(`users/${D.me}/dmw`),f?'f':null)}catch(e){S.dmw=was;openSettings();D.wErr(e)}});
  const on=(k,f)=>{const b=el.querySelector(`[data-s="${k}"]`);if(b)b.onclick=f};
  on('ren',()=>renameSheet());on('how',()=>openHowTo());on('tour',()=>{closeMj('setPg');D.closePages();setTimeout(()=>startTour(),300)});on('news',()=>X.whatsNew());
  on('blk',()=>openBlocked());on('priv',()=>openPrivacy());on('out',()=>{const b=$('logout');if(b)b.click()});
  const dl=el.querySelector('[data-del]');if(dl)dl.onclick=()=>deleteAccount();
}
function openBlocked(){
  const L=Object.entries(D.myBlocks||{}).filter(([id])=>D.okId(id));
  const el=page('blkPg','🚫 '+tx('Blocked players','اللاعبين المحظورين'),`<p class="mjsub">${esc(tx("They can't see your chat or Feed posts, invite you, message you or play Quick play with you. They are not told.","ما يشوفون دردشتك ولا منشوراتك، وما يقدرون يدعونك أو يراسلونك أو يلعبون معك لعب سريع. وما يدرون."))}</p>`+
    (L.map(([id,v])=>`<div class="strow"><span class="sti">${D.avFor(id,(v&&v.name)||'?')}</span><span class="stt"><b>${esc(D.n15((v&&v.name)||'?'))}</b></span><button class="stub" data-ub="${esc(id)}">${esc(tx('Unblock','فك الحظر'))}</button></div>`).join('')||`<p class="mjsub" style="text-align:center">${esc(tx('You have not blocked anyone.','ما حظرت أحد.'))}</p>`));
  el.classList.add('stpg');
  el.querySelectorAll('[data-ub]').forEach(b=>b.onclick=async()=>{try{await remove(r(`blocks/${D.me}/${b.dataset.ub}`));if(D.myBlocks)delete D.myBlocks[b.dataset.ub];D.toast('✓');openBlocked()}catch(e){D.wErr(e)}});
}
X.openSettings=openSettings;
{const c=document.createElement("style");c.textContent=`#setPg .mjhead [data-mjback]{visibility:hidden}.stpg{background:#f4f3fa!important}.stsec{font-size:14px;font-weight:900;color:#6c6889;letter-spacing:.6px;margin:16px 4px 8px}
.stcard{background:#fff;border-radius:22px;overflow:hidden}.strow{display:flex;align-items:center;gap:12px;padding:12px 14px;cursor:pointer}.stcard .strow+.strow{border-top:1px solid #eceaf3}.stpg>.scr>.strow{background:#fff;border-radius:18px;margin-bottom:8px}
.sti{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:22px;flex:none;overflow:hidden}.sti>*{width:42px!important;height:42px!important}.stt{flex:1;min-width:0;display:flex;flex-direction:column}.stt b{font-size:17px;color:#1d1b2e}.stt small{color:#8a86a3;font-weight:700}
.stnew{font-style:normal;background:#2ecc71;color:#fff;border-radius:9px;padding:1px 7px;font-size:11px;vertical-align:middle}.star{color:#b0acc8;font-size:22px;font-weight:900}
.sttog{width:58px;height:34px;border-radius:20px;border:0;background:#d8d5e6;position:relative;flex:none}.sttog i{position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;background:#fff;transition:.2s}.sttog.on{background:#3b5bfd}.sttog.on i{left:28px}
.stseg{display:flex;gap:4px}.stseg button{border:0;border-radius:12px;background:#efedf7;padding:8px 11px;font-weight:800}.stseg button.on{background:#3b5bfd;color:#fff}
.strow.stk{flex-wrap:wrap;cursor:default}.stseg.wide{width:100%}.stseg.wide button{flex:1;padding:10px 8px}
.stdel{width:100%;margin-top:16px;border:0;border-radius:20px;background:#ffe1e6;color:#e0283c;font-weight:900;font-size:19px;padding:16px}.stver{text-align:center;color:#8a86a3;font-weight:800;margin:14px 0}.stub{border:0;border-radius:12px;background:#efedf7;padding:8px 12px;font-weight:800}`;document.head.appendChild(c)}
// ---- change username (once every 30 days) ----
let renamedAt=0;
function watchRenamed(){renamedAt=0;if(!D.me)return;unsubs.push(onValue(r(`users/${D.me}/renamedAt`),x=>{renamedAt=+x.val()||0},()=>{}))}
const MONTH=2592000000;
function renameWait(){const t=renamedAt+MONTH;return renamedAt&&t>D.now()?t:0}
function renameSheet(){
  const p=popup(`<h2>🪪 ${esc(tx('Change your username','غيّر اسم المستخدم'))}</h2>
    <p class="mjsub">${esc(tx('Your new name shows everywhere in the game, and you log in with it. You can change it only once a month.','اسمك الجديد يطلع بكل مكان باللعبة، وتسجّل دخولك فيه. تقدر تغيّره مرة وحدة بس كل شهر.'))}</p>
    <input data-nn maxlength="15" value="${esc(D.acct.name)}" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;font-size:18px;padding:12px;border-radius:12px;border:1.5px solid #8884;box-sizing:border-box;background:transparent;color:inherit;user-select:text;-webkit-user-select:text">
    <p data-nmsg class="mjsub" style="min-height:1.3em"></p>`,[{t:tx('Change it','غيّره'),pri:1,keep:1,fn:async()=>{
      const inp=p.el.querySelector('[data-nn]'),m=p.el.querySelector('[data-nmsg]'),say=(t,bad)=>{m.textContent=t;m.style.color=bad?'#e5484d':''};
      const name=inp.value.trim().normalize('NFC'),lower=D.norm(name),old=D.norm(D.acct.name);
      if(lower===old&&name===D.acct.name){say(tx('That is already your name.','هذا اسمك أصلًا.'),1);return false}
      if(!D.USER_RE.test(name)){say(tx('2 to 15 letters or numbers, no spaces.','من ٢ إلى ١٥ حرف أو رقم، بدون مسافات.'),1);return false}
      if(D.badName(name)){say(tx('Please pick a different name.','اختار اسم ثاني لو سمحت.'),1);return false}
      if(renameWait()){say(tx('You can change it once a month.','تقدر تغيّره مرة كل شهر.'),1);return false}
      say(tx('Checking…','لحظة…'));
      try{
        if(lower!==old){const n=(await get(r('names/'+lower))).val();if(n&&n.u!==D.me){say(tx('That name is taken.','الاسم مأخوذ.'),1);return false}
          const q=(await get(query(r('users'),orderByChild('lower'),equalTo(lower),limitToFirst(2)))).val()||{};if(Object.keys(q).some(k=>k!==D.me)){say(tx('That name is taken.','الاسم مأخوذ.'),1);return false}}
        const k=D.loginKey||old,o={[`users/${D.me}/name`]:name,[`users/${D.me}/lower`]:lower,[`users/${D.me}/renamedAt`]:serverTimestamp()};
        if(lower!==old){o['names/'+lower]={u:D.me,k};o['names/'+old]=null} // old name is free for others
        await update(r(),o);

        D.setMyName(name);
        p.close();D.toast&&D.toast(tx('✓ Your username is now ','✓ اسمك صار ')+name);D.confetti&&D.confetti();
        if(!document.getElementById('setPg')?.hidden)openSettings();
      }catch(e){say(tx('Could not change it. Try again.','ما قدرنا نغيّره. حاول مرة ثانية.'),1);console.warn('rename',e)}
      return false}},{t:tx('Cancel','إلغاء')}]);
  const i=p.el.querySelector('[data-nn]');setTimeout(()=>{i.focus();i.select()},200);
}
X.renameSheet=renameSheet;
// names saved inside old notifications, comments and paintings: show each player's current name, live
const NAMES=new Map(),NSUB=new Set();
const SEL=u=>`[data-prof="${u}"],[data-pp="${u}"],[data-card="${u}"]`;
function applyName(el,nn){const old=el.dataset.pn!==undefined?el.dataset.pn:el.dataset.n;if(!old||!nn||old===nn)return;const olds=[old,D.n15(old)];
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())){const v=t.nodeValue,tr=v.trim();const hit=olds.find(o=>o&&(tr===o||tr==='@'+o||tr.startsWith(o+' ')||tr.endsWith(' '+o)));
    if(hit){t.nodeValue=v.replace(hit,hit===old?nn:D.n15(nn));break}}
  if(el.dataset.pn!==undefined)el.dataset.pn=nn;else el.dataset.n=nn}
function watchName(uid){if(NSUB.has(uid))return;NSUB.add(uid);
  try{onValue(r(`users/${uid}/name`),x=>{const nn=x.val();if(typeof nn!=='string')return;NAMES.set(uid,nn);try{document.querySelectorAll(SEL(uid)).forEach(el=>applyName(el,nn))}catch(e){}
    if(uid===D.me&&D.acct&&D.acct.name!==nn)D.setMyName(nn)},()=>{})}catch(e){}}
function fixNames(root){if(!D.me||!root||!root.querySelectorAll)return;
  const els=[...root.querySelectorAll('[data-prof],[data-pp],[data-card]')];if(root.matches&&root.matches('[data-prof],[data-pp],[data-card]'))els.push(root);
  for(const el of els){const uid=el.dataset.prof||el.dataset.pp||el.dataset.card;if(!uid||!/^[^/.#$\[\]]{4,40}$/.test(uid))continue;
    watchName(uid);const nn=NAMES.get(uid);if(nn)applyName(el,nn)}}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)fixNames(n)}).observe(document.body,{childList:true,subtree:true});
X.fixNames=fixNames;
function openHowTo(){ // 2.0: 7 short cards + Replay the tour
  const C=[['✏️','#ece8ff',['Draw or guess','ارسم أو خمّن'],['Each turn one player draws a secret word. Everyone else guesses.','كل دور لاعب يرسم كلمة سرية. الباقين يخمّنون.']],
    ['🏆','#e3f6e8',['Points','النقاط'],['Faster guess = more points (100 → 20). Exact word = +20 bonus. The drawer gets half.','أسرع تخمين = نقاط أكثر (١٠٠ ← ٢٠). الكلمة بالضبط = +٢٠ بونص. الرسّام ياخذ النص.']],
    ['🤏','#fff3c4',['Close guesses','التخمين القريب'],['The drawer can double-tap a close guess to give the point.','الرسّام يقدر يضغط مرتين على التخمين القريب ويعطيه النقطة.']],
    ['🎨','#ffe9d6',['Express your art','عبّر بفنّك'],['Draw paintings, add a frame, hang them in your Showroom. Uses canvas + paint.','ارسم لوحات، حط برواز، علّقها في معرضك. ياخذ كانفس + صبغ.']],
    ['🔥','#ffe1e6',['Daily challenge','التحدي اليومي'],['One theme a day. Enter once, vote for your favorite. Top 3 win prizes.','موضوع كل يوم. ادخل مرة، صوّت للي تحبها. أول ٣ يفوزون بجوائز.']],
    ['🏛️','#fff6cc',['Museum','المتحف'],[`Sell, buy and make offers on paintings. ${E('museumFee')}% Museum fee.`,`بيع واشترِ وقدّم عروض على اللوحات. رسوم المتحف ${E('museumFee')}٪.`]],
    ['🪙','#e1e6ff',['Coins & supplies','العملات والأدوات'],["Earn them by playing and leveling up. They're only for the game.",'تكسبها من اللعب ومن رفع المستوى. هي بس داخل اللعبة.']]];
  const body=`<div class="htlist">${C.map(([i,bg,t,s])=>`<div class="htc"><span class="hti" style="background:${bg}">${i}</span><span><b>${esc(tx(t[0],t[1]))}</b><small>${esc(tx(s[0],s[1]))}</small></span></div>`).join('')}</div>
    <button class="pri httour" data-tour>🗺️ ${esc(tx('Replay the tour','عيد الجولة'))}</button>`;
  const el=page('howPg','📖 '+tx('How to play','طريقة اللعب'),body);el.classList.add('stpg');
  el.querySelector('[data-tour]').onclick=()=>{closeMj('howPg');closeMj('setPg');D.closePages();setTimeout(()=>startTour(),300)};
  if(!document.getElementById('htcss')){const c=document.createElement('style');c.id='htcss';c.textContent=`.htlist{display:flex;flex-direction:column;gap:10px}.htc{display:flex;gap:12px;align-items:flex-start;background:#fff;border-radius:20px;padding:12px}.hti{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:22px;flex:none}.htc b{display:block;font-size:17px;color:#1d1b2e}.htc small{display:block;color:#5c5878;font-weight:700;font-size:14px;line-height:1.4}.httour{width:100%;margin-top:12px;border-radius:18px!important;padding:15px!important;font-size:18px!important}`;document.head.appendChild(c)}
}
X.openHowTo=openHowTo;
function openPrivacy(){
  const P=(en,a)=>`<p>${esc(tx(en,a))}</p>`;
  page('privPg','🔐 '+tx('Privacy policy','سياسة الخصوصية'),`<div style="display:grid;gap:10px;line-height:1.55">
   ${P('What we keep: your username, your game progress (level, coins, supplies, items), your drawings and paintings, your messages, follows, reports and suggestions.','اللي نحفظه: اسمك، تقدّمك في اللعبة (المستوى والكوينز والأدوات والأغراض)، رسوماتك ولوحاتك، رسائلك، المتابعات، البلاغات والاقتراحات.')}
   ${P('Where: on Google Firebase servers, only to run the game.','وين: على سيرفرات Google Firebase، بس عشان تشتغل اللعبة.')}
   ${P('We never sell your data and there are no ads that track you.','ما نبيع بياناتك أبد، وما في إعلانات تتبعك.')}
   ${P('Safety: swear words are hidden automatically, and you can report or block anyone.','السلامة: الكلمات السيئة تنخفى تلقائيًا، وتقدر تبلّغ عن أي أحد أو تحظره.')}
   ${P('Coins and items are only for the game. They have no real-money value and can\'t be exchanged for money.','الكوينز والأغراض بس للعبة. ما لها قيمة بفلوس حقيقية وما تنصرف بفلوس.')}
   ${P('Delete: you can delete your account anytime in Settings. Your profile, items and messages list are removed.','الحذف: تقدر تحذف حسابك أي وقت من الإعدادات. ينحذف ملفك وأغراضك وقائمة رسائلك.')}
   ${P('Questions: use Suggestions · Talk to admin on the main menu.','أسئلة؟ استخدم اقتراحات · كلّم الأدمن من القائمة الرئيسية.')}</div>`);
}
X.openPrivacy=openPrivacy;
/* Delete my account: the password first (Firebase asks for it before a login can be removed), then everything one by one,
   because the server lets a player delete single things in a list but not the whole list at once. Paintings already sold stay with their buyers. */
async function wipeMe(){
  const u=D.me,g=p=>get(r(p)).then(s=>s.val()||{}).catch(()=>({})),ks=Object.keys;
  const [usr,fr,fo,uc,dr,art,nt,fd,rq,inv,lb,feed,frs]=await Promise.all(['users/'+u,'followers/'+u,'follows/'+u,'userChats/'+u,'drafts/'+u,'art/'+u,'notifs/'+u,'friends/'+u,'friendReq/'+u,'invites/'+u,'lb','feed','friends/'+u].map(g));
  let own={};try{own=(await get(D.query(r('posts'),D.orderByChild('own'),D.equalTo(u)))).val()||{}}catch(e){}
  const G=[],add=o=>{if(ks(o).length)G.push(o)},each=(L,f)=>{const o={};for(const k of L)Object.assign(o,f(k));add(o)};
  // coins held in my offers on other people's paintings: take the offers away and put the next best one on top
  for(const pid of ks(usr.bids||{})){const p=await g('posts/'+pid),o={[`bids/${pid}/${u}`]:null};if(p.top&&p.top.u===u){const all=await g('bids/'+pid);delete all[u];const b=Object.entries(all).filter(([,x])=>x&&(x.rd|0)===(p.rd|0)).sort((a,c)=>c[1].a-a[1].a)[0];o[`posts/${pid}/top`]=b?{u:b[0],n:b[1].n,a:b[1].a}:null}add(o)}
  each(ks(fo),k=>({[`follows/${u}/${k}`]:null,[`followers/${k}/${u}`]:null}));each(ks(fr),k=>({[`followers/${u}/${k}`]:null,[`follows/${k}/${u}`]:null}));
  each(ks(uc),k=>({[`userChats/${u}/${k}`]:null}));each(ks(art),k=>({[`art/${u}/${k}`]:null}));each(ks(nt),k=>({[`notifs/${u}/${k}`]:null}));each(ks(frs),k=>({[`friends/${u}/${k}`]:null,[`friends/${k}/${u}`]:null}));each(ks(rq),k=>({[`friendReq/${u}/${k}`]:null}));each(ks(inv),k=>({[`invites/${u}/${k}`]:null}));
  each(ks(lb).filter(w=>lb[w]&&lb[w][u]),w=>({[`lb/${w}/${u}`]:null}));each(ks(feed).filter(k=>feed[k]&&feed[k].by===u),k=>({[`feed/${k}`]:null}));
  const mine=ks(own).filter(k=>own[k]&&own[k].own===u&&own[k].st!=='c');each(mine.filter(k=>own[k].uid===u),k=>({[`postStrokes/${k}`]:null}));
  each(mine,k=>({[`bids/${k}`]:null}));each(mine,k=>({[`posts/${k}`]:null}));each(ks(dr),k=>({[`drafts/${u}/${k}`]:null}));
  for(const o of G)try{await update(D.ref(D.db),o)}catch(e){for(const k in o)try{await update(D.ref(D.db),{[k]:null})}catch(x){console.warn('delete',k,x&&x.code)}} // one refused item never stops the rest
  const last={[`avatars/${u}`]:null,[`blocks/${u}`]:null,[`online/${u}`]:null,[`users/${u}`]:null},nm=usr.lower||String(usr.name||'').toLowerCase();if(nm)last[`names/${nm}`]=null;
  await update(D.ref(D.db),last);
}
function deleteAccount(){
  if(D.isAdmin){D.toast(tx('The admin account can\'t be deleted here.','حساب الأدمن ما ينحذف من هني.'),true);return}
  if(D.code){D.toast(tx('Leave the room first.','اطلع من الغرفة أول.'),true);return}
  const {el,close}=popup(`<div class="mjpop-ic">🗑️</div><h2>${esc(tx('Delete your account?','تحذف حسابك؟'))}</h2>
    <div class="delbx"><b>${esc(tx('This will be gone for good:','هذا بيروح للأبد:'))}</b><p>${esc(tx('Your profile, level, coins, supplies, frames and avatars','ملفك ومستواك وكوينزك وأدواتك وبراويزك وأفتاراتك'))}</p><p>${esc(tx('Every painting you own','كل لوحة تملكها'))}</p><p>${esc(tx('Your followers, chats and posts','متابعينك ومحادثاتك ومنشوراتك'))}</p></div>
    <div class="delok">✓ ${esc(tx('Paintings you sold stay with the players who bought them.','اللوحات اللي بعتها تبقى عند اللي شروها.'))}</div>
    <input class="mjinput" type="password" autocomplete="current-password" data-pw placeholder="${esc(tx('Your password','كلمة المرور'))}"><p class="delno" data-er hidden></p>
    <div class="delbt"><button data-no>${esc(tx('Keep my account','خل حسابي'))}</button><button class="d" data-go disabled>${esc(tx('Delete forever','احذف للأبد'))}</button></div>`,[],{cls:'delpop',modal:1});
  const pw=el.querySelector('[data-pw]'),go=el.querySelector('[data-go]'),no=el.querySelector('[data-no]'),er=el.querySelector('[data-er]');
  pw.oninput=()=>{go.disabled=pw.value.length<4;er.hidden=true};no.onclick=close;
  go.onclick=async()=>{go.disabled=no.disabled=pw.disabled=true;go.textContent=tx('Checking…','نتأكد…');
    const bad=t=>{er.textContent=t;er.hidden=false;no.disabled=pw.disabled=false;go.disabled=false;go.textContent=tx('Delete forever','احذف للأبد')};
    try{await D.checkPw(pw.value)}catch(e){bad(/network/.test(e&&e.code||'')?tx('No internet. Try again.','ما في نت. جرّب مرة ثانية.'):/too-many/.test(e&&e.code||'')?tx('Too many tries. Wait a few minutes.','محاولات وايد. انتظر كم دقيقة.'):tx('Wrong password.','كلمة المرور غلط.'));return}
    go.textContent=tx('Deleting…','نحذف…');
    try{await wipeMe();await D.dropLogin();const keep=['dg_ui','dg_theme','dg_keep'].map(k=>[k,localStorage.getItem(k)]);localStorage.clear();for(const [k,v] of keep)if(v!=null)localStorage.setItem(k,v);sessionStorage.setItem('eya_gone','1');location.reload()}catch(e){console.warn(e);bad(tx('Something went wrong. Try again.','صار خطأ. جرّب مرة ثانية.'))}};
}
if(sessionStorage.getItem('eya_gone')){sessionStorage.removeItem('eya_gone');setTimeout(()=>D.toast('👋 '+tx('Your account was deleted.','انحذف حسابك.')),1500)}
{const c=document.createElement('style');c.textContent=`.delbx{background:#fff1f3;border-radius:16px;padding:12px 14px;text-align:start;margin:8px 0}.delbx b{color:#c81e3a;font-size:15px}.delbx p{margin:6px 0 0;font-size:15px;color:#3a3650;font-weight:600}.delbx p::before{content:'✕';color:#e0283c;font-weight:900;margin-inline-end:8px}
.delok{background:#e8f8ee;color:#1f7a45;border-radius:16px;padding:10px 14px;font-weight:700;font-size:14.5px;text-align:start;margin-bottom:10px}.delno{color:#e0283c;font-weight:800;margin:6px 0 0;text-align:center}.delbt{display:grid;gap:8px;margin-top:12px}.delbt button{border:0;border-radius:16px;padding:14px;font-weight:900;font-size:17px;background:#3b5bfd;color:#fff}.delbt .d{background:#ffe1e6;color:#e0283c}.delbt .d:disabled{opacity:.5}.delpop .mjbtns{display:none}`;document.head.appendChild(c)}

/* ---------- game rewards: supplies, first win of the day, party turns (no rewards) ---------- */
const track={gid:'',seen:new Set(),guessed:0,drew:0,partyMine:0,partyTurns:0};
function trackTurns(){
  const M=D.M;if(!M||!M.gid)return;
  if(track.gid!==M.gid){Object.assign(track,{gid:M.gid,seen:new Set(),guessed:0,drew:0,partyMine:0,partyTurns:0})}
  const L0=M.last;if(!L0)return;
  const key=JSON.stringify(L0);if(track.seen.has(key))return;track.seen.add(key);
  const party=L0.cat==='custom';
  if(party){track.partyTurns++;if(L0.winner===D.me)track.partyMine+=L0.pts|0;if(L0.drawer===D.me)track.partyMine+=Math.max(0,L0.dpts|0)}
  else{if(L0.kind==='guess'&&L0.winner===D.me)track.guessed++;if(L0.drawer===D.me)track.drew++}
}
setInterval(()=>{try{if(D.code)trackTurns()}catch(e){}},600);
X.gameRewards=async({gid,my,win,oldXp})=>{
  trackTurns();
  const out={upd:{},plusCoins:0,plusXp:0,minusXp:track.gid===gid?track.partyMine:0,msg:''};
  if(D.isAdmin)return out;
  const v=(await get(r('users/'+D.me))).val()||{},sup=v.sup||{},ec=v.eco||{};
  const g=track.gid===gid?track:{guessed:0,drew:0};
  // if the whole game was party turns, no supplies at all
  const allParty=track.gid===gid&&track.partyTurns>0&&!g.guessed&&!g.drew&&my<=track.partyMine;
  let paint=allParty?0:g.guessed*E('paintPerGuess'),canvas=allParty?0:g.drew*E('canvasPerDraw'),wood=allParty?0:E('woodFinish')+(win?E('woodWin'):0);
  const realWin=win&&!allParty;
  if(realWin&&(ec.firstWin|0)!==D.dayId()){out.upd[`users/${D.me}/eco/firstWin`]=D.dayId();out.plusXp=E('firstWinXp');out.plusCoins=E('firstWinCoins');paint+=E('firstWinPaint');
    out.after=()=>{setTimeout(()=>{D.flash('🏆 '+tx('First win of the day!','أول فوز اليوم!')+` +${E('firstWinXp')} XP · +🪙${E('firstWinCoins')} · +🎨${E('firstWinPaint')}`);D.confetti()},1500)}}
  if(paint)out.upd[`users/${D.me}/sup/paint`]=(+sup.paint||0)+paint;
  if(canvas)out.upd[`users/${D.me}/sup/canvas`]=(+sup.canvas||0)+canvas;
  if(wood)out.upd[`users/${D.me}/sup/wood`]=(+sup.wood||0)+wood;
  if(paint||canvas||wood)out.upd[`users/${D.me}/supAt`]=serverTimestamp();
  out.msg=[paint?'🎨+'+paint:'',canvas?'🖼️+'+canvas:'',wood?'🪵+'+wood:''].filter(Boolean).join(' ');
  return out;
};

/* ---------- level-up rewards: coins every level, title bonus + a free frame, unlock pop-ups ---------- */
let lastLv=0,lvBusy=false;
async function levelRewards(){
  if(!D.me||D.isAdmin||lvBusy)return;const l=lvl();
  if(!lastLv){lastLv=l}
  const claimed=S.eco.lvClaim|0;
  if(!claimed){await update(r(`users/${D.me}/eco`),{lvClaim:l}).catch(()=>{});return} // first time: start counting from now
  if(l<=claimed)return;
  lvBusy=true;
  try{
    let coins=0,frames={},titles=[];
    for(let L0=claimed+1;L0<=l;L0++){coins+=E('levelUpCoins')*L0;if(L0%10===0){coins+=E('titleCoins');titles.push(L0);
      const best=FRAMES2.filter(f=>!f.event&&!f.titleOnly&&f.lv<=L0).sort((a,b)=>b.lv-a.lv)[0];if(best)frames[best.id]=(frames[best.id]|0)+1}}
    coins=Math.min(coins,600);
    const o={[`users/${D.me}/eco/lvClaim`]:l};for(const [id,n] of Object.entries(frames))o[`users/${D.me}/frames/${id}`]=(S.frames[id]|0)+n;
    if(Object.keys(frames).length)o[`users/${D.me}/lvFrameAt`]=serverTimestamp();
    await eco(o,{coinsDelta:coins});
    setTimeout(()=>unlockPop(claimed,l,coins,titles),2600);
  }catch(e){console.warn('lv rewards',e)}
  lvBusy=false;
}
function unlockPop(from,to,coins,titles){
  const items=[];for(let L0=from+1;L0<=to;L0++)items.push(...unlocksAt(L0).filter(x=>!x.startsWith('🪙')));
  const perk=PERKS.filter(p=>p.lv>from&&p.lv<=to);
  popup(`<div class="mjpop-ic">🎁</div><h2>${esc(tx('New things unlocked!','انفتحت لك أشياء جديدة!'))}</h2><p class="mjbig">+🪙 ${coins}</p>
    ${perk.map(p=>`<div class="warnbox">⭐ <b>${esc(tx('New perk','ميزة جديدة'))}:</b> ${esc(ar()?p.ar:p.en)}</div>`).join('')}
    ${items.length?`<p style="text-align:start">${items.map(esc).join('<br>')}</p>`:''}`,
    [{t:tx('Show me','وريني'),pri:1,fn:()=>perk.length?openWorkshop():openShop()},{t:tx('Nice!','حلو!')}]);
}
X.levelRewards=levelRewards;

/* ---------- announcements (admin) shown on the main menu ---------- */
let ANN=null;
function renderAnn(){const b=$('annBar');if(!b)return;const a=ANN;const on=a&&a.text&&(!a.until||a.until>D.now());b.hidden=!on;if(on)b.textContent='📢 '+(ar()?(a.ar||a.text):(a.text||a.ar))}

/* ---------- start ---------- */
let startedFor='';
export function start(){
  // every file is fetched at once, but they start one after another in this order: later files build on earlier ones
  // (with a slow file, the old look used to win: no tool pictures, old players row, end-of-turn card stuck)
  {const F=['paint','people','admin2','adm3','tut','play','room','game2','social2','join','chal','update','home2','nav','share','sounds'];
    for(const f of F){const l=document.createElement('link');l.rel='modulepreload';l.href=`./${f}.js?v=77`;document.head.appendChild(l)}
    (async()=>{for(const f of F)try{const m=await import(`./${f}.js?v=77`);m.init&&m.init()}catch(e){console.warn(f,e)}
      if(D.code)D.render(); // coming back into a running game: draw it again now that the new look is loaded
    })()}
  try{D.applyLang()}catch(e){}
  onValue(r('config/eco'),s=>{ECO={...ECO0,...(s.val()||{})};refreshOpen()},()=>{});
  onValue(r('config/events'),s=>{EVENTS=s.val()||{};refreshOpen()},()=>{});
  onValue(r('config/ann'),s=>{ANN=s.val();renderAnn()},()=>{});
  setInterval(()=>{
    if(!D.acct){startedFor='';return}
    if(startedFor!==D.me){startedFor=D.me;onLogin()}
    if(lvl()>lastLv&&lastLv)levelRewards();
    lastLv=Math.max(lastLv,lvl());
  },1000);
  X.onHome();
}
async function onLogin(){
  lastLv=0;wireMenu();watchEconomy();hookFirstPlay();applyMenuLook();renderAnn();
  setTimeout(levelRewards,4000);
  try{const u=(await get(r('users/'+D.me))).val()||{};
    const fresh=u.createdAt&&D.now()-u.createdAt<10*60000;
    const toured=!!((u.hints&&u.hints.tour)||localStorage.getItem('dg_tour'));
    if(fresh&&toured){localStorage.setItem('dg_welcomed_'+D.me,'1')} // the 6-stop tour shows once per account, even after logging in again
    else if(fresh){if(!welcomeScreen())startTour();localStorage.setItem('dg_news','major');try{localStorage.setItem('eya_seen_ver',X.APP_VER||'2.0')}catch(e){}}else{localStorage.setItem('dg_welcomed_'+D.me,'1');if(X.whatsNewDue?X.whatsNewDue():localStorage.getItem('dg_news')!=='major')setTimeout(()=>X.whatsNew(),1800)}
  }catch(e){}
}
X.refreshOpen=refreshOpen;

/* ---------- shared helpers for the other new files (paint.js, people.js, admin2.js) ---------- */
X.applyMenuLook=applyMenuLook;
Object.assign(X,{D,tx,ar,lvl,fmt,svgUrl,E,S,FRAMES2,FR,frameName,BGS,CCS,ccStyle,AVATARS2,BANNERS2,itemName,isOwned,unlockState,lockText,hasPerk,
  popup,page,closeMj,eco,openRefreshers,refreshOpen,walletHtml,helpTip,wireHelp,PERKS,PERK_LIMIT,perkLeft,perkUsedUpd,weekId,adminLog,openGift,pickGiftTarget,
  needMsg,openShop,openWorkshop,openRoad,supplySheet,tradeXp,eventOn,claimGifts});

/* ---------- What's new: Major update ---------- */
function whatsNew(){
  localStorage.setItem('dg_news','major');
  const L0=ar()?['🎨 ٥ فرش جديدة: قلم، توهّج، بخّاخ، شمع، هايلايتر','🪵 أدوات: صبغ وكانفس وخشب تجمعها من اللعب','🖼️ عبّر بفنّك: ارسم لوحات وحطها في معرضك مع برواز واسم','🏛️ المتحف: بيع، اشترِ، زايد، وقاعة المشاهير','🔨 الورشة: اصنع ٢٠ برواز','🛍️ متجر جديد: أفاتار، أغلفة، خلفيات، ألوان','🗺️ طريق المستويات وألقاب جديدة مع مزايا','👥 تابع اللاعبين بدال الأصدقاء','🎉 فئات جديدة ووضع الحفلة','💡 اقتراحات وكلّم الأدمن']
    :['🎨 5 new brushes: pen, glow, spray, crayon, marker','🪵 Supplies: paint, canvas and wood you earn by playing','🖼️ Express your art: make paintings for your Showroom, with frames and names','🏛️ The Museum: sell, buy, bid, and the Hall of Fame','🔨 The Workshop: craft 20 frames','🛍️ A new Shop: avatars, banners, backgrounds, colours','🗺️ The Level road, new titles and perks','👥 Follow players instead of friends','🎉 New categories and Party mode','💡 Suggestions & talk to admin'];
  popup(`<div class="mjpop-ic">✨</div><h2>${esc(tx("What's new · Major update",'الجديد · التحديث الكبير'))}</h2><div style="text-align:start;display:grid;gap:6px">${L0.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`,[{t:tx("Let's go!",'يلا!'),pri:1}]);
}
if(!X.whatsNew)X.whatsNew=whatsNew;

/* ---------- drawn icons instead of emojis: see icons.js ---------- */
X.ICO=(k,size)=>ico(k,size);
X.VERSION='2.0';
{const v=document.getElementById('homeVer'),v2=document.getElementById('loginVer');const put=()=>{const t=tx('Version','الإصدار')+' '+X.VERSION;if(v)v.textContent=t;if(v2)v2.textContent=t};put();X.homeVer=put;}


/* ---------- drawn icons on the main menu tiles ---------- */
(function menuIcons(){
  const set=(id,k)=>{const b=$(id);const mi=b&&b.querySelector('.mi');if(mi)mi.innerHTML=`<span class="ico-${k}" style="width:34px;height:34px;margin:0"></span>`};
  set('museBtn','museum');set('friendsBtn','friends');set('inboxBtn','messages');set('lbBtn','trophy');set('shopBtn','shop');set('sugBtn','idea');
  const ad=$('adminBtn');if(ad){const sp=ad.querySelector('span');if(sp&&sp.firstChild&&sp.firstChild.nodeType===3)sp.firstChild.nodeValue='';if(sp&&!sp.querySelector('.ico-shield'))sp.insertAdjacentHTML('afterbegin','<span class="ico-shield" style="width:22px;height:22px"></span> ')}
})();
