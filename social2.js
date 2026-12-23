/* Express your art 2.0 · Feed, Alerts page, Friends & chat
   (Feed - new idea / small posts / for sale or not; Alerts page - all kinds - example 1; Friends and chat - idea) */
const X=window.DGX,D=X.D;
const {tx,popup,page,closeMj}=X;
const {esc,r,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,startAt,endAt,serverTimestamp,$}=D;
const fmt=n=>Number(n||0).toLocaleString('en-US');
const C=()=>D.COIN;
const ago=ts=>{const m=Math.max(0,Math.floor((D.now()-(+ts||D.now()))/6e4));if(m<1)return tx('now','الحين');if(m<60)return m+(D.ui==='ar'?' د':' min');const h=Math.floor(m/60);if(h<24)return h+(D.ui==='ar'?' س':' h');const d=Math.floor(h/24);return d===1?tx('Yesterday','أمس'):d+(D.ui==='ar'?' أيام':' days ago')};
const av=(id,n)=>`<span class="s2av">${D.avFor(id,n||D.nameOf(id))}</span>`;

const css=document.createElement('style');css.textContent=`
.s2pg{background:#f4f3fa!important}.s2pg>.scr>.mjhead{display:none!important}.s2pg>.scr{padding:10px 14px calc(96px + env(safe-area-inset-bottom))!important}
.s2hd{display:flex;align-items:center;gap:10px;margin:4px 2px 12px}.s2hd h1{margin:0;font-size:28px;font-weight:900;color:#1d1b2e;flex:1}
.s2hd.c h1{text-align:center}.s2back{width:40px;height:40px;border-radius:50%;border:0;background:#efeef6;font-size:20px;flex:none}
.s2link{border:0;background:none;color:#3b5bfd;font-weight:800;font-size:15px}
.s2av{display:inline-grid;flex:none;width:46px;height:46px}.s2av>*{width:46px!important;height:46px!important;border-radius:50%;font-size:22px}
.s2tabs{display:grid;grid-template-columns:1fr 1fr;background:#efeef6;border-radius:18px;padding:4px;margin-bottom:12px}
.s2tabs button{border:0;background:none;border-radius:14px;padding:11px;font-weight:900;font-size:17px;color:#6a6688}.s2tabs button.on{background:#fff;color:#3b5bfd;box-shadow:0 2px 6px rgba(40,30,90,.08)}
.fdlist{display:flex;flex-direction:column;gap:10px}
.fdbig{background:#fff;border-radius:24px;padding:12px;box-shadow:0 3px 14px rgba(40,30,90,.06)}
.fdtop{display:flex;align-items:center;gap:10px}.fdtop .tx{flex:1;min-width:0}.fdtop b{display:block;font-size:17px;color:#1d1b2e;cursor:pointer}.fdtop small{color:#8a86a3;font-weight:700}.fdtm{color:#8a86a3;font-weight:700;font-size:14px;white-space:nowrap}
.fdart{display:flex;justify-content:center;margin:12px 0 8px;cursor:pointer}.fdart .pframe{width:min(64vw,260px)!important;height:min(64vw,260px)!important}
.fdnm{text-align:center;font-size:20px;font-weight:900;color:#1d1b2e}.fdnm span{color:#8a86a3;font-weight:700;font-size:16px}
.fdtag{display:flex;justify-content:center;margin:4px 0}.fdtag>span{border-radius:99px;padding:3px 12px;font-weight:800;font-size:15px;display:inline-flex;align-items:center;gap:4px}.fdtag .g{background:#e6f6ec;color:#1f9d55}.fdtag .n{background:#efeef6;color:#6a6688}
.fdbtns{display:flex;gap:6px;margin-top:8px}.fdbtns button{flex:1;min-width:0}.fdbtns .buy{flex:1.7}
.fdbtns button{border:0;border-radius:14px;background:#efeef6;padding:10px 4px;font-weight:900;font-size:14px;color:#1d1b2e;display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap}
.fdbtns .lk{color:#e0283c}.fdbtns .buy{background:#2ecc71;color:#fff}.fdbtns .buy .coin,.fdtag .coin{width:15px;height:15px}
.fdsm{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:10px 14px;box-shadow:0 3px 14px rgba(40,30,90,.05);cursor:pointer}
.fdsm .tx{flex:1;min-width:0}.fdsm b{font-size:16px;color:#1d1b2e}.fdsm small{display:block;color:#8a86a3;font-weight:700}
.kw-gold{color:#b8860b}.kw-blue{color:#3b5bfd}.kw-pur{color:#7b5cff}
.s2empty{text-align:center;color:#8a86a3;font-weight:700;margin-top:40px}
/* new player card */
.fdnew{background:linear-gradient(120deg,#eef3ff,#f6eeff);border:2px solid #cfd8ff;border-radius:24px;padding:14px;box-shadow:0 3px 14px rgba(40,30,90,.05)}
.fdnew .r1{display:flex;align-items:center;gap:12px;cursor:pointer}.fdnew .r1>.s2av,.fdnew .r1>.s2av>*{width:52px!important;height:52px!important;flex:none}.fdnew .tx{flex:1;min-width:0;color:#1d1b2e;overflow-wrap:anywhere}.fdnew b{font-size:17px;color:#1d1b2e}.fdnew small{display:block;color:#8a86a3;font-weight:700}
.fdnew .bb{display:flex;gap:8px;margin-top:12px}.fdnew .bb button{flex:1;min-width:0;border:0;border-radius:14px;padding:11px 4px;font-weight:900;font-size:14.5px;background:#fff;color:#1d1b2e;box-shadow:0 1px 4px #0001;white-space:nowrap}
.fdnew .bb .f{background:#3b5bfd;color:#fff}.fdnew .bb .f.on{background:#e6f6ec;color:#1f9d55;opacity:1}
/* alerts */
.alrow1{display:flex;gap:6px;overflow-x:auto;margin-bottom:12px;scrollbar-width:none}.alrow1::-webkit-scrollbar{display:none}
.alrow1 button{flex:none;border:0;border-radius:99px;padding:8px 14px;font-weight:900;background:#efeef6;color:#55516e;display:flex;align-items:center;gap:6px}.alrow1 button.on{background:#1d1b2e;color:#fff}
.alrow1 i{font-style:normal;background:#ef3b4b;color:#fff;border-radius:99px;min-width:18px;padding:0 6px;font-size:12px}
.alsec{color:#8a86a3;font-weight:900;letter-spacing:1px;font-size:13px;margin:14px 4px 8px}
.alc{position:relative;display:flex;gap:10px;background:#fff;border-radius:22px;padding:12px;box-shadow:0 3px 14px rgba(40,30,90,.05);margin-bottom:10px;cursor:pointer}
.alc.new{background:#eef3ff}.alc.new::before{content:'';position:absolute;left:4px;top:50%;width:7px;height:7px;border-radius:50%;background:#3b5bfd}
.alc .alav{position:relative;flex:none;width:46px;height:46px}.alc .alav>.s2av{width:46px;height:46px}.alc .alic{position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:12px;box-shadow:0 1px 4px #0002}
.alc .alb{flex:1;min-width:0}.alc .alt{font-size:15.5px;color:#1d1b2e;line-height:1.3}.alc .alt b{font-weight:900}.alc .alt .pw{color:#7b5cff;font-weight:900}.alc .alt .am{color:#1f9d55;font-weight:900}
.alc .alt .coin,.alc small .coin{width:14px;height:14px}
.alc small{display:block;color:#8a86a3;font-size:13.5px;margin-top:2px}
.alc .alth{flex:none;width:58px;height:58px}.alc .alth .pframe{width:58px!important;height:58px!important}
.albt{display:flex;gap:6px;margin-top:8px}.albt button{border:0;border-radius:12px;padding:7px 10px;font-weight:900;font-size:14px;white-space:nowrap}
.albt .g{background:#1f9d55;color:#fff}.albt .y{background:#fdf0cf;color:#8a5a00}.albt .r{background:#fde8ea;color:#e0283c}.albt .b{background:#3b5bfd;color:#fff}.albt .n{background:#efeef6;color:#55516e}
.allab{display:inline-block;margin-top:6px;border-radius:99px;padding:2px 10px;font-weight:800;font-size:13px;background:#efeef6;color:#55516e}
/* friends & chat */
.fcsearch{width:100%;box-sizing:border-box;border:0;background:#ebeaf4;border-radius:18px;padding:14px 16px;font-size:16px;margin-bottom:12px}
.fcsec{display:flex;justify-content:space-between;align-items:center;color:#6a6688;font-weight:900;letter-spacing:.5px;font-size:14px;margin:6px 2px 8px}
.fcon{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.fcon::-webkit-scrollbar{display:none}
.fcon button{flex:none;width:66px;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:0}
.fcon .ring{position:relative;width:56px;height:56px;border-radius:50%;box-shadow:0 0 0 3px #2ecc71;display:grid;place-items:center}.fcon .ring>.s2av,.fcon .ring>.s2av>*{width:56px!important;height:56px!important}
.fcon .gd{position:absolute;right:-1px;bottom:-1px;width:14px;height:14px;border-radius:50%;background:#2ecc71;border:2px solid #fff}
.fcon b{font-size:13px;color:#1d1b2e;max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fcon small{color:#1f9d55;font-weight:800;font-size:12px}
.fcchat{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:12px;margin-bottom:8px;box-shadow:0 3px 14px rgba(40,30,90,.05);cursor:pointer}
.fcchat .s2av{position:relative}.fcchat .s2av>.gd{position:absolute;right:0;bottom:0;width:12px!important;height:12px!important;border-radius:50%;background:#2ecc71;border:2px solid #fff}
.fcchat .tx{flex:1;min-width:0}.fcchat b{display:block;font-size:17px}.fcchat .last{display:block;color:#55516e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fcchat .last.ur{color:#1d1b2e;font-weight:700}
.fcchat .rt{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.fcchat .rt small{color:#b6b2cb}.fcchat .rt i{font-style:normal;background:#3b5bfd;color:#fff;border-radius:99px;min-width:20px;text-align:center;font-size:13px;font-weight:900;padding:1px 6px}
.fcres{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}
.fcrow{display:flex;align-items:center;gap:12px;background:#fff;border-radius:18px;padding:10px 12px}.fcrow .tx{flex:1;min-width:0;cursor:pointer}.fcrow b{display:block;color:#7b5cff;font-size:17px}.fcrow small{color:#8a86a3}
.fcrow button{border:0;border-radius:12px;padding:8px 12px;font-weight:900}.fcrow .fb{background:#3b5bfd;color:#fff}.fcrow .fg{background:#efeef6;color:#55516e}
.fcsheet{display:flex;flex-direction:column;gap:10px;text-align:start}.fcsheet .who{display:flex;align-items:center;gap:12px}.fcsheet .who .s2av,.fcsheet .who .s2av>*{width:64px!important;height:64px!important}
.fcsheet .who b{display:block;font-size:22px}.fcsheet .who small{color:#1f9d55;font-weight:800}
.fcsheet button{border:0;border-radius:18px;padding:14px;font-weight:900;font-size:17px;background:#efeef6;color:#1d1b2e}.fcsheet .inv{background:#3b5bfd;color:#fff}
`;document.head.appendChild(css);
const hd=(title,back,extra)=>`<div class="s2hd${back?'':' c'}">${back?`<button class="s2back" data-s2back aria-label="${esc(tx('Back','رجوع'))}">‹</button>`:''}<h1>${title}</h1>${extra||''}</div>`;
function wireBack(el,id){const b=el.querySelector('[data-s2back]');if(b)b.onclick=()=>{const bk=el.querySelector('[data-mjback]');if(bk)bk.click();else closeMj(id)}}

/* =================== FEED =================== */
X.feedPost=function(o){if(!D.me||D.isAdmin&&o.t!=='wall')return;try{push(r('feed'),{...o,by:D.me,u:o.u||D.me,n:String(o.n||(D.acct&&D.acct.name)||'').slice(0,20),at:serverTimestamp()}).catch(()=>{})}catch(e){}};
let fdTab='gen',FEED=[],feedOff=null,fdSig='';
function cleanOld(){ // posts disappear after 7 days (the first phone to see an old one deletes it)
  const cut=D.now()-7*864e5;get(query(r('feed'),orderByChild('at'),D.endAt(cut),D.limitToFirst(20))).then(s=>{s.forEach(c=>{const v=c.val();if(v&&(+v.at||0)<cut)remove(r('feed/'+c.key)).catch(()=>{})})}).catch(()=>{});
}
async function openFeed(tab){
  if(tab)fdTab=tab;fdSig=''; // a fresh page is always drawn, also when nothing changed since last time (it used to stay on "…")
  const el=page('feedPg','📰 '+tx('Feed','الأخبار'),`${hd('📰 '+esc(tx('Feed','الأخبار')))}<div class="s2tabs"><button data-ft="gen" class="${fdTab==='gen'?'on':''}">🌍 ${esc(tx('General','عام'))}</button><button data-ft="fol" class="${fdTab==='fol'?'on':''}">👥 ${esc(tx('Following','أتابعهم'))}</button></div><div class="fdlist" data-fd><p class="s2empty">…</p></div>`);
  el.classList.add('s2pg');
  el.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>openFeed(b.dataset.ft));
  if(!feedOff){feedOff=onValue(query(r('feed'),orderByChild('at'),startAt(D.now()-7*864e5),limitToLast(80)),s=>{const L=[];s.forEach(c=>{const v=c.val();if(v)L.push({k:c.key,...v})});FEED=L.sort((a,b)=>(+b.at||0)-(+a.at||0));const p=$('feedPg');if(p&&!p.hidden)drawFeed()},()=>{});cleanOld()}
  drawFeed();
}
X.openFeed=openFeed;
async function drawFeed(){
  const el=$('feedPg');if(!el)return;const box=el.querySelector('[data-fd]');
  const fol=X.following?X.following():{},bl=D.myBlocks||{};
  const cut=D.now()-7*864e5,L=FEED.filter(x=>!bl[x.u]&&(+x.at||0)>cut&&(fdTab==='gen'||fol[x.u]));
  await Promise.all(L.filter(x=>x.pid&&D.okPid(x.pid)).map(x=>X.loadP(x.pid)));
  const sig=JSON.stringify([fdTab,L.map(x=>x.t==='new'?[x.k,!!fol[x.u]]:x.k),L.map(x=>{const p=x.pid&&X.PC[x.pid];return p?[p.likes,p.price,p.own,Object.keys(p.comments||{}).length]:0})]);if(sig===fdSig&&box.querySelector('.fdbig,.fdsm,.fdnew,.s2empty:not(:empty)'))return;fdSig=sig;
  const nm=(u,n)=>`<b data-prof="${esc(u)}" data-pn="${esc(n)}">${esc(D.n15(n))}</b>`;
  const rows=L.map(x=>{
    const p=x.pid?X.PC[x.pid]:null,w=x.w||(p&&p.word)||tx('Untitled','بدون اسم');
    if(x.t==='paint'){if(!p||p.st==='x')return '';const mine=(X.ownOf(p))===D.me,sale=p.price>0,tot=sale?X.totalOf(p):0,f=X.FR?X.FR(p.fr):null,lk=p.likers&&p.likers[D.me],nc=Object.keys(p.comments||{}).length;
      return `<div class="fdbig"><div class="fdtop">${av(x.u,x.n)}<div class="tx">${nm(x.u,x.n)}<small>${esc(tx('hung a new painting in their Showroom','علّق لوحة جديدة في معرضه'))}</small></div><span class="fdtm">${esc(ago(x.at))}</span></div>
        <div class="fdart" data-open="${esc(x.pid)}">${X.framed(p)}</div><div class="fdnm">${esc(w)}${f?` <span>· ${esc(X.frameName(f))} ${esc(tx('frame','برواز'))}</span>`:''}</div>
        <div class="fdtag">${sale?`<span class="g">🏷️ ${esc(tx('For sale','للبيع'))} · ${C()} ${fmt(tot)}</span>`:`<span class="n">${esc(tx('Not for sale','مو للبيع'))}</span>`}</div>
        <div class="fdbtns"><button class="lk" data-flike="${esc(x.pid)}">${lk?'❤️':'🤍'} ${p.likes|0}</button><button data-open="${esc(x.pid)}">💬 ${nc}</button>${mine||D.isAdmin?'':sale?`<button class="buy" data-fbuy="${esc(x.pid)}">🛒 ${esc(tx('Buy','اشترِ'))} ${C()} ${fmt(tot)}</button><button data-foff="${esc(x.pid)}">🤝 ${esc(tx('Offer','عرض'))}</button>`:`<button data-foff="${esc(x.pid)}">🤝 ${esc(tx('Make offer','قدّم عرض'))}</button>`}</div></div>`}
    if(x.t==='new'){const me=x.u===D.me,f=!!fol[x.u],pr=`data-prof="${esc(x.u)}" data-pn="${esc(x.n)}"`;
      return `<div class="fdnew"><div class="r1" ${pr}>${av(x.u,x.n)}<div class="tx"><b>${esc(D.n15(x.n))}</b> ${esc(tx('just joined the game!','انضم للعبة!'))} 👋<small>${esc(ago(x.at))}</small></div></div>${me?'':`<div class="bb"><button ${pr}>👤 ${esc(tx('Profile','الملف'))}</button><button class="f${f?' on':''}" ${f?'disabled':`data-nfol="${esc(x.u)}" data-n="${esc(x.n)}"`}>${f?'✓ '+esc(tx('Following','تتابعه')):'+ '+esc(tx('Follow','تابع'))}</button><button data-nmsg="${esc(x.u)}" data-n="${esc(x.n)}">💬 ${esc(tx('Message','راسله'))}</button></div>`}</div>`}
    let t='';
    if(x.t==='win')t=`${nm(x.u,x.n)} ${esc(tx('won a game with','فاز بلعبة بـ'))} <b>${fmt(x.a)} ${esc(tx('pts','نقطة'))}</b> 🏆`;
    else if(x.t==='sold')t=`${nm(x.u,x.n)} ${esc(tx('sold','باع'))} <b>"${esc(w)}"</b> ${esc(tx('to','على'))} <b>${esc(D.n15(x.to||''))}</b> 🤝`;
    else if(x.t==='mp')t=`<b>${esc(D.n15(x.n))}${esc(tx("'s painting became a",' صارت لوحته'))}</b> <b class="kw-gold">${esc(tx('Masterpiece','تحفة'))}</b> ✨`;
    else if(x.t==='lvl')t=`${nm(x.u,x.n)} ${esc(tx('reached','وصل'))} <b class="kw-blue">${esc(tx('level','مستوى'))} ${x.lvl|0}</b> 🎉`;
    else if(x.t==='wall')t=`<b>${esc(D.n15(x.n))}${esc(tx("'s",''))} "${esc(w)}"</b> ${esc(tx('is on the','صارت على'))} <b class="kw-gold">${esc(tx("Admin's wall",'جدار الأدمن'))}</b> ⭐`;
    else if(x.t==='cnew')t=`🔥 <b>${esc(tx('New daily challenge','تحدي يومي جديد'))}</b> · ${esc(x.w||'')} · <span class="kw-blue">${esc(tx('Tap to join','اضغط وادخل'))}</span>`;
    else if(x.t==='cend')t=`🏆 <b>"${esc(w)}"</b> ${esc(tx('is over!','خلص!'))} ${esc(x.to||'')} · <span class="kw-blue">${esc(tx('Tap to see','اضغط وشوف'))}</span>`;
    else if(x.t==='cjoin'){if(fdTab!=='fol')return '';t=`${nm(x.u,x.n)} ${esc(tx("joined today's challenge",'دخل تحدي اليوم'))} 🔥 · <span class="kw-blue">${esc(tx('tap to vote','اضغط وصوّت'))}</span>`}
    else if(x.t==='chal')t=`${nm(x.u,x.n)} ${esc(tx('won the Daily challenge','فاز بالتحدي اليومي'))} <b>"${esc(w)}"</b> 🏆`;
    else return '';
    if(['cnew','cend','cjoin','chal'].includes(x.t))return `<div class="fdsm" data-chopen="1">${x.t==='cnew'||x.t==='cend'?'<span class="s2av" style="display:grid;place-items:center;background:#ffe9d6;border-radius:50%;font-size:24px">🔥</span>':av(x.u,x.n)}<div class="tx">${t}<small>${esc(ago(x.at))}</small></div></div>`;
    return `<div class="fdsm" ${x.pid?`data-open="${esc(x.pid)}"`:`data-prof="${esc(x.u)}" data-pn="${esc(x.n)}"`}>${av(x.u,x.n)}<div class="tx">${t}<small>${esc(ago(x.at))}</small></div></div>`;
  }).join('');
  box.innerHTML=rows||`<p class="s2empty">${esc(fdTab==='fol'?tx('Nothing from people you follow this week yet.','ما في شي من اللي تتابعهم هالأسبوع.'):tx('Nothing here this week yet. Hang a painting!','ما في شي هالأسبوع. علّق لوحة!'))}</p>`;
  box.querySelectorAll('[data-prof]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();D.openProfile(b.dataset.prof,b.dataset.pn)}));
  box.querySelectorAll('[data-chopen]').forEach(b=>b.addEventListener('click',e=>{if(e.target.closest('[data-prof]'))return;X.openChallenge&&X.openChallenge()}));
  box.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',e=>{if(e.target.closest('[data-prof]'))return;X.openPainting(b.dataset.open)}));
  box.querySelectorAll('[data-nfol]').forEach(b=>b.onclick=async()=>{b.disabled=true;await X.follow(b.dataset.nfol,b.dataset.n);fdSig='';drawFeed()});
  box.querySelectorAll('[data-nmsg]').forEach(b=>b.onclick=()=>openChat(b.dataset.nmsg,b.dataset.n));
  const P=pid=>{const p=X.PC[pid];return p?{...p,pid}:null};
  box.querySelectorAll('[data-flike]').forEach(b=>b.onclick=e=>{e.stopPropagation();const p=P(b.dataset.flike);if(p)X.likeIt(p).then(()=>{fdSig='';drawFeed()})});
  box.querySelectorAll('[data-fbuy]').forEach(b=>b.onclick=e=>{e.stopPropagation();const p=P(b.dataset.fbuy);if(p)X.buyIt(p)});
  box.querySelectorAll('[data-foff]').forEach(b=>b.onclick=e=>{e.stopPropagation();const p=P(b.dataset.foff);if(p)X.makeOffer(p)});
}
// the Feed follows likes, prices and new posts live while it's open
setInterval(()=>{const p=$('feedPg');if(p&&!p.hidden)drawFeed()},2000);

/* =================== ALERTS =================== */
const KIND={offer:'off',bid:'off',counter:'off',outbid:'off',sold:'off',sale:'off',won:'off',declined:'off',ended:'off',coll:'off',bidno:'off',
  like:'soc',comment:'soc',reply:'soc',follow:'soc',gift:'soc',hang:'game',mp:'game',excl:'game',ann:'game',forged:'game',chal:'game',chal1h:'game',chalchg:'game',feedrm:'soc',crep:'soc'};
const ICON={offer:'🤝',bid:'🤝',counter:'↔️',outbid:'⬆️',sold:'💸',sale:'💸',won:'✅',declined:'✕',ended:'⌛',coll:'🏛️',bidno:'✕',like:'❤️',comment:'💬',reply:'↩️',crep:'↩️',follow:'➕',hang:'⭐',mp:'👑',excl:'🎁',ann:'📣',gift:'🎁',forged:'🥷',chal:'🏆',chal1h:'⏳'};
let alTab='all',alPrevSeen=0;
function alItems(){
  const N=D.notifs||{},bl=D.myBlocks||{},out=[],likes={};
  for(const [k,x] of Object.entries(N)){if(k==='_loaded'||!x||!x.type||bl[x.from])continue;
    if(x.type==='ann'&&D.now()-(+x.at||0)>30*864e5)continue;
    if(x.type==='like'&&x.pid){const g=likes[x.pid]=likes[x.pid]||{type:'like',pid:x.pid,word:x.word,list:[],at:0,k};g.list.push(x);if((+x.at||0)>g.at){g.at=+x.at||0;g.from=x.from;g.fromName=x.fromName;g.k=k}continue}
    out.push({...x,k,at:+x.at||0})}
  for(const g of Object.values(likes))out.push(g);
  return out.sort((a,b)=>b.at-a.at);
}
// everything up to the newest alert counts as seen (also if the phone's clock is a little behind the server)
function markAlerts(){let t=D.now();for(const [k,x] of Object.entries(D.notifs||{}))if(k!=='_loaded'&&x&&+x.at>t)t=+x.at;try{localStorage.setItem('dg_nseen_'+D.me,String(t))}catch(e){}D.renderBell&&D.renderBell();X.offSeen&&X.offSeen()}
const alOnTop=()=>{const p=$('alertsPg');if(!p||p.hidden||document.hidden)return false;const v=[...document.querySelectorAll('.mjpage,section.page')].filter(x=>!x.hidden);return v[v.length-1]===p};
const alNew=()=>{const t=D.seenAt?D.seenAt():0;return Object.entries(D.notifs||{}).some(([k,x])=>k!=='_loaded'&&x&&+x.at>t)};
function openAlerts(){
  alPrevSeen=D.seenAt?D.seenAt():0;
  markAlerts();
  drawAlerts(true);
}
X.openAlerts=openAlerts;
async function drawAlerts(first){
  const items=alItems(),unread=x=>x.at>alPrevSeen;
  const cnt=k=>items.filter(x=>unread(x)&&(k==='all'||KIND[x.type]===k)).length;
  const tabs=[['all',tx('All','الكل')],['off','🤝 '+tx('Offers','العروض')],['soc','💬 '+tx('Social','اجتماعي')],['game','🎮 '+tx('Game','اللعبة')]];
  const L=items.filter(x=>alTab==='all'||KIND[x.type]===alTab);
  // the newest unread announcement stays pinned on top
  const ann=L.find(x=>x.type==='ann'&&unread(x));const L2=ann?[ann,...L.filter(x=>x!==ann)]:L;
  await Promise.all(L2.filter(x=>x.pid&&D.okPid(x.pid)).map(x=>X.loadP(x.pid)));
  const today=new Date();today.setHours(0,0,0,0);
  let h=hd('🔔 '+esc(tx('Alerts','التنبيهات')),false,`<button class="s2link" data-alall>${esc(tx('Mark all read','قرأت الكل'))}</button>`)+
    `<div class="alrow1">${tabs.map(([k,n])=>{const c=cnt(k);return `<button data-alt="${k}" class="${alTab===k?'on':''}">${esc(n)}${c?`<i>${c}</i>`:''}</button>`}).join('')}</div>`;
  let sec='';
  for(const x of L2){const s=x===ann||x.at>=today.getTime()?'t':'e';if(s!==sec){sec=s;h+=`<div class="alsec">${esc(s==='t'?tx('TODAY','اليوم'):tx('EARLIER','قبل'))}</div>`}h+=alRow(x,unread(x))}
  if(!L2.length)h+=`<p class="s2empty">${esc(tx('No alerts yet.','ما في تنبيهات للحين.'))}</p>`;
  const el=page('alertsPg','🔔 '+tx('Alerts','التنبيهات'),h);el.classList.add('s2pg');
  el.querySelectorAll('[data-alt]').forEach(b=>b.onclick=()=>{alTab=b.dataset.alt;drawAlerts()});
  el.querySelector('[data-alall]').onclick=()=>{markAlerts();alPrevSeen=D.seenAt?D.seenAt():D.now();drawAlerts()};
  wireAlerts(el);liveButtons(el);
}
function alRow(x,isNew){
  const p=x.pid?X.PC[x.pid]:null,w=esc(x.word||(p&&p.word)||tx('your painting','لوحتك')),pw=`<span class="pw">${w}</span>`,n=`<b data-prof="${esc(x.from)}" data-pn="${esc(x.fromName||'')}">${esc(D.n15(x.fromName||'?'))}</b>`,a=`<span class="am">${C()} ${fmt(x.a)}</span>`;
  let t='',sub=esc(ago(x.at)),btn='';
  const days=Math.max(1,Math.ceil(((+x.at||D.now())+3*864e5-D.now())/864e5));
  switch(x.type){
    case 'offer':case 'bid':t=`${n} ${esc(tx('offered','عرض'))} ${a} ${esc(tx('for','على'))} ${pw}`;sub+=' · '+esc(tx(`ends in ${days} days`,`ينتهي بعد ${days} أيام`));btn=`<div class="albt" data-live="offer" data-pid="${esc(x.pid||'')}" data-u="${esc(x.from)}"></div>`;break;
    case 'counter':t=`${n} ${esc(tx('countered your offer:','رد على عرضك:'))} ${a} ${esc(tx('for','على'))} ${pw}`;btn=`<div class="albt" data-live="counter" data-pid="${esc(x.pid||'')}" data-a="${x.a|0}"></div>`;break;
    case 'sold':case 'sale':t=`${n} ${esc(tx('bought','اشترى'))} ${pw} ${esc(tx('for','بـ'))} ${a}`;if(x.a)sub+=` · ${esc(tx('you got','وصلك'))} ${C()} ${fmt(X.afterFee(x.a))} ${esc(tx('after the fee','بعد الرسوم'))}`;break;
    case 'outbid':t=`${esc(tx('Someone offered more than you on','أحد عرض أكثر منك على'))} ${pw}`;btn=`<div class="albt"><button class="b" data-raise="${esc(x.pid||'')}">${esc(tx('Raise my offer','زوّد عرضي'))}</button></div>`;break;
    case 'like':{const m=x.list.length-1;t=`${n}${m?` ${esc(tx('and','و'))} <b>${m} ${esc(m===1?tx('other','ثاني'):tx('others','آخرين'))}</b>`:''} ${esc(tx('liked','عجبتهم'))} ${pw}`;break}
    case 'comment':t=`${n} ${esc(tx('commented:','علّق:'))} “${esc(D.maskBad(x.text||''))}”`;break;
    case 'crep':t=(x.to?`${n} ${esc(tx('replied to','رد على'))} <b>${esc(D.n15(x.to))}</b>${esc(tx('',''))}: `:`${n} ${esc(tx('replied to your comment:','رد على تعليقك:'))} `)+`“${esc(D.maskBad(x.text||''))}”`;btn=`<div class="albt"><button class="b" data-thr="1">${esc(tx('Reply','رد'))}</button></div>`;break;
    case 'reply':t=`${n} ${esc(tx('replied to you:','رد عليك:'))} “${esc(D.maskBad(x.text||''))}”`;break;
    case 'follow':{const f=(X.following?X.following():{})[x.from];t=`${n} ${esc(tx('started following you','صار يتابعك'))}`;btn=`<div class="albt">${f?`<button class="n" disabled>${esc(tx('Following','أتابعه'))}</button>`:`<button class="b" data-fback="${esc(x.from)}" data-n="${esc(x.fromName||'')}">${esc(tx('Follow back','تابعه'))}</button>`}</div>`;break}
    case 'won':t=`${n} ${esc(tx('accepted your offer.','قبل عرضك.'))} ${pw} ${esc(tx('is yours!','صارت لك!'))}`;if(x.a)sub+=` · ${C()} ${fmt(x.a)} ${esc(tx('paid','دفعت'))}`;break;
    case 'declined':case 'bidno':t=`${n} ${esc(tx('declined your offer on','رفض عرضك على'))} ${pw}`;if(x.a)sub+=` · ${C()} ${fmt(x.a)} ${esc(tx('came back','رجعت'))}`;break;
    case 'ended':t=`${esc(tx('Your offer on','عرضك على'))} ${pw} ${esc(tx('ended after 3 days','انتهى بعد ٣ أيام'))}`;if(x.a)sub+=` · ${C()} ${fmt(x.a)} ${esc(tx('came back','رجعت'))}`;break;
    case 'coll':t=`${esc(tx('The',''))} <b>${esc(tx('Game Collection','مقتنيات اللعبة'))}</b> ${esc(tx('bought','اشترت'))} ${pw}`;if(x.a)sub+=` · ${C()} ${fmt(x.a)} ${esc(tx('added','انضافت'))}`;break;
    case 'hang':t=`<b>${esc(tx('Admin','الأدمن'))}</b> ${esc(tx('hung','علّق'))} ${pw} ${esc(tx("on the Admin's wall!",'على جدار الأدمن!'))}${x.gift?` 🎁 ${esc(x.gift)}`:''}`;break;
    case 'mp':t=`${pw} ${esc(tx('was named a','صارت'))} <b>${esc(tx('Masterpiece','تحفة'))}</b>`;break;
    case 'excl':t=`✨ <b>${esc(tx('One of a kind!','فريد من نوعه!'))}</b> ${esc(tx(`The ${x.word||''} avatar is yours only`,`أفتار ${x.word||''} لك بروحك`))}`;btn=`<div class="albt"><button class="b" data-wear="1">${esc(tx('Wear it','البسه'))}</button></div>`;break;
    case 'chal':{const md=['','🥇','🥈','🥉'][x.place|0];t=x.place?`${md} ${esc(tx(`You won ${['','1st','2nd','3rd'][x.place]} place in`,`فزت بالمركز ${['','الأول','الثاني','الثالث'][x.place]} في`))} <b>"${esc(x.word||'')}"</b>!`:`<b>"${esc(x.word||'')}"</b> ${esc(tx('results are in!','طلعت النتائج!'))}`;sub+=x.few?' · '+esc(tx('Not enough artists. Your canvas is back!','ما في رسامين كفاية. رجع لك الكانفس!')):x.place?` · +${C()} ${fmt(x.a)} · ${esc(tx('ribbon','وسام'))} · +${[0,150,75,30][x.place]} ${esc(tx('value','قيمة'))}`:' · '+esc(tx('tap to see','اضغط وشوف'));break}
    case 'chal1h':t=`⏳ <b>${esc(tx('1 hour left!','باقي ساعة!'))}</b> ${esc(tx(`Your challenge entry "${x.word||'Untitled'}" isn't sent yet.`,`رسمتك "${x.word||'بدون اسم'}" للتحدي ما انرسلت للحين.`))}`;break;
    case 'ann':t=`<b>${esc(tx('Admin','الأدمن'))}</b>: ${esc((D.ui==='ar'?x.textAr||x.text:x.text)||x.word||'')}`;break;
    default:t=`${n} ${esc(X.notifText?X.notifText(x):'')}`;
  }
  const self=['ended','mp','coll','excl','ann','hang','outbid','chal','chal1h'].includes(x.type),avh=x.type==='ann'||x.type==='hang'?`<span class="s2av" style="display:grid;place-items:center;background:#fff3c7;border-radius:50%;font-size:24px">${x.type==='ann'?'📣':'🛡️'}</span>`:self&&x.type!=='excl'?`<span class="s2av" style="display:grid;place-items:center;background:#efeef6;border-radius:50%;font-size:24px">${ICON[x.type]}</span>`:av(x.from,x.fromName);
  return `<div class="alc${isNew?' new':''}" ${x.type==='crep'?`data-tp="${esc(x.pid)}" data-ta="${esc(x.pa||'')}" data-tc="${esc(x.cid||'')}"`:''} ${x.type==='chal'||x.type==='chal1h'?'data-chal="1"':''} ${x.pid?`data-open="${esc(x.pid)}"`:x.from&&!self?`data-prof="${esc(x.from)}" data-pn="${esc(x.fromName||'')}"`:''}><span class="alav">${avh}<i class="alic">${ICON[x.type]||'🔔'}</i></span>
    <div class="alb"><div class="alt">${t}</div><small>${sub}</small>${btn}</div>${p?`<span class="alth">${X.framed(p)}</span>`:''}</div>`;
}
function wireAlerts(el){
  el.querySelectorAll('[data-thr]').forEach(b=>b.onclick=()=>{const c=b.closest('.alc');X.openThread(c.dataset.tp,c.dataset.ta,c.dataset.tc,true)});
  el.querySelectorAll('.alc').forEach(c=>c.addEventListener('click',e=>{if(e.target.closest('button'))return;if(c.dataset.tp&&!e.target.closest('[data-prof]')){X.openThread(c.dataset.tp,c.dataset.ta,c.dataset.tc);return}if(c.dataset.chal){X.openChallenge&&X.openChallenge();return}const pr=e.target.closest('[data-prof]');if(pr){D.openProfile(pr.dataset.prof,pr.dataset.pn);return}
    if(c.dataset.open)X.openPainting(c.dataset.open);else if(c.dataset.prof)D.openProfile(c.dataset.prof,c.dataset.pn)}));
  el.querySelectorAll('[data-raise]').forEach(b=>b.onclick=async()=>{const p=await X.loadP(b.dataset.raise,true);if(p)X.makeOffer({...p,pid:b.dataset.raise})});
  el.querySelectorAll('[data-fback]').forEach(b=>b.onclick=async()=>{b.disabled=true;await X.follow(b.dataset.fback,b.dataset.n);drawAlerts()});
  el.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{try{D.openProfile(D.me,D.acct.name);setTimeout(()=>X.openEdit&&X.openEdit(),300)}catch(e){}});
}
// offer and counter buttons turn into a live label once they're answered or end
async function liveButtons(el){
  for(const b of el.querySelectorAll('[data-live]')){const pid=b.dataset.pid;if(!D.okPid(pid))continue;
    const p=await X.loadP(pid,true);if(!p){b.innerHTML=`<span class="allab">${esc(tx('Gone','راحت'))}</span>`;continue}const P={...p,pid};
    if(b.dataset.live==='offer'){const u=b.dataset.u,bid=(await get(r(`bids/${pid}/${u}`)).catch(()=>null))?.val();
      const mine=X.ownOf(p)===D.me,dec=(+((p.dec||{})[u])||0)>(+(bid&&bid.at)||0),exp=bid&&(+bid.at||0)<D.now()-3*864e5;
      if(!mine)b.innerHTML=`<span class="allab">${esc(X.ownOf(p)===u?tx('Accepted','انقبل'):tx('Sold','انباعت'))}</span>`;
      else if(!bid||!bid.o||(bid.rd|0)!==(p.rd|0))b.innerHTML=`<span class="allab">${esc(tx('Ended','انتهى'))}</span>`;
      else if(dec)b.innerHTML=`<span class="allab">${esc(tx('Declined','انرفض'))}</span>`;
      else if(exp)b.innerHTML=`<span class="allab">⌛ ${esc(tx('Ended','انتهى'))}</span>`;
      else{b.innerHTML=`<button class="g" data-a="1">${esc(tx('Accept','اقبل'))}</button><button class="y" data-c="1">${esc(tx('Counter','رد بسعر'))}</button><button class="r" data-d="1">${esc(tx('Decline','ارفض'))}</button>`;
        b.querySelector('[data-a]').onclick=()=>X.acceptOffer(P,u);b.querySelector('[data-c]').onclick=()=>X.counterOffer(P,u);b.querySelector('[data-d]').onclick=async()=>{await X.declineOffer(P,u);drawAlerts()}}}
    else{const c=(p.ctr||{})[D.me],mine=(await get(r(`bids/${pid}/${D.me}`)).catch(()=>null))?.val();
      if(X.ownOf(p)===D.me)b.innerHTML=`<span class="allab">✅ ${esc(tx('Yours','لك'))}</span>`;
      else if(!c||!mine)b.innerHTML=`<span class="allab">${esc(tx('Ended','انتهى'))}</span>`;
      else{const sm=b.closest('.alb').querySelector('small');if(sm&&!sm.dataset.y){sm.dataset.y=1;sm.insertAdjacentHTML('beforeend',` · ${esc(tx('you offered','عرضت'))} ${C()} ${fmt(mine.a)}`)}
        b.innerHTML=`<button class="g" data-a="1">${esc(tx('Accept','اقبل'))} ${fmt(c.a)}</button><button class="r" data-d="1">${esc(tx('Decline','ارفض'))}</button>`;
        b.querySelector('[data-a]').onclick=()=>X.acceptCounter(P);b.querySelector('[data-d]').onclick=async()=>{await X.unbid(pid,true)}}}
  }
}
// new alerts arrive live while the page is open
let alSig='';setInterval(()=>{const p=$('alertsPg');if(!p||p.hidden)return;if(D.me&&alOnTop()&&alNew())markAlerts(); /* an alert that lands while you're reading Alerts is seen: the red number goes away */const s=Object.keys(D.notifs||{}).join(',');if(s!==alSig){const first=!alSig;alSig=s;if(!first)drawAlerts()}},800);

/* =================== FRIENDS & CHAT =================== */
let ONL={},onlOff=null;
function watchOnline(){if(onlOff)return;onlOff=onValue(r('online'),s=>{ONL=s.val()||{};const p=$('fcPg');if(p&&!p.hidden)drawFc()},()=>{})}
const status=u=>{const o=ONL[u];if(!o)return null;return o.act==='draw'?tx('drawing','يرسم'):o.room?tx('in a game','في لعبة'):tx('online','متصل')};
function openFriends(){watchOnline();drawFc(true)}
X.openFriends=openFriends;X.fcRedraw=()=>{const p=$('fcPg');if(p&&!p.hidden)drawFc()};
let fcQ='',fcRes=null;
function drawFc(first){
  const fol=X.following?X.following():{},bl=D.myBlocks||{};
  const on=Object.keys(fol).filter(u=>ONL[u]&&!bl[u]&&u!==D.me);
  const CH=D.chats||{},ids=Object.keys(CH).filter(c=>CH[c]&&D.okId(CH[c].with)&&(CH[c].at||CH[c].unread||CH[c].last)&&!bl[CH[c].with]).sort((a,b)=>(CH[b].at||0)-(CH[a].at||0));
  const last=x=>{const t=String(x.last||'');if(/^🖼️|\[post\]|^post:/.test(t))return t;return (x.me?tx('You: ','إنت: '):'')+D.maskBad(t)};
  const h=hd('💬 '+esc(tx('Friends & chat','الأصدقاء والشات')),true)+
    `<input class="fcsearch" data-fcq placeholder="🔍 ${esc(tx('Find players by name','دوّر لاعبين بالاسم'))}" value="${esc(fcQ)}"><div class="fcres" data-fcres></div>
    <div class="fcsec"><span>🟢 ${esc(tx('ONLINE NOW','متصلين الحين'))} · ${on.length}</span>${on.length>5?`<button class="s2link" data-fcall>${esc(tx('See all','الكل'))}</button>`:''}</div>
    <div class="fcon">${on.map(u=>`<button data-fco="${esc(u)}"><span class="ring">${av(u,fol[u].name)}<i class="gd"></i></span><b>${esc(D.n15(fol[u].name||D.nameOf(u)))}</b><small>${esc(status(u)||'')}</small>${X.joinPill?X.joinPill(u,ONL[u]):''}</button>`).join('')||`<p style="color:#8a86a3;font-weight:700;margin:4px">${esc(tx('Nobody you follow is online right now.','محد من اللي تتابعهم متصل الحين.'))}</p>`}</div>
    <div class="fcsec"><span>💬 ${esc(tx('CHATS','المحادثات'))}</span></div>
    ${ids.map(c=>{const x=CH[c],u=x.with,ur=x.unread|0;return `<div class="fcchat" data-dm="${esc(u)}" data-n="${esc(x.name||'')}"><span class="s2av">${D.avFor(u,x.name)}${ONL[u]?'<i class="gd"></i>':''}</span><div class="tx"><b>${esc(D.n15(x.name||'?'))}</b><span class="last${ur?' ur':''}">${esc(last(x))}</span></div><div class="rt"><small>${esc(ago(x.at))}</small>${ur?`<i>${ur}</i>`:''}</div></div>`}).join('')||`<p class="s2empty" style="margin-top:10px">${esc(tx('No chats yet. Tap someone to send a message!','ما في محادثات. اضغط على أحد وأرسل له رسالة!'))}</p>`}`;
  const el=page('fcPg','💬 '+tx('Friends & chat','الأصدقاء والشات'),h);el.classList.add('s2pg');wireBack(el,'fcPg');
  const q=el.querySelector('[data-fcq]');let t=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{fcQ=q.value.trim();search(el)},300)};if(fcQ)search(el);
  el.querySelectorAll('[data-fco]').forEach(b=>b.onclick=e=>{const u=b.dataset.fco,n=(fol[u]||{}).name;if(e.target.closest('[data-jn]')){X.joinTap(u,ONL[u],n);return}personSheet(u,n)});
  el.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>openChat(b.dataset.dm,b.dataset.n));
  const sa=el.querySelector('[data-fcall]');if(sa)sa.onclick=()=>{const L=el.querySelector('.fcon');L.style.flexWrap='wrap'};
  if(first)setTimeout(()=>{},0);
}
async function search(el){
  const box=el.querySelector('[data-fcres]'),v=fcQ.toLowerCase();if(v.length<2){box.innerHTML='';return}
  try{const s=await get(query(r('users'),orderByChild('lower'),startAt(v),endAt(v+'\uf8ff'),D.limitToFirst(10)));const fol=X.following?X.following():{},out=[];
    s.forEach(c=>{if(c.key!==D.me&&!(D.myBlocks||{})[c.key])out.push([c.key,c.val().name,c.val().xp])});
    box.innerHTML=out.map(([u,n,xp])=>`<div class="fcrow">${av(u,n)}<div class="tx" data-fcp="${esc(u)}" data-n="${esc(n)}"><b>${esc(D.n15(n))}</b><small>${esc(tx('Level','مستوى'))} ${D.levelOf(+xp||0)}</small></div>${fol[u]?`<button class="fg" disabled>${esc(tx('Following','أتابعه'))}</button>`:`<button class="fb" data-fcf="${esc(u)}" data-n="${esc(n)}">+ ${esc(tx('Follow','تابع'))}</button>`}</div>`).join('')||`<p style="color:#8a86a3;font-weight:700">${esc(tx('No players found.','ما لقيت لاعبين.'))}</p>`;
    box.querySelectorAll('[data-fcp]').forEach(b=>b.onclick=()=>personSheet(b.dataset.fcp,b.dataset.n));
    box.querySelectorAll('[data-fcf]').forEach(b=>b.onclick=async()=>{b.disabled=true;await X.follow(b.dataset.fcf,b.dataset.n);search(el)});
  }catch(e){D.wErr(e)}
}
async function personSheet(u,n){
  n=n||D.nameOf(u);let lv='';try{lv=D.levelOf(+(await get(r(`users/${u}/xp`))).val()||0)}catch(e){}
  const st=status(u);
  const {el,close}=popup(`<div class="fcsheet"><div class="who">${av(u,n)}<div><b>${esc(D.n15(n))}</b><small style="${st?'':'color:#8a86a3'}">${st?'🟢 '+esc(st[0].toUpperCase()+st.slice(1)):esc(tx('Offline','غير متصل'))}${lv?` · ${esc(tx('Level','مستوى'))} ${lv} · ${esc(D.titleOf(lv))}`:''}</small></div></div>
    ${X.joinPill?X.joinPill(u,ONL[u]).replace('jpill','jbig'):''}<button class="inv" data-inv>🎮 ${esc(tx('Invite to my game','ادعُه للعبتي'))}</button><button data-msg>💬 ${esc(tx('Message','رسالة'))}</button><button data-pr>👤 ${esc(tx('Open profile','افتح الملف'))}</button></div>`,[],{sheet:1,cls:'fcpop'});
  {const j=el.querySelector('[data-jn]');if(j)j.onclick=()=>{close();X.joinTap(u,ONL[u],n)}}
  el.querySelector('[data-msg]').onclick=()=>{close();openChat(u,n)};
  el.querySelector('[data-pr]').onclick=()=>{close();D.openProfile(u,n)};
  el.querySelector('[data-inv]').onclick=async()=>{close();await invite(u,n)};
}
async function invite(u,n){ // in a room: invite them there; not in one: make a room for you, then invite — always one tap
  if(!D.code){try{X.flReset&&X.flReset();document.querySelectorAll('.mjpage').forEach(p=>{if(!p.hidden){const b=p.querySelector('[data-mjback]');if(b)b.click()}});D.closePages&&D.closePages();$('create').click()}catch(e){}
    for(let i=0;i<40&&!D.code;i++)await new Promise(r2=>setTimeout(r2,150))}
  if(!D.code){D.toast(tx("Couldn't make a room. Try again.",'ما قدرت أسوي غرفة. جرّب مرة ثانية.'),true);return}
  try{await set(r(`invites/${u}/${D.code}`),{from:D.me,fromName:D.acct.name,code:D.code,at:serverTimestamp()});D.toast('🎮 '+tx('Invite sent to','انرسلت الدعوة لـ')+' '+D.n15(n))}catch(e){D.wErr(e)}
}
// "drawing" status for friends while you're in the drawing studio
new MutationObserver(()=>{if(!D.me||!D.connected)return;const on=!$('artPg').hidden;update(r('online/'+D.me),{act:on?'draw':null}).catch(()=>{})}).observe($('artPg'),{attributes:true,attributeFilter:['hidden']});
// live chats list
let fcSig='';setInterval(()=>{const p=$('fcPg');if(!p||p.hidden)return;const s=JSON.stringify(D.chats||{}).length+'|'+Object.keys(X.following?X.following():{}).length;if(s!==fcSig){const f=!fcSig;fcSig=s;if(!f&&document.activeElement!==p.querySelector('[data-fcq]'))drawFc()}},1000);

// the chat must open on top: hide the Friends or Feed page under it (it comes back when the chat closes)
function openChat(u,n){const fp=[$('fcPg'),$('feedPg')].find(p=>p&&!p.hidden);if(fp){fp.hidden=true;let seen=false,n=0;const t=setInterval(()=>{const dm=$('dmPg'),open=dm&&!dm.hidden;if(open)seen=true;if((seen&&!open)||(!seen&&++n>15)){clearInterval(t);if(D.me&&$('home')&&!$('home').hidden&&!document.querySelector('.mjpage:not([hidden])'))fp.hidden=false}},300)}D.openDm(u,n)}
export function init(){}
