/* Express your art 2.0 · the room (Create a game / waiting for players).
   One screen: code card, players as round avatars with live status, one settings card, one big button.
   The old lobby parts stay hidden in the page because app.js still talks to them.
   Status: ready · not ready · away (left the app or tab) · offline (lost signal, removed after 2 minutes). */
const X=window.DGX,D=X.D;
const {tx,popup}=X;
const {esc,r,get,set,update,$,serverTimestamp}=D;
const OFF_MS=2*6e4; // a player who lost signal, or left the app, is removed after 2 minutes
const COMMON=['animals','food','objects','places','sports','jobs','kuwait'];

const css=document.createElement('style');css.textContent=`
#lobby{padding:12px 14px calc(190px + env(safe-area-inset-bottom))!important;gap:14px!important;color:#1d1b2e}
#lobby>*:not(#rm2){display:none!important}
:root{--rk:#1d1b2e;--rh:#f1f0fa;--rt:#55516e;--rm:#8a86a3;--rs:#231f38;--rst:#fff;--rc:#fff;--rl:#e2dff0;--rb:#3b5bfd;--ro:#c96a00;--rr:#fde8ea;--rrt:#e0283c;--rg:#e3f7ea;--rgt:#1f8f4e;--ry:#fff3c7;--ryt:#8a5a00}
@media (prefers-color-scheme:dark){:root:not([data-th=light]){--rk:#f2f3f5;--rh:#2b2d38;--rt:#d5d3e4;--rm:#a5a3b8;--rs:#f2f3f5;--rst:#1d1b2e;--rc:#1e2028;--rl:#3a3c49;--rb:#8ea2ff;--ro:#ffb454;--rr:#4a2027;--rrt:#ff8a95;--rg:#173a28;--rgt:#7be0a6;--ry:#4a3a10;--ryt:#ffd76a}}
:root[data-th=dark]{--rk:#f2f3f5;--rh:#2b2d38;--rt:#d5d3e4;--rm:#a5a3b8;--rs:#f2f3f5;--rst:#1d1b2e;--rc:#1e2028;--rl:#3a3c49;--rb:#8ea2ff;--ro:#ffb454;--rr:#4a2027;--rrt:#ff8a95;--rg:#173a28;--rgt:#7be0a6;--ry:#4a3a10;--ryt:#ffd76a}
#lobby:not([hidden])::before{content:'';position:fixed;inset:0;background:var(--bg);z-index:-1}
#rm2{display:flex;flex-direction:column;gap:14px}
.rmtop{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px}
.rmtop .lv{background:var(--rr);color:var(--rrt);border:0;border-radius:18px;padding:10px 16px;font-weight:900;font-size:16px;min-height:0}
.rmtop h1{margin:0;font-size:21px;font-weight:900;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--rk)}
.rmtop [data-chat]{width:46px;height:46px;border-radius:50%;background:var(--rh);border:0;position:relative;display:grid;place-items:center;padding:0;font-size:21px;min-height:0}
.rmtop [data-chat] svg{display:none}.rmtop [data-chat]::before{content:'💬'}.rmtop [data-chat] .dotn{position:absolute;top:-4px;inset-inline-end:-4px}
.rmcode{background:linear-gradient(105deg,#7a5cff,#ff5c9e);border-radius:24px;padding:14px 16px;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px}
.rmcode small{display:block;font-weight:800;font-size:12px;opacity:.9}.rmcode .c{font-size:33px;font-weight:900;letter-spacing:.2em;line-height:1.1;direction:ltr}
.rmcode .b{display:flex;gap:6px;flex:none}.rmcode button{background:#fff;color:#6a4cff;border:0;border-radius:15px;padding:10px 12px;font-weight:900;font-size:14.5px;min-height:0;white-space:nowrap}
.rmph{display:flex;justify-content:space-between;align-items:baseline;margin:0 4px}.rmph b{color:var(--rk);font-size:18px;font-weight:900}.rmph b i{font-style:normal;color:var(--rrt);font-size:14px}.rmph span{color:var(--rm);font-weight:800;font-size:14px}
.rmpl{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 4px;margin-top:12px}.rmpl.many{grid-template-columns:repeat(5,1fr)}
.rmp{background:none;border:0;padding:0;min-height:0;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;color:var(--rk);box-shadow:none}
.rmp .ring{position:relative;width:64px;height:64px;border-radius:50%;margin-bottom:3px}.many .rmp .ring{width:54px;height:54px}
.rmp .ring>.av{width:100%!important;height:100%!important;font-size:24px!important;border-radius:50%}
.rmp .cr{position:absolute;top:-17px;left:50%;transform:translateX(-50%);font-size:19px;z-index:2;line-height:1}
.rmp .rsb{position:absolute;right:-3px;bottom:-3px;width:23px;height:23px;border-radius:50%;border:3px solid var(--bg);display:grid;place-items:center;font-size:11px;font-weight:900;color:#fff;z-index:2;line-height:1}
.rmp .rsb.ok{background:#2ecc71}.rmp .rsb.aw{background:#ffc83d}.rmp .rsb.of{background:#e0283c}
.rmp b{font-size:13.5px;font-weight:900;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rmp small{font-size:12px;color:var(--rm);font-weight:600;white-space:nowrap}.many .rmp small{font-size:11px;letter-spacing:-.2px}
.rmp.aw .ring>.av,.rmp.of .ring>.av{filter:grayscale(1);opacity:.5}.rmp.aw small{color:var(--ro);font-weight:900}.rmp.of small{color:var(--rrt);font-weight:900}
.rmp.nw .ring{box-shadow:0 0 0 3px var(--bg),0 0 0 6px #ffcf3d,0 0 16px 4px #ffcf3d88;animation:rmin .5s ease-out}.rmp.nw small{color:var(--ro);font-weight:900}
@keyframes rmin{0%{transform:scale(.3)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
.rmp.inv .ring{border:2.5px dashed #bdb8d6;display:grid;place-items:center;font-size:28px;color:#a9a4c6;font-weight:500;box-sizing:border-box}.rmp.inv b{color:var(--rb)}
.rmset{background:var(--rc);border-radius:22px;padding:14px 16px;box-shadow:0 2px 14px rgba(40,30,90,.09)}
.rmset .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.rmset .h b{color:var(--rk);font-size:17px;font-weight:900}.rmset .h button{background:none;border:0;color:var(--rb);font-weight:900;font-size:16px;padding:4px;min-height:0}.rmset .h span{color:var(--rm);font-weight:800;font-size:14.5px}
.rmset .cs{display:flex;flex-wrap:wrap;gap:7px}.rmset .cs i{font-style:normal;background:var(--rh);border-radius:13px;padding:7px 11px;font-weight:800;font-size:14px;color:var(--rt)}
.rmgo{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(82px + env(safe-area-inset-bottom));width:min(612px,calc(100% - 28px));z-index:40;border:0;border-radius:22px;padding:13px 12px;color:#fff;font-weight:900;font-size:20px;display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1.25}
.rmgo small{font-size:13.5px;font-weight:700;opacity:.95}
.rmgo.g{background:#2a9d5c;box-shadow:0 6px 22px rgba(42,157,92,.35)}.rmgo.b{background:#3b5bfd;box-shadow:0 6px 22px rgba(59,91,253,.35)}.rmgo.d{background:#c9c6da;box-shadow:none;opacity:1}.rmgo.r{background:var(--rg);color:var(--rgt);box-shadow:none}
#lobby:not([hidden])~#ftoast{bottom:calc(166px + env(safe-area-inset-bottom))}
/* dark theme: these pages are drawn on light paper, so their words must stay dark */
#setPg,#chPg,#feedPg,#folPg,#fcPg,#alertsPg,#artPg,#game,#end,#shopPg .mjrow.spk{color-scheme:light;--bg:#fff;--ink:#16171b;--mute:#6b6e76;--line:#e6e7eb;--panel:#f4f5f7;--blue2:#e8edff;color:var(--ink)}
#musePg2 .mshead h1{color:var(--ink)}#artPg .szb{color:#1d1b2e}.lvlcard .roadtag{color:#4a3200!important;opacity:1}
/* sheets */
.mjwrap.sheet .mjpop.rmsh{background:var(--rc);color:var(--rk);gap:12px;padding:10px 16px calc(18px + env(safe-area-inset-bottom));max-height:92dvh}
.rmsh::before{content:'';width:48px;height:5px;border-radius:9px;background:#dcd9ea;margin:0 auto 2px}.rmsh h2{text-align:center;font-weight:900}.rmsh .mjbtns:empty{display:none}
.rmsh .l{display:flex;justify-content:space-between;color:var(--rm);font-weight:900;font-size:14.5px;margin-bottom:6px}
.rmsw{display:flex;background:var(--rh);border-radius:18px;padding:4px}.rmsw button{flex:1;border:0;background:none;border-radius:15px;padding:10px 4px;font-weight:900;font-size:15.5px;color:var(--rt);min-height:0;box-shadow:none}.rmsw button.on{background:var(--rs);color:var(--rst)}
.rm2c{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end}
.rmct{display:flex;flex-wrap:wrap;gap:7px}.rmct button{border:1.5px solid var(--rl);background:var(--rc);color:var(--rt);border-radius:15px;padding:8px 12px;font-weight:800;font-size:14.5px;min-height:0;box-shadow:none}.rmct button.on{background:#3b5bfd;border-color:var(--rb);color:#fff}
.rmcg{margin-top:10px}.rmcg>b{color:var(--rk);display:block;font-size:14.5px;margin-bottom:6px}.rmcg>b span{color:#a9a4c6}
.rmmore{background:none!important;border:0;color:var(--rb)!important;font-weight:900;font-size:14.5px;padding:8px 0 0!important;min-height:0;box-shadow:none}
.rmstp{display:flex;align-items:center;gap:14px}.rmstp button{width:42px;height:42px;border-radius:50%;border:0;background:var(--rh);font-size:22px;font-weight:900;padding:0;min-height:0;color:var(--rk)}.rmstp b{font-size:21px;min-width:28px;text-align:center}
.rmfav{border:0;background:var(--rh);color:var(--rt);border-radius:16px;padding:12px 6px;font-weight:900;font-size:14.5px;width:100%;min-height:0}.rmfav.on{background:var(--ry);color:var(--ryt)}
.rmdone{width:100%;border:0;border-radius:18px;background:var(--rs)!important;color:var(--rst)!important;font-weight:900;font-size:18px;padding:14px}
.rmwho{display:flex;align-items:center;gap:14px}.rmwho .av{width:62px!important;height:62px!important;font-size:24px!important}.rmwho b{display:block;font-size:20px;font-weight:900}.rmwho small{font-weight:800;color:var(--rm);font-size:14px}.rmwho small.ok{color:var(--rgt)}.rmwho small.aw{color:var(--ro)}.rmwho small.of{color:var(--rrt)}
.rmbt{width:100%;border:0;border-radius:18px;padding:14px;font-weight:900;font-size:17px;background:var(--rh);color:var(--rk)}.rmbt.r{background:var(--rr);color:var(--rrt)}.rmbt.k{background:var(--rs);color:var(--rst)}.rmbt.o{background:var(--rc);border:1.5px solid var(--rl)}
.rmlv{text-align:center}.rmlv .i{font-size:44px;line-height:1}.rmlv p{color:var(--rm);font-weight:600}
.rminp{width:100%;box-sizing:border-box;border:0;background:var(--rh);border-radius:18px;padding:13px 15px;font-size:16px;color:var(--rk)}
.rmil{display:flex;flex-direction:column;gap:8px;max-height:46dvh;overflow:auto}.rmil .e{color:var(--rm);text-align:center;font-weight:700;margin:14px 0}
.rmil .f{display:flex;align-items:center;gap:12px}.rmil .f>span:first-child{position:relative;flex:none}.rmil .f .av{width:44px!important;height:44px!important}.rmil .f .gd{position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;background:#2ecc71;border:2px solid #fff}
.rmil .f div{flex:1;min-width:0}.rmil .f div b{display:block;font-size:16px}.rmil .f div small{color:var(--rm);font-weight:700}.rmil .f div small.on{color:var(--rgt)}
.rmil .f button{border:0;border-radius:14px;padding:10px 14px;font-weight:900;background:#3b5bfd;color:#fff;font-size:14.5px;min-height:0}.rmil .f button:disabled{background:var(--rg);color:var(--rgt);opacity:1}
/* the bar while looking around */
#rmBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(78px + env(safe-area-inset-bottom));width:min(620px,calc(100% - 20px));z-index:890;background:linear-gradient(105deg,#7a5cff,#ff5c9e);color:#fff;border-radius:20px;padding:9px 10px 9px 14px;display:flex;align-items:center;gap:8px;box-shadow:0 6px 20px rgba(120,60,200,.35);box-sizing:border-box}
[dir=rtl] #rmBar{padding:9px 14px 9px 10px}#rmBar[hidden]{display:none}
#rmBar span{flex:1;min-width:0;font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#rmBar b{font-weight:900}
#rmBar button{flex:none;border:0;background:#fff;color:#6a4cff;border-radius:14px;padding:9px 9px;font-weight:900;font-size:13px;min-height:0}
body.rmb .mjpage,body.rmb section.page,body.rmb #home{padding-bottom:calc(150px + env(safe-area-inset-bottom))!important}
`;document.head.appendChild(css);

/* ---------- who is here ---------- */
let state='',seen=null,isNew={},offAt={},wasReady={};
const hostName=()=>D.nameOf(D.M.hostId);
const roomName=()=>tx(`${hostName()}'s room`,`غرفة ${hostName()}`);
const maxP=()=>Math.min(10,+((D.M.settings||{}).maxp)||10);
const mins=t=>Math.max(1,Math.floor((D.now()-t)/6e4));
const ids=()=>Object.keys(D.players||{}).filter(id=>!D.gone(id)).sort((a,b)=>(D.players[a].joinedAt||0)-(D.players[b].joinedAt||0));
function stat(id){const p=D.players[id]||{};
  if(id!==D.me&&p.aw)return 'aw';
  if(id!==D.me&&D.online&&!D.online.has(id)&&D.presenceReady)return 'of';
  return id===D.M.hostId||p.ready?'ok':'no'}
function statText(id,s){const p=D.players[id]||{};
  return s==='aw'?tx(`away · ${mins(+p.aw||D.now())} min`,`بعيد · ${mins(+p.aw||D.now())} د`):s==='of'?tx('offline','غير متصل'):isNew[id]>D.now()?tx('just joined!','توّه دخل!'):id===D.M.hostId?tx('host','المضيف'):s==='ok'?tx('ready','جاهز'):tx('waiting…','ينتظر…')}
const nReady=L=>L.filter(id=>stat(id)==='ok').length;

/* ---------- the screen ---------- */
let sig='';
function draw(){
  const M=D.M;if(!M||!D.code)return;const lobby=$('lobby');let el=$('rm2');
  if(!el){el=document.createElement('div');el.id='rm2';lobby.appendChild(el);
    el.innerHTML=`<div class="rmtop"><button class="lv" data-lv></button><h1></h1><span data-ch></span></div><div data-code></div><div data-pl></div><div data-st></div><button class="rmgo" data-go></button>`;
    const ch=lobby.querySelector('[data-chat]');if(ch)el.querySelector('[data-ch]').replaceWith(ch);
    el.querySelector('[data-lv]').onclick=()=>askLeave();
    el.querySelector('[data-go]').onclick=go}
  const L=ids(),h=D.isHost(),s=M.settings||{},rd=nReady(L),aw=L.filter(id=>stat(id)==='aw'),of=L.filter(id=>stat(id)==='of'),full=L.length>=maxP();
  const act=L.filter(id=>D.online&&D.online.has(id)).length,cats=[].concat(s.cats||[]);
  const cards=L.map(id=>{const st=stat(id),nw=isNew[id]>D.now()&&st!=='aw'&&st!=='of';
    return `<button class="rmp ${st}${nw?' nw':''}" data-p="${esc(id)}"><span class="ring">${id===M.hostId?'<span class="cr">👑</span>':''}${D.avFor(id,D.nameOf(id))}${st==='ok'?'<span class="rsb ok">✓</span>':st==='aw'?'<span class="rsb aw">🌙</span>':st==='of'?'<span class="rsb of">⚡</span>':''}</span><b>${esc(D.n15(D.nameOf(id)))}</b><small>${esc(statText(id,st))}</small></button>`}).join('')+
    (full?'':`<button class="rmp inv" data-inv1><span class="ring">+</span><b>${esc(tx('Invite','ادعُ'))}</b><small>${esc(tx('friends online','أصدقاء متصلين'))}</small></button>`);
  // the big button
  let bc='',b1='',b2='',dis=false;
  if(h){b1='▶ '+tx('Start game','ابدأ اللعبة');dis=act<2||!cats.length;bc=dis?'d':'g';
    b2=act<2?tx('You need at least 2 players','تحتاج لاعبين اثنين على الأقل'):!cats.length?tx('Pick at least one category','اختر فئة وحدة على الأقل'):aw.length||of.length?'⚠️ '+tx(`${D.n15(D.nameOf((aw[0]||of[0])))} is ${aw.length?'away':'offline'} · start anyway?`,`${D.n15(D.nameOf((aw[0]||of[0])))} ${aw.length?'بعيد':'غير متصل'} · تبدأ على كل حال؟`):tx(`${rd} of ${L.length} ready · you can start now`,`${rd} من ${L.length} جاهزين · تقدر تبدأ الحين`)}
  else{const on=!!(D.players[D.me]||{}).ready;bc=on?'r':'b';b1=on?'✓ '+tx("You're ready",'إنت جاهز'):'✋ '+tx("I'm ready!",'أنا جاهز!');b2=on?tx('Waiting for the host · tap to undo','ننتظر المضيف · اضغط للتراجع'):tx('The host starts the game','المضيف يبدأ اللعبة')}
  const diff={easy:tx('Easy','سهل'),medium:tx('Medium','متوسط'),hard:tx('Hard','صعب')}[s.diff]||s.diff,all=allCats().every(k=>cats.includes(k));
  const chips=[s.pub?'🌍 '+tx('Public','عامة'):'🔒 '+tx('Private','خاصة'),'🎯 '+diff,s.lang==='ar'?'🇰🇼 العربية':'🇬🇧 '+tx('English','إنجليزي'),
    '🐾 '+(all?tx('All categories','كل الفئات'):cats.length?cats.slice(0,3).map(k=>D.catName(k)).join(' · ')+(cats.length>3?' +'+(cats.length-3):''):tx('No categories','ما في فئات')),'⏱️ '+(s.time?s.time+tx('s','ث'):'∞'),
    '🔁 '+tx(`${s.turns||2} ${(s.turns||2)===1?'turn':'turns'} each`,`${s.turns||2} لكل لاعب`),'👥 '+tx(`up to ${maxP()}`,`لين ${maxP()}`)];
  const parts={t:roomName(),pl:`<div class="rmph"><b>👥 ${esc(tx('Players','اللاعبين'))} <bdi>${L.length}/${maxP()}</bdi>${full?` <i>· ${esc(tx('FULL','مليانة'))}</i>`:''}</b><span>${esc([rd+' '+tx('ready','جاهز'),aw.length?aw.length+' '+tx('away','بعيد'):'',of.length?of.length+' '+tx('offline','غير متصل'):''].filter(Boolean).join(' · '))}</span></div><div class="rmpl${L.length+(full?0:1)>4?' many':''}">${cards}</div>`,
    code:`<div class="rmcode"><div><small>${esc(tx('ROOM CODE','رمز الغرفة'))}</small><div class="c">${esc(D.code)}</div></div><div class="b"><button data-cp>📋 ${esc(tx('Copy','انسخ'))}</button><button data-sh>📤 ${esc(tx('Share','شارك'))}</button></div></div>`,
    st:`<div class="rmset"><div class="h"><b>⚙️ ${esc(tx('Game settings','إعدادات اللعبة'))}</b>${h?`<button data-ed>${esc(tx('Edit ›','عدّل ›'))}</button>`:`<span>${esc(tx('host decides','المضيف يقرر'))}</span>`}</div><div class="cs">${chips.map(c=>`<i>${esc(c)}</i>`).join('')}</div></div>`,
    go:`${esc(b1)}<small>${esc(b2)}</small>`,bc,dis,lv:tx('Leave','اطلع')};
  const ns=JSON.stringify(parts);if(ns===sig)return;const old=sig?JSON.parse(sig):{};sig=ns;
  el.querySelector('h1').textContent='🏠 '+parts.t;el.querySelector('[data-lv]').textContent=parts.lv;
  if(old.code!==parts.code){const c=el.querySelector('[data-code]');c.innerHTML=parts.code;c.querySelector('[data-cp]').onclick=copyCode;c.querySelector('[data-sh]').onclick=share}
  if(old.pl!==parts.pl){const p=el.querySelector('[data-pl]');p.innerHTML=parts.pl;p.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>playerSheet(b.dataset.p));const iv=p.querySelector('[data-inv1]');if(iv)iv.onclick=inviteSheet}
  if(old.st!==parts.st){const p=el.querySelector('[data-st]');p.innerHTML=parts.st;const e=p.querySelector('[data-ed]');if(e)e.onclick=()=>editSheet()}
  const g=el.querySelector('[data-go]');g.className='rmgo '+bc;g.disabled=dis;if(old.go!==parts.go)g.innerHTML=parts.go;
}
function go(){
  if(D.isHost()){$('startBtn').disabled=false;$('startBtn').click();return}
  const on=!!(D.players[D.me]||{}).ready;update(r(`rooms/${D.code}/players/${D.me}`),{ready:on?null:true}).catch(D.wErr);
}
const linkOf=()=>location.origin+location.pathname+'#'+D.code;
async function copyText(t,ok){try{await navigator.clipboard.writeText(t);D.toast('📋 '+ok)}catch(e){popup(`<h2>📋</h2><p class="mjbig" style="user-select:all;word-break:break-all">${esc(t)}</p>`,[{t:tx('Close','إغلاق'),pri:1}])}}
const copyCode=()=>copyText(D.code,tx('Code copied','انسخ الرمز'));
async function share(){const text=tx(`Come play Express your art with me! Room code: ${D.code}`,`تعال العب معاي عبّر بفنّك! رمز الغرفة: ${D.code}`);
  if(navigator.share){try{await navigator.share({text,url:linkOf()})}catch(e){}return}
  copyText(text+'\n'+linkOf(),tx('Invite copied','انسخت الدعوة'))}

/* ---------- a player ---------- */
function playerSheet(id){
  const s=stat(id),h=D.isHost(),p=D.players[id]||{};
  const st={ok:'✓ '+(id===D.M.hostId?tx('Host','المضيف'):tx('Ready','جاهز')),no:tx('Not ready yet','للحين مو جاهز'),aw:'🌙 '+tx(`Away · ${mins(+p.aw||D.now())} min`,`بعيد · ${mins(+p.aw||D.now())} د`),of:'⚡ '+tx('Offline','غير متصل')}[s];
  const adm=X.adminUidVal===id;
  const {el,close}=popup(`<div class="rmwho">${D.avFor(id,D.nameOf(id))}<div><b>${esc(D.nameOf(id))}</b><small class="${s}">${esc(st)}${adm?' · ADMIN':p.lvl?' · '+esc(tx('Level','مستوى'))+' '+(p.lvl|0):''}</small></div></div>
    <button class="rmbt" data-o>👤 ${esc(tx('Open profile','افتح الملف'))}</button>${h&&id!==D.me?`<button class="rmbt r" data-k>🚫 ${esc(tx('Remove from room','طلّعه من الغرفة'))}</button>`:''}<button class="rmbt o" data-c>${esc(tx('Cancel','إلغاء'))}</button>`,[],{sheet:1,cls:'rmsh'});
  el.querySelector('[data-o]').onclick=()=>{close();D.openProfile(id,D.nameOf(id))};el.querySelector('[data-c]').onclick=close;
  const k=el.querySelector('[data-k]');if(k)k.onclick=()=>{close();update(r(`rooms/${D.code}/meta/kicked`),{[id]:true}).then(()=>D.toast(tx(`${D.n15(D.nameOf(id))} was removed`,`طلع ${D.n15(D.nameOf(id))} من الغرفة`))).catch(D.wErr)};
}

/* ---------- invite ---------- */
const sent={}; // room+player -> when the invite went out. It can be sent again after a few seconds, and at once if they joined and left
const inHere=id=>!!D.players[id]&&!D.gone(id)&&(id===D.me||D.online.has(id)),isSent=k=>D.now()-(sent[k]||0)<15e3;
async function inviteSheet(){
  const {el}=popup(`<h2>🎮 ${esc(tx('Invite friends','ادعُ ربعك'))}</h2><input class="rminp" data-q maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="🔍 ${esc(tx('Find players by name','ابحث عن لاعب بالاسم'))}"><div class="rmil" data-l><p class="e">…</p></div>`,[],{sheet:1,cls:'rmsh'});
  const box=el.querySelector('[data-l]'),q=el.querySelector('[data-q]'),code=D.code;let ON={};
  const row=(id,n,on,o)=>{const inR=inHere(id),k=code+id,was=!!sent[k]||!!D.players[id],busy=o&&o.room;
    return `<div class="f"><span>${D.avFor(id,n)}${on?'<i class="gd"></i>':''}</span><div><b>${esc(n)}</b><small class="${on?'on':''}">${esc(inR?tx('in this room','في الغرفة'):on?(busy?tx('in a game','في لعبة'):o&&o.act==='draw'?tx('drawing','يرسم'):tx('online','متصل')):tx('offline','غير متصل'))}</small></div>${inR?'':`<button data-iv="${esc(id)}" data-n="${esc(n)}" ${isSent(k)?'disabled':''}>${esc(isSent(k)?tx('✓ Invited','✓ اندعى'):was?tx('Invite again','ادعُه مرة ثانية'):tx('Invite','ادعُ'))}</button>`}</div>`};
  const wire=()=>box.querySelectorAll('[data-iv]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await set(r(`invites/${b.dataset.iv}/${code}`),{from:D.me,fromName:D.acct.name,code,at:serverTimestamp()});sent[code+b.dataset.iv]=D.now();b.textContent=tx('✓ Invited','✓ اندعى')}catch(e){b.disabled=false;D.wErr(e)}});
  const friends=()=>{const F=X.following?X.following():{},bl=D.myBlocks||{};const L=Object.keys(F).filter(id=>D.okId(id)&&!bl[id]&&!inHere(id)).sort((a,b)=>(ON[b]?1:0)-(ON[a]?1:0)||String(F[a].name).localeCompare(String(F[b].name)));
    box.innerHTML=L.length?L.slice(0,50).map(id=>row(id,D.n15(F[id].name||'?'),!!ON[id],ON[id])).join(''):`<p class="e">${esc(tx('Follow players to see them here, or search by name. You can also tap Share.','تابع لاعبين عشان يطلعون هني، أو ابحث بالاسم. وتقدر تضغط شارك.'))}</p>`;wire()};
  try{ON=(await get(r('online'))).val()||{}}catch(e){}friends();
  {let sg='';const iv=setInterval(()=>{if(!el.isConnected||D.code!==code){clearInterval(iv);return}if(D.norm(q.value))return; // someone joined, left, or can be invited again: the list follows
    const n=Object.keys(D.players||{}).map(id=>id+(inHere(id)?1:0)).join()+'|'+Object.keys(sent).filter(isSent).join();if(n!==sg){const f=!sg;sg=n;if(!f)friends()}},700)}
  let t=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const v=D.norm(q.value);if(!v){friends();return}
    try{const s=await get(D.query(r('users'),D.orderByChild('lower'),D.startAt(v),D.endAt(v+'\uf8ff'),D.limitToFirst(8)));if(D.norm(q.value)!==v)return;const L=[];s.forEach(c=>{if(c.key!==D.me&&!(D.myBlocks||{})[c.key])L.push([c.key,c.val()||{}])});
      box.innerHTML=L.length?L.map(([id,u])=>row(id,D.n15(u.name||'?'),!!ON[id],ON[id])).join(''):`<p class="e">${esc(tx('No players found','ما لقينا أحد'))}</p>`;wire()}catch(e){D.wErr(e)}},300)};
}

/* ---------- game settings (host) ---------- */
const allCats=()=>D.CATS.filter(k=>!D.isCustom(k));
let more=false,edEl=null;
function editSheet(){more=false;const {el}=popup(`<div data-e style="display:grid;gap:13px"></div>`,[],{sheet:1,cls:'rmsh',onClose:()=>{edEl=null}});edEl=el;el.dataset.rmed='1';drawEdit()}
function drawEdit(){
  if(!edEl||!document.body.contains(edEl)){edEl=null;return}if(!D.M||!D.isHost()){edEl.remove();edEl=null;return}
  const s=D.M.settings||{},c=[].concat(s.cats||[]),A=allCats(),box=edEl.querySelector('[data-e]');
  const sw=(k,L)=>`<div class="rmsw">${L.map(([v,n])=>`<button data-s="${k}" data-v="${esc(JSON.stringify(v))}" class="${JSON.stringify(v)===JSON.stringify(s[k]===undefined?null:s[k])?'on':''}">${esc(n)}</button>`).join('')}</div>`;
  const chip=k=>`<button data-k="${esc(k)}" class="${c.includes(k)?'on':''}">${esc(D.catName(k))}</button>`,allB=`<button data-k="*" class="${A.every(k=>c.includes(k))?'on':''}">${esc(tx('All','الكل'))}</button>`;
  const com=COMMON.filter(k=>A.includes(k)),G=D.GROUPS,by={};for(const k of A){const g=(D.CATEGORIES[k]||{}).group||'other';(by[g]=by[g]||[]).push(k)}
  const fav=localStorage.getItem('dg_favset')===JSON.stringify(s);
  box.innerHTML=`<h2>⚙️ ${esc(tx('Game settings','إعدادات اللعبة'))}</h2>
   <div><div class="l">${esc(tx('Room type','نوع الغرفة'))}</div>${sw('pub',[[false,'🔒 '+tx('Private','خاصة')],[true,'🌍 '+tx('Public','عامة')]])}</div>
   <div class="rm2c"><div><div class="l">${esc(tx('Difficulty','الصعوبة'))}</div>${sw('diff',[['easy',tx('Easy','سهل')],['medium',tx('Med','وسط')],['hard',tx('Hard','صعب')]])}</div><div><div class="l">${esc(tx('Words in','الكلمات'))}</div>${sw('lang',[['en','EN'],['ar','ع']])}</div></div>
   <div><div class="l"><span>${esc(tx('Categories','الفئات'))}</span><span>${c.filter(k=>A.includes(k)).length} ${esc(tx('picked','مختارة'))}</span></div>${more?`<div class="rmct">${allB}</div>${Object.keys(by).sort((a,b)=>Object.keys(G).indexOf(a)-Object.keys(G).indexOf(b)).map(g=>`<div class="rmcg"><b>${esc(g==='other'?tx('Mix','عشوائي'):D.L2(G[g]||[g,g]))} <span>${by[g].filter(k=>c.includes(k)).length}/${by[g].length}</span></b><div class="rmct">${by[g].map(chip).join('')}</div></div>`).join('')}<button class="rmmore" data-m>− ${esc(tx('Show less','اعرض أقل'))}</button>`
     :`<div class="rmct">${allB}${com.map(chip).join('')}</div>${A.length>com.length?`<button class="rmmore" data-m>+ ${esc(tx(`${A.length-com.length} more categories ›`,`${A.length-com.length} فئة زيادة ›`))}</button>`:''}`}</div>
   <div><div class="l"><span>⏱️ ${esc(tx('Time per turn','وقت كل دور'))}</span></div>${sw('time',[[30,'30'+tx('s','ث')],[80,'80'+tx('s','ث')],[160,'160'+tx('s','ث')],[0,'∞']])}</div>
   <div><div class="l"><span>🔁 ${esc(tx('Turns each','أدوار كل لاعب'))}</span></div>${sw('turns',[1,2,3,4,5].map(n=>[n,String(n)]))}</div>
   <div class="rm2c"><div><div class="l">${esc(tx('Max players','أكثر عدد'))}</div><div class="rmstp"><button data-d="-1" aria-label="minus">−</button><b>${maxP()}</b><button data-d="1" aria-label="plus">+</button></div></div><button class="rmfav${fav?' on':''}" data-f>${fav?'⭐ '+esc(tx('Saved','انحفظت')):'⭐ '+esc(tx('Save as favourite','احفظها كمفضّلة'))}</button></div>
   <button class="rmdone" data-x>${esc(tx('Done','تم'))}</button>`;
  const sv=o=>{D.saveSet(o);drawEdit()};
  box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>sv({[b.dataset.s]:JSON.parse(b.dataset.v)}));
  box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,S=new Set(c);if(k==='*'){sv({cats:A.every(x=>S.has(x))?[]:A.slice()});return}S.has(k)?S.delete(k):S.add(k);sv({cats:D.CATS.filter(x=>S.has(x))})});
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>sv({maxp:Math.max(Math.max(2,ids().length),Math.min(10,maxP()+(+b.dataset.d)))}));
  const m=box.querySelector('[data-m]');if(m)m.onclick=()=>{more=!more;drawEdit()};
  box.querySelector('[data-f]').onclick=()=>{localStorage.setItem('dg_favset',JSON.stringify(D.M.settings||{}));drawEdit()};
  box.querySelector('[data-x]').onclick=()=>{edEl.remove();edEl=null};
}

/* ---------- leaving asks first ---------- */
X.askLeave=t=>askLeave(t);
function askLeave(then){
  const {el,close}=popup(`<div class="rmlv" style="display:grid;gap:10px"><div class="i">🚪</div><h2>${esc(tx('Leave the room?','تطلع من الغرفة؟'))}</h2><p>${esc(tx(`You'll leave ${roomName()}. You can join again with the code.`,`بتطلع من ${roomName()}. تقدر ترجع بالرمز.`))}</p><button class="rmbt r" data-y>${esc(tx('Leave room','اطلع'))}</button><button class="rmbt k" data-n>${esc(tx('Stay','خلني'))}</button></div>`,[]);
  el.querySelector('[data-n]').onclick=close;el.querySelector('[data-y]').onclick=async()=>{close();X.roomPeek=false;const c=D.code;await D.leaveRoom();if(then&&c)then()};
}

/* ---------- looking around while in a room ---------- */
const waiting=()=>!!D.code&&!!D.M&&state==='lobby';
const anyPage=()=>[...document.querySelectorAll('.mjpage,section.page')].some(p=>!p.hidden);
const clearPages=()=>{try{D.closePages()}catch(e){}document.querySelectorAll('.mjpage').forEach(p=>{p.hidden=true})};
X.roomHome=()=>{if(!waiting())return false;X.roomPeek=true;D.show('home');D.renderHome();bar();return true}; // Home tab: the main menu, still in the room
X.inRoomView=()=>waiting()&&!X.roomPeek;
function backToRoom(){X.roomPeek=false;clearPages();D.render();bar()}
let bsig='';
function bar(){
  let b=$('rmBar');if(!b){b=document.createElement('div');b.id='rmBar';b.hidden=true;b.innerHTML='<span></span><button></button>';document.body.appendChild(b);b.querySelector('button').onclick=backToRoom}
  const nav=$('xbar'),on=waiting()&&(X.roomPeek||anyPage())&&!!nav&&!nav.hidden;
  if(b.hidden!==!on)b.hidden=!on;if(document.body.classList.contains('rmb')!==on)document.body.classList.toggle('rmb',on);if(!on)return;
  const L=ids(),h=`🎮 <b dir="auto" style="unicode-bidi:isolate">${esc(tx('In','في'))} ${esc(roomName())}</b> · <bdi>${L.length}/${maxP()}</bdi> · ${nReady(L)} ${esc(tx('ready','جاهز'))}`+'|'+tx('Back to room ›','ارجع للغرفة ›');
  if(h!==bsig){bsig=h;const [a,c]=h.split('|');b.querySelector('span').innerHTML=a;b.querySelector('button').textContent=c}
}
// main-menu buttons that would start another room ask first
document.addEventListener('click',e=>{if(!waiting())return;const b=e.target.closest&&e.target.closest('#quick,#create,#join,#rejoin');if(!b||!e.isTrusted&&!X._rmTest)return;e.preventDefault();e.stopImmediatePropagation();askLeave(()=>b.click())},true);

/* ---------- called by the game on every change ---------- */

const onLobby=function(){
  const M=D.M;if(!M)return;
  if(state!=='lobby'||seen===null||seen.code!==D.code){state='lobby';seen={code:D.code,ids:new Set(Object.keys(D.players||{}).filter(id=>!D.gone(id))),at:D.now()};isNew={};offAt={};sig='';if(!X.roomPeek)clearFav()}
  // a new player pops in with a yellow ring
  for(const id of ids())if(!seen.ids.has(id)){seen.ids.add(id);if(id!==D.me&&D.now()-seen.at>1500){isNew[id]=D.now()+5000;if(X.snd)X.snd('join');setTimeout(tick,5100)}}
  for(const id of [...seen.ids])if(D.gone(id))seen.ids.delete(id);
  selfHere();draw();drawEdit();bar();
};
Object.defineProperty(X,'onLobby',{configurable:true,get:()=>onLobby,set(){}}); // play.js has the old room; this one always wins, whatever loads first
let favDone='';
function clearFav(){const M=D.M,f0=localStorage.getItem('dg_favset');if(favDone===D.code||!D.isHost()||M.gid||!f0||Object.keys(D.players||{}).length>1)return;favDone=D.code; // a new room starts with the favourite settings
  try{const f=JSON.parse(f0);if(f&&JSON.stringify(f)!==JSON.stringify(M.settings))setTimeout(()=>update(r(`rooms/${D.code}/meta/settings`),f).catch(()=>{}),0)}catch(e){}}
X.roomPhase=function(ph){ // the game starts: everyone looking around is pulled in
  if(ph==='lobby'){return}if(state!=='lobby')return;state=ph;X.roomPeek=false;edEl=null;
  if(X.exPark)X.exPark();clearPages();document.querySelectorAll('.mjwrap,.popwrap,.pfull').forEach(w=>w.remove());document.querySelectorAll('.sheetwrap').forEach(w=>{w.hidden=true});bar();
};
X.roomLeft=function(){state='';seen=null;sig='';X.roomPeek=false;edEl=null;document.querySelectorAll('.mjwrap .rmsh').forEach(p=>p.closest('.mjwrap').remove());bar()};

/* ---------- away and offline ---------- */
let awT=0;
function setAway(on){if(!D.code||!D.me||!(D.players||{})[D.me]||D.players[D.me].left)return;update(r(`rooms/${D.code}/players/${D.me}`),{aw:on?D.now():null}).catch(()=>{})}
function selfHere(){const p=(D.players||{})[D.me];if(p&&p.aw&&!document.hidden&&D.now()-awT>1500){awT=D.now();setAway(false)}}
document.addEventListener('visibilitychange',()=>{if(!D.code)return;if(document.hidden)setAway(true);else setTimeout(()=>setAway(false),50)});
function tick(){
  if(!D.code||!D.M){if(state)X.roomLeft();return}
  if(!waiting())return;
  for(const id of Object.keys(D.players||{}))if(id!==D.me&&inHere(id)&&D.now()-(sent[D.code+id]||0)>2500&&isSent(D.code+id))sent[D.code+id]=1; // they came in: the next invite is a new one
  if(D.isHost()&&D.presenceReady&&D.online){const o={},off=D.M.off||{};
    for(const id of Object.keys(D.players||{})){if(id===D.me)continue;const p=D.players[id];
      if(D.online.has(id)){delete offAt[id];if(off[id])o['off/'+id]=null;continue}
      if(p.left||off[id]||(D.M.kicked||{})[id])continue;
      offAt[id]=offAt[id]||D.now();const gone=D.now()-offAt[id];if(gone>OFF_MS||(+p.aw&&gone>1e4&&D.now()-p.aw>OFF_MS))o['off/'+id]=D.now()}
    if(Object.keys(o).length)update(r(`rooms/${D.code}/meta`),o).catch(()=>{})}
  selfHere();draw();bar();
}
setInterval(tick,1000);
new MutationObserver(()=>{clearTimeout(bar.t);bar.t=setTimeout(bar,40)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
export function init(){}
