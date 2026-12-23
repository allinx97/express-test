/* Draw & Guess · Major update · people: profiles, follow system, edit profile, Suggestions & talk to admin.
   follows/{me}/{uid} = {name,at}   followers/{uid}/{me} = {name,at}   users/{uid}/favs/{pid}   wall/{key} = admin's featured paintings
   suggestions/{id} = {from,fromName,text,type,lang,at,reply,repliedAt}   users/{uid}/sugs/{id} = true */
const X=window.DGX,D=X.D;
const {tx,ar,lvl,fmt,E,S,FR,popup,page,closeMj,eco,wireHelp}=X;
const {esc,r,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,limitToFirst,equalTo,startAt,endAt,serverTimestamp,$}=D;
let FOL={},folOff=null;
X.following=()=>FOL;X.followsMe=u=>!!FRS[u];
const adminUid=()=>X.adminUidVal||null;
get(r('config/adminUid')).then(s=>{X.adminUidVal=s.val()}).catch(()=>{});
const isAdminId=id=>!!id&&id===adminUid();

const css=document.createElement('style');css.textContent=`
#prPg2 .scr{padding-top:0}
.prban{aspect-ratio:16/6.5!important;max-height:26vh!important}
.bnbk{position:absolute;top:calc(10px + env(safe-area-inset-top));inset-inline-start:10px;z-index:6;width:38px;height:38px;min-height:0;padding:0 0 3px;border-radius:50%;border:0;background:rgba(20,18,34,.62);color:#fff;font-size:26px;line-height:1;font-weight:700;display:grid;place-items:center}.bnbk.g{width:auto;border-radius:19px;padding:0 15px 0 12px;font-size:15px;font-weight:900;display:flex;align-items:center}[dir=rtl] .bnbk:not(.g){transform:scaleX(-1)}
.bntop2{position:absolute;top:calc(10px + env(safe-area-inset-top));inset-inline-end:10px;z-index:5}
.bnic{width:38px;height:38px;min-height:0;padding:0;border-radius:50%;background:#0006;color:#fff;border:0;font-size:17px;display:grid;place-items:center;backdrop-filter:blur(4px)}
.mjstats.thin{display:flex;gap:0;background:var(--panel);border-radius:14px;padding:6px 4px}.mjstats.thin div{flex:1;background:none!important;padding:2px}.mjstats.thin b{font-size:16px}.mjstats.thin .fl{cursor:pointer}.mjstats.thin .fl small,.mjstats.thin .fl b{color:#3b5bff}
.mywal{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;font-size:14px;font-weight:800}.mywal span{display:flex;align-items:center;gap:3px}.mywal .lk{opacity:.7}
.wsmini{white-space:nowrap;display:inline-flex;align-items:center;gap:4px;min-height:0;padding:5px 11px;border-radius:12px;background:#ffd34d;color:#2a2000;border:0;font-weight:900;font-size:13px}
.prsw{display:flex;justify-content:center;align-items:center;gap:8px}.swi{display:flex;background:var(--panel);border-radius:14px;padding:3px}
.swi button{min-height:32px;padding:0 14px;border-radius:11px;border:0;background:none;font-weight:900;font-size:14px;color:inherit}.swi button.on{background:var(--blue,#3b5bff);color:#fff}
.arrround{width:38px;height:38px;min-height:0;padding:0;border-radius:50%;background:#f1f2f5;border:0;font-size:18px;font-weight:900;color:#24203a}
.swlab{font-weight:900;font-size:15px}
.soldtag{position:absolute;top:6px;inset-inline-start:6px;z-index:3;background:#24203a;color:#fff;font-weight:800;font-size:11px;border-radius:8px;padding:2px 7px}
.gonec{opacity:.6;filter:grayscale(1)}.gonebox{aspect-ratio:1;display:grid;place-items:center;font-size:40px;background:var(--panel);border-radius:10px}
.prlight .mjstats.thin{background:#f1f2f5}.prdark .mjstats.thin{background:#ffffff22}.prlight .swi{background:#f1f2f5}.prdark .swi{background:#ffffff22}
.mjptop{flex-direction:row!important;align-items:flex-end!important;text-align:start!important;gap:14px!important;margin-top:-46px!important}
.mjptop .av{width:96px!important;height:96px!important}
.ptxt{display:flex;flex-direction:column;gap:2px;padding-bottom:4px;min-width:0}.ptxt .mjpname{font-size:26px;line-height:1.1}
.plvl{opacity:.85;font-weight:600}.tpill{display:inline-block;background:#ece6ff;color:#5b3fd0;border-radius:10px;padding:1px 9px;font-weight:800;margin-inline-start:4px}
.pbio{font-size:15px;margin-top:4px}
.ptc .pbio,.ptc .mjstats b,.ptc .mjstats small,.ptc .mjstats .fl b,.ptc .mjstats .fl small{color:var(--ptc)!important}.ptc .mjstats{border-color:color-mix(in srgb,var(--ptc) 45%,transparent)!important}.ptc .mjstats>div+div{border-color:color-mix(in srgb,var(--ptc) 35%,transparent)!important}
.prdark:not(.ptc) .mjstats .fl b,.prdark:not(.ptc) .mjstats .fl small{color:#a9bcff!important}
.tcrow{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 12px}.tcsw{width:40px;height:40px;border-radius:50%;border:2px solid #d8d5e6;background:#fff;font-weight:900;color:#6c6889;display:grid;place-items:center;position:relative;cursor:pointer}.tcsw.on{box-shadow:0 0 0 3px #fff,0 0 0 5px #3b5bfd}
.tcrb{background:conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red);overflow:hidden}.tcrb input{opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
.tcprev{border-radius:18px;padding:14px;border:1px solid #e3e0ef}.tcbio{font-size:15px;font-weight:600;margin-bottom:10px}.tcst{display:grid;grid-template-columns:repeat(4,1fr);border:2px solid;border-radius:16px;padding:8px 0;text-align:center}.tcst span{display:flex;flex-direction:column}.tcst b{font-size:18px}.tcst small{font-size:12px;font-weight:700}
.mjstats.thin{background:none!important;border:1.5px solid var(--line,#e6e7eb);border-radius:16px;padding:8px 0!important}.mjstats.thin>div{border-radius:0!important;border:0!important}.mjstats.thin>div+div{border-inline-start:1.5px solid var(--line,#e6e7eb)!important}
.mjstats.thin .fl small,.mjstats.thin .fl b{color:#3b5bff}.mjstats.thin .fl small{font-weight:800}
.prsw{position:relative}.prsw .arrround{position:absolute;inset-inline-end:0;background:var(--panel,#f1f2f5)}
.swi button.on{background:#24203a!important;color:#fff!important}
.prbtns .big{min-height:46px!important;font-size:16px!important;font-weight:800;border-radius:16px!important}
.prbtns .nomsg{opacity:.55}
.prbtns [data-msg],.prbtns [data-gift]{background:#eef0fb!important;border:0!important;color:#24203a!important}
.prbtns [data-follow]{border:0!important}
.wsmini{background:#ffe3a0!important;color:#5a3b00!important}
.tile2{border:0!important;box-shadow:0 2px 10px #24203a14;border-radius:18px!important;padding:10px!important}
.tile2 .likec{color:#e0245e!important}
.tile2 .t{font-weight:800;font-size:16px}
.prban{position:relative;margin:0 -16px;aspect-ratio:1/1;max-height:62vh;background:#dfe6ff center/cover no-repeat;overflow:hidden}
.prban .bntop{position:fixed;top:calc(10px + env(safe-area-inset-top));left:10px;right:10px;max-width:620px;margin:0 auto;display:flex;justify-content:space-between;z-index:40}
#prPg2[hidden] .bntop{display:none}
.prban .bntop.solid{top:0;left:0;right:0;max-width:none;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:var(--bg,#fff);box-shadow:0 1px 0 var(--line,#e6e7eb);align-items:center}
.prban .bntop .bnname{display:none;font-weight:900;font-size:17px;color:var(--ink,#16171b)}.prban .bntop.solid .bnname{display:block}
.prban .bntop button{background:#000a;color:#fff;border:0;min-height:38px;border-radius:12px;padding:0 12px;font-weight:800}
.prban .bncr{position:absolute;bottom:10px;inset-inline-end:10px;background:#000a;color:#fff;border-radius:10px;padding:2px 8px;font-size:12px;font-weight:700;z-index:2}
.mjptop{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:-52px;position:relative;z-index:3;text-align:center}
.mjptop .avwrap{position:relative}
.mjptop .av{width:104px!important;height:104px!important;font-size:46px!important;border:4px solid #fff;box-shadow:0 2px 10px #0003}
.mjptop .plus{position:absolute;bottom:4px;inset-inline-end:2px;width:30px;height:30px;border-radius:50%;background:#2f5bff;color:#fff;border:3px solid #fff;font-size:18px;font-weight:900;line-height:20px;padding:0}
.mjpname{font-size:24px;font-weight:900}
.exclb{display:inline-block;background:linear-gradient(90deg,#ff7eb6,#ffd34d);color:#3a1030;border-radius:10px;padding:2px 10px;font-size:12px;font-weight:900;box-shadow:0 0 10px #ff7eb688}
.adminb{background:#7c3aed;color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:900}
.mjstats[hidden]{display:none!important}
.mjstats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}
.mjstats div{background:var(--panel);border-radius:12px;padding:8px 2px}.mjstats b{display:block;font-size:18px}.mjstats small{font-size:11px;opacity:.8}
.prbtns{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.prbtns.small button{min-height:40px;font-size:15px}
.prbtns button{white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 8px}
.prbtns .big{min-height:50px;font-size:17px}
.wsbar{display:flex;justify-content:space-between;align-items:center;border-radius:14px;padding:12px;background:linear-gradient(90deg,#fff3d6,#ffe2b0);font-weight:800;cursor:pointer;color:#3a2600}
.prlight{color:#16171b}.prlight .mjtabs button:not(.on){background:#f1f2f5;color:#16171b;border-color:#e3e5ea}.prlight .mjsub{color:#6b6e76}.prlight .mjstats div{background:#f1f2f5;color:#16171b}.prlight .mjstats small{color:#6b6e76}
.prlight .prbtns button:not(.pri):not(.on):not(.danger),.prlight .mjgrid .mjcard,.prlight .prbody button.qbtn{background:#f1f2f5;color:#16171b;border-color:#e3e5ea}
.prlight .mjcard{background:#fff;color:#16171b;border-color:#e3e5ea}.prlight .mjcard .t,.prlight .mjcard .row2>span:not([class*="tag"]):not([style*="color"]){color:#16171b}.prlight .mjcard small,.prlight .mjcard .sub{color:#6b6e76}
.arrbtn{background:#ffd34d;color:#2a2000;border:0;border-radius:14px;padding:9px 18px;font-weight:900;font-size:14px}
.arrbar{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#2f5bff14;border-radius:14px;padding:8px 12px;margin:0 0 10px;font-size:13px;font-weight:800}.arrbar button{background:#2f5bff;color:#fff;border:0;border-radius:12px;padding:8px 16px;font-weight:900;flex:none}
.arrc{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .15s}.arrc .mjcard{pointer-events:none}
.arrc.arrlift{transform:scale(1.06);z-index:5;box-shadow:0 10px 28px #0005;border-radius:16px;touch-action:none}.arrc.arrhl{outline:3px solid #ffd34d;outline-offset:2px;border-radius:16px}
.arrn{position:absolute;top:-6px;left:-6px;z-index:3;background:#16171b;color:#fff;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;font-weight:900;font-size:13px}
.arrctl{display:flex;gap:5px;margin-top:6px}.arrctl button{flex:1;border:0;background:#f1f2f5;color:#16171b;border-radius:10px;padding:7px 0;font-weight:900;font-size:15px}.arrctl .f{flex:2;font-size:12px;background:#ffd34d;color:#2a2000}.arrctl button:disabled{opacity:.3}
.prdark .prbtns button:not(.pri):not(.on):not(.danger){background:#ffffff26;color:#fff;border-color:#ffffff33}
.prdark .mjcard{background:#ffffff14;color:#fff;border-color:#ffffff33}.prdark .mjcard .t,.prdark .mjcard .row2>span:not([class*="tag"]):not([style*="color"]){color:#fff}.prdark .mjtabs button:not(.on){background:#ffffff26;color:#fff;border-color:#ffffff33}
.prdark,.prdark .mjsub,.prdark .ltag{color:#fff}.prdark .mjstats div{background:#ffffff22}
.featured{position:absolute;top:4px;inset-inline-start:4px;background:#ffd34d;color:#3a2600;border-radius:8px;font-size:10px;font-weight:900;padding:1px 6px;z-index:2}
.bnview{position:fixed;inset:0;background:#000;z-index:400;display:flex;align-items:center;justify-content:center}
.bnview .img{width:100vmin;height:100vmin;background:center/contain no-repeat}
.bnview .x{position:absolute;top:14px;inset-inline-end:14px;background:#fff3;color:#fff;border:0;width:44px;height:44px;border-radius:50%;font-size:22px}
.bnview .cr{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#fff;font-weight:800}
.fsrow{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:14px;padding:8px 10px}
.fsrow .grow{flex:1;min-width:0;display:flex;flex-direction:column;cursor:pointer}
.admcard{color:#1b1d24;display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#f3eaff,#e5d6ff);border-radius:16px;padding:12px;text-align:start}
.sugtypes{display:flex;gap:6px;flex-wrap:wrap}.sugtypes button{min-height:34px;border-radius:18px;padding:0 12px;font-size:13px}.sugtypes button.on{background:#2f5bff;color:#fff}
.edgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.edgrid .mjit .pv{width:56px;height:56px}
.edgrid .mjit.sel{box-shadow:0 0 0 3px #2f5bff;position:relative}.edgrid .mjit.sel::after{content:'✓';position:absolute;top:4px;inset-inline-end:4px;background:#2f5bff;color:#fff;border-radius:50%;width:20px;height:20px;font-size:12px;font-weight:900;display:grid;place-items:center}
`;document.head.appendChild(css);

/* ---------- follows ---------- */
function watchFollows(){if(folOff)folOff();FOL={};if(!D.me)return;folOff=onValue(r('follows/'+D.me),s=>{FOL=s.val()||{};X.refreshOpen();liveFriends();X.followBtns&&X.followBtns()},()=>{})}
// the Friends page redraws itself when your follows or followers change
let lfT=0;function liveFriends(){clearTimeout(lfT);lfT=setTimeout(()=>{const p=$('folPg');if(p&&!p.hidden&&lastFl.own){const q=p.querySelector('[data-fsq]'),v=q?q.value:'';Promise.resolve(openFollows(flTab)).then(()=>{const q2=p.querySelector('[data-fsq]');if(q2&&v){q2.value=v;q2.oninput&&q2.oninput()}})}},200)}
async function follow(id,name){
  if(!D.okId(id)||id===D.me)return;if((D.myBlocks||{})[id]){D.toast(tx('You blocked this player.','إنت حاظر هذا اللاعب.'),true);return}
  const k=push(r('notifs/'+id)).key;
  try{await update(D.ref(D.db),{[`follows/${D.me}/${id}`]:{name:D.n15(name),at:serverTimestamp()},[`followers/${id}/${D.me}`]:{name:D.acct.name,at:serverTimestamp()},
    [`notifs/${id}/${k}`]:{type:'follow',from:D.me,fromName:D.acct.name,at:serverTimestamp()}});FOL[id]={name};D.toast('✓ '+tx('Following','تتابعه'))}catch(e){D.wErr(e)}
}
async function unfollow(id){try{await update(D.ref(D.db),{[`follows/${D.me}/${id}`]:null,[`followers/${id}/${D.me}`]:null});delete FOL[id]}catch(e){D.wErr(e)}}
async function removeFollower(id){try{await update(D.ref(D.db),{[`followers/${D.me}/${id}`]:null,[`follows/${id}/${D.me}`]:null})}catch(e){D.wErr(e)}}
X.follow=follow;X.unfollow=unfollow;

/* ---------- profile ---------- */
// ---- arrange the Showroom: arrows + hold and drag; order saved as drafts/{me}/{pid} = number (bigger = earlier) ----
async function saveOrder(order){const base=D.now(),o={};order.forEach((k,i)=>{if(k.startsWith('w:'))o[`wall/${k.slice(2)}/o`]=base-i;else o[`drafts/${D.me}/${k}`]=base-i});try{await update(r(),o)}catch(e){D.wErr&&D.wErr(e)}}
function wireArrange(grid,show){
  let order=[...grid.querySelectorAll('.arrc')].map(c=>c.dataset.ak);
  const renum=()=>{const cs=[...grid.querySelectorAll('.arrc')];order=cs.map(c=>c.dataset.ak);cs.forEach((c,i)=>{c.querySelector('.arrn').textContent=i+1;const b=c.querySelectorAll('[data-mv]');b[0].disabled=!i;b[1].disabled=!i;b[2].disabled=i===cs.length-1})};
  grid.querySelectorAll('[data-mv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=b.closest('.arrc'),v=b.dataset.mv;
    if(v==='first')grid.insertBefore(c,grid.firstElementChild);else if(v==='-1'&&c.previousElementSibling)grid.insertBefore(c,c.previousElementSibling);else if(v==='1'&&c.nextElementSibling)grid.insertBefore(c.nextElementSibling,c);
    renum();c.classList.add('arrhl');setTimeout(()=>c.classList.remove('arrhl'),500);saveOrder(order)});
  // hold and drag
  let hold=null,drag=null,sc=null;
  const at=(x,y,skip)=>[...grid.querySelectorAll('.arrc')].find(k=>{if(k===skip)return false;const b=k.getBoundingClientRect();return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom});
  const scroller=()=>{let n=grid.parentElement;while(n&&n!==document.body){const st=getComputedStyle(n);if(/(auto|scroll)/.test(st.overflowY)&&n.scrollHeight>n.clientHeight)return n;n=n.parentElement}return document.scrollingElement};
  // moving a card in the page drops the finger "capture", so the drag listens on the whole window
  const move=e=>{if(!drag)return;e.preventDefault();const c=drag.c;
    const t=at(e.clientX,e.clientY,c);if(t){const cs=[...grid.children],a=cs.indexOf(c),b=cs.indexOf(t);grid.insertBefore(c,a<b?t.nextElementSibling:t);renum()}
    if(sc){const h=window.innerHeight;if(e.clientY<90)sc.scrollTop-=14;else if(e.clientY>h-90)sc.scrollTop+=14}};
  const end=()=>{if(hold){clearTimeout(hold);hold=null}if(drag){drag.c.classList.remove('arrlift');drag=null;window.removeEventListener('pointermove',move);renum();saveOrder(order)}};
  grid.querySelectorAll('.arrc').forEach(c=>{
    c.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const x0=e.clientX,y0=e.clientY;
      const early=ev=>{if(hold&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>10){clearTimeout(hold);hold=null}};c.addEventListener('pointermove',early);
      hold=setTimeout(()=>{hold=null;c.removeEventListener('pointermove',early);drag={c};c.classList.add('arrlift');try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}sc=scroller();window.addEventListener('pointermove',move,{passive:false})},280)});
    c.addEventListener('contextmenu',e=>e.preventDefault());
  });
  window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
  // stop the page scrolling while a card is lifted (iPhone)
  grid.addEventListener('touchmove',e=>{if(drag)e.preventDefault()},{passive:false});
}
let prId=null,prName='',prTab='show',oldPins=[],prArr=false;

/* ---------- Favorites (2.0): any painting you love, private; slots open as you level ---------- */
const favMax=()=>Math.min(20,3+Math.floor(Math.max(0,lvl()-1)/5)); // lv 9 → 4, 20 → 6, 50 → 12, 86+ → 20
X.favMax=()=>D.isAdmin?20:favMax();
const favAt=v=>v&&typeof v==='object'?(+v.at||0):(+v||0);
async function favTile(pid){
  const v=(S.favs||{})[pid];const p=await X.loadP(pid).catch(()=>null);
  if(!p||p.st==='x'||!p.img)return `<div class="mjcard gonec" data-gone="${esc(pid)}"><div class="gonebox">🕳️</div><span class="t">${esc(tx('Gone','راحت'))}</span><span class="mjsub" style="margin:0">${esc(tx('Tap to take it out','اضغط عشان تشيلها'))}</span></div>`;
  let c=await X.cardHtml(pid);if(!c)return '';
  const was=v&&typeof v==='object'?v.own:null,now=p.own||p.uid;
  if(was&&now&&was!==now){let n='';try{n=(await get(r('users/'+now+'/name'))).val()||''}catch(e){}
    c=c.replace('<div class="pcwrap">',`<div class="pcwrap"><span class="soldtag">${esc(tx('Sold','انباعت'))}${n?' · '+esc(D.n15(n)):''}</span>`)}
  return c;
}
async function openProfile(id,name){
  if(!D.okId(id))return;if(prId!==id){prTab='show';prArr=false}prId=id;prName=name||'';
  const me=id===D.me,adm=isAdminId(id)||(me&&D.isAdmin);
  // open the page at once (no waiting on the network), then fill it: everything is fetched together
  {const pg=$('prPg2');if(pg&&pg.hidden&&pg.dataset.pid===id&&pg.dataset.nu===D.me&&pg.dataset.full){if(pg!==document.body.lastElementChild)document.body.appendChild(pg);pg.hidden=false} // seen before: show it at once
   else if(!pg||pg.hidden||pg.dataset.pid!==id){const el=page('prPg2',name||'',`<div class="mjptop" style="padding:16px"><span class="avwrap">${D.avTag(id,name||'?','big')}</span><div class="ptxt"><div class="mjpname">${esc(name||'')}</div><div class="plvl" style="opacity:.5">…</div></div></div><div class="prskel"><i></i><i></i><i></i></div>`);el.dataset.pid=id;delete el.dataset.full;flWire(el)}}
  const _g=p=>get(r(p)).then(s=>s.val()).catch(()=>null);
  const [_u,_av,_fr,_fo,_dv]=await Promise.all([_g('users/'+id),_g('avatars/'+id),_g('followers/'+id),_g('follows/'+id),_g('drafts/'+id)]);
  let u=_u||{};
  name=u.name||name||'?';prName=name;
  const prof=me?{...(u.prof||{}),...S.prof}:(u.prof||{}),st=u.stats||{},lv=D.levelOf(u.xp|0);
  let exclAv=false;try{const av=_av;const aid=av&&typeof av.a==='string'&&av.a.startsWith('d:')?av.a.slice(2):'';exclAv=!!(X.AVATARS2||[]).find(x=>x.id===aid&&x.excl)}catch(e){}
  const fr=_fr||{},fo=_fo||{};
  const iFollow=!!FOL[id],followsMe=!!fr[D.me]===false&&!!(fo[D.me]);
  const bg=X.BGS.find(b=>b.id===prof.bg)||X.BGS[0],dark=bg.id==='starry'||bg.id==='night';
  const glow=lv>=100&&!adm;
  const inG=!!(D.code&&D.M&&D.M.phase!=='lobby'),bkB=`<button class="bnbk${inG?' g':''}${me?' own':''}" data-prback aria-label="${esc(tx('Back','رجوع'))}">‹${inG?' '+esc(tx('Back to game','ارجع للعبة')):''}</button>`;
  let h=`<div class="prban" data-ban>${bkB}<div class="bntop2">${me?`<button class="bnic" data-edit aria-label="${esc(tx('Edit profile','تعديل الملف'))}">✏️</button>`:adm?'':`<button class="bnic" data-menu aria-label="${esc(tx('More','المزيد'))}">⋯</button>`}</div><span class="bncr" data-bncr hidden></span></div>
   <div class="mjptop"><span class="avwrap">${D.avTag(id,name,'big')}</span><div class="ptxt">
   <div class="mjpname ${glow?'glowname':''}">${esc(name)}</div>
   ${adm?`<div><span class="adminb">👑 ADMIN</span></div>`:`<div class="plvl">${esc(tx('Level','مستوى'))} ${lv} <span class="tpill">${esc(D.titleOf?D.titleOf(lv):'')}</span></div>`}
   </div></div>
   ${adm?`<div class="pbio">${esc(tx("The game's maker 🎨","صانع اللعبة 🎨"))}</div>`:''}${prof.bio?`<div class="pbio">${esc(D.maskBad(prof.bio))}</div>`:''}
   <div class="mjstats thin"${adm&&!me?' hidden':''}>${adm?'':`<div><b>${fmt(st.games|0)}</b><small>${esc(tx('Games','ألعاب'))}</small></div><div><b>${fmt(st.wins|0)}</b><small>${esc(tx('Wins','فوز'))}</small></div>`}
     <div class="fl" data-fl="followers"><b>${fmt(Object.keys(fr).length)}</b><small>${esc(tx('Followers','متابعين'))} ›</small></div><div class="fl" data-fl="following"><b>${fmt(Object.keys(fo).length)}</b><small>${esc(tx('Following','يتابع'))} ›</small></div></div>`;
  if(me&&!D.isAdmin)h+=`<div class="mywal"><span class="lk" title="${esc(tx('Only you can see this','بس إنت تشوف هذا'))}">🔒</span><span>${D.COIN}<b data-coins>${fmt(D.myCoins)}</b></span><span>🎨<b data-sup="paint">${fmt(+((X.S&&X.S.sup)||{})["paint"]||0)}</b></span><span>🖼️<b data-sup="canvas">${fmt(+((X.S&&X.S.sup)||{})["canvas"]||0)}</b></span><span>🪵<b data-sup="wood">${fmt(+((X.S&&X.S.sup)||{})["wood"]||0)}</b></span><button class="wsmini" data-ws>🔨 ${esc(tx('Workshop','الورشة'))}</button></div>`;
  if(me&&D.isAdmin)h+=`<div class="prbtns"><button class="big" data-edit>✏️ ${esc(tx('Edit profile','عدّل الملف'))}</button></div>`;
  if(!me){
    const giftOn=lvl()>=20||D.isAdmin;
    const fb=iFollow?`<button class="big" data-unfollow>✓ ${esc(tx('Following','أتابعه'))}</button>`:`<button class="pri big" data-follow>➕ ${esc(tx('Follow','تابع'))}</button>`;
    if(adm)h+=`<div class="prbtns">${fb}<button class="big" data-msg>💬 ${esc(tx('Message Admin','راسل الأدمن'))}</button></div>`;
    else h+=`<div class="prbtns">${fb}<button class="big${u.dmw==='f'&&!fo[D.me]&&!D.isAdmin?' nomsg':''}" data-msg>${u.dmw==='f'&&!fo[D.me]&&!D.isAdmin?'🔒':'💬'} ${esc(tx('Message','رسالة'))}</button>${giftOn?`<button class="big" data-gift>🎁 ${esc(tx('Gift','هدية'))}</button>`:''}</div>`;
  }
  // tabs: Favorites | Showroom
  const favs=me?Object.keys(S.favs||{}).filter(D.okPid).sort((a,b)=>favAt(S.favs[b])-favAt(S.favs[a])):[]; if(!me&&prTab==='fav')prTab='show';
  const dv=_dv||{};
  const show=Object.keys(dv).filter(D.okPid).sort((a,b)=>(+dv[b]||0)-(+dv[a]||0)); // the owner's chosen order (newest first by default)
  if(adm){show.length=0;prTab='show';prArr=false}
  let wall=[];if(adm){try{const w=(await get(r('wall'))).val()||{};wall=Object.entries(w).filter(([k,v])=>v&&!v.arch&&D.okPid(v.pid)).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0))}catch(e){}}
  const max=me?X.showroomMax():null;
  const fmax=me?favMax():6;
  if(adm)h+=`<div class="admwh"><b>⭐ ${esc(tx("Admin's wall",'جدار الأدمن'))}</b><small>· ${esc(tx('paintings picked by the Admin','لوحات اختارها الأدمن'))}</small></div>`;
  else h+=me?`<div class="prsw"><div class="swi"><button data-pt="show" class="${prTab==='show'?'on':''}" aria-label="${esc(tx('Showroom','المعرض'))}">🖼️ ${show.length+wall.length}${max?'/'+max:''}</button><button data-pt="fav" class="${prTab==='fav'?'on':''}" aria-label="${esc(tx('Favorites','المفضّلة'))}">⭐ ${favs.length}/${fmax}</button></div>${prTab==='show'&&(show.length+(adm?wall.length:0))>1&&!prArr?`<button class="arrround" data-arr aria-label="${esc(tx('Arrange','رتّب'))}">⇅</button>`:''}</div>`
    :`<div class="prsw"><span class="swlab">🖼️ ${esc(tx('Showroom','المعرض'))} · ${show.length+wall.length} ${esc((show.length+wall.length)===1?tx('painting','لوحة'):tx('paintings','لوحات'))}</span></div>`;
  h+=`${me&&prTab==='fav'&&!prArr?`<p class="mjsub" style="text-align:center">🔒 ${esc(tx('Only you can see your Favorites','بس إنت تشوف مفضّلتك'))}</p>`:''}
    ${prTab==='show'&&me&&prArr?`<div class="arrbar"><span>↕️ ${esc(tx('Hold and drag, or use the arrows','اضغط مطوّل واسحب، أو استخدم الأسهم'))}</span><button data-arrdone>✓ ${esc(tx('Done','تم'))}</button></div>`:''}
    <div class="mjgrid" data-pgrid${prArr?'':` data-keep="pg${esc(id)}${prTab}"`}>…</div>`;
  if(adm)h+=`<p class="admfoot">${esc(me?tx("No level, no XP, no stats — the Admin doesn't compete.",'لا مستوى ولا نقاط ولا إحصائيات — الأدمن ما ينافس.'):tx('Paintings the Admin picked to show everyone.','لوحات اختارها الأدمن عشان يشوفها الكل.'))}</p>`;
  const bs=(()=>{const p=$('prPg2');return p&&p.dataset.pid===id&&p.dataset.full&&p.querySelector('[data-ban]')?p.querySelector('[data-ban]').style.cssText:''})();
  const el=X.samePage('prPg2',name,h)||page('prPg2',name,h);if(bs)el.querySelector('[data-ban]').style.cssText=bs;el.dataset.pid=id;el.dataset.full='1';flWire(el);
  {const b=el.querySelector('[data-prback]');if(b)b.onclick=e=>{e.stopPropagation();const n=FS.length;el.querySelector('[data-mjback]').click();if(!n&&!inG){const f=LP;LP='';const G={musePg2:X.openMuseum,alertsPg:X.openAlerts,feedPg:X.openFeed,fcPg:X.openFriends}[f];if(G)G()}}}
  watchProfile(id);
  { // the top bar stays; once the banner scrolls away it gets a solid background and the player's name
    const bt=el.querySelector('.bntop'),bn=el.querySelector('.prban');
    if(bt&&!bt.querySelector('.bnname')){const n=document.createElement('span');n.className='bnname';n.textContent=D.n15(name);bt.firstElementChild.after(n)}
    const onS=()=>{if(!bt||!bn)return;bt.classList.toggle('solid',el.scrollTop>bn.offsetHeight-70)};el.onscroll=onS;onS();}
  el.classList.toggle('prdark',dark);el.classList.toggle('prlight',!dark);el.style.background=bg.css;
  if(prof.bg==='banner'){const c=/^#[0-9a-f]{6}$/i.test(u.tcol||'')?u.tcol:'#16171b',L=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));el.classList.toggle('bdk',(L[0]*299+L[1]*587+L[2]*114)/1000>165);X.banPat(el,prof.bn)}else X.banPatOff(el); // light text gets a dark card behind it
  {const tc=/^#[0-9a-f]{6}$/i.test(u.tcol||'')?u.tcol:'';el.classList.toggle('ptc',!!tc);if(tc)el.style.setProperty('--ptc',tc);else el.style.removeProperty('--ptc')} // the player's own colour for the bio and numbers
  const hd=el.querySelector('.mjhead');if(hd)hd.style.display='none';
  // banner
  const ban=el.querySelector('[data-ban]'),cr=el.querySelector('[data-bncr]');
  try{await D.paintBanner(ban,cr,prof.bn)}catch(e){}
  ban.style.backgroundSize='cover';
  ban.onclick=e=>{if(e.target.closest('button'))return;bannerView(ban.style.backgroundImage,cr&&!cr.hidden?cr.textContent:'')};
  // grid
  const grid=el.querySelector('[data-pgrid]');
  const showList=(adm?wall.map(([k,w])=>({ak:'w:'+k,pid:w.pid,wk:k,v:+w.o||+w.at||0})):[]).concat(show.map(k=>({ak:k,pid:k,v:+dv[k]||0}))).sort((a,b)=>b.v-a.v);
  let ids=prTab==='fav'?favs:show;
  const _lp=await Promise.all([...ids,...wall.map(w=>w[1].pid)].map(k=>X.loadP(k)));
  // Favorites never vanish by surprise: sold ones get a Sold tag, removed ones a grey Gone tile
  let cards=(await Promise.all(ids.map(k=>prTab==='fav'?favTile(k):X.cardHtml(k)))).join('');
  if(prTab==='show'&&adm&&wall.length)cards=(await Promise.all(showList.map(async it=>{const c=await X.cardHtml(it.pid);if(!c||!it.wk)return c;return c.replace('<div class="pcwrap">',`<div class="pcwrap"><span class="featured">⭐ ${esc(tx('Featured','مميّزة'))}</span>`).replace('data-open=',`data-wk="${esc(it.wk)}" data-open=`)}))).join('');
  if(prTab==='fav'&&!favs.length){ // older pinned paintings (before the update)
    try{const a=(await get(r('art/'+id))).val()||{};const old=Object.values(a).filter(x=>x&&D.IMG_RE.test(x.img||'')).slice(0,6);oldPins=old;
      cards+=old.map((x,i)=>`<div class="mjcard" data-oldpin="${i}"><div class="pcwrap">${X.framed({img:x.img,fr:'wood'})}</div><span class="t">${esc(tx('Untitled','بدون اسم'))}</span><div class="row2"><span class="byn">${esc(D.n15(name||''))}</span></div></div>`).join('')}catch(e){}
  }
  if(prTab==='show'&&me&&prArr){ // arrange mode: numbered cards with arrows, hold-and-drag
    const L=showList;cards=(await Promise.all(L.map(async(it,i)=>{const c=await X.cardHtml(it.pid);if(!c)return '';return `<div class="arrc" data-ak="${esc(it.ak)}">${it.wk?`<span class="featured" style="position:absolute;top:-6px;right:-4px;z-index:3">⭐</span>`:''}<span class="arrn">${i+1}</span>${c.replace('data-open=','data-noopen=')}<div class="arrctl"><button data-mv="-1" ${i?'':'disabled'}>${D.ui==='ar'?'▶':'◀'}</button><button class="f" data-mv="first" ${i?'':'disabled'}>⭐ ${esc(tx('First','الأول'))}</button><button data-mv="1" ${i<L.length-1?'':'disabled'}>${D.ui==='ar'?'◀':'▶'}</button></div></div>`}))).join('');
  }
  const nf=X.fill(grid,cards||`<p class="mjsub" style="grid-column:1/-1;text-align:center">${esc(prTab==='fav'?(me?tx('Saw a painting that stuck in your mind? Open it and tap ☆ Add to Favorites.','شفت لوحة علقت في بالك؟ افتحها واضغط ☆ أضف للمفضّلة.'):tx('No favorites yet.','ما في مفضّلة للحين.')):(me?D.T('noDrafts'):tx('Nothing here yet.','ما في شي هني للحين.')))}</p>`);
  grid.className=prTab==='fav'?'mjgrid':'grid2';
  if(nf){
  X.wireCards(grid);
  grid.querySelectorAll('[data-gone]').forEach(c=>c.onclick=()=>popup(`<div class="mjpop-ic">🕳️</div><h2>${esc(tx('This painting is gone','هاللوحة راحت'))}</h2><p class="mjsub">${esc(tx('Its owner broke it, or it was removed.','صاحبها كسرها، أو انشالت.'))}</p>`,[{t:tx('Take it out','شيلها'),pri:1,fn:async()=>{await remove(r(`users/${D.me}/favs/${c.dataset.gone}`)).catch(()=>{});openProfile(id,name)}},{t:tx('Keep it','خلها'),}]));
  if(prTab==='show'&&me&&prArr)wireArrange(grid,show);
  grid.querySelectorAll('[data-oldpin]').forEach(c=>c.onclick=()=>{const x=oldPins[+c.dataset.oldpin];if(x)popup(`<div style="display:flex;justify-content:center">${X.framed({img:x.img,fr:'wood'},260)}</div><p class="mjsub" style="text-align:center">${esc(tx('An older painting, pinned before the update.','لوحة قديمة، مثبّتة قبل التحديث.'))}</p>`,[{t:tx('Close','إغلاق'),pri:1}])});
  if(D.isAdmin&&me)grid.querySelectorAll('[data-wk]').forEach(c=>{c.addEventListener('contextmenu',e=>{e.preventDefault();X.wallMenu&&X.wallMenu(c.dataset.wk)})});
  }
  D.avRefresh(id,true);
  // wiring
  const on=(s,f)=>el.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b,e)});
  
  on('[data-edit]',()=>openEdit());
  on('[data-arr]',()=>{prArr=true;openProfile(id,name)});on('[data-arrdone]',()=>{prArr=false;openProfile(id,name)});
  on('[data-ws]',()=>X.openWorkshop());
  on('[data-follow]',async b=>{b.disabled=true;b.classList.remove('pri');b.textContent='✓ '+tx('Following','أتابعه');FOL[id]={name};await follow(id,name);openProfile(id,name)});
  on('[data-unfollow]',()=>popup(`<h2>${esc(tx('Unfollow','إلغاء المتابعة'))} ${esc(D.n15(name))}?</h2>`,[{t:tx('Unfollow','إلغاء المتابعة'),danger:1,fn:async()=>{const b=el.querySelector('[data-unfollow]');if(b){b.disabled=true;b.classList.add('pri');b.textContent='+ '+tx('Follow','تابع')}delete FOL[id];await unfollow(id);openProfile(id,name)}},{t:tx('Cancel','إلغاء')}]));
  on('[data-rep]',()=>{closeMj('prPg2');D.openReport(id,name)});
  on('[data-msg]',b=>{if(adm)adminMsg();else if(b.classList.contains('nomsg'))X.noMsg(name);else{closeMj('prPg2');D.openDm(id,name)}});
  on('[data-gift]',()=>{if(lvl()>=20||D.isAdmin)X.openGift(id,name);else popup(`<div class="mjpop-ic">🔒</div><h2>${esc(tx('Gifting unlocks at Sketcher (level 20). Keep playing!','الإهداء ينفتح بلقب رسّام مشهور (مستوى ٢٠). كمّل لعب!'))}</h2>`,[{t:tx('OK','تمام'),pri:1}])});
  on('[data-menu]',()=>profMenu(id,name,iFollow,!!fr&&!!(fo&&fo[D.me])));
  on('[data-pt]',b=>{prTab=b.dataset.pt;openProfile(id,name)});
  on('[data-fl]',b=>{closeMj('folPg');FS.push({p:id,n:name});openFollows(b.dataset.fl,id,name)});
  if(me&&!D.isAdmin)X.paintWallet&&X.paintWallet();
  wireHelp(el);
}
// opening a profile from anywhere closes whatever is on top first, so pages never pile up
X.refreshProfile=()=>{const p=$('prPg2');if(p&&!p.hidden&&prId)openProfile(prId,prName)};
/* in a game: a small card instead of the full profile page, so nobody leaves the game by accident */
async function gameCard(id,name){
  document.querySelectorAll('.gcard').forEach(p=>p.remove());
  const w=document.createElement('div');w.className='gcard';const n=D.n15(name||D.nameOf(id)||'?'),me=id===D.me,adm=isAdminId(id);
  w.innerHTML=`<div role="dialog"><div class="bn"></div><button class="x" aria-label="${esc(tx('Close','إغلاق'))}">✕</button><div class="a">${D.avFor(id,n)}</div><h3>${esc(n)}</h3><p data-gl>&nbsp;</p>${me?'':`<button class="f" data-gf></button>`}</div>`;
  document.body.appendChild(w);const close=()=>w.remove();w.onclick=e=>{if(e.target===w||e.target.closest('.x'))close()};
  const f=w.querySelector('[data-gf]'),draw=()=>{if(!f)return;const on=!!FOL[id];f.className='f'+(on?' on':'');f.textContent=on?'✓ '+tx('Following','أتابعه'):'＋ '+tx('Follow','تابع')};draw();
  if(f)f.onclick=async()=>{f.disabled=true;if(FOL[id])await unfollow(id);else await follow(id,n);f.disabled=false;draw()};
  try{const u=(await get(r('users/'+id))).val()||{},lv=D.levelOf(u.xp|0);w.querySelector('[data-gl]').innerHTML=adm?'<i>👑 ADMIN</i>':`${esc(tx('Level','مستوى'))} ${lv}<i>${esc(D.titleOf(lv))}</i>`;await D.paintBanner(w.querySelector('.bn'),document.createElement('span'),(u.prof||{}).bn)}catch(e){}
}
{const c=document.createElement('style');c.textContent=`.gcard{position:fixed;inset:0;z-index:420;background:rgba(48,42,74,.45);display:flex;align-items:center;justify-content:center;padding:16px}.gcard>div{width:min(290px,100%);background:#fff;border-radius:28px;overflow:hidden;position:relative;text-align:center;box-shadow:0 14px 44px #0006;color:#1d1b2e;animation:gcin .18s ease-out}@keyframes gcin{from{transform:scale(.9);opacity:0}}
.gcard .bn{height:96px;background:#e8edff center/cover}.gcard .x{position:absolute;top:10px;inset-inline-end:10px;width:36px;height:36px;min-height:0;padding:0;border-radius:50%;border:0;background:rgba(20,18,34,.6);color:#fff;font-size:17px;font-weight:900}
.gcard .a{margin:-44px auto 0;width:88px;height:88px;border-radius:50%;border:5px solid #fff;background:#fff;position:relative}.gcard .a>*{width:78px!important;height:78px!important;font-size:30px!important;border-radius:50%}
.gcard h3{margin:8px 12px 2px;font-size:23px;font-weight:900;overflow-wrap:anywhere}.gcard p{margin:0 0 20px;color:#6a6688;font-weight:700;font-size:15px}.gcard p i{font-style:normal;background:#eceaff;color:#5b3fd8;border-radius:9px;padding:1px 9px;margin-inline-start:6px;font-weight:800}
.gcard .f{margin:-4px 18px 20px;width:calc(100% - 36px);border:0;border-radius:18px;padding:13px;font-weight:900;font-size:18px;background:#3b5bfd;color:#fff}.gcard .f.on{background:#efeef8;color:#4a4665}`;document.head.appendChild(c)}
X.gameCard=gameCard;
X.openProfile=(id,name)=>{
  if(!D.okId(id))return;if(D.code&&D.M&&(D.M.phase==='play'||D.M.phase==='end')&&(!$('game').hidden||!$('end').hidden)&&!document.querySelector('.mjpage:not([hidden])')){gameCard(id,name);return}FS=[];{const v=[...document.querySelectorAll('.mjpage')].filter(p=>!p.hidden&&['musePg2','alertsPg','feedPg','fcPg'].includes(p.id)).pop();if(v)LP=v.id;else if(!$('prPg2')||$('prPg2').hidden)LP=''}
  document.querySelectorAll('.mjwrap').forEach(w=>w.remove());
  document.querySelectorAll('.mjpage').forEach(p=>{if(p.id!=='prPg2'&&!p.hidden)X.closeMj(p.id)});
  try{D.closePages&&D.closePages()}catch(e){}
  const c=$('card');if(c)c.hidden=true;
  return openProfile(id,name);
};
/* live refresh: while a profile is open, re-draw it when its Showroom or Favorites change */
let prWatch=null,prWatchId=null,prT=null;
function watchProfile(id){
  if(prWatchId===id)return;
  if(prWatch)prWatch.forEach(u=>{try{u()}catch(e){}});prWatch=null;prWatchId=id;
  const kick=()=>{clearTimeout(prT);prT=setTimeout(()=>{const el=$('prPg2');if(el&&!el.hidden&&prId===id)openProfile(id,prName);else stop()},250)};
  const stop=()=>{if(prWatch)prWatch.forEach(u=>{try{u()}catch(e){}});prWatch=null;prWatchId=null};
  const first={};const w=path=>onValue(r(path),()=>{if(!first[path]){first[path]=1;return}kick()},()=>{});
  try{prWatch=[w('drafts/'+id),w('users/'+id+'/favs'),w('art/'+id),w('users/'+id+'/prof'),w('avatars/'+id)]}catch(e){prWatch=null;prWatchId=null}
}
function profMenu(id,name,iFollow){
  get(r(`follows/${id}/${D.me}`)).then(s=>{const theyFollow=!!s.val();
    const btns=[];
    if(theyFollow)btns.push({t:tx('Remove follower','شيله من متابعيني'),fn:async()=>{await removeFollower(id);openProfile(id,name)}});
    btns.push({t:'🚩 '+tx('Report','بلّغ'),fn:()=>{closeMj('prPg2');D.openReport(id,name)}});
    const bl=(D.myBlocks||{})[id];
    btns.push({t:bl?tx('Unblock','إلغاء الحظر'):'⛔ '+tx('Block','احظر'),danger:!bl,fn:async()=>{if(bl){await remove(r(`blocks/${D.me}/${id}`)).catch(D.wErr)}else{D.blockUser(id,name);await update(D.ref(D.db),{[`follows/${D.me}/${id}`]:null,[`followers/${id}/${D.me}`]:null,[`followers/${D.me}/${id}`]:null,[`follows/${id}/${D.me}`]:null}).catch(()=>{})}setTimeout(()=>openProfile(id,name),400)}});
    btns.push({t:tx('Cancel','إلغاء')});
    popup(`<h2>${esc(D.n15(name))}</h2>`,btns,{sheet:1});
  });
}
function bannerView(bgi,credit){
  if(!bgi||bgi==='none')return;const w=document.createElement('div');w.className='bnview';
  w.innerHTML=`<div class="img"></div><button class="x">✕</button>${credit?`<div class="cr">${esc(credit)}</div>`:''}`;
  w.querySelector('.img').style.backgroundImage=bgi; // set directly: the picture link has quotes that broke the old way
  const x=w.querySelector('.x');w.onclick=e=>{if(e.target===x){w.remove();return}x.hidden=!x.hidden};document.body.appendChild(w);
}

/* ---------- Following / Followers page ---------- */
let flTab='following';
let LP='',FS=[]; // where Back goes: {p:id,n:name} = that profile, {l:tab,id,name} = that list
X.flReset=()=>{FS=[]};
/* "Who can message me": users/{uid}/dmw = 'f' means only players they follow */
X.noMsg=n=>popup(`<div class="mjpop-ic">🔒</div><h2>${esc(tx("You can't message",'ما تقدر تراسل'))} ${esc(D.n15(n))}</h2><p>${esc(tx(`${D.n15(n)} only gets messages from players they follow.`,`${D.n15(n)} يستقبل رسائل بس من اللي يتابعهم.`))}</p>`,[{t:tx('OK','تمام'),pri:1}]);
X.canMsg=async u=>{if(D.isAdmin||isAdminId(u))return true;try{if((await get(r(`users/${u}/dmw`))).val()!=='f')return true;return !!(await get(r(`follows/${u}/${D.me}`))).val()}catch(e){return true}};
let flNow=null;X.flState=()=>flNow&&{...flNow};X.prState=()=>({id:prId,n:prName,tab:prTab});
X.openFollowsOf=(tab,id,name)=>openFollows(tab,id,name);X.openProfileAt=a=>{prId=a.id;prTab=a.tab||'show';prArr=false;return openProfile(a.id,a.n)};
function flWire(el){const b=el.querySelector('[data-mjback]');if(!b)return;const hide=b.onclick;
  b.onclick=e=>{const t=FS[FS.length-1],isL=el.id==='folPg';if(!t||isL!==!!t.p){hide&&hide(e);return}FS.pop();
    if(isL){hide&&hide(e);const pg=$('prPg2');if(!pg||pg.hidden||pg.dataset.pid!==t.p)openProfile(t.p,t.n)}
    else openFollows(t.l,t.id,t.name).then(()=>hide&&hide(e)).catch(()=>hide&&hide(e))}}
const lastFl={own:false};
async function openFollows(tab,id,name){ // Friends and chat - idea, part 3: slim switch, search, purple names, Follow back
  id=id||D.me;name=name||D.acct.name;if(tab)flTab=tab;
  const own=id===D.me;lastFl.own=own;
  const [fg,fr]=await Promise.all([get(r('follows/'+id)).then(s=>s.val()||{}).catch(()=>({})),get(r('followers/'+id)).then(s=>s.val()||{}).catch(()=>({}))]);
  const myFollowers=own?fr:((await get(r('followers/'+D.me)).catch(()=>null))?.val()||{});
  const list=flTab==='following'?fg:fr;
  const h=`<div class="flhd"><button class="s2back" data-flback aria-label="${esc(tx('Back','رجوع'))}">‹</button><h1>${esc(D.n15(name))}</h1></div>
    <div class="flsw"><button data-ft="following" class="${flTab==='following'?'on':''}">${esc(tx('Following','يتابع'))} ${Object.keys(fg).length}</button><button data-ft="followers" class="${flTab==='followers'?'on':''}">${esc(tx('Followers','المتابعين'))} ${Object.keys(fr).length}</button></div>
    <input class="fcsearch" data-fsq placeholder="🔍 ${esc(flTab==='following'?tx('Search following','دوّر في اللي يتابعهم'):tx('Search followers','دوّر في المتابعين'))}"><div data-fl></div>`;
  const el=page('folPg',D.n15(name),h);el.dataset.fl=id;flNow={tab:flTab,id,name};el.classList.add('flpg');flWire(el);
  el.querySelector('[data-flback]').onclick=()=>{const b=el.querySelector('[data-mjback]');if(b)b.click()};
  el.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>openFollows(b.dataset.ft,id,name));
  const ids=Object.keys(list).filter(D.okId).filter(u=>!(D.myBlocks||{})[u]).sort((a,b)=>(+list[b].at||0)-(+list[a].at||0));
  const lv={};await Promise.all(ids.slice(0,60).map(u=>get(r(`users/${u}/xp`)).then(s=>{lv[u]=D.levelOf(+s.val()||0)}).catch(()=>{})));
  const box=el.querySelector('[data-fl]');
  const draw=q=>{q=(q||'').toLowerCase();
    box.innerHTML=ids.filter(u=>!q||String(list[u].name||'').toLowerCase().includes(q)).map(u=>{const n=list[u].name||'?',fy=!!myFollowers[u],me=u===D.me;
      const btn=me?'':FOL[u]?`<button class="fg" data-uf="${esc(u)}">${esc(tx('Following','أتابعه'))}</button>`:`<button class="fb" data-fw="${esc(u)}" data-n="${esc(n)}">${esc(fy?tx('Follow back','تابعه'):tx('Follow','تابع'))}</button>`;
      return `<div class="fcrow">${D.avFor(u,n)}<div class="tx" data-op="${esc(u)}" data-n="${esc(n)}"><b>${esc(D.n15(n))}</b><small>${esc(tx('Level','مستوى'))} ${lv[u]||1}${fy&&!me?' · '+esc(tx('follows you','يتابعك')):''}</small></div>${btn}</div>`}).join('')
      ||`<p class="s2empty">${esc(flTab==='following'?tx('Not following anyone yet.','ما يتابع أحد للحين.'):tx('No followers yet.','ما في متابعين للحين.'))}</p>`;
    box.querySelectorAll('.fcrow').forEach(w=>w.onclick=e=>{const b=w.querySelector('[data-op]');if(!b||e.target.closest('button[data-uf],button[data-fw]'))return;e.stopPropagation(); // the list used to stay on top and hide the profile
      FS.push({l:flTab,id,name});closeMj('folPg');closeMj('prPg2');openProfile(b.dataset.op,b.dataset.n)});
    box.querySelectorAll('[data-uf]').forEach(b=>b.onclick=()=>popup(`<h2>${esc(tx('Unfollow?','تلغي المتابعة؟'))}</h2>`,[{t:tx('Unfollow','إلغاء المتابعة'),danger:1,fn:async()=>{await unfollow(b.dataset.uf);openFollows(flTab,id,name)}},{t:tx('Cancel','إلغاء')}]));
    box.querySelectorAll('[data-fw]').forEach(b=>b.onclick=async()=>{b.disabled=true;await follow(b.dataset.fw,b.dataset.n);openFollows(flTab,id,name)});
  };
  draw('');const q=el.querySelector('[data-fsq]');q.oninput=()=>draw(q.value.trim());
}
/* red badges: new followers on Friends, admin replies on Suggestions */
let FRS={},frsOff=null;
const seenKey=k=>`dg_${k}_${D.me}`,seen=k=>+localStorage.getItem(seenKey(k))||0,markSeen=k=>{try{localStorage.setItem(seenKey(k),String(Date.now()))}catch(e){}X.redBadges()};
function setDot(id,n){const b=$(id);if(!b)return;let d=b.querySelector('.dotn.rb');if(!d){d=document.createElement('span');d.className='dotn rb';b.appendChild(d)}
  const old=b.querySelector('.dotn:not(.rb)');const other=old&&!old.hidden?(parseInt(old.textContent)||0):0;if(old)old.style.display='none';
  const tot=n+other;d.hidden=!tot;d.textContent=typeof n==='string'?n:tot>9?'9+':tot}
X.redBadges=function(){
  if(!D.me)return;
  const nf=Object.values(FRS).filter(x=>x&&(+x.at||0)>seen('fseen')).length;setDot('friendsBtn',nf);
  const N=D.notifs||{};const ns=Object.entries(N).filter(([k,x])=>k!=='_loaded'&&x&&x.type==='reply'&&(+x.at||0)>seen('sseen')).length;setDot('sugBtn',ns);
  const sb=$('shopBtn');if(sb){const lv=X.lvl?X.lvl():0,sl=+localStorage.getItem(seenKey('shoplv'))||0;
    if(!sl&&lv){try{localStorage.setItem(seenKey('shoplv'),String(lv))}catch(e){}}
    let d=sb.querySelector('.dotn.rb');if(!d){d=document.createElement('span');d.className='dotn rb';sb.appendChild(d)}d.hidden=D.isAdmin||!(sl&&lv>sl);d.textContent=tx('NEW','جديد')}
};
function watchFollowers(){if(frsOff)frsOff();FRS={};if(!D.me)return;frsOff=onValue(r('followers/'+D.me),s=>{FRS=s.val()||{};X.redBadges();liveFriends()},()=>{})}
X.watchFollowers=watchFollowers;
/* friends from before the follow system become follows (both ways), once, with no notifications */
async function migrateFriends(){
  const me=D.me;if(!me)return;const key='dg_migF2_'+me;try{if(localStorage.getItem(key))return}catch(e){}
  try{const fr=(await get(r('friends/'+me))).val()||{};const o={};
    for(const [id,v] of Object.entries(fr)){if(!D.okId(id))continue;const n=D.n15((v&&v.name)||'?');
      o[`follows/${me}/${id}`]={name:n,at:serverTimestamp()};o[`followers/${id}/${me}`]={name:D.acct.name,at:serverTimestamp()}}
    if(Object.keys(o).length)await update(D.ref(D.db),o);
    try{const rq=(await get(r('friendReq/'+me))).val()||{};const q={};for(const id of Object.keys(rq))q[`friendReq/${me}/${id}`]=null;if(Object.keys(q).length)await update(D.ref(D.db),q)}catch(e){} // old friend requests are not used any more
    try{localStorage.setItem(key,'1')}catch(e){}
  }catch(e){}
}
X.openFollows=()=>{const hasNew=Object.values(FRS).some(x=>x&&(+x.at||0)>seen('fseen'));markSeen('fseen');FS=[];return openFollows(hasNew?'followers':'following')};
X.markSeen=markSeen;
setInterval(()=>{if(D.acct)X.redBadges()},5000);

/* ---------- Edit profile ---------- */
let edTab='av',edAv=null;
// Edit profile = my collection: only what I own or what's free for my level (buying happens in the Shop)
const mine=(kind,it)=>{const st=X.unlockState(it,kind);return st==='own'||st==='free'};
async function openEdit(){
  const tabs=[['av',tx('Avatar','أفاتار')],['fr',tx('Avatar frame','برواز الأفاتار')],['bn',tx('Banner','الغلاف')],['bg',tx('Background','الخلفية')],['cc',tx('Credit colour','لون التوقيع')],['bio',tx('Bio','نبذة')]];
  const av=edAv||(await get(r('avatars/'+D.me)).catch(()=>null))?.val()||{};edAv=null;
  let h=`<div class="mjtabs">${tabs.map(([k,n])=>`<button data-et="${k}" class="${edTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>`;
  const tag=(st,it)=>st==='own'||st==='free'?'':st==='buy'?`<span class="tg buy">🪙 ${fmt(it.price)}</span>`:st==='event'?`<span class="tg tlk">🌙</span>`:`<span class="tg tlk">🔒 ${it.lv}</span>`;
  if(edTab==='av'){
    h+=`<button class="pri" data-draw>✏️ ${esc(tx('Draw your own avatar','ارسم الأفاتار حقك'))}</button><div class="edgrid">`+X.AVATARS2.filter(a=>mine('av2',a)).map(a=>{const st=X.unlockState(a,'av2');
      return `<button class="mjit ${st==='lock'||st==='event'?'mjlk':''}" data-av="${a.id}" class2="${av.a==='d:'+a.id?'sel':''}"><span class="pv" style="background-image:${X.svgUrl(a.svg)}"></span><span class="nm">${esc(X.itemName(a))}</span>${tag(st,a)}</button>`}).join('')+'</div>';
  }else if(edTab==='fr'){
    h+=`<p class="mjsub">${esc(tx('A ring around your avatar.','حلقة حول الأفاتار.'))}</p><div class="edgrid">`+D.FRAMES.filter(f=>f.id==='none'||D.ownedItem('fr',f)||D.isAdmin).map(f=>{const ok=true;
      return `<button class="mjit ${ok?'':'mjlk'}" data-af="${f.id}" class2="${(av.f||'none')===f.id?'sel':''}"><span class="av frprev fr-${f.id}" style="width:52px;height:52px;background:#e8ecf6;color:#5b5f6b;font-weight:900">${esc((D.acct.name||'?')[0].toUpperCase())}</span>${ok?'':f.price?`<span class="tg buy">🪙 ${f.price}</span>`:`<span class="tg tlk">🔒 ${f.lv}</span>`}</button>`}).join('')+'</div>';
  }else if(edTab==='bn'){
    h+=`<p class="mjsub">${esc(tx('Banners are square, like paintings. Any painting you own can be your banner too.','الأغلفة مربعة مثل اللوحات. وأي لوحة تملكها تقدر تحطها غلاف.'))}</p><div class="edgrid">`+X.BANNERS2.filter(b=>mine('bn2',b)).map(b=>{const st=X.unlockState(b,'bn2');
      return `<button class="mjit ${st==='lock'||st==='event'?'mjlk':''}" data-bn="${b.id}"><span class="pv sq" style="background-image:${X.svgUrl(b.svg)};border-radius:6px"></span><span class="nm">${esc(X.itemName(b))}</span>${tag(st,b)}</button>`}).join('')+'</div>';
    const myP=Object.keys((await get(r('drafts/'+D.me)).catch(()=>null))?.val()||{}).filter(D.okPid);await Promise.all(myP.map(k=>X.loadP(k)));
    if(myP.length)h+=`<div class="mjsec">🖼️ ${esc(tx('My paintings','لوحاتي'))}</div><div class="edgrid">${myP.map(k=>`<button class="mjit" data-bnp="${esc(k)}">${X.framed(D.postCache[k]||{},56)}</button>`).join('')}</div>`;
  }else if(edTab==='bg'){
    h+=`<p class="mjsub">${esc(tx('Shows on your profile and the main menu.','تطلع في ملفك وفي القائمة الرئيسية.'))}</p><div class="edgrid"><button class="mjit" data-bgban class2="${S.prof.bg==='banner'?'sel':''}"><span class="pv" data-bpv style="border-radius:8px"></span><span class="nm">${esc(tx('Pattern of my banner','نقش من غلافي'))}</span></button>`+X.BGS.filter(b=>mine('bg',b)).map(b=>{const st=X.unlockState(b,'bg');
      return `<button class="mjit ${st==='lock'?'mjlk':''}" data-bg="${b.id}" class2="${(S.prof.bg||'white')===b.id?'sel':''}"><span class="pv" style="background:${b.css};border-radius:8px"></span><span class="nm">${esc(X.itemName(b))}</span>${tag(st,b)}</button>`}).join('')+'</div>';
  }else if(edTab==='cc'){
    h+=`<p class="mjsub">${esc(tx('The colour of the “by” name on paintings you bought.','لون اسم الرسّام على اللوحات اللي شريتها.'))}</p><div class="edgrid">`+X.CCS.filter(c=>mine('cc',c)).map(c=>{const st=X.unlockState(c,'cc');
      return `<button class="mjit ${st==='lock'?'mjlk':''}" data-cc="${c.id}" class2="${(S.prof.cc||'black')===c.id?'sel':''}"><span class="pv dot" style="background:${c.css}"></span><span class="nm">${esc(X.itemName(c))}</span>${tag(st,c)}</button>`}).join('')+'</div>';
  }else{
    h+=`<textarea class="mjinput" data-bio maxlength="80" style="min-height:90px">${esc(S.prof.bio||'')}</textarea><p class="mjsub">${esc(tx('Up to 80 letters. No links.','لين ٨٠ حرف. بدون روابط.'))}</p><button class="pri" data-biosave disabled>${esc(S.prof.bio?tx('✓ Saved','✓ محفوظة'):tx('Save','احفظ'))}</button>`;
    {const TC=['','#ffffff','#16171b','#ffd23f','#ff5fa2','#7cc8ff','#5be3a0','#ff8a1f','#b79cff'],cur=(await get(r(`users/${D.me}/tcol`)).catch(()=>null))?.val()||'',bgo=X.BGS.find(x=>x.id===(S.prof.bg||'white'))||X.BGS[0],dk=bgo.id==='starry'||bgo.id==='night';
     const pc=cur||(dk?'#ffffff':'#16171b'),pl=cur||(dk?'#a9bcff':'#3b5bfd');
     h+=`<div class="mjsec">🎨 ${esc(tx('Bio & numbers colour','لون النبذة والأرقام'))}</div><p class="mjsub">${esc(tx('Pick a colour that is easy to read on your background.','اختر لون ينقرأ زين على خلفيتك.'))}</p>
     <div class="tcrow">${TC.map(c=>`<button class="tcsw${c===cur?' on':''}" data-tc="${c}" style="${c?`background:${c}`:''}" aria-label="${c||'Auto'}">${c?'':'A'}</button>`).join('')}<label class="tcsw tcrb${cur&&!TC.includes(cur)?' on':''}" aria-label="${esc(tx('Any colour','أي لون'))}" ${cur&&!TC.includes(cur)?`style="box-shadow:0 0 0 3px #fff,0 0 0 5px ${cur}"`:''}><input type="color" data-tcany value="${cur||'#ff5fa2'}"></label></div>
     <div class="tcprev" style="background:${bgo.css}"><div class="tcbio" style="color:${pc}">${esc(S.prof.bio||tx('Your bio shows here','نبذتك تطلع هني'))}</div><div class="tcst" style="color:${pc};border-color:${pc}55"><span><b>24</b><small>${esc(tx('Games','ألعاب'))}</small></span><span><b>9</b><small>${esc(tx('Wins','فوز'))}</small></span><span style="color:${pl}"><b>12</b><small>${esc(tx('Followers','متابعين'))} ›</small></span><span style="color:${pl}"><b>8</b><small>${esc(tx('Following','يتابع'))} ›</small></span></div></div>`}
  }
  if(edTab!=='bio')h+=`<button data-more style="margin-top:12px;width:100%">🛍️ ${esc(tx('Get more in the Shop','جيب أكثر من المتجر'))}</button>`;
  const el=page('edPg2','✏️ '+tx('Edit profile','تعديل الملف'),h);
  const mb=el.querySelector('[data-more]');if(mb)mb.onclick=()=>X.openShop({av:'avatars',fr:'avatars',bn:'banners',bg:'bgs',cc:'colours'}[edTab]);
  el.querySelectorAll('[class2]').forEach(b=>{if(b.getAttribute('class2'))b.classList.add('sel');b.removeAttribute('class2')});
  el.querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>{edTab=b.dataset.et;openEdit()});
  const saveAv=async patch=>{const nv={...av,...patch};try{await set(r('avatars/'+D.me),nv);edAv=nv;D.avRefresh(D.me);D.toast('✓');openEdit()}catch(e){D.wErr(e)}};
  const pick=(kind,item,ok)=>{const st=X.unlockState(item,kind);if(st==='own'||st==='free'){ok();return}if(st==='buy'){X.openShop({av2:'avatars',bn2:'banners',bg:'bgs',cc:'colours'}[kind]);return}X.needMsg(item)};
  el.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{const a=X.AVATARS2.find(x=>x.id===b.dataset.av);pick('av2',a,()=>saveAv({a:'d:'+a.id}))});
  el.querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{const f=D.FRAMES.find(x=>x.id===b.dataset.af);if(!(D.ownedItem('fr',f)||D.isAdmin)){D.toast(f.price?tx(`Costs 🪙 ${f.price}`,`سعره 🪙 ${f.price}`):tx(`Unlocks at level ${f.lv}`,`ينفتح بمستوى ${f.lv}`),true);return}saveAv({f:f.id==='none'?null:f.id})});
  const saveProf=async patch=>{try{await update(r(`users/${D.me}/prof`),patch);Object.assign(S.prof,patch);X.applyMenuLook();D.toast('✓');openEdit()}catch(e){D.wErr(e)}};
  el.querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>{const it=X.BANNERS2.find(x=>x.id===b.dataset.bn);pick('bn2',it,()=>saveProf({bn:{t:'d',id:it.id}}))});
  el.querySelectorAll('[data-bnp]').forEach(b=>b.onclick=()=>{const p=D.postCache[b.dataset.bnp]||{};saveProf({bn:p.uid===D.me?{t:'p',pid:b.dataset.bnp}:{t:'b',pid:b.dataset.bnp,by:p.uid,byName:p.name}})});
  {const b=el.querySelector('[data-bgban]');if(b){X.banTile(S.prof.bn).then(t=>{const v=b.querySelector('[data-bpv]');v.style.background=t?`linear-gradient(rgba(255,255,255,.15),rgba(255,255,255,.15)) 0 0/auto,${t} 0 0/34px 34px repeat`:'#f1f0fa'});
    b.onclick=async()=>{if(!await X.banTile(S.prof.bn)){D.toast(tx('Pick a banner first, then come back here.','اختر غلاف أول، بعدين ارجع هني.'),true);return}saveProf({bg:'banner'})}}}
  el.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const it=X.BGS.find(x=>x.id===b.dataset.bg);pick('bg',it,()=>saveProf({bg:it.id}))});
  const saveTc=async v=>{try{await update(r(`users/${D.me}`),{tcol:v||null});D.toast('✓');openEdit()}catch(e){D.wErr(e)}}; // its own spot, so the database rules need no change
  el.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>saveTc(b.dataset.tc));
  {const tq=el.querySelector('[data-tcany]');if(tq)tq.onchange=e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value))saveTc(e.target.value)}}
  el.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{const it=X.CCS.find(x=>x.id===b.dataset.cc);pick('cc',it,()=>saveProf({cc:it.id}))});
  const dr=el.querySelector('[data-draw]');if(dr)dr.onclick=()=>{closeMj('edPg2');closeMj('prPg2');D.drawAvatar()};
  const bs=el.querySelector('[data-biosave]'),bt=el.querySelector('[data-bio]');
  const clean=v=>v.trim().replace(/\s+/g,' ').slice(0,80);
  if(bs&&bt)bt.oninput=()=>{const ch=clean(bt.value)!==(S.prof.bio||'');bs.disabled=!ch;bs.textContent=ch?tx('Save','احفظ'):(S.prof.bio?tx('✓ Saved','✓ محفوظة'):tx('Save','احفظ'))};
  if(bs)bs.onclick=()=>{const v=el.querySelector('[data-bio]').value.trim().replace(/\s+/g,' ').slice(0,80);
    if(/(https?:|www\.)/i.test(v)){D.toast(tx('No links please.','بدون روابط لو سمحت.'),true);return}if(v&&D.hasBad(v)){D.toast(tx('Please keep it nice.','خلها كلمات حلوة.'),true);return}bs.disabled=true;saveProf({bio:v||null}).then(()=>D.toast(tx('✓ Bio saved','✓ انحفظت النبذة')))};
}
X.openEdit=openEdit;

/* =====================================================================
   SUGGESTIONS & TALK TO ADMIN
   ===================================================================== */
async function openTalk(){
  markSeen('sseen');
  const a=adminUid();
  popup(`<div class="admcard">${a?D.avFor(a,'Admin'):'<span style="font-size:40px">👑</span>'}<div><b>Admin</b> <span class="adminb">ADMIN</span><div class="mjsub">${esc(tx("The game's maker. Talk to me directly!",'صانع اللعبة. كلّمني مباشرة!'))}</div></div></div>
    <div class="pacts" style="margin-top:10px"><button class="pri" data-am>💬 ${esc(tx('Message admin','راسل الأدمن'))}</button><button data-ap>👤 ${esc(tx('View profile','شوف الملف'))}</button></div>
    <div class="mjsec">💡 ${esc(tx('Send a suggestion','أرسل اقتراح'))}</div>
    <div class="pacts"><button data-sug>✍️ ${esc(tx('Write a suggestion','اكتب اقتراح'))}</button><button data-mys>📋 ${esc(tx('My suggestions','اقتراحاتي'))}</button></div>`,[{t:tx('Close','إغلاق')}],{sheet:1});
  const w=[...document.querySelectorAll('.mjwrap')].pop(),on=(s,f)=>{const b=w.querySelector(s);if(b)b.onclick=()=>{w.remove();f()}};
  on('[data-am]',adminMsg);on('[data-ap]',()=>{if(a)openProfile(a,'Admin')});on('[data-sug]',()=>sugForm());on('[data-mys]',openMySuggestions);
  D.avRefresh&&a&&D.avRefresh(a,true);
}
function adminMsg(){
  const a=adminUid();if(!a){D.toast(tx('The admin is not set up yet.','الأدمن مو جاهز للحين.'),true);return}
  popup(`<div class="mjpop-ic">⚠️</div><h2>${esc(tx('Bug or mistake?','مشكلة أو غلط؟'))}</h2><p>${esc(tx('Please send it as a 🐞 Bug report, not a chat, so it never gets lost.','أرسلها كبلاغ 🐞 مشكلة، مو رسالة، عشان ما تضيع.'))}</p>`,
    [{t:'🐞 '+tx('Report a bug','بلّغ عن مشكلة'),pri:1,fn:()=>sugForm('bug')},{t:tx('Message anyway','راسل على أي حال'),fn:()=>{closeMj('prPg2');D.openDm(a,'Admin')}}]);
}
const SUGT=[['idea','💡',tx('Idea','فكرة')],['cat','🗂️',tx('New category','فئة جديدة')],['bug','🐞',tx('Bug','مشكلة')],['other','💬',tx('Other','شي ثاني')]];
function sugForm(type='idea'){
  let ty=type;
  popup(`<h2>💡 ${esc(tx('Send a suggestion','أرسل اقتراح'))}</h2><div class="sugtypes">${SUGT.map(([k,e,n])=>`<button data-ty="${k}" class="${k===ty?'on':''}">${e} ${esc(n)}</button>`).join('')}</div>
    <textarea class="mjinput" data-st maxlength="2500" style="min-height:130px;margin-top:8px" placeholder="${esc(tx('Tell us anything! Up to 300 words.','قول لنا أي شي! لين ٣٠٠ كلمة.'))}"></textarea><p class="mjsub" data-sc>0 / 300</p>`,
    [{t:tx('Send','أرسل'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=[...document.querySelectorAll('.mjwrap')].pop(),ta=w.querySelector('[data-st]'),wc=v=>(v.trim().match(/\S+/g)||[]).length;
  w.querySelectorAll('[data-ty]').forEach(b=>b.onclick=e=>{e.stopPropagation();ty=b.dataset.ty;w.querySelectorAll('[data-ty]').forEach(x=>x.classList.toggle('on',x===b))});
  ta.oninput=()=>{w.querySelector('[data-sc]').textContent=wc(ta.value)+' / 300'};
  w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const v=ta.value.trim();if(!v){ta.focus();return}
    if(wc(v)>300){D.toast(tx('Too long (300 words max).','طويل وايد (٣٠٠ كلمة بالكثير).'),true);return}
    if(Date.now()-(+localStorage.getItem('dg_sug')||0)<60000){D.toast(tx('Wait a minute before sending another.','انطر دقيقة قبل ما ترسل ثاني.'),true);return}
    try{const k=push(r('suggestions')).key;await update(D.ref(D.db),{[`suggestions/${k}`]:{from:D.me,fromName:D.acct.name,text:v,type:ty,lang:D.ui,at:serverTimestamp()},[`users/${D.me}/sugs/${k}`]:true});
      localStorage.setItem('dg_sug',String(Date.now()));w.remove();D.toast('✓ '+tx('Sent! Thank you 💙','انرسل! شكرًا 💙'))}catch(err){D.wErr(err)}};
}
async function openMySuggestions(){
  X.markSeen&&X.markSeen('sseen');
  const ids=Object.keys((await get(r(`users/${D.me}/sugs`)).catch(()=>null))?.val()||{});
  const L0=(await Promise.all(ids.map(k=>get(r('suggestions/'+k)).then(s=>s.val()?{k,...s.val()}:null).catch(()=>null)))).filter(Boolean).sort((a,b)=>(+b.at||0)-(+a.at||0));
  page('mySugPg','📋 '+tx('My suggestions','اقتراحاتي'),L0.map(s=>{const t=SUGT.find(x=>x[0]===s.type)||SUGT[3];return `<div class="hrow" style="align-items:flex-start"><b style="font-size:22px">${t[1]}</b><div class="grow"><span>${esc(s.text)}</span>
    <span class="${s.reply?'st-g':'ltag'}">${s.reply?'✓ '+esc(tx('Replied','انرد عليه')):esc(tx('Sent','انرسل'))} · ${esc(D.fmtTime(s.at))}</span>${s.reply?`<div class="feeline">👑 ${esc(s.reply)}</div>`:''}</div></div>`}).join('')||`<p class="mjsub">${esc(tx('No suggestions yet.','ما في اقتراحات للحين.'))}</p>`);
}
X.openMySuggestions=openMySuggestions;X.sugForm=sugForm;X.openTalk=openTalk;

/* ---------- start ---------- */
let pFor='';
export function init(){
  // the Suggestions tile opens the new pop-up
  // any old "Edit profile" button opens the new editor (new avatars, banners, backgrounds, colours)
  const pe=$('predit');if(pe){const ne=pe.cloneNode(true);pe.replaceWith(ne);ne.onclick=()=>{D.closePages&&D.closePages();openEdit()}}
  const sb=$('sugBtn');if(sb){const nb=sb.cloneNode(true);sb.replaceWith(nb);nb.onclick=()=>{if(!D.acct)return;openTalk()}}
  setInterval(()=>{if(!D.acct){pFor='';return}if(pFor===D.me)return;pFor=D.me;watchFollows();watchFollowers();migrateFriends();
    if(!X.adminUidVal)get(r('config/adminUid')).then(s=>{X.adminUidVal=s.val()}).catch(()=>{})},800);
}

/* ---------- Draw your own avatar: move and size a circle to crop it ---------- */
X.cropAvatar=function(src){return new Promise(res=>{
  const S0=280;let cx=.5,cy=.5,rad=.38;
  popup(`<h2>✂️ ${esc(tx('Pick the part for your avatar','اختر الجزء للأفاتار'))}</h2><p class="mjsub">${esc(tx('Drag the circle. Use the slider to make it bigger or smaller.','اسحب الدائرة. استخدم الشريط عشان تكبّرها أو تصغّرها.'))}</p>
    <canvas data-cc width="${S0}" height="${S0}" style="width:${S0}px;height:${S0}px;margin:auto;display:block;border-radius:12px;touch-action:none;background:#fff"></canvas>
    <input type="range" data-rs min="15" max="50" value="38" style="width:100%">`,[{t:tx('Use it','استخدمه'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء'),fn:()=>res(null)}],{modal:1});
  const w=[...document.querySelectorAll('.mjwrap')].pop(),cv=w.querySelector('[data-cc]'),c=cv.getContext('2d');
  const draw=()=>{c.clearRect(0,0,S0,S0);c.drawImage(src,0,0,S0,S0);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.rect(0,0,S0,S0);c.arc(cx*S0,cy*S0,rad*S0,0,6.2832,true);c.fill('evenodd');c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(cx*S0,cy*S0,rad*S0,0,6.2832);c.stroke()};
  const clamp=()=>{cx=Math.min(1-rad,Math.max(rad,cx));cy=Math.min(1-rad,Math.max(rad,cy))};draw();
  let drag=null;cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,cx,cy];cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;cx=drag[2]+(e.clientX-drag[0])/S0;cy=drag[3]+(e.clientY-drag[1])/S0;clamp();draw()};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null};
  w.querySelector('[data-rs]').oninput=e=>{rad=+e.target.value/100;clamp();draw()};
  w.querySelector('[data-i="0"]').onclick=e=>{e.stopPropagation();const o=document.createElement('canvas');o.width=o.height=160;const W=src.width;
    o.getContext('2d').drawImage(src,(cx-rad)*W,(cy-rad)*W,rad*2*W,rad*2*W,0,0,160,160);w.remove();res(o.toDataURL('image/jpeg',0.8))};
})};

{const c=document.createElement('style');c.textContent=`.flpg{background:#f4f3fa!important}.flpg>.scr>.mjhead{display:none!important}.flpg>.scr{padding:10px 14px calc(96px + env(safe-area-inset-bottom))!important}
.flhd{display:flex;align-items:center;gap:10px;margin:4px 2px 12px}.flhd h1{margin:0;font-size:28px;font-weight:900}
.flsw{display:grid;grid-template-columns:1fr 1fr;background:#efeef6;border-radius:18px;padding:4px;margin-bottom:12px}.flsw button{border:0;background:none;border-radius:14px;padding:10px;font-weight:900;color:#55516e}.flsw button.on{background:#1d1b2e;color:#fff}
.flpg [data-fl]{display:flex;flex-direction:column;gap:8px}.flpg .fcrow>.av,.flpg .fcrow>span:first-child{width:50px!important;height:50px!important;border-radius:50%;flex:none}`;document.head.appendChild(c)}
