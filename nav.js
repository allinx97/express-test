/* Express your art 2.0 · one Back for the whole game.
   Every time a page opens on top of another, the page you leave is remembered (which one, whose, how far you scrolled).
   Back - the button on the page, the phone's back swipe, Android's back button, the browser's Back - always goes one step back.
   Not part of this trail: the drawing pages (artPg, exLastPg, exSavedPg), which have their own Cancel. A tap on the bottom bar starts a new trail. */
const D=window.DG,X=window.DGX;const {$}=D;
const ART=['artPg','exLastPg','exSavedPg'],BK='[data-mjback],[data-back],[data-prback],[data-flback],[data-s2back],[data-adbk],[data-chback],[data-pwclose]';
let trail=[],cur=null,gone=null,gest=0,quiet=-1; // cur = the page on top now · gone = it closed without Back (another one may be on its way)
const pages=()=>[...document.querySelectorAll('.mjpage,section.page')].filter(p=>!p.hidden);
const top=()=>pages().pop()||null;
const keyOf=el=>el.id==='prPg2'||el.id==='ptPg'?el.dataset.pid||'':el.id==='folPg'?el.dataset.fl||'':el.id==='dmPg'?D.dmWith||'':'';
const scr=el=>[el.scrollTop,el.firstElementChild?el.firstElementChild.scrollTop:0];
function view(el){if(!el)return null;const v={id:el.id,key:keyOf(el),s:scr(el),n:el.classList.contains('mjpage')?el.firstElementChild:null,u:D.me}; // n = the page itself: it is put back as it was
  if(v.id==='prPg2')v.a=X.prState&&X.prState();else if(v.id==='folPg')v.a=X.flState&&X.flState();else if(v.id==='dmPg')v.a={id:D.dmWith,n:D.dmName};return v}
const same=(a,b)=>!!a&&!!b&&a.id===b.id&&a.key===b.key;
const snap=()=>{const t=top();if(t&&cur&&t.id===cur.id&&keyOf(t)===cur.key)cur=view(t)};
function push(v){if(!v||ART.includes(v.id)||quiet===gest)return;trail.push(v);if(trail.length>40)trail.shift()}
/* look at what is on top after every change */
function look(){
  const t=top(),v=view(t);
  if(!v){if(cur){gone={v:cur,gest};cur=null}}
  else if(!cur){if(gone&&gone.gest===gest&&!same(gone.v,v)){if(same(trail[trail.length-1],v))trail.pop();else push(gone.v)}else if(!gone||gone.gest!==gest)trail=[];gone=null;cur=v}
  else if(!same(cur,v)){if(same(trail[trail.length-1],v))trail.pop();else push(cur);cur=v}
  else if(cur.n&&t.firstElementChild!==cur.n)cur.n=t.firstElementChild;
  document.body.classList.toggle('navb',trail.length>0);guardSync();
}
const REOPEN={prPg2:a=>a&&X.openProfileAt(a),folPg:a=>a&&X.openFollowsOf(a.tab,a.id,a.name),ptPg:(a,k)=>X.openPainting(k),dmPg:a=>a&&a.id&&D.openDm(a.id,a.n),
  shopPg:()=>X.openShop(),workPg:()=>X.openWorkshop(),fcPg:()=>X.openFriends(),setPg:()=>X.openSettings(),musePg2:()=>X.openMuseum(),feedPg:()=>X.openFeed(),alertsPg:()=>X.openAlerts(),hofPg:()=>X.openHof(),myBidsPg:()=>X.openMyBids(),chPg:()=>X.openChallenge()};
const FRESH=['shopPg','workPg','fcPg','prPg2','folPg','ptPg','chPg','setPg']; // these can change while you're away: shown at once, then brought up to date
const setScr=(el,s)=>{el.scrollTop=s[0];if(el.firstElementChild)el.firstElementChild.scrollTop=s[1]};
function scrollLater(id,key,s){if(!s[0]&&!s[1])return;const g=gest,t0=Date.now();const f=()=>{const el=$(id);if(gest!==g||!el||el.hidden||keyOf(el)!==key)return;const n=scr(el);if(Math.abs(n[0]-s[0])>2||Math.abs(n[1]-s[1])>2)setScr(el,s);if(Date.now()-t0<1500)setTimeout(f,60)};f()}
function show(e){const el=$(e.id);if(e.u!==D.me)return false;
  if(el&&e.n&&el.firstElementChild!==e.n&&(keyOf(el)!==e.key)){el.replaceChildren(e.n);if(e.id==='folPg')el.dataset.fl=e.key;else el.dataset.pid=e.key;if(e.id==='prPg2')el.dataset.full='1'} // the same page was used for somebody else in between
  if(el&&e.id!=='dmPg'&&el.classList.contains('mjpage')&&keyOf(el)===e.key&&el.dataset.nu===D.me&&el.firstElementChild){
    if(el.hidden){if(el!==[...document.querySelectorAll('.mjpage')].pop())document.body.appendChild(el);el.hidden=false}
    setScr(el,e.s);if(FRESH.includes(e.id))try{REOPEN[e.id](e.a,e.key)}catch(x){console.warn(x)}scrollLater(e.id,e.key,e.s);return true}
  if(!REOPEN[e.id])return false;try{REOPEN[e.id](e.a,e.key)}catch(x){console.warn(x);return false}scrollLater(e.id,e.key,e.s);return true}
function closeTop(t){if(t.classList.contains('mjpage')){t.hidden=true;X.openRefreshers&&X.openRefreshers.delete(t.id)}else D.backPage()}
export function back(all){
  gest++;const t=top();if(!t)return false;
  if(ART.includes(t.id)){const b=t.querySelector(t.id==='exSavedPg'?'[data-svhome]':'[data-back],[data-mjback]');if(b)b.click();return true}
  if(all)trail=[];
  const under=pages().slice(0,-1).pop();closeTop(t);
  let e;while((e=trail.pop())){if(under&&!under.hidden&&same(view(under),e)){setScr(under,e.s);if(FRESH.includes(e.id))try{REOPEN[e.id](e.a,e.key)}catch(x){}break}
    if(show(e)){if(under&&under!==$(e.id)&&!under.hidden&&under.classList.contains('mjpage'))under.hidden=true;break}}
  if(all)pages().forEach(closeTop);
  cur=view(top());gone=null;document.body.classList.toggle('navb',trail.length>0);guardSync();return true}
X.back=back;X.navReset=()=>{trail=[];gone=null;quiet=gest};X.navTrail=()=>trail.map(v=>v.id+(v.key?':'+v.key.slice(0,5):''));
// the bottom bar and "start fresh" moments: no trail
document.addEventListener('pointerdown',e=>{gest++;snap()},true);document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){gest++;snap()}},true);
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);
  if(!e.isTrusted&&!X._navTest)return;
  if(q('#xbar [data-x]')){X.navReset();return}
  const b=q(BK);if(!b)return;const pg=b.closest('.mjpage,section.page');if(!pg||ART.includes(pg.id)||pg!==top())return;
  e.preventDefault();e.stopImmediatePropagation();back(b.classList.contains('g')&&b.classList.contains('bnbk'))},true);

/* ---------- the phone's own back (swipe or button) ---------- */
let guard=false,skip=0,gT=0;
const pops=()=>[...document.querySelectorAll('.mjwrap,.popwrap,.pfull,.bnview,.gcard,.sheetwrap')].filter(w=>!w.hidden&&w.offsetParent!==null||(!w.hidden&&getComputedStyle(w).position==='fixed'&&getComputedStyle(w).display!=='none'));
const need=()=>document.body.classList.contains('in')&&(!!top()||!!D.code||pops().length>0);
function guardSync(){if(gT)return;gT=setTimeout(()=>{gT=0;if(skip)return;const n=need();try{if(n&&!guard){history.pushState({eya:1},'',location.href);guard=true}else if(!n&&guard){guard=false;skip=1;history.back();setTimeout(()=>{if(skip){skip=0;guardSync()}},700)}}catch(e){}},80)}
const fixHash=()=>{try{const h=location.hash.slice(1),w=D.code||'';if(/^[A-Z]{4}$/.test(h||w)&&h!==w)history.replaceState(history.state,'',w?'#'+w:location.pathname+location.search)}catch(e){}};
addEventListener('popstate',e=>{
  if(skip){skip=0;fixHash();guardSync();return}
  if(e.state&&e.state.eya){skip=1;history.back();return} // a forward swipe: there is nothing ahead
  guard=false;fixHash();
  const p=pops().pop();
  if(p){gest++;const x=p.querySelector('.x,[data-x]');if(p.classList.contains('bnview')||p.classList.contains('pfull'))p.remove();else{p.click();if(p.isConnected&&!p.hidden&&x&&p.classList.contains('gcard'))x.click()}} // a window that must be answered stays
  else if(!back()&&D.code&&X.askLeave)X.askLeave();
  guardSync()});
try{history.scrollRestoration='manual'}catch(e){}
{const c=document.createElement('style');c.textContent='body:not(.navb) .bnbk.own:not(.g){display:none!important}';document.head.appendChild(c)}
export function init(){new MutationObserver(look).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-pid','data-fl']});look()}
