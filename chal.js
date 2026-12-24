/* Express your art 2.0 · Daily challenge
   (Daily challenge - full page, entries order top 3, tap a drawing, drawing, save or sell, results; Main menu - daily challenge card)
   One theme a day (Kuwait time). No server on the free plan: the first phone that opens the game after midnight
   closes yesterday's challenge (counts votes, writes results and alerts). Each player claims their own prize. */
import {WORDS as RAWW} from './words.js';
const X=window.DGX,D=X.D;
const {tx,popup,page,closeMj,E,S,eco}=X;
const {esc,r,get,set,update,remove,push,onValue,runTransaction,serverTimestamp,$}=D;
const fmt=n=>Number(n||0).toLocaleString('en-US');
const PRIZE=[0,200,100,50],BONUS=[0,150,75,30],ENTRY_XP=20;
const THEMES=[['🐉','A dragon','تنين'],['🐱','A sleepy cat','قطوة نعسانة'],['🚀','A rocket in space','صاروخ في الفضاء'],['🏖️','A day at the beach','يوم في البحر'],['🍕','Your favourite food','أكلتك المفضلة'],['🏰','A castle','قلعة'],['🌋','A volcano','بركان'],['🦁','The king of the jungle','ملك الغابة'],['🐙','An octopus','أخطبوط'],['🌈','A rainbow day','يوم قوس قزح'],
 ['🤖','A friendly robot','روبوت لطيف'],['🧁','A cupcake','كب كيك'],['🦄','A unicorn','يونيكورن'],['🚗','A fast car','سيارة سريعة'],['🌙','Night sky','سماء الليل'],['🐢','A slow turtle','سلحفاة بطيئة'],['🎃','A pumpkin','قرعة'],['🌵','A cactus in the desert','صبار في الصحراء'],['🐪','A camel','جمل'],['🏙️','Kuwait Towers','أبراج الكويت'],
 ['👽','An alien','كائن فضائي'],['⛄','A snowman','رجل الثلج'],['🦋','A butterfly','فراشة'],['🐟','Under the sea','تحت البحر'],['🎈','A balloon party','حفلة بالونات'],['🏠','My dream house','بيت أحلامي'],['🌻','A sunflower','دوار الشمس'],['🦖','A dinosaur','ديناصور'],['🍦','Ice cream','آيس كريم'],['⚽','A football match','مباراة كورة'],
 ['🧙','A wizard','ساحر'],['🐧','A penguin','بطريق'],['🚂','A train','قطار'],['🌊','A big wave','موجة كبيرة'],['🦉','An owl at night','بومة بالليل'],['🍩','A doughnut','دونات'],['🎸','A guitar','قيتار'],['🏝️','A tiny island','جزيرة صغيرة'],['🐝','A busy bee','نحلة'],['🦊','A fox','ثعلب'],
 ['🌳','A big tree','شجرة كبيرة'],['🚁','A helicopter','هليكوبتر'],['🐘','An elephant','فيل'],['🍉','Watermelon','بطيخ'],['☕','A cup of tea','كوب شاي'],['🏜️','The desert','الصحراء'],['🐬','A dolphin','دولفين'],['🎂','A birthday cake','كيكة عيد ميلاد'],['🦸','A superhero','بطل خارق'],['🌧️','A rainy day','يوم ممطر'],
 ['🐼','A panda','باندا'],['🛸','A UFO','صحن طائر'],['🦒','A giraffe','زرافة'],['🍔','A burger','برقر'],['🎡','A fun fair','مدينة ألعاب'],['🐸','A frog prince','ضفدع أمير'],['🌅','A sunset','غروب'],['🦈','A shark','قرش'],['🏔️','Snowy mountains','جبال ثلجية'],['🎨','Paint yourself','ارسم نفسك']];
/* ---------- days (Kuwait time) ---------- */
const KW=3*3600e3;
const dayId=t=>new Date((t||D.now())+KW).toISOString().slice(0,10);
const dayStart=id=>Date.parse(id+'T00:00:00Z')-KW,dayEnd=id=>dayStart(id)+864e5;
const prevId=id=>dayId(dayStart(id)-1);
let CUR=null,DAYS={},ENT={},VOTES={},offs=[],curId='',THLIST=null;
const slugT=t=>String(t&&t.en||'').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
const BUILT=THEMES.map(([e,en,ar])=>({e,en,ar}));
let BANK=null; // ~1,000 auto ideas from the game's everyday words, in a fixed shuffled order
function bank(){if(BANK)return BANK;const EMO={animals:'🐾',food:'🍽️',objects:'📦',nature:'🌿',jobs:'👷',school:'🎒',transport:'🚗',places:'📍'};const out=[];
  for(const c of Object.keys(EMO))for(const txt of (RAWW[c]||[]))for(const l of String(txt).split('\n')){const [en,ar]=l.split('|').map(x=>(x||'').trim());if(en)out.push({e:EMO[c],en,ar:ar||en,auto:1})}
  let h=7;const rnd=()=>{h=(h*16807)%2147483647;return h/2147483647};for(let i=out.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return BANK=out}
let SKIP={},ALLDAYS={};
const adminList=()=>THLIST&&THLIST.length?THLIST:(THLIST===null?BUILT:[]);
// themes still to come, in order: the Admin's list first (not used yet), then auto ones from the bank (never used before)
function queue(fromDay){const used=new Set();for(const [d,v] of Object.entries(ALLDAYS))if(d<fromDay&&v&&v.theme)used.add(slugT(v.theme));
  const L=adminList().filter(t=>!used.has(slugT(t))),inL=new Set(adminList().map(slugT));
  const A=bank().filter(t=>!used.has(slugT(t))&&!inL.has(slugT(t))&&!SKIP[slugT(t).replace(/[.#$\[\]\/]/g,'_')]);
  return {list:L,auto:A,all:()=>L.concat(A)}}
function themeFor(id){const set=ALLDAYS[id]&&ALLDAYS[id].theme;if(set)return set;const q=queue(id);return q.list[0]||q.auto[0]||BUILT[0]}
X.chalQueue=(n)=>{const t=today().id,cur=themeFor(t),q=queue(t).all().filter(x=>slugT(x)!==slugT(cur));return q.slice(0,n||3)};
X.chalUsed=()=>Object.entries(ALLDAYS).filter(([d,v])=>d<curId&&v&&v.theme).sort((a,b)=>b[0]<a[0]?-1:1).map(([d,v])=>v.theme);
X.chalBuilt=()=>BUILT;X.chalSlug=slugT;X.chalList=()=>adminList();
const thName=t=>t?(D.ui==='ar'?t.ar||t.en:t.en):'';
const left=()=>{const ms=Math.max(0,dayEnd(curId)-D.now()),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return h?tx(`${h} h ${m} m`,`${h} س ${m} د`):tx(`${m} m`,`${m} د`)};
X.chalLeft=()=>tx(`Ends in ${left()}`,`ينتهي بعد ${left()}`).replace('Ends in ','');
function watch(){
  const id=dayId();if(id===curId&&offs.length)return;offs.forEach(f=>{try{f()}catch(e){}});offs=[];curId=id;
  const yid=prevId(id);
  offs.push(onValue(r('config/themes'),s=>{const v=s.val();THLIST=v?Object.keys(v).sort().map(k=>({...v[k],k})).filter(t=>t&&t.en):null;render()},()=>{}));
  offs.push(onValue(r('config/themeSkip'),s=>{SKIP=s.val()||{};render()},()=>{}));
  offs.push(onValue(r('chal/days'),s=>{ALLDAYS=s.val()||{};DAYS[id]=ALLDAYS[id]||null;DAYS[yid]=ALLDAYS[yid]||null;render();fixToday()},()=>{}));
  offs.push(onValue(r('chal/ent/'+id),s=>{ENT[id]=s.val()||{};render()},()=>{}));
  offs.push(onValue(r('chal/votes/'+id),s=>{VOTES[id]=s.val()||{};render()},()=>{}));
  offs.push(onValue(r('chal/res/'+yid),s=>{DAYS['res_'+yid]=s.val();render()},()=>{}));
  if(D.me)offs.push(onValue(r(`users/${D.me}/cunfin`),s=>{S.cunfin=s.val();render()},()=>{}));
}
// the first phone of the day writes today's theme, so everyone (and the "already done" list) agrees
let fixing=false;function fixToday(){if(fixing||!D.me||!curId||(ALLDAYS[curId]&&ALLDAYS[curId].theme))return;fixing=true;const t=themeFor(curId);
  runTransaction(r('chal/days/'+curId),cur=>{if(cur&&cur.theme)return;return {theme:{e:t.e||'',en:t.en,ar:t.ar||t.en,...(t.auto?{auto:1}:{})},at:D.now()}}).catch(()=>{}).finally(()=>{fixing=false})}
const today=()=>{const d=DAYS[curId]||{};const t=d.theme||themeFor(curId);return {id:curId,theme:t,end:dayEnd(curId)}};
X.chalToday=today;
/* ---------- the main menu card ---------- */
function menuCard(){
  const c=$('dchalCard');if(!c||!D.me)return;const t=today(),mine=(ENT[curId]||{})[D.me];
  c.hidden=false;c.className='dchal2';
  const n=Object.keys(ENT[curId]||{}).length;
  c.innerHTML=`<span class="dci">${esc(t.theme.e||'🏆')}</span><span class="dct"><small>🔥 ${esc(tx('Daily challenge','التحدي اليومي'))}</small><b class="dth">${esc(tx('Draw','ارسم'))} ${esc(D.ui==='ar'?thName(t.theme):thName(t.theme).toLowerCase())}</b><span class="dwin">${mine?'✅ '+esc(tx(`You're in · ${n} artists`,`داخل · ${n} رسام`)):`${esc(tx('Win','اربح'))} <span class="dcn">${D.COIN}<b>${fmt(PRIZE[1])}</b></span>`}<span class="dtl">⏱️ ${esc(left().replace(/ m$/,'m').replace(/ h /,'h '))} ${esc(tx('left','باقي'))}</span></span></span><span class="dcgo">${mine?esc(tx('Vote ›','صوّت ›')):esc(tx('Join ›','ادخل ›'))}</span>`;
  c.onclick=()=>openChallenge();
}
/* ---------- closing yesterday (first phone after midnight) ---------- */
let closing=false;
async function maybeClose(){
  if(closing||!D.me)return;const yid=prevId(curId);if(DAYS['res_'+yid])return;closing=true;
  try{
    const [es,vs]=await Promise.all([get(r('chal/ent/'+yid)),get(r('chal/votes/'+yid))]);const ent=es.val()||{},vot=vs.val()||{};
    const tr=await runTransaction(r('chal/res/'+yid),cur=>{if(cur)return;return {by:D.me,at:D.now(),state:'closing'}});
    if(!tr.committed)return;
    const ids=Object.keys(ent),cnt={};for(const [v,u] of Object.entries(vot))if(ent[u]&&v!==u)cnt[u]=(cnt[u]||0)+1;
    const tot=Object.values(cnt).reduce((a,b)=>a+b,0),few=ids.length<3,place={};
    if(!few){ // places by votes; ties share the place, the next drawing takes the following place; needs at least 1 vote
      const order=ids.filter(u=>cnt[u]>0).sort((a,b)=>cnt[b]-cnt[a]);let pl=0,last=-1;
      for(const u of order){if(cnt[u]!==last){pl++;last=cnt[u]}if(pl>3)break;place[u]=pl}}
    const th=(DAYS[yid]&&DAYS[yid].theme)||themeFor(yid),name=thName(th);
    const who={};for(const u of ids)who[u]={p:place[u]||0,v:cnt[u]|0,few:few?1:0,n:String(ent[u].n||'').slice(0,20)};
    const o={[`chal/res/${yid}`]:{by:D.me,at:serverTimestamp(),state:'done',artists:ids.length,votes:tot,theme:th,who}};
    for(const u of ids){const p=place[u]||0;if(u===D.me)continue;
      o[`notifs/${u}/${push(r('notifs/'+u)).key}`]={type:'chal',from:D.me,fromName:'🔥',word:name,a:p?PRIZE[p]:0,place:p,few:few?1:0,day:yid,at:serverTimestamp()}}
    const top=Object.entries(place).filter(([,p])=>p===1).map(([u])=>u);
    {const nm=u=>u===D.me?D.acct.name:String((ent[u]||{}).n||D.nameOf(u));const pod=[1,2,3].map(p=>Object.entries(place).filter(([,q])=>q===p).map(([u])=>['','🥇','🥈','🥉'][p]+' '+nm(u)).join(', ')).filter(Boolean).join(' · ');
      if(ids.length)o[`feed/${push(r('feed')).key}`]={t:'cend',by:D.me,u:D.me,n:String(D.acct.name).slice(0,20),w:String(name).slice(0,40),to:String(pod).slice(0,20),at:serverTimestamp()};
      const tt=today().theme;o[`feed/${push(r('feed')).key}`]={t:'cnew',by:D.me,u:D.me,n:String(D.acct.name).slice(0,20),w:String((tt.e||'')+' '+thName(tt)).slice(0,40),at:serverTimestamp()};
      if(me0(ids))o[`notifs/${D.me}/${push(r('notifs/'+D.me)).key}`]={type:'chal',from:D.me,fromName:'🔥',word:name,a:place[D.me]?PRIZE[place[D.me]]:0,place:place[D.me]||0,few:few?1:0,day:yid,at:serverTimestamp()}}
    for(const u of top)o[`feed/${push(r('feed')).key}`]={t:'chal',by:D.me,u,n:String(ent[u].n||'').slice(0,20),w:String(ent[u].w||name).slice(0,40),at:serverTimestamp()};
    await update(D.ref(D.db),o);
  }catch(e){console.warn('chal close',e)}finally{closing=false}
}
const me0=ids=>ids.includes(D.me);
/* ---------- claiming my result (prize, ribbon, canvas back, entry XP) ---------- */
let claiming=false;
async function maybeClaim(){
  if(claiming||!D.me)return;const yid=prevId(curId),res=DAYS['res_'+yid];if(!res||res.state!=='done'||!res.who||!res.who[D.me])return;
  claiming=true;try{
    const done=(await get(r(`users/${D.me}/chalClaim/${yid}`))).val();if(done){if(done==='win')winPopup(yid);return}
    const me=res.who[D.me],e=(await get(r(`chal/ent/${yid}/${D.me}`))).val()||{};
    const o={[`users/${D.me}/chalClaim/${yid}`]:me.p?'win':'ok'};
    if(me.p){o[`users/${D.me}/chalWin/${yid}`]={place:me.p,votes:me.v|0,img:e.img||'',w:String(e.w||'').slice(0,40),theme:thName(res.theme).slice(0,40),cv:e.cv||1,pt:e.pt||0}}
    const ok=await eco(o,{coinsDelta:me.p?PRIZE[me.p]:0,sup:me.few?{canvas:e.cv||1}:{},xp:ENTRY_XP});
    if(ok){if(me.few)D.toast('🖼️ '+tx('Not enough artists yesterday. Your canvas is back!','ما كان في رسامين كفاية أمس. رجع لك الكانفس!'));if(me.p)winPopup(yid)}
  }catch(e){console.warn('claim',e)}finally{claiming=false}
}
/* ---------- winners: Save to my Showroom or Sell to the Museum (choose now) ---------- */
async function winPopup(yid){
  if($('chWinPop'))return;if(document.querySelector('.mjwrap')){setTimeout(()=>winPopup(yid),1500);return}const w=(await get(r(`users/${D.me}/chalWin/${yid}`))).val();if(!w)return;
  const val=baseVal(w)+BONUS[w.place],sr=Object.keys((await get(r('drafts/'+D.me))).val()||{}).length,max=X.showroomMax?X.showroomMax():20,full=sr>=max;
  const md=['','🥇','🥈','🥉'][w.place],nth=['',tx('1st','الأول'),tx('2nd','الثاني'),tx('3rd','الثالث')][w.place];
  const {el,close}=popup(`<div id="chWinPop" class="cwp"><span class="cwrib r${w.place}">${['','🏆 '+tx('Challenge winner','بطل التحدي'),'🥈 '+tx('2nd place','المركز الثاني'),'🥉 '+tx('3rd place','المركز الثالث')][w.place]}</span>
    <span class="cwfr"><img alt="" src="${esc(w.img)}"></span><h2>${esc(tx(`You won ${md} ${nth}!`,`فزت ${md} بالمركز ${nth}!`))}</h2>
    <p class="mjsub">"${esc(w.w||tx('Untitled','بدون اسم'))}" · ${esc(w.theme)} · ❤️ ${w.votes} ${esc(tx('votes','صوت'))}</p>
    <button class="cwsave" data-cws ${full?'disabled':''}>🖼️ ${esc(tx('Save to my Showroom','احفظها في معرضي'))}${full?`<small>${esc(tx('Showroom full','المعرض مليان'))} · ${sr} / ${max}</small>`:''}</button>
    <button class="cwsell" data-cwm>🏛️ ${esc(tx('Sell to the Museum','بيعها للمتحف'))} · ${D.COIN} ${fmt(val)}</button>
    <p class="mjsub">${esc(full?tx('You must choose now — no coming back. Sold paintings can be bought back from the Museum later.','لازم تختار الحين — ما في رجعة. اللوحات المبيوعة تقدر تشتريها من المتحف بعدين.'):tx(`Selling gives its full value (base + ${md} +${BONUS[w.place]} bonus). It goes to the Museum Collection.`,`البيع يعطيك قيمتها كاملة (الأساس + ${md} +${BONUS[w.place]} بونص). تروح لمقتنيات المتحف.`))}</p></div>`,[],{modal:1,cls:'cwpop'});
  el.querySelector('[data-cws]').onclick=()=>{close();pickFrame(yid,w)};
  el.querySelector('[data-cwm]').onclick=async()=>{close();await keepWin(yid,w,{sell:1,val})};
}
function baseVal(w){return E('sellBase')+(w.cv||1)*E('sellCanvas')+(w.pt||0)*E('sellPaint')}
function pickFrame(yid,w){ // winners pick a frame (same Last touch grid) when they save
  const mine=X.FRAMES2.filter(f=>D.isAdmin||(S.frames[f.id]|0)>0);let fr=null;
  const {el,close}=popup(`<h2>🖼️ ${esc(tx('Pick a frame','اختر برواز'))}</h2><div class="ltgrid"><button class="ltf on" data-f=""><span class="lfr" style="border:3px dashed #cfd3de"><span class="lsmp"></span></span><b>${esc(tx('None','بدون'))}</b></button>${mine.map(f=>`<button class="ltf" data-f="${f.id}"><span class="lfr" style="${f.css}"><span class="lsmp"></span></span><b>${esc(X.frameName(f))}</b><small>×${D.isAdmin?'∞':S.frames[f.id]|0}</small></button>`).join('')}</div>`,
    [{t:'🖼️ '+tx('Save to my Showroom','احفظها في معرضي'),pri:1,fn:()=>keepWin(yid,w,{fr})}],{modal:1});
  el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{fr=b.dataset.f||null;el.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b))});
}
async function keepWin(yid,w,{sell,val,fr}){
  const pid=push(r('posts')).key,o={};
  o[`posts/${pid}`]={uid:D.me,name:D.acct.name,word:w.w||'',img:w.img,at:serverTimestamp(),likes:0,own:D.me,ownName:D.acct.name,ex:1,cv:w.cv||1,pt:w.pt||null,fr:fr||null,rd:1,rib:w.place,cval:BONUS[w.place],ctheme:w.theme,cvotes:w.votes|0,...(sell?{st:'c'}:{})};
  o[`posts/${pid}`].hist={[push(r('posts/'+pid+'/hist')).key]:{t:'chal',place:w.place,w:String(w.theme).slice(0,40),a:w.votes|0,at:serverTimestamp()}};
  if(!sell)o[`drafts/${D.me}/${pid}`]=serverTimestamp();
  if(fr&&!D.isAdmin)o[`users/${D.me}/frames/${fr}`]=(S.frames[fr]|0)-1;
  o[`users/${D.me}/chalWin/${yid}`]=null;o[`users/${D.me}/chalClaim/${yid}`]='kept';
  if(sell){const p={...o[`posts/${pid}`]};o[`posts/${pid}`].cp=X.collPrice?X.collPrice(p):val*2}
  try{if(await eco(o,{coinsDelta:sell?val:0})){D.toast(sell?'🏛️ +🪙 '+fmt(val):'🖼️ '+tx('Saved to your Showroom!','انحفظت في معرضك!'));D.confetti&&D.confetti();if(!sell)setTimeout(()=>X.openPainting(pid),300)}}catch(e){D.wErr(e)}
}
/* ---------- entering ---------- */
X.chalSubmit=async({img,name,cost})=>{
  const t=today();if(D.now()>=t.end){D.toast(tx('This challenge just ended.','هالتحدي خلص الحين.'),true);return false}
  if((ENT[curId]||{})[D.me]){D.toast(tx("You're already in today's challenge.",'إنت داخل تحدي اليوم.'),true);return false}
  const o={[`chal/ent/${curId}/${D.me}`]:{img,w:String(name||'').slice(0,30),n:String(D.acct.name).slice(0,20),at:serverTimestamp(),cv:cost.canvas||1,pt:cost.paint||0,lvl:D.levelOf(D.myXp||0)},[`users/${D.me}/cunfin`]:null,[`users/${D.me}/chalIn/${curId}`]:true};
  o[`feed/${push(r('feed')).key}`]={t:'cjoin',by:D.me,u:D.me,n:String(D.acct.name).slice(0,20),w:String(name||'').slice(0,40),at:serverTimestamp()};
  const ok=await eco(o,{sup:{canvas:-(cost.canvas||1),paint:-(cost.paint||0)}});
  if(ok){D.toast('🔥 '+tx("You're in!",'دخلت التحدي!'));D.confetti&&D.confetti()}return ok;
};
function startDrawing(resume){
  const t=today();if(!D.isAdmin&&!resume&&(S.sup.canvas|0)<1){popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('You need a canvas','تحتاج كانفس'))}</h2><p>${esc(tx('Entering uses 1 canvas.','الدخول ياخذ كانفس واحد.'))}</p>`,[{t:'🛍️ '+tx('Buy more','اشترِ أكثر'),pri:1,fn:()=>X.openShop('supplies')},{t:tx('Close','إغلاق')}]);return}
  document.querySelectorAll('.chbigwrap').forEach(w=>w.remove());const cp=$('chPg');if(cp)cp.hidden=true;
  X.openExpress({chal:{name:thName(t.theme),emo:t.theme.e||'🔥',unfin:resume?S.cunfin:null},resume:resume?1:0});
}
/* ---------- votes ---------- */
async function vote(u){
  if(!D.me||u===D.me)return;const cur=(VOTES[curId]||{})[D.me];
  try{await set(r(`chal/votes/${curId}/${D.me}`),cur===u?null:u)}catch(e){D.wErr(e)}
}
/* ---------- the page ---------- */
let shuf={},openBig=-1;
function openChallenge(){watch();renderPage(true)}
X.openChallenge=openChallenge;
function counts(){const v=VOTES[curId]||{},e=ENT[curId]||{},c={};for(const [voter,u] of Object.entries(v))if(e[u]&&voter!==u)c[u]=(c[u]||0)+1;return c}
function renderPage(){
  const p0=$('chPg');const t=today(),e=ENT[curId]||{},c=counts(),myVote=(VOTES[curId]||{})[D.me],mine=e[D.me];
  const ids=Object.keys(e);
  const lead=ids.filter(u=>c[u]>0).sort((a,b)=>(c[b]|0)-(c[a]|0)).slice(0,3);const rk=[];lead.forEach((u,i)=>rk[i]=i&&c[u]===c[lead[i-1]]?rk[i-1]:i);
  if(!shuf[curId]||shuf[curId].length!==ids.length){const a=[...ids];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}shuf[curId]=a}
  const rest=shuf[curId].filter(u=>!lead.includes(u));
  const yid=prevId(curId),yres=DAYS['res_'+yid];
  const tile=(u,i,ld)=>{const x=e[u];return `<button class="cht${ld?' l'+(rk[i]+1):''}${u===D.me?' mine':''}${myVote===u?' voted':''}" data-ch="${esc(u)}"><span class="chi"><img alt="" src="${esc(x.img)}">${ld?`<i class="chmd">${['🥇','🥈','🥉'][rk[i]]}</i>`:''}<i class="chv">❤️ ${c[u]|0}</i></span><b>${esc(x.w||tx('Untitled','بدون اسم'))}${ld?' · '+esc(u===D.me?tx('you','إنت'):D.n15(x.n)):''}</b>${ld?'':`<small>${esc(u===D.me?tx('you','إنت'):D.n15(x.n))}</small>`}${u===D.me?`<em class="cmine">${esc(tx('Your entry','رسمتك'))}</em>`:myVote===u?`<em class="cvote">${esc(tx('Your vote','صوتك'))} ❤️</em>`:''}</button>`};
  let yh='';if(yres&&yres.who){const W=Object.entries(yres.who).filter(([,w])=>w.p).sort((a,b)=>a[1].p-b[1].p).slice(0,3);
    yh=`<div class="chy"><div class="chyh"><b>🏆 ${esc(tx('Yesterday:','أمس:'))} "${esc(thName(yres.theme))}"</b><button class="s2link" data-chy>${esc(tx('See all','الكل'))} ›</button></div><div class="chyp">${W.map(([u,w])=>`<span>${['','🥇','🥈','🥉'][w.p]} ${esc(u===D.me?tx('you','إنت'):D.n15(w.n||'?'))} ❤️ ${w.v}</span>`).join('')||`<span>${esc(yres.artists<3?tx('Not enough artists','ما في رسامين كفاية'):tx('No winners','ما في فايزين'))}</span>`}</div></div>`}
  const unf=!mine&&S.cunfin;
  const h=`<div class="chhd"><button class="chback" data-chback>← ${esc(tx('Back','رجوع'))}</button><b>🔥 ${esc(tx('Daily challenge','التحدي اليومي'))}</b></div>${yh}
    <div class="chtheme"><small>${esc(tx("Today's theme",'موضوع اليوم'))}</small><b>${esc(t.theme.e||'')} ${esc(thName(t.theme))}</b><div class="chpills"><span>⏱️ ${esc(tx('Ends in','ينتهي بعد'))} ${esc(left())}</span><span>🏆 ${esc(tx('Winner:','الفايز:'))} ${D.COIN} ${fmt(PRIZE[1])} + ${esc(tx('badge','وسام'))}</span></div></div>
    ${mine?`<div class="chbig in">✅ ${esc(tx(`You're in with "${mine.w||'Untitled'}"`,`داخل بـ "${mine.w||'بدون اسم'}"`))}</div>`:unf?`<button class="chbig" data-chfin>⏳ ${esc(tx(`Finish your entry "${unf.n||'Untitled'}"`,`كمّل رسمتك "${unf.n||'بدون اسم'}"`))}</button>`:`<button class="chbig" data-chdraw>✏️ ${esc(tx('Draw your entry','ارسم رسمتك'))}</button>`}
    ${ids.length?`<div class="chsec"><b>🔥 ${esc(tx('Leading','المتصدرين'))}</b><small>· ${esc(tx('top 3 by hearts · the prize places','أعلى ٣ بالقلوب · أماكن الجوائز'))}</small></div>
    <div class="chgrid3">${lead.map((u,i)=>tile(u,i,1)).join('')||`<p class="chnone">${esc(tx('No votes yet. Tap a drawing to vote!','ما في أصوات للحين. اضغط على رسمة وصوّت!'))}</p>`}</div>
    <div class="chsec"><b>🎲 ${esc(tx('All entries','كل الرسمات'))} · ${ids.length}</b><small>· ${esc(tx('shuffled for you · 1 vote each','مخلوطة لك · صوت واحد لكل لاعب'))}</small></div>
    <div class="chgrid3">${rest.map(u=>tile(u)).join('')}</div>`:`<p class="chnone">${esc(tx('No entries yet. Be the first!','ما في رسمات للحين. كن الأول!'))}</p>`}`;
  const el=page('chPg','🔥 '+tx('Daily challenge','التحدي اليومي'),h);el.classList.add('chpg');
  el.querySelector('[data-chback]').onclick=()=>{const b=el.querySelector('[data-mjback]');if(b)b.click()};
  const dr=el.querySelector('[data-chdraw]');if(dr)dr.onclick=()=>startDrawing(0);
  const fi=el.querySelector('[data-chfin]');if(fi)fi.onclick=()=>startDrawing(1);
  const ys=el.querySelector('[data-chy]');if(ys)ys.onclick=()=>yesterday();
  const order=[...lead,...rest];
  el.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>big(order,order.indexOf(b.dataset.ch)));
}
function render(){menuCard();const p=$('chPg');if(p&&!p.hidden&&!document.querySelector('.chbigwrap'))renderPage();const bw=document.querySelector('.chbigwrap');if(bw&&bw._redraw)bw._redraw();maybeClose();maybeClaim();unfinAlert()}
function big(order,i){ // tap a drawing: see it big, vote / move my vote / take it back, swipe for the next
  document.querySelectorAll('.chbigwrap').forEach(w=>w.remove());
  const w=document.createElement('div');w.className='chbigwrap';document.body.appendChild(w);
  const draw=()=>{const e=ENT[curId]||{},u=order[i],x=e[u];if(!x){w.remove();return}const c=counts(),mv=(VOTES[curId]||{})[D.me],mine=u===D.me;
    w.innerHTML=`<div class="chbg"><div class="chbt"><button data-x>✕</button><b>${i+1} / ${order.length}</b>${mine&&!D.isAdmin?'<span></span>':'<button data-more>⋯</button>'}</div>
      <div class="chbi"><button class="nav l" data-p ${i?'':'disabled'}>‹</button><span class="chbf" data-full><img alt="" src="${esc(x.img)}"></span><button class="nav r" data-n ${i<order.length-1?'':'disabled'}>›</button></div>
      <h2>${esc(x.w||tx('Untitled','بدون اسم'))}</h2><p class="chby" data-prof="${esc(u)}">${esc(tx('by','بريشة'))} ${D.avFor(u,x.n)} ${esc(D.n15(x.n))} · ${esc(tx('Lv','مستوى'))} ${x.lvl|0} · ${esc(tx('tap to see profile','اضغط وشوف الملف'))}</p>
      <p class="chvc">❤️ ${c[u]|0} ${esc((c[u]|0)===1?tx('vote','صوت'):tx('votes','صوت'))}</p>
      ${mine?`<div class="chvb own">${esc(tx("This is your entry — you can't vote for it",'هذي رسمتك — ما تقدر تصوّت لها'))}</div>`:mv===u?`<button class="chvb on" data-v>✓ ${esc(tx('Your vote (tap to take back)','صوتك (اضغط عشان تشيله)'))}</button>`:`<button class="chvb" data-v>❤️ ${esc(mv?tx('Move my vote here','انقل صوتي هني'):tx('Vote for this','صوّت لها'))}</button>`}
      <p class="chhint">${esc(mv&&mv!==u&&(ENT[curId]||{})[mv]?tx(`Your vote is on "${(ENT[curId][mv].w||'Untitled')}" now`,`صوتك على "${(ENT[curId][mv].w||'بدون اسم')}" الحين`):tx('Swipe ‹ › to see the next drawing','اسحب ‹ › عشان تشوف اللي بعدها'))}</p></div>`;
    w.querySelector('[data-x]').onclick=()=>{w.remove();renderPage()};
    const go=d=>{const n=i+d;if(n<0||n>=order.length)return;i=n;draw()};
    w.querySelector('[data-p]').onclick=()=>go(-1);w.querySelector('[data-n]').onclick=()=>go(1);
    const v=w.querySelector('[data-v]');if(v)v.onclick=()=>vote(u);
    const mo=w.querySelector('[data-more]');if(mo)mo.onclick=()=>{const b=[];
      if(!mine)b.push({t:'🚩 '+tx('Report this drawing','بلّغ عن الرسمة'),fn:()=>push(r('reports'),{from:D.me,fromName:D.acct.name,about:u,aboutName:x.n,reason:'drawing',text:String('Daily challenge '+curId+': "'+(x.w||'')+'"').slice(0,500),at:serverTimestamp()}).then(()=>D.toast('🚩 '+tx('Thanks. The team will look at it.','شكراً. الفريق بيشوفها.'))).catch(D.wErr)});
      if(D.isAdmin)b.push({t:'🗑️ '+tx('Remove this entry','احذف الرسمة'),danger:1,fn:()=>popup(`<h2>${esc(tx('Remove this entry?','تحذف الرسمة؟'))}</h2><p class="mjsub">${esc(tx('Its votes go back to the voters.','أصواتها ترجع للمصوّتين.'))}</p>`,[{t:tx('Remove','احذف'),danger:1,fn:async()=>{const o={[`chal/ent/${curId}/${u}`]:null};for(const [vv,uu] of Object.entries(VOTES[curId]||{}))if(uu===u)o[`chal/votes/${curId}/${vv}`]=null;try{await update(D.ref(D.db),o);w.remove()}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}])});
      b.push({t:tx('Close','إغلاق')});popup(`<h2>${esc(x.w||tx('Untitled','بدون اسم'))}</h2>`,b,{sheet:1})};
    w.querySelector('[data-prof]').onclick=()=>{w.remove();D.openProfile(u,x.n)};
    w.querySelector('[data-full]').onclick=()=>{const f=document.createElement('div');f.className='pfull';f.innerHTML=`<button class="pwbtn pfx">✕</button><div class="pfsc"><img alt="" src="${esc(x.img)}"></div>`;f.onclick=()=>f.remove();document.body.appendChild(f)};
    let x0=null;const bg=w.querySelector('.chbg');bg.addEventListener('touchstart',ev=>{x0=ev.touches[0].clientX},{passive:true});bg.addEventListener('touchend',ev=>{if(x0===null)return;const dx=ev.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)go((dx<0)!==(document.dir==='rtl')?1:-1)});
  };
  w._redraw=draw;draw();
}
async function yesterday(){
  const yid=prevId(curId),res=DAYS['res_'+yid];if(!res)return;const e=(await get(r('chal/ent/'+yid))).val()||{};
  const W=Object.entries(res.who||{}).filter(([,w])=>w.p).sort((a,b)=>a[1].p-b[1].p);
  const col=(x,pl)=>x?`<div class="cyc p${pl}"><span class="cyf"><img alt="" src="${esc((e[x[0]]||{}).img||'')}"></span><b>${esc((e[x[0]]||{}).w||'')} · ${esc(x[0]===D.me?tx('you','إنت'):D.n15(x[1].n||'?'))}</b><small>❤️ ${x[1].v}</small><i>${['','🥇','🥈','🥉'][pl]}</i></div>`:'<div></div>';
  const by=p=>W.find(([,w])=>w.p===p);
  popup(`<div class="cyw"><h2>🏆 ${esc(tx('Yesterday:','أمس:'))} "${esc(thName(res.theme))}"</h2><p class="mjsub">${res.artists|0} ${esc(tx('artists','رسام'))} · ${res.votes|0} ${esc(tx('votes','صوت'))}</p>
    <div class="cypod">${col(by(2),2)}${col(by(1),1)}${col(by(3),3)}</div></div>`,[{t:tx('Close','إغلاق'),pri:1}],{sheet:1});
}
/* ---------- 1 hour left on an unfinished entry ---------- */
function unfinAlert(){
  if(!S.cunfin||!D.me)return;const msLeft=dayEnd(curId)-D.now();if(msLeft>36e5||msLeft<=0)return;const k='eya_c1h_'+curId;if(localStorage.getItem(k))return;localStorage.setItem(k,'1');
  push(r('notifs/'+D.me),{type:'chal1h',from:D.me,fromName:D.acct.name,word:S.cunfin.n||'',at:serverTimestamp()}).catch(()=>{});
}
/* ---------- start ---------- */
const css=document.createElement('style');css.textContent=`
.dchal2{display:flex!important;align-items:center;gap:12px;width:100%;background:linear-gradient(120deg,#fff3d6,#ffe1ea);border:2px solid #ffc98a;border-radius:22px;padding:14px 14px 14px 16px;margin:8px 0 6px;text-align:start}
.dchal2 .dci{font-size:34px;flex:none;width:58px;height:58px;border-radius:18px;background:#fff;display:grid;place-items:center;box-shadow:0 3px 10px #ff8a3d22}.dchal2 .dct{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dchal2 small{color:#a2557a;font-weight:800;font-size:13px}
.dchal2 .dth{font-size:21px;line-height:1.15;color:#1d1b2e;font-weight:900;overflow-wrap:anywhere}.dchal2 .dtl{color:#e0457b;white-space:nowrap;flex-basis:100%;font-size:14px}
.dchal2 .dwin{color:#55516e;font-weight:800;font-size:15px;display:flex;align-items:center;gap:5px;flex-wrap:wrap}.dchal2 .dcn{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;background:#fff;border-radius:10px;padding:1px 8px}.dchal2 .dcn b{color:#1d1b2e}.dchal2 .dcn .coin{width:16px;height:16px}
.dchal2 .dcgo{flex:none;background:linear-gradient(90deg,#ff8a3d,#ff5f8f);color:#fff;border-radius:14px;padding:10px 14px;font-weight:900;font-size:15px}
.chpg{background:#f4f3fa!important}.chpg>.scr>.mjhead{display:none!important}.chpg>.scr{padding:10px 14px calc(96px + env(safe-area-inset-bottom))!important}
.chhd{display:flex;align-items:center;gap:10px;margin-bottom:12px}.chhd b{font-size:22px;flex:1;text-align:center;margin-inline-end:70px}.chback{border:0;background:#fff;border-radius:14px;padding:9px 12px;font-weight:900}
.chy{background:#fff;border-radius:20px;padding:10px 12px;margin-bottom:12px}.chyh{display:flex;justify-content:space-between;align-items:center}.chyp{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.chyp>span{background:#fff6dc;border-radius:12px;padding:5px 10px;font-weight:800;font-size:14px}
.chtheme{background:linear-gradient(120deg,#ff8a3d,#ff5f8f);border-radius:26px;padding:16px;color:#fff}.chtheme small{font-weight:800;opacity:.9}.chtheme b{display:block;font-size:34px;font-weight:900;margin:2px 0 8px}
.chpills{display:flex;gap:8px;flex-wrap:wrap}.chpills>span{background:rgba(255,255,255,.22);border-radius:12px;padding:6px 10px;font-weight:800;font-size:14px;display:flex;align-items:center;gap:4px}.chpills .coin{width:15px;height:15px}
.chbig{display:block;width:100%;margin:12px 0 4px;border:0;border-radius:20px;background:#1d1b2e;color:#fff;font-weight:900;font-size:19px;padding:16px;text-align:center}.chbig.in{background:#1d1b2e}
.chsec{display:flex;align-items:baseline;gap:6px;margin:16px 2px 8px}.chsec b{font-size:19px}.chsec small{color:#8a86a3;font-weight:700}
.chgrid3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.cht{position:relative;border:3px solid transparent;background:#fff;border-radius:18px;padding:6px;text-align:start;display:flex;flex-direction:column;gap:2px;min-width:0}
.cht.l1{border-color:#ffc400}.cht.l2{border-color:#a9b0bf}.cht.l3{border-color:#d08b4a}.cht.mine{border-color:#3b5bfd}.cht.voted{border-color:#e23a4b}
.chi{position:relative;display:block;aspect-ratio:1;background:#f8f8fc;border-radius:12px;overflow:hidden}.chi img{width:100%;height:100%;object-fit:contain}
.chv{position:absolute;top:4px;right:4px;background:#fff;border-radius:10px;padding:0 6px;font-style:normal;font-weight:900;font-size:12px;color:#e0283c}
.chmd{position:absolute;top:4px;left:4px;font-style:normal;font-size:15px}
.cht b{font-size:13px;color:#1d1b2e;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cht small{color:#55516e;font-weight:700;font-size:12px}
.cht em{font-style:normal;font-weight:900;font-size:12px}.cmine{color:#3b5bfd}.cvote{color:#e23a4b}
.chnone{grid-column:1/-1;color:#8a86a3;font-weight:700;text-align:center}
.chbigwrap{position:fixed;inset:0;z-index:9000;background:rgba(20,16,40,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.chbg{background:#1f1b33;color:#fff;border-radius:28px;padding:14px;width:min(94vw,420px)}
.chbt{display:flex;justify-content:space-between;align-items:center}.chbt button{width:44px;height:40px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;font-size:18px}.chbt span{width:44px}.chbt [data-more]{font-size:22px;line-height:1}
.chbi{position:relative;margin:12px 0}.chbf{display:block;border:8px solid #c99a3b;border-radius:6px;aspect-ratio:1;background:#fff;cursor:zoom-in}.chbf img{width:100%;height:100%;object-fit:contain}
.chbi .nav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:0;background:#0007;color:#fff;font-size:22px;z-index:2}.chbi .nav.l{left:-8px}.chbi .nav.r{right:-8px}.chbi .nav:disabled{opacity:.25}
.chbg h2{margin:4px 0 0;font-size:26px}.chby{color:#c9c5e6;margin:4px 0;cursor:pointer;display:flex;align-items:center;gap:4px;flex-wrap:wrap}.chby .av,.chby>span{width:22px!important;height:22px!important;font-size:12px;border-radius:50%}
.chvc{color:#ff5f8f;font-weight:900;font-size:20px;margin:6px 0}
.chvb{display:block;width:100%;border:0;border-radius:18px;background:#ff4f6e;color:#fff;font-weight:900;font-size:19px;padding:14px;text-align:center}.chvb.on{background:#2ecc71}.chvb.own{background:#ffffff1f;color:#c9c5e6;font-size:15px}
.chhint{text-align:center;color:#c9c5e6;font-weight:700;margin:10px 0 0}
.cwp{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.cwrib{border-radius:14px 14px 0 0;padding:4px 16px;font-weight:900;margin-bottom:-8px;z-index:1}.cwrib.r1{background:#ffd34d;color:#4a3500}.cwrib.r2{background:#d9dde6}.cwrib.r3{background:#e3a46b}
.cwfr{display:block;width:min(70vw,280px);aspect-ratio:1;border:8px solid #c99a3b;background:#fff}.cwfr img{width:100%;height:100%;object-fit:contain}
.cwp h2{margin:6px 0 0}.cwsave,.cwsell{width:100%;border:0;border-radius:18px;padding:14px;font-weight:900;font-size:18px}.cwsave{background:#3b5bfd;color:#fff}.cwsave:disabled{background:#e5e4ef;color:#9a96b4}.cwsave small{display:block;font-size:13px}
.cwsell{background:#1d1b2e;color:#ffd34d;display:flex;justify-content:center;align-items:center;gap:6px}.cwpop .mjbtns{display:none}
.cyw{text-align:center}.cypod{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:8px;margin-top:10px}
.cyc{display:flex;flex-direction:column;align-items:center;gap:2px}.cyf{display:block;width:100%;aspect-ratio:1;border:4px solid #aab1bf;border-radius:12px;overflow:hidden;background:#fff}.cyc.p1 .cyf{border-color:#ffc400}.cyc.p3 .cyf{border-color:#d08b4a}.cyf img{width:100%;height:100%;object-fit:contain}
.cyc b{font-size:13px}.cyc i{font-style:normal;width:100%;border-radius:12px 12px 0 0;color:#fff;font-size:20px;padding:10px 0}.cyc.p1 i{background:#ffb300;padding:22px 0}.cyc.p2 i{background:#aab1bf;padding:14px 0}.cyc.p3 i{background:#d08b4a}
#exChalStrip{display:flex;justify-content:space-between;background:linear-gradient(90deg,#ff8a3d,#ff5f8f);color:#fff;border-radius:16px;padding:9px 14px;font-weight:900;margin-bottom:6px;gap:10px;align-items:center;font-size:15px;line-height:1.3}#exChalStrip [data-chleft]{white-space:nowrap;flex:none}#exChalStrip[hidden]{display:none}
.ltsave.chal{background:linear-gradient(90deg,#ff8a3d,#ff5f8f)}
`;document.head.appendChild(css);
// Feed and Alerts know these kinds
setInterval(()=>{if(D.me){if(dayId()!==curId)watch();render()}},60000);
let started='';function start(){if(!D.me||started===D.me)return;started=D.me;watch()}
setInterval(start,1000);
export function init(){}
