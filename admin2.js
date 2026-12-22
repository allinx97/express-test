/* Draw & Guess · Major update · admin tools.
   config/eco (live economy) · config/events · config/ann (main-menu banner) · config/words (live words)
   mod/{uid} = {mute:until, ban:until, why} · wall/{key} = {pid,at,arch} · adminLog/{id} · gifts/{uid}/{id} */
const X=window.DGX,D=X.D;
const {tx,ar,fmt,E,S,FR,popup,page,closeMj,adminLog}=X;
const {esc,r,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,limitToFirst,startAt,endAt,serverTimestamp,$}=D;
const NEVER=9e15;

const css=document.createElement('style');css.textContent=`
.atiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.atiles button{position:relative;min-height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:800;border-radius:16px}
.atiles button span{font-size:24px}
.atiles .nb{position:absolute;top:6px;inset-inline-end:8px;background:#e03131;color:#fff;border-radius:10px;padding:0 7px;font-size:12px}
.ecorow{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding:6px 0}
.ecorow .grow{flex:1;min-width:0;font-size:13px}.ecorow input{width:90px;text-align:center;min-height:36px;border-radius:10px;border:1px solid var(--line)}
.ecorow.chg{color:#1b1d24;background:#fff8e1}
.logrow{font-size:13px;border-bottom:1px solid var(--line);padding:6px 0}
.wordbox{width:100%;min-height:120px;font-family:inherit;font-size:14px;border-radius:12px;border:1px solid var(--line);padding:8px}
.modtag{border-radius:8px;padding:1px 7px;font-size:11px;font-weight:800;color:#fff}
`;document.head.appendChild(css);

/* ---------- hub ---------- */
async function counts(){
  const seen=+localStorage.getItem('dg_adm_seen')||0,o={};
  try{const [rp,sg,us]=await Promise.all([get(r('reports')),get(r('suggestions')),get(query(r('users'),orderByChild('createdAt'),startAt(seen+1)))]);
    o.in=Object.values(rp.val()||{}).filter(x=>x&&(+x.at||0)>seen).length+Object.values(sg.val()||{}).filter(x=>x&&(+x.at||0)>seen&&!x.reply).length;
    o.pl=Object.keys(us.val()||{}).length}catch(e){}
  return o;
}
async function openAdmin(){
  const c=await counts();
  const T2=[['ov','📊',tx('Overview','نظرة عامة')],['in','📥',tx('Reports & suggestions','البلاغات والاقتراحات'),c.in],['pl','👥',tx('Players','اللاعبين'),c.pl],['mod','🔇',tx('Mute & ban','كتم وحظر')],
    ['eco','💰',tx('Economy','الاقتصاد')],['ann','📢',tx('Announcement','إعلان')],['gift','🎁',tx('Gift everyone','هدية للكل')],['muse','🏛️',tx('Museum tools','أدوات المتحف')],
    ['wall','⭐',tx('My wall','جداري')],['words','🔤',tx('Words','الكلمات')],['events','🌙',tx('Events','المناسبات')],['log','📜',tx('Log','السجل')]];
  const el=page('admPg2','👑 '+tx('Admin','الأدمن'),`<div class="atiles">${T2.map(([k,i,n,b])=>`<button data-at="${k}"><span>${i}</span>${esc(n)}${b?`<i class="nb">${b>99?'99+':b}</i>`:''}</button>`).join('')}</div>`);
  el.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{const k=b.dataset.at;
    ({ov:()=>D.adminOpenOld('ov'),in:openInbox,pl:()=>openPlayers(),mod:openMod,eco:openEco,ann:openAnn,gift:openGiftAll,muse:openMuseTools,wall:openWall,words:openWords,events:openEvents,log:openLog})[k]()});
}
X.openAdmin=openAdmin;
// live red badge on the Admin button: new reports and suggestions (direct messages already badge the Messages tile)
let admOff=[],ADM={rp:{},sg:{}};
function admCount(){const seen=+localStorage.getItem('dg_adm_seen')||0;
  return Object.values(ADM.rp).filter(x=>x&&(+x.at||0)>seen).length+Object.values(ADM.sg).filter(x=>x&&(+x.at||0)>seen&&!x.reply).length}
function admPaint(){const n=admCount(),b=document.getElementById('adminBtn');if(b){const d=b.querySelector('.dotn');if(d){d.hidden=!n;d.textContent=n>99?'99+':n}}
  const t=document.querySelector('#admPg2 [data-at="in"]');if(t){let i=t.querySelector('.nb');if(n&&!i){i=document.createElement('i');i.className='nb';t.appendChild(i)}if(i){i.hidden=!n;i.textContent=n>99?'99+':n}}}
X.adminBadge=function(){admOff.forEach(f=>{try{f()}catch(e){}});admOff=[];ADM={rp:{},sg:{}};admPaint();if(!D.isAdmin)return;
  admOff.push(onValue(r('reports'),x=>{ADM.rp=x.val()||{};admPaint()},()=>{}));
  admOff.push(onValue(r('suggestions'),x=>{ADM.sg=x.val()||{};admPaint()},()=>{}))};
X.adminBadgePaint=admPaint;

/* ---------- reports & suggestions (with types and replies) ---------- */
async function openInbox(){
  localStorage.setItem('dg_adm_seen',String(D.now()));setTimeout(admPaint,0);
  const [rs,ss]=await Promise.all([get(r('reports')),get(r('suggestions'))]);
  const R=Object.entries(rs.val()||{}).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0)),SG=Object.entries(ss.val()||{}).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0));
  const ty={idea:'💡 '+tx('Idea','فكرة'),cat:'🗂️ '+tx('New category','فئة جديدة'),bug:'🐞 '+tx('Bug','مشكلة'),other:'💬 '+tx('Other','شي ثاني')};
  const h=`<div class="mjsec">🚩 ${esc(tx('Reports','البلاغات'))} · ${R.length}</div>`+R.map(([k,x])=>`<div class="hrow" style="align-items:flex-start"><div class="grow"><span><b data-pp="${esc(x.from)}" data-n="${esc(x.fromName||'')}">${esc(D.n15(x.fromName||'?'))}</b> → <b data-pp="${esc(x.about)}" data-n="${esc(x.aboutName||'')}">${esc(D.n15(x.aboutName||'?'))}</b> · ${esc(x.reason||'')}</span>${x.text?`<span>${esc(x.text)}</span>`:''}${x.pid?`<button class="mini" data-pid="${esc(x.pid)}">🖼️ ${esc(tx('Open painting','افتح اللوحة'))}</button>`:''}<span class="ltag">${esc(D.fmtTime(x.at))}</span></div><button class="mini" data-delr="${esc(k)}">✓</button></div>`).join('')
    +`<div class="mjsec">💡 ${esc(tx('Suggestions','الاقتراحات'))} · ${SG.length}</div>`+SG.map(([k,x])=>`<div class="hrow" style="align-items:flex-start"><div class="grow"><span><b>${esc(ty[x.type]||ty.other)}</b> · <b data-pp="${esc(x.from)}" data-n="${esc(x.fromName||'')}">${esc(D.n15(x.fromName||'?'))}</b></span><span style="white-space:pre-wrap">${esc(x.text)}</span>${x.reply?`<div class="feeline">👑 ${esc(x.reply)}</div>`:''}<span class="ltag">${esc(D.fmtTime(x.at))}</span>
      <span style="display:flex;gap:6px"><button class="mini pri" data-rep="${esc(k)}" data-u="${esc(x.from)}">↩️ ${esc(tx('Reply','رد'))}</button><button class="mini" data-dels="${esc(k)}">🗑️</button></span></div></div>`).join('');
  const el=page('admIn','📥 '+tx('Reports & suggestions','البلاغات والاقتراحات'),h);
  el.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>D.openProfile(b.dataset.pp,b.dataset.n));
  el.querySelectorAll('[data-pid]').forEach(b=>b.onclick=()=>X.openPainting(b.dataset.pid));
  el.querySelectorAll('[data-delr]').forEach(b=>b.onclick=async()=>{await remove(r('reports/'+b.dataset.delr)).catch(D.wErr);openInbox()});
  el.querySelectorAll('[data-dels]').forEach(b=>b.onclick=()=>D.ask(tx('Delete this suggestion?','تحذف هذا الاقتراح؟'),tx('Delete','احذف'),async()=>{await remove(r('suggestions/'+b.dataset.dels)).catch(D.wErr);openInbox()}));
  el.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{
    popup(`<h2>↩️ ${esc(tx('Reply','رد'))}</h2><textarea class="mjinput" data-t maxlength="300" style="min-height:100px"></textarea>`,[{t:tx('Send','أرسل'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
    const w=[...document.querySelectorAll('.mjwrap')].pop();w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const v=w.querySelector('[data-t]').value.trim().slice(0,300);if(!v)return;w.remove();
      const u=b.dataset.u,k=push(r('notifs/'+u)).key;
      try{await update(D.ref(D.db),{[`suggestions/${b.dataset.rep}/reply`]:v,[`suggestions/${b.dataset.rep}/repliedAt`]:serverTimestamp(),[`notifs/${u}/${k}`]:{type:'reply',from:D.me,fromName:'Admin',text:v.slice(0,60),at:serverTimestamp()}});openInbox()}catch(err){D.wErr(err)}};
  });
}

/* ---------- players: Online / Offline / All, search, filters, player card ---------- */
let plTab='on',plFilt='',plSort='lv';
async function openPlayers(){
  const [us,on,md]=await Promise.all([get(r('users')),get(r('online')),get(r('mod'))]);
  const U=us.val()||{},ON=on.val()||{},MD=md.val()||{},now=D.now();
  const all=Object.entries(U).filter(([id,v])=>D.okId(id)&&v&&v.name);
  const isOn=id=>!!ON[id],modOf=id=>{const m=MD[id]||{};return m.ban>now?'ban':m.mute>now?'mute':''};
  const cnt={on:all.filter(([id])=>isOn(id)).length,off:all.filter(([id])=>!isOn(id)).length,all:all.length};
  let list=all.filter(([id])=>plTab==='all'||(plTab==='on'?isOn(id):!isOn(id)));
  if(plFilt==='new')list=list.filter(([id,v])=>(+v.createdAt||0)>now-7*86400000);
  if(plFilt==='mod')list=list.filter(([id])=>modOf(id));
  list.sort((a,b)=>plSort==='new'?(+b[1].createdAt||0)-(+a[1].createdAt||0):plSort==='name'?String(a[1].name).localeCompare(b[1].name):(b[1].xp|0)-(a[1].xp|0));
  const h=`<input class="mjinput" data-q placeholder="🔍 ${esc(tx('Search players','دوّر لاعبين'))}">
    <div class="mjtabs">${[['on',tx('Online','متصل')],['off',tx('Offline','غير متصل')],['all',tx('All','الكل')]].map(([k,n])=>`<button data-pt="${k}" class="${plTab===k?'on':''}">${esc(n)} · ${cnt[k]}</button>`).join('')}</div>
    <div class="filt">${[['',tx('Everyone','الكل')],['new','🆕 '+tx('New players','لاعبين جدد')],['mod','🔇 '+tx('Muted/banned','مكتوم/محظور')]].map(([k,n])=>`<button data-pf="${k}" class="${plFilt===k?'on':''}">${esc(n)}</button>`).join('')}
    ${[['lv','⬆️ '+tx('Level','المستوى')],['new','🕒 '+tx('Newest','الأحدث')],['name','🔤 '+tx('Name','الاسم')]].map(([k,n])=>`<button data-ps="${k}" class="${plSort===k?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="grid1" data-pl></div>`;
  const el=page('admPl','👥 '+tx('Players','اللاعبين'),h);
  const row=([id,v])=>{const lv=D.levelOf(v.xp|0),o=ON[id]||{},m=modOf(id),nw=(+v.createdAt||0)>now-7*86400000;
    return `<div class="fsrow" data-pc="${esc(id)}" data-n="${esc(v.name)}">${D.avFor(id,v.name)}<div class="grow"><b>${esc(D.n15(v.name))} ${nw?'<span class="modtag" style="background:#2f9e44">NEW</span>':''} ${m?`<span class="modtag" style="background:${m==='ban'?'#e03131':'#f08c00'}">${m==='ban'?'BAN':'MUTE'}</span>`:''}</b>
      <span class="ltag">${esc(tx('Level','مستوى'))} ${lv} · ${esc(D.titleOf(lv))} · ${isOn(id)?(o.room?'🎮 '+tx('In a game','في لعبة'):'🟢 '+tx('Main menu','القائمة')):'⚪ '+tx('Offline','غير متصل')}</span></div></div>`};
  const box=el.querySelector('[data-pl]');const draw=q=>{const L0=q?list.filter(([id,v])=>String(v.lower||v.name).toLowerCase().includes(q)):list;box.innerHTML=L0.slice(0,200).map(row).join('')||`<p class="mjsub">${esc(tx('Nobody here.','ما في أحد.'))}</p>`;
    box.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>playerCard(b.dataset.pc,b.dataset.n))};draw('');
  el.querySelector('[data-q]').oninput=e=>draw(e.target.value.trim().toLowerCase());
  el.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{plTab=b.dataset.pt;openPlayers()});
  el.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{plFilt=b.dataset.pf;openPlayers()});
  el.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{plSort=b.dataset.ps;openPlayers()});
}
async function playerCard(id,name){
  const [v,m]=await Promise.all([get(r('users/'+id)).then(s=>s.val()||{}),get(r('mod/'+id)).then(s=>s.val()||{})]);
  const lv=D.levelOf(v.xp|0),sup=v.sup||{},now=D.now();
  popup(`<div class="admcard">${D.avFor(id,name)}<div><b>${esc(name)}</b><div class="mjsub">${esc(tx('Level','مستوى'))} ${lv} · ${fmt(v.xp|0)} XP</div></div></div>
    <p class="mjsub">🪙 ${fmt(v.coins|0)} · 🎨 ${fmt(sup.paint|0)} · 🖼️ ${fmt(sup.canvas|0)} · 🪵 ${fmt(sup.wood|0)}${m.mute>now?' · 🔇 '+esc(tx('muted','مكتوم')):''}${m.ban>now?' · ⛔ '+esc(tx('banned','محظور')):''}</p>
    <div class="pacts"><button data-a="prof">👤 ${esc(tx('Profile','الملف'))}</button><button data-a="msg">💬 ${esc(tx('Message','رسالة'))}</button><button data-a="chats">👁️ ${esc(tx('View chats','شوف المحادثات'))}</button>
    <button data-a="gift">🎁 ${esc(tx('Gift','هدية'))}</button><button data-a="take">➖ ${esc(tx('Take back','اسحب'))}</button><button data-a="lv">⬆️ ${esc(tx('Set level','حدد المستوى'))}</button>
    <button data-a="mute">🔇 ${esc(m.mute>now?tx('Unmute','فك الكتم'):tx('Mute','اكتم'))}</button><button data-a="ban" class="danger">⛔ ${esc(m.ban>now?tx('Unban','فك الحظر'):tx('Ban','احظر'))}</button></div>`,[{t:tx('Close','إغلاق')}],{sheet:1});
  const w=[...document.querySelectorAll('.mjwrap')].pop();
  w.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{w.remove();({
    prof:()=>D.openProfile(id,name),msg:()=>D.openDm(id,name),chats:()=>{adminLog('view chats',{who:name});D.adminOpenPlayer(id,name)},
    gift:()=>X.openGift(id,name),take:()=>takeBack(id,name,v),lv:()=>setLevel(id,name,v),
    mute:()=>modSet(id,name,'mute',m.mute>now),ban:()=>modSet(id,name,'ban',m.ban>now)})[b.dataset.a]()});
}
function takeBack(id,name,v){
  const sup=v.sup||{};
  popup(`<h2>➖ ${esc(tx('Take back from','اسحب من'))} ${esc(name)}</h2>${['coins','paint','canvas','wood'].map(k=>`<div class="ecorow"><span class="grow">${{coins:'🪙',paint:'🎨',canvas:'🖼️',wood:'🪵'}[k]} ${k==='coins'?fmt(v.coins|0):fmt(sup[k]|0)}</span><input type="number" min="0" data-k="${k}" value="0"></div>`).join('')}`,[{t:tx('Take','اسحب'),danger:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=[...document.querySelectorAll('.mjwrap')].pop();w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const o={},got={};
    w.querySelectorAll('[data-k]').forEach(i=>{const n=Math.max(0,Math.round(+i.value||0));if(!n)return;const k=i.dataset.k;got[k]=n;if(k==='coins')o[`users/${id}/coins`]=Math.max(0,(v.coins|0)-n);else o[`users/${id}/sup/${k}`]=Math.max(0,((v.sup||{})[k]|0)-n)});
    w.remove();if(!Object.keys(o).length)return;try{await update(D.ref(D.db),o);adminLog('take back',{who:name,...got});D.toast('✓')}catch(err){D.wErr(err)}};
}
function setLevel(id,name,v){
  popup(`<h2>⬆️ ${esc(tx('Set level for','حدد مستوى'))} ${esc(name)}</h2><input class="mjinput" type="number" min="1" max="100" data-l value="${D.levelOf(v.xp|0)}">`,[{t:tx('Save','احفظ'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=[...document.querySelectorAll('.mjwrap')].pop();w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const l=Math.max(1,Math.min(100,Math.round(+w.querySelector('[data-l]').value||1)));w.remove();
    try{await update(r('users/'+id),{xp:D.lvTotal(l)});adminLog('set level',{who:name,level:l});D.toast('✓')}catch(err){D.wErr(err)}};
}
function modSet(id,name,kind,undo){
  if(undo){update(r('mod/'+id),{[kind]:null}).then(()=>{adminLog('un'+kind,{who:name});D.toast('✓')}).catch(D.wErr);return}
  const opts=[[3600000,tx('1 hour','ساعة')],[86400000,tx('1 day','يوم')],[7*86400000,tx('1 week','أسبوع')],[30*86400000,tx('1 month','شهر')],[NEVER,tx('Forever','للأبد')]];
  popup(`<h2>${kind==='ban'?'⛔ '+esc(tx('Ban','احظر')):'🔇 '+esc(tx('Mute','اكتم'))} ${esc(name)}</h2><p class="mjsub">${esc(kind==='ban'?tx('A banned player cannot log in.','المحظور ما يقدر يدخل.'):tx('A muted player cannot chat, message or comment.','المكتوم ما يقدر يكتب بالدردشة ولا يرسل رسائل ولا يعلّق.'))}</p>
    <input class="mjinput" data-why maxlength="80" placeholder="${esc(tx('Reason (optional)','السبب (اختياري)'))}"><div class="pacts" style="margin-top:8px">${opts.map(([ms,n])=>`<button data-ms="${ms}">${esc(n)}</button>`).join('')}</div>`,[{t:tx('Cancel','إلغاء')}]);
  const w=[...document.querySelectorAll('.mjwrap')].pop();
  w.querySelectorAll('[data-ms]').forEach(b=>b.onclick=async()=>{const ms=+b.dataset.ms,why=w.querySelector('[data-why]').value.trim().slice(0,80);w.remove();
    try{await update(r('mod/'+id),{[kind]:ms>=NEVER?NEVER:D.now()+ms,why:why||null,name:D.n15(name)});adminLog(kind,{who:name,for:b.textContent,why});D.toast('✓')}catch(e){D.wErr(e)}});
}
async function openMod(){
  const md=(await get(r('mod'))).val()||{},now=D.now();
  const L0=Object.entries(md).filter(([id,m])=>m&&(m.mute>now||m.ban>now));
  const h=`<div class="mjsec">${esc(tx('Muted & banned now','المكتومين والمحظورين الحين'))} · ${L0.length}</div><input class="mjinput" data-q placeholder="🔍 ${esc(tx('Search','دوّر'))}"><div class="grid1" data-l></div>
    <p class="mjsub">${esc(tx('To mute or ban someone, open Players and tap their name.','عشان تكتم أو تحظر أحد، افتح اللاعبين واضغط على اسمه.'))}</p>`;
  const el=page('admMod','🔇 '+tx('Mute & ban','كتم وحظر'),h);
  const draw=q=>{el.querySelector('[data-l]').innerHTML=L0.filter(([id,m])=>!q||String(m.name||'').toLowerCase().includes(q)).map(([id,m])=>`<div class="fsrow">${D.avFor(id,m.name||'?')}<div class="grow"><b>${esc(m.name||id)}</b><span class="ltag">${m.ban>now?'⛔ '+esc(tx('Banned','محظور'))+(m.ban>=NEVER?'':' · '+esc(new Date(m.ban).toLocaleString())):''} ${m.mute>now?'🔇 '+esc(tx('Muted','مكتوم'))+(m.mute>=NEVER?'':' · '+esc(new Date(m.mute).toLocaleString())):''}${m.why?' · '+esc(m.why):''}</span></div><button class="mini" data-un="${esc(id)}" data-n="${esc(m.name||'')}">${esc(tx('Lift','فك'))}</button></div>`).join('')||`<p class="mjsub">${esc(tx('Nobody.','ما في أحد.'))}</p>`;
    el.querySelectorAll('[data-un]').forEach(b=>b.onclick=async()=>{await update(r('mod/'+b.dataset.un),{mute:null,ban:null}).catch(D.wErr);adminLog('lift',{who:b.dataset.n});openMod()})};
  draw('');el.querySelector('[data-q]').oninput=e=>draw(e.target.value.trim().toLowerCase());
}

/* ---------- economy (live) ---------- */
const ECO_LABEL={sellPaint:'Sell paint (coins)',sellCanvas:'Sell canvas',sellWood:'Sell wood',buyPaint:'Buy paint',buyCanvas:'Buy canvas',buyWood:'Buy wood',starterPack:'Starter pack',
  finishCoins:'Finish a game (coins)',winCoins:'Win bonus (coins)',dailyCoins:'Daily reward (coins)',likeCoins:'Coins per like',paintPerGuess:'Paint per correct guess',canvasPerDraw:'Canvas per turn drawn',
  woodFinish:'Wood for finishing',woodWin:'Extra wood for winning',firstWinXp:'First win of the day XP',firstWinCoins:'First win coins',firstWinPaint:'First win paint',levelUpCoins:'Level-up coins × level',
  titleCoins:'New title coins',museumFee:'Museum fee %',minPrice:'Lowest price',maxPrice:'Highest price',sellBase:'Sell to game base',artistTip:'Collection artist tip',dayLimitSellBreak:'Sell/Break per day',
  mpValue:'Masterpiece name value',commentWait:'Seconds between comments',tradeXpSold:'XP painting sold',tradeXpBought:'XP painting bought',tradeXpCraft:'XP frame crafted',tradeXpBreak:'XP painting broken',tradeXpSupplies:'XP supplies sold',tradeXpCap:'Trading XP daily cap',
  welcomeCoins:'Welcome coins',welcomePaint:'Welcome paint',welcomeCanvas:'Welcome canvas',welcomeWood:'Welcome wood',marketLevel:'Museum buying unlocks at level',showroomStart:'Showroom start slots',showroomMax:'Showroom max slots',
  perkNameUntitled:'Name untitled per week',perkNameFee:'Name fee',perkRename:'Renames per week',perkRenameFee:'Rename fee',perkGifts:'Gifts per week',perkGiftCoins:'Gift max coins',perkGiftSup:'Gift max of each supply',
  perkClearance:'Clearance per day',perkForge:'Forge per day',perkForgePaint:'Forge paint cost',perkPaintOver:'Paint over per day',perkPaintOverPaint:'Paint over paint cost',perkSpotlight:'Spotlight per day'};
async function openEco(){
  const cur=(await get(r('config/eco'))).val()||{};
  const h=`<p class="mjsub">${esc(tx('Changes apply to everyone right away. Yellow rows are changed from the starting values.','التغييرات تطبق على الكل فورًا. الأسطر الصفراء متغيّرة عن القيم الأصلية.'))}</p>`+Object.keys(ECO_LABEL).map(k=>`<div class="ecorow ${cur[k]!=null?'chg':''}"><span class="grow">${esc(ECO_LABEL[k])}</span><input type="number" step="any" data-k="${k}" value="${E(k)}"></div>`).join('')
    +`<div class="pacts" style="margin-top:10px"><button class="pri" data-save>${esc(tx('Save changes','احفظ'))}</button><button data-reset>${esc(tx('Reset all','رجّع الكل'))}</button></div>`;
  const el=page('admEco','💰 '+tx('Economy','الاقتصاد'),h);
  el.querySelector('[data-save]').onclick=async()=>{const o={},ch={};el.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k,v=+i.value;if(!isFinite(v)||v<0)return;if(v!==E(k)){ch[k]=v}o[k]=v===X.ECO0?.[k]?null:v});
    if(!Object.keys(ch).length){D.toast(tx('Nothing changed.','ما تغيّر شي.'));return}
    try{await update(r('config/eco'),ch);adminLog('economy',ch);D.toast('✓');openEco()}catch(e){D.wErr(e)}};
  el.querySelector('[data-reset]').onclick=()=>D.ask(tx('Reset every number to the starting values?','ترجّع كل الأرقام للقيم الأصلية؟'),tx('Reset','رجّع'),async()=>{await remove(r('config/eco')).catch(D.wErr);adminLog('economy reset',{});openEco()});
}

/* ---------- announcement ---------- */
async function openAnn(){
  const cur=(await get(r('config/ann'))).val();
  const ends=[[3600000,tx('1 hour','ساعة')],[6*3600000,tx('6 hours','٦ ساعات')],[86400000,tx('1 day','يوم')],[3*86400000,tx('3 days','٣ أيام')],[7*86400000,tx('1 week','أسبوع')],[30*86400000,tx('1 month','شهر')],[0,tx('Until removed','لين أشيله')]];
  const h=`${cur&&cur.text?`<div class="feeline">📢 ${esc(cur.text)}<br>${esc(cur.ar||'')}<br>${cur.until?esc(tx('Ends','ينتهي')+' '+new Date(cur.until).toLocaleString()):esc(tx('Until removed','لين أشيله'))}</div><button data-rm class="danger">${esc(tx('Remove banner','شيل الإعلان'))}</button>`:''}
    <textarea class="mjinput" data-en maxlength="160" placeholder="English" style="min-height:70px"></textarea><textarea class="mjinput" data-ar maxlength="160" placeholder="العربي" dir="rtl" style="min-height:70px"></textarea>
    <div class="mjsec">${esc(tx('Show as','يطلع كـ'))}</div><div class="filt"><button data-how="ban" class="on">📢 ${esc(tx('Main-menu banner','إعلان بالقائمة'))}</button><button data-how="not">🔔 ${esc(tx('Notification to everyone','تنبيه للكل'))}</button></div>
    <div class="mjsec">${esc(tx('Ends after','ينتهي بعد'))}</div><div class="filt">${ends.map(([ms,n],i)=>`<button data-end="${ms}" class="${i===2?'on':''}">${esc(n)}</button>`).join('')}<input type="number" min="1" data-ch placeholder="${esc(tx('or hours','أو ساعات'))}" style="width:90px"></div>
    <button class="pri" data-send style="margin-top:10px">${esc(tx('Send','أرسل'))}</button>`;
  const el=page('admAnn','📢 '+tx('Announcement','إعلان'),h);let how='ban',end=86400000;
  el.querySelectorAll('[data-how]').forEach(b=>b.onclick=()=>{how=b.dataset.how;el.querySelectorAll('[data-how]').forEach(x=>x.classList.toggle('on',x===b))});
  el.querySelectorAll('[data-end]').forEach(b=>b.onclick=()=>{end=+b.dataset.end;el.querySelectorAll('[data-end]').forEach(x=>x.classList.toggle('on',x===b))});
  const rm=el.querySelector('[data-rm]');if(rm)rm.onclick=async()=>{await remove(r('config/ann')).catch(D.wErr);adminLog('announcement removed',{});openAnn()};
  el.querySelector('[data-send]').onclick=async()=>{const en=el.querySelector('[data-en]').value.trim(),a=el.querySelector('[data-ar]').value.trim();if(!en&&!a){D.toast(tx('Write the message first.','اكتب الرسالة أول.'),true);return}
    const ch=+el.querySelector('[data-ch]').value;if(ch>0)end=ch*3600000;
    try{if(how==='ban'){await set(r('config/ann'),{text:en||a,ar:a||en,until:end?D.now()+end:null,at:serverTimestamp()})}
      else{const us=(await get(r('users'))).val()||{},o={};for(const id of Object.keys(us)){if(!D.okId(id)||id===D.me)continue;const k=push(r('notifs/'+id)).key;o[`notifs/${id}/${k}`]={type:'ann',from:D.me,fromName:'Admin',word:(D.ui==='ar'?a||en:en||a).slice(0,120),at:serverTimestamp()}}await update(D.ref(D.db),o)}
      adminLog('announcement',{how,text:en||a});D.toast('✓');openAnn()}catch(e){D.wErr(e)}};
}

/* ---------- gift everyone ---------- */
function openGiftAll(){
  const h=`${['coins','paint','canvas','wood'].map(k=>`<div class="ecorow"><span class="grow">${{coins:'🪙 Coins',paint:'🎨 Paint',canvas:'🖼️ Canvas',wood:'🪵 Wood'}[k]}</span><input type="number" min="0" data-k="${k}" value="0"></div>`).join('')}
    <input class="mjinput" data-note maxlength="80" placeholder="${esc(tx('Note (optional)','ملاحظة (اختياري)'))}">
    <div class="mjsec">${esc(tx('Who gets it','مين ياخذها'))}</div><div class="filt"><button data-who="all" class="on">${esc(tx('Everyone','الكل'))}</button><button data-who="on">${esc(tx('Online right now','المتصلين الحين'))}</button><button data-who="early">${esc(tx('Early players','اللاعبين الأوائل'))}</button><button data-who="lv">${esc(tx('Minimum level','أقل مستوى'))}</button></div>
    <div data-extra></div><button class="pri" data-send style="margin-top:10px">🎁 ${esc(tx('Send gift','أرسل الهدية'))}</button>`;
  const el=page('admGift','🎁 '+tx('Gift everyone','هدية للكل'),h);let who='all';
  const ex=el.querySelector('[data-extra]');
  el.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{who=b.dataset.who;el.querySelectorAll('[data-who]').forEach(x=>x.classList.toggle('on',x===b));
    ex.innerHTML=who==='early'?`<p class="mjsub">${esc(tx('Joined before:','سجلوا قبل:'))}</p><input type="date" class="mjinput" data-date>`:who==='lv'?`<input type="number" class="mjinput" data-minlv min="1" max="100" value="5">`:''});
  el.querySelector('[data-send]').onclick=async()=>{const g={};el.querySelectorAll('[data-k]').forEach(i=>{const n=Math.max(0,Math.round(+i.value||0));if(n)g[i.dataset.k]=n});
    if(!Object.keys(g).length){D.toast(tx('Pick something to give.','اختر شي تعطيه.'),true);return}
    const note=el.querySelector('[data-note]').value.trim().slice(0,80);
    try{const [us,on]=await Promise.all([get(r('users')),who==='on'?get(r('online')):Promise.resolve(null)]);const U=us.val()||{},ON=on?on.val()||{}:null;
      const dt=who==='early'?new Date((el.querySelector('[data-date]')||{}).value||0).getTime():0,ml=who==='lv'?+(el.querySelector('[data-minlv]')||{}).value||1:0;
      const ids=Object.keys(U).filter(id=>D.okId(id)&&id!==D.me&&(who!=='on'||ON[id])&&(who!=='early'||(+U[id].createdAt||0)<dt)&&(who!=='lv'||D.levelOf(U[id].xp|0)>=ml));
      D.ask(tx(`Send this gift to ${ids.length} players?`,`ترسل الهدية لـ ${ids.length} لاعب؟`),tx('Send','أرسل'),async()=>{const o={};
        for(const id of ids){const k=push(r('gifts/'+id)).key;o[`gifts/${id}/${k}`]={...g,note:note||null,from:D.me,fromName:'Admin',kind:'gift',at:serverTimestamp()}}
        await update(D.ref(D.db),o);adminLog('gift everyone',{who,players:ids.length,...g});D.toast('🎁 ✓')});
    }catch(e){D.wErr(e)}};
}

/* ---------- Museum tools: broken paintings (restore), forgeries, recent sales ---------- */
async function openMuseTools(){
  const s=await get(query(r('posts'),orderByChild('st'),D.equalTo('x'),limitToLast(100)));const brk=[],P={};s.forEach(c=>{const v=c.val();if(v){P[c.key]=v;if(v.brk)brk.push(c.key)}});
  let forged=[];try{const all=(await get(query(r('posts'),orderByChild('real/u'),startAt('0')))).val()||{};forged=Object.keys(all).filter(k=>all[k]&&all[k].real);Object.assign(P,all)}catch(e){}
  const hs=await get(query(r('hof'),orderByChild('at'),limitToLast(30)));const sales=[];hs.forEach(c=>{sales.push(c.val())});sales.reverse();
  const h=`<div class="mjsec">🔨 ${esc(tx('Broken paintings','لوحات مفكّكة'))} · ${brk.length}</div>`+brk.map(k=>{const p=P[k],b=p.brk;return `<div class="hrow"><span style="width:58px">${X.framed({img:p.img,fr:b.fr})}</span><div class="grow"><b>${esc(p.word||tx('Untitled','بدون اسم'))}</b><span class="ltag">${esc(tx('Broken by','فكّكها'))} ${esc(b.byName||'?')} · ${esc(D.fmtTime(b.at))}</span></div><button class="mini" data-rs="${esc(k)}">↩️ ${esc(tx('Restore','رجّعها'))}</button></div>`}).join('')
    +`<div class="mjsec">🥷 ${esc(tx('Forged paintings','لوحات مزوّرة'))} · ${forged.length}</div>`+forged.map(k=>{const p=P[k];return `<div class="hrow" data-op="${esc(k)}"><span style="width:58px">${X.framed(p)}</span><div class="grow"><b>${esc(p.word||tx('Untitled','بدون اسم'))}</b><span class="ltag">${esc(tx('Shows','يطلع'))} ${esc(p.name)} · ${esc(tx('real','الحقيقي'))} ${esc(p.real.n)}</span></div></div>`}).join('')
    +`<div class="mjsec">💰 ${esc(tx('Recent sales','آخر المبيعات'))}</div>`+sales.map(x=>`<div class="hrow" data-op="${esc(x.pid)}"><div class="grow"><b>${esc(x.word||tx('Untitled','بدون اسم'))} · 🪙 ${fmt(x.a)}</b><span class="ltag">${esc(x.selName||'?')} → ${esc(x.ownName||'?')} · ${esc(D.fmtTime(x.at))}</span></div></div>`).join('')
    +`<p class="mjsub">${esc(tx('Open a painting to remove it, undo its last sale or fix a forgery.','افتح لوحة عشان تحذفها أو تتراجع عن آخر بيعة أو تصلّح التزوير.'))}</p>`;
  const el=page('admMuse','🏛️ '+tx('Museum tools','أدوات المتحف'),h);
  el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>X.openPainting(b.dataset.op));
  el.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>restoreBroken(b.dataset.rs,P[b.dataset.rs]));
}
function restoreBroken(pid,p){
  const b=p.brk;D.ask(tx(`Give “${p.word||'Untitled'}” back to ${b.byName} with its frame and name value? The supplies they got are taken back (only what they still have).`,`ترجع “${p.word||'بدون اسم'}” لـ ${b.byName} مع البرواز وقيمة الاسم؟ الأدوات اللي أخذها تنسحب (بس اللي باقي عنده).`),tx('Restore','رجّعها'),async()=>{
    try{const v=(await get(r('users/'+b.by))).val()||{},sup=v.sup||{};
      const o={[`posts/${pid}/own`]:b.by,[`posts/${pid}/ownName`]:b.byName,[`posts/${pid}/st`]:null,[`posts/${pid}/cp`]:null,[`posts/${pid}/fr`]:b.fr||null,[`posts/${pid}/mp`]:b.mp||null,[`posts/${pid}/brk`]:null,
        [`posts/${pid}/rd`]:(p.rd|0)+1,[`drafts/${b.by}/${pid}`]:serverTimestamp(),[`users/${b.by}/sup/canvas`]:Math.max(0,(sup.canvas|0)-(b.canvas|0)),[`users/${b.by}/sup/wood`]:Math.max(0,(sup.wood|0)-(b.wood|0))};
      await update(D.ref(D.db),o);adminLog('restore painting',{pid,to:b.byName,word:p.word||''});D.toast('✓');openMuseTools()}catch(e){D.wErr(e)}});
}

/* ---------- Hang on my wall (admin featured paintings) ---------- */
X.hangOnWall=function(p){
  let gift=false;
  popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('Hang on my wall','علّقها على جداري'))}</h2><p class="mjsub">${esc(tx('A copy shows in your Showroom with ⭐ Featured. The painting stays with its owner.','نسخة تطلع في معرضك مع ⭐ مميّزة. اللوحة تبقى مع صاحبها.'))}</p>
    <label style="display:flex;gap:8px;align-items:center;justify-content:center"><input type="checkbox" data-g> 🎁 ${esc(tx('Also send the artist a gift','وأرسل للرسّام هدية'))}</label>`,
    [{t:tx('Hang it','علّقها'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=[...document.querySelectorAll('.mjwrap')].pop();
  w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();gift=w.querySelector('[data-g]').checked;w.remove();
    const done=async(sent)=>{try{const k=push(r('wall')).key,o={[`wall/${k}`]:{pid:p.pid,at:serverTimestamp()}};
        o[`feed/${push(r('feed')).key}`]={t:'wall',by:D.me,u:p.uid,n:String(p.name||'').slice(0,20),pid:p.pid,w:String(p.word||'').slice(0,40),at:serverTimestamp()}; // Feed
        o[`posts/${p.pid}/hist/${push(r('posts/'+p.pid+'/hist')).key}`]={t:'wall',back:Object.values(p.hist||{}).some(x=>x&&x.t==='unwall')?1:null,n:String((p.own?p.ownName:p.name)||'').slice(0,20),at:serverTimestamp()}; // Passport stamp
        // always tell the artist in their notifications (with the gift and note, if any)
        const nk=push(r('notifs/'+p.uid)).key,nt={type:'hang',from:D.me,fromName:'Admin',pid:p.pid,word:p.word||'',at:serverTimestamp()};
        if(sent&&typeof sent==='object'){const parts=[];if(sent.coins)parts.push('🪙 '+sent.coins);for(const [s2,e2] of [['paint','🎨'],['canvas','🖼️'],['wood','🪵']])if(sent[s2])parts.push(e2+' '+sent[s2]);if(sent.frame)parts.push('🖼️ '+(X.frameName?X.frameName(sent.frame):sent.frame));
          nt.gift=parts.join(' · ').slice(0,120);if(sent.note)nt.text=String(sent.note).slice(0,60)}
        o[`notifs/${p.uid}/${nk}`]=nt;
        await update(D.ref(D.db),o);adminLog('hang on wall',{pid:p.pid,artist:p.name,gift:!!sent});D.toast('⭐ ✓')}catch(err){D.wErr(err)}};
    if(gift)X.openGift(p.uid,p.name,{kind:'wall',done:g=>done(g||true)});else done(false);
  };
};
async function openWall(){
  const w=(await get(r('wall'))).val()||{};const L0=Object.entries(w).filter(([k,v])=>v&&D.okPid(v.pid)).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0));
  await Promise.all(L0.map(([k,v])=>X.loadP(v.pid)));
  const row=([k,v])=>{const p=D.postCache[v.pid]||{};return `<div class="hrow"><span style="width:58px" data-op="${esc(v.pid)}">${X.framed(p)}</span><div class="grow"><b>${esc(p.word||tx('Untitled','بدون اسم'))}</b><span class="ltag">${esc(tx('by','بريشة'))} ${esc(p.name||'?')}</span></div>
    <button class="mini" data-ar="${esc(k)}" data-v="${v.arch?0:1}">${esc(v.arch?tx('Put back','رجّعها'):tx('Archive','أرشف'))}</button><button class="mini danger" data-del="${esc(k)}">🗑️</button></div>`};
  const h=`<div class="mjsec">⭐ ${esc(tx('On my wall','على جداري'))}</div>${L0.filter(x=>!x[1].arch).map(row).join('')||`<p class="mjsub">${esc(tx('Open any painting and tap “Hang on my wall”.','افتح أي لوحة واضغط “علّقها على جداري”.'))}</p>`}
    <div class="mjsec">🗄️ ${esc(tx('Archive','الأرشيف'))}</div>${L0.filter(x=>x[1].arch).map(row).join('')||'<p class="mjsub">—</p>'}`;
  const el=page('admWall','⭐ '+tx('My wall','جداري'),h);
  el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>X.openPainting(b.dataset.op));
  el.querySelectorAll('[data-ar]').forEach(b=>b.onclick=async()=>{await update(r('wall/'+b.dataset.ar),{arch:b.dataset.v==='1'?true:null}).catch(D.wErr);adminLog(b.dataset.v==='1'?'archive featured':'unarchive featured',{});openWall()});
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>D.ask(tx('Delete it from your wall?','تحذفها من جدارك؟'),tx('Delete','احذف'),async()=>{const wv=(await get(r('wall/'+b.dataset.del)).catch(()=>null));const wp=wv&&wv.val()&&wv.val().pid;const o={['wall/'+b.dataset.del]:null};if(wp&&D.okPid(wp))o[`posts/${wp}/hist/${push(r('posts/'+wp+'/hist')).key}`]={t:'unwall',at:serverTimestamp()};await update(D.ref(D.db),o).catch(D.wErr);adminLog('delete featured',{});openWall()}));
}
X.wallMenu=k=>openWall();

/* ---------- live words ---------- */
let wCat='animals';
async function openWords(){
  const live=(await get(r('config/words'))).val()||{},x=live[wCat]||{},base=D.BASE_WORDS[wCat]||[[],[],[]],del=x.del||{};
  const cats=Object.keys(D.CATEGORIES).filter(k=>!D.CATEGORIES[k].custom&&!D.CATEGORIES[k].mix);
  const nm=k=>{const c=D.CATEGORIES[k];return c?c.name[ar()?1:0]:k};
  const ws=(await get(r('wordStats')).catch(()=>null))?.val()||{};
  const stat=[...Object.entries(ws)].filter(([k])=>k.startsWith(wCat+'_'));
  const top=(f,n)=>stat.filter(s=>s[1][f]).sort((a,b)=>b[1][f]-a[1][f]).slice(0,n).map(s=>s[0].slice(wCat.length+1)).join(', ')||'—';
  const lvn=[tx('Easy','سهل'),tx('Medium','متوسط'),tx('Hard','صعب')];
  const h=`<div class="filt">${cats.map(k=>`<button data-wc="${k}" class="${k===wCat?'on':''}">${esc(nm(k))}</button>`).join('')}<button data-newcat>+ ${esc(tx('New category','فئة جديدة'))}</button></div>
    <p class="mjsub">${esc(tx('Tap a word to remove it. Add new words one per line: English|Arabic. Changes reach new games right away.','اضغط على كلمة عشان تشيلها. أضف كلمات جديدة كل وحدة بسطر: English|عربي. التغييرات توصل للألعاب الجديدة فورًا.'))}</p>
    ${[0,1,2].map(i=>`<div class="mjsec">${esc(lvn[i])} · ${base[i].filter(w=>!del[w.k]).length}</div><div class="filt" style="flex-wrap:wrap">${base[i].map(w=>`<button data-wk="${esc(w.k)}" style="${del[w.k]?'text-decoration:line-through;opacity:.45':''}">${esc(ar()?w.ar:w.en)}</button>`).join('')}</div>
      <textarea class="wordbox" data-add="${i}" placeholder="New word|كلمة جديدة">${esc(String((x.add||{})[i]||''))}</textarea>`).join('')}
    <button class="pri" data-save style="margin-top:10px">${esc(tx('Save words','احفظ الكلمات'))}</button>
    <div class="mjsec">📊 ${esc(tx('Stats','إحصائيات'))}</div><p class="mjsub">✅ ${esc(tx('Most guessed','الأكثر تخمين'))}: ${esc(top('g',10))}<br>❌ ${esc(tx('Never guessed','ما انخمنت'))}: ${esc(stat.filter(s=>s[1].n&&!s[1].g).slice(0,10).map(s=>s[0].slice(wCat.length+1)).join(', ')||'—')}<br>🚫 ${esc(tx('Blocked','محظورة'))}: ${esc(top('b',10))}</p>`;
  const el=page('admWords','🔤 '+tx('Words','الكلمات'),h);
  const nd={...del};
  el.querySelectorAll('[data-wc]').forEach(b=>b.onclick=()=>{wCat=b.dataset.wc;openWords()});
  el.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>{const k=b.dataset.wk;if(nd[k])delete nd[k];else nd[k]=true;b.style.textDecoration=nd[k]?'line-through':'';b.style.opacity=nd[k]?.45:1});
  el.querySelector('[data-save]').onclick=async()=>{const add={};el.querySelectorAll('[data-add]').forEach(t=>{const v=t.value.split('\n').map(l=>l.trim()).filter(l=>l&&l.length<=60).join('\n');if(v)add[t.dataset.add]=v});
    try{await set(r('config/words/'+wCat),{...(x.name?{name:x.name,group:x.group}:{}),add:Object.keys(add).length?add:null,del:Object.keys(nd).length?nd:null});adminLog('words',{cat:wCat});D.toast('✓')}catch(e){D.wErr(e)}};
  el.querySelector('[data-newcat]').onclick=()=>{
    popup(`<h2>+ ${esc(tx('New category','فئة جديدة'))}</h2><input class="mjinput" data-en placeholder="English name"><input class="mjinput" data-ar dir="rtl" placeholder="الاسم بالعربي" style="margin-top:6px">`,[{t:tx('Create','سوّها'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
    const w=[...document.querySelectorAll('.mjwrap')].pop();w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const en=w.querySelector('[data-en]').value.trim(),a=w.querySelector('[data-ar]').value.trim();if(!en)return;
      const key=('c_'+en.toLowerCase().replace(/[^a-z0-9]+/g,'_')).slice(0,30);w.remove();
      try{await set(r('config/words/'+key),{name:[en,a||en],group:'everyday'});adminLog('new category',{en});wCat=key;D.BASE_WORDS[key]=[[],[],[]];openWords()}catch(err){D.wErr(err)}};
  };
}

/* ---------- events and log ---------- */
async function openEvents(){
  const ev=(await get(r('config/events'))).val()||{};
  const h=[['ramadan','🌙 '+tx('Ramadan','رمضان')],['eid','🎈 '+tx('Eid','العيد')]].map(([k,n])=>`<div class="mjrow"><div class="grow"><b>${esc(n)}</b><small>${esc(tx('Event items show in the Shop while this is on.','أغراض المناسبة تطلع بالمتجر وهي شغالة.'))}</small></div><button data-ev="${k}" class="${ev[k]?'pri':''}">${esc(ev[k]?tx('On','شغّال'):tx('Off','طافي'))}</button></div>`).join('');
  const el=page('admEv','🌙 '+tx('Events','المناسبات'),h);
  el.querySelectorAll('[data-ev]').forEach(b=>b.onclick=async()=>{const k=b.dataset.ev;await set(r('config/events/'+k),ev[k]?null:true).catch(D.wErr);adminLog('event',{[k]:!ev[k]});openEvents()});
}
async function openLog(){
  const s=await get(query(r('adminLog'),limitToLast(200)));const L0=[];s.forEach(c=>{L0.push(c.val())});L0.reverse();
  page('admLog','📜 '+tx('Log','السجل'),L0.map(x=>`<div class="logrow"><b>${esc(x.what||x.act||'?')}</b> · <span class="ltag">${esc(D.fmtTime(x.at))}</span><br><span class="ltag">${esc(JSON.stringify(x.info||x.data||{}).slice(0,200))}</span></div>`).join('')||`<p class="mjsub">${esc(tx('Nothing yet.','ما في شي للحين.'))}</p>`);
}

/* ---------- mute & ban for everyone (checked on this device) ---------- */
let modOff=null,modFor='';
X.isMuted=()=>!!(X.myMod&&X.myMod.mute>D.now());
function watchMod(){
  if(modOff)modOff();X.myMod={};if(!D.me||D.isAdmin)return;
  modOff=onValue(r('mod/'+D.me),s=>{const m=s.val()||{};X.myMod=m;
    if(m.ban>D.now()){document.body.innerHTML=`<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;font-family:system-ui"><div style="font-size:60px">⛔</div><h2>${esc(tx('Your account is banned','حسابك محظور'))}</h2><p>${esc(m.ban>=NEVER?tx('This ban has no end date.','هذا الحظر ما له نهاية.'):tx('Until','لين')+' '+new Date(m.ban).toLocaleString())}</p>${m.why?`<p>${esc(m.why)}</p>`:''}</div>`}
    document.querySelectorAll('#chinp2,#dminp,#cminp,[data-cinp]').forEach(i=>{i.disabled=m.mute>D.now();if(m.mute>D.now())i.placeholder='🔇 '+tx('You are muted','إنت مكتوم')});
  },()=>{});
}

X.adm={openInbox,openPlayers,playerCard,setLevel,modSet,takeBack,openMod,openEco,openAnn,openGiftAll,openMuseTools,openWall,openWords,openEvents,openLog};
export function init(){
  onValue(r('config/words'),s=>{try{D.applyLiveWords(s.val())}catch(e){console.warn('words',e)}},()=>{});
  setInterval(()=>{if(!D.acct){modFor='';return}if(modFor===D.me)return;modFor=D.me;watchMod()},900);
}
