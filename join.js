/* Express your art 2.0 · Join and Rejoin from the friends list.
   Rejoin: you were in that room and left (or closed the game). Join: you follow each other, they are in a room and didn't invite you; the host says yes or no.
   Nobody can read a room code from outside: phones only publish a room NUMBER (online/{uid}/rid). The code is sent by the host, to the one player who was let in.
   Messages travel through invites/{uid}/…  ask_{asker} · rel_{asker} (passed on to the host) · ans_{who answered}. */
const D=window.DG,X=window.DGX;
const {$,r,get,set,update,remove,onValue,serverTimestamp,esc}=D;
const tx=(en,a)=>D.ui==='ar'?a:en;
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const WAIT=6e4; // a request is open for one minute

/* ---------- what my phone tells friends about my room ---------- */
const stOf=()=>D.M.phase==='play'?'p':D.M.phase==='end'?'e':'l';
const active=()=>Object.keys(D.players||{}).filter(id=>!D.gone(id));
const maxP=()=>Math.min(10,+((D.M.settings||{}).maxp)||10),isFull=()=>active().length>=maxP();
const inRoom=()=>!!(D.code&&D.M&&(D.players||{})[D.me]&&!D.players[D.me].left);
const ridNow=()=>'r'+(+D.M.createdAt||0);
let mine=null,mineOff=null,mineFor='';
function watchMine(){if(mineFor===D.me)return;if(mineOff)try{mineOff()}catch(e){}mineFor=D.me||'';mine=null;if(!D.me)return;mineOff=onValue(r('online/'+D.me),s=>{mine=s.val()},()=>{})}
function publish(){
  watchMine();if(!D.me||!D.connected||!mine)return;
  const w=inRoom()?{rid:ridNow(),gid:D.M.gid||'',st:stOf(),fl:isFull()?1:0}:{rid:null,gid:null,st:null,fl:null};
  if(inRoom())jset('eya_room',{code:D.code,rid:w.rid,uid:D.me});
  if(Object.keys(w).some(k=>(mine[k]===undefined?null:mine[k])!==w[k])&&publish.k!==JSON.stringify(w)+(mine.at||'')){publish.k=JSON.stringify(w)+(mine.at||'');update(r('online/'+D.me),w).catch(()=>{publish.k=''})}
}

/* ---------- the buttons ---------- */
const ASK={}; // friend -> {at}
const dkey=()=>'eya_deny_'+D.me;
function denied(o){ // after a no: not again for this room, until the game there has ended
  const all=jget(dkey(),{}),d=all[o.rid];if(!d)return false;let b;
  if(o.st==='e')b=d.st==='e'&&d.gid===(o.gid||'');
  else if(d.st==='p')b=o.st==='p'&&(o.gid||'')===d.gid;
  else b=o.st==='p'||(o.gid||'')===d.gid;
  if(!b){delete all[o.rid];jset(dkey(),all)}return b;
}
function stateOf(u,o){
  if(!o||!o.room||!o.rid||D.code||u===D.me)return '';
  const last=jget('eya_room',null);if(last&&last.uid===D.me&&last.rid===o.rid)return 'rejoin';
  if(!((X.following?X.following():{})[u]&&X.followsMe&&X.followsMe(u))||(D.myBlocks||{})[u])return '';
  if(denied(o))return 'no';
  const a=ASK[u];if(a&&a.rid===o.rid&&D.now()-a.at<WAIT)return 'asked';
  return o.fl?'full':'join';
}
const LBL={rejoin:['Rejoin','ارجع'],join:['Join','ادخل'],asked:['Asked…','انطلب…'],no:['Not this game','مو هاللعبة'],full:['Full','مليانة']};
X.joinPill=(u,o)=>{const s=stateOf(u,o);return s?`<span class="jpill ${s}" data-jn="${esc(u)}" role="button">${esc(tx(...LBL[s]))}</span>`:''};
X.joinTap=async(u,o,n)=>{
  const s=stateOf(u,o);n=D.n15(n||D.nameOf(u)||'?');
  if(s==='rejoin'){goIn(jget('eya_room',{}).code,true);return}
  if(s==='no'){D.toast(tx('The host said no. You can ask again when this game ends.','المضيف قال لا. تقدر تطلب مرة ثانية لما تخلص هاللعبة.'),true);return}
  if(s==='full'){D.toast(tx('That room is full right now.','الغرفة مليانة الحين.'),true);return}
  if(s==='asked'){D.toast(tx('Waiting for the host…','ننتظر المضيف…'));return}
  if(s!=='join')return;
  const at=D.now();ASK[u]={at,rid:o.rid};redraw();
  try{await set(r(`invites/${u}/ask_${D.me}`),{from:D.me,fromName:D.acct.name,ask:1,at:serverTimestamp()});D.toast('✋ '+tx(`Asked to join ${n}`,`طلبت تدخل مع ${n}`))}catch(e){delete ASK[u];redraw();D.wErr(e);return}
  setTimeout(()=>{if(!ASK[u]||ASK[u].at!==at)return;delete ASK[u];remove(r(`invites/${u}/ask_${D.me}`)).catch(()=>{});redraw();if(!D.code)D.toast(tx('No answer from the host. You can try again.','المضيف ما رد. جرّب مرة ثانية.'),true)},WAIT);
};
const redraw=()=>{X.fcRedraw&&X.fcRedraw()};
async function goIn(code,re){
  if(!code||D.code)return;
  try{X.flReset&&X.flReset();D.closePages&&D.closePages()}catch(e){}
  document.querySelectorAll('.mjpage').forEach(p=>{if(!p.hidden){const b=p.querySelector('[data-mjback]');if(b)b.click();p.hidden=true}});document.querySelectorAll('.mjwrap').forEach(w=>w.remove());
  await D.tryJoin(code);
  if(re)setTimeout(()=>{if(!D.code){try{localStorage.removeItem('eya_room')}catch(e){}D.toast(tx("You can't go back into that room.",'ما تقدر ترجع لهالغرفة.'),true);redraw()}},2500);
}

/* ---------- requests that reach my phone ---------- */
const Q=[]; // waiting for my yes or no (I'm the host): {who,name,f,at,key}
const okUid=u=>D.okId(u);
const answer=(to,o)=>set(r(`invites/${to}/ans_${D.me}`),{from:D.me,at:serverTimestamp(),...o}).catch(()=>{});
const drop=k=>remove(r(`invites/${D.me}/${k}`)).catch(()=>{});
function onInv(v){
  const t=D.now();
  for(const [k,x] of Object.entries(v||{})){if(!x||typeof x!=='object')continue;
    if(k.startsWith('ans_')){drop(k);onAnswer(x);continue}
    const rel=k.startsWith('rel_');if(!rel&&!k.startsWith('ask_'))continue;
    const who=k.slice(4),f=rel?x.from:D.me,name=D.n15(String((rel?x.name:x.fromName)||'?'));
    if(!okUid(who)||(!rel&&x.from!==who)||t-(+x.at||t)>WAIT+3e4||(D.myBlocks||{})[who]){drop(k);continue}
    if(!inRoom()){drop(k);answer(who,{ans:'gone',f});continue}
    if(!rel&&!((X.following?X.following():{})[who]&&X.followsMe(who))){drop(k);answer(who,{ans:'gone',f});continue}
    if(!D.isHost()){drop(k);if(!rel)set(r(`invites/${D.M.hostId}/rel_${who}`),{from:D.me,name,at:serverTimestamp(),ask:1}).catch(()=>answer(who,{ans:'gone',f}));continue} // only the host decides
    if(Q.some(q=>q.who===who))continue;Q.push({who,name,f,at:+x.at||t,key:k});
  }
  for(let i=Q.length-1;i>=0;i--)if(!(v||{})[Q[i].key])Q.splice(i,1); // they gave up
  drawAsk();
}
function onAnswer(x){
  const u=x.f,a=ASK[u];if(!a||D.code)return;delete ASK[u]; // only an answer to something I asked in the last minute counts
  const n=D.n15(D.nameOf(u)||'');
  if(x.ans==='ok'&&/^[A-Z]{4}$/.test(x.code||'')){D.toast('🎉 '+tx("You're in!",'دخلت!'));goIn(x.code);return}
  if(x.ans==='no'){const all=jget(dkey(),{}),ks=Object.keys(all);if(ks.length>20)delete all[ks[0]];all[String(x.rid||a.rid)]={gid:String(x.gid||''),st:String(x.st||'l')};jset(dkey(),all);D.toast(tx('The host said no this time.','المضيف قال لا هالمرة.'),true)}
  else if(x.ans==='full')D.toast(tx('That room is full right now.','الغرفة مليانة الحين.'),true);
  else D.toast(tx('They are not in a room anymore.','ما عادوا في غرفة.'),true);
  redraw();
}
let box=null;
function drawAsk(){
  const q=Q[0];if(!q||!inRoom()||!D.isHost()){if(box){box.remove();box=null}return}
  if(box&&box.dataset.w===q.who){box.classList.toggle('up',D.M.phase!=='lobby');const y=box.querySelector('[data-y]'),fu=isFull();if(y.disabled!==fu){y.disabled=fu;y.textContent=fu?tx('Room is full','الغرفة مليانة'):tx('Let in','دخّله')}return}
  if(box)box.remove();box=document.createElement('div');box.className='askp'+(D.M.phase!=='lobby'?' up':'');box.dataset.w=q.who;const fu=isFull();
  box.innerHTML=`<div class="t">${D.avFor(q.who,q.name)}<div><b>${esc(tx(`${q.name} wants to join`,`${q.name} يبي يدخل`))}</b><small data-l>${esc(q.f===D.me?tx('you follow each other','تتابعون بعض'):tx(`friend of ${D.n15(D.nameOf(q.f))}`,`صديق ${D.n15(D.nameOf(q.f))}`))}</small></div></div><div class="b"><button data-n>${esc(tx('Deny','ارفض'))}</button><button data-y${fu?' disabled':''}>${esc(fu?tx('Room is full','الغرفة مليانة'):tx('Let in','دخّله'))}</button></div>`;
  document.body.appendChild(box);if(X.snd)X.snd('knock',{gap:800});try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
  get(r(`users/${q.who}/xp`)).then(s=>{const l=box&&box.dataset.w===q.who&&box.querySelector('[data-l]');if(l)l.textContent=tx('Level','مستوى')+' '+D.levelOf(+s.val()||0)+' · '+l.textContent}).catch(()=>{});
  const done=()=>{const i=Q.indexOf(q);if(i>=0)Q.splice(i,1);drop(q.key);if(box){box.remove();box=null}drawAsk()};
  box.querySelector('[data-n]').onclick=()=>{answer(q.who,{ans:'no',f:q.f,rid:ridNow(),gid:D.M.gid||'',st:stOf()});done()};
  box.querySelector('[data-y]').onclick=async()=>{const c=D.code;try{await update(r(`rooms/${c}/meta/allow`),{[q.who]:true})}catch(e){D.wErr(e);return}answer(q.who,{ans:'ok',code:c,f:q.f});done()};
}
X.onInvites=onInv;

{const c=document.createElement('style');c.textContent=`.fcon{padding-top:5px}.jpill{display:inline-block;white-space:nowrap;margin-top:5px;border-radius:12px;padding:6px 14px;font-weight:900;font-size:13px;line-height:1.2;background:#3b5bfd;color:#fff}.jpill.rejoin{background:#2a9d5c}.jpill.asked,.jpill.full{background:#e9e7f5;color:#6a6688}.jpill.no{background:none;color:#8f8aa8;padding:6px 0;font-size:11.5px}
.jbig{display:block;text-align:center;border-radius:18px;padding:14px;font-weight:900;font-size:17px;background:#3b5bfd;color:#fff;margin-bottom:8px}.jbig.rejoin{background:#2a9d5c}.jbig.asked,.jbig.full,.jbig.no{background:#e9e7f5;color:#6a6688}
.fcon button:has(.jpill){width:auto;min-width:66px}
.askp{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom));width:min(420px,calc(100% - 24px));z-index:430;background:#fff;border-radius:26px;padding:16px;box-shadow:0 10px 40px #0005;color:#1d1b2e;box-sizing:border-box;animation:askin .25s ease-out}.askp.up{bottom:auto;top:calc(66px + env(safe-area-inset-top))}@keyframes askin{from{opacity:0}}
.askp .t{display:flex;gap:12px;align-items:center;text-align:start}.askp .t .av{width:54px!important;height:54px!important;flex:none;font-size:22px!important}.askp b{font-size:18px;display:block;overflow-wrap:anywhere}.askp small{color:#8a86a3;font-weight:700;font-size:13px}
.askp .b{display:flex;gap:10px;margin-top:14px}.askp .b button{flex:1;border:0;border-radius:16px;padding:12px;font-weight:900;font-size:17px;background:#fde8ea;color:#e0283c}.askp .b button+button{background:#2a9d5c;color:#fff}.askp .b button:disabled{background:#e9e7f5!important;color:#8a86a3!important}`;document.head.appendChild(c)}
export function init(){onInv(D.invRaw);setInterval(()=>{publish();for(let i=Q.length-1;i>=0;i--)if(D.now()-Q[i].at>WAIT){drop(Q[i].key);Q.splice(i,1)}drawAsk()},700)}
