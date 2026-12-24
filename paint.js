/* Draw & Guess · Major update · paintings: Express your art, the painting page, selling, bidding,
   Sell to game / Break, the Museum Collection, Hall of Fame, My bids & sales, and title perks on paintings.

   Data (all paintings live in posts/{pid}):
   uid,name   = the artist (credit "by")        own,ownName = the owner (missing = the artist)
   word       = painting name ('' = Untitled)    fr = frame id    ex = 1 if made in Express your art
   mp         = 1 if it carries the Masterpiece name value          price = for sale (coins, painting part only)
   minBid     = lowest bid the owner accepts     lastSold = last sale total     rd = sale round (bids belong to a round)
   top        = {u,n,a} highest bid              st = 'c' in the Museum Collection, 'x' broken (kept for the admin)
   cp         = Collection price                 spot = spotlight until (time)   listedAt
   real       = the real artist after a forgery (only the admin reads it)       pov = painted over
   drafts/{owner}/{pid}   = the owner's Showroom.   users/{uid}/favs/{pid} = Favorites (max 6).
   bids/{pid}/{uid} = {a,n,at,rd}   users/{uid}/bids/{pid} = coins I am holding for that bid.
   hof/{id} = {pid,a,at,uid,name,own,ownName,word}  (Hall of Fame: every sale)
*/
const X=window.DGX,D=X.D;
const {tx,ar,lvl,fmt,E,S,FR,frameName,popup,page,closeMj,eco,helpTip,wireHelp,perkLeft,perkUsedUpd,hasPerk,adminLog}=X;
const {esc,r,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,equalTo,startAt,serverTimestamp,increment,$}=D;
const PC={};          // painting cache
const ART={};         // artist level cache (Masterpiece glow)
const MPLV=100;

/* ---------- small helpers ---------- */
const own=p=>p&&(p.own||p.uid);
const ownName=p=>p&&(p.own?p.ownName:p.name);
const isMine=p=>!!p&&own(p)===D.me;
const nameOf=p=>p&&p.word?p.word:tx('Untitled','بدون اسم');
const marketOn=()=>!D.isAdmin&&lvl()>=E('marketLevel');
const frameVal=f=>!f?0:f.price?f.price:Math.round((f.wood*E('buyWood')+f.paint*E('buyPaint'))/0.75);
const supVal=f=>!f?0:f.wood*E('sellWood')+f.paint*E('sellPaint');
const supUsed=p=>({canvas:p.ex?(+p.cv||1):0,paint:p.ex&&p.cv===undefined?2:(+p.pt||0)}); // older Express paintings didn't save paint: count 2 // supplies that went into the painting
const supCoins=p=>{const u=supUsed(p);return u.canvas*E('buyCanvas')+u.paint*E('buyPaint')};
const extraOf=p=>{const f=FR(p.fr);return (f?frameVal(f):0)+supCoins(p)+(p.mp?E('mpValue'):0)+(+p.cval||0)}; // + Daily challenge winner value
const lowestTotal=p=>extraOf(p)+E('minPrice'); // frame + supplies (+ name value) + the smallest painting price
function costBox(p){const f=FR(p.fr),u=supUsed(p),row=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:10px"><span>${a}</span><b>${b}</b></div>`;
  let h=`<div class="costbox" style="background:#2f5bff14;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14px;display:grid;gap:4px">`;
  h+=row('🖼️ '+esc(tx('Frame','البرواز'))+(f?' · '+esc(X.frameName?X.frameName(f):(f.en||'')):''),f?'🪙 '+fmt(frameVal(f)):esc(tx('None','بدون')));
  h+=row('🎨 '+esc(tx('Supplies','الأدوات'))+(u.canvas||u.paint?` · ${u.canvas?'canvas '+u.canvas:''}${u.canvas&&u.paint?', ':''}${u.paint?'paint '+u.paint:''}`.replace('canvas',tx('canvas','كانفس')).replace('paint',tx('paint','ألوان')):''),'🪙 '+fmt(supCoins(p)));
  if(p.mp)h+=row('✨ '+esc(tx('Name value','قيمة الاسم')),'🪙 '+fmt(E('mpValue')));
  h+=`<div style="border-top:1px dashed #8886;margin-top:2px;padding-top:4px">`+row(esc(tx('Added on top automatically','تنضاف تلقائيًا فوق سعرك')),'🪙 '+fmt(extraOf(p)))+`</div></div>`;
  return h}
const totalOf=p=>(p.price|0)+extraOf(p);
const gamePrice=p=>{const u=supUsed(p);return E('sellBase')+u.canvas*E('sellCanvas')+u.paint*E('sellPaint')+supVal(FR(p.fr))+(p.mp?E('mpValue'):0)+(+p.cval||0)};
X.gamePrice=p=>gamePrice(p);X.collPrice=p=>collPrice(p);
const breakGives=p=>{const f=FR(p.fr);return {canvas:1,wood:f?Math.floor(f.wood/2):0}};
const collPrice=p=>{const f=FR(p.fr),b=breakGives(p),bv=b.canvas*E('buyCanvas')+b.wood*E('buyWood');
  return Math.max(Math.ceil(gamePrice(p)*1.5),f?frameVal(f)+10:0,bv+1,E('minPrice'))};
const feeOf=a=>Math.ceil(a*E('museumFee')/100);
const afterFee=a=>a-feeOf(a);
const showroomMax=()=>D.isAdmin?E('showroomMax'):Math.min(E('showroomMax'),E('showroomStart')+Math.floor(lvl()/2)); // one more at every even level, the same as the Level road says
X.showroomMax=showroomMax;
const feeLine=a=>`<div class="feeline">🏛️ ${esc(tx(`Museum fee ${E('museumFee')}%`,`عمولة المتحف ${E('museumFee')}٪`))} · ${esc(tx("You'll receive",'بيوصلك'))} 🪙 ${fmt(afterFee(a))}</div>`;
const sleep=ms=>new Promise(f=>setTimeout(f,ms));

// read a whole painting. (get() can hand back only part of a painting when another screen is listening to a piece of it,
// e.g. its likes or comments; a one-time listener always waits for the full painting.)
const once=path=>new Promise(res=>{let done=false;try{const off=onValue(r(path),sn=>{if(done)return;done=true;res(sn.val());try{off()}catch(e){}},()=>{if(!done){done=true;res(null)}},{onlyOnce:true})}catch(e){get(r(path)).then(x=>res(x.val())).catch(()=>res(null))}});
X.onceVal=once;
async function loadP(pid,fresh){
  if(!D.okPid(pid))return null;
  if(!fresh&&PC[pid])return PC[pid];
  let v=await once('posts/'+pid);if(v&&!(v.uid&&v.img))v=null; // half-saved / leftover entries are treated as gone
  if(v){PC[pid]=v;D.postCache[pid]=v}else delete PC[pid]; // never removes anything from a Showroom: a failed read is not a missing painting
  return v;
}
async function artistGlow(uid){
  if(ART[uid]!=null)return ART[uid];
  try{const xp=(await get(r(`users/${uid}/xp`))).val()|0;ART[uid]=D.levelOf(xp)>=MPLV}catch(e){ART[uid]=false}
  return ART[uid];
}
/* credit colour: the owner's chosen colour shows on the "by" name of paintings they bought */
const CC={};
/* credit colours are watched live: when a player changes theirs, open pages redraw at once */
const CCW={};let ccT=0;
function ccRedraw(){clearTimeout(ccT);ccT=setTimeout(()=>{try{const pt=$('ptPg');if(pt&&!pt.hidden&&ppPid)openPainting(ppPid);const mu=$('musePg2');if(mu&&!mu.hidden)openMuseum();const pr=$('prPg2');if(pr&&!pr.hidden&&X.refreshProfile)X.refreshProfile()}catch(e){}},250)}
function ccWatch(uid){if(CCW[uid]||!D.okId(uid))return;let first=true;
  try{CCW[uid]=onValue(r(`users/${uid}/prof/cc`),s=>{const v=s.val()||null;const ch=CC[uid]!==undefined&&CC[uid]!==v;CC[uid]=v;if(uid===D.me&&S.prof)S.prof.cc=v;if(!first&&ch)ccRedraw();first=false},()=>{})}catch(e){}}
X.ccWatch=ccWatch;
async function ownerCc(uid){ccWatch(uid);if(CC[uid]!==undefined)return CC[uid];try{CC[uid]=(await get(r(`users/${uid}/prof/cc`))).val()||null}catch(e){CC[uid]=null}return CC[uid]}
let WALL={},wallOff=null;
function watchWall(){if(wallOff){try{wallOff()}catch(e){}}WALL={};if(!D.me)return;let first=true;
  let sig='';wallOff=onValue(r('wall'),sn=>{const w=sn.val()||{},n={};for(const v of Object.values(w))if(v&&!v.arch&&D.okPid(v.pid))n[v.pid]=1;
    const ns=JSON.stringify(w),ch=ns!==sig;sig=ns;WALL=n;if(!first&&ch)ccRedraw();first=false},()=>{})} // new, removed or re-ordered wall paintings show live
X.watchWall=watchWall;
// put back any painting you own that is missing from your Showroom (1.14 could drop some when a read failed)
async function restoreShowroom(){if(!D.me||D.isAdmin)return;
  try{const [a,b,dr]=await Promise.all([get(query(r('posts'),orderByChild('own'),equalTo(D.me))),get(query(r('posts'),orderByChild('uid'),equalTo(D.me))),get(r('drafts/'+D.me))]);
    const have=dr.val()||{},all={...(b.val()||{}),...(a.val()||{})},o={};
    for(const [pid,p] of Object.entries(all)){if(!p||!D.okPid(pid)||have[pid]||p.st==='x')continue;const own=p.own||p.uid;if(own!==D.me)continue;o[`drafts/${D.me}/${pid}`]=+p.at||D.now()}
    if(Object.keys(o).length)await update(r(),o)}catch(e){console.warn('restore',e)}}
// tapping the badge explains it (and doesn't open the card underneath)
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.wallb');if(!b)return;e.stopPropagation();e.preventDefault();
  popup(`<div class="mjpop-ic">⭐</div><h2>${esc(tx('On the Admin\'s wall','على جدار الأدمن'))}</h2><p class="mjsub">${esc(tx('The admin admired this painting so much that he hung it on his own wall. A true honour for the artist! 🎨','الأدمن عجبته هاللوحة جدًا، وعلّقها على جداره الخاص. شرف كبير للرسّام! 🎨'))}</p>`,[{t:tx('Nice!','حلو!'),pri:1}])},true);
const wallBadge=pid=>pid&&WALL[pid]?`<span class="wallb" title="${esc(tx('On the Admin\'s wall','على جدار الأدمن'))}">⭐ ${esc(tx('Admin\'s wall','جدار الأدمن'))}</span>`:'';
async function byHtml(p,big){
  const glow=await artistGlow(p.uid),o=own(p);
  let st='';if(!glow&&o&&o!=='museum'){const cc=o===D.me?(S.prof&&S.prof.cc)||null:await ownerCc(o);if(cc)st=X.ccStyle(cc)}
  return `<span class="byn${glow?' glowname':''}${big?' big':''}" data-prof="${esc(p.uid)}" data-pn="${esc(p.name)}" style="${st}">${esc(tx('by','بريشة'))} ${esc(D.n15(p.name))}</span>`;
}
/* a painting in its frame */
function framed(p,size,cls=''){
  const f=FR(p&&p.fr);const fs=f?f.css:'border:3px solid #e3e6ee';
  const src=p&&D.IMG_RE.test(p.img||'')||String(p&&p.img||'').startsWith('data:image')?p.img:'';
  return `<span class="pframe ${cls}" style="${fs};${size?`width:${size}px;height:${size}px`:''}">${src?`<img alt="" loading="lazy" src="${src}">`:'<i class="pfgone">🖼️</i>'}</span>`;
}
X.framed=framed;X.loadP=loadP;X.likeIt=(...a)=>likeIt(...a);X.buyIt=(...a)=>buyIt(...a);X.makeOffer=(...a)=>makeOffer(...a);X.acceptOffer=(...a)=>acceptOffer(...a);X.declineOffer=(...a)=>declineOffer(...a);X.counterOffer=(...a)=>counterOffer(...a);X.acceptCounter=(...a)=>acceptCounter(...a);X.totalOf=p=>totalOf(p);X.afterFee=a=>afterFee(a);X.OFFER_DAYS=3;X.PC=PC;X.byHtml=byHtml;X.nameOf=nameOf;X.ownOf=own;

async function notify(uid,o){if(!uid||uid===D.me)return;try{const k=push(r('notifs/'+uid)).key;await set(r(`notifs/${uid}/${k}`),{from:D.me,fromName:D.acct.name,at:serverTimestamp(),...o})}catch(e){console.warn('notify',e)}}
X.notify=notify;
function payTo(uid,o){const k=push(r('gifts/'+uid)).key;return {[`gifts/${uid}/${k}`]:{from:D.me,fromName:D.acct.name,at:serverTimestamp(),...o}}}

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
.shprev{display:flex;gap:14px;align-items:center;background:#f3f1fb;color:#1d1b2e;border-radius:20px;padding:12px;text-align:start}.shprev>div{min-width:0}.shprev b{font-size:18px;display:block;overflow-wrap:anywhere}.shprev small{color:#7a7594;font-weight:700;font-size:15px}.shprev .pframe{flex:none}
.shout{width:100%;padding:15px;font-size:17px;border-radius:18px;background:#3b5bfd;border:0;color:#fff;font-weight:900}.shout:disabled{background:#b9c3f3;color:#fff;opacity:1}
.shsub{color:var(--mute,#7a7594);font-size:13px;font-weight:700;text-align:center}.shor{font-weight:900;margin-top:4px}.shlist{display:grid;gap:6px;max-height:34vh;overflow:auto}
.mjcard .wallb{margin-inline-start:0}.wallb{cursor:pointer;display:inline-block;background:linear-gradient(90deg,#ffd34d,#ffb03b);color:#3a2a00;border-radius:8px;padding:1px 6px;font-size:10.5px;font-weight:900;white-space:nowrap;margin-inline-start:6px;vertical-align:middle}
.pframe{display:block;position:relative;box-sizing:border-box;background:#fff;aspect-ratio:1;overflow:hidden;border-radius:4px}
.pframe img{display:block;width:100%;height:100%;object-fit:cover;background:#fff}
.byn{font-weight:700;font-size:12px;cursor:pointer}.byn.big{font-size:15px}
.feeline{font-size:12.5px;color:#5b5f6b;background:#f4f5f9;border-radius:10px;padding:6px 10px;margin-top:6px}
.tile2 .likec{position:absolute;top:6px;inset-inline-end:6px;z-index:3;background:#fff;color:#24203a;border-radius:10px;padding:1px 7px;font-weight:800;font-size:12px;box-shadow:0 1px 4px #0003}
.tile2 .wallst{position:absolute;top:4px;inset-inline-start:6px;z-index:3;font-size:16px;filter:drop-shadow(0 1px 2px #0006)}
.tile2 .offtag{position:absolute;bottom:6px;inset-inline-start:6px;z-index:3;background:#2fbf71;color:#fff;border-radius:8px;padding:2px 7px;font-weight:800;font-size:11px}
.tile2 .byline{color:#8a85a5;font-size:13px;font-weight:600}.tile2 .bypurp{color:#7b4dff;font-weight:800;font-size:12px;cursor:pointer}
.tile2 .salerow{gap:6px;justify-content:flex-start!important}.pricetag{color:#1f9d55;font-weight:900;font-size:13px}.buytag{background:#2fbf71;color:#fff;border-radius:8px;padding:1px 8px;font-weight:800;font-size:12px}.nfs{color:#8a85a5;font-weight:700;font-size:12px}
.mjcard{display:flex;flex-direction:column;gap:4px;border:1px solid var(--line);border-radius:14px;padding:6px;background:var(--bg,#fff);text-align:start;cursor:pointer}
.mjcard .t{font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mjcard .row2{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:12px}
.ptag{background:#ffe27a;color:#3a2a00;border-radius:8px;padding:2px 7px;font-weight:800;font-size:12px}
.btag{background:#efe5ff;color:#5b2bbf;border-radius:8px;padding:2px 7px;font-weight:800;font-size:12px}
.ltag{font-size:11px;color:#777}
.spotb{position:absolute;top:4px;inset-inline-start:4px;background:#ffd34d;color:#3a2600;border-radius:8px;font-size:11px;font-weight:800;padding:1px 6px;z-index:2}
.pcwrap{position:relative}
.pbig{width:min(86vw,420px);margin:0 auto}
.ptitle2{display:flex;align-items:center;justify-content:center;gap:10px;font-size:20px;font-weight:800;text-align:center}
.pmeta{text-align:center;font-size:14px;color:#5b5f6b;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.pbox{border:1px solid var(--line);border-radius:16px;padding:12px;display:grid;gap:8px;background:var(--panel)}
.pbox .big{font-size:24px;font-weight:900}
.pacts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pacts button{min-height:44px;font-size:14px}
.cmt{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line)}
.cmt b{cursor:pointer}
.hof .mjsub{color:#7a5b00}.hof{color:#3a2600;background:linear-gradient(90deg,#fff4c2,#ffe27a,#fff4c2);border-radius:16px;padding:8px 10px;display:flex;gap:8px;align-items:center;overflow-x:auto}
.hof .m{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:72px;font-size:11px;font-weight:800;cursor:pointer}
.offbox{display:grid;gap:8px;margin-top:8px;padding:10px;border-radius:14px;background:var(--panel);border:1px solid var(--line)}.offrow{display:grid;gap:6px;padding:8px 0;border-top:1px solid var(--line)}.offmsg{font-style:italic;font-size:13px;opacity:.85;margin-top:2px}.offbtns{display:flex;gap:6px;flex-wrap:wrap}.offbtns .mini{min-height:34px;font-size:13px}
.mjbadge{background:#e03131;color:#fff;border-radius:10px;padding:0 7px;font-size:12px;font-weight:800;margin-inline-start:6px}
.mbar{display:flex;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:14px;padding:10px 12px;font-weight:800;background:var(--panel);cursor:pointer}
.filt{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
.filt button{flex:none;min-height:32px;padding:0 11px;border-radius:20px;font-size:13px}
.filt button.on{background:#1b1d24;color:#fff}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid1{display:grid;grid-template-columns:1fr;gap:12px}
.medal1{box-shadow:0 0 0 3px #ffd34d}.medal2{box-shadow:0 0 0 3px #c0c6cf}.medal3{box-shadow:0 0 0 3px #d08b4a}
.hrow{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:8px}
.hrow .grow{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:13px}
.st-g{color:#1f9a4a;font-weight:800}.st-r{color:#e03131;font-weight:800}
#exBar{display:grid;gap:6px;padding:4px 0}
#exBar .exrow{display:flex;gap:8px;align-items:center}
#exBar input{flex:1;min-height:40px;border-radius:12px;border:1px solid var(--line);padding:0 10px;font-size:15px}
#exCost{color:#1b1d24;font-size:13px;font-weight:700;background:#fff8e1;border:1px solid #ffd98a;border-radius:10px;padding:5px 10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#exCost .bad{color:#e03131}
#exFrameBtn{min-height:40px;white-space:nowrap}
.exprev{position:absolute;inset:0;pointer-events:none;box-sizing:border-box}
`;document.head.appendChild(css);

/* =====================================================================
   EXPRESS YOUR ART
   ===================================================================== */
let exOn=false,exFrame=null,exPaintOver=null,exChal=null;X.exChalOn=()=>!!exChal;
X.expressOn=()=>exOn;
function usedFancy(){const set=new Set();for(const s of D.aStrokes||[])if(s.b)set.add(s.b);return set.size}
function exCostNow(){return {canvas:exPaintOver?0:1,paint:usedFancy()+(exPaintOver?E('perkPaintOverPaint'):0)}}
X.expressCost=function(){
  if(!exOn)return;const el=$('exCost');if(!el)return;const c=exCostNow(),a=D.isAdmin;
  const hc=a?Infinity:S.sup.canvas|0,hp=a?Infinity:S.sup.paint|0;
  el.innerHTML=`<span>${esc(tx('Cost','التكلفة'))}:</span><span class="${hc<c.canvas?'bad':''}">🖼️ ${c.canvas}</span><span class="${hp<c.paint?'bad':''}">🎨 ${c.paint}</span>
    <span style="opacity:.75">${esc(tx('You have','عندك'))} 🖼️ ${a?'∞':hc} · 🎨 ${a?'∞':hp}</span><button class="help" data-help="express" style="margin-inline-start:auto">?</button>`;
  wireHelp(el);
};
/* ---- 2.0 Express your art (while drawing · Last touch · Saved · Finish it later) ---- */
function ensureExBar(){
  const pg=$('artPg'),bar=pg.querySelector('.bar');bar.classList.add('exbar2');
  let nm=$('exName');if(!nm){nm=document.createElement('input');nm.id='exName';nm.maxLength=30;nm.autocomplete='off';bar.querySelector('.ptitle').after(nm)}
  nm.placeholder='✏️ '+tx('Name it','سمّها');nm.setAttribute('aria-label',tx('Name your painting','سمّ لوحتك'));nm.hidden=false;
  $('asave').textContent=tx('Done','تم')+' ✓';
  let b=$('exBar');if(!b){b=document.createElement('div');b.id='exBar';bar.after(b)}
  b.innerHTML=`${exChal?`<div id="exChalStrip"><span class="thn">🔥 <i class="thl">${esc(tx('Theme:','الموضوع:'))}</i> ${esc(exChal.emo||'')} ${esc(exChal.name||'')}</span><span data-chleft></span></div>`:''}<div id="exCost"></div>`;b.hidden=false;
  if(exChal){const tick=()=>{const el=b.querySelector('[data-chleft]');if(!el||!exChal){clearInterval(t);return}el.textContent='⏱️ '+(X.chalLeft?X.chalLeft():'')};tick();const t=setInterval(tick,30000)}
  const pv=$('abw').querySelector('.exprev');if(pv)pv.style.display='none'; // the frame is picked on Last touch
}
function exOff(){exOn=false;exPaintOver=null;exChal=null;const cs=$('exChalStrip');if(cs)cs.hidden=true;X.artBg=null;const n=$('exName');if(n){n.disabled=false;n.hidden=true;n.value=''}const b=$('exBar');if(b)b.hidden=true;
  $('artPg').querySelector('.bar').classList.remove('exbar2');$('asave').textContent=D.T('artSave');lastAuto=''}
function paintExFrame(){}
function curName(){return(($('exName')&&$('exName').value)||'').trim().replace(/\s+/g,' ').slice(0,30)}
function exThumb(sz=480,q=.75){const t=document.createElement('canvas');t.width=t.height=sz;t.getContext('2d').drawImage(D.artBase,0,0,sz,sz);return t.toDataURL('image/jpeg',q)}
/* unfinished painting: one per account, kept in Firebase so it survives closing the app or switching phones */
S.unfin=null;let unfOff=null,lastAuto='';
function watchUnfin(){if(unfOff)try{unfOff()}catch(e){}S.unfin=null;if(!D.me)return;unfOff=onValue(r(`users/${D.me}/unfin`),sn=>{S.unfin=sn.val();menuStrip()},()=>{})}
X.watchUnfin=watchUnfin;
const unfPath=()=>`users/${D.me}/${exChal?'cunfin':'unfin'}`;
async function saveUnfin(quiet){
  if(!exOn||exPaintOver)return false;const st=D.aStrokes||[];if(!st.length&&!curName())return false;
  const js=JSON.stringify(st);if(js.length>500000){if(!quiet)D.toast(tx('This drawing is too big to keep for later.','الرسمة كبيرة وايد عشان تنحفظ لبعدين.'),true);return false}
  const v={s:js,n:curName()||null,fr:exFrame||null,at:serverTimestamp(),img:exThumb(160,.6)};
  try{await set(r(unfPath()),v);lastAuto=String(st.length)+'|'+v.n+'|'+v.fr;return true}catch(e){if(!quiet)D.wErr(e);return false}
}
// auto-save every few seconds while drawing, so a dead phone never loses the painting
setInterval(()=>{if(!exOn||exPaintOver||$('artPg').hidden)return;const st=D.aStrokes||[];const sig=String(st.length)+'|'+(curName()||null)+'|'+(exFrame||null);if(sig===lastAuto||!st.length)return;saveUnfin(true)},5000);
function clearUnfin(){return remove(r(unfPath())).catch(()=>{})}
function menuStrip(){
  const card=$('artBar');if(!card)return;let st=card.querySelector('.unfstrip');const u=S.unfin;
  if(!u){if(st)st.remove();return}
  if(!st){st=document.createElement('span');st.className='unfstrip';card.appendChild(st)}
  st.innerHTML=`${u.img?`<img alt="" src="${esc(u.img)}">`:'<i class="uimg">🖼️</i>'}<span class="ut"><small>⏳ ${esc(tx('Unfinished painting','لوحة غير مكتملة'))}</small><b>${esc(u.n||tx('Untitled','بدون اسم'))}</b></span><span class="ugo">${esc(tx('Finish it ›','كمّلها ›'))}</span>`;
}
function restoreUnfin(u){
  let st=[];try{st=JSON.parse(u.s||'[]')}catch(e){}
  const A=D.aStrokes;if(A){A.length=0;for(const x of st)A.push(x)}D.artRebuild();
  $('exName').value=u.n||'';exFrame=u.fr||null;lastAuto=String(st.length)+'|'+(u.n||null)+'|'+(u.fr||null);X.expressCost();
}
function openExpress(opts={}){
  if(!D.acct)return;
  if(opts.chal){exChal=opts.chal}else exChal=null;
  if(!exChal&&!opts.paintOver&&!opts.fresh&&!opts.resume&&S.unfin){ // coming back to an unfinished painting
    const u=S.unfin,dt=u.at?new Date(+u.at).toLocaleDateString(D.ui==='ar'?'ar':'en-US',{month:'short',day:'numeric'}):'';
    popup(`<div class="unfpop"><h2>⏳ ${esc(tx('You have an unfinished painting','عندك لوحة ما خلصت'))}</h2>${u.img?`<img alt="" src="${esc(u.img)}">`:''}<b>${esc(u.n||tx('Untitled','بدون اسم'))}</b><small>${esc(dt)}</small></div>`,
      [{t:'✏️ '+tx('Finish it','كمّلها'),pri:1,fn:()=>openExpress({resume:1})},{t:'🗑️ '+tx('Clear it and start a new one','امسحها وابدأ وحدة جديدة'),fn:()=>popup(`<h2>${esc(tx(`Clear "${u.n||'Untitled'}"?`,`تمسح "${u.n||'بدون اسم'}"؟`))}</h2><p class="mjsub">${esc(tx('It will be gone for good. No supplies were used.','بتروح للأبد. ما انصرفت أي أدوات.'))}</p>`,[{t:tx('Clear it','امسحها'),danger:1,fn:async()=>{await clearUnfin();S.unfin=null;openExpress({fresh:1})}},{t:tx('Cancel','إلغاء')}])},{t:tx('Close','إغلاق')}]);
    return;
  }
  if(!D.isAdmin&&!opts.paintOver&&!opts.resume&&(S.sup.canvas|0)<1){
    popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('You need a canvas','تحتاج كانفس'))}</h2><p>${esc(tx('Every painting uses 1 canvas. You get canvas by drawing in games, from the daily reward, or in the Shop.','كل لوحة تاخذ كانفس واحد. تحصّل كانفس لما ترسم في اللعب، من الهدية اليومية، أو من المتجر.'))}</p>`,
      [{t:'🛍️ '+tx('Buy more','اشترِ أكثر'),pri:1,fn:()=>X.openShop('supplies')},{t:tx('Close','إغلاق')}]);return;
  }
  exOn=true;exFrame=null;exPaintOver=opts.paintOver||null;
  D.openArtStudio();ensureExBar();if(exChal)setTimeout(()=>X.expressCost(),50);
  X.artBg=null;$('exName').value='';$('exName').disabled=false;
  if(exPaintOver){const img=new Image();img.onload=()=>{X.artBg=img;D.artRebuild();X.expressCost()};img.src=exPaintOver.img;
    $('exName').value=exPaintOver.word||'';$('exName').disabled=true;exFrame=exPaintOver.fr||null}
  if(opts.resume&&S.unfin&&!exChal)setTimeout(()=>restoreUnfin(S.unfin),60);
  if(exChal&&opts.resume&&exChal.unfin)setTimeout(()=>restoreUnfin(exChal.unfin),60);
  setTimeout(()=>X.expressCost(),80);X.expressCost();
}
X.openExpress=openExpress;
X.exSaveAny=()=>{exOn=true;exPaintOver=null;ensureExBar();exSave()};
X.expressCost=function(){
  if(!exOn)return;{const used=new Set();for(const s of D.aStrokes||[])if(s.b)used.add(s.b);window.D_used=used;if(!$('artPg').hidden&&document.querySelector('#artPg [data-br]')&&!document.querySelector('#artPg [data-br] .ct')&&window.__renderBrushes)window.__renderBrushes(); /* the row was drawn before the page opened: put the paint tags on */document.querySelectorAll('#artPg [data-br]').forEach(b=>{const c=b.querySelector('.ct');if(c&&c.hidden!==used.has(b.dataset.br))c.hidden=used.has(b.dataset.br)})} /* a brush's paint tag goes away once you've used it in this painting */const el=$('exCost');if(!el)return;const c=exCostNow(),a=D.isAdmin;
  const hc=a?'∞':S.sup.canvas|0,hp=a?'∞':S.sup.paint|0;
  el.innerHTML=`<span class="excl"><i class="lg">${esc(tx('This painting uses','هاللوحة تستخدم'))}</i><i class="sm">${esc(tx('Uses','تستخدم'))}</i> 🖼️ <b>${c.canvas}</b> <i class="lg">${esc(tx('canvas','كانفس'))}</i> · 🎨 <b>${c.paint}</b> <i class="lg">${esc(tx('paint','ألوان'))}</i></span><span class="exch">${esc(tx('You have','عندك'))} 🖼️ ${hc} · 🎨 ${hp}</span>`;
};
// Cancel while drawing: keep it for later, throw it away, or keep drawing
$('artPg').querySelector('[data-back]').addEventListener('click',e=>{
  if(!exOn)return;D.keepShape();const st=D.aStrokes||[];
  if(exPaintOver||(!st.length&&!curName())){clearUnfinIfEmpty();exOff();return}
  e.stopImmediatePropagation();e.preventDefault();const nm=curName();
  popup(`<div class="mjpop-ic">🎨</div><h2>${esc(tx('Leave your painting?','تطلع من لوحتك؟'))}</h2><p class="mjsub">${esc(nm?tx(`"${nm}" isn't saved to your Showroom yet.`,`"${nm}" ما انحفظت في معرضك للحين.`):tx("It isn't saved to your Showroom yet.",'ما انحفظت في معرضك للحين.'))}</p>`,
    [{t:'⏳ '+tx('Keep it for later','خلها لبعدين'),pri:1,fn:async()=>{if(await saveUnfin())leaveStudio('⏳ '+tx('Kept for later','انحفظت لبعدين'))}},
     {t:'🗑️ '+tx('Throw it away','ارمها'),danger:1,fn:async()=>{await clearUnfin();leaveStudio()}},{t:tx('Keep drawing','كمّل رسم')}]);
},true);
function clearUnfinIfEmpty(){}
function leaveStudio(msg){exOff();try{D.backPage()}catch(e){}if(msg)D.toast(msg)}
X.exPark=()=>{if(!exOn)return;D.keepShape();const st=D.aStrokes||[];if(st.length&&!exPaintOver)saveUnfin(true).catch(()=>{});try{closeMj('exLastPg')}catch(e){}leaveStudio()}; // a game starts while you draw: the painting waits for you as unfinished
// Done runs first while Express is on
$('asave').addEventListener('click',e=>{if(!exOn)return;e.stopImmediatePropagation();D.keepShape();exSave()},true);
function exSave(force){
  const strokes=D.aStrokes||[];
  if(!strokes.length&&!exPaintOver){$('anote').textContent=tx('Draw something first!','ارسم شي أول!');return}
  const name=curName();
  if(name&&D.hasBad(name)){$('anote').textContent=tx('Please pick a nicer name.','اختر اسم أحلى.');return}
  if(exPaintOver){doExSave(name);return}
  if(!force&&!name){popup(`<div class="mjpop-ic">✏️</div><h2>${esc(tx("There's no name",'ما في اسم'))}</h2><p class="mjsub">${esc(tx('Untitled paintings can only be named later by an owner with the right title perk.','اللوحات اللي بدون اسم ما ينحط لها اسم بعدين إلا من مالك عنده ميزة اللقب.'))}</p>`,
    [{t:'✏️ '+tx('Add a name','أضف اسم'),pri:1,fn:()=>$('exName').focus()},{t:tx('Save anyway','احفظ كذا'),fn:()=>exSave(true)}]);return}
  openLast();
}
/* Last touch: pick a frame, see the cost, then Save or Finish it later */
let lastImg='';
function openLast(){
  lastImg=exThumb(480,.8);const name=curName(),mine=X.FRAMES2.filter(f=>D.isAdmin||(S.frames[f.id]|0)>0);
  const c=exCostNow(),a=D.isAdmin,hc=a?Infinity:S.sup.canvas|0,hp=a?Infinity:S.sup.paint|0,short=!a&&(hc<c.canvas||hp<c.paint);
  const fr=f=>f?f.css:'border:3px dashed #cfd3de';const sample='<span class="lsmp"></span>';const ch=!!exChal;if(ch)exFrame=null;
  const h=`<div class="lthead"><button class="ltback" data-ltback>← ${esc(tx('Keep drawing','كمّل رسم'))}</button><b>✨ ${esc(tx('Last touch','اللمسة الأخيرة'))}</b></div>
    <div class="ltprev"><span class="ltfr" style="${fr(FR(exFrame))}"><img alt="" src="${lastImg}"></span></div>
    <div class="ltname">${name?`"${esc(name)}"`:esc(tx('Untitled','بدون اسم'))} ✏️</div><div class="ltby">${esc(tx('by','بريشة'))} ${esc(D.acct.name)}</div>
    ${ch?'':`<div class="ltsec">${esc(tx('Your frames','براويزك'))}</div>`}
    <div class="ltgrid"${ch?' hidden':''}><button class="ltf${exFrame?'':' on'}" data-ltf=""><span class="lfr" style="${fr(null)}">${sample}</span><b>${esc(tx('None','بدون'))}</b></button>
      ${mine.map(f=>`<button class="ltf${exFrame===f.id?' on':''}" data-ltf="${f.id}"><span class="lfr" style="${f.css}">${sample}</span><b>${esc(frameName(f))}</b><small>×${a?'∞':S.frames[f.id]|0}</small></button>`).join('')}</div>
    <div class="ltcost${short?' bad':''}">${short?`<div class="ltwarn">⚠️ ${esc(tx('Not enough to save this painting','ما يكفي عشان تحفظ هاللوحة'))}</div>`:`<div class="ltct">${esc(ch?tx('Entering uses','الدخول يستخدم'):tx('Saving this painting uses','حفظ هاللوحة يستخدم'))}</div>`}
      <div class="ltrow"><span class="ltit"><i class="ico-easel">🖼️</i><b class="${hc<c.canvas?'r':''}">${c.canvas}</b><small>${esc(tx('Canvas','كانفس'))}</small></span><span class="ltit"><i>🎨</i><b class="${hp<c.paint?'r':''}">${c.paint}</b><small>${esc(tx('Paint','ألوان'))}</small></span>
      <span class="lthave"><small>${esc(tx('You have','عندك'))}</small><span class="lthv">🖼️ ${a?'∞':hc} · 🎨 ${a?'∞':hp}</span></span></div></div>
    <div class="ltbtns"><button class="ltlater" data-ltlater>⏳ ${esc(tx('Finish it later','كمّلها بعدين'))}</button>${ch?`<button class="ltsave chal" data-ltsave>🔥 ${esc(tx('Enter the challenge','ادخل التحدي'))}</button>`:`<button class="ltsave" data-ltsave>🖼️ ${esc(tx('Save to my Showroom','احفظها في معرضي'))}</button>`}</div>`;
  const el=page('exLastPg','✨ '+tx('Last touch','اللمسة الأخيرة'),h);el.classList.add('exl2');
  el.querySelector('[data-ltback]').onclick=()=>{el.hidden=true}; // back to the board exactly as left
  el.querySelectorAll('[data-ltf]').forEach(b=>b.onclick=()=>{exFrame=b.dataset.ltf||null;el.querySelectorAll('[data-ltf]').forEach(x=>x.classList.toggle('on',x===b));el.querySelector('.ltfr').style.cssText=fr(FR(exFrame))});
  el.querySelector('[data-ltsave]').onclick=()=>exChal?chalEnter():doExSave(curName());
  el.querySelector('[data-ltlater]').onclick=()=>finishLater();
}
async function chalEnter(){ // Daily challenge: pay the supplies now and send the entry
  const c=exCostNow(),name=curName();
  if(!D.isAdmin&&((S.sup.canvas|0)<c.canvas||(S.sup.paint|0)<c.paint)){const miss=[];if((S.sup.canvas|0)<c.canvas)miss.push(`🖼️ ${c.canvas-(S.sup.canvas|0)} ${tx('canvas','كانفس')}`);if((S.sup.paint|0)<c.paint)miss.push(`🎨 ${c.paint-(S.sup.paint|0)} ${tx('paint','ألوان')}`);
    popup(`<div class="mjpop-ic">🎨</div><h2>${esc(tx('Not enough supplies — your drawing is safe','ما عندك أدوات كافية — رسمتك بأمان'))}</h2><p class="mjsub">${esc(tx("You're missing:",'ينقصك:'))} <b style="color:#e0283c">${esc(miss.join(' · '))}</b></p>`,[{t:'🛍️ '+tx('Get more in the Shop','جيب أكثر من المتجر'),pri:1,fn:()=>X.openShop('supplies')},{t:'⏳ '+tx('Finish it later','كمّلها بعدين'),fn:()=>finishLater()},{t:tx('Close','إغلاق')}]);return}
  let img=exThumb(480,.75);if(img.length>190000)img=exThumb(480,.5);
  const sb=document.querySelector('#exLastPg [data-ltsave]');if(sb)sb.disabled=true;
  try{const ok=await X.chalSubmit({img,name,cost:c});if(ok){exOff();closeMj('exLastPg');try{D.backPage()}catch(e){}X.openChallenge&&X.openChallenge()}}catch(e){D.wErr(e)}finally{if(sb)sb.disabled=false}
}
X.exCostNow=()=>exCostNow();
async function finishLater(){
  const go=async()=>{if(await saveUnfin()){const ch=!!exChal;closeMj('exLastPg');leaveStudio('⏳ '+(ch?tx('Saved. Finish your entry before the challenge ends.','انحفظت. كمّل رسمتك قبل ما يخلص التحدي.'):tx('Saved for later. Open Express your art to finish it.','انحفظت لبعدين. افتح عبّر بفنّك عشان تكمّلها.')));if(ch&&X.openChallenge)X.openChallenge()}};
  if(!exChal&&S.unfin&&S.unfin.at&&lastAuto==='')return popup(`<h2>${esc(tx('Replace your other unfinished painting?','تبدّل لوحتك الثانية اللي ما خلصت؟'))}</h2><p class="mjsub">${esc(S.unfin.n||tx('Untitled','بدون اسم'))}</p>`,[{t:tx('Replace it','بدّلها'),pri:1,fn:go},{t:tx('Cancel','إلغاء')}]);
  go();
}
async function doExSave(name){
  const c=exCostNow();
  if(!D.isAdmin&&((S.sup.canvas|0)<c.canvas||(S.sup.paint|0)<c.paint)){
    const miss=[];if((S.sup.canvas|0)<c.canvas)miss.push(`🖼️ ${c.canvas-(S.sup.canvas|0)} ${tx('canvas','كانفس')}`);if((S.sup.paint|0)<c.paint)miss.push(`🎨 ${c.paint-(S.sup.paint|0)} ${tx('paint','ألوان')}`);
    popup(`<div class="mjpop-ic">🎨</div><h2>${esc(tx('Not enough supplies — your painting is safe','ما عندك أدوات كافية — لوحتك بأمان'))}</h2><p class="mjsub">${esc(tx("You're missing:",'ينقصك:'))} <b style="color:#e0283c">${esc(miss.join(' · '))}</b></p>`,
      [{t:'🛍️ '+tx('Get more in the Shop','جيب أكثر من المتجر'),pri:1,fn:()=>X.openShop('supplies')},{t:'⏳ '+tx('Finish it later','كمّلها بعدين'),fn:()=>finishLater()},{t:tx('Close','إغلاق')}]);return}
  if(exFrame&&!D.isAdmin&&(S.frames[exFrame]|0)<1){exFrame=null;D.toast(tx('That frame is used up.','خلص هذا البرواز.'),true);if(!exPaintOver)openLast();return}
  let img=exThumb(480,.75);if(img.length>190000)img=exThumb(480,.5);
  if(img.length>190000){D.toast(tx('This drawing is too big to save. Try fewer details.','الرسمة كبيرة وايد. جرّب تفاصيل أقل.'),true);return}
  const sb=document.querySelector('#exLastPg [data-ltsave]');if(sb)sb.disabled=true;$('asave').disabled=true;
  try{
    if(exPaintOver){ // paint over: same painting, new picture
      const p=exPaintOver,o={[`posts/${p.pid}/img`]:img,[`posts/${p.pid}/pov`]:1,...perkUsedUpd('paint')};
      if(p.uid!==D.me)o[`posts/${p.pid}/mp`]=null;
      if(await eco(o,{sup:{paint:-c.paint}})){delete PC[p.pid];X.artBg=null;D.toast('✓ '+tx('Painted over!','انرسمت من جديد!'));exOff();D.backPage();openPainting(p.pid)}
      return;
    }
    const sr=(await get(r('drafts/'+D.me))).val()||{};
    if(Object.keys(sr).length>=showroomMax()){
      popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('Your Showroom is full','معرضك مليان'))}</h2><p class="mjsub">${esc(tx("Don't worry, your painting isn't lost.",'لا تشيل هم، لوحتك ما راحت.'))}</p>`,
        [{t:'⏳ '+tx('Finish it later','كمّلها بعدين'),pri:1,fn:()=>finishLater()},{t:'🧹 '+tx('Make space in my Showroom','فضّي مكان في معرضي'),fn:async()=>{if(await saveUnfin()){closeMj('exLastPg');leaveStudio();X.openMyProfile?X.openMyProfile():D.openProfile(D.me,D.acct.name)}}}]);return}
    const pid=push(r('posts')).key,o={};
    o[`posts/${pid}`]={uid:D.me,name:D.acct.name,word:name,img,at:serverTimestamp(),likes:0,own:D.me,ownName:D.acct.name,ex:1,cv:c.canvas||1,pt:c.paint||null,fr:exFrame||null,mp:lvl()>=MPLV&&!D.isAdmin?1:null,rd:1};
    o[`drafts/${D.me}/${pid}`]=serverTimestamp();o[`users/${D.me}/unfin`]=null;
    o[`feed/${push(r('feed')).key}`]={t:'paint',by:D.me,u:D.me,n:String(D.acct.name).slice(0,20),pid,w:String(name||'').slice(0,40),at:serverTimestamp()}; // Feed: new painting
    if(lvl()>=MPLV&&!D.isAdmin){o[`feed/${push(r('feed')).key}`]={t:'mp',by:D.me,u:D.me,n:String(D.acct.name).slice(0,20),pid,w:String(name||'').slice(0,40),at:serverTimestamp()};o[`notifs/${D.me}/${push(r('notifs/'+D.me)).key}`]={type:'mp',from:D.me,fromName:D.acct.name,pid,word:name||'',at:serverTimestamp()}}
    if(exFrame&&!D.isAdmin)o[`users/${D.me}/frames/${exFrame}`]=(S.frames[exFrame]|0)-1;
    if(exFrame)o[`posts/${pid}`].hist={[push(r('posts/'+pid+'/hist')).key]:{t:'frame',fn:String(frameName(FR(exFrame))||'').slice(0,30),n:String(D.acct.name||'').slice(0,20),at:serverTimestamp()}}; // inside the post: one update can't write a path and a path under it
    if(await eco(o,{sup:{canvas:-c.canvas,paint:-c.paint}})){
      const fr=exFrame;exOff();closeMj('exLastPg');try{D.backPage()}catch(e){}
      openSaved(pid,name,img,fr,c);
    }
  }catch(e){D.wErr(e)}finally{$('asave').disabled=false;if(sb)sb.disabled=false}
}
function openSaved(pid,name,img,fr,c){
  const f=FR(fr),a=D.isAdmin;
  const h=`<div class="svtop"><h1>🎉 ${esc(tx('Saved!','انحفظت!'))}</h1><p>${esc(name?tx(`"${name}" is in your Showroom`,`"${name}" صارت في معرضك`):tx('Your painting is in your Showroom','لوحتك صارت في معرضك'))}</p></div>
    <div class="svwall"><span class="svfr" style="${f?f.css:'border:3px solid #e3e6ee'}"><img alt="" src="${img}"></span><div class="svtag"><b>${esc(name||tx('Untitled','بدون اسم'))}</b><small>${esc(tx('by','بريشة'))} ${esc(D.acct.name)}</small></div></div>
    <p class="svused">${esc(tx(`Used ${c.canvas} canvas · ${c.paint} paint · You have ${a?'∞':S.sup.canvas|0} canvas · ${a?'∞':S.sup.paint|0} paint left`,`استخدمت ${c.canvas} كانفس · ${c.paint} ألوان · باقي عندك ${a?'∞':S.sup.canvas|0} كانفس · ${a?'∞':S.sup.paint|0} ألوان`))}</p>
    <div class="svbtns"><button class="ltsave" data-svsee>🖼️ ${esc(tx('See it in my Showroom','شوفها في معرضي'))}</button><button class="svw" data-svagain>🎨 ${esc(tx('Draw another','ارسم وحدة ثانية'))}</button><button class="svh" data-svhome>🏠 ${esc(tx('Home','الرئيسية'))}</button></div>`;
  const el=page('exSavedPg','🎉',h);el.classList.add('exs2');D.confetti&&D.confetti();
  el.querySelector('[data-svsee]').onclick=()=>{closeMj('exSavedPg');D.openProfile(D.me,D.acct.name)};
  el.querySelector('[data-svagain]').onclick=()=>{closeMj('exSavedPg');openExpress({fresh:1})};
  el.querySelector('[data-svhome]').onclick=()=>{closeMj('exSavedPg');try{D.closePages()}catch(e){}};
}
function showroomFull(){
  popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('Your Showroom is full','معرضك مليان'))}</h2><p>${esc(tx(`You have ${showroomMax()} spots. You get 1 more every 2 levels (up to ${E('showroomMax')}). Sell to game, Break or sell a painting to make room.`,`عندك ${showroomMax()} أماكن. يزيد مكان كل مستويين (لين ${E('showroomMax')}). بيع للعبة أو فكّك أو بيع لوحة عشان تفضي مكان.`))}</p>`,[{t:tx('OK','تمام'),pri:1}]);
}
X.showroomFull=showroomFull;

/* =====================================================================
   THE PAINTING PAGE
   ===================================================================== */

/* ---------- 2.0 painting page parts ---------- */
async function priceCard(p,mine){
  let all={};try{all=(await get(r('bids/'+p.pid))).val()||{}}catch(e){}
  const cut=D.now()-OFFER_DAYS*864e5,dec=p.dec||{},ctr=p.ctr||{};
  const L=Object.entries(all).filter(([u,b])=>b&&b.o&&(b.rd|0)===(p.rd|0)&&!((+dec[u]||0)>(+b.at||0))&&(+b.at||D.now())>cut).sort((x,y)=>y[1].a-x[1].a);
  const top=L[0],sale=p.price>0,tot=sale?totalOf(p):0,f=FR(p.fr),fav=!!(S.favs||{})[p.pid];
  const days=at=>{const ms=(+at||D.now())+OFFER_DAYS*864e5-D.now(),d=Math.ceil(ms/864e5);return d>1?tx(`ends in ${d} days`,`ينتهي بعد ${d} أيام`):tx('ends today','ينتهي اليوم')};
  let h='<div class="pcard2 pprice">';
  if(sale){
    h+=`<div class="pprow"><span class="ppbig">${D.COIN}<b>${fmt(tot)}</b></span><span class="pppill g">${esc(tx('For sale','للبيع'))}</span></div>
      <div class="ppsub">${esc(tx('Painting','اللوحة'))} ${fmt(p.price)}${f?` + ${esc(frameName(f))} ${fmt(frameVal(f))}`:''}${p.mp?` + 👑 ${fmt(E('mpValue'))}`:''}</div>`;
  }else{
    h+=`<div class="pprow"><span class="ppnfs">${esc(tx('Not for sale','مو للبيع'))}</span><span class="pppill">🔒 ${esc(tx('Owner keeps it','المالك محتفظ فيها'))}</span></div>
      <div class="ppsub">${esc(tx('Worth at least','قيمتها على الأقل'))} ${D.COIN} ${fmt(lowestTotal(p))} ${esc(tx('(frame + supplies)','(البرواز + الأدوات)'))}</div>`;
  }
  if(mine){
    h+=sale?`<div class="pp2b"><button class="ppsoft" data-setprice>✏️ ${esc(tx('Change price','غيّر السعر'))}</button><button class="ppred" data-stopsell>${esc(tx('Stop selling','وقّف البيع'))}</button></div>`
           :`<button class="ppgreen" data-setprice>${D.COIN} ${esc(tx('Put it up for sale','اعرضها للبيع'))}</button>`;
    h+=`<div class="ppline"></div><div class="pprow"><b>🤝 ${esc(tx('Offers','العروض'))} (${L.length})</b><span class="ppall">${esc(tx('everyone can see','الكل يشوفها'))}</span></div>`;
    if(!L.length)h+=`<div class="ppsub">${esc(tx('No offers yet.','ما في عروض للحين.'))}</div>`;
    L.slice(0,3).forEach(([u,b],i)=>{const c=ctr[u]&&(+ctr[u].at||0)>(+b.at||0)?ctr[u]:null;
      h+=`<div class="offr ${i?'':'top'}"><span class="piav">${D.avFor(u,b.n)}</span><div class="offn"><b data-prof="${esc(u)}" data-pn="${esc(b.n)}">${esc(D.n15(b.n))}</b><small>${i?'':esc(tx('Top offer','أعلى عرض'))+' · '}${esc(days(b.at))}${c?' · ↔️ '+esc(tx('you countered','رديت بـ'))+' '+fmt(c.a):''}</small>${b.m?`<div class="offmsg">“${esc(D.maskBad(b.m))}”</div>`:''}</div><span class="offa">${D.COIN} ${fmt(b.a)}</span></div>`;
      if(!i)h+=`<div class="pp3b"><button class="ppg" data-offacc="${esc(u)}">✅ ${esc(tx('Accept','اقبل'))} ${fmt(b.a)}</button><button class="ppy" data-offctr="${esc(u)}">↔️ ${esc(tx('Counter','رد بسعر'))}</button><button class="ppr" data-offdec="${esc(u)}">✕ ${esc(tx('Decline','ارفض'))}</button></div><div class="ppfee">${esc(tx('Museum fee 5% · you receive','رسوم المتحف ٥٪ · يوصلك'))} ${D.COIN} ${fmt(afterFee(b.a))}</div>`;
      else h+=`<div class="pp3b sm"><button class="ppg" data-offacc="${esc(u)}">✅ ${fmt(b.a)}</button><button class="ppy" data-offctr="${esc(u)}">↔️</button><button class="ppr" data-offdec="${esc(u)}">✕</button></div>`});
    if(L.length>3)h+=`<button class="ppsoft w" data-alloffers>${esc(tx('See all','شوف الكل'))} ${L.length} ${esc(tx('offers','عروض'))}</button>`;
  }else if(!D.isAdmin){
    const myO=all[D.me]&&all[D.me].o&&(all[D.me].rd|0)===(p.rd|0)&&L.find(([u])=>u===D.me)?all[D.me]:null;
    if(sale)h+=`<button class="ppgreen big" data-buy>${esc(tx('Buy now','اشترِ الحين'))} · ${D.COIN} ${fmt(tot)}</button>`;
    if(myO){const c=ctr[D.me]&&(+ctr[D.me].at||0)>(+myO.at||0)?ctr[D.me]:null;
      h+=`<div class="offr myo"><div class="offn"><b>🤝 ${esc(tx('Your offer','عرضك'))}</b><small>${esc(days(myO.at))}${top&&top[0]===D.me?' · ✓ '+esc(tx('Top offer','أعلى عرض')):''}</small></div><span class="offa">${D.COIN} ${fmt(myO.a)}</span></div>`;
      if(c)h+=`<div class="offr"><div class="offn"><b>↔️ ${esc(tx('The owner countered','المالك رد بسعر'))}</b>${c.m?`<div class="offmsg">“${esc(D.maskBad(c.m))}”</div>`:''}</div><span class="offa">${D.COIN} ${fmt(c.a)}</span></div><div class="pp2b"><button class="ppg" data-ctracc>✅ ${esc(tx('Accept','اقبل'))} ${fmt(c.a)}</button><button class="ppr" data-offwd>${esc(tx('Decline','ارفض'))}</button></div>`;
      h+=`<div class="pp2b"><button class="ppblue" data-offer>⬆️ ${esc(tx('Raise my offer','زوّد عرضي'))}</button><button class="ppsoft" data-offwd>${esc(tx('Cancel','إلغاء'))}</button></div>`;
    }else if(sale)h+=`<div class="ppofrow"><button class="ppsoft" data-offer>🤝 ${esc(tx('Make an offer','قدّم عرض'))}</button><button class="ppstar ${fav?'on':''}" data-fav aria-label="${esc(tx('Add to favorites','أضف للمفضّلة'))}">⭐</button></div>`;
    else h+=`<button class="ppblue big" data-offer>🤝 ${esc(tx('Make an offer','قدّم عرض'))}</button><button class="ppsoft w" data-fav>${fav?'⭐ '+esc(tx('In favorites','في المفضّلة')):'⭐ '+esc(tx('Add to favorites','أضف للمفضّلة'))}</button>`;
    if(myO&&!sale)h+=`<button class="ppsoft w" data-fav>${fav?'⭐ '+esc(tx('In favorites','في المفضّلة')):'⭐ '+esc(tx('Add to favorites','أضف للمفضّلة'))}</button>`;
    if(top)h+=`<div class="pptop">${esc(tx('Top offer so far:','أعلى عرض للحين:'))} ${D.COIN} <b>${fmt(top[1].a)}</b> ${esc(tx('by','من'))} <span data-prof="${esc(top[0])}" data-pn="${esc(top[1].n)}">${esc(D.n15(top[1].n))}</span>${L.length>1?` · <button class="pplink" data-alloffers>${esc(tx('See all','شوف الكل'))} ${L.length}</button>`:''}</div>`;
  }
  return h+'</div>';
}
const cmList=p=>Object.entries(p.comments||{}).filter(([k,c])=>c&&typeof c==='object').map(([k,c])=>({id:k,u:c.u||k,...c})).filter(c=>!(D.myBlocks||{})[c.u]).sort((a,b)=>(+b.at||0)-(+a.at||0));
const agoS=ts=>{const m=Math.max(0,Math.floor((D.now()-(+ts||D.now()))/6e4));return m<1?tx('now','الحين'):m<60?m+tx('m','د'):m<1440?Math.floor(m/60)+tx('h','س'):Math.floor(m/1440)+tx('d','ي')};
// replies sit under the comment they answer. New replies remember its id (pa); older ones only have a name, so they go under that player's last comment before them
function cmThreads(p){
  const cs=cmList(p),by={},T=[],raw=p.comments||{};for(const c of cs)by[c.id]=c;
  const asc=[...cs].reverse(),root={},g={};
  const grp=(id,c)=>g[id]||(T.push(g[id]={id,c,at:c?+c.at||0:0,re:[]}),g[id]);
  for(const c of asc){let pid='';
    if(c.pa)pid=root[c.pa]||c.pa;
    else if(c.re){const q=asc.filter(x=>x!==c&&(+x.at||0)<=(+c.at||0)&&D.n15(x.name)===D.n15(c.re)).pop();if(q)pid=root[q.id]||q.id}
    if(pid&&pid!==c.id){root[c.id]=pid;const t=grp(pid,by[pid]);t.re.push(c);if(!t.c&&!t.at)t.at=+c.at||0;t.gone=!t.c;t.hid=!t.c&&!!raw[pid]}
    else{root[c.id]=c.id;grp(c.id,c)}}
  return T.sort((a,b)=>b.at-a.at);
}
const cmThread=(p,t,max)=>{const R=max&&t.re.length>max?t.re.slice(0,max):t.re,more=t.re.length-R.length;
  return `<div class="cmth">${t.c?cmRow(p,t.c,t.id):`<div class="cm2 cmgone">🗑️ ${esc(t.hid?tx('Hidden comment','تعليق مخفي'):tx('This comment was deleted','هالتعليق انحذف'))}</div>`}${R.length?`<div class="cmrs">${R.map(c=>cmRow(p,c,t.id)).join('')}${more?`<button class="cmmore" data-allcom>${esc(tx(`See ${more} more ${more===1?'reply':'replies'}`,`شوف ${more} ${more===1?'رد':'ردود'} زيادة`))}</button>`:''}</div>`:''}</div>`};
const cmRow=(p,c,rt)=>{const own1=c.u===D.me,lk=c.lk||{},n=Object.keys(lk).length,me=!!lk[D.me];
  return `<div class="cm2" data-cid="${esc(c.id)}"><span class="piav">${D.avFor(c.u,c.name)}</span><div class="cmb"><b data-prof="${esc(c.u)}" data-pn="${esc(c.name)}">${esc(D.n15(c.name))}</b><div>${c.re?`<bdi class="cmre" dir="ltr">@${esc(D.n15(c.re))}</bdi> `:''}<bdi>${esc(D.maskBad(c.text||''))}</bdi></div><small>${esc(agoS(c.at))} · <button class="cmrep" data-crep="${esc(c.name)}" data-pa="${esc(rt||c.id)}" data-ru="${esc(c.u)}">${esc(tx('Reply','رد'))}</button></small></div>
   ${own1?`<span class="cmown">${n?`<span class="cmlk on">❤<i>${n}</i></span>`:''}<button class="cmdel" data-cdel="${esc(c.id)}" aria-label="${esc(tx('Delete','احذف'))}">🗑️</button></span>`:isMine(p)?`<button class="cmdel" data-cdel="${esc(c.id)}" aria-label="${esc(tx('Delete','احذف'))}">🗑️</button>`:`<button class="cmlk ${me?'on':''}" data-clk="${esc(c.id)}">${me?'❤':'♡'}${n?`<i>${n}</i>`:''}</button>`}</div>`};
const cmForm=p=>p.st==='c'?'':`<form data-cform class="cmform"><input data-cinp maxlength="60" placeholder="${esc(tx('Add a comment…','أضف تعليق…'))}"><button class="cmsend" aria-label="${esc(tx('Send','أرسل'))}">➤</button></form>`;
async function commentsCard(p){
  const cs=cmList(p),th=cmThreads(p);
  return `<div class="pcard2 pcom"><div class="pprow"><b class="pch">💬 ${esc(tx('Comments','التعليقات'))}</b><span class="ppall">${cs.length}</span></div>
    ${th.slice(0,2).map(t=>cmThread(p,t,2)).join('')||`<div class="ppsub">${esc(tx('No comments yet. Be the first!','ما في تعليقات. كن أول واحد!'))}</div>`}
    ${th.length>2||th.slice(0,2).some(t=>t.re.length>2)?`<button class="ppsoft w blue" data-allcom>${esc(tx('See all','شوف كل'))} ${cs.length} ${esc(tx('comments','التعليقات'))}</button>`:''}
    ${cmForm(p)}</div>`;
}
function wireComments(el,p){
  el.querySelectorAll('[data-prof]').forEach(b=>b.onclick=()=>{const w=b.closest('.mjwrap');if(w)w.remove();D.openProfile(b.dataset.prof,b.dataset.pn)});
  el.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=()=>{const w=b.closest('.mjwrap');popup(`<h2>${esc(tx('Delete this comment?','تحذف هالتعليق؟'))}</h2>`,[{t:tx('Delete','احذف'),danger:1,fn:()=>{if(w)w.remove();delComment(p,b.dataset.cdel)}},{t:tx('Cancel','إلغاء')}])});
  el.querySelectorAll('[data-clk]').forEach(b=>b.onclick=()=>likeComment(p,b.dataset.clk));
  el.querySelectorAll('[data-crep]').forEach(b=>b.onclick=()=>{const i=el.querySelector('[data-cinp]');if(!i)return;i.dataset.re=b.dataset.crep;i.dataset.pa=b.dataset.pa;i.dataset.ru=b.dataset.ru;i.placeholder=tx('Reply to','رد على')+' @'+D.n15(b.dataset.crep)+'…';i.focus()});
  const cf=el.querySelector('[data-cform]');if(cf)cf.onsubmit=e=>{e.preventDefault();const i=cf.querySelector('[data-cinp]');commentIt(p,i.value,i.dataset.re||'',i.dataset.pa||'',i.dataset.ru||'').then(ok=>{if(ok){i.value='';delete i.dataset.re;delete i.dataset.pa;delete i.dataset.ru;i.placeholder=tx('Add a comment…','أضف تعليق…')}})};
}
function allComments(p){
  const cs=cmList(p);
  const {el}=popup(`<h2>💬 ${cs.length} ${esc(tx('comments','تعليق'))}</h2><div class="cmall">${cmThreads(p).map(t=>cmThread(p,t)).join('')}</div>${cmForm(p)}`,[],{sheet:1,cls:'cmsheet'});
  el.dataset.allcom=p.pid;wireComments(el,p);
}
async function delComment(p,id){try{await remove(r(`posts/${p.pid}/comments/${id}`));D.toast('🗑️ '+tx('Comment deleted','انحذف التعليق'))}catch(e){D.wErr(e)}}
async function likeComment(p,id){const c=(p.comments||{})[id];if(!c||(c.u||id)===D.me)return;const on=!!(c.lk&&c.lk[D.me]);
  try{await set(r(`posts/${p.pid}/comments/${id}/lk/${D.me}`),on?null:true)}catch(e){D.wErr(e)}}
function moreSheet(p,mine,coll){
  const it=[];const add=(ic,t,sub,fn,red)=>it.push({ic,t,sub,fn,red});
  if(mine&&!coll){
    add('🖼️',tx('Change frame','غيّر البرواز'),tx('Put a different frame on it','حط عليها برواز ثاني'),()=>changeFrame(p));
    add('🏞️',tx('Use as my banner','حطها غلاف ملفي'),tx('Show it behind your profile','خلها خلفية ملفك'),()=>useBanner(p));
    add('🏛️',tx('Sell to the game','بيعها للعبة'),tx(`Get 🪙 ${fmt(gamePrice(p))} right now`,`خذ 🪙 ${fmt(gamePrice(p))} الحين`),()=>sellToGame(p));
    if(!p.word&&hasPerk(10))add('🏷️',tx('Name it','سمّها'),'',()=>usePerk('name',p));
    if(p.word&&hasPerk(40))add('✏️',tx('Rename','غيّر الاسم'),'',()=>usePerk('rename',p));
    if(hasPerk(30))add('🔦',tx('Spotlight','الأضواء'),'',()=>usePerk('spot',p));
    if(p.uid!==D.me&&hasPerk(70))add('🥷',tx('Forge','زوّر'),'',()=>usePerk('forge',p));
    if(hasPerk(80))add('🖌️',tx('Paint over','ارسم فوقها'),'',()=>usePerk('paint',p));
  }
  if(!(mine&&!coll))add('📤',tx('Share','شارك'),'',()=>sharePainting(p));
  if(mine&&!coll)add('💥',tx('Break it','اكسرها'),tx("Get your frame back · can't be undone",'يرجع لك البرواز · ما تقدر ترجعها'),()=>breakIt(p),1);
  const {el,close}=popup(`<h2 class="mshd">⋯ ${esc(tx('More options','خيارات أكثر'))}</h2>${mine&&!coll?`<p class="mjsub">${esc(tx('Only you see these','بس إنت تشوفها'))}</p>`:''}
    <div class="mslist">${it.map((x,i)=>`<button class="msit ${x.red?'red':''}" data-mo="${i}"><span class="msic">${x.ic}</span><span class="mstx"><b>${esc(x.t)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span></button>`).join('')}</div>`,[{t:tx('Cancel','إلغاء')}],{sheet:1,cls:'msheet'});
  el.querySelectorAll('[data-mo]').forEach(b=>b.onclick=e=>{e.stopPropagation();close();it[+b.dataset.mo].fn()});
}
function fullView(p){
  const w=document.createElement('div');w.className='pfull';
  w.innerHTML=`<button class="pwbtn pfx" aria-label="${esc(tx('Close','إغلاق'))}">✕</button><div class="pfsc"><img alt="" src="${esc(p.img||'')}"></div>`;
  document.body.appendChild(w);
  const close=()=>w.remove();w.querySelector('.pfx').onclick=close;
  let y0=null;w.addEventListener('touchstart',e=>{if(e.touches.length===1)y0=e.touches[0].clientY},{passive:true});
  w.addEventListener('touchend',e=>{if(y0!==null&&e.changedTouches[0].clientY-y0>90)close();y0=null});
}
async function openPassport(p){
  const H=Object.values(p.hist||{}).filter(Boolean).sort((a,b)=>(+a.at||0)-(+b.at||0));
  const d=ts=>{try{return new Date(+ts).toLocaleDateString(D.ui==='ar'?'ar':'en-US',{month:'short',day:'numeric'})}catch(e){return ''}};
  const nm=(u,n)=>`<span class="pur" data-prof="${esc(u||'')}" data-pn="${esc(n||'')}">${esc(D.n15(n||'?'))}</span>`;
  const st=[{ic:'🎨',c:'#7b4dff',t:`${esc(tx('Painted by','رسمها'))} ${nm(p.uid,p.name)}`,s:`${d(p.at)} · ${esc(p.src==='game'?tx('in a game of Draw & Guess','في لعبة'):tx('in Express your art','في عبّر بفنّك'))}`}];
  for(const x of H){
    if(x.t==='frame')st.push({ic:'🖼️',c:'#c99a3b',t:`${esc(tx('Framed','تبروزت'))} · ${esc(x.fn||'')}`,s:`${d(x.at)} · ${esc(tx('by','من'))} ${esc(D.n15(x.n||''))}`});
    else if(x.t==='sold')st.push({ic:'🤝',c:'#2fbf71',t:`${esc(tx('Sold to','انباعت لـ'))} ${nm(x.u,x.n)}`,s:`${d(x.at)} · ${esc(x.how==='offer'?tx('Offer accepted','عرض مقبول'):x.how==='coll'?tx('From the Museum','من المتحف'):tx('Buy now','شراء مباشر'))}`,a:x.a});
    else if(x.t==='chal')st.push({ic:['','🏆','🥈','🥉'][x.place]||'🏆',c:'#ff7a3d',t:`${esc(tx('Daily challenge','التحدي اليومي'))} · ${esc(x.w||'')}`,s:`${d(x.at)} · ${esc(['',tx('1st place','المركز الأول'),tx('2nd place','المركز الثاني'),tx('3rd place','المركز الثالث')][x.place]||'')} · ❤️ ${x.a|0}`});
    else if(x.t==='mp')st.push({ic:'👑',c:'#e8b400',t:esc(tx('Named a Masterpiece','صارت تحفة')),s:d(x.at)});
    else if(x.t==='wall')st.push({ic:'⭐',c:'#e8b400',t:`${esc(x.back?tx('Back on the','رجعت على'):tx('Hung on the','تعلّقت على'))} <span class="pur">${esc(tx("Admin's wall",'جدار الأدمن'))}</span>`,s:`${d(x.at)}${x.n?' · '+esc(tx('owner:','المالك:'))+' '+esc(D.n15(x.n)):''}`});
    else if(x.t==='unwall')st.push({ic:'📦',c:'#8a85a5',t:esc(tx("Taken down from the Admin's wall",'انشالت من جدار الأدمن')),s:d(x.at)});
  }
  const sales=H.filter(x=>x.t==='sold'),owners=new Set([p.uid,...sales.map(x=>x.u)]).size,last=sales.length?sales[sales.length-1].a:p.lastSold||0;
  const no=String(Math.abs([...p.pid].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))%10000).padStart(4,'0');
  popup(`<div class="pass"><div class="passhd"><span class="passth">${framed(p,64)}</span><div><small>${esc(tx('PAINTING PASSPORT','جواز اللوحة'))}</small><b>${esc(nameOf(p))}</b><span>No. ${no} · ${esc(tx('born','ولدت'))} ${d(p.at)}</span></div></div>
    <div class="passtl">${st.map(x=>`<div class="pst"><span class="psti" style="border-color:${x.c}">${x.ic}</span><div class="pstc"><div><b>${x.t}</b><small>${x.s}</small></div>${x.a?`<span class="offa">${D.COIN} ${fmt(x.a)}</span>`:''}</div></div>`).join('')}</div>
    <div class="passtot"><div><b>${owners}</b><small>${esc(tx('owners','ملاك'))}</small></div><div><b>${sales.length}</b><small>${esc(tx('sales','بيعات'))}</small></div><div><b>${last?D.COIN+' '+fmt(last):'—'}</b><small>${esc(tx('last price','آخر سعر'))}</small></div></div></div>`,[{t:tx('Close','إغلاق'),pri:1}],{sheet:1});
  const w=[...document.querySelectorAll('.mjwrap')].pop();if(w)w.querySelectorAll('[data-prof]').forEach(b=>{if(b.dataset.prof)b.onclick=()=>{w.remove();D.openProfile(b.dataset.prof,b.dataset.pn)}});
}
let ppPid=null;
async function openPainting(pid){
  setTimeout(()=>watchPainting(pid),0);markSeen(pid);
  const p=await loadP(pid,true);
  if(!p||p.st==='x'){D.toast(tx('This painting is gone.','هذي اللوحة مو موجودة.'),true);return}
  p.pid=pid;ppPid=pid;
  const mine=isMine(p),f=FR(p.fr),coll=p.st==='c',adminP=own(p)===adminUid();
  const by=(await byHtml(p,true))+wallBadge(pid);
  const oName=coll?tx('the Museum','المتحف'):D.n15(ownName(p));
  const liked=!!(p.likers&&p.likers[D.me]);
  // 2.0 painting page (Painting page - top part 2, buttons, not for sale and extras, comments 1)
  const onWall=!!WALL[pid],painter=p.uid,owner=coll?null:own(p);
  const ago=ts=>{const d=Math.floor((D.now()-(+ts||D.now()))/864e5);return d<=0?tx('today','اليوم'):d===1?tx('yesterday','أمس'):tx(`${d} days ago`,`قبل ${d} أيام`)};
  const who=(lab,ic,uid,nm,purple)=>`<button class="piw" ${uid?`data-prof="${esc(uid)}" data-pn="${esc(nm)}"`:''}><span class="piav">${uid?D.avFor(uid,nm):'🏛️'}</span><span class="pit"><small>${ic} ${esc(lab)}</small><b class="${purple?'pur':''}">${esc(uid===D.me?tx('You','إنت'):D.n15(nm))}</b></span><span class="pich">›</span></button>`;
  let h=`<div class="pwall"><div class="pwtop"><button class="pwbtn" data-pwclose aria-label="${esc(tx('Close','إغلاق'))}">✕</button><span class="pwr"><button class="pwbtn" data-share aria-label="${esc(tx('Share','شارك'))}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5"/></svg></button><button class="pwbtn" data-pwmore aria-label="${esc(tx('More','المزيد'))}">⋯</button></span></div>
    <div class="pwspot"></div><div class="pwbadges">${p.mp?`<button class="pwb mp" data-badge="mp">👑 ${esc(tx('Masterpiece','تحفة'))}</button>`:''}${onWall?`<button class="pwb wl" data-badge="wall">⭐ ${esc(tx("Admin's wall",'جدار الأدمن'))}</button>`:''}${p.rib?`<button class="pwb ch${p.rib}" data-badge="chal">${['','🏆','🥈','🥉'][p.rib]} ${esc(p.rib===1?tx('Challenge winner','بطل التحدي'):p.rib===2?tx('Challenge 2nd','ثاني التحدي'):tx('Challenge 3rd','ثالث التحدي'))}</button>`:''}</div>
    <div class="pwart" data-full>${framed(p)}</div></div>
   <div class="pcard2 pinfo"><div class="pitop"><div><div class="piname" data-pname>${esc(nameOf(p))}</div><div class="piago">${esc(tx('Painted','انرسمت'))} ${esc(ago(p.at))}</div></div>
     <button class="piheart ${liked?'on':''} ${p.uid===D.me?'own':''}" data-like ${liked||p.uid===D.me?'disabled':''}>${liked?'❤':'♡'}<b>${p.likes|0}</b></button></div>
     <div class="piwho">${who(tx('Painted by','رسمها'),'🎨',painter,p.name,1)}${coll?who(tx('Owned by','يملكها'),'👤',null,tx('the Museum','المتحف')):who(tx('Owned by','يملكها'),'👤',owner,ownName(p))}</div>
     <button class="pipass" data-passport>🛂 ${esc(tx('Painting Passport','جواز اللوحة'))} ›</button></div>`;
  h+=coll||adminP||(p.uid===adminUid()&&!p.own)?`<div class="pcard2">${await priceBox(p,mine,coll,adminP)}</div>`:await priceCard(p,mine);
  if(D.isAdmin)h+=adminTools(p);
  h+=await commentsCard(p);
  const el=page('ptPg','🖼️ '+tx('Painting','اللوحة'),h);el.dataset.pid=pid;
  el.classList.add('pp2');
  {const hd=el.querySelector('.mjhead');if(hd)hd.style.display='none'}
  el.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>toggleFav(p));
  el.querySelector('[data-pwclose]').onclick=()=>{const b=el.querySelector('[data-mjback]');if(b)b.click();else closeMj('ptPg')};
  el.querySelector('[data-pwmore]').onclick=()=>moreSheet(p,mine,coll);
  el.querySelector('[data-full]').onclick=()=>fullView(p);
  el.querySelector('[data-passport]').onclick=()=>openPassport(p);
  el.querySelectorAll('[data-badge]').forEach(b=>b.onclick=()=>popup(b.dataset.badge==='chal'?`<div class="mjpop-ic">🏆</div><h2>${esc(tx('Daily challenge','التحدي اليومي'))}</h2><p class="mjsub">${esc((p.ctheme||'')+(p.cvotes?` · ❤️ ${p.cvotes} `+tx('votes','صوت'):'')+(p.cval?` · +🪙 ${p.cval} `+tx('value','قيمة'):''))}</p>`:b.dataset.badge==='mp'?`<div class="mjpop-ic">👑</div><h2>${esc(tx('Masterpiece','تحفة'))}</h2><p class="mjsub">${esc(tx('This painting has a Masterpiece name — it adds to its value.','هاللوحة لها اسم تحفة، يزيد قيمتها.'))}</p>`:`<div class="mjpop-ic">⭐</div><h2>${esc(tx("On the Admin's wall",'على جدار الأدمن'))}</h2><p class="mjsub">${esc(tx('The Admin picked this painting to hang on their wall.','الأدمن اختار هاللوحة وعلّقها على جداره.'))}</p>`,[{t:tx('OK','تمام'),pri:1}]));
  wirePainting(el,p);
}
X.openPainting=openPainting;
/* the open painting page follows the painting live: likes, comments, bids, price and owner change on screen for everyone */
let ptWatch=null,ptWatchPid=null,ptT=0,ptWait=0;
function watchPainting(pid){
  if(ptWatchPid===pid)return;if(ptWatch){try{ptWatch()}catch(e){}}ptWatch=null;ptWatchPid=pid;
  const stop=()=>{if(ptWatch){try{ptWatch()}catch(e){}}ptWatch=null;ptWatchPid=null;clearInterval(ptWait)};
  const redraw=()=>{clearTimeout(ptT);ptT=setTimeout(()=>{const pg=$('ptPg');if(!pg||pg.hidden||ppPid!==pid){stop();return}
      // an open comments sheet updates in place, right away
      const sh=document.querySelector(`.mjwrap[data-allcom="${pid}"]`);if(sh&&PC[pid]){const p={...PC[pid],pid},cs=cmList(p),L=sh.querySelector('.cmall'),h2=sh.querySelector('h2');
        if(L){L.innerHTML=cmThreads(p).map(t=>cmThread(p,t)).join('');wireComments(L,p)}if(h2)h2.textContent=`💬 ${cs.length} ${tx('comments','تعليق')}`}
      // other pop-ups: redraw the page the moment they close (never leaves the page out of date)
      if([...document.querySelectorAll('.mjwrap')].length){clearInterval(ptWait);ptWait=setInterval(()=>{if(!document.querySelector('.mjwrap')){clearInterval(ptWait);redraw()}},250);return}
      const inp=pg.querySelector('[data-cinp]'),txt=inp?inp.value:'',re=inp?inp.dataset.re:'',foc=document.activeElement===inp;
      Promise.resolve(openPainting(pid)).then(()=>{const i2=pg.querySelector('[data-cinp]');if(i2&&txt){i2.value=txt;if(re)i2.dataset.re=re;if(foc)i2.focus()}})},250)};
  const un=[];let f1=true,f2=true;
  try{un.push(onValue(r('posts/'+pid),sn=>{const v=sn.val();if(v){PC[pid]=v;D.postCache[pid]=v}if(f1){f1=false;return}redraw()},()=>{}))}catch(e){}
  try{un.push(onValue(r('bids/'+pid),()=>{if(f2){f2=false;return}redraw()},()=>{}))}catch(e){} // offers come and go live too
  ptWatch=()=>un.forEach(u=>{try{u()}catch(e){}});
}
let ADMIN_UID=null;const adminUid=()=>ADMIN_UID;
get(r('config/adminUid')).then(s=>{ADMIN_UID=s.val()}).catch(()=>{});

async function priceBox(p,mine,coll,adminP){
  const last=p.lastSold?`<div class="ltag">${esc(tx('Last sold for','آخر بيعة بـ'))} 🪙 ${fmt(p.lastSold)}</div>`:'';
  if(coll){
    return `<div class="pbox"><b>🏛️ ${esc(tx('Museum Collection','مقتنيات المتحف'))} <button class="help" data-help="collection">?</button></b><div class="big">🪙 ${fmt(p.cp||collPrice(p))}</div>${last}
      ${D.isAdmin?'':`<button class="pri" data-collbuy>${esc(tx('Buy from the Museum','اشترِ من المتحف'))}</button>`}</div>`;
  }
  if(adminP||(p.uid===adminUid()&&!p.own))return `<div class="pbox"><b>⭐ ${esc(tx('From the admin. Just for looking!','من الأدمن. للمشاهدة بس!'))}</b></div>`;
  let h='<div class="pbox">';
  if(p.price>0){
    const f=FR(p.fr),tot=totalOf(p);
    h+=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="ptag" style="font-size:15px">🪙 ${fmt(tot)}</span><span class="ltag">${esc(tx('For sale','للبيع'))}</span></div>
      <div class="ltag">${esc(tx('Painting','اللوحة'))} ${fmt(p.price)}${f?` + ${esc(tx('frame','برواز'))} ${fmt(frameVal(f))}`:''}${p.mp?` + 👑 ${fmt(E('mpValue'))}`:''} = 🪙 ${fmt(tot)}</div>${last}`;
    if(mine)h+=`<div class="pacts"><button data-setprice>✏️ ${esc(tx('Change price','غيّر السعر'))}</button><button data-stopsell>${esc(tx('Stop selling','وقّف البيع'))}</button></div>`;
    else if(!D.isAdmin)h+=`<button class="pri" data-buy>${esc(tx('Buy','اشترِ'))} 🪙 ${fmt(tot)}</button>`;
    h+=await offersHtml(p,mine,tot);
  }else{
    // 2.0: no auctions. Not for sale = the owner keeps it, but anyone can make an offer.
    h+=`<div style="display:flex;justify-content:space-between;align-items:center"><b>🔒 ${esc(tx('Not for sale','مو للبيع'))}</b><span class="ltag">${esc(mine?tx('You keep it','إنت محتفظ فيها'):tx('Owner keeps it','المالك محتفظ فيها'))}</span></div>
      <div class="ltag">${esc(tx('Worth at least','قيمتها على الأقل'))} 🪙 ${fmt(lowestTotal(p))}</div>${last}`;
    if(mine)h+=`<button class="pri" data-setprice style="background:#1f9d55;border-color:#1f9d55">🪙 ${esc(tx('Put it up for sale','اعرضها للبيع'))}</button>`;
    h+=await offersHtml(p,mine,0);
  }
  return h+'</div>';
}
function ownerTools(p){
  const f=FR(p.fr),isFav=!!(S.favs||{})[p.pid];
  const perkBtn=(id,lv,label)=>hasPerk(lv)?`<button data-perk="${id}">${label}</button>`:'';
  return `<div class="mjsec">🛠️ ${esc(tx('Your painting','لوحتك'))}</div><div class="pacts">
    <button data-chframe>🖼️ ${esc(f?tx('Change frame','غيّر البرواز'):tx('Add a frame','أضف برواز'))}</button>
    <button data-fav>${isFav?'⭐ '+esc(tx('In Favorites','في المفضّلة')):'☆ '+esc(tx('Add to Favorites','أضف للمفضّلة'))}</button>
    <button data-tobanner>🏳️ ${esc(tx('Use as banner','حطها غلاف'))}</button>
    <button data-sellgame>💰 ${esc(tx('Sell to game','بيع للعبة'))}</button>
    <button data-break>🔨 ${esc(tx('Break','فكّك'))}</button>
    ${!p.word?perkBtn('name',10,'🏷️ '+esc(tx('Name it','سمّها'))):perkBtn('rename',40,'✏️ '+esc(tx('Rename','غيّر الاسم')))}
    ${perkBtn('spot',30,'🔦 '+esc(tx('Spotlight','الأضواء')))}
    ${p.uid!==D.me?perkBtn('forge',70,'🥷 '+esc(tx('Forge','زوّر'))):''}
    ${perkBtn('paint',80,'🖌️ '+esc(tx('Paint over','ارسم فوقها')))}
  </div><div class="ltag" style="text-align:center">${esc(tx('Sell to game','بيع للعبة'))}: 🪙 ${fmt(gamePrice(p))} · ${esc(tx('Break','فكّك'))}: 🖼️ 1${breakGives(p).wood?` + 🪵 ${breakGives(p).wood}`:''} <button class="help" data-help="breakSell">?</button></div>`;
}
function adminTools(p){
  return `<div class="mjsec">👑 ${esc(tx('Admin','الأدمن'))}</div><div class="pacts">
    ${p.uid!==D.me&&p.st!=='c'?`<button data-hang>🖼️ ${esc(tx('Hang on my wall','علّقها على جداري'))}</button>`:''}
    <button data-admremove class="danger">🗑️ ${esc(tx('Remove painting','احذف اللوحة'))}</button>
    ${p.real?`<button data-unforge>↩️ ${esc(tx('Fix forgery','صلّح التزوير'))}</button>`:''}
    ${p.lastSold&&p.prevOwn?`<button data-undosale>↩️ ${esc(tx('Undo last sale','تراجع عن آخر بيعة'))}</button>`:''}
  </div>${p.real?`<div class="ltag">${esc(tx('Real artist','الرسّام الحقيقي'))}: ${esc(p.real.n||p.real.u)}</div>`:''}`;
}
async function commentsHtml(p){
  const cs=Object.entries(p.comments||{}).filter(([u])=>!(D.myBlocks||{})[u]).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0));
  const mine=p.comments&&p.comments[D.me];
  return `<div class="mjsec">💬 ${esc(tx('Comments','التعليقات'))} (${cs.length})</div>
   ${mine||p.st==='c'?'':`<form data-cform class="exrow" style="display:flex;gap:8px"><input class="mjinput" data-cinp maxlength="60" placeholder="${esc(tx('Say something nice…','قول شي حلو…'))}" style="flex:1"><button class="pri">${esc(tx('Send','أرسل'))}</button></form>`}
   ${cs.map(([u,c])=>`<div class="cmt">${D.avFor(u,c.name)}<div><b data-prof="${esc(u)}" data-pn="${esc(c.name)}">${esc(D.n15(c.name))}</b><div>${esc(D.maskBad(c.text||''))}</div></div></div>`).join('')||`<p class="mjsub">${esc(tx('No comments yet.','ما في تعليقات للحين.'))}</p>`}`;
}
function wirePainting(el,p){
  const q=s=>el.querySelector(s),on=(s,f)=>{const b=q(s);if(b)b.onclick=e=>{e.preventDefault();f(e)}};
  el.querySelectorAll('[data-prof]').forEach(b=>b.onclick=()=>D.openProfile(b.dataset.prof,b.dataset.pn));
  wireHelp(el);D.avRefresh&&0;
  on('[data-like]',()=>likeIt(p));
  on('[data-pname]',()=>{if(!p.word)popup(`<div class="mjpop-ic">🏷️</div><h2>${esc(tx('Untitled','بدون اسم'))}</h2><p>${esc(tx('Only an owner with the Doodler title (level 10) can name an untitled painting. The name is permanent, which makes untitled paintings collectible!','بس المالك اللي عنده لقب رسّام على محوّل (مستوى ١٠) يقدر يسمّي لوحة بدون اسم. والاسم يثبت للأبد، عشان كذا اللوحات بدون اسم لها قيمة!'))}</p>`,[{t:tx('OK','تمام'),pri:1}])});
  on('[data-share]',()=>sharePainting(p));
  on('[data-buy]',()=>buyIt(p));on('[data-collbuy]',()=>buyColl(p));
  on('[data-bid]',()=>bidIt(p));on('[data-unbid]',()=>unbid(p.pid,true));
  on('[data-offer]',()=>makeOffer(p));on('[data-alloffers]',()=>allOffers(p));on('[data-offwd]',()=>unbid(p.pid,true));on('[data-ctracc]',()=>acceptCounter(p));
  el.querySelectorAll('[data-offacc]').forEach(b=>b.onclick=()=>acceptOffer(p,b.dataset.offacc));
  el.querySelectorAll('[data-offctr]').forEach(b=>b.onclick=()=>counterOffer(p,b.dataset.offctr));
  el.querySelectorAll('[data-offdec]').forEach(b=>b.onclick=()=>declineOffer(p,b.dataset.offdec));
  on('[data-accept]',()=>acceptBid(p));on('[data-bidno]',b=>popup(`<h2>${esc(tx('Decline this bid?','ترفض هالمزايدة؟'))}</h2><p class="mjsub">${esc(tx('Their coins go back to them, and the next highest bid (if any) becomes the top bid.','ترجع له كوينزه، وأعلى مزايدة بعدها (إن وجدت) تصير الأعلى.'))}</p>`,[{t:tx('Decline','ارفض'),pri:1,fn:()=>declineBid(p,b.dataset.bidno)},{t:tx('Keep it','خلّها')}]));on('[data-setprice]',()=>setPrice(p));on('[data-stopsell]',()=>stopSell(p));on('[data-minbid]',()=>setMinBid(p));
  on('[data-chframe]',()=>changeFrame(p));on('[data-tobanner]',()=>useBanner(p));
  on('[data-sellgame]',()=>sellToGame(p));on('[data-break]',()=>breakIt(p));
  el.querySelectorAll('[data-perk]').forEach(b=>b.onclick=()=>usePerk(b.dataset.perk,p));
  on('[data-hang]',()=>X.hangOnWall&&X.hangOnWall(p));on('[data-admremove]',()=>admRemove(p));on('[data-unforge]',()=>admUnforge(p));on('[data-undosale]',()=>admUndoSale(p));
  const pc=q('.pcom');if(pc)wireComments(pc,p);el.querySelectorAll('[data-allcom]').forEach(b=>b.onclick=e=>{e.preventDefault();allComments(p)});
  el.querySelectorAll('[data-alloffers]').forEach(b=>b.onclick=()=>allOffers(p));
}
const reopen=pid=>{delete PC[pid];const mb=$('myBidsPg');if(mb&&!mb.hidden)setTimeout(()=>openMyBids(),0);if(!$('ptPg')||$('ptPg').hidden||ppPid!==pid)return;openPainting(pid)};

async function likeIt(p){
  if(p.uid===D.me||(p.likers&&p.likers[D.me]))return;
  try{const nk=push(r('notifs/'+p.uid)).key;
    await update(D.ref(D.db),{[`posts/${p.pid}/likers/${D.me}`]:true,[`posts/${p.pid}/likes`]:increment(1),[`lbArt/${D.weekId()}/${p.pid}`]:increment(1),[`users/${p.uid}/stats/likes`]:increment(1),
      [`notifs/${p.uid}/${nk}`]:{type:'like',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',at:serverTimestamp()}});
    reopen(p.pid)}catch(e){D.wErr(e)}
}
let lastCm=0;
async function commentIt(p,v,re,pa,ru){
  v=String(v||'').trim().replace(/\s+/g,' ').slice(0,60);if(!v)return false;
  if(/(https?:|www\.)/i.test(v)){D.toast(tx('No links please.','بدون روابط لو سمحت.'),true);return false}
  if(D.now()-lastCm<E('commentWait')*1000){D.toast(tx('Wait a few seconds between comments.','انتظر كم ثانية بين التعليقات.'),true);return false}
  try{const to=own(p)===D.me?p.uid:own(p),nk=push(r('notifs/'+to)).key,ck=push(r(`posts/${p.pid}/comments`)).key,
      o={[`posts/${p.pid}/comments/${ck}`]:{u:D.me,name:D.acct.name,text:v,at:serverTimestamp(),...(re?{re:String(re).slice(0,20)}:{}),...(re&&pa?{pa:String(pa).slice(0,40)}:{})},[`users/${D.me}/lastCm`]:serverTimestamp()};
    // like Instagram: everyone in this reply section hears about a new reply
    const TH=re&&pa?cmThreads({...p,...(PC[p.pid]||{})}).find(t=>t.id===pa):null,grp=TH?[...new Set([ru,TH.c&&TH.c.u,...TH.re.map(c=>c.u).reverse()])].filter(u=>u&&u!==D.me&&D.okId(u)).slice(0,30):[];
    if(to!==D.me&&!grp.includes(to))o[`notifs/${to}/${nk}`]={type:'comment',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',text:D.maskBad(v),at:serverTimestamp()};
    await update(D.ref(D.db),o);lastCm=D.now();
    for(const u of grp)set(r(`notifs/${u}/${push(r('notifs/'+u)).key}`),{type:'crep',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',text:D.maskBad(v),pa,cid:ck,to:u===ru?'':String(re).slice(0,20),at:serverTimestamp()}).catch(()=>{}); // one by one: a player who blocked me is simply skipped
    return true}catch(e){D.wErr(e);return false}
}
// from an alert: open the painting's comments at that reply, lit up, ready to answer
X.openThread=async function(pid,pa,cid,reply){
  await openPainting(pid);await new Promise(f=>setTimeout(f,350));const p=PC[pid]?{...PC[pid],pid}:null;if(!p)return;allComments(p);
  const w=document.querySelector(`.mjwrap[data-allcom="${pid}"]`);if(!w)return;const row=w.querySelector(`[data-cid="${cid}"]`)||w.querySelector(`[data-cid="${pa}"]`);if(!row)return;
  row.classList.add('cmhot');row.scrollIntoView({block:'center'});if(reply){const b=row.querySelector('[data-crep]');if(b)b.click()}
};

/* =====================================================================
   SELLING, BUYING, BIDDING
   ===================================================================== */
function numSheet(title,html,init,min,max,cb,extra){
  popup(`<h2>${esc(title)}</h2>${html||''}<div class="exrow" style="display:flex;gap:8px;align-items:center;justify-content:center"><span style="font-size:22px">🪙</span><input class="mjinput" type="number" inputmode="numeric" data-n value="${init}" min="${min}" max="${max}" style="max-width:160px;font-size:20px;text-align:center"></div><div data-live></div>`,
    [{t:tx('OK','تمام'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=[...document.querySelectorAll('.mjwrap')].pop(),inp=w.querySelector('[data-n]'),live=w.querySelector('[data-live]');
  const upd=()=>{live.innerHTML=extra?extra(Math.round(+inp.value||0)):''};inp.oninput=upd;upd();setTimeout(()=>inp.select(),60);
  w.querySelector('[data-i="0"]').onclick=e=>{e.stopPropagation();const n=Math.round(+inp.value);if(!(n>=min&&n<=max)){D.toast(tx(`Pick a number from ${min} to ${max}.`,`اختر رقم من ${min} إلى ${max}.`),true);return}w.remove();cb(n)};
}
function setPrice(p){
  const ex=extraOf(p),clearOk=hasPerk(50)&&perkLeft('clear')>0,minTot=p.lastSold&&!clearOk?p.lastSold+1:0;
  const minP=Math.max(E('minPrice'),minTot-ex);
  numSheet(tx('Sell for a price','بيع بسعر'),`${costBox(p)}<div style="text-align:center;font-size:17px;font-weight:900;margin:10px 0 2px">🎨 ${esc(tx('Place a value for your artwork!','حط قيمة لتحفتك الفنية!'))}</div><p class="mjsub">${esc(tx('Type YOUR value for the art itself. The frame and supplies are always added on top, so nobody gets them for less than they cost.','اكتب قيمتك أنت للرسمة نفسها. البرواز والأدوات دايمًا تنضاف فوقها، عشان محد ياخذهم بأقل من قيمتهم.'))}${p.lastSold?'<br>'+esc(tx(`Last sold for 🪙 ${p.lastSold}, so the total must be higher.`,`آخر بيعة بـ 🪙 ${p.lastSold}، فلازم المجموع يكون أعلى.`)):''}</p><div class="ltag" style="text-align:center;font-weight:800">${esc(tx(`Your value: lowest 🪙 ${fmt(minP)} · highest 🪙 ${fmt(E('maxPrice'))}`,`قيمتك: أقلها 🪙 ${fmt(minP)} · أعلاها 🪙 ${fmt(E('maxPrice'))}`))}</div>`,
    Math.max(p.price||50,minP),minP,E('maxPrice'),async n=>{
      const tot=n+ex,o={[`posts/${p.pid}/price`]:n,[`posts/${p.pid}/listedAt`]:serverTimestamp()};
      if(p.lastSold&&tot<=p.lastSold){if(!clearOk){D.toast(tx('Too low.','أقل من اللازم.'),true);return}Object.assign(o,perkUsedUpd('clear'))}
      try{await update(D.ref(D.db),o);D.toast('✓ '+tx('Listed in the Museum','انعرضت في المتحف'));reopen(p.pid)}catch(e){D.wErr(e)}
    },n=>{const tot=n+ex;return `${n<minP?`<div class="st-r" style="text-align:center;font-weight:800">${esc(tx(`Too low. The lowest price is 🪙 ${fmt(minP)}.`,`أقل من اللازم. أقل سعر 🪙 ${fmt(minP)}.`))}</div>`:''}<div style="margin:8px 0 4px;padding:10px;border-radius:14px;background:#ffd34d;color:#2a2000;text-align:center"><div style="font-size:13px;font-weight:700">${esc(tx(`Your value ${fmt(n)} + frame & supplies ${fmt(ex)}`,`قيمتك ${fmt(n)} + البرواز والأدوات ${fmt(ex)}`))}</div><div style="font-size:24px;font-weight:900;margin-top:2px">${esc(tx('Buyer pays','المشتري يدفع'))} 🪙 ${fmt(tot)}</div><div style="font-size:12px;font-weight:700;opacity:.8">${esc(tx('This is the final price in the Museum','هذا السعر النهائي في المتحف'))}</div></div>${feeLine(tot)}${p.lastSold&&tot<=p.lastSold?`<div class="st-r" style="text-align:center">${esc(clearOk?tx('Below last price: uses your Clearance perk','أقل من آخر سعر: بتستخدم ميزة التصفية'):tx('Must be higher than the last price','لازم أعلى من آخر سعر'))}</div>`:''}`});
}
async function stopSell(p){try{await update(r('posts/'+p.pid),{price:null,listedAt:null});reopen(p.pid)}catch(e){D.wErr(e)}}
function setMinBid(p){numSheet(tx('Lowest bid','أقل مزايدة'),`<p class="mjsub">${esc(tx('Bids must start at this. 0 = any amount.','المزايدات تبدأ من هذا الرقم. ٠ = أي مبلغ.'))}</p>`,p.minBid||0,0,E('maxPrice'),async n=>{try{await update(r('posts/'+p.pid),{minBid:n||null});reopen(p.pid)}catch(e){D.wErr(e)}})}
function needMarket(){
  if(D.isAdmin){D.toast(tx('The admin stays out of the market.','الأدمن برا السوق.'),true);return false}
  if(!marketOn()){popup(`<div class="mjpop-ic">🔒</div><h2>${esc(tx('Buying unlocks at level','الشراء ينفتح بمستوى'))} ${E('marketLevel')}</h2><p>${esc(tx('Play a couple of games to unlock buying and bidding in the Museum.','العب كم لعبة عشان ينفتح لك الشراء والمزايدة في المتحف.'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return false}
  return true;
}
async function roomForOne(){const sr=(await get(r('drafts/'+D.me))).val()||{};if(Object.keys(sr).length>=showroomMax()){showroomFull();return false}return true}
function hofRec(p,a){const k=push(r('hof')).key;return {[`hof/${k}`]:{pid:p.pid,a,at:serverTimestamp(),uid:p.uid,name:p.name,own:D.me,ownName:D.acct.name,sel:own(p),selName:ownName(p),word:p.word||''}}}
function moveTo(p,uid,name,a,o,how='buy'){ // ownership change, shared by buy, accept and Collection
  Object.assign(o,{[`posts/${p.pid}/own`]:uid,[`posts/${p.pid}/ownName`]:name,[`posts/${p.pid}/rd`]:(p.rd|0)+1,[`posts/${p.pid}/price`]:null,[`posts/${p.pid}/top`]:null,
    [`posts/${p.pid}/minBid`]:null,[`posts/${p.pid}/listedAt`]:null,[`posts/${p.pid}/spot`]:null,[`posts/${p.pid}/st`]:null,[`posts/${p.pid}/cp`]:null,
    [`posts/${p.pid}/prevOwn`]:own(p),[`posts/${p.pid}/prevOwnName`]:ownName(p),[`bids/${p.pid}`]:null,[`drafts/${uid}/${p.pid}`]:serverTimestamp()});
  if(a)o[`posts/${p.pid}/lastSold`]=a;
  {const sel=own(p);if(sel&&sel!=='museum')o[`feed/${push(r('feed')).key}`]={t:'sold',by:D.me,u:sel,n:String(ownName(p)||'').slice(0,20),to:String(name||'').slice(0,20),pid:p.pid,w:String(p.word||'').slice(0,40),at:serverTimestamp()}} // Feed: X sold "W" to Y
  o[`posts/${p.pid}/hist/${push(r('posts/'+p.pid+'/hist')).key}`]={t:'sold',u:uid,n:String(name||'').slice(0,20),a:a|0,how,at:serverTimestamp()}; // Painting Passport stamp
  const was=own(p);if(was&&was!=='museum'){o[`drafts/${was}/${p.pid}`]=null} // (the seller's Favorites clean themselves on the seller's phone: the buyer may not write there)
  return o;
}
async function buyIt(p){
  if(!needMarket())return;const _pid=p.pid;p=await loadP(_pid,true);if(!p||!(p.price>0)||isMine(p)){reopen(p&&p.pid);return}p.pid=_pid;
  const tot=totalOf(p);
  popup(`<div class="pbig" style="width:150px">${framed(p)}</div><h2>${esc(tx('Buy','اشترِ'))} “${esc(nameOf(p))}”?</h2><p class="mjbig">🪙 ${fmt(tot)}</p>`,[{t:tx('Buy','اشترِ'),pri:1,fn:async()=>{
    if(!(await roomForOne()))return;
    const o=moveTo(p,D.me,D.acct.name,tot,{});Object.assign(o,hofRec(p,tot),payTo(own(p),{kind:'sale',coins:afterFee(tot),pname:p.word||'',pid:p.pid}));
    const k=push(r('notifs/'+own(p))).key;o[`notifs/${own(p)}/${k}`]={type:'sold',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:tot,at:serverTimestamp()};
    const held=(S.mybids||{})[p.pid]|0;if(held)o[`users/${D.me}/bids/${p.pid}`]=null;
    const fx=await X.farmXp(own(p),p.ownName,X.tradeXp('Bought'));try{if(await eco(o,{coinsDelta:-tot+held,xp:fx})){D.toast('🎉 '+tx('It is yours!','صارت لك!'));D.confetti&&D.confetti();reopen(p.pid)}}catch(e){D.wErr(e)}
  }},{t:tx('Cancel','إلغاء')}]);
}
async function buyColl(p){
  if(!needMarket())return;const _pid=p.pid;p=await loadP(_pid,true);if(!p||p.st!=='c'){reopen(_pid);return}p.pid=_pid;const cp=p.cp||collPrice(p);
  popup(`<div class="pbig" style="width:150px">${framed(p)}</div><h2>${esc(tx('Buy from the Museum Collection?','تشتريها من مقتنيات المتحف؟'))}</h2><p class="mjbig">🪙 ${fmt(cp)}</p><p class="mjsub">${esc(tx('The artist gets a small tip.','الرسّام ياخذ إكرامية صغيرة.'))}</p>`,[{t:tx('Buy','اشترِ'),pri:1,fn:async()=>{
    if(!(await roomForOne()))return;
    const o=moveTo(p,D.me,D.acct.name,0,{},'coll');o[`posts/${p.pid}/brk`]=null;
    if(p.uid!==D.me){Object.assign(o,payTo(p.uid,{kind:'tip',coins:E('artistTip'),pname:p.word||''}));const k=push(r('notifs/'+p.uid)).key;o[`notifs/${p.uid}/${k}`]={type:'coll',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',at:serverTimestamp()}}
    try{if(await eco(o,{coinsDelta:-cp})){D.toast('🎉 '+tx('It is yours!','صارت لك!'));reopen(p.pid)}}catch(e){D.wErr(e)}
  }},{t:tx('Cancel','إلغاء')}]);
}
/* =====================================================================
   OFFERS on paintings that are for sale: offer less (with a message); the owner
   can Accept, Decline or Counter; the buyer can accept the counter or withdraw.
   An offer is a held bid (bids/{pid}/{uid} with o:1), so coins come back the same way.
   ===================================================================== */
const OFFER_DAYS=3;
const left=at=>{const ms=(+at||D.now())+OFFER_DAYS*864e5-D.now(),h=Math.max(0,Math.floor(ms/36e5));return h>=24?tx(`${Math.floor(h/24)}d left`,`باقي ${Math.floor(h/24)} يوم`):tx(`${h}h left`,`باقي ${h} ساعة`)};
const raiseMin=top=>top?top+Math.max(5,Math.ceil(top*0.05)):0; // beat the top offer by at least 5%, never less than 5 coins
async function offersHtml(p,mine,tot){
  let all={};try{all=(await get(r('bids/'+p.pid))).val()||{}}catch(e){}
  const dec=p.dec||{},ctr=p.ctr||{};
  const cut=D.now()-OFFER_DAYS*864e5;const live=Object.entries(all).filter(([u,b])=>b&&b.o&&(b.rd|0)===(p.rd|0)&&!((+dec[u]||0)>(+b.at||0))&&(+b.at||D.now())>cut);
  let h='';
  if(mine){
    h+=`<div class="offbox"><b>🤝 ${esc(tx('Offers','العروض'))} (${live.length})</b>`;
    if(!live.length)h+=`<div class="mjsub">${esc(tx('No offers yet. Buyers can offer less than your price.','ما في عروض للحين. المشترين يقدرون يعرضون أقل من سعرك.'))}</div>`;
    for(const [u,b] of live.sort((x,y)=>y[1].a-x[1].a)){const c=ctr[u]&&(+ctr[u].at||0)>(+b.at||0)?ctr[u]:null;
      h+=`<div class="offrow"><div><b data-prof="${esc(u)}" data-pn="${esc(b.n)}" style="cursor:pointer">${esc(D.n15(b.n))}</b> · 🪙 ${fmt(b.a)}${b.m?`<div class="offmsg">“${esc(D.maskBad(b.m))}”</div>`:''}${c?`<div class="ltag">${esc(tx('You countered','رديت بسعر'))} 🪙 ${fmt(c.a)}</div>`:''}</div>
        <div class="offbtns"><button class="pri mini" data-offacc="${esc(u)}">✅ ${esc(tx('Accept','اقبل'))}</button><button class="mini" data-offctr="${esc(u)}">↔️ ${esc(tx('Counter','رد بسعر'))}</button><button class="mini" data-offdec="${esc(u)}">✕ ${esc(tx('Decline','ارفض'))}</button></div></div>`}
    h+='</div>';
  }else if(!D.isAdmin){
    const myO=all[D.me]&&all[D.me].o&&(all[D.me].rd|0)===(p.rd|0)?all[D.me]:null;
    if(myO){const c=ctr[D.me]&&(+ctr[D.me].at||0)>(+myO.at||0)?ctr[D.me]:null;
      h+=`<div class="offbox"><div class="ltag">🤝 ${esc(tx('Your offer','عرضك'))}: 🪙 ${fmt(myO.a)} · ${esc(tx('waiting for the owner','ينتظر رد المالك'))}</div>`;
      if(c)h+=`<div class="offrow"><div><b>↔️ ${esc(tx('The owner countered','المالك رد بسعر'))}: 🪙 ${fmt(c.a)}</b>${c.m?`<div class="offmsg">“${esc(D.maskBad(c.m))}”</div>`:''}</div><div class="offbtns"><button class="pri mini" data-ctracc>✅ ${esc(tx('Buy for','اشترِ بـ'))} 🪙 ${fmt(c.a)}</button></div></div>`;
      h+=`<button class="mini" data-offwd>${esc(tx('Withdraw my offer','اسحب عرضي'))}</button></div>`}
    else h+=`<button class="pri" data-offer>🤝 ${esc(tx('Make an offer','قدّم عرض'))}</button>`;
    // offers are public: everyone sees the list (only the owner can answer)
    if(live.length){const L=live.sort((x,y)=>y[1].a-x[1].a);
      h+=`<div class="offbox pub"><b>🤝 ${esc(tx('Offers','العروض'))} (${L.length})</b>${L.slice(0,3).map(([u,b])=>`<div class="offrow"><div><b data-prof="${esc(u)}" data-pn="${esc(b.n)}" style="cursor:pointer">${esc(D.n15(b.n))}</b> · 🪙 ${fmt(b.a)}</div><span class="ltag">${esc(left(b.at))}</span></div>`).join('')}${L.length>3?`<button class="mini" data-alloffers>${esc(tx('See all','شوف الكل'))} ${L.length} ${esc(tx('offers','عروض'))}</button>`:''}</div>`}
  }
  return h;
}
async function allOffers(p){
  let all={};try{all=(await get(r('bids/'+p.pid))).val()||{}}catch(e){}
  const cut=D.now()-OFFER_DAYS*864e5,dec=p.dec||{};
  const L=Object.entries(all).filter(([u,b])=>b&&b.o&&(b.rd|0)===(p.rd|0)&&!((+dec[u]||0)>(+b.at||0))&&(+b.at||D.now())>cut).sort((x,y)=>y[1].a-x[1].a);
  popup(`<h2>🤝 ${esc(tx('All offers','كل العروض'))} (${L.length})</h2>${L.map(([u,b],i)=>`<div class="offrow"><div>${i+1}. <b>${esc(D.n15(b.n))}</b> · 🪙 ${fmt(b.a)}</div><span class="ltag">${esc(left(b.at))}</span></div>`).join('')}`,[{t:tx('Close','إغلاق'),pri:1}],{sheet:1});
}
function offerSheet(title,sub,min,max,cb,o={}){
  // approved design: one big box, lowest amount in red, ends in 3 days, optional message, coins-held note, big blue Send (greyed below the lowest)
  const send=o.send||tx('Send offer','أرسل العرض');
  const {el:w}=popup(`<div class="ofsh"><h2>${o.ic||'🤝'} ${esc(title)}</h2><p class="ofsub">${sub}</p>
    <label class="ofbox"><span class="coin"></span><input type="number" inputmode="numeric" data-oa min="${min}" max="${max}" value="${o.start||min}"></label>
    <div class="ofrow"><span>${esc(o.lowLab||tx('Lowest you can offer:','أقل عرض تقدر تقدمه:'))} ${D.COIN} <b class="oflow">${fmt(min)}</b></span><span>${esc(tx(`Ends in ${OFFER_DAYS} days`,`ينتهي بعد ${OFFER_DAYS} أيام`))}</span></div>
    <input class="ofmsg" data-om maxlength="100" placeholder="${esc(tx('Add a short message (optional)…','أضف رسالة قصيرة (اختياري)…'))}">
    ${o.note===false?'':`<p class="ofnote">🔒 ${esc(o.note||tx(`Your coins are held until the owner answers. If they decline, or don't answer in ${OFFER_DAYS} days, you get them back.`,`كوينزك تنحجز لين يرد المالك. إذا رفض أو ما رد خلال ${OFFER_DAYS} أيام ترجع لك.`))}</p>`}</div>`,
    [{t:send,pri:1,fn:()=>{}}],{sheet:1,cls:'ofpop'});
  const inp=w.querySelector('[data-oa]'),sb=w.querySelector('[data-i="0"]');
  const chk=()=>{const v=Math.round(+inp.value||0),ok=v>=min&&v<=max;sb.disabled=!ok;sb.classList.toggle('off',!ok);sb.innerHTML=`${esc(send)} · ${D.COIN} ${fmt(v||0)}`};
  inp.addEventListener('input',chk);chk();
  sb.onclick=e=>{e.stopPropagation();const a=Math.round(+inp.value||0),m=w.querySelector('[data-om]').value.trim().replace(/\s+/g,' ').slice(0,100);
    if(!(a>=min&&a<=max)){D.toast(tx(`Pick a number from ${fmt(min)} to ${fmt(max)}.`,`اختر رقم من ${fmt(min)} إلى ${fmt(max)}.`),true);return}
    if(m&&(D.hasBad(m)||/(https?:|www\.)/i.test(m))){D.toast(tx('Please keep the message nice, with no links.','خل الرسالة حلوة وبدون روابط.'),true);return}
    w.remove();cb(a,m)};
}
async function makeOffer(p){
  if(!needMarket())return;const _pid=p.pid;p=await loadP(_pid,true);if(!p||isMine(p)||p.st==='c'){reopen(_pid);return}p.pid=_pid;
  let all={};try{all=(await get(r('bids/'+p.pid))).val()||{}}catch(e){}
  const cut=D.now()-OFFER_DAYS*864e5,others=Object.entries(all).filter(([u,b])=>u!==D.me&&b&&b.o&&(b.rd|0)===(p.rd|0)&&(+b.at||D.now())>cut).map(([u,b])=>b.a);
  const top=others.length?Math.max(...others):0;
  const tot=p.price>0?totalOf(p):0,min=Math.max(lowestTotal(p),raiseMin(top)),max=tot?tot-1:9999999;
  if(min>max){D.toast(tx('This price is already as low as it can go.','هذا السعر أقل شي ممكن.'),true);return}
  const held=(S.mybids||{})[p.pid]|0;
  offerSheet(tx('Make an offer','قدّم عرض'),`${p.price>0?esc(tx('Price is','السعر'))+' '+D.COIN+' '+fmt(totalOf(p)):esc(tx('Not for sale','مو للبيع'))}${top?' · '+esc(tx('top offer','أعلى عرض'))+' '+D.COIN+' '+fmt(top):''}`,min,max,async(a,m)=>{
    if((D.myCoins|0)+held<a){D.toast(tx('Not enough coins.','ما عندك كوينز كافية.'),true);return}
    const o={[`bids/${p.pid}/${D.me}`]:{a,n:D.acct.name,at:serverTimestamp(),rd:p.rd|0,o:1,m:m||null},[`users/${D.me}/bids/${p.pid}`]:a};
    const ow=own(p),k=push(r('notifs/'+ow)).key;o[`notifs/${ow}/${k}`]={type:'offer',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,text:m||null,at:serverTimestamp()};
    const prev=Object.entries(all).find(([u,b])=>u!==D.me&&b&&b.o&&b.a===top);if(prev){const k2=push(r('notifs/'+prev[0])).key;o[`notifs/${prev[0]}/${k2}`]={type:'outbid',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,at:serverTimestamp()}}
    try{if(await eco(o,{coinsDelta:-(a-held)})){S.mybids={...(S.mybids||{}),[p.pid]:a};D.toast('🤝 '+tx('Offer sent!','انرسل عرضك!'));reopen(p.pid)}}catch(e){D.wErr(e)}});
}
async function acceptOffer(p,u){
  const _pid=p.pid;p=await loadP(_pid,true);if(!p||!isMine(p)){reopen(_pid);return}p.pid=_pid;
  const b=(await get(r(`bids/${p.pid}/${u}`))).val();if(!b||!b.o){D.toast(tx('That offer is gone.','هذا العرض راح.'),true);reopen(p.pid);return}
  const below=p.lastSold&&b.a<=p.lastSold;if(below&&!(hasPerk(50)&&perkLeft('clear')>0)){D.toast(tx(`Too low: it last sold for 🪙 ${p.lastSold}.`,`أقل من اللازم: آخر بيعة بـ 🪙 ${p.lastSold}.`),true);return}
  popup(`<h2>${esc(tx('Sell to','تبيعها على'))} ${esc(D.n15(b.n))}?</h2><p class="mjbig">🪙 ${fmt(b.a)}</p>${feeLine(b.a)}`,[{t:tx('Accept','اقبل'),pri:1,fn:async()=>{
    const o=moveTo(p,u,b.n,b.a,{},'offer');Object.assign(o,hofRec(p,b.a));o[`hof/${Object.keys(o).find(k=>k.startsWith('hof/')).slice(4)}`].own=u;
    const nk=push(r('notifs/'+u)).key;o[`notifs/${u}/${nk}`]={type:'won',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:b.a,at:serverTimestamp()};
    if(below)Object.assign(o,perkUsedUpd('clear'));
    const fx=await X.farmXp(u,b.n,X.tradeXp('Sold'));try{if(await eco(o,{coinsDelta:afterFee(b.a),xp:fx})){D.toast('💰 '+tx('Sold!','انباعت!'));closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}
async function declineOffer(p,u){
  const b=(await get(r(`bids/${p.pid}/${u}`))).val()||{};const k=push(r('notifs/'+u)).key;
  try{await update(D.ref(D.db),{[`posts/${p.pid}/dec/${u}`]:serverTimestamp(),[`notifs/${u}/${k}`]:{type:'declined',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:b.a||0,at:serverTimestamp()}});D.toast('✓');reopen(p.pid)}catch(e){D.wErr(e)}
}
async function counterOffer(p,u){
  const _pid=p.pid;p=await loadP(_pid,true);if(!p||!isMine(p))return;p.pid=_pid;const b=(await get(r(`bids/${p.pid}/${u}`))).val();if(!b)return;
  const tot=totalOf(p),min=Math.max(b.a+1,lowestTotal(p)),max=p.price>0?tot:9999999;
  if(min>max){D.toast(tx('Their offer is already close to your price. Just accept it!','عرضه قريب من سعرك. اقبله!'),true);return}
  offerSheet(tx('Counter offer','رد بسعر'),`${esc(D.n15(b.n))} ${esc(tx('offered','عرض'))} ${D.COIN} ${fmt(b.a)}. ${esc(tx('Send them your price.','أرسل له سعرك.'))}`,min,max,async(a,m)=>{
    const k=push(r('notifs/'+u)).key;
    try{await update(D.ref(D.db),{[`posts/${p.pid}/ctr/${u}`]:{a,m:m||null,at:serverTimestamp()},[`notifs/${u}/${k}`]:{type:'counter',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,text:m||null,at:serverTimestamp()}});D.toast('↔️ '+tx('Counter sent!','انرسل ردك!'));reopen(p.pid)}catch(e){D.wErr(e)}},{ic:'↔️',send:tx('Send counter','أرسل الرد'),lowLab:tx('Lowest you can ask:','أقل سعر تطلبه:'),start:p.price>0?min:Math.max(min,Math.round(b.a*1.2)),note:false});
}
async function acceptCounter(p){
  if(!needMarket())return;const _pid=p.pid;p=await loadP(_pid,true);if(!p||isMine(p)||p.st){reopen(_pid);return}p.pid=_pid;
  const c=(p.ctr||{})[D.me];if(!c){reopen(p.pid);return}const a=c.a,held=(S.mybids||{})[p.pid]|0;
  popup(`<h2>${esc(tx('Buy for','اشترِ بـ'))} 🪙 ${fmt(a)}?</h2>`,[{t:tx('Buy','اشترِ'),pri:1,fn:async()=>{
    if(!(await roomForOne()))return;if((D.myCoins|0)+held<a){D.toast(tx('Not enough coins.','ما عندك كوينز كافية.'),true);return}
    const o=moveTo(p,D.me,D.acct.name,a,{},'offer');Object.assign(o,hofRec(p,a),payTo(own(p),{kind:'sale',coins:afterFee(a),pname:p.word||'',pid:p.pid}));
    o[`posts/${p.pid}/ctr`]=null;o[`posts/${p.pid}/dec`]=null;if(held)o[`users/${D.me}/bids/${p.pid}`]=null;
    const k=push(r('notifs/'+own(p))).key;o[`notifs/${own(p)}/${k}`]={type:'sold',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,at:serverTimestamp()};
    const fx=await X.farmXp(own(p),p.ownName,X.tradeXp('Bought'));try{if(await eco(o,{coinsDelta:-a+held,xp:fx})){D.toast('🎉 '+tx('It is yours!','صارت لك!'));D.confetti&&D.confetti();reopen(p.pid)}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}
async function bidIt(p){
  if(!needMarket())return;const _pid=p.pid;p=await loadP(_pid,true);if(!p||isMine(p)||p.price>0||p.st){reopen(_pid);return}p.pid=_pid;
  const mine=(S.mybids||{})[p.pid]|0,top=p.top?p.top.a:0,min=Math.max(top+1,p.minBid|0,(p.lastSold|0)+1,mine+1,lowestTotal(p));
  numSheet(tx('Your bid','مزايدتك'),`<p class="mjsub">${esc(tx('Your coins are held until you are outbid or remove your bid. Then they come back.','كوينزك تنحجز لين أحد يزايد عليك أو تسحب مزايدتك، وبعدها ترجع لك.'))}</p>${mine?`<p class="ltag">${esc(tx('Already held','محجوز'))}: 🪙 ${fmt(mine)}</p>`:''}`,
    min,min,E('maxPrice'),async a=>{
      const fresh=await loadP(p.pid,true);if(!fresh||fresh.top&&fresh.top.a>=a&&fresh.top.u!==D.me){D.toast(tx('Someone bid higher. Try again!','أحد زايد أعلى. جرّب مرة ثانية!'),true);reopen(p.pid);return}
      const o={[`bids/${p.pid}/${D.me}`]:{a,n:D.acct.name,at:serverTimestamp(),rd:fresh.rd|0},[`users/${D.me}/bids/${p.pid}`]:a,[`posts/${p.pid}/top`]:{u:D.me,n:D.acct.name,a}};
      const ok=own(fresh),k=push(r('notifs/'+ok)).key;o[`notifs/${ok}/${k}`]={type:'bid',from:D.me,fromName:D.acct.name,pid:p.pid,word:fresh.word||'',a,at:serverTimestamp()};
      if(fresh.top&&fresh.top.u!==D.me){const k2=push(r('notifs/'+fresh.top.u)).key;o[`notifs/${fresh.top.u}/${k2}`]={type:'outbid',from:D.me,fromName:D.acct.name,pid:p.pid,word:fresh.word||'',a,at:serverTimestamp()}}
      try{if(await eco(o,{coinsDelta:-(a-mine)})){S.mybids={...(S.mybids||{}),[p.pid]:a};D.toast('🔨 '+tx('Bid placed!','انحطت مزايدتك!'));reopen(p.pid)}}catch(e){D.wErr(e)}
    },a=>`<div class="ltag" style="text-align:center">${esc(tx('Held from your coins now','ينحجز من كوينزك الحين'))}: 🪙 ${fmt(Math.max(0,a-mine))}</div>`);
}
async function unbid(pid,ask){
  const a=(S.mybids||{})[pid]|0;if(!a)return;
  const go=async()=>{try{
    const o={[`bids/${pid}/${D.me}`]:null,[`users/${D.me}/bids/${pid}`]:null,[`users/${D.me}/refundPid`]:pid};
    {const pp=PC[pid];o[`users/${D.me}/ohist/${push(r(`users/${D.me}/ohist`)).key}`]={pid,a,t:'can',w:pp&&pp.word?String(pp.word).slice(0,40):'',o:pp?String(ownName(pp)||'').slice(0,20):'',at:serverTimestamp()}}
    const p=await loadP(pid,true);
    if(p&&p.top&&p.top.u===D.me){const all=(await get(r('bids/'+pid))).val()||{};delete all[D.me];
      const best=Object.entries(all).filter(([u,b])=>b&&(b.rd|0)===(p.rd|0)).sort((x,y)=>y[1].a-x[1].a)[0];o[`posts/${pid}/top`]=best?{u:best[0],n:best[1].n,a:best[1].a}:null}
    if(await eco(o,{coinsDelta:a,refund:1})){delete S.mybids[pid];D.toast('↩️ '+tx('Bid removed. Your coins are back.','انسحبت المزايدة ورجعت كوينزك.'));reopen(pid);X.refreshOpen()}
  }catch(e){D.wErr(e)}};
  if(ask)popup(`<h2>${esc(tx('Remove your bid?','تسحب مزايدتك؟'))}</h2><p>🪙 ${fmt(a)} ${esc(tx('comes back to you.','ترجع لك.'))}</p>`,[{t:tx('Remove','اسحب'),danger:1,fn:go},{t:tx('Cancel','إلغاء')}]);else go();
}
async function declineBid(p,u){
  const pid=typeof p==='string'?p:p.pid;p=await loadP(pid,true);if(p)p={...p,pid};if(!p||!isMine(p)){D.toast(tx('This painting isn\'t yours anymore.','هاللوحة مو لك الحين.'),true);return false}
  const all=(await get(r('bids/'+p.pid))).val()||{},b=all[u];if(!b||(b.rd|0)!==(p.rd|0)){D.toast(tx('That bid has already ended.','هالمزايدة خلصت.'),true);return false}
  const dec={...(p.dec||{}),[u]:D.now()};
  let next=null;for(const [k,v] of Object.entries(all)){if(k===u||!v||v.o||(v.rd|0)!==(p.rd|0)||(+dec[k]||0)>(+v.at||0))continue;if(!next||v.a>next.a)next={u:k,n:v.n,a:v.a}}
  const k=push(r('notifs/'+u)).key;
  try{await update(D.ref(D.db),{[`posts/${p.pid}/dec/${u}`]:serverTimestamp(),[`posts/${p.pid}/top`]:next,[`notifs/${u}/${k}`]:{type:'bidno',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:b.a||0,at:serverTimestamp()}});
    D.toast('✓ '+tx('Bid declined. Their coins go back to them.','رفضت المزايدة. ترجع له كوينزه.'));reopen(p.pid);return true}catch(e){D.wErr(e);return false}
}
X.declineBid=declineBid;
async function acceptBid(p){
  const _pid=p.pid;p=await loadP(_pid,true);if(!p||!isMine(p)||!p.top){reopen(_pid);return}p.pid=_pid;const t=p.top;
  const b=(await get(r(`bids/${p.pid}/${t.u}`))).val();if(!b||b.a!==t.a){D.toast(tx('That bid changed. Look again.','المزايدة تغيّرت. شوف مرة ثانية.'),true);reopen(p.pid);return}
  const below=p.lastSold&&t.a<=p.lastSold;if(below&&!(hasPerk(50)&&perkLeft('clear')>0)){popup(`<h2>${esc(tx('Too low','أقل من اللازم'))}</h2><p>${esc(tx(`This painting last sold for 🪙 ${p.lastSold}. A new sale must be higher. You can still Sell it to the game or Break it.`,`آخر بيعة لهذي اللوحة بـ 🪙 ${p.lastSold}. البيعة الجاية لازم أعلى. تقدر تبيعها للعبة أو تفكّكها.`))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
  popup(`<h2>${esc(tx('Sell to','تبيعها على'))} ${esc(D.n15(t.n))}?</h2><p class="mjbig">🪙 ${fmt(t.a)}</p>${feeLine(t.a)}`,[{t:tx('Accept','اقبل'),pri:1,fn:async()=>{
    const o=moveTo(p,t.u,t.n,t.a,{},'offer');
    const k=push(r('hof')).key;o[`hof/${k}`]={pid:p.pid,a:t.a,at:serverTimestamp(),uid:p.uid,name:p.name,own:t.u,ownName:t.n,sel:D.me,selName:D.acct.name,word:p.word||''};
    const nk=push(r('notifs/'+t.u)).key;o[`notifs/${t.u}/${nk}`]={type:'won',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:t.a,at:serverTimestamp()};
    if(below)Object.assign(o,perkUsedUpd('clear'));
    const fx=await X.farmXp(t.u,t.n,X.tradeXp('Sold'));try{if(await eco(o,{coinsDelta:afterFee(t.a),xp:fx})){D.toast('💰 '+tx('Sold!','انباعت!'));D.closePages&&0;closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}
  }},{t:tx('Cancel','إلغاء')}]);
}
/* my held bids: give coins back when a bid round ends without me winning */
let bidsOff=null;
function watchBids(){
  if(bidsOff)bidsOff();S.mybids={};if(!D.me)return;
  bidsOff=onValue(r(`users/${D.me}/bids`),async s=>{
    S.mybids=s.val()||{};badge();liveMyOffers();
    for(const [pid,a] of Object.entries(S.mybids)){
      try{const [p,b]=await Promise.all([loadP(pid,true),get(r(`bids/${pid}/${D.me}`)).then(x=>x.val())]);
        if(p&&own(p)===D.me){await update(r(`users/${D.me}/bids`),{[pid]:null});continue} // I won: coins were paid
        const declined=b&&p&&(+((p.dec||{})[D.me])||0)>(+b.at||0),expired=b&&(+b.at||D.now())<D.now()-OFFER_DAYS*864e5;
        if(!b||!p||(b.rd|0)!==(p.rd|0)||declined||expired||!b.o){ // 2.0: offers only; ended, declined, 3 days passed, or an old auction bid: refund // round over, painting gone or offer declined: refund
          const hk=push(r(`users/${D.me}/ohist`)).key;
          await eco({[`users/${D.me}/bids/${pid}`]:null,[`bids/${pid}/${D.me}`]:null,[`users/${D.me}/refundPid`]:pid,[`notifs/${D.me}/${push(r('notifs/'+D.me)).key}`]:declined?null:{type:'ended',from:D.me,fromName:D.acct.name,pid,word:p&&p.word||'',a:+a||0,at:serverTimestamp()},[`users/${D.me}/ohist/${hk}`]:{pid,a:+a||0,t:declined?'dec':'end',w:p&&p.word?String(p.word).slice(0,40):'',o:p?String(ownName(p)||'').slice(0,20):'',at:serverTimestamp()}},{coinsDelta:+a||0,refund:1});
          D.toast('↩️ '+tx(`Your offer on “${p?nameOf(p):'a painting'}” ended. 🪙 ${a} came back.`,`عرضك على “${p?nameOf(p):'لوحة'}” خلص. رجعت لك 🪙 ${a}.`));
        }
      }catch(e){console.warn('bids',e)}
    }
  },()=>{});
}
X.unbid=unbid;

/* =====================================================================
   OWNER TOOLS: frame, Favorites, banner, Sell to game, Break
   ===================================================================== */
function changeFrame(p){
  const mine=X.FRAMES2.filter(f=>D.isAdmin?true:(S.frames[f.id]|0)>0||f.id===p.fr);
  popup(`<h2>🖼️ ${esc(tx('Change frame','غيّر البرواز'))}</h2><p class="mjsub">${esc(tx('The old frame goes back to your storage.','البرواز القديم يرجع لمخزنك.'))}</p><div class="mjgrid">
    <button class="mjit" data-pf=""><span class="pv fr" style="border:2px dashed #ccc"></span><span class="nm">${esc(tx('None','بدون'))}</span></button>
    ${mine.map(f=>`<button class="mjit" data-pf="${f.id}" ${f.id===p.fr?'style="outline:3px solid #2f5bff"':''}><span class="pv fr" style="${f.css}"></span><span class="nm">${esc(frameName(f))}</span><small>×${D.isAdmin?'∞':S.frames[f.id]|0}</small></button>`).join('')}</div>`,
    [{t:'🛍️ '+tx('Get frames','جيب براويز'),fn:()=>X.openShop('frames')},{t:tx('Close','إغلاق')}],{sheet:1});
  const w=[...document.querySelectorAll('.mjwrap')].pop();
  w.querySelectorAll('[data-pf]').forEach(b=>b.onclick=async()=>{const nf=b.dataset.pf||null;w.remove();if(nf===(p.fr||null))return;
    const o={[`posts/${p.pid}/fr`]:nf};if(nf)o[`posts/${p.pid}/hist/${push(r('posts/'+p.pid+'/hist')).key}`]={t:'frame',fn:String(frameName(FR(nf))||'').slice(0,30),n:String(D.acct.name||'').slice(0,20),at:serverTimestamp()};
    if(!D.isAdmin){if(p.fr&&FR(p.fr))o[`users/${D.me}/frames/${p.fr}`]=(S.frames[p.fr]|0)+1;if(nf)o[`users/${D.me}/frames/${nf}`]=(S.frames[nf]|0)-1+(nf===p.fr?1:0)}
    try{await update(D.ref(D.db),o);reopen(p.pid)}catch(e){D.wErr(e)}});
}
async function toggleFav(p){
  const favs=S.favs||{};
  if(favs[p.pid]){await remove(r(`users/${D.me}/favs/${p.pid}`)).catch(D.wErr);reopen(p.pid);return}
  const mx=X.favMax?X.favMax():6;
  if(Object.keys(favs).length>=mx){D.toast(tx(`Favorites is full (${mx}). Take one out first. More spots open as you level up.`,`المفضّلة مليانة (${mx}). شيل وحدة أول. تنفتح خانات أكثر مع المستوى.`),true);return}
  await set(r(`users/${D.me}/favs/${p.pid}`),{at:serverTimestamp(),own:own(p)||p.uid}).catch(D.wErr);reopen(p.pid);
}
async function useBanner(p){try{const bn=p.uid===D.me?{t:'p',pid:p.pid}:{t:'b',pid:p.pid,by:p.uid,byName:p.name};await update(r(`users/${D.me}/prof`),{bn});D.toast('✓ '+tx('Banner set','تغيّر الغلاف'));X.applyMenuLook&&X.applyMenuLook()}catch(e){D.wErr(e)}}
function dayLeft(){const d=D.dayId(),e=S.eco||{};return D.isAdmin?99:Math.max(0,E('dayLimitSellBreak')-(e.sbd===d?(e.sbn|0):0))}
function dayUse(){const d=D.dayId(),e=S.eco||{};return {[`users/${D.me}/eco/sbd`]:d,[`users/${D.me}/eco/sbn`]:(e.sbd===d?(e.sbn|0):0)+1}}
function offMarket(p,o){Object.assign(o,{[`posts/${p.pid}/own`]:'museum',[`posts/${p.pid}/ownName`]:'Museum',[`posts/${p.pid}/rd`]:(p.rd|0)+1,[`posts/${p.pid}/price`]:null,[`posts/${p.pid}/top`]:null,[`posts/${p.pid}/minBid`]:null,
  [`posts/${p.pid}/listedAt`]:null,[`posts/${p.pid}/spot`]:null,[`bids/${p.pid}`]:null,[`drafts/${D.me}/${p.pid}`]:null,[`users/${D.me}/favs/${p.pid}`]:null,[`posts/${p.pid}/prevOwn`]:D.me,[`posts/${p.pid}/prevOwnName`]:D.acct.name});return o}
// a painting that's for sale has to come off sale first; offer to do it right here
function forSaleFirst(p,then){popup(`<div class="mjpop-ic">🏷️</div><h2>${esc(tx('This painting is for sale','هذي اللوحة معروضة للبيع'))}</h2><p>${esc(tx('Stop selling it first, then you can continue.','وقّف بيعها أول، بعدين تقدر تكمّل.'))}</p>`,
  [{t:tx('Stop selling & continue','وقّف البيع وكمّل'),pri:1,fn:async()=>{try{await update(r('posts/'+p.pid),{price:null,listedAt:null});p.price=null;p.listedAt=null;delete PC[p.pid];then()}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}])}
function sellToGame(p){
  if(dayLeft()<1){D.toast(tx(`You can Sell to game or Break ${E('dayLimitSellBreak')} a day. Come back tomorrow!`,`تقدر تبيع للعبة أو تفكّك ${E('dayLimitSellBreak')} باليوم. ارجع باجر!`),true);return}
  if(p.price>0){D.toast(tx("You can't sell it to the game while it's listed for sale. Stop selling it first.",'ما تقدر تبيعها للعبة وهي معروضة للبيع. وقّف بيعها أول.'),true);return}
  const g=gamePrice(p);
  popup(`<div class="mjpop-ic">💰</div><h2>${esc(tx('Sell to the game?','تبيعها للعبة؟'))}</h2><p class="mjbig">🪙 ${fmt(g)}</p><p class="mjsub">${esc(tx('It goes to the Museum Collection. Bids on it end and come back to the bidders.','تروح لمقتنيات المتحف. المزايدات عليها تنتهي وترجع لأصحابها.'))} · ${esc(tx('Left today','باقي اليوم'))}: ${dayLeft()}</p>`,[{t:tx('Sell','بيع'),pri:1,fn:async()=>{
    const o=offMarket(p,{});o[`posts/${p.pid}/st`]='c';o[`posts/${p.pid}/cp`]=collPrice(p);Object.assign(o,dayUse());
    try{if(await eco(o,{coinsDelta:g})){D.toast('💰 +'+g);closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}
function breakIt(p){
  if(dayLeft()<1){D.toast(tx(`You can Sell to game or Break ${E('dayLimitSellBreak')} a day. Come back tomorrow!`,`تقدر تبيع للعبة أو تفكّك ${E('dayLimitSellBreak')} باليوم. ارجع باجر!`),true);return}
  if(p.price>0){D.toast(tx("You can't break it while it's listed for sale. Stop selling it first.",'ما تقدر تفكّكها وهي معروضة للبيع. وقّف بيعها أول.'),true);return}
  const b=breakGives(p);
  popup(`<div class="mjpop-ic">🔨</div><h2>${esc(tx('Break this painting?','تفكّك هذي اللوحة؟'))}</h2><p class="mjbig">🖼️ ${b.canvas}${b.wood?` · 🪵 ${b.wood}`:''}</p><p class="mjsub">${esc(tx('You get 1 canvas back and half the frame\'s wood. Never paint. The painting disappears for good.','ترجع لك كانفس وحدة ونص خشب البرواز. ما يرجع صبغ. واللوحة تختفي للأبد.'))}</p>`,[{t:tx('Break','فكّك'),danger:1,fn:async()=>{
    const o=offMarket(p,{});
    Object.assign(o,{[`posts/${p.pid}/st`]:'x',[`posts/${p.pid}/fr`]:null,[`posts/${p.pid}/mp`]:null,[`posts/${p.pid}/cp`]:null, // gone for good (kept hidden so the admin can restore a mistake)
      [`posts/${p.pid}/brk`]:{by:D.me,byName:D.acct.name,at:serverTimestamp(),fr:p.fr||null,mp:p.mp||null,canvas:b.canvas,wood:b.wood,price:p.price||null,lastSold:p.lastSold||null}},dayUse());
    try{if(await eco(o,{sup:{canvas:b.canvas,wood:b.wood},xp:X.tradeXp('Break')})){D.toast('🔨 +🖼️'+b.canvas+(b.wood?' +🪵'+b.wood:''));closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}

/* =====================================================================
   TITLE PERKS ON PAINTINGS
   ===================================================================== */
function perkGone(id){D.toast(tx('No uses left for now. They come back soon!','خلصت مرات الاستخدام. ترجع قريب!'),true)}
const PERK_LV={name:10,spot:30,rename:40,clear:50,forge:70,paint:80};
async function usePerk(id,p){
  const pid0=p&&p.pid;
  // every perk: unlocked by title, only on a painting you own, and limited per day/week (+ a cost for most)
  if(!D.isAdmin){
    if(!hasPerk(PERK_LV[id]||999)){D.toast(tx(`Unlocks at ${D.titleOf(PERK_LV[id])} (level ${PERK_LV[id]}).`,`ينفتح عند ${D.titleOf(PERK_LV[id])} (مستوى ${PERK_LV[id]}).`),true);return}
    p=await loadP(pid0,true);if(p)p={...p,pid:pid0};if(!p||!isMine(p)||p.st==='c'||p.st==='x'){D.toast(tx('You can only use perks on a painting you own.','تقدر تستخدم الميزات بس على لوحة تملكها.'),true);return}
    if(p.price>0&&(id==='forge'||id==='paint')){D.toast(tx('Stop selling it first.','وقّف بيعها أول.'),true);return}
    if(id==='name'&&(p.word||'').trim()){D.toast(tx('This painting already has a name.','هذي اللوحة لها اسم.'),true);return}
    if((id==='name'||id==='rename')&&(D.myCoins|0)<E(id==='name'?'perkNameFee':'perkRenameFee')){D.toast(tx(`You need 🪙 ${E(id==='name'?'perkNameFee':'perkRenameFee')}.`,`تحتاج 🪙 ${E(id==='name'?'perkNameFee':'perkRenameFee')}.`),true);return}
    if(id==='forge'&&(S.sup.paint|0)<E('perkForgePaint')){D.toast(tx(`Forging needs 🎨 ${E('perkForgePaint')}.`,`التزوير يحتاج 🎨 ${E('perkForgePaint')}.`),true);return}
    if(id==='spot'&&(+p.spot||0)>D.now()){D.toast(tx('This painting is already in the spotlight.','هذي اللوحة تحت الأضواء أصلاً.'),true);return}
  }
  p.pid=p.pid||pid0||ppPid;
  if(perkLeft(id)<1){perkGone(id);return}
  if(id==='name'||id==='rename'){
    const fee=E(id==='name'?'perkNameFee':'perkRenameFee');
    popup(`<h2>${esc(id==='name'?tx('Name this painting','سمّ هذي اللوحة'):tx('Rename this painting','غيّر اسم اللوحة'))}</h2><p class="mjsub">${esc(tx(`Costs 🪙 ${fee}. The artist credit stays. Uses left: ${perkLeft(id)===Infinity?'∞':perkLeft(id)}`,`يكلّف 🪙 ${fee}. اسم الرسّام يبقى. باقي: ${perkLeft(id)===Infinity?'∞':perkLeft(id)}`))}</p><input class="mjinput" data-nm maxlength="30" value="${esc(p.word||'')}">`,
      [{t:tx('Save','احفظ'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
    const w=[...document.querySelectorAll('.mjwrap')].pop();
    w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const v=w.querySelector('[data-nm]').value.trim().replace(/\s+/g,' ').slice(0,30);
      if(!v||D.hasBad(v)){D.toast(tx('Pick a nice name.','اختر اسم حلو.'),true);return}w.remove();
      try{if(await eco({[`posts/${p.pid}/word`]:v,...perkUsedUpd(id)},{coinsDelta:-fee})){D.toast('✓');reopen(p.pid)}}catch(err){D.wErr(err)}};
    return;
  }
  if(id==='spot'){
    popup(`<div class="mjpop-ic">🔦</div><h2>${esc(tx('Spotlight this painting?','تحط هذي اللوحة تحت الأضواء؟'))}</h2><p>${esc(tx('It stays at the top of the Museum for 24 hours.','تبقى أول المتحف ٢٤ ساعة.'))}</p>`,[{t:tx('Spotlight','الأضواء'),pri:1,fn:async()=>{
      try{await update(D.ref(D.db),{[`posts/${p.pid}/spot`]:D.now()+86400000,...perkUsedUpd('spot')});D.toast('🔦 ✓');reopen(p.pid)}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);return;
  }
  if(id==='forge'){
    if(p.uid===D.me)return;
    let artLv=0;try{artLv=D.levelOf((await get(r(`users/${p.uid}/xp`))).val()|0)}catch(e){}
    if(artLv>=60||p.uid===adminUid()){popup(`<div class="mjpop-ic">🛡️</div><h2>${esc(tx('Unforgeable!','ما ينزوّر!'))}</h2><p>${esc(tx('This artist is a Legend or higher. Their paintings are protected.','هذا الرسّام أسطورة أو أعلى. لوحاته محمية.'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
    const cost=E('perkForgePaint');
    popup(`<div class="mjpop-ic">🥷</div><h2>${esc(tx('Forge this painting?','تزوّر هذي اللوحة؟'))}</h2><p>${esc(tx(`Your name replaces “${p.name}” as the artist. No trace is left. Costs 🎨 ${cost}.`,`اسمك يصير بدال “${p.name}” كرسّام. ما يبقى أي أثر. يكلّف 🎨 ${cost}.`))}</p>`,[{t:tx('Forge','زوّر'),pri:1,fn:async()=>{
      const o={[`posts/${p.pid}/uid`]:D.me,[`posts/${p.pid}/name`]:D.acct.name,[`posts/${p.pid}/mp`]:null,...perkUsedUpd('forge')};
      if(!p.real)o[`posts/${p.pid}/real`]={u:p.uid,n:p.name};
      const k=push(r('notifs/'+p.uid)).key;o[`notifs/${p.uid}/${k}`]={type:'forged',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',at:serverTimestamp()};
      try{if(await eco(o,{sup:{paint:-cost}})){D.toast('🥷 ✓');delete ART[D.me];reopen(p.pid)}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);return;
  }
  if(id==='paint'){
    if(p.uid!==D.me){popup(`<div class="mjpop-ic">🖌️</div><h2>${esc(tx('Forge it first','زوّرها أول'))}</h2><p>${esc(tx("To paint over someone else's painting, you have to Forge it first (Master Thief, level 70).",'عشان ترسم فوق لوحة غيرك، لازم تزوّرها أول (لص محترف، مستوى ٧٠).'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
    if(!D.isAdmin&&(S.sup.paint|0)<E('perkPaintOverPaint')){D.toast(tx(`Paint over needs 🎨 ${E('perkPaintOverPaint')}.`,`الرسم فوقها يحتاج 🎨 ${E('perkPaintOverPaint')}.`),true);return}
    closeMj('ptPg');openExpress({paintOver:{...p}});return;
  }
}

/* =====================================================================
   SHARE A PAINTING (in-game chat with someone you follow)
   ===================================================================== */
async function sharePainting(p){
  const fol=X.following?X.following():{};const ids=Object.keys(fol).filter(D.okId);
  popup(`<h2>${esc(tx('Share this painting','شارك هاللوحة'))}</h2><div class="shprev">${framed(p,78)}<div><b>${esc(D.maskBad(nameOf(p)))}</b><small>${esc(tx('by','بريشة'))} ${esc(D.n15(p.name))}</small></div></div>
    <button class="shout" data-shout disabled>${esc(tx('Getting the picture ready…','نجهّز الصورة…'))}</button><p class="shsub">${esc(tx('WhatsApp, Instagram, or any app on your phone','واتساب، إنستغرام، أو أي تطبيق بجوالك'))}</p>
    ${ids.length?`<div class="shor">${esc(tx('Or send it to a friend in the game','أو أرسلها لصديق داخل اللعبة'))}</div><div class="shlist">${ids.map(u=>`<button class="mjrow" data-to="${esc(u)}" data-tn="${esc(fol[u].name||'')}" style="text-align:start">${D.avFor(u,fol[u].name||'?')}<b>${esc(D.n15(fol[u].name||'?'))}</b></button>`).join('')}</div>`:''}`,[{t:tx('Close','إغلاق')}],{sheet:1});
  const w=[...document.querySelectorAll('.mjwrap')].pop();
  // the picture is made while the sheet opens, because phones only open their share menu straight after a tap
  const sb=w.querySelector('[data-shout]');X.sharePic(p).then(f=>{sb.disabled=false;sb.textContent=tx('Send outside the game','أرسلها برّا اللعبة');sb.onclick=async()=>{if(sb.dataset.on)return;sb.dataset.on=1;const v=await X.shareOut(f,p);delete sb.dataset.on;if(v!=='closed')w.remove()}}).catch(e=>{console.warn('share',e);sb.textContent=tx("The picture couldn't be made. Try again.",'ما قدرنا نجهّز الصورة. جرّب مرة ثانية.')});
  w.querySelectorAll('[data-to]').forEach(b=>b.onclick=async()=>{w.remove();const to=b.dataset.to,tn=b.dataset.tn,me=D.me,c=me<to?me+'_'+to:to+'_'+me,k=push(r(`dms/${c}/msgs`)).key;
    const text=`🖼️ “${nameOf(p)}” ${tx('by','بريشة')} ${p.name}${p.price>0?' · 🪙 '+totalOf(p):p.top?' · 🔨 '+p.top.a:''}`.slice(0,300);
    try{await set(r(`dms/${c}/msgs/${k}`),{uid:me,text,post:p.pid,at:serverTimestamp()});
      await update(D.ref(D.db),{[`userChats/${me}/${c}/with`]:to,[`userChats/${me}/${c}/name`]:tn,[`userChats/${me}/${c}/last`]:text.slice(0,60),[`userChats/${me}/${c}/at`]:serverTimestamp(),[`userChats/${me}/${c}/unread`]:0,
        [`userChats/${to}/${c}/with`]:me,[`userChats/${to}/${c}/name`]:D.acct.name,[`userChats/${to}/${c}/last`]:text.slice(0,60),[`userChats/${to}/${c}/at`]:serverTimestamp(),[`userChats/${to}/${c}/unread`]:increment(1)});
      D.toast('📤 ✓')}catch(e){D.wErr(e)}});
}

/* =====================================================================
   ADMIN MUSEUM TOOLS
   ===================================================================== */
function admRemove(p){D.ask(tx('Remove this painting for everyone?','تحذف هذي اللوحة للكل؟'),tx('Remove','احذف'),async()=>{
  const o={[`posts/${p.pid}`]:null,[`bids/${p.pid}`]:null,[`postStrokes/${p.pid}`]:null};const o2=own(p);if(o2&&o2!=='museum'){o[`drafts/${o2}/${p.pid}`]=null;o[`users/${o2}/favs/${p.pid}`]=null}
  try{await update(D.ref(D.db),o);adminLog('remove painting',{pid:p.pid,word:p.word||'',artist:p.name});closeMj('ptPg')}catch(e){D.wErr(e)}})}
function admUnforge(p){D.ask(tx('Give the credit back to','ترجع الاسم لـ')+' '+(p.real.n||'')+'?',tx('Fix','صلّح'),async()=>{
  try{await update(r('posts/'+p.pid),{uid:p.real.u,name:p.real.n,real:null});adminLog('fix forgery',{pid:p.pid,to:p.real.n});reopen(p.pid)}catch(e){D.wErr(e)}})}
function admUndoSale(p){D.ask(tx('Undo the last sale? The painting goes back to','تتراجع عن آخر بيعة؟ اللوحة ترجع لـ')+' '+(p.prevOwnName||'')+'.',tx('Undo','تراجع'),async()=>{
  const o={[`posts/${p.pid}/own`]:p.prevOwn,[`posts/${p.pid}/ownName`]:p.prevOwnName,[`posts/${p.pid}/prevOwn`]:null,[`posts/${p.pid}/rd`]:(p.rd|0)+1,[`drafts/${p.prevOwn}/${p.pid}`]:serverTimestamp()};
  if(own(p)&&own(p)!=='museum')o[`drafts/${own(p)}/${p.pid}`]=null;
  try{await update(D.ref(D.db),o);adminLog('undo sale',{pid:p.pid,back:p.prevOwnName,from:ownName(p)});reopen(p.pid)}catch(e){D.wErr(e)}})}

/* =====================================================================
   THE MUSEUM
   ===================================================================== */
let mTab='all',mFilt='all';
async function cardHtml(pid,o={}){
  let p=PC[pid]||await loadP(pid);if(p&&!(p.uid&&p.img&&p.name))p=await loadP(pid,true); // incomplete copy -> read it again
  if(!p||p.st==='x'||!p.img||!p.uid)return '';
  const spot=p.spot>D.now();
  const glw=await artistGlow(p.uid),ow=own(p);let cst='';if(!glw&&ow&&ow!=='museum'){const cc=ow===D.me?(S.prof&&S.prof.cc)||null:await ownerCc(ow);if(cc)cst=X.ccStyle(cc)}
  const mineP=ow===D.me,forSale=p.st==='c'||p.price>0,price=p.st==='c'?(p.cp||collPrice(p)):totalOf(p);
  const offers=p.top&&p.top.a?`<span class="offtag">🤝 ${esc(tx('Offer','عرض'))} ${fmt(p.top.a)}</span>`:'';
  const isNew=o.museum&&ow!==D.me&&p.uid!==D.me&&seenNew(p,pid);
  const by=o.museum?`<span class="byline">${esc(tx('by','رسم'))} <span class="bypurp" data-prof="${esc(p.uid)}" data-pn="${esc(p.name)}">${esc(D.n15(p.name))}</span>${ow&&ow!==p.uid&&ow!=='museum'?` · ${esc(tx('owned by','يملكها'))} <b data-prof="${esc(ow)}" data-pn="${esc(ownName(p))}">${esc(ow===D.me?tx('You','إنت'):D.n15(ownName(p)))}</b>`:''}</span>`:p.uid&&ow&&p.uid!==ow?`<span class="byline">${esc(tx('by','رسم'))} <span class="bypurp" data-prof="${esc(p.uid)}" data-pn="${esc(p.name)}">${esc(D.n15(p.name))}</span></span>`:'';
  const sale=forSale?`<span class="pricetag">🪙 ${fmt(price)}</span>${!mineP?`<span class="buytag">${esc(tx('Buy','اشترِ'))}</span>`:''}`:`<span class="nfs">${esc(tx('Not for sale','مو للبيع'))}</span>`;
  return `<div class="mjcard tile2" data-open="${esc(pid)}"><div class="pcwrap">${spot?`<span class="spotb">🔦</span>`:''}${framed(p)}<span class="likec">❤️ ${p.likes|0}</span>${wallBadge(pid)?`<span class="wallst">⭐</span>`:''}${offers}${isNew?`<span class="newtag">${esc(tx('NEW','جديد'))}</span>`:''}</div>
    ${p.rib||p.mp?`<span class="ribbon r${p.mp?'m':p.rib}">${p.mp?'👑 '+esc(tx('Masterpiece','تحفة')):p.rib===1?'🏆 '+esc(tx('Challenge winner','بطل التحدي')):p.rib===2?'🥈 '+esc(tx('2nd','الثاني')):'🥉 '+esc(tx('3rd','الثالث'))}</span>`:''}<span class="t">${esc(nameOf(p))}</span>${by}
    <div class="row2 salerow" style="${cst}">${sale}</div></div>`;
}
X.cardHtml=cardHtml;
/* NEW tag: a painting stays NEW until you open it (paintings from before 2.0 never show NEW) */
const NEWBASE=(()=>{try{let b=+localStorage.getItem('eya_newbase');if(!b){b=Date.now();localStorage.setItem('eya_newbase',String(b))}return b}catch(e){return Date.now()}})();
let SEEN=(()=>{try{return JSON.parse(localStorage.getItem('eya_seenp')||'[]')}catch(e){return []}})();
const seenNew=(p,pid)=>(+p.at||0)>NEWBASE-3*864e5&&!SEEN.includes(pid)&&(+p.at||0)>D.now()-7*864e5;
function markSeen(pid){if(!pid||SEEN.includes(pid))return;SEEN.push(pid);if(SEEN.length>600)SEEN=SEEN.slice(-500);try{localStorage.setItem('eya_seenp',JSON.stringify(SEEN))}catch(e){}}
function wireCards(el){
  el.querySelectorAll('[data-open]').forEach(c=>c.onclick=e=>{const pr=e.target.closest('[data-prof]');if(pr){e.stopPropagation();D.openProfile(pr.dataset.prof,pr.dataset.pn);return}openPainting(c.dataset.open)});
}
X.wireCards=wireCards;
const snapList=s=>{const out=[];s.forEach(c=>{const v=c.val();if(v){PC[c.key]=v;D.postCache[c.key]=v;out.push(c.key)}});return out};
async function museumIds(){
  const adm=adminUid(),ok=id=>{const p=PC[id];return p&&p.st!=='x'&&(mTab==='coll'||p.st!=='c')&&!(p.own===adm||(!p.own&&p.uid===adm))};
  let ids=[];
  if(mTab==='coll'){ids=snapList(await get(query(r('posts'),orderByChild('st'),equalTo('c'),limitToLast(60)))).reverse()}
  else if(mTab==='week'){const s=await get(query(r('lbArt/'+D.weekId()),D.orderByValue(),limitToLast(40)));const w={};s.forEach(c=>{w[c.key]=c.val()|0});ids=Object.keys(w).filter(D.okPid).sort((a,b)=>w[b]-w[a]);await Promise.all(ids.map(k=>loadP(k)))}
  else if(mTab==='mine'){ // my own paintings that are for sale or have a bid
    const dr=(await get(r('drafts/'+D.me)).catch(()=>null))?.val()||{};const ks=Object.keys(dr).filter(D.okPid);
    await Promise.all(ks.map(k=>loadP(k)));ids=ks.filter(k=>PC[k]&&(PC[k].price>0||PC[k].top)).sort((a,b)=>(+(PC[b].listedAt||PC[b].at)||0)-(+(PC[a].listedAt||PC[a].at)||0))}
  else if(mTab==='fol'){const fol=Object.keys(X.following?X.following():{}).filter(D.okId).slice(0,40);
    const all=await Promise.all(fol.map(u=>get(query(r('posts'),orderByChild('uid'),equalTo(u))).then(s=>snapList(s).sort((a,b)=>(+PC[b].at||0)-(+PC[a].at||0)).slice(0,4)).catch(()=>[])));ids=all.flat().sort((a,b)=>(+PC[b].at||0)-(+PC[a].at||0))}
  else if(mFilt==='sale'){ids=snapList(await get(query(r('posts'),orderByChild('price'),startAt(1),limitToLast(60)))).reverse()}
  else if(mFilt==='bid'){ids=snapList(await get(query(r('posts'),orderByChild('top/a'),startAt(1),limitToLast(60)))).reverse()}
  else if(mFilt==='likes'){ids=snapList(await get(query(r('posts'),orderByChild('likes'),limitToLast(60))));ids.sort((a,b)=>(PC[b].likes|0)-(PC[a].likes|0))}
  else{ids=snapList(await get(query(r('posts'),orderByChild('at'),limitToLast(60))));ids.sort((a,b)=>(+PC[b].at||0)-(+PC[a].at||0))} // All: newest paintings first
  ids=ids.filter(ok);
  if(mTab==='all'){ // spotlight first
    try{const sp=snapList(await get(query(r('posts'),orderByChild('spot'),startAt(D.now()),limitToLast(10)))).filter(ok).filter(k=>(+PC[k].spot||0)>D.now());ids=[...sp,...ids.filter(k=>!sp.includes(k))]}catch(e){}
  }
  return [...new Set(ids)];
}
async function openMuseum(tab){
  if(tab)mTab=tab;
  localStorage.setItem('dg_mseen_'+D.me,String(D.now()));badge();
  const tabs=[['all',tx('All','الكل')],['fol',tx('Following','أتابعهم')],['mine',tx('Mine','لوحاتي')],['week',tx('Week','الأسبوع')],['coll',tx('Collection','المقتنيات')]];
  const filts=[['all',tx('All','الكل')],['likes','❤️ '+tx('Top likes','الأكثر إعجاب')],['sale',D.COIN+' '+tx('For sale','للبيع')],['bid','🤝 '+tx('Has offers','عليها عروض')]];
  const nb=offersNeedingMe();
  let h=`<div class="mshead"><h1>🏛️ ${esc(tx('Museum','المتحف'))}</h1><button class="myoff" data-mybids>🤝 ${esc(tx('My offers','عروضي'))}${nb?`<span class="mobadge">${nb}</span>`:''}</button></div>
    <div class="hof2" data-hofstrip><b>🏆 ${esc(tx('Hall of Fame','قاعة المشاهير'))}</b><span class="hofm" data-keep="hofm">…</span><button class="hofall" data-hofall>${esc(tx('See all','الكل'))} ›</button></div>
    <div class="mstick"><div class="mtabs2">${tabs.map(([k,n])=>`<button data-mt="${k}" class="${mTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="mchips">${filts.map(([k,n])=>`<button data-mf="${k}" class="${mFilt===k?'on':''}">${k==='sale'?n:esc(n)}</button>`).join('')}</div></div>
    ${mTab==='coll'?`<p class="mjsub">${esc(tx('Paintings sold to the game. Anyone can buy them.','لوحات انباعت للعبة. أي أحد يقدر يشتريها.'))} <button class="help" data-help="collection">?</button></p>`:''}
    <div class="grid2" data-mgrid data-keep="mg${mTab}${mFilt}"><p class="mjsub" data-ph>${esc(D.T('connecting')||'…')}</p></div>`;
  const old=X.samePage('musePg2','🏛️ '+tx('Museum','المتحف'),h),el=old||page('musePg2','🏛️ '+tx('Museum','المتحف'),h);
  el.classList.add('mus2');
  if(!old)wireHelp(el);
  el.querySelector('[data-mybids]').onclick=()=>openMyBids();
  el.querySelector('[data-hofall]').onclick=e=>{e.stopPropagation();openHof()};
  el.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{mTab=b.dataset.mt;openMuseum()});
  el.querySelectorAll('[data-mf]').forEach(b=>b.onclick=()=>{mFilt=b.dataset.mf;openMuseum()});
  hofStrip(el.querySelector('[data-hofstrip]'));
  try{let ids=await museumIds();const g=el.querySelector('[data-mgrid]');if(!g)return;
    // chips work inside the current tab
    if(mTab!=='all'||mFilt!=='all'){
      if(mFilt==='sale')ids=ids.filter(k=>PC[k]&&(PC[k].price>0||PC[k].st==='c'));
      else if(mFilt==='bid')ids=ids.filter(k=>PC[k]&&PC[k].top&&PC[k].top.a);
      else if(mFilt==='likes')ids=[...ids].sort((x,y)=>((PC[y]||{}).likes|0)-((PC[x]||{}).likes|0));
    }
    const empty=mTab==='mine'?tx('None of your paintings are for sale or have offers yet. Open one in your Showroom to sell it.','ولا لوحة من لوحاتك معروضة للبيع أو عليها عروض. افتح لوحة من معرضك عشان تبيعها.'):tx('Nothing here yet.','ما في شي هني للحين.');
    if(X.fill(g,(await Promise.all(ids.slice(0,60).map(k=>cardHtml(k,{museum:1})))).join('')||`<p class="mjsub">${esc(empty)}</p>`))wireCards(g)}catch(e){D.wErr(e)}
}
X.openMuseum=openMuseum;X.openHof=t=>openHof(t);X.openMyBids=t=>openMyBids(t);

/* ---------- Hall of Fame ---------- */
async function hofList(){const s=await get(query(r('hof'),orderByChild('a'),limitToLast(200)));const out=[];s.forEach(c=>{const v=c.val();if(v&&D.okPid(v.pid))out.push({k:c.key,...v})});return out.sort((a,b)=>b.a-a.a)}
async function hofStrip(box){
  try{const top=(await hofList()).slice(0,3);if(!box)return;const m=box.querySelector('.hofm');
    X.fill(m,top.length?top.map((h,i)=>`<span class="hofp" data-open="${esc(h.pid)}">${['🥇','🥈','🥉'][i]}${D.COIN}${fmt(h.a)}</span>`).join(''):`<span class="mjsub">${esc(tx('No sales yet','ما في مبيعات للحين'))}</span>`);
    m.querySelectorAll('[data-open]').forEach(b=>b.onclick=e=>{e.stopPropagation();openPainting(b.dataset.open)});
    box.onclick=()=>openHof();
  }catch(e){console.warn('hof',e)}
}
let hofTab='all',hofView=localStorage.getItem('dg_hofv')||'list',hofI=0;
async function openHof(){
  const tabs=[['all',tx('All time','كل الأوقات')],['month',tx('This month','هذا الشهر')],['week',tx('This week','هذا الأسبوع')]];
  const h=`<div class="mtabs2">${tabs.map(([k,n])=>`<button data-ht="${k}" class="${hofTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="hofviews">${[['list','☰'],['two','▦'],['one','▢']].map(([k,i])=>`<button data-hv="${k}" class="${hofView===k?'on':''}" aria-label="${k}">${i}</button>`).join('')}</div><div data-hl data-keep="hl${hofTab}${hofView}"><p class="mjsub" data-ph>…</p></div>`;
  const el=page('hofPg','🏆 '+tx('Hall of Fame','قاعة المشاهير'),h);
  el.classList.add('mo2','hof3');
  {const bk=el.querySelector('[data-mjback]');if(bk)bk.textContent='‹'}
  el.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{hofTab=b.dataset.ht;hofI=0;openHof()});
  el.querySelectorAll('[data-hv]').forEach(b=>b.onclick=()=>{hofView=b.dataset.hv;localStorage.setItem('dg_hofv',hofView);openHof()});
  try{const since=hofTab==='week'?D.now()-7*864e5:hofTab==='month'?D.now()-30*864e5:0;
    const L0=(await hofList()).filter(x=>(+x.at||0)>=since).slice(0,50);await Promise.all(L0.map(x=>loadP(x.pid)));
    const box=el.querySelector('[data-hl]');
    const dt=ts=>{try{return new Date(+ts).toLocaleDateString(D.ui==='ar'?'ar':'en-US',{month:'short',day:'numeric'})}catch(e){return ''}};
    const nmw=x=>x.word||tx('Untitled','بدون اسم'),md=['🥇','🥈','🥉'];
    const howOf=x=>{const p=PC[x.pid];const h=p&&Object.values(p.hist||{}).find(y=>y&&y.t==='sold'&&y.a===x.a&&y.u===x.own);return h?(h.how==='offer'?tx('Offer accepted','عرض مقبول'):h.how==='coll'?tx('From the Museum','من المتحف'):tx('Buy now','شراء مباشر')):''};
    if(!L0.length){box.innerHTML=`<p class="mjsub" style="text-align:center;margin-top:30px">${esc(tx('No sales here yet.','ما في مبيعات هني للحين.'))}</p>`;return}
    if(hofView==='list'){
      const pod=(x,i)=>x?`<div class="pod p${i+1}" data-open="${esc(x.pid)}"><div class="podart">${framed(PC[x.pid]||{})}<span class="podmd">${md[i]}</span></div><b class="podn">${esc(nmw(x))}</b><span class="offa">${D.COIN} ${fmt(x.a)}</span><small>${esc(D.n15(x.name))} → ${esc(D.n15(x.ownName))}</small><div class="podbase">${i+1}</div></div>`:'<div class="pod"></div>';
      const T=L0.slice(0,3);
      box.innerHTML=`<div class="podium">${pod(T[1],1)}${pod(T[0],0)}${pod(T[2],2)}</div><div class="molist">${L0.slice(3).map((x,i)=>`<div class="hrow3" data-open="${esc(x.pid)}"><b class="hrk">${i+4}</b><span class="mothumb">${framed(PC[x.pid]||{})}</span><div class="mobody"><b>${esc(nmw(x))}</b><div class="moline">${esc(tx('by','رسم'))} <span class="bypurp" data-prof="${esc(x.uid)}" data-pn="${esc(x.name)}">${esc(D.n15(x.name))}</span> · ${esc(tx('owner','المالك'))} <span data-prof="${esc(x.own)}" data-pn="${esc(x.ownName)}">${esc(D.n15(x.ownName))}</span> · ${esc(dt(x.at))}</div></div><span class="offa">${D.COIN} ${fmt(x.a)}</span></div>`).join('')}</div>`;
    }else if(hofView==='two'){
      box.innerHTML=`<div class="grid2">${L0.map((x,i)=>`<div class="mjcard tile2" data-open="${esc(x.pid)}"><div class="pcwrap">${framed(PC[x.pid]||{})}<span class="likec">${md[i]||'#'+(i+1)}</span></div><span class="t">${esc(nmw(x))}</span><span class="byline"><span class="bypurp" data-prof="${esc(x.uid)}" data-pn="${esc(x.name)}">${esc(D.n15(x.name))}</span> → ${esc(D.n15(x.ownName))}</span><div class="row2 salerow"><span class="offa">${D.COIN} ${fmt(x.a)}</span></div></div>`).join('')}</div>`;
    }else{
      hofI=Math.min(hofI,L0.length-1);const x=L0[hofI],how=howOf(x);
      box.innerHTML=`<div class="hofone"><button class="hofnav l" data-hp aria-label="${esc(tx('Previous','السابق'))}" ${hofI?'':'disabled'}>‹</button><button class="hofnav r" data-hn aria-label="${esc(tx('Next','التالي'))}" ${hofI<L0.length-1?'':'disabled'}>›</button>
        <div class="hofmd">${md[hofI]||'#'+(hofI+1)}</div><div class="hofbig" data-open="${esc(x.pid)}">${framed(PC[x.pid]||{})}</div>
        <b class="hofnm">${esc(nmw(x))}</b><div class="hofpr">${D.COIN} ${fmt(x.a)}</div>
        <div class="hofby">${esc(tx('by','رسم'))} <b data-prof="${esc(x.uid)}" data-pn="${esc(x.name)}">${esc(D.n15(x.name))}</b> · ${esc(tx('now owned by','يملكها الحين'))} <b data-prof="${esc(x.own)}" data-pn="${esc(x.ownName)}">${esc(D.n15(x.ownName))}</b></div>
        <div class="hofby">${esc(tx('Sold','انباعت'))} ${esc(dt(x.at))}${how?' · '+esc(how):''}</div>
        <div class="hofdots">${L0.slice(0,12).map((_,i)=>`<i class="${i===hofI?'on':''}"></i>`).join('')}</div></div><p class="mosub" style="justify-content:center">${esc(tx('Swipe to see the next one','اسحب عشان تشوف اللي بعدها'))}</p>`;
      const go=d=>{const n=hofI+d;if(n<0||n>=L0.length)return;hofI=n;openHof()};
      box.querySelector('[data-hp]').onclick=()=>go(-1);box.querySelector('[data-hn]').onclick=()=>go(1);
      const card=box.querySelector('.hofone');let x0=null;card.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
      card.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)go((dx<0)!==(document.dir==='rtl')?1:-1)});
    }
    wireCards(box);
    box.querySelectorAll('.hrow3 [data-prof],.hofone [data-prof]').forEach(b=>b.onclick=e=>{e.stopPropagation();D.openProfile(b.dataset.prof,b.dataset.pn)});
  }catch(e){D.wErr(e)}
}
X.openHof=openHof;

/* ---------- My offers (My offers page - example 1) ---------- */
let mbTab='sent',moT=0;
/* the My offers page and the Museum's red number follow changes live */
function liveMyOffers(){clearTimeout(moT);moT=setTimeout(()=>{const mb=$('myBidsPg');if(mb&&!mb.hidden&&!document.querySelector('.mjwrap'))openMyBids();paintOffNum()},300)}
/* the red number on the Museum's My offers button: drawn again every time something is seen or new, even while the page is behind another one */
function paintOffNum(){const mu=$('musePg2'),b=mu&&mu.querySelector('[data-mybids]');if(!b)return;const n=offersNeedingMe();let d=b.querySelector('.mobadge');if(n&&!d){d=document.createElement('span');d.className='mobadge';b.appendChild(d)}if(d){if(n)d.textContent=n;else d.remove()}}
async function openMyBids(tab){
  if(tab)mbTab={bids:'sent',offers:'recv',hist:'hist'}[tab]||tab;if(!['sent','recv','selling','hist'].includes(mbTab))mbTab='sent';markBidsSeen();
  const tabs=[['sent',tx('Sent','أرسلتها')],['recv',tx('Received','وصلتني')],['selling',tx('Selling','أبيع')],['hist',tx('History','السجل')]];
  const sub={sent:'',recv:tx('Highest offer first on each painting','أعلى عرض أول على كل لوحة'),selling:tx('Everything you put up for sale','كل اللي عرضته للبيع'),hist:tx('Everything that finished, newest first','كل اللي خلص، الأحدث أول')}[mbTab];
  const el=page('myBidsPg','🤝 '+tx('My offers','عروضي'),`<div class="mtabs2 four">${tabs.map(([k,n])=>`<button data-bt="${k}" class="${mbTab===k?'on':''}">${esc(n)}</button>`).join('')}</div><div class="mosub" data-mosub>${esc(sub)}</div><div class="molist" data-bl data-keep="bl${mbTab}"><p class="mjsub" data-ph>…</p></div>`);
  el.classList.add('mo2');
  {const h1=el.querySelector('.mjhead h1');if(h1)h1.textContent='🤝 '+tx('My offers','عروضي');const bk=el.querySelector('[data-mjback]');if(bk)bk.textContent='‹'}
  el.querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>openMyBids(b.dataset.bt));
  const box=el.querySelector('[data-bl]');
  const days=at=>{const d=Math.ceil(((+at||D.now())+OFFER_DAYS*864e5-D.now())/864e5);return d>1?tx(`ends in ${d} days`,`ينتهي بعد ${d} أيام`):tx('ends in 1 day','ينتهي بعد يوم')};
  const ago=at=>{const d=Math.floor((D.now()-(+at||0))/864e5);return d<=0?tx('today','اليوم'):d===1?tx('yesterday','أمس'):tx(`${d} days ago`,`قبل ${d} أيام`)};
  const card=(pid,p,title,line,amt,label,btns)=>`<div class="mocard" data-open="${esc(pid)}"><span class="mothumb">${framed(p||{})}</span><div class="mobody"><div class="motop"><b>${esc(title)}</b>${amt!=null?`<span class="offa">${D.COIN} ${fmt(amt)}</span>`:''}</div><div class="moline">${line}</div>${label||''}${btns?`<div class="mobtns">${btns}</div>`:''}</div></div>`;
  const nm=n=>`<b class="mon">${esc(D.n15(n||''))}</b>`;
  try{
    let rows=[];
    if(mbTab==='sent'){
      const my=Object.entries(S.mybids||{});const held=my.reduce((t,[,a])=>t+(a|0),0);
      el.querySelector('[data-mosub]').innerHTML=`🔒 ${D.COIN} ${fmt(held)} ${esc(tx('held in your offers','محجوزة في عروضك'))}`;
      for(const [pid,a] of my){const p=await loadP(pid,true);if(!p)continue;const b=(await get(r(`bids/${pid}/${D.me}`)).catch(()=>null))?.val()||{};
        const c=(p.ctr||{})[D.me],ctr=c&&(+c.at||0)>(+b.at||0)?c:null,top=p.top&&p.top.u===D.me;
        const label=ctr?`<span class="molab y">↔️ ${esc(tx('Countered:','رد بسعر:'))} ${D.COIN} ${fmt(ctr.a)}</span>`:top?`<span class="molab g">✓ ${esc(tx('Top offer','أعلى عرض'))}</span>`:`<span class="molab o">⬆️ ${esc(tx('Beaten · top is','عرض أعلى ·'))} ${D.COIN} ${fmt(p.top?p.top.a:0)}</span>`;
        const btns=ctr?`<button class="ppg" data-mctr="${esc(pid)}">${esc(tx('Accept','اقبل'))} ${fmt(ctr.a)}</button><button class="ppr" data-mrm="${esc(pid)}">${esc(tx('Decline','ارفض'))}</button>`
          :top?`<button class="ppsoft" data-mrm="${esc(pid)}">${esc(tx('Cancel','إلغاء'))}</button>`:`<button class="ppblue" data-mraise="${esc(pid)}">${esc(tx('Raise','زوّد'))}</button><button class="ppsoft" data-mrm="${esc(pid)}">${esc(tx('Cancel','إلغاء'))}</button>`;
        rows.push(card(pid,p,nameOf(p),`${esc(tx('owner','المالك'))} ${nm(ownName(p))} · ${esc(days(b.at))}`,a,label,btns))}
    }else if(mbTab==='hist'){
      const [a,b,c]=await Promise.all([get(query(r('hof'),orderByChild('own'),equalTo(D.me),limitToLast(40))),get(query(r('hof'),orderByChild('sel'),equalTo(D.me),limitToLast(40))),get(r(`users/${D.me}/ohist`)).catch(()=>null)]);
      const L0=[];a.forEach(x=>{const v=x.val();if(v&&v.own===D.me)L0.push({...v,k:'b'+x.key,dir:'b'})});b.forEach(x=>{const v=x.val();if(v&&v.sel===D.me)L0.push({...v,k:'s'+x.key,dir:'s'})});
      if(c)c.forEach(x=>{const v=x.val();if(v)L0.push({...v,word:v.w,k:'o'+x.key,dir:v.t})});
      L0.sort((x,y)=>(+y.at||0)-(+x.at||0));await Promise.all(L0.slice(0,40).map(x=>loadP(x.pid)));
      for(const x of L0.slice(0,40)){const p=PC[x.pid],t=x.word||(p?nameOf(p):tx('Untitled','بدون اسم'));
        if(x.dir==='b')rows.push(card(x.pid,p,t,`${esc(tx('you bought it from','شريتها من'))} ${esc(D.n15(x.selName||''))} · ${esc(ago(x.at))}`,x.a,`<span class="molab g">✅ ${esc(tx('Bought','شريتها'))}</span>`));
        else if(x.dir==='s')rows.push(card(x.pid,p,t,`${esc(tx('you sold it to','بعتها على'))} ${esc(D.n15(x.ownName||''))} · ${esc(ago(x.at))}`,x.a,`<span class="molab g">💸 ${esc(tx('Sold · you got','انباعت · وصلك'))} ${D.COIN} ${fmt(afterFee(x.a))}</span>`));
        else{const lab=x.dir==='dec'?`<span class="molab r">✕ ${esc(tx('Declined · coins back','انرفض · رجعت الكوينز'))}</span>`:x.dir==='end'?`<span class="molab n">⌛ ${esc(tx('Ended · coins back','انتهى · رجعت الكوينز'))}</span>`:`<span class="molab n">${esc(tx('Cancelled · coins back','انلغى · رجعت الكوينز'))}</span>`;
          rows.push(card(x.pid,p,t,`${esc(tx('your offer','عرضك'))} · ${esc(ago(x.at))}`,x.a,lab))}}
    }else{
      const mine=Object.keys((await get(r('drafts/'+D.me))).val()||{}).filter(D.okPid);await Promise.all(mine.map(k=>loadP(k,true)));
      const cut=D.now()-OFFER_DAYS*864e5;
      const offersOf=async(pid,p)=>{const all=(await get(r('bids/'+pid)).catch(()=>null))?.val()||{};const dec=p.dec||{};
        return Object.entries(all).filter(([u,b])=>b&&b.o&&(b.rd|0)===(p.rd|0)&&!((+dec[u]||0)>(+b.at||0))&&(+b.at||D.now())>cut).sort((x,y)=>y[1].a-x[1].a)};
      const L=[];
      for(const pid of mine){const p=PC[pid];if(!p||own(p)!==D.me)continue;
        if(mbTab==='selling'){if(!(p.price>0))continue;const of=await offersOf(pid,p);L.push([+(p.listedAt||p.at)||0,card(pid,p,nameOf(p),`${of.length} ${esc(of.length===1?tx('offer','عرض'):tx('offers','عروض'))} · ${esc(tx('listed','انعرضت'))} ${esc(ago(p.listedAt))}`,totalOf(p),'',`<button class="ppsoft" data-mprice="${esc(pid)}">✏️ ${esc(tx('Change price','غيّر السعر'))}</button><button class="ppr" data-mstop="${esc(pid)}">${esc(tx('Stop selling','وقّف البيع'))}</button>`)])}
        else{const of=await offersOf(pid,p);if(!of.length)continue;const [u,b]=of[0];
          L.push([b.a,card(pid,p,nameOf(p),`${of.length} ${esc(of.length===1?tx('offer','عرض'):tx('offers','عروض'))} · ${p.price>0?esc(tx('for sale','للبيع'))+' '+D.COIN+' '+fmt(totalOf(p)):esc(tx('not for sale','مو للبيع'))}`,b.a,`<span class="molab g">${esc(tx('Top:','الأعلى:'))} ${esc(D.n15(b.n))} · ${esc(days(b.at))}</span>`,
            `<button class="ppg" data-macc="${esc(pid)}" data-u="${esc(u)}">${esc(tx('Accept','اقبل'))}</button><button class="ppy" data-mco="${esc(pid)}" data-u="${esc(u)}">${esc(tx('Counter','رد بسعر'))}</button><button class="ppr" data-mdec="${esc(pid)}" data-u="${esc(u)}">${esc(tx('Decline','ارفض'))}</button>`)])}}
      rows=L.sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
    }
    box.innerHTML=rows.join('')||`<p class="mjsub" style="text-align:center;margin-top:30px">${esc({sent:tx("You haven't made any offers.",'ما قدمت أي عرض.'),recv:tx('No offers on your paintings yet.','ما في عروض على لوحاتك للحين.'),selling:tx('Nothing for sale. Open a painting in your Showroom to sell it.','ما في شي معروض. افتح لوحة من معرضك عشان تبيعها.'),hist:tx('Nothing here yet.','ما في شي هني للحين.')}[mbTab])}</p>`;
    wireCards(box);
    const P=async pid=>{const p=await loadP(pid,true);return p?{...p,pid}:null};
    const act=(sel,fn)=>box.querySelectorAll(sel).forEach(b=>b.onclick=async e=>{e.stopPropagation();const k=Object.keys(b.dataset)[0],pid=b.dataset[k];const p=await P(pid);if(p)fn(p,b.dataset.u)});
    act('[data-mctr]',p=>acceptCounter(p));act('[data-mrm]',p=>unbid(p.pid,true));act('[data-mraise]',p=>makeOffer(p));
    act('[data-macc]',(p,u)=>acceptOffer(p,u));act('[data-mco]',(p,u)=>counterOffer(p,u));act('[data-mdec]',(p,u)=>declineOffer(p,u));
    act('[data-mprice]',p=>setPrice(p));act('[data-mstop]',p=>stopSell(p));
  }catch(e){D.wErr(e)}
}
X.openMyBids=openMyBids;

/* ---------- notifications: text, tap, and the Museum tile badge ---------- */
let NOT={};
const NT={like:['liked your drawing','عجبته رسمتك'],comment:['commented on your drawing','علّق على رسمتك'],sale:['bought your drawing as a banner','اشترى رسمتك كغلاف'],
  sold:['bought your painting','اشترى لوحتك'],won:['accepted your bid. The painting is yours!','قبل مزايدتك. اللوحة صارت لك!'],bid:['bid on your painting','زايد على لوحتك'],bidno:['declined your bid. Your coins came back.','رفض مزايدتك. رجعت لك كوينزك.'],
  outbid:['offered more than you · Raise my offer','قدّم عرض أعلى منك · زوّد عرضي'],coll:['bought your painting from the Museum Collection (you got a tip)','اشترى لوحتك من مقتنيات المتحف (وصلتك إكرامية)'],
  forged:['forged your painting! Level up to Legend to make your work Unforgeable.','زوّر لوحتك! وصّل لقب أسطورة عشان لوحاتك ما تنزوّر.'],
  follow:['started following you','صار يتابعك'],hang:['👑 admired your painting and hung it on the wall! See it on the admin\'s profile.','👑 عجبته لوحتك وعلّقها على الجدار! شوفها في ملف الأدمن.'],
  reply:['replied to your suggestion','ردّ على اقتراحك'],excl:['🎁 gave you a one of a kind avatar, only for you! Nobody else can ever have it.','🎁 أهداك أفاتار ما له مثيل، بس لك! ما أحد غيرك يقدر ياخذه.'],offer:['🤝 made an offer on your painting','🤝 قدّم عرض على لوحتك'],counter:['↔️ answered your offer with a new price','↔️ رد على عرضك بسعر جديد'],declined:['declined your offer. Your coins came back.','رفض عرضك. رجعت لك الكوينز.'],ann:['sent an announcement','أرسل إعلان'],
  crep:['replied to your comment','رد على تعليقك'],ended:['Your offer ended after 3 days. Your coins came back.','انتهى عرضك بعد ٣ أيام. رجعت لك الكوينز.'],mp:['👑 Your painting was named a Masterpiece!','👑 لوحتك صارت تحفة!'],
  chal:['Daily challenge results are in!','طلعت نتائج التحدي اليومي!'],chal1h:['⏳ 1 hour left! Your challenge entry isn\'t sent yet.','⏳ باقي ساعة! رسمتك للتحدي ما انرسلت للحين.'],
  chalchg:['changed today\'s challenge theme. Your entry was returned.','غيّر موضوع تحدي اليوم. رجعت لك رسمتك.'],feedrm:['removed your post from the Feed','حذف منشورك من الأخبار']};
X.notifText=x=>{const t=NT[x&&x.type]||NT.comment;let s=ar()?t[1]:t[0];if(x&&x.type==='crep'&&x.to)s=tx('replied to','رد على')+' '+D.n15(x.to);if(x&&x.type==='chal'){if(x.few)s=tx('Daily challenge: not enough artists. Your canvas is back!','التحدي اليومي: ما في رسامين كفاية. رجع لك الكانفس!');else if(x.place)s=tx(`You won ${['','🥇 1st','🥈 2nd','🥉 3rd'][x.place]} place in the Daily challenge!`,`فزت ${['','🥇 بالمركز الأول','🥈 بالمركز الثاني','🥉 بالمركز الثالث'][x.place]} في التحدي اليومي!`)}if(x&&x.type==='hang'&&x.gift)s+=' 🎁 '+tx('Gift','هدية')+': '+x.gift;if(x&&x.a)s+=' · 🪙 '+fmt(x.a);if(x&&x.word&&x.type!=='follow')s+=' · '+x.word;return s};
X.notifOpen=x=>{
  if(!x)return false;
  if(x.type==='follow'){D.openProfile(x.from,x.fromName);return true}
  if(x.type==='excl'){X.openEdit&&X.openEdit();return true}
  if(x.type==='hang'){X.openProfile(x.from,'Admin');setTimeout(()=>{const b=document.querySelector('#prPg2 [data-pt="show"]');if(b&&!b.classList.contains('on'))b.click()},700);return true}
  if(x.type==='outbid'&&x.pid){openPainting(x.pid);return true}if(['bid','sold','won'].includes(x.type)){openMyBids(x.type==='bid'?'offers':x.type==='sold'?'hist':'bids');return true}
  if(x.type==='forged'){popup(`<div class="mjpop-ic">🥷</div><h2>${esc(tx('Your painting was forged!','لوحتك انزوّرت!'))}</h2><p>${esc(tx(`${x.fromName} put their name on “${x.word||'Untitled'}”. Reach Legend (level 60) to make your paintings Unforgeable. If this looks like a trick or a bug, report it.`,`${x.fromName} حط اسمه على “${x.word||'بدون اسم'}”. وصّل أسطورة (مستوى ٦٠) عشان لوحاتك ما تنزوّر. إذا تحس إنها خدعة أو مشكلة، بلّغ عنها.`))}</p>`,
    [{t:'🚩 '+tx('Report','بلّغ'),fn:async()=>{try{await push(r('reports'),{from:D.me,fromName:D.acct.name,about:x.from,aboutName:x.fromName,reason:'forgery',pid:x.pid||'',at:serverTimestamp()});D.toast('✓ '+tx('Sent to the admin','انرسل للأدمن'))}catch(e){D.wErr(e)}}},{t:tx('OK','تمام'),pri:1}]);return true}
  if(x.type==='reply'){X.openMySuggestions&&X.openMySuggestions();return true}
  if(x.pid&&D.okPid(x.pid)){openPainting(x.pid);return true}
  return false;
};
/* long notifications: 2 lines + "Tap to read all"; tapping shows the whole message with Close and Go */
const nCss=document.createElement('style');nCss.textContent=`#nlist li .nm{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal!important}#nlist li .nm small,#nlist li .nm b{display:inline!important;white-space:normal!important}#nlist .rall{display:block;color:var(--blue,#2f5bff);font-size:12px;font-weight:800;margin-top:2px}`;document.head.appendChild(nCss);
const GO={follow:['See profile','شوف الملف'],bidno:['Go to My offers & sales','روح لعروضي ومبيعاتي'],bid:['Go to My offers & sales','روح لعروضي ومبيعاتي'],outbid:['Raise my offer','زوّد عرضي'],_o:['Go to My offers & sales','روح لعروضي ومبيعاتي'],sold:['Go to My offers & sales','روح لعروضي ومبيعاتي'],won:['Go to My offers & sales','روح لعروضي ومبيعاتي'],reply:['Open My suggestions','افتح اقتراحاتي'],coll:['Open my Showroom','افتح معرضي']};
function markLong(){const ul=$('nlist');if(!ul)return;ul.querySelectorAll('li').forEach(li=>{const nm=li.querySelector('.nm');if(!nm||li.querySelector('.rall'))return;
  if((nm.clientHeight&&nm.scrollHeight>nm.clientHeight+2)||nm.textContent.length>70){li.dataset.long=1;nm.insertAdjacentHTML('afterend',`<span class="rall">${esc(tx('Tap to read all','اضغط عشان تقرا الكل'))}</span>`)}})}
/* follow notifications get a small Follow back button (or ✓ Following if you already do) */
function followBtns(){const ul=$('nlist');if(!ul||!D.notifs)return;const F=X.following?X.following():{};
  ul.querySelectorAll('li[data-nk]').forEach(li=>{const x=D.notifs[li.dataset.nk];if(!x||x.type!=='follow'||!D.okId(x.from))return;
    let b=li.querySelector('[data-fb]');if(!b){b=document.createElement('button');b.className='mini';b.dataset.fb=x.from;b.dataset.n=x.fromName||'';b.style.cssText='flex:none;min-height:32px;padding:0 10px;font-size:13px';const tm=li.querySelector('.tm');li.insertBefore(b,tm||null)}
    const on=!!F[x.from];b.textContent=on?'✓ '+tx('Following','أتابعه'):'+ '+tx('Follow back','تابعه');b.classList.toggle('pri',!on);b.disabled=on})}
X.followBtns=followBtns;
// live state of each bid notification: buttons only while the bid can still be answered
const BST={},BW={};
function bidWatch(nk,x){if(BW[nk])return;const st=BST[nk]={own:undefined,rd:undefined,b:undefined},offs=[];BW[nk]=offs;
  const re=()=>requestAnimationFrame(bidBtns);
  offs.push(onValue(r(`posts/${x.pid}/own`),s=>{st.own=s.val();re()},()=>{}));
  offs.push(onValue(r(`posts/${x.pid}/uid`),s=>{st.uid=s.val();re()},()=>{}));
  offs.push(onValue(r(`posts/${x.pid}/rd`),s=>{st.rd=s.val()|0;re()},()=>{}));
  if(x.from)offs.push(onValue(r(`bids/${x.pid}/${x.from}`),s=>{st.b=s.val();re()},()=>{}))}
function bidState(nk,x){const st=BST[nk];if(!st||st.own===undefined||st.rd===undefined||(x.from&&st.b===undefined))return 'wait';
  const owner=st.own||st.uid;if(!owner)return 'gone';
  if(owner!==D.me)return owner===x.from?'soldThem':'sold';
  if(!x.from||!st.b||(st.b.rd|0)!==st.rd)return 'ended';
  return 'live'}
function bidBtns(){const ul=$('nlist');if(!ul||!D.notifs)return;let done={};try{done=JSON.parse(localStorage.getItem('dg_bidh')||'{}')}catch(e){}
  ul.querySelectorAll('li[data-nk]').forEach(li=>{const nk=li.dataset.nk,x=D.notifs[nk];if(!x||x.type!=='bid'||!D.okPid(x.pid))return;
    bidWatch(nk,x);const stt=bidState(nk,x);
    const key=stt==='live'?(done[nk]==='k'?'kept':'live'):stt;
    let w=li.querySelector('.bkw');if(w&&w.dataset.st===key)return;if(w)w.remove();
    w=document.createElement('span');w.className='bkw';w.dataset.st=key;w.dataset.bk=1;w.style.cssText='display:flex;gap:6px;flex:none';const tm=li.querySelector('.tm');
    const tag=t=>`<span class="ltag">${esc(t)}</span>`;
    if(key==='wait')w.innerHTML='';
    else if(key==='soldThem')w.innerHTML=tag(tx('✓ Sold to them','✓ انباعت له'));
    else if(key==='sold')w.innerHTML=tag(tx('✓ Sold','✓ انباعت'));
    else if(key==='gone')w.innerHTML=tag(tx('Painting gone','اللوحة راحت'));
    else if(key==='ended')w.innerHTML=tag(done[nk]==='d'?tx('✕ Declined','✕ رفضتها'):tx('Bid ended','المزايدة خلصت'));
    else if(key==='kept')w.innerHTML=tag(tx('✓ Kept','✓ أبقيتها'))+`<button class="mini pri" data-bk="a" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">✅ ${esc(tx('Accept','اقبل'))}</button>`;
    else w.innerHTML=`<button class="mini pri" data-bk="a" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">✅ ${esc(tx('Accept','اقبل'))}</button><button class="mini" data-bk="k" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">👍 ${esc(tx('Keep','خلّها'))}</button><button class="mini" data-bk="d" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">✕ ${esc(tx('Decline','ارفض'))}</button>`;
    li.insertBefore(w,tm||null)})}
X.bidBtns=bidBtns;
{const ul=$('nlist');if(ul){new MutationObserver(()=>requestAnimationFrame(bidBtns)).observe(ul,{childList:true});
  ul.addEventListener('click',async e=>{const b=e.target.closest('[data-bk]');if(!b||!b.dataset.nk)return;e.stopImmediatePropagation();e.preventDefault();const x=D.notifs[b.dataset.nk];if(!x)return;
    let done={};try{done=JSON.parse(localStorage.getItem('dg_bidh')||'{}')}catch(_){}
    if(b.dataset.bk==='a'){ // agree on the price: open the painting and its Accept question
      await openPainting(x.pid);setTimeout(()=>{const ab=document.querySelector('#ptPg [data-accept]');if(ab)ab.click();else D.toast(tx('That bid has already ended.','هالمزايدة خلصت.'),true)},400);return}
    if(b.dataset.bk==='d'){b.disabled=true;if(!await declineBid(x.pid,x.from)){b.disabled=false;return}}
    else D.toast('👍 '+tx('The bid stays and the painting shows in the Museum with it. You can accept it any time.','المزايدة باقية واللوحة تطلع بالمتحف معها. تقدر تقبلها بأي وقت.'));
    done[b.dataset.nk]=b.dataset.bk;try{localStorage.setItem('dg_bidh',JSON.stringify(done))}catch(_){}
    const w=b.closest('.bkw');if(w)w.dataset.st='';bidBtns()},true)}}
{const ul=$('nlist');if(ul){new MutationObserver(()=>requestAnimationFrame(()=>{markLong();followBtns()})).observe(ul,{childList:true});
  ul.addEventListener('click',async e=>{const b=e.target.closest('[data-fb]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();if(b.disabled)return;b.disabled=true;await X.follow(b.dataset.fb,b.dataset.n);followBtns()},true);
  ul.addEventListener('click',e=>{ // tapping the name or picture in a notification opens that player's profile
    const hit=e.target.closest('.av,.nm b');const li=e.target.closest('li');if(!hit||!li||X._nAll)return;
    const x=li.dataset.nk&&D.notifs?D.notifs[li.dataset.nk]:null;const id=x?x.from:li.dataset.dm||li.dataset.nreq;const n=x?x.fromName:li.dataset.n;
    if(!id||!D.okId(id))return;e.stopImmediatePropagation();X.openProfile(id,n||'')},true);
  ul.addEventListener('click',e=>{const li=e.target.closest('li[data-long]');if(!li||X._nAll)return;e.stopImmediatePropagation();
    const nm=li.querySelector('.nm'),k=li.dataset.nk,x=k&&D.notifs?D.notifs[k]:null;
    const go=()=>{X._nAll=1;try{li.click()}finally{X._nAll=0}};
    const gl=x?GO[x.type]||(x.pid?['Open the painting','افتح اللوحة']:null):li.dataset.dm?['Open chat','افتح المحادثة']:null;
    const btns=[{t:tx('Close','إغلاق')}];if(gl)btns.unshift({t:ar()?gl[1]:gl[0],pri:1,fn:go});
    popup(`<div style="text-align:start;white-space:pre-wrap;line-height:1.5">${nm?nm.innerHTML:''}</div>`,btns)},true)}}
// seen = the newest notification time too, so a phone clock running behind never keeps the badge on
function markBidsSeen(){const m=Math.max(D.now(),...Object.values(NOT).map(x=>+(x&&x.at)||0));localStorage.setItem('dg_mbseen_'+D.me,String(m));badge();paintOffNum()}
X.markBidsSeen=markBidsSeen;X.offSeen=()=>{badge();paintOffNum()};
function myNews(){const t=Math.max(+localStorage.getItem('dg_mbseen_'+D.me)||0,+localStorage.getItem('dg_nseen_'+D.me)||0);return Object.values(NOT).filter(x=>x&&x.at>t&&['bid','outbid','sold','won','coll','counter','declined'].includes(x.type)).length}
const offersNeedingMe=()=>myNews();
function badge(){
  const b=$('museBtn');if(!b)return;let el=b.querySelector('.mjb');if(!el){el=document.createElement('span');el.className='mjb dotn';el.style.cssText='position:absolute;top:6px;inset-inline-end:8px';b.style.position='relative';b.appendChild(el)}
  const n=myNews()+newInMuseum();el.hidden=!n;el.textContent=n>9?'9+':n;
  X.redBadges&&X.redBadges();
  // keep the "My bids & sales" bar in the Museum up to date too
  const nb=myNews();document.querySelectorAll('[data-mybids] > span:first-child').forEach(sp=>{let q=sp.querySelector('.mjbadge');if(!nb){q&&q.remove();return}if(!q){q=document.createElement('span');q.className='mjbadge';sp.appendChild(q)}q.textContent=nb})
}
let notOff=null;
/* new paintings and new listings in the Museum since you last opened it (live) */
let MNEW={a:{},l:{}},mnOff=[];
function newInMuseum(){const seen=+localStorage.getItem('dg_mseen_'+D.me)||0,adm=adminUid(),ids=new Set();
  for(const src of [MNEW.a,MNEW.l])for(const [k,p] of Object.entries(src)){if(!p||!D.okPid(k))continue;const t=Math.max(+p.at||0,+p.listedAt||0);
    if(t<=seen||p.st==='x'||p.st==='c'||p.uid===D.me||p.own===D.me||(adm&&(p.uid===adm||p.own===adm)))continue;ids.add(k)}
  return ids.size}
function watchMuseumNew(){mnOff.forEach(f=>{try{f()}catch(e){}});mnOff=[];MNEW={a:{},l:{}};if(!D.me)return;
  const since=Math.max(+localStorage.getItem('dg_mseen_'+D.me)||0,D.now()-7*86400000);
  try{mnOff.push(onValue(query(r('posts'),orderByChild('at'),startAt(since),limitToLast(40)),s=>{MNEW.a=s.val()||{};badge()},()=>{}))}catch(e){}
  try{mnOff.push(onValue(query(r('posts'),orderByChild('listedAt'),startAt(since),limitToLast(40)),s=>{MNEW.l=s.val()||{};badge()},()=>{}))}catch(e){}
}
function watchNot(){if(notOff)notOff();NOT={};if(!D.me)return;notOff=onValue(query(r('notifs/'+D.me),limitToLast(60)),s=>{const had=Object.keys(NOT).length;NOT=s.val()||{};badge();liveMyOffers();if(had&&Object.values(NOT).some(x=>x&&(x.type==='declined'||x.type==='bidno')&&(+x.at||0)>D.now()-120000))watchBids()},()=>{})}

/* ---------- start (called from major.js) ---------- */
let pFor='';
export function init(){
  setInterval(()=>{
    if(!D.acct){pFor='';return}
    if(pFor===D.me)return;pFor=D.me;
    restoreShowroom();    watchBids();watchNot();watchUnfin();watchWall();X.adminBadge&&X.adminBadge();watchMuseumNew();ccWatch(D.me);
    // 2.0: Favorites are any paintings you love; they never vanish by surprise (Sold / Gone tiles instead)
    onValue(r(`users/${D.me}/favs`),s=>{S.favs=s.val()||{}},()=>{});
    if(D.isAdmin&&ADMIN_UID!==D.me)set(r('config/adminUid'),D.me).then(()=>{ADMIN_UID=D.me}).catch(()=>{});
  },800);
}
X.usePerk=usePerk;
/* 2.0 painting page look (approved pictures: top part ex 2, buttons, not for sale & extras, comments ex 1, Passport ex 2) */
{const c=document.createElement('style');c.textContent=`
.pp2>.scr{padding:0 0 calc(96px + env(safe-area-inset-bottom))!important;max-width:560px;margin:0 auto}.pp2{background:#f4f3fa!important}
.pwall{position:relative;background:radial-gradient(ellipse 60% 55% at 50% 30%,#4a4268 0%,#2b2545 55%,#211c36 100%);padding:58px 0 70px;text-align:center;overflow:hidden}
.pwtop{position:absolute;top:calc(10px + env(safe-area-inset-top));left:12px;right:12px;display:flex;justify-content:space-between;z-index:3}
.pwr{display:flex;gap:10px}.pwbtn{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:18px;font-weight:800;display:grid;place-items:center;padding:0}
.pwspot{position:absolute;left:50%;top:0;width:70%;height:75%;transform:translateX(-50%);background:linear-gradient(180deg,rgba(255,240,200,.22),rgba(255,240,200,0));clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);pointer-events:none}
.pwbadges{position:relative;z-index:2;display:flex;gap:8px;justify-content:center;min-height:6px;margin-bottom:12px;flex-wrap:wrap}
.pwb{border:0;border-radius:99px;padding:3px 11px;font-weight:800;font-size:12px}.pwb.ch1{background:#ffd34d;color:#4a3500}.pwb.ch2{background:#d9dde6;color:#333}.pwb.ch3{background:#e3a46b;color:#3a1d00}
.tile2{position:relative}.tile2 .ribbon{position:absolute;top:-9px;left:50%;transform:translateX(-50%);z-index:4;border-radius:10px 10px 6px 6px;padding:1px 9px;font-weight:900;font-size:11px;white-space:nowrap;box-shadow:0 2px 6px #0002}.ribbon.r1{background:#ffd34d;color:#4a3500}.ribbon.r2{background:#d9dde6;color:#333}.ribbon.r3{background:#e3a46b;color:#3a1d00}.ribbon.rm{background:#c9a23a;color:#3a2a00}.pwb.mp{background:#c9a23a;color:#3a2a00}.pwb.wl{background:#ffd34d;color:#4a3500}
.pwart{position:relative;z-index:2;display:inline-block;cursor:zoom-in}.pwart .pframe{width:min(66vw,300px)!important;height:min(66vw,300px)!important;box-shadow:0 14px 30px rgba(0,0,0,.45)}
.pcard2{background:#fff;border-radius:24px;margin:14px 14px 0;padding:16px;box-shadow:0 4px 18px rgba(40,30,90,.07)}
.pinfo{margin-top:-46px;position:relative;z-index:3}
.pitop{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.piname{font-size:26px;font-weight:900;color:#1d1b2e;line-height:1.1;cursor:pointer}.piago{color:#8a86a3;font-weight:700;margin-top:4px}
.piheart{flex:none;width:62px;height:62px;border-radius:16px;border:0;background:#e8457e;color:#fff;font-size:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;padding:0}
.piheart{background:#fde7ef;color:#e8457e}.piheart b{font-size:15px;margin-top:3px}.piheart.on{background:#e8457e;color:#fff}.piheart.own{background:#f0eef6;color:#8a86a3}.piheart:disabled{opacity:1}
.pit small{white-space:nowrap}.piwho{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.piw{display:flex;align-items:center;gap:8px;background:#f3f2fa;border:0;border-radius:16px;padding:10px;text-align:start;min-width:0}
.piav{flex:none;width:38px;height:38px;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:20px;background:#fde7ef}.piav>*{width:100%;height:100%}
.pit{flex:1;min-width:0;display:flex;flex-direction:column}.pit small{color:#7d7998;font-weight:700;font-size:12px}.pit b{font-size:17px;color:#1d1b2e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pit b.pur,.pur{color:#7b4dff}
.pich{color:#9a96b4;font-weight:800}
.pipass{width:100%;margin-top:10px;border:0;background:#eef0fb;color:#3b4bd8;border-radius:14px;padding:10px;font-weight:800}
.pprow{display:flex;justify-content:space-between;align-items:center;gap:8px}
.ppbig{display:flex;align-items:center;gap:8px;font-size:38px;font-weight:900;color:#1d1b2e}.ppbig .coin{width:36px;height:36px}
.ppnfs{font-size:24px;font-weight:900;color:#1d1b2e}
.pppill{background:#f0eef6;color:#6a6688;border-radius:99px;padding:5px 12px;font-weight:800;font-size:14px;white-space:nowrap}.pppill.g{background:#e3f6ea;color:#1f9d55}
.ppsub{color:#7d7998;font-weight:600;margin:4px 0 12px}
.pprice button,.pcom button{font-weight:800;border-radius:16px;border:0;padding:13px;font-size:16px}
.pp2b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.pp3b{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px}.pp3b button{padding:11px 4px;font-size:15px}.pp3b.sm button{padding:7px 4px;font-size:13px}
.ppsoft{background:#eeedf7;color:#1d1b2e}.ppsoft.w,.ppgreen,.ppblue{width:100%;margin-top:8px}.ppsoft.blue{background:#eef0fb;color:#3b4bd8}
.ppred{background:#fde8ea;color:#e0283c}.ppgreen{background:#1f9d55;color:#fff}.ppblue{background:#3b5bfd;color:#fff}.ppgreen.big,.ppblue.big{font-size:20px;padding:16px}
.ppg{background:#1f9d55;color:#fff}.ppy{background:#fdf0cf;color:#8a5a00}.ppr{background:#fde8ea;color:#e0283c}
.ppofrow{display:grid;grid-template-columns:1fr 56px;gap:10px;margin-top:10px}.ppstar{background:#fdf0cf;font-size:20px;padding:0!important}.ppstar.on{background:#ffd34d;box-shadow:inset 0 0 0 2px #e8b400}
.ppline{height:1px;background:#ecebf3;margin:16px 0 12px}.ppall{color:#7d7998;font-weight:700;font-size:14px}
.ppfee{text-align:center;color:#7d7998;font-weight:600;margin:8px 0 4px;font-size:14px}
.pptop{text-align:center;color:#6a6688;margin-top:10px;font-weight:600}.pptop b{color:#1f9d55}.pptop [data-prof]{cursor:pointer}.pplink{background:none!important;color:#3b4bd8!important;padding:0!important;font-size:14px!important}
.offr{display:flex;align-items:center;gap:10px;background:#f5f4fa;border-radius:16px;padding:10px 12px;margin-top:10px}.offr.top{background:#ecf8f0}.offr.myo{background:#eef0fb}
.offn{flex:1;min-width:0;display:flex;flex-direction:column}.offn b{font-size:17px;color:#1d1b2e}.offn small{color:#7d7998;font-weight:600}.offmsg{color:#55516e;font-size:13px;margin-top:2px}
.offa{font-weight:900;font-size:19px;color:#1f9d55;white-space:nowrap;display:flex;align-items:center;gap:4px}
.pch{font-size:20px;color:#1d1b2e}
.cm2{display:flex;gap:10px;align-items:flex-start;margin-top:12px}.cmb{flex:1;min-width:0}.cmb b{color:#7b4dff;cursor:pointer}.cmb>div{color:#1d1b2e;font-size:16px;word-break:break-word}.cmb small{color:#9a96b4}
.cmdel{background:#fde8ea!important;border:0;border-radius:12px;padding:6px 9px!important;font-size:15px!important}
.cmre{color:#3b4bd8;font-weight:700}.cmrep{background:none!important;border:0;padding:0!important;color:#9a96b4!important;font-size:13px!important;font-weight:700}.cmlk{background:none!important;border:0;color:#b3afc8;font-size:18px!important;padding:4px!important;display:flex;flex-direction:column;align-items:center;line-height:1}.cmlk.on{color:#e8457e}.cmlk i{font-style:normal;font-size:11px}.cmsheet .mjbtns{display:none}.mshd{text-align:center}.msheet .mjsub{text-align:center;margin-top:-6px}.mslist{display:flex;flex-direction:column;gap:8px;margin:10px 0 4px}.msit{display:flex;align-items:center;gap:12px;background:#f5f4fa;border:0;border-radius:16px;padding:12px 14px;text-align:start;width:100%}.msic{width:40px;height:40px;display:grid;place-items:center;font-size:20px;flex:none}.mstx{display:flex;flex-direction:column}.mstx b{font-size:16px;color:#1d1b2e}.mstx small{color:#7d7998;font-weight:600}.msit.red{background:#fde8ea}.msit.red b{color:#e0283c}.msheet .mjbtns button{width:100%}.cmform{display:flex;gap:10px;margin-top:12px}.cmform input{flex:1;min-width:0;border:0;background:#f3f2fa;border-radius:16px;padding:13px 16px;font-size:16px}
.cmsend{flex:none;width:50px;height:50px;border-radius:50%!important;background:#3b5bfd!important;color:#fff;padding:0!important;font-size:19px!important}
.cmrs{margin-inline-start:22px;padding-inline-start:14px;border-inline-start:3px solid #e3dffb}.cmrs .cm2{margin-top:10px}.cmrs .piav,.cmrs .piav>*{width:30px!important;height:30px!important;font-size:14px!important}.cmhot{background:#e6edff;border-radius:16px;padding:8px}.cmgone{color:#9a96b4;font-weight:700;font-style:italic}.cmown{display:flex;align-items:center;gap:6px;flex:none}.cmmore{background:none!important;border:0;color:#3b5bfd!important;font-weight:800;font-size:14px!important;padding:8px 0 0!important}
.cmall{max-height:58vh;overflow:auto;text-align:start}
.pp2 .pcom{margin-bottom:24px}
.pfull{position:fixed;inset:0;z-index:9500;background:#0d0b16;display:flex;align-items:center;justify-content:center}.pfull .pfx{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;z-index:2}
.pfsc{width:100%;height:100%;overflow:auto;display:flex;align-items:center;justify-content:center;touch-action:pinch-zoom}.pfsc img{max-width:100%;max-height:100%}
.pass{margin:-8px -8px 0;text-align:start;background:#f5efe3;border-radius:18px;overflow:hidden}
.passhd{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#25306a,#33408a);color:#fff;padding:16px}.passhd small{display:block;color:#e2c37a;letter-spacing:3px;font-weight:800;font-size:11px}.passhd b{display:block;font-size:20px}.passhd span{color:#c8cbe8;font-size:13px}
.passtl{padding:14px 12px 4px}.pst{display:flex;gap:10px;align-items:center;position:relative;margin-bottom:12px}.pst:not(:last-child):after{content:'';position:absolute;left:21px;top:44px;height:16px;border-left:3px dashed #d6c79c}
.psti{flex:none;width:44px;height:44px;border-radius:50%;border:3px solid;background:#fff;display:grid;place-items:center;font-size:20px}
.pstc{flex:1;background:#fff;border-radius:14px;padding:10px 12px;display:flex;justify-content:space-between;gap:8px;align-items:center;min-width:0}.pstc b{display:block;color:#1d1b2e}.pstc small{color:#8a86a3}.pstc .pur{cursor:pointer}
.passtot{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:4px 12px 14px}.passtot div{background:#fff;border-radius:14px;padding:10px;text-align:center}.passtot b{display:flex;justify-content:center;align-items:center;gap:4px;font-size:20px;color:#1d1b2e}.passtot small{color:#8a86a3;font-weight:700}
`;document.head.appendChild(c)}
/* 2.0 Museum + My offers look (New Museum - example 2, My offers page - example 1) */
{const c=document.createElement('style');c.textContent=`
.mus2>.scr>.mjhead{display:none!important}.mus2>.scr{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}
.mshead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 2px 12px}.mshead h1{margin:0;font-size:30px;font-weight:900;color:#1d1b2e}
.myoff{position:relative;border:0;background:#eef0fb;color:#3b4bd8;font-weight:800;font-size:16px;border-radius:99px;padding:10px 16px}
.mobadge{position:absolute;top:-6px;inset-inline-end:-4px;background:#ef3b4b;color:#fff;border-radius:99px;min-width:20px;height:20px;padding:0 6px;font-size:12px;display:grid;place-items:center}
.hof2{display:flex;align-items:center;gap:5px;background:linear-gradient(90deg,#fff3c7,#ffe9a6);border-radius:99px;padding:8px 10px;margin-bottom:12px;cursor:pointer;overflow:hidden}
.hof2>b{white-space:nowrap;color:#3a2a00;font-size:11.5px}.hofm{display:flex;gap:4px;flex:1;min-width:0;overflow:hidden}
.hofp{flex:none;background:#fff;border-radius:99px;padding:2px 4px;font-weight:800;font-size:10.5px;letter-spacing:-.3px;white-space:nowrap;display:flex;align-items:center;gap:1px;color:#1d1b2e}.hofp .coin{width:11px;height:11px}
.hofall{border:0;background:none;color:#8a5a00;font-weight:800;white-space:nowrap;padding:0;font-size:12px;flex:none}
.mtabs2{display:flex;background:#efeef6;border-radius:99px;padding:4px;gap:2px;margin-bottom:10px}.mtabs2 button{flex:1;border:0;background:none;border-radius:99px;padding:9px 3px;font-weight:800;color:#6a6688;font-size:13.5px;white-space:nowrap}.mtabs2 button.on{background:#1d1b2e;color:#fff}
.mchips{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:8px;scrollbar-width:none}.mchips::-webkit-scrollbar{display:none}
.mchips button{flex:none;border:1.5px solid #e3e1ee;background:#fff;border-radius:99px;padding:6px 9px;font-size:13px;font-weight:800;color:#3d3a55;white-space:nowrap;display:flex;align-items:center;gap:4px}.mchips button.on{border-color:#1d1b2e;color:#1d1b2e;box-shadow:inset 0 0 0 1px #1d1b2e}.mchips .coin{width:15px;height:15px}
.tile2 .newtag{position:absolute;bottom:6px;inset-inline-end:6px;z-index:3;background:#3b5bfd;color:#fff;border-radius:8px;padding:2px 7px;font-weight:900;font-size:11px}
.mus2 .tile2 .byline b{color:#1d1b2e;font-weight:800;cursor:pointer}
.mo2>.scr{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}.mo2 .mjhead h1{font-size:26px;text-align:start;flex:1}.mo2 [data-mjback]{color:#1d1b2e!important;width:40px;height:40px;border-radius:50%!important;padding:0!important;font-size:20px!important;background:#efeef6!important;border:0!important}
.mosub{color:#7d7998;font-weight:600;margin:2px 4px 10px;display:flex;align-items:center;gap:5px}.mosub .coin{width:16px;height:16px}
.pfgone{display:grid;place-items:center;width:100%;height:100%;font-style:normal;opacity:.35;background:#f3f2fa}.hofviews{display:flex;justify-content:flex-end;gap:8px;margin:2px 0 12px}.hofviews button{width:46px;height:40px;border:0;border-radius:12px;background:#efeef6;color:#55516e;font-size:18px}.hofviews button.on{background:#1d1b2e;color:#fff}
.podium{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:8px;margin-bottom:12px}.pod{display:flex;flex-direction:column;align-items:center;text-align:center;cursor:pointer;min-width:0}
.podart{position:relative;width:78%}.podart .pframe{width:100%!important;height:auto!important;aspect-ratio:1}.podmd{position:absolute;bottom:-12px;left:50%;transform:translateX(-50%);font-size:24px}
.podn{margin-top:14px;font-size:15px;color:#1d1b2e;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pod small{color:#7d7998;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.podbase{width:100%;margin-top:6px;border-radius:16px 16px 0 0;color:#fff;font-weight:900;font-size:24px;display:grid;place-items:center}.p1 .podbase{background:#e8b93a;height:84px}.p2 .podbase{background:#a9adb8;height:62px}.p3 .podbase{background:#c98a4a;height:44px}.p1 .podart{width:92%}
.hrow3{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:12px;box-shadow:0 3px 14px rgba(40,30,90,.06);cursor:pointer}.hrow3 .moline{font-size:13px}.hrow3 .bypurp{color:#7b4dff;font-weight:800}.hrk{width:22px;text-align:center;color:#8a86a3;font-size:20px}.hrow3 .mobody b{font-size:17px;color:#1d1b2e}
.hofone{position:relative;background:#2b2545;border-radius:28px;padding:22px 18px 18px;text-align:center;color:#fff}.hofmd{font-size:40px}.hofbig{width:78%;margin:8px auto 10px;cursor:pointer}.hofbig .pframe{width:100%!important;height:auto!important;aspect-ratio:1}
.hofnm{display:block;font-size:26px}.hofpr{color:#4fe08c;font-weight:900;font-size:36px;display:flex;justify-content:center;align-items:center;gap:6px}.hofpr .coin{width:34px;height:34px}.hofby{color:#d8d5ec;margin-top:4px}.hofby b{color:#b9a3ff;cursor:pointer}
.hofdots{display:flex;justify-content:center;gap:6px;margin-top:12px}.hofdots i{width:8px;height:8px;border-radius:99px;background:#6a6488}.hofdots i.on{width:26px;background:#fff}
.hofnav{position:absolute;top:42%;border:0;background:none;color:#cfcbe6;font-size:34px;z-index:2}.hofnav.l{left:6px}.hofnav.r{right:6px}.hofnav:disabled{opacity:.2}
.molist{display:flex;flex-direction:column;gap:10px}
.mocard{display:flex;gap:12px;background:#fff;border-radius:20px;padding:12px;box-shadow:0 3px 14px rgba(40,30,90,.06);cursor:pointer}
.mothumb{flex:none;width:68px;height:68px}.mothumb .pframe{width:68px!important;height:68px!important}
.mobody{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.motop{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.motop b{font-size:17px;color:#1d1b2e}
.moline{color:#7d7998;font-size:14px}.mon{color:#1d1b2e}
.molab{align-self:flex-start;border-radius:99px;padding:3px 10px;font-weight:800;font-size:13px;display:inline-flex;align-items:center;gap:4px}.molab .coin{width:13px;height:13px}
.molab.g{background:#e6f6ec;color:#1f9d55}.molab.y{background:#fdf0cf;color:#8a5a00}.molab.o{background:#fff0dc;color:#d06a00}.molab.r{background:#fde8ea;color:#e0283c}.molab.n{background:#efeef6;color:#55516e}
.mobtns{display:flex;gap:6px;margin-top:6px}.mobtns button{border:0;border-radius:12px;padding:8px 10px!important;white-space:nowrap;font-weight:800;font-size:14px!important;width:auto!important;margin:0!important}
.ofsh{text-align:center}.ofsh h2{margin:4px 0 2px}.ofsub{color:#7d7998;margin:0 0 14px;display:flex;justify-content:center;align-items:center;gap:4px;flex-wrap:wrap}.ofsub .coin{width:15px;height:15px}
.ofbox{display:flex;align-items:center;justify-content:center;gap:12px;border:3px solid #3b5bfd;border-radius:22px;padding:14px}.ofbox .coin{width:44px;height:44px;flex:none}.ofbox input{border:0;outline:0;font-size:46px;font-weight:900;width:170px;text-align:center;color:#1d1b2e;background:none}
.ofrow{display:flex;justify-content:space-between;color:#7d7998;font-size:14px;margin:8px 2px 12px}.ofrow span{display:flex;align-items:center;gap:4px}.ofrow .coin{width:14px;height:14px}.oflow{color:#e0283c}
.ofmsg{width:100%;box-sizing:border-box;border:0;background:#f3f2fa;border-radius:16px;padding:14px 16px;font-size:16px}.ofnote{color:#7d7998;font-size:14px;margin:12px 8px 4px}
.ofpop .mjbtns button{width:100%;background:#3b5bfd!important;color:#fff!important;border:0!important;border-radius:18px!important;padding:16px!important;font-size:19px!important;font-weight:900;display:flex;justify-content:center;align-items:center;gap:6px}.ofpop .mjbtns button.off{background:#c9cdf0!important}.ofpop .mjbtns .coin{width:20px;height:20px}
`;document.head.appendChild(c)}
