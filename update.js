// Express your art 2.0 — update helpers.
// 1) New-version message: the Admin types the newest version number in Firebase (config/version).
//    Any phone running an older copy sees "A new version is here!" with Update now.
// 2) What's new: shows once per version, the first time a player opens it.
const D=window.DG,X=window.DGX;
const {r,onValue,esc}=D;
const tx=(en,a)=>D.ui==='ar'?a:en;

export const APP_VER='2.0';
X.APP_VER=APP_VER;

// compare "2.0" vs "1.17" number by number
function cmp(a,b){
  const A=String(a||'0').split('.').map(n=>parseInt(n,10)||0),B=String(b||'0').split('.').map(n=>parseInt(n,10)||0);
  for(let i=0;i<Math.max(A.length,B.length);i++){const d=(A[i]||0)-(B[i]||0);if(d)return d>0?1:-1}
  return 0;
}
X.cmpVer=cmp;

let REMOTE=null,shown=null;
const BUILT_IN=[ // used until the Admin types their own lines
  ['🔥','Daily challenge','One theme a day, vote, win prizes','تحدي اليوم','موضوع كل يوم، صوّت واربح جوائز'],
  ['📰','Feed','See what everyone is painting and winning','صفحة الأخبار','شوف شنو يرسم الكل وشنو يفوزون'],
  ['🎨','Express your art','New shapes, letters, numbers and Last touch','عبّر بفنّك','أشكال وحروف وأرقام جديدة واللمسة الأخيرة'],
  ['🏛️','Museum offers','Offers instead of bids','عروض المتحف','عروض بدل المزايدات'],
  ['🎮','New game screen','Exact word = +20 bonus','شاشة لعب جديدة','الكلمة بالضبط = +٢٠ بونص'],
  ['⭐','Favorites reset','Fresh start, more slots as you level','المفضلة من جديد','بداية جديدة وخانات أكثر مع المستوى'],
];

function updateNow(btn){
  if(btn){btn.disabled=true;btn.textContent='…'}
  // refresh the page file from the server first, so the new file names are picked up
  fetch(location.pathname,{cache:'reload'}).catch(()=>{}).finally(()=>location.reload());
}

function showUpdate(num){
  if(shown===num)return;shown=num;
  const old=document.getElementById('eyaUpd');if(old)old.remove();
  const w=document.createElement('div');w.id='eyaUpd';w.className='mjwrap';
  w.innerHTML=`<div class="mjpop" style="text-align:center">
    <div class="mjpop-ic">✨</div>
    <h2>${esc(tx('A new version is here!','فيه إصدار جديد!'))}</h2>
    <p class="mjsub">${esc(tx('Your progress is safe. Update to keep playing with everyone.','تقدّمك محفوظ. حدّث عشان تكمل تلعب مع الكل.'))}</p>
    <p class="mjsub" style="font-weight:800">${esc(tx('You have','عندك'))} ${esc(APP_VER)} · ${esc(tx('New','الجديد'))}: ${esc(num)}</p>
    <div class="mjbtns"><button class="pri" data-upd>🔄 ${esc(tx('Update now','حدّث الحين'))}</button></div></div>`;
  document.body.appendChild(w);
  w.querySelector('[data-upd]').onclick=e=>updateNow(e.currentTarget);
}

function notes(){
  const raw=REMOTE&&cmp(REMOTE.num,APP_VER)===0&&REMOTE.notes?Object.values(REMOTE.notes).filter(x=>x&&(x.en||x.ar)):[];const n=raw.length?raw:null;
  if(n)return n.map(x=>({ic:'',t:D.ui==='ar'?(x.ar||x.en):(x.en||x.ar),s:''}));
  return BUILT_IN.map(x=>({ic:x[0],t:tx(x[1],x[3]),s:tx(x[2],x[4])}));
}

// the new What's new page (opens by itself once per version, and from Settings)
function whatsNew(){
  try{localStorage.setItem('eya_seen_ver',APP_VER);localStorage.setItem('dg_news','major')}catch(e){}
  const rows=notes().map(x=>`<div style="display:flex;gap:10px;align-items:center;background:var(--card,#fff);border-radius:16px;padding:10px 12px;box-shadow:0 1px 5px #0001;text-align:start">
      ${x.ic?`<span style="font-size:22px">${esc(x.ic)}</span>`:''}<div><b>${esc(x.t)}</b>${x.s?`<div class="mjsub" style="margin:0">${esc(x.s)}</div>`:''}</div></div>`).join('');
  X.popup(`<div class="mjpop-ic">✨</div><h2>${esc(tx("What's new","الجديد"))}</h2>
    <p class="mjsub">${esc(tx('Version','الإصدار'))} ${esc(APP_VER)} · ${esc(tx('your progress is safe','تقدّمك محفوظ'))}</p>
    <div style="display:grid;gap:7px">${rows}</div>`,
    [{t:'🗺️ '+tx('Take the tour','ابدأ الجولة'),pri:1,fn:()=>{if(X.startTour)X.startTour()}},{t:tx('Later','بعدين')}]);
}
X.whatsNew=whatsNew;
X.whatsNewDue=()=>{try{return localStorage.getItem('eya_seen_ver')!==APP_VER}catch(e){return false}};

// Update day, once per account on the first open of 2.0: Favorites start fresh, and old-style bids are cancelled with the coins given back
let migBusy=false;
async function migrate20(){
  if(migBusy||!D.me||D.isAdmin||!X.eco)return;migBusy=true;
  try{const {get,remove}=D;const done=(await get(r(`users/${D.me}/mig20`))).val();if(done)return;
    const mb=(await get(r(`users/${D.me}/bids`))).val()||{};let back=0;
    for(const [pid,amt] of Object.entries(mb)){if(!D.okPid(pid))continue;let b=null;try{b=(await get(r(`bids/${pid}/${D.me}`))).val()}catch(e){}
      if(!b||b.o)continue; // a 2.0 offer stays (and a bid being handled elsewhere is left alone)
      const a=Math.max(0,+amt||0);  // one bid at a time, the same safe way a cancelled offer gives coins back
      if(await X.eco({[`users/${D.me}/bids/${pid}`]:null,[`bids/${pid}/${D.me}`]:null,[`users/${D.me}/refundPid`]:pid},{coinsDelta:a}))back+=a}
    await D.update(r(`users/${D.me}`),{favs:null,mig20:Date.now()});
    if(back)D.toast(tx(`🪙 ${back} from your old bids is back. Bids are now offers!`,`🪙 ${back} من مزايداتك القديمة رجعت لك. المزايدات صارت عروض!`));
  }catch(e){console.warn('mig20',e)}finally{migBusy=false}
}
X.migrate20=migrate20;
let migFor='';setInterval(()=>{if(D.me&&D.me!==migFor&&D.acct){migFor=D.me;setTimeout(migrate20,2500)}if(!D.me)migFor=''},1500);
export function init(){
  onValue(r('config/badwords'),s=>{try{D.setBadLive(s.val())}catch(e){}},()=>{});
  onValue(r('config/version'),s=>{
    REMOTE=s.val()||null;
    if(REMOTE&&REMOTE.num&&cmp(REMOTE.num,APP_VER)>0)showUpdate(String(REMOTE.num));
  },()=>{});
}
