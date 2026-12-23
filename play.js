/* Draw & Guess · Major update · room and game screen extras:
   room name, Ready, "about X minutes", favourite settings, invite who you follow, party-mode note,
   circle timer with tick, guesses under the board, turn banners (first guess, streaks, what you earned),
   party turn pop-up and tag, game-over podium and awards. */
const X=window.DGX,D=X.D;
const {tx,E,popup}=X;
const {esc,r,get,set,update,$}=D;

const css=document.createElement('style');css.textContent=`
#timer.circ{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:18px;position:relative;background:conic-gradient(var(--tc,#2fbf71) calc(var(--tp,1)*360deg),#e6e8ee 0);color:#16171b;flex:none}
#timer.circ::after{content:'';position:absolute;inset:6px;border-radius:50%;background:var(--bg,#fff);z-index:0}
#timer.circ>span{position:relative;z-index:1}
#timer.circ.pulse{animation:tpulse .9s ease-in-out infinite}
@keyframes tpulse{50%{transform:scale(1.09)}}
.pops.under{position:static!important;left:auto;right:auto;bottom:auto;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;justify-content:flex-start;padding:6px 2px;min-height:48px;scrollbar-width:none;pointer-events:auto}
.pops.under button{flex:none;animation:pop .25s ease-out}
.gbanner{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:120;background:#16171b;color:#fff;border-radius:16px;padding:8px 16px;font-weight:800;box-shadow:0 6px 20px #0004;animation:pop .25s ease-out;pointer-events:none;max-width:92vw;text-align:center}
.gbanner.gold{background:linear-gradient(90deg,#ffd34d,#ffb300);color:#3a2600}
.partytag{background:#ff6fae;color:#fff;border-radius:8px;padding:1px 7px;font-size:11px;font-weight:900;margin-inline-start:6px}
.partynote{background:#fff0f6;border:1px solid #ffb3d1;border-radius:12px;padding:8px 10px;font-weight:700;color:#a61e4d;font-size:14px}
.rmhead{display:flex;align-items:center;justify-content:center;gap:8px;font-size:20px;font-weight:900}
.rmmeta{text-align:center;color:var(--mute);font-size:13px}
.rdy{background:#2fbf71;color:#fff;border-radius:8px;padding:0 6px;font-size:11px;font-weight:800;margin-inline-start:4px}
.podium{display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:end;gap:8px;text-align:center;margin:6px 0}
.podium .col{display:flex;flex-direction:column;align-items:center;gap:4px}
.podium .blk{width:100%;border-radius:12px 12px 4px 4px;color:#fff;font-weight:900;display:grid;place-items:center;font-size:20px}
.podium .p1 .blk{height:90px;background:#ffb300}.podium .p2 .blk{height:66px;background:#a8b0bd}.podium .p3 .blk{height:50px;background:#d08b4a}
.awards{display:grid;gap:6px}.awards div{background:var(--panel);border-radius:12px;padding:8px 10px;font-size:14px}
`;document.head.appendChild(css);

/* ---------- sound ---------- */
let AC=null;
const snd=(n,o)=>{if(X.snd)X.snd(n,o)};
function beep(f=880,ms=70,vol=.05){if(!(X.soundOn?X.soundOn():true))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=vol;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+ms/1000)}catch(e){}}
X.beep=beep;

/* ---------- room (lobby) ---------- */
let favDone='';
X.onLobby=function(ids){
  const M=D.M;if(!M)return;const host=D.isHost(),me=D.me,P=D.players||{};
  const lobby=$('lobby');
  // room name
  let hd=$('rmHead');if(!hd){hd=document.createElement('div');hd.id='rmHead';lobby.querySelector('.codebox').before(hd)}
  const rn=M.rname||tx(`${D.nameOf(M.hostId)}'s room`,`غرفة ${D.nameOf(M.hostId)}`);
  const st=M.settings||{},n=ids.length,mins=Math.max(1,Math.round(((st.time||80)+12)*n*(st.turns||2)/60));
  hd.innerHTML=`<div class="rmhead">🏠 <span>${esc(rn)}</span>${host?'<button class="mini" data-rn>✏️</button>':''}</div><div class="rmmeta">⏱️ ${esc(tx(`About ${mins} minutes`,`تقريبًا ${mins} دقيقة`))}${(st.cats||[]).includes('custom')?' · 🎉 '+esc(tx('Party mode','وضع الحفلة')):''}</div>`;
  const rb=hd.querySelector('[data-rn]');if(rb)rb.onclick=()=>{
    popup(`<h2>✏️ ${esc(tx('Room name','اسم الغرفة'))}</h2><input class="mjinput" data-v maxlength="24" value="${esc(rn)}">`,[{t:tx('Save','احفظ'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
    const w=[...document.querySelectorAll('.mjwrap')].pop();w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const v=w.querySelector('[data-v]').value.trim().replace(/\s+/g,' ').slice(0,24);if(!v||D.hasBad(v))return;w.remove();try{await update(r(`rooms/${D.code}/meta`),{rname:v})}catch(err){D.wErr(err)}}};
  // ready marks
  const ready=ids.filter(id=>id!==M.hostId&&P[id]&&P[id].ready);
  $('plist').querySelectorAll('[data-card]').forEach(li=>{const id=li.dataset.card;if(P[id]&&P[id].ready&&id!==M.hostId&&!li.querySelector('.rdy')){const s=document.createElement('span');s.className='rdy';s.textContent='✓ '+tx('Ready','جاهز');li.querySelector('.nm').after(s)}});
  // guests: Ready button
  let rbtn=$('readyBtn');
  if(!host){if(!rbtn){rbtn=document.createElement('button');rbtn.id='readyBtn';rbtn.className='pri';$('startBtn').after(rbtn)}
    const on=!!(P[me]&&P[me].ready);rbtn.hidden=false;rbtn.textContent=on?'✓ '+tx("I'm ready",'أنا جاهز'):tx("I'm ready",'أنا جاهز');rbtn.className=on?'':'pri';
    rbtn.onclick=()=>update(r(`rooms/${D.code}/players/${me}`),{ready:on?null:true}).catch(D.wErr);
  }else if(rbtn)rbtn.hidden=true;
  if(host){const g=ids.filter(id=>id!==M.hostId).length;if(g)$('startBtn').textContent=D.T('start')+` · ${ready.length} ${tx('of','من')} ${g} ${tx('ready','جاهزين')}`;else $('startBtn').textContent=D.T('start')}
  // favourite settings (host)
  let fv=$('favSet');if(host){if(!fv){fv=document.createElement('div');fv.id='favSet';fv.className='pacts';$('setwrap').appendChild(fv)}
    const has=!!localStorage.getItem('dg_favset');
    fv.innerHTML=`<button data-sv>⭐ ${esc(tx('Save as my favourite','احفظها كمفضّلة'))}</button>${has?`<button data-ld>↩️ ${esc(tx('Use my favourite','استخدم المفضّلة'))}</button>`:''}`;
    fv.querySelector('[data-sv]').onclick=()=>{localStorage.setItem('dg_favset',JSON.stringify(M.settings||{}));D.toast('⭐ ✓');X.onLobby(ids)};
    const ld=fv.querySelector('[data-ld]');if(ld)ld.onclick=async()=>{try{const f=JSON.parse(localStorage.getItem('dg_favset'));await update(r(`rooms/${D.code}/meta/settings`),f)}catch(e){D.wErr(e)}};
    // a new room uses the favourite settings once
    if(favDone!==D.code&&has&&!M.started&&ids.length<=1){favDone=D.code;try{const f=JSON.parse(localStorage.getItem('dg_favset'));if(f&&JSON.stringify(f)!==JSON.stringify(M.settings))update(r(`rooms/${D.code}/meta/settings`),f).catch(()=>{})}catch(e){}}
  }else if(fv)fv.remove();
  // party-mode note under the Custom chip
  let pn=$('partyNote');const hasC=(st.cats||[]).includes('custom');
  if(hasC){if(!pn){pn=document.createElement('p');pn.id='partyNote';pn.className='partynote';$('setlist').after(pn)}
    pn.innerHTML=`🎉 ${esc(tx("Party mode: the drawer picks their own word. Only in private rooms. Custom turns don't give XP, coins or supplies.",'وضع الحفلة: الرسّام يختار كلمته بنفسه. بس في الغرف الخاصة. أدوار الكلمات الخاصة ما تعطي خبرة ولا كوينز ولا أدوات.'))} <button class="help" data-help="party">?</button>${st.pub?`<br><b>⚠️ ${esc(tx('This room is public, so Custom turns are skipped.','الغرفة عامة، فالكلمات الخاصة ما تطلع.'))}</b>`:''}`;X.wireHelp(pn)}
  else if(pn)pn.remove();
  // invite who you follow (shown when the search box is empty)
  const fol=X.following?X.following():{},inRoom=new Set(ids);
  if(!$('psearch').value.trim()){const L0=Object.keys(fol).filter(id=>D.okId(id)&&!inRoom.has(id)).slice(0,20);
    $('presults').innerHTML=L0.length?`<li class="note" style="list-style:none">${esc(tx('Invite who you follow','ادعُ اللي تتابعهم'))}</li>`+L0.map(id=>{const nm=D.n15(fol[id].name||'?'),on=D.online&&false;return `<li>${D.avFor(id,nm)}<span class="nm">${esc(nm)}</span><button class="pri" data-inv="${esc(id)}" data-n="${esc(nm)}">${esc(D.T('invite')||tx('Invite','ادعُ'))}</button></li>`}).join(''):''}
};

/* ---------- game screen ---------- */
let lastN=0,lastKey='',streak={id:'',n:0},prevWinner='';
const stats={gid:'',wins:{},fast:{id:'',pts:0},dr:{}};
function banner(html,gold){const b=document.createElement('div');b.className='gbanner'+(gold?' gold':'');b.innerHTML=html;document.body.appendChild(b);setTimeout(()=>b.remove(),2600)}
X.onGame=function(){
  const M=D.M,t=M&&M.turn;if(!t)return;
  // guesses go under the board, never over the drawing
  const pops=$('pops');if(pops&&!pops.classList.contains('under')){pops.classList.add('under');$('bw').after(pops)}
  $('timer').classList.add('circ');
  // party turn tag + text for the others
  if(t.cat==='custom'){if(!$('gcat').querySelector('.partytag'))$('gcat').insertAdjacentHTML('beforeend',`<span class="partytag">🎉 ${esc(tx('Party turn','دور حفلة'))}</span>`);
    if(t.choosing&&t.drawer!==D.me)$('gsub').textContent='✍️ '+tx(`${D.nameOf(t.drawer)} is typing a party word…`,`${D.nameOf(t.drawer)} يكتب كلمة الحفلة…`)}
  // party turn pop-up for the drawer (every time)
  const ch=$('chform');
  if(ch){let note=ch.querySelector('.partynote');
    if(t.choosing&&t.drawer===D.me){if(!note){note=document.createElement('div');note.className='partynote';ch.prepend(note)}
      note.textContent=tx('🎉 Party turn! Type any word for the others to guess, or tap Change category for a normal word. 👆👆 Remember: double tap a close guess to accept it!','🎉 دور حفلة! اكتب أي كلمة يخمّنونها، أو اضغط غيّر الفئة عشان تجيك كلمة عادية. 👆👆 تذكّر: اضغط مرتين على التخمين القريب عشان تقبله!');note.hidden=false;
      const inp=$('chinp');inp.oninput=()=>{note.hidden=true};const cc=$('chcat');if(cc)cc.addEventListener('click',()=>{note.hidden=true},{once:true})}
    else if(note)note.hidden=true}
  // turn results: who guessed, streaks, what I earned
  if(M.gid!==stats.gid){stats.gid=M.gid;stats.wins={};stats.fast={id:'',pts:0};stats.dr={};prevWinner='';streak={id:'',n:0}}
  if(t.drawer&&t.cat!=='custom')stats.dr[t.n]=t.drawer;
  rxBar(M,t);
  const l=M.last,key=l?JSON.stringify([t.n,l.word,l.winner,l.kind]):'';
  if(l&&key!==lastKey&&t.n>1){lastKey=key;const fresh=D.now()<t.start+2000; // no sound for an old result when you come back into a game
    if(fresh&&l.kind==='time')snd('aww');
    if(fresh&&l.kind==='guess')snd(l.winner===D.me||l.drawer===D.me?'right':'pop');
    if(l.kind==='guess'&&l.winner){
      const party=l.cat==='custom';
      if(!party){stats.wins[l.winner]=(stats.wins[l.winner]||0)+1;if((l.pts|0)>stats.fast.pts)stats.fast={id:l.winner,pts:l.pts|0}}
      streak=streak.id===l.winner?{id:l.winner,n:streak.n+1}:{id:l.winner,n:1};
      const fire=streak.n>=2?` · 🔥×${streak.n}`:'';
      if(l.winner===D.me)banner(`✅ ${esc(tx('You got it!','جبتها!'))} +${l.pts|0}${party?'':' · 🎨+'+E('paintPerGuess')}${fire}`,true);
      else if(l.drawer===D.me)banner(`🎨 ${esc(D.nameOf(l.winner))} ${esc(tx('guessed your drawing!','خمّن رسمتك!'))} +${l.dpts|0}${party?'':' · 🖼️+'+E('canvasPerDraw')}`);
      else banner(`🥇 ${esc(D.nameOf(l.winner))} ${esc(tx('guessed it first!','جابها أول واحد!'))}${fire}`);
    }
  }
};
X.onTimer=function(pre,left){
  const M=D.M,t=M&&M.turn,el=$('timer');if(!t||!el)return;
  el.classList.add('circ');
  if(!el.querySelector('span')){const v=el.textContent;el.textContent='';const s=document.createElement('span');s.textContent=v;el.appendChild(s)}
  const total=t.end&&t.start?(t.end-t.start)/1000:0,p=total&&left!=null?Math.max(0,Math.min(1,left/total)):1;
  el.style.setProperty('--tp',p);el.style.setProperty('--tc',p>.5?'#2fbf71':p>.25?'#ffcc00':'#e5484d');
  const low=!pre&&left!=null&&left<=10&&left>0;el.classList.toggle('pulse',low);
  const sp=el.querySelector('span');if(sp)sp.textContent=pre?'–':t.choosing?'…':left==null?'∞':left;
  if(low&&left<=5&&left!==X._lastTick){X._lastTick=left;snd('tick',{rate:left<=2?1.25:1,vol:left<=2?1.3:1})}
};
// the app writes the timer text directly; keep our inner span in sync
new MutationObserver(()=>{const el=$('timer');if(el&&el.classList.contains('circ')&&!el.querySelector('span')){const v=el.textContent;el.textContent='';const s=document.createElement('span');s.textContent=v;el.appendChild(s)}}).observe($('timer'),{childList:true});

/* ---------- game over: podium + fun awards ---------- */
X.onEnd=function(){
  const M=D.M;if(!M)return;const sc=M.scores||{};
  const ids=[...new Set([...(M.order||[]),...Object.keys(sc)])].filter(id=>(D.players||{})[id]).sort((a,b)=>(sc[b]||0)-(sc[a]||0));
  let box=$('podiumBox');if(!box){box=document.createElement('div');box.id='podiumBox';$('end').querySelector('.endtop').after(box)}
  const col=(id,i)=>id?`<div class="col p${i}">${i===1?'<span style="font-size:26px">👑</span>':''}${D.avFor(id,D.nameOf(id))}<b>${esc(D.n15(D.nameOf(id)))}</b><span>${sc[id]||0}</span><div class="blk">${i}</div></div>`:'<div></div>';
  const best=Object.entries(stats.wins).sort((a,b)=>b[1]-a[1])[0];
  box.innerHTML=`<div class="podium">${col(ids[1],2)}${col(ids[0],1)}${col(ids[2],3)}</div><div class="awards">
    ${best?`<div>👁️ <b>${esc(tx('Sharpest eye','أحدّ عين'))}</b> · ${esc(D.nameOf(best[0]))} (${best[1]})</div>`:''}
    ${stats.fast.id?`<div>⚡ <b>${esc(tx('Fastest guess','أسرع تخمين'))}</b> · ${esc(D.nameOf(stats.fast.id))} (+${stats.fast.pts})</div>`:''}</div>`;
  // Best artist = most likes on their drawings this game
  get(r(`rooms/${D.code}/likes`)).then(sn=>{const L=sn.val()||{},tot={};
    for(const [n,v] of Object.entries(L)){const d=stats.dr[n];if(!d||!v)continue;for(const x of Object.values(v))if(x===1)tot[d]=(tot[d]||0)+1}
    const ba=Object.entries(tot).sort((a,b)=>b[1]-a[1])[0];const aw=box.querySelector('.awards');
    if(ba&&aw&&!aw.querySelector('[data-bestart]'))aw.insertAdjacentHTML('beforeend',`<div data-bestart>🎨 <b>${esc(tx('Best artist','أفضل رسّام'))}</b> · ${esc(D.nameOf(ba[0]))} (${ba[1]} ❤️)</div>`)}).catch(()=>{});
  D.avRefresh&&ids.slice(0,3).forEach(id=>D.avRefresh(id,true));
};
export function init(){}

/* ---------- live emoji reactions: float along the side, never over the drawing ---------- */
const LIVE_EMO=['😂','🔥','😍','🤔','👏'];let rxLast=0;
const rxCss=document.createElement('style');rxCss.textContent=`
#rxbar{display:flex;justify-content:center;gap:8px;padding:4px 0}
#rxbar button{font-size:22px;min-height:0;padding:4px 10px;border-radius:14px;background:var(--panel,#f1f3f7);border:0}
#rxbar button:active{transform:scale(1.2)}
.sideemo{position:fixed;font-size:30px;pointer-events:none;z-index:110;animation:sidefly 2.2s ease-out forwards}
@keyframes sidefly{0%{opacity:0;transform:translateY(0) scale(.6)}15%{opacity:1;transform:translateY(-20px) scale(1.1)}100%{opacity:0;transform:translateY(-220px) scale(1)}}`;
document.head.appendChild(rxCss);
function rxBar(M,t){
  let bar=$('rxbar');const pops=$('pops');
  if(!bar&&pops){bar=document.createElement('div');bar.id='rxbar';bar.innerHTML=LIVE_EMO.map(e=>`<button data-rx="${e}" aria-label="${e}">${e}</button>`).join('');pops.after(bar);
    bar.addEventListener('click',ev=>{const b=ev.target.closest('[data-rx]');if(!b)return;const M2=D.M,t2=M2&&M2.turn;if(!t2||!D.code)return;
      const nw=Date.now();if(nw-rxLast<1200)return;rxLast=nw;
      try{const pr=D.push(r(`rooms/${D.code}/emo/${t2.n}`),{u:D.me,e:b.dataset.rx});if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}})}
  if(bar)bar.hidden=!(M.phase==='play'&&t&&!t.choosing);
}
X.flySide=function(e){
  if(!LIVE_EMO.includes(e))return;const bw=$('bw');if(!bw)return;const b=bw.getBoundingClientRect();
  const el=document.createElement('span');el.className='sideemo';el.textContent=e;
  const right=Math.random()<.5;el.style.left=(right?Math.min(innerWidth-40,b.right+2):Math.max(2,b.left-36))+'px';
  if(b.left<40&&innerWidth-b.right<40)el.style.left=(right?b.right-34:b.left+4)+'px'; // narrow phone: hug the edge
  el.style.top=(b.bottom-40)+'px';document.body.appendChild(el);setTimeout(()=>el.remove(),2300);
};
