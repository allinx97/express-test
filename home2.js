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
function setDot(el,n){if(!el)return;el.hidden=!n;el.textContent=n>9?'9+':String(n)}

function sync(){
  // daily gift: visible while the old "Daily reward ready" bar would be visible
  const db=$('dailyBar'),g=$('cGift');if(db&&g)g.hidden=db.hidden;
  // Friends & chat = friends + messages
  const fr=dotOf('friendsBtn'),ms=dotOf('inboxBtn');setDot(document.querySelector('#frCard .dotn'),fr+ms);
  if(D.me)watchFriendsOnline();
  const on=Object.keys(FOLS).filter(u=>ONL[u]).length,sub=$('frSub');
  if(sub){const t=(on?'🟢 '+on+' '+tx('online','متصل'):tx('Friends and messages','أصدقاء ورسائل'))+(fr+ms?' · '+(fr+ms)+' '+tx('new','جديد'):'');if(sub.textContent!==t)sub.textContent=t}
  // Museum: card badge + bottom-bar fire
  const mu=dotOf('museBtn'),mn=$('museNew');if(mn){mn.hidden=!mu;mn.textContent=mu+' '+tx('new','جديد')}
  const xm=$('xMuse');if(xm){xm.classList.toggle('hot',!!mu);setDot(xm.querySelector('.xdot'),mu)}
  // bar visible only when logged in and on the home screen (not in a room or game)
  const bar=$('xbar');if(bar){const on=document.body.classList.contains('in')&&!['artPg','exLastPg','exSavedPg'].some(isOpen)&&!$('home').hidden&&!isOpen('dmPg')&&![...document.querySelectorAll('.mjwrap,.popwrap,.sheetwrap')].some(w=>!w.hidden);bar.hidden=!on;document.body.classList.toggle('xb',on)}
  const cb=document.querySelector('#cCoin [data-coins]');if(cb){const n=parseInt(cb.textContent.replace(/[^0-9]/g,''),10);if(!isNaN(n)){const f=n.toLocaleString('en-US');if(cb.textContent!==f)cb.textContent=f}}
  markTab();
}
const isOpen=id=>{const e=$(id);return !!e&&!e.hidden};

function closeAll(){
  try{D.closePages()}catch(e){}
  document.querySelectorAll('.mjpage').forEach(p=>{if(!p.hidden){const b=p.querySelector('[data-mjback]');if(b)b.click();p.hidden=true}});
  document.querySelectorAll('.mjwrap,.popwrap,.pfull').forEach(w=>w.remove());
  document.querySelectorAll('.sheetwrap').forEach(w=>w.hidden=true);
}
function markTab(){
  const bar=$('xbar');if(!bar)return;
  const top=[...document.querySelectorAll('.mjpage,section.page')].filter(p=>!p.hidden).map(p=>p.id);
  let t='home';
  if(top.some(i=>/^(musePg|mjMuse|museum)/i.test(i)))t='museum';
  else if(top.includes('notifPg')||top.includes('alertsPg'))t='alerts';
  else if(top.some(i=>/prof|^prPg/i.test(i)))t='profile';
  else if(top.some(i=>/set/i.test(i)))t='settings';
  else if(top.length)t='';
  bar.querySelectorAll('[data-x]').forEach(b=>b.classList.toggle('on',b.dataset.x===t));
}

function go(t){
  if(!D.acct)return;
  closeAll();
  if(t==='museum')$('museBtn').click();
  else if(t==='profile')D.openProfile(D.me,D.acct.name);
  else if(t==='settings')$('setBtn').click();
  // alerts: the bar button has data-bell, so the game's own handler opens the Alerts page
  setTimeout(sync,60);
}

export function init(){
  $('museCard').onclick=()=>$('museBtn').click();
  $('frCard').onclick=()=>{if(X.openFriends)X.openFriends();else $('friendsBtn').click()};
  $('feedCard').onclick=()=>{if(X.openFeed)X.openFeed();else D.toast(tx('The Feed is coming soon','صفحة الأخبار قريباً'))};
  $('wsBtn').onclick=()=>X.openWorkshop&&X.openWorkshop();
  $('cGift').onclick=()=>$('dailyClaim').click();
  $('cCoin').onclick=()=>D.openProfile(D.me,D.acct.name);
  document.querySelectorAll('#xbar [data-x]').forEach(b=>{if(b.dataset.x==='alerts')b.addEventListener('click',()=>{document.querySelectorAll('.mjpage').forEach(p=>p.hidden=true);setTimeout(sync,60)},true);else b.onclick=()=>go(b.dataset.x)});
  // keep everything in step with the old buttons' badges and with pages opening/closing
  const mo=new MutationObserver(()=>{clearTimeout(mo.t);mo.t=setTimeout(sync,30)});
  mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']});
  sync();
}
