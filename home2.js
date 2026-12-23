// Express your art 2.0 — main menu wiring and the bottom bar.
// The new cards reuse the old buttons' code (the old Museum / Friends / Messages tiles stay hidden
// in the page so all their badge logic keeps working); this file mirrors their counts and handles the bar.
const D=window.DG,X=window.DGX;
const $=id=>document.getElementById(id);
let FOLS={},ONL={},watching=null;
function watchFriendsOnline(){if(!D.me||watching===D.me)return;watching=D.me;
  D.onValue(D.r('follows/'+D.me),s=>{FOLS=s.val()||{};sync()},()=>{});
  D.onValue(D.r('online'),s=>{ONL=s.val()||{};sync()},()=>{});}

const tx=(en,a)=>D.ui==='ar'?a:en;

function dotOf(id){const b=$(id);if(!b)return 0;let n=0;b.querySelectorAll('.dotn').forEach(d=>{if(!d.hidden){const v=parseInt(d.textContent,10);n+=isNaN(v)?1:v}});return n}
function setDot(el,n){if(!el)return;const t=n>9?'9+':String(n);if(el.hidden!==!n)el.hidden=!n;if(el.textContent!==t)el.textContent=t} // only touch the page when something changed (no busy loop)

// compare with what we wrote, not with what is there: emojis are swapped for drawn icons, so the text never matched and this redrew the menu 30 times a second
const put=(el,t)=>{if(el.__t===t&&el.firstChild)return;el.__t=t;el.textContent=t};
function sync(){
  // daily gift: visible while the old "Daily reward ready" bar would be visible
  const db=$('dailyBar'),g=$('cGift');if(db&&g)g.hidden=db.hidden;
  // Friends & chat = friends + messages
  // the badge counts exactly the unread chats the Friends & chat page lists (nothing hidden, nothing stale)
  const CH=D.chats||{},bl=D.myBlocks||{};const fr=0,ms=Object.values(CH).reduce((n,x)=>n+(x&&D.okId(x.with)&&!bl[x.with]?(x.unread|0):0),0);{const card=$('frCard');if(card){let bx=card.querySelector('.frbd');if(!bx){bx=document.createElement('span');bx.className='frbd';bx.innerHTML='<i class="frm" hidden></i><i class="fro" hidden></i>';card.appendChild(bx);const od=card.querySelector('.dotn');if(od)od.remove()}
    const onl=Object.keys(FOLS).filter(u=>ONL[u]&&u!==D.me).length,m=bx.querySelector('.frm'),o=bx.querySelector('.fro'),mt='💬 '+(ms>9?'9+':ms),ot=onl+' '+tx('online','متصل');
    if(m.hidden!==!ms)m.hidden=!ms;put(m,mt);if(o.hidden!==!onl)o.hidden=!onl;put(o,ot)}}
  if(D.me)watchFriendsOnline();
  const on=Object.keys(FOLS).filter(u=>ONL[u]).length,sub=$('frSub');
  if(sub){const t=(on?'🟢 '+on+' '+tx('online','متصل'):tx('Friends and messages','أصدقاء ورسائل'))+(fr+ms?' · '+(fr+ms)+' '+tx('new','جديد'):'');put(sub,t)}
  // Museum: card badge + bottom-bar fire
  const mu=dotOf('museBtn'),mn=$('museNew');if(mn){if(mn.hidden!==!mu)mn.hidden=!mu;const t=mu+' '+tx('new','جديد');put(mn,t)}
  const xm=$('xMuse');if(xm){if(xm.classList.contains('hot')!==!!mu)xm.classList.toggle('hot',!!mu);setDot(xm.querySelector('.xdot'),mu)}
  // bar visible only when logged in and on the home screen (not in a room or game)
  const bar=$('xbar');if(bar){const on=document.body.classList.contains('in')&&!['artPg','exLastPg','exSavedPg'].some(isOpen)&&(!$('home').hidden||!$('lobby').hidden&&!!D.code)&&!isOpen('dmPg')&&![...document.querySelectorAll('.mjwrap,.popwrap,.sheetwrap')].some(w=>!w.hidden);if(bar.hidden!==!on)bar.hidden=!on;if(document.body.classList.contains('xb')!==on)document.body.classList.toggle('xb',on)}
  const cb=document.querySelector('#cCoin [data-coins]');if(cb){const n=parseInt(cb.textContent.replace(/[^0-9]/g,''),10);if(!isNaN(n)){const f=n.toLocaleString('en-US');if(cb.textContent!==f)cb.textContent=f}}
  markTab();
}
const isOpen=id=>{const e=$(id);return !!e&&!e.hidden};

function closeAll(){
  try{D.closePages()}catch(e){}
  X.flReset&&X.flReset();document.querySelectorAll('.mjpage').forEach(p=>{if(!p.hidden){const b=p.querySelector('[data-mjback]');if(b)b.click();p.hidden=true}});
  document.querySelectorAll('.mjwrap,.popwrap,.pfull').forEach(w=>w.remove());
  document.querySelectorAll('.sheetwrap').forEach(w=>w.hidden=true);
}
const TABPG={musePg2:'museum',prPg2:'profile',setPg:'settings',alertsPg:'alerts',notifPg:'alerts'};
const tabOf=id=>TABPG[id]||(/^(musePg|mjMuse|museum)/i.test(id)?'museum':/prof|^prPg/i.test(id)?(id==='prPg2'&&$('prPg2').dataset.pid&&$('prPg2').dataset.pid!==D.me?'':'profile'):/^set/i.test(id)?'settings':'');
let navT='',navAt=0;
document.addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('#xbar'))navT=''},true); // the player tapped something on the page itself: whatever opens now is wanted, never hide it
function topPage(){const v=[...document.querySelectorAll('.mjpage,section.page')].filter(p=>!p.hidden);return v.length?v[v.length-1]:null}
function markTab(){
  const bar=$('xbar');if(!bar)return;
  const tp=topPage();let t=tp?tabOf(tp.id):X.inRoomView&&X.inRoomView()?'room':'home';
  // a page from an older, slower tap must not cover the tab the player chose last
  if(navT&&D.now()-navAt<4000&&tp&&t&&t!==navT&&TABPG[tp.id]){tp.hidden=true;const t2=topPage();t=t2?tabOf(t2.id):X.inRoomView&&X.inRoomView()?'room':'home'}
  bar.querySelectorAll('[data-x]').forEach(b=>{const on=b.dataset.x===t;if(b.classList.contains('on')!==on)b.classList.toggle('on',on)});
}

// a tab shows at once: what it showed last time, or empty bars, and then it fills (the main menu used to flash in between)
const TPG={museum:'musePg2',settings:'setPg',alerts:'alertsPg'};
function instant(t){const id=TPG[t];if(!id)return;const el=$(id);
  if(el&&el.dataset.nu===D.me&&el.firstElementChild){if(el!==document.body.lastElementChild)document.body.appendChild(el);el.hidden=false;el.scrollTop=0;if(el.firstElementChild)el.firstElementChild.scrollTop=0}
  else if(t==='alerts'){const p=X.page('alertsPg','🔔 '+tx('Alerts','التنبيهات'),'<div class="prskel"><i></i><i></i><i></i></div>');p.classList.add('s2pg')}}
function go(t){
  if(!D.acct)return;
  const tp=topPage(),cur=tp?tabOf(tp.id):X.inRoomView&&X.inRoomView()?'room':'home';
  navT=t;navAt=D.now();
  document.querySelectorAll('#xbar [data-x]').forEach(b=>b.classList.toggle('on',b.dataset.x===t)); // light the tab at once
  if(cur===t&&!document.querySelector('.mjwrap'))return; // tapping the tab you're already on does nothing (no flicker)
  closeAll();instant(t);
  if(t==='home'&&X.roomHome&&X.roomHome()){setTimeout(sync,60);return}
  if(t==='museum')$('museBtn').click();
  else if(t==='profile')D.openProfile(D.me,D.acct.name);
  else if(t==='settings')$('setBtn').click();
  // alerts: the bar button has data-bell, so the game's own handler opens the Alerts page
  setTimeout(sync,60);
}

{const c=document.createElement('style');c.textContent=`#frCard{position:relative}#frCard .frbd{position:absolute;top:-8px;right:-4px;display:flex;gap:4px;z-index:2}[dir=rtl] #frCard .frbd{right:auto;left:-4px}
#frCard .frbd i{font-style:normal;font-weight:900;font-size:12.5px;color:#fff;border-radius:12px;padding:2px 8px;border:2px solid #fff;box-shadow:0 2px 6px #0002;white-space:nowrap}#frCard .frm{background:#ff4f6e}#frCard .fro{background:#2ecc71}#frCard .fro::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#fff;margin-inline-end:4px;vertical-align:1px}`;document.head.appendChild(c)}
export function init(){
  document.body.appendChild($('xbar')); // the bottom bar also shows in the room
  $('museCard').onclick=()=>$('museBtn').click();
  $('frCard').onclick=()=>{if(X.openFriends)X.openFriends();else $('friendsBtn').click()};
  $('feedCard').onclick=()=>{if(X.openFeed)X.openFeed();else D.toast(tx('The Feed is coming soon','صفحة الأخبار قريباً'))};
  $('wsBtn').onclick=()=>X.openWorkshop&&X.openWorkshop();
  $('cGift').onclick=()=>$('dailyClaim').click();
  $('cCoin').onclick=()=>D.openProfile(D.me,D.acct.name);
  document.querySelectorAll('#xbar [data-x]').forEach(b=>{if(b.dataset.x==='alerts')b.addEventListener('click',()=>{navT='alerts';navAt=D.now();try{D.closePages()}catch(e){}document.querySelectorAll('.mjpage').forEach(p=>p.hidden=true);instant('alerts');setTimeout(sync,60)},true);else b.onclick=()=>go(b.dataset.x)});
  // keep everything in step with the old buttons' badges and with pages opening/closing
  const mo=new MutationObserver(()=>{clearTimeout(mo.t);mo.t=setTimeout(sync,30)});
  mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']});
  sync();
}
