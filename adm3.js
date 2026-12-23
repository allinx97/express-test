/* Express your art 2.0 · new Admin tools
   (Admin - home, Admin home - 4 groups, content group, game settings group, inbox, players, read their chats, delete accounts,
    daily challenge, change theme, new themes automatically, feed posts, bad words, version and update, anti-cheat limits) */
import {BAD_WORDS} from './words.js';
const X=window.DGX,D=X.D;
const {tx,fmt,E,popup,page,closeMj,adminLog}=X;
const {esc,r,get,set,update,remove,push,onValue,serverTimestamp,$}=D;
const KW=3*3600e3,dayId=t=>new Date((t||D.now())+KW).toISOString().slice(0,10),dayStart=id=>Date.parse(id+'T00:00:00Z')-KW;
const ago=t=>{const s=Math.max(0,(D.now()-(+t||0))/1000);return s<60?tx('now','الحين'):s<3600?Math.floor(s/60)+' '+tx('min','د'):s<86400?Math.floor(s/3600)+' '+tx('h','س'):s<172800?tx('yesterday','أمس'):Math.floor(s/86400)+' '+tx('days','أيام')};
const isAr=w=>/[\u0600-\u06ff]/.test(w);
const thN=t=>t?(D.ui==='ar'?t.ar||t.en:t.en):'';
const wk=()=>{const d=new Date(D.now()+KW);const day=(d.getUTCDay()+1)%7;return dayId(D.now()-day*864e5)}; // week starts Saturday (Kuwait)
X.cheatWeek=wk;
// no farming: between the same two players, only the first N sales each week give XP (N = Anti-cheat limits). Each sale is counted once, on the phone that completes it.
X.farmXp=async(other,oname,xp)=>{if(!D.me||!other||other===D.me||D.isAdmin)return xp;const [a,b]=[D.me,other].sort(),k=`cheat/${wk()}/farm/${a}_${b}`;let before=0;
  try{const t=await D.runTransaction(r(k),cur=>{cur=cur||{a,b,n:0};cur.n=(cur.n|0)+1;cur[a===D.me?'an':'bn']=D.n15(D.acct.name);if(oname)cur[a===D.me?'bn':'an']=D.n15(oname);return cur});before=((t.snapshot&&t.snapshot.val())||{}).n-1;
    update(r(`cheat/${wk()}`),{at:D.now()}).catch(()=>{})}catch(e){return xp}
  if(before>=E('farmSales')){D.toast(tx('No XP: you two already traded a lot this week.','بدون XP: إنتوا بايعين لبعض واجد هالأسبوع.'));return 0}return xp};
// guessing too fast: counted for the Admin's list
let fastN=0,fastT=0;X.noteFast=()=>{if(!D.me||D.isAdmin)return;fastN++;if(D.now()-fastT<10000)return;fastT=D.now();const n=fastN;fastN=0;
  D.runTransaction(r(`cheat/${wk()}/fast/${D.me}`),cur=>({name:D.n15(D.acct.name),n:((cur||{}).n|0)+n})).then(()=>update(r(`cheat/${wk()}`),{at:D.now()})).catch(()=>{})};

/* ---------- small helpers ---------- */
function apage(id,title,html){ // the new admin page look: ← and a big title
  const el=page(id,title,`<div class="adhd"><button class="adbk" data-adbk aria-label="${esc(tx('Back','رجوع'))}">←</button><b>${esc(title)}</b></div>${html}`);
  el.classList.add('admpg');el.querySelector('[data-adbk]').onclick=()=>{const b=el.querySelector('[data-mjback]');if(b)b.click()};return el}
const seen=()=>X.S.admSeen||{};
async function markSeen(k){try{await update(r(`users/${D.me}/admSeen`),{[k]:D.now()})}catch(e){}}
let LIVE={rp:{},sg:{},cheat:{},feed:{}};
const newRp=()=>Object.values(LIVE.rp).filter(x=>x&&(+x.at||0)>(+seen().rp||0)).length;
const newSg=()=>Object.values(LIVE.sg).filter(x=>x&&!x.reply&&(+x.at||0)>(+seen().sg||0)).length;
const needN=()=>newRp()+newSg();
const feedRep=()=>{const c={},byPid={};for(const [k,f] of Object.entries(LIVE.feed))if(f&&f.pid)(byPid[f.pid]=byPid[f.pid]||[]).push(k);
  for(const x of Object.values(LIVE.rp)){if(!x)continue;if(x.feed&&LIVE.feed[x.feed])c[x.feed]=(c[x.feed]||0)+1;else if(x.post&&byPid[x.post])for(const k of byPid[x.post])c[k]=(c[k]||0)+1}return c};
function cheatList(){const w=LIVE.cheat[wk()]||{},L=[];
  for(const [k,v] of Object.entries(w.farm||{}))if(v&&(v.n|0)>=E('farmSales'))L.push({t:'farm',a:v.a,an:v.an,b:v.b,bn:v.bn,n:v.n|0});
  for(const [u,v] of Object.entries(w.fast||{}))if(v&&(v.n|0)>=10)L.push({t:'fast',a:u,an:v.name,n:v.n|0});
  return L.sort((x,y)=>y.n-x.n)}
const toCheck=()=>cheatList().filter(c=>(+(seen().ch||0))<(+((LIVE.cheat[wk()]||{}).at)||0)||!seen().ch).length;

/* ---------- 🛡️ Admin home ---------- */
async function openHome(){
  const t0=dayStart(dayId());let on={},us={},ent={};
  try{[on,us,ent]=(await Promise.all([get(r('online')),get(r('users')),get(r('chal/ent/'+dayId()))])).map(s=>s.val()||{})}catch(e){}
  const all=Object.entries(us).filter(([id,v])=>D.okId(id)&&v&&v.name&&id!==D.me);
  const st=[[Object.keys(on).filter(id=>id!==D.me).length,tx('online now','متصل الحين')],[all.length,tx('players','لاعب')],[all.filter(([,v])=>(+v.createdAt||0)>=t0).length,tx('new today','جديد اليوم')],[Object.keys(ent).length,tx('challenge entries','رسمة بالتحدي')]];
  const nr=newRp(),ns=newSg();
  const G=[['pl','👥',tx('Players','اللاعبين'),tx('Find a player · mute, ban, gift, set level · their chats','دوّر لاعب · كتم، حظر، هدية، مستوى · محادثاته')],
    ['in','📥',tx('Inbox','البريد'),tx('Reports · suggestions · replies','البلاغات · الاقتراحات · الردود')],
    ['ct','🎨',tx('Content','المحتوى'),tx('Daily challenge · Feed posts · Museum · My wall · Words · Bad words','التحدي اليومي · الأخبار · المتحف · جداري · الكلمات · الكلمات الممنوعة')],
    ['gs','⚙️',tx('Game settings','إعدادات اللعبة'),tx('Economy · Anti-cheat limits · Events · Version & update · Log','الاقتصاد · حدود الغش · المناسبات · الإصدار والتحديث · السجل')]];
  const h=`<div class="adst">${st.map(([n,l])=>`<div><b>${fmt(n)}</b><small>${esc(l)}</small></div>`).join('')}</div>
    <div class="adsec">⚠️ ${esc(tx('NEEDS YOU','يبيك'))}</div>
    <div class="adneed${nr||ns?' on':''}" data-n="${nr+ns}"><button data-go="rp"><span>🚩 ${esc(tx('New reports','بلاغات جديدة'))}</span>${nr?`<i>${nr}</i>`:`<em>${esc(tx('all clear','ما في شي'))}</em>`}</button><button data-go="sg"><span>💡 ${esc(tx('New suggestions','اقتراحات جديدة'))}</span>${ns?`<i>${ns}</i>`:`<em>${esc(tx('all clear','ما في شي'))}</em>`}</button></div>
    <div class="adsec">⚡ ${esc(tx('QUICK','سريع'))}</div>
    <div class="adq"><button data-q="ann"><span>📢</span>${esc(tx('Message everyone','رسالة للكل'))}</button><button data-q="gift"><span>🎁</span>${esc(tx('Gift everyone','هدية للكل'))}</button><button data-q="th"><span>🔥</span>${esc(tx('Change theme','غيّر الموضوع'))}</button></div>
    <div class="adsec">${esc(tx('EVERYTHING ELSE · 4 groups','كل شي ثاني · ٤ أقسام'))}</div>
    <div class="adg">${G.map(([k,i,n,s])=>`<button data-g="${k}"><b>${i} ${esc(n)}</b><small>${esc(s)}</small></button>`).join('')}</div>`;
  const el=apage('admHome','🛡️ '+tx('Admin','الأدمن'),h);
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>openInbox(b.dataset.go));
  el.querySelector('[data-q="ann"]').onclick=()=>X.adm.openAnn();el.querySelector('[data-q="gift"]').onclick=()=>X.adm.openGiftAll();el.querySelector('[data-q="th"]').onclick=()=>changeTheme();
  el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>({pl:()=>openPlayers(),in:()=>openInbox('rp'),ct:openContent,gs:openGameSet})[b.dataset.g]());
}
X.openAdmin=openHome;

/* ---------- groups ---------- */
function listRows(rows){return `<div class="adlist">${rows.map(([k,i,bg,n,s,badge,bc])=>`<button data-row="${k}"><span class="adi" style="background:${bg}">${i}</span><span class="adt"><b>${esc(n)}</b><small>${esc(s)}</small></span>${badge?`<i class="adbg" style="background:${bc||'#ff4f6e'}">${esc(badge)}</i>`:''}<span class="adar">›</span></button>`).join('')}</div>`}
function openContent(){
  const t=X.chalToday?X.chalToday().theme:null,fr=Object.keys(feedRep()).length;
  const el=apage('admCt','🎨 '+tx('Content','المحتوى'),listRows([
    ['ch','🔥','#ffe9d6',tx('Daily challenge','التحدي اليومي'),(t?tx('Today:','اليوم:')+' '+(t.e||'')+' '+thN(t)+' · ':'')+tx('themes list','قائمة المواضيع')],
    ['fd','📰','#e1e6ff',tx('Feed posts','الأخبار'),tx('Remove posts','احذف منشورات'),fr?fr+' '+tx('reported','مبلّغ عنه'):''],
    ['mu','🏛️','#fff3c4',tx('Museum tools','أدوات المتحف'),tx('Remove a painting · undo a sale · fix a forgery','احذف لوحة · رجّع بيعة · صلّح تزوير')],
    ['wa','⭐','#fff6cc',tx('My wall','جداري'),tx('Paintings you feature on your profile','لوحات تعرضها في ملفك')],
    ['wo','🔤','#e3f6e8',tx('Words','الكلمات'),tx('The guessing words · English|Arabic','كلمات التخمين · English|عربي')],
    ['bw','🚫','#ffe1e6',tx('Bad words','الكلمات الممنوعة'),tx('Blocked words · English + Arabic','كلمات ممنوعة · إنجليزي + عربي')]]));
  el.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>({ch:openChal,fd:openFeedAdm,mu:X.adm.openMuseTools,wa:X.adm.openWall,wo:X.adm.openWords,bw:openBad})[b.dataset.row]());
}
async function openGameSet(){
  let ev={},ver={};try{[ev,ver]=(await Promise.all([get(r('config/events')),get(r('config/version'))])).map(s=>s.val()||{})}catch(e){}
  const evOn=Object.entries(ev).filter(([k,v])=>v&&(v===true||v.on)).map(([k])=>k);
  const n=cheatList().length;
  const el=apage('admGs','⚙️ '+tx('Game settings','إعدادات اللعبة'),listRows([
    ['eco','💰','#fff3c4',tx('Economy','الاقتصاد'),tx('Prices, rewards, fees, limits','الأسعار، الجوائز، الرسوم، الحدود')],
    ['ac','🛑','#ffe1e6',tx('Anti-cheat limits','حدود الغش'),tx('Guess speed · sales between 2 players','سرعة التخمين · البيع بين لاعبين'),n?n+' '+tx('to check','للمراجعة'):'','#ff8a3d'],
    ['ev','🌙','#ece8ff',tx('Events','المناسبات'),tx('Ramadan · Eid shop items','رمضان · أغراض العيد'),evOn.length?evOn.map(k=>k[0].toUpperCase()+k.slice(1)).join(', ')+' '+tx('on','شغّال'):'','#2ecc71'],
    ['ver','✨','#e1e6ff',tx('Version & update','الإصدار والتحديث'),tx('Live:','الحالي:')+' '+(ver.num||X.APP_VER)+' · '+tx('tell everyone to update','قول للكل يحدّثون')],
    ['log','📜','#eceaf3',tx('Log','السجل'),tx('Everything the Admin did, with time','كل شي سواه الأدمن، مع الوقت')]]));
  el.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>({eco:X.adm.openEco,ac:openCheat,ev:X.adm.openEvents,ver:openVer,log:X.adm.openLog})[b.dataset.row]());
}

/* ---------- 📥 Inbox ---------- */
let inTab='rp';
const RS={bad:tx('Bad words in chat','كلام سيء'),insult:tx('Bad words or insults','كلام سيء أو إهانة'),cheat:tx('Cheating','غش'),drawing:tx('Not appropriate','غير لائق'),name:tx('Bad drawing or name','رسمة أو اسم سيء'),spam:tx('Spam','إزعاج'),other:tx('Something else','شي ثاني')};
async function openInbox(tab){
  if(tab)inTab=tab;const s0=seen();await markSeen(inTab);
  const R=Object.entries(LIVE.rp).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0)),S=Object.entries(LIVE.sg).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0));
  const isNew=(x,k)=>(+x.at||0)>(+s0[k]||0);
  const rep=([k,x])=>{const nw=isNew(x,'rp');const art=x.post||x.pid,an=D.n15(x.aboutName||'?');
    return `<div class="adc${nw?' nw':''}"><div class="adch"><b>${esc(D.n15(x.fromName||'?'))} → ${esc(an)}</b><small>${esc(ago(x.at))}${nw?' · '+esc(tx('new','جديد')):''}</small></div>
      <span class="adrs">${esc(RS[x.reason]||x.reason||RS.other)}</span>
      <div class="adcb">${/^data:image\//.test(x.img||'')?`<img class="adth gd" alt="" data-big src="${esc(x.img)}">`:''}${x.word?`<p>${esc(tx('Drawing in a game:','رسمة في لعبة:'))} <b>${esc(x.word)}</b></p>`:''}${art?`<img class="adth" alt="" data-rimg="${esc(art)}">`:''}${x.text?`<p>"${esc(x.text)}"</p>`:''}</div>
      <div class="adbtns"><button data-op="${esc(x.about)}" data-n="${esc(x.aboutName||'')}">👤 ${esc(tx('Open','افتح'))} ${esc(an)}</button>
      ${art?`<button data-sp="${esc(art)}">🖼️ ${esc(tx('See painting','شوف اللوحة'))}</button><button class="rd" data-rmp="${esc(art)}" data-k="${esc(k)}">🗑️ ${esc(tx('Remove painting','احذف اللوحة'))}</button>`:''}
      ${x.feed?`<button class="rd" data-rmf="${esc(x.feed)}" data-k="${esc(k)}">🗑️ ${esc(tx('Remove post','احذف المنشور'))}</button>`:''}
      ${x.cid||/bad|insult/.test(x.reason||'')?`<button data-rc="${esc(x.about)}" data-n="${esc(x.aboutName||'')}">👀 ${esc(tx('Read his chats','اقرأ محادثاته'))}</button><button data-mu="${esc(x.about)}" data-n="${esc(x.aboutName||'')}">🔇 ${esc(tx('Mute','اكتم'))}</button>`:''}
      <button class="ok" data-done="${esc(k)}">✓ ${esc(tx('Done','تم'))}</button></div></div>`};
  const sug=([k,x])=>{const nw=isNew(x,'sg')&&!x.reply;
    return `<div class="adc${nw?' nw':''}"><div class="adch"><b>${esc(D.n15(x.fromName||'?'))}</b><small>${esc(ago(x.at))}${x.reply?' · ✓ '+esc(tx('replied','رديت')):nw?' · '+esc(tx('new','جديد')):''}</small></div>
      <p>"${esc(x.text||'')}"</p>${x.reply?`<p class="adrep">↪ ${esc(tx('You:','إنت:'))} "${esc(x.reply)}"</p>`:`<div class="adbtns"><button class="pri" data-rep="${esc(k)}" data-u="${esc(x.from)}">↩️ ${esc(tx('Reply','رد'))}</button><button class="rd" data-dels="${esc(k)}">🗑️ ${esc(tx('Delete','احذف'))}</button></div>`}</div>`};
  const nr=R.filter(([,x])=>isNew(x,'rp')).length,ns=S.filter(([,x])=>isNew(x,'sg')&&!x.reply).length;
  const h=`<div class="adtabs"><button data-it="rp" class="${inTab==='rp'?'on':''}">🚩 ${esc(tx('Reports','البلاغات'))}${nr?`<i>${nr}</i>`:''}</button><button data-it="sg" class="${inTab==='sg'?'on':''}">💡 ${esc(tx('Suggestions','الاقتراحات'))}${ns?`<i>${ns}</i>`:''}</button></div>
    ${inTab==='rp'?(R.map(rep).join('')||`<p class="adnone">${esc(tx('No reports. 🎉','ما في بلاغات. 🎉'))}</p>`):(S.map(sug).join('')||`<p class="adnone">${esc(tx('No suggestions yet.','ما في اقتراحات.'))}</p>`)}`;
  const el=apage('admIn3','📥 '+tx('Inbox','البريد'),h);
  el.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>openInbox(b.dataset.it));
  el.querySelectorAll('[data-rimg]').forEach(async i=>{try{const p=(await get(r('posts/'+i.dataset.rimg))).val();if(p&&p.img)i.src=p.img;else i.replaceWith(Object.assign(document.createElement('span'),{className:'adth',textContent:'🕳️'}))}catch(e){}});
  el.querySelectorAll('[data-big]').forEach(i=>i.onclick=()=>popup(`<img alt="" src="${esc(i.getAttribute('src'))}" style="width:100%;border-radius:16px;background:#fff">`,[{t:tx('Close','سكّر')}]));
  el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>D.openProfile(b.dataset.op,b.dataset.n));
  el.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>X.openPainting(b.dataset.sp));
  el.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>readChats(b.dataset.rc,b.dataset.n));
  el.querySelectorAll('[data-mu]').forEach(b=>b.onclick=()=>X.adm.modSet(b.dataset.mu,b.dataset.n,'mute',false));
  el.querySelectorAll('[data-done]').forEach(b=>b.onclick=async()=>{await remove(r('reports/'+b.dataset.done)).catch(D.wErr);adminLog('report done',{});openInbox()});
  el.querySelectorAll('[data-rmp]').forEach(b=>b.onclick=()=>popup(`<h2>🗑️ ${esc(tx('Remove this painting for good?','تحذف هاللوحة للأبد؟'))}</h2><p class="mjsub">${esc(tx('It disappears from the Museum, Showrooms and Favorites.','تختفي من المتحف والمعارض والمفضلة.'))}</p>`,
    [{t:tx('Remove','احذف'),danger:1,fn:async()=>{const pid=b.dataset.rmp;try{const p=(await get(r('posts/'+pid))).val()||{};await update(D.ref(D.db),{[`posts/${pid}`]:null,[`bids/${pid}`]:null,...(p.own?{[`drafts/${p.own}/${pid}`]:null}:{}),[`reports/${b.dataset.k}`]:null});adminLog('remove painting',{name:p.word||''});openInbox()}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]));
  el.querySelectorAll('[data-rmf]').forEach(b=>b.onclick=()=>removePost(b.dataset.rmf,LIVE.feed[b.dataset.rmf],()=>{remove(r('reports/'+b.dataset.k)).catch(()=>{});openInbox()}));
  el.querySelectorAll('[data-dels]').forEach(b=>b.onclick=()=>popup(`<h2>${esc(tx('Delete this suggestion?','تحذف هالاقتراح؟'))}</h2>`,[{t:tx('Delete','احذف'),danger:1,fn:async()=>{await remove(r('suggestions/'+b.dataset.dels)).catch(D.wErr);openInbox()}},{t:tx('Cancel','إلغاء')}]));
  el.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{
    const {el:w,close}=popup(`<h2>↩️ ${esc(tx('Reply','رد'))}</h2><textarea class="mjinput" data-t maxlength="300" style="min-height:100px"></textarea>`,[]);
    const bt=document.createElement('div');bt.className='adbtns';bt.innerHTML=`<button data-x>${esc(tx('Cancel','إلغاء'))}</button><button class="pri" data-s>${esc(tx('Send','أرسل'))}</button>`;w.querySelector('.mjpop').appendChild(bt);
    bt.querySelector('[data-x]').onclick=close;
    bt.querySelector('[data-s]').onclick=async()=>{const v=w.querySelector('[data-t]').value.trim().slice(0,300);if(!v)return;close();const u=b.dataset.u,k=push(r('notifs/'+u)).key;
      try{await update(D.ref(D.db),{[`suggestions/${b.dataset.rep}/reply`]:v,[`suggestions/${b.dataset.rep}/repliedAt`]:serverTimestamp(),[`notifs/${u}/${k}`]:{type:'reply',from:D.me,fromName:'Admin',text:v.slice(0,60),at:serverTimestamp()}});adminLog('reply',{});openInbox()}catch(err){D.wErr(err)}}});
}
X.openAdminInbox=openInbox;

/* ---------- 👥 Players ---------- */
let plTab='on',plSel=null;
async function openPlayers(){
  let us={},on={};try{[us,on]=(await Promise.all([get(r('users')),get(r('online'))])).map(s=>s.val()||{})}catch(e){}
  const all=Object.entries(us).filter(([id,v])=>D.okId(id)&&v&&v.name&&id!==D.me);
  const isOn=id=>!!on[id],cnt={on:all.filter(([id])=>isOn(id)).length,off:all.filter(([id])=>!isOn(id)).length,all:all.length};
  let list=all.filter(([id])=>plTab==='all'||(plTab==='on'?isOn(id):!isOn(id)));
  list.sort((a,b)=>isOn(a[0])!==isOn(b[0])?(isOn(a[0])?-1:1):plTab==='off'?(+b[1].seen||+b[1].createdAt||0)-(+a[1].seen||+a[1].createdAt||0):(b[1].xp|0)-(a[1].xp|0));
  const where=id=>{const o=on[id]||{};return o.room?tx('in a game now','في لعبة الحين'):o.act==='draw'?tx('drawing','يرسم'):o.act==='muse'?tx('in the Museum','في المتحف'):tx('main menu','القائمة')};
  const h=`<input class="adsearch" data-q placeholder="🔍 ${esc(tx('Search players','دوّر لاعبين'))}">
    <div class="adtabs t3">${[['on','🟢 '+tx('Online','متصل')],['off',tx('Offline','غير متصل')],['all',tx('All','الكل')]].map(([k,n])=>`<button data-pt="${k}" class="${plTab===k?'on':''}">${esc(n)} ${cnt[k]}</button>`).join('')}</div>
    <div class="adselbar">${plSel?`<button class="dk" data-selx>✕ ${esc(tx('Cancel','إلغاء'))}</button>`:`<button class="dk" data-sel>✓ ${esc(tx('Select','تحديد'))}</button>`}</div>
    <div data-pl></div>${plSel?`<button class="addel" data-delsel>🗑️ ${esc(tx('Delete','احذف'))} <span data-seln>${plSel.size}</span> ${esc(tx('accounts','حسابات'))}</button>`:''}`;
  const el=apage('admPl3','👥 '+tx('Players','اللاعبين'),h);
  const row=([id,v])=>`<button class="adpl" data-pc="${esc(id)}" data-n="${esc(v.name)}">${plSel?`<span class="adck${plSel.has(id)?' on':''}">✓</span>`:''}<span class="adav">${D.avFor(id,v.name)}${isOn(id)?'<i class="ond"></i>':''}</span><span class="adt"><b>${esc(D.n15(v.name))}</b><small>${esc(tx('Lv','مستوى'))} ${D.levelOf(v.xp|0)} · ${esc(isOn(id)?where(id):tx('last seen','آخر ظهور')+' '+ago(+v.seen||+v.createdAt||0))}</small></span></button>`;
  const box=el.querySelector('[data-pl]');
  const draw=q=>{const L=q?list.filter(([,v])=>String(v.lower||v.name).toLowerCase().includes(q)):list;box.innerHTML=L.slice(0,300).map(row).join('')||`<p class="adnone">${esc(tx('Nobody here.','ما في أحد.'))}</p>`;
    box.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{const id=b.dataset.pc;if(plSel){plSel.has(id)?plSel.delete(id):plSel.add(id);b.querySelector('.adck').classList.toggle('on',plSel.has(id));const n=el.querySelector('[data-seln]');if(n)n.textContent=plSel.size;return}playerCard(id,b.dataset.n,us[id],on[id])})};
  draw('');el.querySelector('[data-q]').oninput=e=>draw(e.target.value.trim().toLowerCase());
  el.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{plTab=b.dataset.pt;openPlayers()});
  const s1=el.querySelector('[data-sel]');if(s1)s1.onclick=()=>{plSel=new Set();openPlayers()};
  const s2=el.querySelector('[data-selx]');if(s2)s2.onclick=()=>{plSel=null;openPlayers()};
  const s3=el.querySelector('[data-delsel]');if(s3)s3.onclick=()=>{if(!plSel.size)return;const ids=[...plSel];deleteAccounts(ids.map(id=>[id,(us[id]||{}).name||'?']),()=>{plSel=null;openPlayers()})};
}
X.openAdminPlayers=openPlayers;
async function playerCard(id,name,v,o){
  if(!v){try{v=(await get(r('users/'+id))).val()||{}}catch(e){v={}}}
  if(o===undefined){try{o=(await get(r('online/'+id))).val()}catch(e){}}
  const joined=v.createdAt?new Date(+v.createdAt).toLocaleDateString(D.ui==='ar'?'ar-KW-u-nu-latn':'en-GB',{day:'numeric',month:'short'}):'';
  const {el,close}=popup(`<div class="adpc"><span class="adav big">${D.avFor(id,name)}</span><div><b>${esc(D.n15(name))}</b><small>${esc(tx('Lv','مستوى'))} ${D.levelOf(v.xp|0)}${joined?' · '+esc(tx('joined','سجّل'))+' '+esc(joined):''} · ${o?'🟢 '+esc(tx('online','متصل')):'⚪ '+esc(tx('offline','غير متصل'))}</small></div></div>
    <div class="adpacts"><button data-a="prof">👤 ${esc(tx('View profile','شوف الملف'))}</button><button data-a="msg">💬 ${esc(tx('Message','رسالة'))}</button><button data-a="chats">👀 ${esc(tx('Read their chats','اقرأ محادثاته'))}</button><button data-a="gift">🎁 ${esc(tx('Gift','هدية'))}</button><button data-a="lv">⬆️ ${esc(tx('Set level','حدد المستوى'))}</button><button data-a="mod">🔇 ${esc(tx('Mute / ban','كتم / حظر'))}</button><button class="del" data-a="del">🗑️ ${esc(tx('Delete account','احذف الحساب'))}</button></div>`,[],{sheet:1,cls:'adpcpop'});
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{close();({prof:()=>D.openProfile(id,name),msg:()=>D.openDm(id,name),chats:()=>readChats(id,name),gift:()=>X.openGift(id,name),lv:()=>X.adm.setLevel(id,name,v),
    mod:()=>modPick(id,name),del:()=>deleteAccounts([[id,name]],()=>{if($('admPl3')&&!$('admPl3').hidden)openPlayers()})})[b.dataset.a]()});
}
X.adminPlayerCard=playerCard;
async function modPick(id,name){
  const m=(await get(r('mod/'+id))).val()||{},now=D.now();
  const {el,close}=popup(`<h2>🔇 ${esc(D.n15(name))}</h2><div class="adpacts">${m.mute>now?`<button data-k="unmute">🔊 ${esc(tx('Unmute','فك الكتم'))}</button>`:`<button data-k="mute">🔇 ${esc(tx('Mute','اكتم'))}</button>`}${m.ban>now?`<button data-k="unban">✅ ${esc(tx('Unban','فك الحظر'))}</button>`:`<button class="del" data-k="ban">⛔ ${esc(tx('Ban','احظر'))}</button>`}</div>`,[{t:tx('Close','إغلاق')}]);
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{close();const k=b.dataset.k;X.adm.modSet(id,name,k.replace('un',''),k.startsWith('un'))});
}
/* 👀 read their chats (read only; the player is not told) */
async function readChats(id,name){
  const uc=(await get(r('userChats/'+id))).val()||{};const C=Object.entries(uc).filter(([,x])=>x&&x.with).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0));adminLog('view chats',{who:name});
  const h=`<div class="adro">🔒 ${esc(tx(`Read only — ${D.n15(name)} is not told`,`قراءة فقط — ${D.n15(name)} ما يدري`))}</div>${C.map(([c,x])=>`<button class="adpl" data-c="${esc(c)}" data-w="${esc(x.with)}" data-wn="${esc(x.name||'')}"><span class="adav">${D.avFor(x.with,x.name||'?')}</span><span class="adt"><b>${esc(tx('with','مع'))} ${esc(D.n15(x.name||'?'))}</b><small>${x.last?'"'+esc(String(x.last).slice(0,60))+'"':''}</small></span><em class="adtm">${esc(ago(x.at))}</em></button>`).join('')||`<p class="adnone">${esc(tx('No private chats.','ما عنده محادثات خاصة.'))}</p>`}`;
  const el=apage('admChats','👀 '+tx(`${D.n15(name)}'s chats`,`محادثات ${D.n15(name)}`)+' · '+C.length,h);
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>readOne(b.dataset.c,id,name,b.dataset.w,b.dataset.wn));
}
X.adminReadChats=readChats;
async function readOne(c,a,an,b,bn){
  const m=(await get(r(`dms/${c}/msgs`))).val()||{};const L=Object.keys(m).sort().map(k=>m[k]).filter(Boolean);
  const h=`<div class="adro">🔒 ${esc(tx('Read only','قراءة فقط'))}</div><div class="adchat">${L.map(x=>`<div class="adm ${x.uid===a?'me':''}"><small>${esc(D.n15(x.uid===a?an:bn))}</small><span>${esc(x.text||'')}</span></div>`).join('')||`<p class="adnone">${esc(tx('No messages.','ما في رسائل.'))}</p>`}<div class="adnotype">${esc(tx("Read only · you can't type here","قراءة فقط · ما تقدر تكتب هني"))}</div></div>`;
  const el=apage('admChat1',D.n15(an)+' ↔ '+D.n15(bn),h);const ch=el.querySelector('.adchat');setTimeout(()=>{el.scrollTop=el.scrollHeight;if(el.firstElementChild)el.firstElementChild.scrollTop=1e9},50);
}
/* 🗑️ delete accounts */
function deleteAccounts(L,after){
  const n=L.length;
  const {el,close}=popup(`<h2>${esc(n===1?tx(`Delete ${D.n15(L[0][1])}'s account for good?`,`تحذف حساب ${D.n15(L[0][1])} للأبد؟`):tx(`Delete ${n} accounts for good?`,`تحذف ${n} حسابات للأبد؟`))}</h2>
    <ul class="adul"><li>${esc(tx('Profile, level, coins, supplies, items','الملف، المستوى، العملات، الأدوات، الأغراض'))}</li><li>${esc(tx('Their paintings, Feed posts, follows, chats','لوحاتهم، منشوراتهم، المتابعات، المحادثات'))}</li></ul>
    <p class="adgood">✓ ${esc(tx('Paintings they already sold stay with the buyers.','اللوحات اللي باعوها تبقى عند اللي شروها.'))}</p>
    <input class="mjinput addelin" data-del placeholder="${esc(tx('Type DELETE to confirm','اكتب DELETE للتأكيد'))}" autocomplete="off">
    <p class="mjsub">${esc(tx('Their login (email and password) can only be removed on the Firebase website: Authentication → Users.','تسجيل الدخول (الإيميل والباسوورد) ينشال بس من موقع Firebase: Authentication → Users.'))}</p>
    <div class="adbtns two"><button data-x>${esc(tx('Cancel','إلغاء'))}</button><button class="rdf" data-go disabled>${esc(tx('Delete','احذف'))}</button></div>`,[],{cls:'addelpop'});
  const go=el.querySelector('[data-go]');el.querySelector('[data-del]').oninput=e=>{go.disabled=e.target.value.trim().toUpperCase()!=='DELETE'};
  el.querySelector('[data-x]').onclick=close;
  go.onclick=async()=>{go.disabled=true;go.textContent='…';
    try{for(const [id,name] of L)await wipe(id,name);close();D.toast('🗑️ '+(n===1?tx('Account deleted','انحذف الحساب'):tx(`${n} accounts deleted`,`انحذفت ${n} حسابات`)));if(after)after()}catch(e){D.wErr(e);close()}};
}
async function wipe(id,name){
  const g=p=>get(r(p)).then(s=>s.val()||{}).catch(()=>({}));
  const [u,fr,fo,uc,dr,feed]=await Promise.all([g('users/'+id),g('followers/'+id),g('follows/'+id),g('userChats/'+id),g('drafts/'+id),g('feed')]);
  const o={};
  for(const k of ['users','followers','follows','userChats','drafts','art','notifs','friends','blocks','gifts','avatars','online','invites','friendReq','mod'])o[`${k}/${id}`]=null;
  for(const f of Object.keys(fr))o[`follows/${f}/${id}`]=null;for(const f of Object.keys(fo))o[`followers/${f}/${id}`]=null;
  for(const [c,x] of Object.entries(uc)){o[`dms/${c}`]=null;if(x&&x.with)o[`userChats/${x.with}/${c}`]=null}
  let owned={};try{owned=(await get(D.query(r('posts'),D.orderByChild('own'),D.equalTo(id)))).val()||{}}catch(e){}
  for(const pid of new Set([...Object.keys(dr),...Object.keys(owned).filter(k=>owned[k]&&owned[k].own===id)])){o[`posts/${pid}`]=null;o[`bids/${pid}`]=null} // paintings they still own; sold ones belong to the buyers now
  for(const [k,x] of Object.entries(feed))if(x&&(x.by===id||x.u===id))o[`feed/${k}`]=null;
  const nm=u.lower||String(u.name||'').toLowerCase();if(nm)o[`names/${nm}`]=null;
  await update(D.ref(D.db),o);adminLog('delete account',{who:name});
}

/* ---------- 🔥 Daily challenge ---------- */
let thMore=false;
async function openChal(){
  const id=dayId(),t=X.chalToday?X.chalToday().theme:{};let ent={},vot={},list=null,skip={};
  try{[ent,vot]=(await Promise.all([get(r('chal/ent/'+id)),get(r('chal/votes/'+id))])).map(s=>s.val()||{});list=(await get(r('config/themes'))).val();skip=(await get(r('config/themeSkip'))).val()||{}}catch(e){}
  const L=list?Object.keys(list).sort().map(k=>({...list[k],k})):X.chalBuilt().map((x,i)=>({...x,k:'b'+String(i).padStart(3,'0')}));
  const used=new Set(X.chalUsed().map(X.chalSlug));used.add(X.chalSlug(t));
  const left=L.filter(x=>!used.has(X.chalSlug(x)));
  const up=X.chalQueue(3),when=i=>i===0?tx('tomorrow','بكرة'):tx(`in ${i+1} days`,`بعد ${i+1} أيام`);
  const shown=thMore?left:left.slice(0,5);
  const h=`<div class="adsec">${esc(tx('TODAY','اليوم'))}</div>
    <div class="adtd"><small>${esc(tx('Theme','الموضوع'))} · ${Object.keys(ent).length} ${esc(tx('entries','رسمة'))} · ${Object.keys(vot).length} ${esc(tx('votes','صوت'))}</small><b>${esc(t.e||'')} ${esc(t.en||'')} · ${esc(t.ar||'')}</b><small>⏱️ ${esc(tx('Ends 12:00 am Kuwait time','ينتهي ١٢:٠٠ بالليل بتوقيت الكويت'))}</small></div>
    <div class="adbtns two"><button class="dk" data-chg>✏️ ${esc(tx('Change theme','غيّر الموضوع'))}</button><button data-see>👀 ${esc(tx('See entries','شوف الرسمات'))}</button></div>
    <div class="adsec">${esc(tx('COMING UP · the game picks these in order','الجاي · اللعبة تختارهم بالترتيب'))}</div>
    <div class="adup">${up.map((x,i)=>`<div><span>${esc(x.e||'')} <b>${esc(x.en)}</b> · ${esc(x.ar||'')}</span>${x.auto?`<i class="adauto">✨ auto</i>`:''}<small>${esc(when(i))}</small></div>`).join('')}</div>
    <div class="adsec">${esc(tx('THEME LIST','قائمة المواضيع'))} · ${left.length} ${esc(tx('themes · tap ✕ to remove','موضوع · اضغط ✕ للحذف'))}</div>
    <div class="adchips">${shown.map(x=>`<span class="adchip">${esc(x.e||'')} ${esc(thN(x))}<button data-rmt="${esc(x.k)}" aria-label="${esc(tx('Remove','احذف'))}">✕</button></span>`).join('')}${!thMore&&left.length>5?`<button class="adchip more" data-more>⋯ ${left.length-5} ${esc(tx('more','غيرهم'))}</button>`:''}</div>
    <textarea class="adadd" data-add placeholder="➕ ${esc(tx('Add themes, one per line: English|Arabic','أضف مواضيع، سطر لكل واحد: English|عربي'))}"></textarea><button class="pri adsave" data-addgo hidden>➕ ${esc(tx('Add them','أضفهم'))}</button>
    ${X.chalUsed().length?`<div class="adsec">${esc(tx('ALREADY DONE — never used again','انتهى — ما يتكرر'))}</div><div class="adchips">${X.chalUsed().slice(0,8).map(x=>`<span class="adchip done">${esc(x.e||'')} ${esc(thN(x))}</span>`).join('')}${X.chalUsed().length>8?`<span class="adchip done">⋯ ${X.chalUsed().length-8} ${esc(tx('more','غيرهم'))}</span>`:''}</div>`:''}
    <p class="adfoot">${esc(tx('When your list is finished, the game adds new themes by itself (✨ auto) from a big built-in bank, never repeating one already done. You can ✕ any auto theme or add your own; yours always go first.','لما تخلص قائمتك، اللعبة تضيف مواضيع بنفسها (✨ auto) من بنك كبير، وما تكرر موضوع انلعب. تقدر تشيل أي موضوع تلقائي أو تضيف مواضيعك؛ مواضيعك دايم أول.'))}</p>`;
  const el=apage('admChal','🔥 '+tx('Daily challenge','التحدي اليومي'),h);
  el.querySelector('[data-chg]').onclick=()=>changeTheme();el.querySelector('[data-see]').onclick=()=>X.openChallenge();
  const mo=el.querySelector('[data-more]');if(mo)mo.onclick=()=>{thMore=true;openChal()};
  const seed=async()=>{if(list)return;const o={};L.forEach(x=>{o[x.k]={e:x.e||'',en:x.en,ar:x.ar||x.en}});await set(r('config/themes'),o)}; // first edit saves the starting list
  el.querySelectorAll('[data-rmt]').forEach(b=>b.onclick=async()=>{const k=b.dataset.rmt,x=L.find(y=>y.k===k);b.closest('.adchip').classList.add('gone');try{await seed();await remove(r('config/themes/'+k));adminLog('remove theme',{theme:x&&x.en});setTimeout(openChal,250)}catch(e){D.wErr(e)}});
  const ad=el.querySelector('[data-add]'),ag=el.querySelector('[data-addgo]');ad.oninput=()=>{ag.hidden=!ad.value.trim()};
  ag.onclick=async()=>{const lines=ad.value.split('\n').map(l=>l.trim()).filter(Boolean);if(!lines.length)return;
    try{await seed();const o={};let i=0;for(const l of lines){let [en,a]=l.split('|').map(x=>(x||'').trim());let e='';const m=en.match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u);if(m){e=m[1];en=en.slice(m[0].length)}if(!en)continue;
      o['u'+String(D.now()).padStart(15,'0')+String(i++).padStart(3,'0')]={e,en:D.maskBad(en).slice(0,40),ar:(a||en).slice(0,40)}}
      await update(r('config/themes'),o);adminLog('add themes',{n:Object.keys(o).length});D.toast('✓ '+Object.keys(o).length);openChal()}catch(e){D.wErr(e)}};
  el.querySelectorAll('.adup [data-auto]').forEach(()=>{});
}
// ✕ on an auto theme in Coming up
function changeTheme(){
  const id=dayId(),cur=X.chalToday?X.chalToday().theme:{};let pick=null;
  const L=(X.chalList?X.chalList():[]).filter(x=>X.chalSlug(x)!==X.chalSlug(cur)).slice(0,12);
  const {el,close}=popup(`<h2>${esc(tx("Change today's theme","غيّر موضوع اليوم"))}</h2><input class="mjinput adthin" data-th placeholder="${esc(tx('🚀 A rocket | صاروخ','🚀 A rocket | صاروخ'))}" autocomplete="off"><p class="mjsub">${esc(tx('Type a new one, or tap one from your list','اكتب موضوع جديد، أو اختر من قائمتك'))}</p>
    <div class="adchips sm">${L.map((x,i)=>`<button class="adchip" data-pk="${i}">${esc(x.e||'')} ${esc(thN(x))}</button>`).join('')}</div><div data-warn></div>
    <div class="adbtns two"><button data-x>${esc(tx('Cancel','إلغاء'))}</button><button class="rdf" data-go>${esc(tx('Change it','غيّرها'))}</button></div>`,[],{cls:'adthpop'});
  const inp=el.querySelector('[data-th]');
  get(r('chal/ent/'+id)).then(s=>{const n=Object.keys(s.val()||{}).length;if(n)el.querySelector('[data-warn]').innerHTML=`<div class="adwarn">⚠️ ${esc(tx(`${n} ${n===1?'player':'players'} already entered "${cur.en}". Their entries are removed and they get their supplies back.`,`${n} لاعب دخلوا "${cur.ar||cur.en}". رسماتهم بتنحذف وترجع لهم أدواتهم.`))}</div>`}).catch(()=>{});
  el.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{pick=L[+b.dataset.pk];inp.value=`${pick.e||''} ${pick.en} | ${pick.ar||''}`.trim();el.querySelectorAll('[data-pk]').forEach(x=>x.classList.toggle('on',x===b))});
  inp.oninput=()=>{pick=null};el.querySelector('[data-x]').onclick=close;
  el.querySelector('[data-go]').onclick=async()=>{let t=pick;if(!t){let [en,a]=inp.value.split('|').map(x=>(x||'').trim());if(!en){inp.focus();return}let e='';const m=en.match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u);if(m){e=m[1];en=en.slice(m[0].length)}t={e,en,ar:a||en}}
    close();
    try{const [es,vs]=await Promise.all([get(r('chal/ent/'+id)),get(r('chal/votes/'+id))]);const ent=es.val()||{},vot=vs.val()||{};
      const o={[`chal/days/${id}/theme`]:{e:t.e||'',en:String(t.en).slice(0,40),ar:String(t.ar||t.en).slice(0,40)},[`chal/days/${id}/chg`]:D.now()};
      for(const v of Object.keys(vot))o[`chal/votes/${id}/${v}`]=null;
      const us=await Promise.all(Object.keys(ent).map(u=>get(r(`users/${u}/sup`)).then(s=>[u,s.val()||{}])));
      for(const [u,sup] of us){const e=ent[u]||{};o[`chal/ent/${id}/${u}`]=null;o[`users/${u}/chalIn/${id}`]=null;o[`users/${u}/sup/canvas`]=(sup.canvas|0)+(e.cv||1);if(e.pt)o[`users/${u}/sup/paint`]=(sup.paint|0)+(e.pt|0);
        o[`notifs/${u}/${push(r('notifs/'+u)).key}`]={type:'chalchg',from:D.me,fromName:'Admin',word:String(t.en).slice(0,40),wordAr:String(t.ar||t.en).slice(0,40),at:serverTimestamp()}}
      await update(D.ref(D.db),o);adminLog('change theme',{from:cur.en,to:t.en,removed:us.length});D.toast('🔥 '+thN(t));
      if($('admChal')&&!$('admChal').hidden)setTimeout(openChal,300)}catch(e){D.wErr(e)}};
}
X.adminChangeTheme=changeTheme;

/* ---------- 📰 Feed posts ---------- */
let fdF='all';
function openFeedAdm(){
  const rc=feedRep(),cut=D.now()-7*864e5;
  const L=Object.entries(LIVE.feed).filter(([,x])=>x&&(+x.at||0)>cut).sort((a,b)=>(rc[b[0]]|0)-(rc[a[0]]|0)||(+b[1].at||0)-(+a[1].at||0));
  const big=x=>x.t==='paint'||x.t==='mp';
  const fil=([k,x])=>fdF==='all'||(fdF==='rep'?rc[k]:fdF==='pt'?big(x):!big(x));
  const line=x=>{const n=D.n15(x.n||'?');return big(x)?`"${esc(x.w||tx('Untitled','بدون اسم'))}" · ${esc(tx('by','بريشة'))} ${esc(n)}`:esc(({win:tx(`${n} won a game`,`${n} فاز بلعبة`),sold:tx(`${n} sold "${x.w||''}"`,`${n} باع "${x.w||''}"`),lvl:tx(`${n} reached level ${x.lv||''}`,`${n} وصل مستوى ${x.lv||''}`),wall:tx(`On the Admin's wall: "${x.w||''}"`,`على جدار الأدمن: "${x.w||''}"`),chal:tx(`${n} won "${x.w||''}"`,`${n} فاز بـ "${x.w||''}"`),cjoin:tx(`${n} joined the challenge`,`${n} دخل التحدي`),cnew:tx('New daily challenge','تحدي يومي جديد'),new:tx(`${n} joined the game`,`${n} انضم للعبة`),cend:tx(`"${x.w||''}" is over`,`"${x.w||''}" خلص`)})[x.t]||(n+' · '+x.t))};
  const sub=(k,x)=>[rc[k]?`🚩 ${tx('Reported','مبلّغ عنه')} ${rc[k]}×`:'',big(x)?(x.pr?tx('For sale','للبيع')+' 🪙 '+fmt(x.pr):tx('Not for sale','مو للبيع')):tx('Small post','منشور صغير'),ago(x.at)].filter(Boolean).join(' · ');
  const q0=(($('admFeed')||{}).querySelector?.('[data-q]')||{}).value||'';
  const h=`<input class="adsearch" data-q placeholder="🔍 ${esc(tx('Search by player','دوّر باسم اللاعب'))}" value="${esc(q0)}">
    <div class="adpills">${[['all',tx('All','الكل')],['rep','🚩 '+tx('Reported','مبلّغ عنه')+' · '+Object.keys(rc).length],['pt','🖼️ '+tx('Paintings','لوحات')],['sm','🏆 '+tx('Small posts','منشورات صغيرة')]].map(([k,n])=>`<button data-ff="${k}" class="${fdF===k?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div data-fl></div><p class="adfoot">${esc(tx('Removing a post only takes it off the Feed — the painting stays in their Showroom. To remove the painting too, use Museum tools.','حذف المنشور يشيله من الأخبار بس — اللوحة تبقى في معرضه. عشان تحذف اللوحة، استخدم أدوات المتحف.'))}</p>`;
  const el=apage('admFeed','📰 '+tx('Feed posts','الأخبار'),h);
  const box=el.querySelector('[data-fl]');
  const draw=q=>{box.innerHTML=L.filter(fil).filter(([,x])=>!q||String(x.n||'').toLowerCase().includes(q)).map(([k,x])=>`<div class="adfp${rc[k]?' rep':''}">${big(x)&&x.pid?`<img class="adth" alt="" data-fimg="${esc(x.pid)}">`:`<span class="adth sm">${x.t==='chal'||x.t==='cend'||x.t==='cnew'?'🏆':x.t==='sold'?'🤝':x.t==='lvl'?'⬆️':x.t==='win'?'🎮':x.t==='new'?'👋':'⭐'}</span>`}<span class="adt"><b>${line(x)}</b><small>${esc(sub(k,x))}</small></span><button class="rd" data-rm="${esc(k)}">🗑️ ${esc(tx('Remove','احذف'))}</button></div>`).join('')||`<p class="adnone">${esc(tx('No posts here.','ما في منشورات.'))}</p>`;
    box.querySelectorAll('[data-fimg]').forEach(async i=>{try{const p=(await get(r('posts/'+i.dataset.fimg))).val();if(p&&p.img)i.src=p.img}catch(e){}});
    box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>removePost(b.dataset.rm,LIVE.feed[b.dataset.rm],()=>setTimeout(openFeedAdm,200)))};
  draw(q0.toLowerCase());el.querySelector('[data-q]').oninput=e=>draw(e.target.value.trim().toLowerCase());
  el.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{fdF=b.dataset.ff;openFeedAdm()});
}
function removePost(k,x,after){
  if(!x){remove(r('feed/'+k)).catch(()=>{});if(after)after();return}
  const who=x.u||x.by,n=D.n15(x.n||'?');let why='bad',tell=true;
  const R=[['bad',tx('Not appropriate','غير لائق')],['spam',tx('Spam','إزعاج')],['copy',tx('Copied art','رسمة منسوخة')],['other',tx('Other','غيره')]];
  const {el,close}=popup(`<h2>${esc(tx('Remove this post?','تحذف هالمنشور؟'))}</h2><div class="adwhy">${R.map(([k2,t],i)=>`<button data-w="${k2}" class="${i?'':'on'}">${esc(t)}</button>`).join('')}</div>
    <button class="adtell on" data-tell><span class="tb">✓</span>${esc(tx(`Tell ${n} why (alert)`,`قول لـ ${n} السبب (تنبيه)`))}</button>
    <div class="adbtns two"><button data-x>${esc(tx('Cancel','إلغاء'))}</button><button class="rdf" data-go>${esc(tx('Remove','احذف'))}</button></div>`,[],{cls:'adrmpop'});
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{why=b.dataset.w;el.querySelectorAll('[data-w]').forEach(y=>y.classList.toggle('on',y===b))});
  el.querySelector('[data-tell]').onclick=e=>e.currentTarget.classList.toggle('on');el.querySelector('[data-x]').onclick=close;
  el.querySelector('[data-go]').onclick=async()=>{tell=el.querySelector('[data-tell]').classList.contains('on');close();const o={[`feed/${k}`]:null};
    for(const [rk,rx] of Object.entries(LIVE.rp))if(rx&&(rx.feed===k||(x.pid&&rx.post===x.pid)))o[`reports/${rk}`]=null;
    if(tell&&who&&D.okId(who))o[`notifs/${who}/${push(r('notifs/'+who)).key}`]={type:'feedrm',from:D.me,fromName:'Admin',why,word:String(x.w||'').slice(0,40),at:serverTimestamp()};
    try{await update(D.ref(D.db),o);adminLog('remove feed post',{who:n,why});D.toast('🗑️ ✓');if(after)after()}catch(e){D.wErr(e)}};
}

/* ---------- 🚫 Bad words ---------- */
let bwTab='en',bwMore=false;
async function openBad(){
  const live=(await get(r('config/badwords'))).val()||{};const add=Object.keys(live.add||{}),del=new Set(Object.keys(live.del||{}));
  const all=[...new Set(BAD_WORDS.filter(w=>!del.has(w)).concat(add))];
  const L={en:all.filter(w=>!isAr(w)),ar:all.filter(isAr)};const cur=L[bwTab],shown=bwMore?cur:cur.slice(0,8);
  const mask=w=>{const a=[...w];return a.length<=3?a[0]+'*'.repeat(a.length-1):a.slice(0,2).join('')+'**'+a.slice(4).join('')};
  const try0=(($('admBad')||{}).querySelector?.('[data-try]')||{}).value||'';
  const h=`<p class="mjsub">${esc(tx('Blocked everywhere players type: chat, guesses, names, painting names. They show as ★★★.','ممنوعة في كل مكان يكتب فيه اللاعبين: الدردشة، التخمين، الأسماء، أسماء اللوحات. تطلع ★★★.'))}</p>
    <div class="adtabs"><button data-bt="en" class="${bwTab==='en'?'on':''}">English · ${L.en.length}</button><button data-bt="ar" class="${bwTab==='ar'?'on':''}">العربي · ${L.ar.length}</button></div>
    <div class="adchips">${shown.map(w=>`<span class="adchip">${esc(mask(w))}<button data-rw="${esc(w)}">✕</button></span>`).join('')}${!bwMore&&cur.length>8?`<button class="adchip more" data-more>⋯ ${cur.length-8} ${esc(tx('more','غيرهم'))}</button>`:''}</div>
    <textarea class="adadd" data-add placeholder="➕ ${esc(tx('Add words, one per line','أضف كلمات، سطر لكل كلمة'))}"></textarea><button class="pri adsave" data-addgo hidden>➕ ${esc(tx('Add them','أضفهم'))}</button>
    <div class="adsec blue">🧪 ${esc(tx('Try it','جرّب'))}</div><div class="adtry"><input class="mjinput" data-try value="${esc(try0)}" placeholder="${esc(tx('Type something…','اكتب شي…'))}"><div class="adsee"><small>${esc(tx('Players see:','اللاعبين يشوفون:'))}</small><b data-see></b></div></div>
    <p class="adfoot">${esc(tx('The game starts with a ready list in both languages — you only add or remove.','اللعبة فيها قائمة جاهزة باللغتين — إنت بس تضيف أو تشيل.'))}</p>`;
  const el=apage('admBad','🚫 '+tx('Bad words','الكلمات الممنوعة'),h);
  el.querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>{bwTab=b.dataset.bt;bwMore=false;openBad()});
  const mo=el.querySelector('[data-more]');if(mo)mo.onclick=()=>{bwMore=true;openBad()};
  const safe=w=>!/[.#$\[\]\/]/.test(w)&&w.length<=40;
  el.querySelectorAll('[data-rw]').forEach(b=>b.onclick=async()=>{const w=b.dataset.rw;if(!safe(w))return;const o={[`add/${w}`]:null};if(BAD_WORDS.includes(w))o[`del/${w}`]=1;try{await update(r('config/badwords'),o);adminLog('bad word removed',{});openBad()}catch(e){D.wErr(e)}});
  const ad=el.querySelector('[data-add]'),ag=el.querySelector('[data-addgo]');ad.oninput=()=>{ag.hidden=!ad.value.trim()};
  ag.onclick=async()=>{const ws=ad.value.split('\n').map(w=>w.trim().toLowerCase()).filter(w=>w&&safe(w));if(!ws.length)return;const o={};for(const w of ws){o[`add/${w}`]=1;o[`del/${w}`]=null}try{await update(r('config/badwords'),o);adminLog('bad words added',{n:ws.length});openBad()}catch(e){D.wErr(e)}};
  const ti=el.querySelector('[data-try]'),see=el.querySelector('[data-see]');const tr=()=>{see.textContent=D.maskBad(ti.value)};ti.oninput=tr;tr();
}

/* ---------- ✨ Version & update ---------- */
async function openVer(){
  let v={},on={};try{[v,on]=(await Promise.all([get(r('config/version')),get(r('online'))])).map(s=>s.val()||{})}catch(e){}
  const live=v.num||X.APP_VER;
  let old=0;try{const ids=Object.keys(on).filter(id=>id!==D.me);const vs=await Promise.all(ids.map(id=>get(r(`users/${id}/appVer`)).then(s=>s.val()).catch(()=>null)));old=vs.filter(x=>!x||X.cmpVer(x,live)<0).length}catch(e){}
  const notes=Object.values(v.notes||{}).filter(x=>x&&x.en).map(x=>x.en+'|'+(x.ar||'')).join('\n');
  const h=`<div class="adst two"><div><b>${esc(live)}</b><small>${esc(tx('live version','الإصدار الحالي'))}</small></div><div><b>${old}</b><small>${esc(tx('players still on an old one','لاعب على إصدار قديم'))}</small></div></div>
    <div class="adsec">${esc(tx('NEW VERSION NUMBER','رقم الإصدار الجديد'))}</div><input class="mjinput adbig" data-num value="${esc(v.num||'')}" placeholder="2.0" inputmode="decimal">
    <div class="adsec">${esc(tx("WHAT'S NEW · one line each · English|Arabic","الجديد · سطر لكل شي · English|عربي"))}</div><textarea class="adadd solid" data-notes rows="4">${esc(notes)}</textarea>
    <button class="pri adbigbtn" data-go>🔔 ${esc(tx('Tell everyone to update','قول للكل يحدّثون'))}</button>
    <p class="adfoot">${esc(tx('Players on an older version see "✨ A new version is here!" with Update now. The lines above show on the What\'s new page.','اللاعبين على إصدار أقدم يشوفون "✨ فيه إصدار جديد!" مع حدّث الحين. السطور فوق تطلع في صفحة الجديد.'))}</p>
    <div class="adhow"><b>${esc(tx('How to use it:','طريقة الاستخدام:'))}</b><span>① ${esc(tx('Upload the new zip to GitHub','ارفع الملف الجديد على GitHub'))}</span><span>② ${esc(tx('Wait about 2 minutes','انطر دقيقتين تقريباً'))}</span><span>③ ${esc(tx('Type the new number here and tap the button','اكتب الرقم الجديد هني واضغط الزر'))}</span></div>`;
  const el=apage('admVer','✨ '+tx('Version & update','الإصدار والتحديث'),h);
  el.querySelector('[data-go]').onclick=()=>{const num=el.querySelector('[data-num]').value.trim();if(!/^\d+(\.\d+){0,3}$/.test(num)){D.toast(tx('Type a number like 2.0','اكتب رقم مثل 2.0'),true);return}
    const nl={};el.querySelector('[data-notes]').value.split('\n').map(l=>l.trim()).filter(Boolean).slice(0,12).forEach((l,i)=>{const [en,a]=l.split('|').map(x=>(x||'').trim());nl['n'+i]={en:en.slice(0,80),ar:(a||en).slice(0,80)}});
    popup(`<h2>🔔 ${esc(tx(`Tell everyone to update to ${num}?`,`تقول للكل يحدّثون لـ ${num}؟`))}</h2><p class="mjsub">${esc(tx('Only do this after the new files are on GitHub.','سوّها بس بعد ما ترفع الملفات الجديدة على GitHub.'))}</p>`,[{t:tx('Tell everyone','قول للكل'),pri:1,fn:async()=>{try{await set(r('config/version'),{num,notes:nl,at:serverTimestamp()});adminLog('new version',{num});D.toast('🔔 ✓');openVer()}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}])};
}

/* ---------- 🛑 Anti-cheat limits ---------- */
async function openCheat(){
  let gg=E('guessGap'),fs=E('farmSales');
  const L=cheatList();await markSeen('ch');
  const h=`<div class="adlim"><span class="adt"><b>⏱️ ${esc(tx('Guess speed','سرعة التخمين'))}</b><small>${esc(tx('One guess every … seconds','تخمين واحد كل … ثانية'))}</small></span><button data-m="g">−</button><b data-v="g"></b><button data-p="g">+</button></div>
    <div class="adlim"><span class="adt"><b>🤝 ${esc(tx('Sales between the same 2 players','البيع بين نفس اللاعبين'))}</b><small>${esc(tx('Rewarded sales per week','بيعات بجوائز بالأسبوع'))}</small></span><button data-m="f">−</button><b data-v="f"></b><button data-p="f">+</button></div>
    <button class="pri adbigbtn" data-save>${esc(tx('Save changes','احفظ التغييرات'))}</button>
    <div class="adsec">⚠️ ${esc(tx('HIT A LIMIT THIS WEEK · check them','وصلوا الحد هالأسبوع · راجعهم'))}</div>
    ${L.map(c=>`<div class="adhit"><b>${c.t==='farm'?`🔁 ${esc(D.n15(c.an||'?'))}<br>↔ ${esc(D.n15(c.bn||'?'))}`:`⚡ ${esc(D.n15(c.an||'?'))}`}</b><small>${esc(c.t==='farm'?tx(`Sold to each other ${c.n}× — extra sales gave no reward`,`باعوا لبعض ${c.n} مرات — البيعات الزايدة بدون جوائز`):tx(`Guessing too fast ${c.n}× this week`,`يخمّن بسرعة زايدة ${c.n} مرة هالأسبوع`))}</small><button class="dk" data-op="${esc(c.a)}" data-n="${esc(c.an||'')}">${esc(tx('Open','افتح'))}</button></div>`).join('')||`<p class="adnone">${esc(tx('Nobody hit a limit this week. 👍','محد وصل الحد هالأسبوع. 👍'))}</p>`}`;
  const el=apage('admCheat','🛑 '+tx('Anti-cheat limits','حدود الغش'),h);
  const paint=()=>{el.querySelector('[data-v="g"]').textContent=gg.toFixed(1).replace(/\.0$/,'.0')+' s';el.querySelector('[data-v="f"]').textContent=fs};paint();
  el.querySelector('[data-m="g"]').onclick=()=>{gg=Math.max(0.5,Math.round((gg-0.5)*10)/10);paint()};el.querySelector('[data-p="g"]').onclick=()=>{gg=Math.min(10,Math.round((gg+0.5)*10)/10);paint()};
  el.querySelector('[data-m="f"]').onclick=()=>{fs=Math.max(1,fs-1);paint()};el.querySelector('[data-p="f"]').onclick=()=>{fs=Math.min(20,fs+1);paint()};
  el.querySelector('[data-save]').onclick=async()=>{try{await update(r('config/eco'),{guessGap:gg,farmSales:fs});adminLog('anti-cheat limits',{guessGap:gg,farmSales:fs});D.toast('✓')}catch(e){D.wErr(e)}};
  el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>playerCard(b.dataset.op,b.dataset.n));
}

/* ---------- live data and the gold menu bar ---------- */
let offs=[];
function admMenu(){ // Admin's main menu: Role 👑 Admin, dark purple card, no level / XP / daily gift, ∞ coins and supplies, gold Admin panel bar under it
  const home=$('home');if(!home)return;home.classList.toggle('isadm',!!D.isAdmin);if(!D.isAdmin)return;
  const tl=document.querySelector('#mTitle small');if(tl)tl.textContent=tx('Role','الدور');const tn=$('mTitleN');if(tn&&tn.textContent!=='👑 '+tx('Admin','الأدمن'))tn.textContent='👑 '+tx('Admin','الأدمن');
  const lv=$('lvname');if(lv&&!lv.querySelector('.admk'))lv.innerHTML=`<span class="admk">ADMIN</span><span class="admm">${esc(tx("The game's maker 🎨","صانع اللعبة 🎨"))}</span>`;
  const cc=$('cCoin');if(cc&&!cc.querySelector('.adinf')){cc.innerHTML=`<span class="coin"></span><b class="adinf">∞ · ${esc(tx('supplies','الأدوات'))} ∞</b>`}
  const b=$('adminBtn'),pc=$('pcard');if(b&&pc){const after=$('dailyBar')||$('wallet')||pc;if(after.nextElementSibling!==b)after.after(b)}}
function paintBar(){admMenu();const b=$('adminBtn');if(!b||!D.isAdmin)return;const n=needN();
  b.className='adminbar2';b.innerHTML=`<span class="abl">🛡️ <b>${esc(tx('Admin panel','لوحة الأدمن'))}</b></span>${n?`<i class="abn">${n} ${esc(tx('need you','يبونك'))}</i>`:''}<span class="abr">›</span>`;
  const h=$('admHome'),top=[...document.querySelectorAll('.mjpage')].filter(p=>!p.hidden).pop();if(h&&top===h&&!document.querySelector('.mjwrap')){const nd=h.querySelector('.adneed');if(nd&&nd.dataset.n!==String(n))openHome()}}
function start(){offs.forEach(f=>{try{f()}catch(e){}});offs=[];if(!D.isAdmin)return;
  offs.push(onValue(r('reports'),s=>{LIVE.rp=s.val()||{};paintBar()},()=>{}));
  offs.push(onValue(r('suggestions'),s=>{LIVE.sg=s.val()||{};paintBar()},()=>{}));
  offs.push(onValue(r('cheat'),s=>{LIVE.cheat=s.val()||{}},()=>{}));
  offs.push(onValue(r('feed'),s=>{LIVE.feed=s.val()||{}},()=>{}));
  offs.push(onValue(r(`users/${D.me}/admSeen`),s=>{X.S.admSeen=s.val()||{};paintBar()},()=>{}));
}
X.adminBadge=start;X.adminBadgePaint=paintBar;
let who='';setInterval(()=>{const k=D.me&&D.isAdmin?D.me:'';if(k!==who){who=k;start()}if(D.isAdmin)paintBar();
  if(D.me&&!D.isAdmin&&X.APP_VER&&X.S&&X.S._verSet!==D.me){X.S._verSet=D.me;set(r(`users/${D.me}/appVer`),X.APP_VER).catch(()=>{})}},1000);

const css=document.createElement('style');css.textContent=`
.admpg{background:#f4f3fa!important}.admpg>.scr>.mjhead{display:none!important}.admpg>.scr{padding:12px 14px calc(96px + env(safe-area-inset-bottom))!important}
.adhd{display:flex;align-items:center;gap:12px;margin:4px 0 12px}.adhd b{font-size:24px;font-weight:900;color:#1d1b2e}.adbk{width:44px;height:44px;border:0;border-radius:14px;background:#fff;font-size:22px;font-weight:900;flex:none}
.adsec{font-size:14px;font-weight:900;color:#6c6889;letter-spacing:.2px;margin:16px 2px 8px}.adsec.blue{color:#3b5bfd}
.adst{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.adst.two{grid-template-columns:1fr 1fr}.adst>div{background:#fff;border-radius:18px;padding:12px 4px;text-align:center;display:flex;flex-direction:column}.adst b{font-size:22px;font-weight:900}.adst small{color:#8a86a3;font-weight:700;font-size:12.5px;line-height:1.2}
.adneed{background:#fff;border-radius:20px;border-inline-start:6px solid #d7d4e6;padding:2px 14px}.adneed.on{border-inline-start-color:#ff4f6e}
.adneed button{display:flex;width:100%;align-items:center;justify-content:space-between;border:0;background:none;padding:12px 0;font-weight:900;font-size:17px;color:#1d1b2e}.adneed button+button{border-top:1px solid #eceaf3}
.adneed i{font-style:normal;background:#ff4f6e;color:#fff;border-radius:12px;padding:1px 10px;font-size:14px}.adneed em{font-style:normal;color:#8a86a3;font-size:13px;font-weight:700}
.adq{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.adq button{border:0;border-radius:18px;background:#25213b;color:#fff;font-weight:900;font-size:14px;padding:12px 4px;display:flex;flex-direction:column;align-items:center;gap:4px}.adq span{font-size:24px}
.adg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.adg button{border:0;background:#fff;border-radius:20px;padding:14px;text-align:start;display:flex;flex-direction:column;gap:4px}.adg b{font-size:18px;color:#1d1b2e}.adg small{color:#8a86a3;font-weight:700;font-size:13px;line-height:1.35}
.adlist{display:flex;flex-direction:column;gap:10px}.adlist button{display:flex;align-items:center;gap:12px;border:0;background:#fff;border-radius:20px;padding:12px;text-align:start}
.adi{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;flex:none}.adt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.adt b{font-size:16.5px;color:#1d1b2e}.adt small{color:#8a86a3;font-weight:700;font-size:13px}
.adbg{font-style:normal;color:#fff;border-radius:12px;padding:2px 9px;font-size:12px;font-weight:900;white-space:nowrap}.adar{color:#b0acc8;font-size:22px;font-weight:900}
.adtabs{display:flex;background:#e9e7f3;border-radius:18px;padding:4px;gap:4px;margin-bottom:10px}.adtabs button{flex:1;border:0;background:none;border-radius:14px;padding:10px 4px;font-weight:900;color:#6c6889;font-size:15px;display:flex;align-items:center;justify-content:center;gap:6px}.adtabs button.on{background:#fff;color:#3b5bfd}.adtabs i{font-style:normal;background:#ff4f6e;color:#fff;border-radius:10px;padding:0 7px;font-size:12px}
.adc{background:#fff;border-radius:20px;padding:12px 14px;margin-bottom:10px;border-inline-start:6px solid transparent}.adc.nw{border-inline-start-color:#ff4f6e}
.adch{display:flex;align-items:baseline;gap:8px}.adch b{font-size:17px}.adch small{color:#8a86a3;font-weight:700}.adc p{margin:6px 0;font-weight:700;color:#4a4663}.adrep{color:#1d1b2e!important}
.adrs{display:inline-block;background:#ffe1e6;color:#e0283c;font-weight:800;font-size:13px;border-radius:10px;padding:2px 9px;margin-top:4px}
.adcb{display:flex;align-items:center;gap:10px}.adth.gd{width:84px!important;height:84px!important;border:1.5px solid #e4e1f2!important;border-radius:12px!important}.adth{width:52px;height:52px;border:4px solid #c99a3b;border-radius:4px;object-fit:contain;background:#fff;flex:none;display:grid;place-items:center;font-size:24px}.adth.sm{border:0;background:#fff3c4;border-radius:14px}
.adbtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.adbtns button{border:0;border-radius:14px;background:#efedf7;padding:9px 12px;font-weight:800;font-size:14px;color:#1d1b2e}.adbtns .rd{background:#ffe1e6;color:#e0283c}.adbtns .ok{background:#e3f6e8;color:#2b8a3e}.adbtns .pri{background:#3b5bfd;color:#fff}.adbtns .dk,.dk{background:#25213b!important;color:#fff!important}
.adbtns.two{display:grid;grid-template-columns:1fr 1fr}.adbtns.two button{padding:14px;font-size:16px;border-radius:16px}.adbtns .rdf{background:#ff4f6e;color:#fff}.adbtns .rdf:disabled{opacity:.45}
.adnone{text-align:center;color:#8a86a3;font-weight:700;padding:16px}
.adsearch{width:100%;border:0;border-radius:16px;background:#fff;padding:12px 14px;font-size:17px;font-weight:700;margin-bottom:10px;font-family:inherit}
.adpl{display:flex;align-items:center;gap:12px;width:100%;border:0;background:#fff;border-radius:20px;padding:10px 12px;margin-bottom:8px;text-align:start}
.adav{position:relative;flex:none;width:46px;height:46px;display:grid;place-items:center}.adav>*{width:46px!important;height:46px!important;font-size:22px}.adav.big,.adav.big>*{width:60px!important;height:60px!important}
.ond{position:absolute;right:-2px;bottom:-2px;width:14px!important;height:14px!important;border-radius:50%;background:#2ecc71;border:2px solid #fff}
.adtm{font-style:normal;color:#8a86a3;font-weight:800;font-size:13px}
.adck{width:28px;height:28px;border-radius:8px;border:2px solid #cfcbe0;display:grid;place-items:center;color:transparent;font-weight:900;flex:none}.adck.on{background:#ff4f6e;border-color:#ff4f6e;color:#fff}
.adselbar{display:flex;justify-content:flex-end;margin:-4px 0 8px}.adselbar button{border:0;border-radius:12px;padding:7px 12px;font-weight:900}
.addel{width:100%;border:0;border-radius:18px;background:#ff4f6e;color:#fff;font-weight:900;font-size:18px;padding:14px;margin-top:6px}
.adpc{display:flex;align-items:center;gap:12px;margin-bottom:12px}.adpc b{font-size:22px}.adpc small{display:block;color:#8a86a3;font-weight:700}
.adpacts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.adpacts button{border:0;border-radius:14px;background:#efedf7;padding:12px 6px;font-weight:800;font-size:15px}.adpacts .del{grid-column:1/-1;background:#ffe1e6;color:#e0283c}
.adpcpop .mjbtns,.addelpop .mjbtns,.adthpop .mjbtns,.adrmpop .mjbtns{display:none}
.adro{background:#fff3c4;color:#6b4b00;font-weight:800;border-radius:12px;padding:8px 12px;margin-bottom:10px}
.adchat{background:#fff;border-radius:20px;padding:12px;display:flex;flex-direction:column;gap:6px}.adm{display:flex;flex-direction:column;align-items:flex-start;max-width:80%}.adm.me{align-self:flex-end;align-items:flex-end}
.adm small{color:#8a86a3;font-weight:800;font-size:12px}.adm span{background:#efedf7;border-radius:16px;padding:8px 12px;font-weight:600}.adm.me span{background:#3b5bfd;color:#fff}
.adnotype{background:#efedf7;color:#9a96b4;text-align:center;border-radius:14px;padding:10px;font-weight:800;margin-top:6px}
.addelpop .mjpop{text-align:start}.admwh{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;margin:14px 2px 8px}.admwh b{font-size:20px;display:inline;white-space:nowrap}.admwh small{color:#8a86a3;font-weight:700}.admfoot{text-align:center;color:#8a86a3;font-weight:700;margin:12px 4px}
.adul{margin:6px 0;padding-inline-start:20px;font-weight:700;color:#4a4663}.adgood{color:#2b8a3e;font-weight:800;margin:4px 0}.addelin{border:2px solid #ff4f6e!important}
.adtd{background:linear-gradient(120deg,#ff8a3d,#ff5f8f);color:#fff;border-radius:22px;padding:14px 16px;display:flex;flex-direction:column;gap:2px}.adtd small{font-weight:800;opacity:.95}.adtd b{font-size:26px;font-weight:900}
.adtd+.adbtns{margin-top:10px}.adtd+.adbtns button{background:#fff}
.adup{background:#fff;border-radius:20px;padding:4px 14px}.adup>div{display:flex;align-items:center;gap:8px;padding:10px 0}.adup>div+div{border-top:1px solid #eceaf3}.adup span{flex:1;font-weight:700}.adup small{color:#8a86a3;font-weight:800}
.adauto{font-style:normal;background:#ece8ff;color:#6f42e8;border-radius:10px;padding:1px 8px;font-weight:900;font-size:13px}
.adchips{display:flex;flex-wrap:wrap;gap:6px}.adchip{display:inline-flex;align-items:center;gap:6px;background:#fff;border:0;border-radius:16px;padding:7px 12px;font-weight:800;font-size:15px}.adchip button{border:0;background:none;color:#e0283c;font-weight:900;padding:0 2px;font-size:15px}
.adchip.more{color:#1d1b2e}.adchip.done{background:#e9e7f3;color:#8a86a3;text-decoration:line-through}.adchip.gone{opacity:.3}.adchips.sm .adchip{background:#efedf7;font-size:14px}.adchips.sm .adchip.on{background:#3b5bfd;color:#fff}
.adadd{width:100%;margin-top:8px;border:2px dashed #c9c4e0;border-radius:16px;background:#fff;padding:10px 12px;font-family:inherit;font-size:15px;font-weight:700;min-height:48px}.adadd.solid{border-style:solid;min-height:110px}
.adsave{width:100%;margin-top:6px}.adfoot{text-align:center;color:#8a86a3;font-weight:700;font-size:13.5px;margin:12px 4px}
.adwarn{background:#fff1e6;color:#8a4b0f;font-weight:800;border-radius:14px;padding:10px 12px;margin:8px 0}.adthin{border:2px solid #3b5bfd!important;font-weight:800}
.adpills{display:flex;gap:5px;overflow-x:auto;margin-bottom:10px;scrollbar-width:none}.adpills button{border:0;border-radius:16px;background:#e9e7f3;padding:8px 10px;font-weight:800;font-size:14px;white-space:nowrap;color:#4a4663}.adpills button.on{background:#3b5bfd;color:#fff}
.adfp{display:flex;align-items:center;gap:10px;background:#fff;border-radius:20px;padding:10px;margin-bottom:8px;border:2px solid transparent}.adfp.rep{border-color:#ff4f6e}.adfp .rd{border:0;border-radius:14px;background:#ffe1e6;color:#e0283c;font-weight:900;padding:9px 10px;white-space:nowrap}
.adwhy{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.adwhy button{border:2px solid #e3e0ef;background:#fff;border-radius:16px;padding:7px 12px;font-weight:800}.adwhy button.on{border-color:#ff4f6e;color:#e0283c}
.adtell{display:flex;align-items:center;gap:8px;font-weight:800;margin:6px 0;border:0;background:none;padding:4px 0;font-size:16px;color:#1d1b2e}.adtell .tb{width:24px;height:24px;border-radius:7px;border:2px solid #cfcbe0;display:grid;place-items:center;color:transparent;font-weight:900}.adtell.on .tb{background:#3b5bfd;border-color:#3b5bfd;color:#fff}
.adtry{background:#fff;border-radius:20px;padding:12px}.adtry input{border:2px solid #3b5bfd!important;font-weight:800}.adsee{background:#f4f3fa;border-radius:14px;padding:8px 12px;margin-top:8px}.adsee small{display:block;color:#8a86a3;font-weight:800}.adsee b{font-size:18px}
.adbig{font-size:22px!important;font-weight:900;border:2px solid #3b5bfd!important}.adbigbtn{width:100%;border-radius:18px!important;padding:15px!important;font-size:19px!important;margin-top:12px}
.adhow{background:#fff6dc;color:#6b4b00;border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:4px;font-weight:800}
.adlim{display:flex;align-items:center;gap:8px;background:#fff;border-radius:20px;padding:12px 14px;margin-bottom:10px}.adlim button{width:42px;height:42px;border-radius:50%;border:0;background:#efedf7;font-size:22px;font-weight:900;flex:none}.adlim>b{min-width:52px;text-align:center;font-size:19px}
.adhit{display:flex;align-items:center;gap:10px;background:#fff;border-radius:18px;padding:10px 12px;margin-bottom:8px;border-inline-start:6px solid #ff8a3d}.adhit>b{min-width:70px}.adhit small{flex:1;color:#8a86a3;font-weight:700}.adhit button{border:0;border-radius:12px;padding:9px 14px;font-weight:900}
.isadm #pcard{background:linear-gradient(135deg,#2a1d55,#5b2a86)!important}.isadm #pcard .pcban,.isadm #pcard .pcshade{display:none}.isadm #lvlcard,.isadm #cGift,.isadm #dailyBar{display:none!important}
.isadm #lvname{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.admk{background:#ffd60a;color:#3a2a00;border-radius:10px;padding:1px 10px;font-weight:900;font-size:14px}.admm{color:#e6dcff;font-weight:700}
.isadm #mTitle{background:linear-gradient(135deg,#9b2bd9,#d63ad8)!important}.isadm #cCoin b{font-size:14px}
.adminbar2{display:flex!important;align-items:center;gap:8px;width:100%;border:0;border-radius:20px;background:#ffd60a;color:#1d1b2e;padding:14px 16px;margin:10px 0 2px;font-size:18px}.adminbar2[hidden]{display:none!important}.adminbar2 .abl{flex:1;text-align:start}
.abn{font-style:normal;background:#ff4f6e;color:#fff;border-radius:14px;padding:3px 10px;font-weight:900;font-size:15px}.abr{font-weight:900;font-size:20px}
`;document.head.appendChild(css);
export function init(){}
