/* Express your art 2.0 · tutorial (Tutorial - tour idea, game hints, profile hint)
   Tour: 6 stops on the main menu, screen dims, the part glows gold. New players on first login, old players once from What's new.
   Hints: one small dark bubble at a time, each once per account (saved in Firebase: users/{uid}/hints). */
const X=window.DGX,D=X.D;
const {tx}=X;const {esc,r,update,onValue,$}=D;
const STOPS=[
 ['pcard','👋',['Welcome','أهلاً'],['This is your card: your level, coins and alerts. Tap My profile to see your Showroom.','هذي بطاقتك: مستواك وعملاتك وتنبيهاتك. اضغط ملفي عشان تشوف معرضك.']],
 ['.playcard','🎮',['Play here','العب هني'],['Quick play jumps into a game. Create room for your friends, or type a code to join theirs.','اللعب السريع يدخلك لعبة على طول. سوّ غرفة لربعك، أو اكتب كود عشان تدخل غرفتهم.']],
 ['artBar','🎨',['Express your art','عبّر بفنّك'],['Draw paintings, add a frame and hang them in your Showroom. It uses canvas and paint.','ارسم لوحات، حط برواز وعلّقها في معرضك. ياخذ كانفس وصبغ.']],
 ['dchalCard','🔥',['Daily challenge','التحدي اليومي'],['One theme a day. Draw your entry, vote for your favorite, and the top 3 win prizes.','موضوع كل يوم. ارسم رسمتك، صوّت للي تحبها، وأول ٣ يفوزون بجوائز.']],
 ['museCard','🏛️',['Museum','المتحف'],['Buy, sell and make offers on everyone\'s paintings.','اشترِ وبيع وقدّم عروض على لوحات الكل.']],
 ['.twocards','📰',['Feed & friends','الأخبار والربع'],['See what everyone is painting and winning, and chat with your friends.','شوف شنو يرسم الكل وشنو يفوزون، وسولف مع ربعك.']],
];
const el=s=>s.startsWith('.')?document.querySelector(s):$(s);
function clearTour(){document.querySelectorAll('.tur2').forEach(w=>w.remove());document.querySelectorAll('.tglow').forEach(t=>t.classList.remove('tglow'))}
function done(){clearTour();try{localStorage.setItem('dg_tour','1')}catch(e){}if(D.me)update(r(`users/${D.me}/hints`),{tour:true}).catch(()=>{})}
function tour(i=0){
  clearTour();
  const busy=document.querySelector('.mjwrap')||[...document.querySelectorAll('.sheetwrap,#lvSheet')].some(x=>!x.hidden);if(busy&&!tour._w){tour._w=(tour._w||0);}
  if(busy&&(tour._w|0)<40){tour._w=(tour._w|0)+1;setTimeout(()=>tour(i),700);return}tour._w=0;
  const home=$('home');if(home&&home.hidden&&D.closePages){try{D.closePages()}catch(e){}}
  document.querySelectorAll('.mjpage').forEach(p=>p.hidden=true);
  const list=STOPS.filter(([s])=>{const t=el(s);return t&&!t.hidden&&t.offsetParent!==null});
  if(i>=list.length){done();return}
  const [s,ic,ti,tt]=list[i],t=el(s);
  t.scrollIntoView({block:'center'});
  setTimeout(()=>{
    const rc=t.getBoundingClientRect(),w=document.createElement('div');w.className='tur2';
    const below=rc.top+rc.height/2<window.innerHeight*0.55,last=i===list.length-1;
    const ax=Math.max(24,Math.min(window.innerWidth-24,rc.left+rc.width/2));
    w.innerHTML=`<div class="tdim"></div><div class="tring" style="left:${rc.left-6}px;top:${rc.top-6}px;width:${rc.width+12}px;height:${rc.height+12}px"></div>
      <div class="tbub ${below?'dn':'up'}" style="${below?`top:${rc.bottom+16}px`:`bottom:${window.innerHeight-rc.top+16}px`}"><i class="tarr" style="left:${ax-14-12}px"></i>
      <div class="thd"><small>${esc(tx(`Stop ${i+1} of ${list.length}`,`المحطة ${i+1} من ${list.length}`))}</small><span class="tdots">${list.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</span></div>
      <b>${ic} ${esc(tx(ti[0],ti[1]))}</b><p>${esc(tx(tt[0],tt[1]))}</p>
      <div class="tbt"><button data-skip>${esc(tx('Skip tour','تخطَّ الجولة'))}</button><button class="go" data-next>${esc(last?tx('Done ✓','تم ✓'):tx('Next ›','التالي ›'))}</button></div></div>`;
    document.body.appendChild(w);t.classList.add('tglow');
    w.querySelector('[data-skip]').onclick=done;
    w.querySelector('[data-next]').onclick=()=>{if(last)done();else tour(i+1)};
    w.querySelector('.tdim').onclick=e=>e.stopPropagation();
  },350);
}
X.tour2=tour;X.startTour=tour;

/* ---------- one-time hints ---------- */
let H=null,cur=null;
const seen=k=>!H||H[k];
function mark(k){if(!D.me)return;H=H||{};H[k]=true;update(r(`users/${D.me}/hints`),{[k]:true}).catch(()=>{})}
function closeHint(){if(!cur)return;cur.w.remove();if(cur.t)cur.t.classList.remove('tglow');cur=null}
function showHint(k,t,title,sub,place){
  if(cur&&cur.k===k){position();return}closeHint();
  const w=document.createElement('div');w.className='thint';w.innerHTML=`<i class="tarr"></i>${title.includes('\n')?`<span class="tlines">${title.split('\n').map(l=>`<b>${esc(l)}</b>`).join('')}</span>`:`<b>💡 ${esc(title)}</b>`}${sub?`<small>${esc(sub)}</small>`:''}<button data-ok>${esc(tx('Got it','فهمت'))}</button>`;
  document.body.appendChild(w);t.classList.add('tglow');cur={k,t,w,place};
  w.querySelector('[data-ok]').onclick=e=>{e.stopPropagation();mark(k);closeHint();setTimeout(tick,50)};position();
}
function position(){if(!cur)return;const rc=cur.t.getBoundingClientRect(),w=cur.w,bw=Math.min(window.innerWidth-24,330);w.style.width=bw+'px';
  if(rc.width===0||rc.bottom<0||rc.top>window.innerHeight){w.style.visibility='hidden';return}w.style.visibility='';
  const up=cur.place==='above'||(cur.place!=='below'&&rc.top>window.innerHeight*0.45);
  let left=Math.max(12,Math.min(window.innerWidth-bw-12,rc.left+rc.width/2-bw/2));w.style.left=left+'px';
  w.classList.toggle('up',up);w.classList.toggle('dn',!up);
  if(up){w.style.top='';w.style.bottom=(window.innerHeight-rc.top+12)+'px'}else{w.style.bottom='';w.style.top=(rc.bottom+12)+'px'}
  w.querySelector('.tarr').style.left=Math.max(14,Math.min(bw-30,rc.left+rc.width/2-left-8))+'px'}
const vis=t=>t&&!t.hidden&&t.offsetParent!==null&&t.getBoundingClientRect().width>0;
function want(){ // which hint should show right now (only one)
  if(document.querySelector('.tur2,.mjwrap,.chbigwrap')||[...document.querySelectorAll('.sheetwrap,#lvSheet')].some(x=>!x.hidden))return null;
  const game=$('game');
  if(game&&!game.hidden){
    const ov=$('over');if(ov&&!ov.hidden)return null;
    const drawer=D.amDrawer&&D.amDrawer();
    if(!drawer){const g=$('ginp');if(!seen('guess')&&vis(g)&&!g.disabled)return ['guess',g,tx('Type your guess here','اكتب تخمينك هني'),tx('Exact word = auto win +20 bonus!','الكلمة بالضبط = فوز على طول +٢٠ بونص!'),'above']}
    else{const p=[...document.querySelectorAll('#pops button,#glist button')].filter(vis).pop();
      if(!seen('close')&&p)return ['close',p,tx('Close guess? Double-tap it to give the point','تخمين قريب؟ اضغط عليه مرتين وعطه النقطة'),'','above'];
      const wb=$('wordbox');if(!seen('word')&&seen('close')&&vis(wb))return ['word',wb,tx('Tap the word to Skip or Block it','اضغط الكلمة عشان تتخطاها أو تحظرها'),'','below']}
    return null}
  const pr=$('prPg2');
  if(pr&&!pr.hidden&&[...document.querySelectorAll('.mjpage')].filter(p=>!p.hidden).pop()===pr){
    const sw=pr.querySelector('.prsw .swi');if(!seen('show')&&vis(sw))return ['show',sw,tx('🖼️ Showroom = paintings you own\n⭐ Favorites = paintings you love (for your eyes only)','🖼️ المعرض = اللوحات اللي تملكها\n⭐ المفضلة = اللوحات اللي تحبها (لعيونك بس)'),'','below'];
    const wl=pr.querySelector('.mywal');if(!seen('coins')&&seen('show')&&vis(wl))return ['coins',wl,tx('🔒 Only you can see your coins & supplies.','🔒 بس إنت تشوف عملاتك وأدواتك.'),'','below']}
  return null}
function tick(){if(!D.me||D.isAdmin||H===null){closeHint();return}const w=want();if(!w){closeHint();return}showHint(...w)}
// the hint goes away when you do the thing
document.addEventListener('keydown',e=>{if(cur&&cur.k==='guess'&&e.key==='Enter'&&document.activeElement===$('ginp')){mark('guess');closeHint()}},true);
document.addEventListener('click',e=>{if(!cur)return;if(cur.k==='guess'&&e.target.closest('#gsend,#guessDock button')){mark('guess');closeHint()}
  else if(cur.k==='close'&&e.target.closest('#pops button,#glist button')&&e.detail>=2){mark('close');closeHint()}
  else if(cur.k==='word'&&e.target.closest('#wordbox')){mark('word');closeHint()}},true);
document.addEventListener('dblclick',e=>{if(cur&&cur.k==='close'&&e.target.closest('#pops button,#glist button')){mark('close');closeHint()}},true);
let off=null,who='';
setInterval(()=>{if((D.me||'')!==who){who=D.me||'';H=null;if(off){off();off=null}closeHint();
  if(D.me)off=onValue(r(`users/${D.me}/hints`),s=>{H=s.val()||{};if(H.tour)try{localStorage.setItem('dg_tour','1')}catch(e){}},()=>{H={}})}tick()},700);
window.addEventListener('resize',position);document.addEventListener('scroll',position,true);

const css=document.createElement('style');css.textContent=`
.tur2{position:fixed;inset:0;z-index:9500}.tur2 .tdim{position:absolute;inset:0}
.tring{position:absolute;border-radius:28px;box-shadow:0 0 0 4px #ffd60a,0 0 22px 6px #ffd60a88,0 0 0 9999px rgba(20,16,40,.62);pointer-events:none}
.tbub{position:absolute;left:14px;right:14px;background:#fff;border-radius:24px;padding:14px 16px;box-shadow:0 10px 30px #0004;color:#1d1b2e}
.tbub .tarr,.thint .tarr{position:absolute;width:0;height:0;border:14px solid transparent}.tbub.dn .tarr{top:-26px;border-bottom-color:#fff}.tbub.up .tarr{bottom:-26px;border-top-color:#fff}
.thd{display:flex;justify-content:space-between;align-items:center}.thd small{color:#8a86a3;font-weight:800}.tdots{display:flex;gap:5px}.tdots i{width:8px;height:8px;border-radius:5px;background:#d8d5e6}.tdots i.on{width:22px;background:#3b5bfd}
.tbub>b{display:block;font-size:22px;margin:4px 0}.tbub p{margin:0 0 10px;font-weight:700;color:#4a4663;line-height:1.4}
.tbt{display:flex;justify-content:space-between;align-items:center}.tbt button{border:0;background:none;font-weight:900;color:#8a86a3;font-size:16px}.tbt .go{background:#3b5bfd;color:#fff;border-radius:16px;padding:12px 20px;font-size:17px}
.tglow{outline:4px solid #ffd60a!important;outline-offset:3px;box-shadow:0 0 18px 4px #ffd60a99!important;border-radius:18px}
.thint{position:fixed;z-index:9400;background:#25213b;color:#fff;border-radius:20px;padding:12px 14px;box-shadow:0 8px 24px #0005;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.thint b{font-size:16px;line-height:1.35}.thint .tlines{display:flex;flex-direction:column;gap:6px}.thint .tlines b{display:block;background:#ffffff14;border-radius:10px;padding:6px 10px}.thint small{color:#c9c5e6;font-weight:700}.thint button{border:0;background:#ffd60a;color:#2a2000;font-weight:900;border-radius:12px;padding:6px 14px;margin-top:4px}
.thint.up .tarr{bottom:-24px;border-top-color:#25213b}.thint.dn .tarr{top:-24px;border-bottom-color:#25213b}
`;document.head.appendChild(css);
export function init(){}
