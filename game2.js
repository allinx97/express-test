/* Express your art 2.0 · game screen to the approved pictures
   (Game screen - drawer mix, new idea (guessers), top bar with category, players row, tool buttons, colours,
   tap the word, right guess, reactions and guess box; End of turn - new idea / who guessed it / love it / skip).
   The game rules stay in app.js; this file lays the screen out and draws the new parts. */
const X=window.DGX,D=X.D;
const {tx}=X;
const {esc,$}=D;

const CAT_IC={animals:'🐾',food:'🍔',objects:'📦',nature:'🌿',jobs:'👷',school:'🏫',transport:'🚗',places:'📍',countries:'🌍',kuwait:'🇰🇼',landmarks:'🏙️',movies:'🎬',cartoons:'📺',sports:'⚽',actors_w:'⭐',actors_a:'🎭',singers_w:'🎤',singers_a:'🎶',mix:'🎲',custom:'🎉'};
X.catIcon=k=>CAT_IC[k]||'🏷️';

const css=document.createElement('style');css.textContent=`
#game{background:#f4f3fa}
#game .gtop{display:grid!important;grid-template-columns:auto 1fr auto;align-items:center;gap:6px;padding:6px 12px 2px}
#game .gl{display:flex;align-items:center;gap:6px}
#game #leave2{background:#fde8ea!important;color:#e0283c!important;border:0!important;border-radius:99px!important;padding:9px 13px!important;font-weight:800;font-size:16px;min-height:0}
#game .gl [data-chat]{width:40px;height:40px;border-radius:50%!important;background:#fff!important;border:0!important;position:relative;display:grid;place-items:center;padding:0;font-size:18px}
#game .gl [data-chat] svg{display:none}#game .gl [data-chat]::before{content:'💬'}
#game .gl [data-chat] .dotn{position:absolute;top:-4px;right:-4px}
#game .gbtns{display:none!important}#game #bhint{display:none!important}
#game #wordbox{background:none!important;border:0!important;box-shadow:none!important;display:flex!important;flex-direction:column;align-items:center;gap:2px;padding:0!important;min-width:0;text-align:center}
#game #gsub{order:1;color:#8a86a3;font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#game #gword{order:2;font-size:30px;font-weight:900;color:#1d1b2e;letter-spacing:.5px;line-height:1.1;text-transform:uppercase;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#game #gword.guessit{text-transform:none;font-size:26px}
#game #gword{width:100%;text-align:center;box-sizing:border-box;padding-bottom:.16em}
#game #gword.w2l{white-space:normal;text-wrap:balance;text-overflow:clip;line-height:1.16;overflow-wrap:anywhere;letter-spacing:0}
#game #gsub{font-size:12px!important}
#game #wlen{order:3;display:flex;flex-wrap:wrap;justify-content:center;gap:9px 14px;margin:3px 0 7px;max-width:100%}#game #wlen:empty,#game #wlen[hidden]{display:none}#game #gword.dsh{letter-spacing:0;line-height:1.3;padding-bottom:.1em}#game #gword.dsh span{display:inline-block;white-space:nowrap}#game #gword.dsh i{font-style:normal;display:inline-block;margin:0 .055em;border-bottom:3px solid currentColor;line-height:1.08}#game #wlen span{display:flex;gap:4px}#game #wlen i{width:14px;height:3.5px;border-radius:3px;background:#1d1b2e}#game #wlen.sm i{width:10px}#game #wlen.sm{column-gap:11px}#game #wlen.xs i{width:7px}#game #wlen.xs span{gap:3px}#game #wlen.xs{column-gap:9px}
#game #gcat{order:4;background:#eceaff;color:#5b3fd8;border-radius:99px;padding:3px 12px;font-weight:800;font-size:14px;margin-top:2px}
#game #wordbox.tapw #gword{text-decoration:none}
#game #timer.circ{width:56px!important;height:56px!important;background:conic-gradient(#ff4f8b calc(var(--tp,1)*360deg),#ecebf3 0)!important}
#game #timer.circ::after{background:#fff!important;inset:6px!important}
#game #timer.circ>span{font-size:20px;color:#1d1b2e}
#game #strip{display:flex!important;gap:6px;overflow-x:auto;padding:6px 10px 4px;scrollbar-width:none;flex-wrap:nowrap}
#game #strip::-webkit-scrollbar{display:none}
.pl2{flex:none;width:68px;display:flex;flex-direction:column;align-items:center;gap:1px;background:none;border:0;padding:0;min-height:0}
.pl2 .pav{position:relative;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;overflow:visible}
.pl2 .pav>.av,.pl2 .pav>span:first-child{width:46px!important;height:46px!important;border-radius:50%;font-size:22px}
.pl2.dr .pav{box-shadow:0 0 0 3px #7b5cff;border-radius:50%}
.pl2 .pok{position:absolute;right:-4px;bottom:-2px;width:18px;height:18px;border-radius:50%;background:#2ecc71;color:#fff;font-size:11px;display:grid;place-items:center;border:2px solid #fff;font-weight:900}
.pl2 b{font-size:12.5px;color:#1d1b2e;max-width:68px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl2 small{font-size:12px;font-weight:800;color:#8a86a3}.pl2 small.drw{color:#7b5cff}.pl2 small.win{color:#1f9d55}
.pl2.off{opacity:.45}
#game .boardwrap.gzoomed{overflow:hidden}
/* shape panel: Hide controls folds it down to the action row */
.shpanel .phide{display:block;margin:-4px auto 8px;border:0;background:#eef0fb;color:#3b3f8f;font:800 13px system-ui;padding:6px 16px;border-radius:999px}
.shpanel.pmin .shprow:not(.keep),.shpanel.pmin .dpc{display:none!important}
.shpanel.pmin .keep .nm{width:auto;min-width:38px}.shpanel.pmin .dpad{grid-template-columns:repeat(4,1fr);grid-template-rows:auto;margin:6px 0 8px;direction:ltr}.shpanel.pmin .phide{margin-bottom:4px}.shpanel .dpad{direction:ltr}.shpanel.pmin .shpacts{margin-top:8px}
.shhint span{display:inline-block;background:#ffffffe6;border-radius:99px;padding:3px 12px}
.colors button[data-c="#ffffff"]:not([aria-pressed="true"]){box-shadow:0 0 0 1.5px #b9b4d6!important}
#game .gzbar{position:absolute;right:10px;bottom:10px;z-index:6;display:flex;gap:4px;align-items:center;background:rgba(255,255,255,.93);border-radius:12px;padding:4px;box-shadow:0 2px 10px rgba(0,0,0,.18)}
#game .gzbar[hidden]{display:none}
#game .gzbar button{width:32px;height:32px;border-radius:10px;border:1px solid #dfe1ee;background:#f4f4f8;font:800 20px system-ui;color:#1d1b2e;padding:0}
#game .gzbar b{min-width:48px;text-align:center;font:800 13px system-ui;color:#1d1b2e}
#game .gzbar .full{width:auto;background:#2f5bff;color:#fff;border:0;font-size:13px;padding:0 10px}
[dir=rtl] #game .gzbar{right:auto;left:10px}
#game .boardwrap{margin:4px 12px 0;background:#fff;border-radius:24px;box-shadow:0 4px 18px rgba(40,30,90,.07);position:relative}
#game #pops{position:absolute!important;left:12px;bottom:12px;top:auto;right:auto;display:flex!important;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:auto;z-index:4;padding:0!important;min-height:0!important;overflow:visible!important}
#game #pops button{background:#3b5bfd!important;color:#fff!important;border:0!important;border-radius:14px!important;padding:6px 12px!important;font-size:15px!important;min-height:0;transition:opacity .6s;box-shadow:0 2px 8px #0002}
#game #pops button:not(:last-child){background:#8f8ba6!important}
#game #pops button.fade{opacity:0}
#game .tapacc{display:none;font-style:normal;color:#c86a00;font-size:12px;margin-inline-start:6px}
#game #pops button.armed,#game #glist button.armed{background:#fff6e6!important;color:#1d1b2e!important;outline:2px dashed #ff9f1c;outline-offset:-2px}
#game button.armed .tapacc{display:inline}
#game #pops button.ok,#game #glist button.ok{background:#2ecc71!important;color:#fff!important}
#drawDock{padding:8px 12px 6px!important;background:none!important;border:0!important}
#drawDock .tcard{background:#fff;border-radius:22px;padding:10px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 18px rgba(40,30,90,.06)}
#drawDock [data-brushes]{display:grid!important;grid-template-columns:repeat(5,1fr);gap:6px}
#drawDock [data-brushes] button{display:flex;flex-direction:column;align-items:center;gap:1px;background:#f3f2fa!important;border:0!important;border-radius:14px!important;padding:6px 2px!important;color:#8a86a3;font-weight:800;font-size:13px;min-height:0}
#drawDock [data-brushes] button[aria-pressed="true"]{background:#3b5bfd!important;color:#fff}
#drawDock [data-brushes] svg,#drawDock .bre{width:22px;height:22px;font-size:19px;font-style:normal;line-height:22px}
#drawDock .colors{display:flex!important;gap:4px;justify-content:space-between;flex-wrap:nowrap}
#drawDock .colors button{width:auto!important;height:auto!important;aspect-ratio:1;flex:1 1 0!important;max-width:30px;min-height:0;min-width:0;border-radius:50%!important;border:2px solid #fff!important;box-shadow:0 0 0 1.5px #dcdae6;padding:0;flex:none}
#drawDock .colors button[aria-pressed="true"]{box-shadow:0 0 0 3px #3b5bfd!important}
#drawDock .colors .wheel{background:conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red)!important}
#drawDock .colors .lastc{box-shadow:0 0 0 1.5px #dcdae6,0 0 0 4px #fff,0 0 0 5.5px #cfcce0}
#drawDock .szrow{display:flex;align-items:center;gap:8px}#drawDock .szrow [data-szdot],#drawDock .szrow [data-szval]{display:none}
#drawDock .szb{width:36px;height:36px;border-radius:50%!important;background:#f3f2fa!important;border:0!important;font-size:20px;padding:0;min-height:0}
#drawDock .bsize{flex:1;accent-color:#3b5bfd}
#drawDock .tools2{display:grid!important;grid-template-columns:repeat(6,1fr);gap:5px}
#drawDock .tools2 button,#artPg .tools2 button{font-size:12px!important}
#redo .te,#artPg [data-at=redo] .te{transform:scaleX(-1)}
#drawDock .tools2 button{display:flex;flex-direction:column;align-items:center;gap:0;background:#f3f2fa!important;border:0!important;border-radius:14px!important;padding:6px 2px!important;font-weight:800;font-size:13px;color:#1d1b2e!important;min-height:0}
#drawDock .tools2 button[aria-pressed="true"]{background:#dfe5ff!important}
#drawDock .tools2 button>svg{display:none!important}#drawDock .tools2 .te .has-svg,#drawDock .tools2 .te svg{width:22px;height:22px;display:inline-block}#drawDock .tools2 .te{font-style:normal;font-size:20px;line-height:24px}
#drawDock .bar{display:flex;gap:8px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:none;align-items:center}
#drawDock .bar::-webkit-scrollbar{display:none}
#drawDock #skip{display:none!important}
#drawDock #glist{display:flex;gap:8px;flex-wrap:nowrap}
#drawDock #glist button{flex:none;background:#fff!important;color:#1d1b2e!important;border:0!important;border-radius:14px!important;padding:8px 14px!important;font-size:15px;min-height:0;box-shadow:0 2px 8px rgba(40,30,90,.06)}
#drawDock #glist button:first-child{background:#3b5bfd!important;color:#fff!important}
#drawDock #glist .note{color:#9a96b4;font-size:13px;padding:6px 2px}
#guessDock{padding:8px 12px calc(8px + env(safe-area-inset-bottom))!important;background:none!important;border:0!important;display:flex!important;flex-direction:column;gap:8px}
#guessDock[hidden]{display:none!important}
#g2list{background:#fff;border-radius:22px;padding:12px 16px;min-height:92px;max-height:150px;overflow:auto;display:flex;flex-direction:column;gap:5px;box-shadow:0 4px 18px rgba(40,30,90,.06)}
#g2list div{color:#9a96b4;font-size:16px}#g2list div.me{color:#55516e}#g2list .ok2{color:#1f9d55;font-weight:800}
#g2list .win2{background:#fff3c7;color:#7a5200;border-radius:12px;padding:6px 10px;font-weight:800}
#g2list .ex2{background:#1f9d55;color:#fff;border-radius:99px;padding:1px 8px;font-size:12px;margin:0 4px}
#g2list .empty{color:#b9b6cc;font-size:14px}
#guessDock #mine{display:none!important}
#guessDock #rxbar{display:flex;justify-content:center;gap:8px}
#guessDock #rxbar button{background:#fff!important;border-radius:16px!important;font-size:22px;padding:5px 12px!important;box-shadow:0 2px 8px rgba(40,30,90,.06)}
#guessDock #gform{display:flex;gap:10px;margin-top:auto}
#guessDock #ginp{flex:1;border:2.5px solid #3b5bfd!important;border-radius:18px!important;padding:14px 16px!important;font-size:17px;background:#fff}
#guessDock #gform .pri{width:56px;border-radius:18px!important;font-size:0!important;padding:0!important;background:#3b5bfd!important}
#guessDock #gform .pri::before{content:'➤';font-size:22px;color:#fff}
body.kb #game #strip,body.kb #guessDock #rxbar,body.kb #game #gcat{display:none!important}
body.kb #game #gword{font-size:22px}body.kb #game #timer.circ{width:42px!important;height:42px!important}
body.kb #g2list{min-height:0;max-height:34px;flex-direction:row;overflow:hidden;white-space:nowrap;padding:6px 12px}
/* tap-the-word pop-up */
.wpop{align-items:start!important;background:rgba(20,16,40,.25)!important}
.wpop>.panel{margin-top:96px!important;border:2.5px solid #3b5bfd;border-radius:22px!important;width:min(92vw,340px)!important;background:#fff!important;padding:14px!important;gap:10px!important}
.wpop #wsword{text-transform:uppercase}.wpop .wsq{text-align:center;color:#55516e!important;font-weight:800;font-size:16px!important}
.wpop .wsbig{display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:0;border-radius:16px;padding:12px 16px;text-align:start}
.wpop .wsbig b{font-size:19px}.wpop .wsbig small{font-size:14px;opacity:.85}
.wpop .wsbig.dark{background:#1d1b2e;color:#fff}.wpop .wsbig.pink{background:#fde3e6;color:#e0283c}
.wpop .wsbig:disabled{opacity:.45}
.wpop .wscancel{background:none!important;border:0!important;color:#8a86a3;font-weight:800;font-size:16px}
/* end-of-turn card */
#over{background:rgba(48,42,74,.78)!important;backdrop-filter:none}
#eotCard{position:relative;z-index:2;background:#fff;color:#1d1b2e;border-radius:28px;padding:18px 16px 14px;width:min(92vw,380px);margin:auto;display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:0 10px 40px #0005;text-align:center;max-height:100%;overflow:auto}
#eotCard *{box-sizing:border-box}
#eotCard div{background:none;color:inherit;padding:0;border-radius:0;max-width:none;display:block;gap:0}
#over .eothint{background:none;padding:0;max-width:none;display:block}
#eotCard .ewin{display:flex}#eotCard .eemo,#eotCard .enext{display:flex}
body.eotOn .gbanner,body.endOn .gbanner,body.endOn .reactpop{display:none!important}
body.eotOn #over:not([hidden]){position:fixed!important;inset:0!important;z-index:300!important;display:flex!important;align-items:center;justify-content:center;border-radius:0!important;padding:calc(10px + env(safe-area-inset-top)) 0 calc(62px + env(safe-area-inset-bottom))}
#overin.eotX{background:#fff;color:#1d1b2e;border-radius:28px;padding:18px 16px 14px;width:min(92vw,380px);display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:0 10px 40px #0005;text-align:center}
#eotCard .eww{color:#8a86a3;font-weight:800;font-size:15px}#eotCard .ew{font-size:40px;font-weight:900;line-height:1;text-transform:uppercase;overflow-wrap:anywhere}
#eotCard .ecat{background:#eceaff;color:#5b3fd8;border-radius:99px;padding:3px 12px;font-weight:800;font-size:14px}
#eotCard .eimg{width:min(64%,27dvh);aspect-ratio:1;border-radius:18px;border:1.5px solid #ecebf3;background:#fafafe;object-fit:contain;margin-top:6px}
#eotCard .eby{color:#8a86a3;font-weight:700;font-size:14px}
#eotCard .ewin{width:100%;display:flex;align-items:center;gap:10px;background:#e6f6ec;border-radius:18px;padding:10px 12px!important;text-align:start;margin-top:4px}
#eotCard .ewin .wav{width:42px;height:42px;flex:none}#eotCard .ewin .wav>*{width:42px!important;height:42px!important;border-radius:50%}
#eotCard .ewin b{display:block;font-size:17px}#eotCard .ewin small{color:#1f9d55;font-weight:800;font-size:13px}#eotCard .ewin .wpts{margin-inline-start:auto;color:#1f9d55;font-weight:900;font-size:24px}
#eotCard .enone{width:100%;background:#f3f2fa;border-radius:18px;padding:12px!important;font-weight:800;color:#55516e}
#eotCard .edr{color:#55516e;font-weight:800;font-size:15px}#eotCard .edr i{font-style:normal;color:#1f9d55}
#eotCard .eloved{color:#e0283c;font-weight:800;font-size:14px}
#eotCard .elove{width:100%;border:0;border-radius:18px;background:#fde3e6;color:#e0283c;font-weight:900;font-size:19px;padding:12px}
#eotCard .elove.on{background:#e0283c;color:#fff}
#eotCard .eemo{display:flex;gap:8px;justify-content:center}#eotCard .eemo button{background:#f3f2fa;border:0;border-radius:14px;font-size:22px;padding:6px 10px}
#eotCard .enext{width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:4px}
#eotCard .enext span{color:#8a86a3;font-weight:800;font-size:14px}#eotCard .enext button{background:#1d1b2e;color:#fff;border:0;border-radius:14px;padding:9px 16px;font-weight:800}
.eothint{position:absolute;z-index:2;left:0;right:0;bottom:calc(24px + env(safe-area-inset-bottom));text-align:center;color:#e9e6f6;font-weight:800;pointer-events:none}
`;document.head.appendChild(css);

/* ---------- one-time layout ---------- */
let built=false;
function build(){
  if(built||!$('game'))return;built=true;
  const top=document.querySelector('#game .gtop');
  const gl=document.createElement('div');gl.className='gl';
  gl.appendChild($('leave2'));const ch=document.querySelector('#game .gbtns [data-chat]');if(ch)gl.appendChild(ch);
  top.prepend(gl);top.appendChild($('timer'));
  const wb=$('wordbox');['gsub','gword','gcat'].forEach(id=>wb.appendChild($(id)));
  // drawer: one white card (brushes, colours, size, tools) and the guess history strip under it
  const dd=$('drawDock'),card=document.createElement('div');card.className='tcard';
  const br=dd.querySelector('[data-brushes]'),co=$('colors'),sz=dd.querySelector('.szrow'),t2=dd.querySelector('.tools2');
  [br,co,sz,t2].forEach(e=>e&&card.appendChild(e));dd.prepend(card);
  const tl=dd.querySelector('.tools:not(.tools2)');if(tl)tl.hidden=true;
  toolIcons();const sb=t2.querySelector('[data-shape]');
  [$('bucket'),$('eraser'),sb,$('undo'),$('redo'),$('clear')].forEach(b=>b&&t2.appendChild(b)); // Fill · Eraser · Shapes · Undo · Clear
  const clr=$('clear');if(clr)clr.classList.remove('redt');
  // guessers: guess list card, reactions, guess box
  const gd=$('guessDock');const gl2=document.createElement('div');gl2.id='g2list';gd.prepend(gl2);
  $('ginp').placeholder=D.T('typeGuess');
  // keyboard: squeeze the screen to fit above it
  const inp=$('ginp');inp.addEventListener('focus',()=>document.body.classList.add('kb'));inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp)document.body.classList.remove('kb')},150));
  if(window.visualViewport)visualViewport.addEventListener('resize',()=>{const kb=innerHeight-visualViewport.height>120&&document.activeElement===inp;document.body.classList.toggle('kb',kb);if(kb)$('game').style.height=visualViewport.height+'px';else $('game').style.height=''});
}

function toolIcons(){ // emoji icons from the approved picture (other code may redraw these buttons, so this runs every render)
  const TE={bucket:'🪣',eraser:'🧽',undo:'↩️',redo:'↩️',clear:'🗑️'};
  for(const [id,e] of Object.entries(TE)){const b=$(id);if(b&&!b.querySelector('.te'))b.insertAdjacentHTML('afterbegin',`<i class="te">${e}</i>`)}
  const sb=document.querySelector('#drawDock [data-shape]');if(sb&&!sb.querySelector('.te'))sb.insertAdjacentHTML('afterbegin','<i class="te">⭐</i>');
}
/* ---------- every game render ---------- */
const prevOnGame=X.onGame,prevOnTimer=X.onTimer;let turnK='';
X.onGame=function(){
  try{if(prevOnGame)prevOnGame()}catch(e){console.warn(e)}
  document.body.classList.remove('endOn');build();toolIcons();const M=D.M,t=M&&M.turn;if(!t)return;
  {const k=D.code+':'+t.n+':'+t.drawer;if(k!==turnK){const first=!turnK;turnK=k;if(t.drawer===D.me&&(!t.end||D.now()<t.end-5000)&&X.sndNext)X.sndNext('turn',first?200:900);if(!first&&t.drawer===D.me){const P=[...document.querySelectorAll('.mjpage')].filter(p=>!p.hidden);if(P.length){X.flReset&&X.flReset();P.forEach(p=>{p.hidden=true});}document.querySelectorAll('.gcard').forEach(p=>p.remove());if(P.length){D.toast('✏️ '+tx('Your turn to draw!','دورك ترسم!'))}}}}
  // guesses stay inside the board (bottom-left); reactions move above the guess box
  const pops=$('pops'),bw=$('bw');if(pops&&pops.parentNode!==bw){pops.classList.remove('under');bw.appendChild(pops)}
  const rx=$('rxbar');if(rx&&rx.parentNode!==$('guessDock'))$('guessDock').insertBefore(rx,$('gform'));
  const dr=t.drawer===D.me,T2=(M.settings&&M.settings.turns)||2,round=Math.max(1,Math.min(T2,((M.draws||{})[t.drawer])|0||1));
  $('gcat').textContent=(X.catIcon(t.cat))+' '+D.catName(t.cat);
  const rl=`${D.T('round')} ${round}/${T2}`;
  if(t.choosing){$('gword').textContent='…';$('gsub').textContent=rl}
  else if(dr){$('gword').textContent=t.word;$('gword').className='word';$('gsub').textContent=rl}
  else{$('gword').textContent=D.T('guessIt')+' 🤔';$('gword').className='word guessit';$('gsub').textContent=rl+' · '+D.nameOf(t.drawer)+' '+tx('is drawing','يرسم')}
  letterCount(t);players(M,t);guessCard(M,t);keepDraws(M);fitWord();
};
/* one dash for every letter, with a gap between words, under the word (drawer) or under "Guess it!" (guessers). No numbers. */
function letterCount(t){let e=$('wlen');if(!e){e=document.createElement('div');e.id='wlen';$('gcat').before(e)}
  const n=t.choosing?[]:String(t.word||'').replace(/\([^)]*\)/g,' ').split(/\s+/).map(w=>[...w.normalize('NFC').replace(/[\u0640\u064B-\u0652\u0670]/g,'')].filter(c=>/[\p{L}\p{N}]/u.test(c)).length).filter(Boolean),k=n.join(',');
  
  const w=$('gword'),own=t.drawer===D.me&&!t.choosing&&t.word&&!/[\u0600-\u06FF]/.test(t.word); // English, drawer: every letter carries its own dash
  w.dir=own?'ltr':'';/* an English word reads left to right on the Arabic screen too */
  if(own){w.classList.add('dsh');w.innerHTML=String(t.word).split(/(\s+)/).map(p=>/^\s*$/.test(p)?' ':'<span>'+[...p].map(c=>/[\p{L}\p{N}]/u.test(c)?`<i>${esc(c)}</i>`:esc(c)).join('')+'</span>').join('')}
  e.hidden=!!own;
  if(e.dataset.k===k)return;e.dataset.k=k;const all=n.reduce((a,b)=>a+b,0);e.className=all>14?'xs':all>9?'sm':'';e.innerHTML=n.map(c=>'<span>'+'<i></i>'.repeat(c)+'</span>').join('')}
/* a long word gets smaller, and then two lines, until all of it shows */
function fitWord(){const w=$('gword');if(!w)return;const t=w.textContent,W=w.parentElement?w.parentElement.clientWidth:0,k=t+'|'+W+'|'+w.className;if(!W||fitWord.k===k)return;fitWord.k=k;
  w.style.fontSize='';w.classList.remove('w2l');const base=parseFloat(getComputedStyle(w).fontSize)||28,wide=()=>w.scrollWidth>w.clientWidth+1,lines=()=>Math.floor(w.getBoundingClientRect().height/(parseFloat(getComputedStyle(w).fontSize)*(w.classList.contains('dsh')?1.24:1.16))+.1);let f=base;
  while(f>20&&wide()){f-=1;w.style.fontSize=f+'px'} // first smaller, on one line
  if(wide()){w.classList.add('w2l');f=Math.min(base,24);w.style.fontSize=f+'px';while(f>13&&(wide()||lines()>2)){f-=1;w.style.fontSize=f+'px'}}} // still too long: two lines, as big as they can be
addEventListener('resize',()=>{fitWord.k='';fitWord()});try{document.fonts.ready.then(()=>{fitWord.k='';fitWord()})}catch(e){}
X.onTimer=function(pre,left){try{if(prevOnTimer)prevOnTimer(pre,left)}catch(e){}
  if(!pre&&document.body.classList.contains('eotOn')){document.body.classList.remove('eotOn');const c=$('eotCard');if(c)c.hidden=true;eotKey=''} // the turn has started: the end-of-turn card always goes away
};
X.onOver=function(){const M=D.M,t=M&&M.turn;if(t)eot(M,t,D.now()<t.start)};

function players(M,t){
  const P=D.players||{},kk=D.kickedSet?D.kickedSet():{},sc=M.scores||{};
  const ids=(M.order||[]).filter(id=>P[id]&&!kk[id]);
  const l=M.last,pre=D.now()<t.start,win=pre&&l&&l.kind==='guess'?l.winner:null;
  const html=ids.map(id=>{const d=id===t.drawer,on=D.online&&D.online.has(id)&&!(D.gone&&D.gone(id));
    const sub=d?`<small class="drw">✏️ ${esc(D.T('drawingNow'))}</small>`:id===win?`<small class="win">+${l.pts|0}</small>`:`<small>${sc[id]|0}</small>`;
    return `<button class="pl2${d?' dr':''}${on?'':' off'}" data-card="${esc(id)}"><span class="pav">${D.avFor(id,D.nameOf(id))}${id===win?'<i class="pok">✓</i>':''}</span><b>${esc(D.n15(D.nameOf(id)))}</b>${sub}</button>`}).join('');
  const st=$('strip');if(st.dataset.h!==html||(html&&!st.querySelector('.pl2'))){st.innerHTML=html;st.dataset.h=html} // app.js may have drawn its own simple row in between
}
function guessCard(M,t){
  const box=$('g2list');if(!box)return;
  const L=(D.curGuesses?D.curGuesses():[]).slice(-6);
  const h=L.length?L.map(g=>`<div class="${g.uid===D.me?'me':''}">${esc(D.n15(D.nameOf(g.uid)))}: ${esc(D.maskBad(g.text))}</div>`).join(''):`<div class="empty">${esc(tx('Guesses show here. Type yours below!','التخمينات تطلع هني. اكتب تخمينك تحت!'))}</div>`;
  if(box.dataset.h!==h){box.innerHTML=h;box.dataset.h=h;box.scrollTop=box.scrollHeight}
}
// the guess list follows new guesses live (renderGuesses runs without onGame for guessers)
setInterval(()=>{const M=D.M;if(M&&M.phase==='play'&&M.turn&&!$('game').hidden)guessCard(M,M.turn)},500);

/* ---------- end-of-turn card (5 s, tap outside or Skip to close) ---------- */
let eotKey='';
function eot(M,t,pre){
  const ov=$('over'),inn=$('overin');if(!ov)return;
  let card=$('eotCard');
  const l=M.last,open=!ov.hidden&&pre&&ov.classList.contains('act')&&l&&t.n>1&&l.kind!=='block';
  document.body.classList.toggle('eotOn',!!open);
  if(!open){if(card)card.hidden=true;inn.style.display='';const h=ov.querySelector('.eothint');if(h)h.hidden=true;return}
  if(!card){card=document.createElement('div');card.id='eotCard';ov.appendChild(card);wireEot(card)}
  const L0=(D.likes||{})[t.n-1]||{},lovers=Object.keys(L0).filter(k=>L0[k]===1);
  const left=Math.max(0,Math.ceil((t.start-D.now())/1000));
  const img=inn.querySelector('img.recap');const src=img?img.getAttribute('src'):'';
  inn.style.display='none';card.hidden=false;
  const key=[t.n,lovers.join(','),src.length].join('|'),line=`${D.T('next')}: ${D.nameOf(t.drawer)} ${D.T('nextDraws')} · ${left} s`;
  if(key===eotKey){const sp=card.querySelector('.enext span');if(sp&&sp.textContent!==line)sp.textContent=line;return} // only the seconds change: rebuilding the buttons every second made some taps get lost
  eotKey=key;
  const mine=l.drawer===D.me,loved=!!L0[D.me];
  let h=`<div class="eww">${esc(D.T('wordWasT'))}</div><div class="ew">${esc(l.word||'')}</div><span class="ecat">${X.catIcon(l.cat)} ${esc(D.catName(l.cat))}</span>`;
  if(src)h+=`<img class="eimg" alt="" src="${src}"><div class="eby">${esc(D.T('drawnBy'))} ${esc(D.nameOf(l.drawer))}</div>`;
  if(l.kind==='guess')h+=`<div class="ewin"><span class="wav">${D.avFor(l.winner,D.nameOf(l.winner))}</span><div><b>${esc(D.nameOf(l.winner))} ${esc(D.T('guessedItT'))} 🏆</b>${l.exact?`<small>${esc(D.T('exactBonus'))}</small>`:l.acc?`<small>${esc(D.T('acceptedBy'))} ${esc(D.nameOf(l.drawer))}</small>`:''}</div><span class="wpts">+${l.pts|0}</span></div>
     <div class="edr">✏️ ${esc(D.nameOf(l.drawer))} (${esc(D.T('drawerT'))}) <i>+${l.dpts|0}</i></div>`;
  else if(l.kind==='skip')h+=`<div class="enone">⏭ ${esc(D.nameOf(l.drawer))} ${esc(D.T('skippedT'))}${l.dpts?` · ${l.dpts}`:''}</div>`;
  else if(l.kind==='left')h+=`<div class="enone">${esc(D.T('drawerLeft'))}</div>`;
  else h+=`<div class="enone">⏰ ${esc(D.T('nobodyGot'))}${l.dpts?` · ${esc(D.nameOf(l.drawer))} ${l.dpts}`:''}</div>`;
  if(mine){if(lovers.length)h+=`<div class="eloved">❤️ ${lovers.length} ${esc(D.T('lovedIt'))}: ${esc(lovers.map(k=>D.n15(D.nameOf(k))).join(', '))}</div>`}
  else if(D.players&&D.players[D.me])h+=`<button type="button" class="elove${loved?' on':''}" data-elove>❤️ ${esc(D.T('loveIt'))}</button><div class="eemo">${['😂','🔥','😍','🤔','👏'].map(x=>`<button type="button" data-eemo="${x}">${x}</button>`).join('')}</div>`;
  h+=`<div class="enext"><span>${esc(line)}</span><button type="button" data-eskip>${esc(D.T('skip'))} ⏭</button></div>`;
  card.innerHTML=h;
  let hint=ov.querySelector('.eothint');if(!hint){hint=document.createElement('div');hint.className='eothint';ov.appendChild(hint)}hint.hidden=false;hint.textContent='👆 '+D.T('tapOutside');
}
function wireEot(card){
  card.addEventListener('click',e=>{e.stopPropagation();const M=D.M,t=M&&M.turn;if(!t||!D.code)return;const n=t.n-1;
    if(e.target.closest('[data-eskip]')){D.closeRecap();return}
    if(e.target.closest('[data-elove]')){if(M.last&&M.last.drawer===D.me)return;const cur=((D.likes||{})[n]||{})[D.me];D.set(D.r(`rooms/${D.code}/likes/${n}/${D.me}`),cur===1?null:1).catch(D.wErr);return}
    const em=e.target.closest('[data-eemo]');if(em){D.push(D.r(`rooms/${D.code}/emo/${n}`),{u:D.me,e:em.dataset.eemo}).catch(()=>{})}
  });
}

/* ---------- end of game (End of game - 1 results, share a drawing, chat and save) ---------- */
const ecss=document.createElement('style');ecss.textContent=`
#end.e2{background:#f4f3fa;padding:12px 14px calc(14px + env(safe-area-inset-bottom))!important;display:flex!important;flex-direction:column;gap:10px;height:100dvh;box-sizing:border-box;overflow:hidden}
#end.e2[hidden]{display:none!important}
#end .eg1,#end .eg2{overflow:auto;flex:1;min-height:0;display:flex;flex-direction:column;gap:12px}
#end.e2>*:not(.eg){display:none!important}
#end .eg[hidden]{display:none!important}
.eg1{display:flex;flex-direction:column;gap:12px;flex:1}
.eghd{background:linear-gradient(120deg,#3b5bfd,#7b5cff);color:#fff;border-radius:26px;padding:16px;text-align:center}
.eghd small{display:block;opacity:.8;font-weight:800}.eghd b{display:block;font-size:30px;font-weight:900;line-height:1.15}.eghd span{opacity:.8;font-weight:800}
.egpod{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:10px;margin-top:6px}
.egcol{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
.egcol .eav{width:56px;height:56px}.egcol .eav>*{width:56px!important;height:56px!important;border-radius:50%;font-size:26px}
.egcol b{font-size:15px;color:#1d1b2e;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.egcol small{color:#6a6688;font-weight:800}
.egblk{width:100%;border-radius:16px 16px 0 0;color:#fff;font-weight:900;font-size:26px;display:grid;place-items:center;margin-top:4px}
.egcol.c1 .egblk{background:#ffb300;height:110px}.egcol.c2 .egblk{background:#aab1bf;height:80px}.egcol.c3 .egblk{background:#d08b4a;height:58px}
.egcrown{font-size:28px;line-height:1}
.egearn{text-align:center;color:#3b5bfd;font-weight:900;font-size:15px}
.egrows{display:flex;flex-direction:column;gap:8px}
.egrow{display:flex;align-items:center;gap:12px;background:#fff;border-radius:18px;padding:8px 14px}
.egrow .rk{width:16px;font-weight:900}.egrow .eav{width:40px;height:40px}.egrow .eav>*{width:40px!important;height:40px!important;border-radius:50%}
.egrow b{flex:1;font-size:17px}.egrow i{font-style:normal;color:#3b5bfd;font-weight:900;font-size:18px}
.egbig{width:100%;border:0;border-radius:20px;background:#3b5bfd;color:#fff;font-weight:900;font-size:20px;padding:16px;margin-top:auto}
.egbig:disabled{background:#c9cdf0}
#end .eg1 .egbig{position:sticky;bottom:0;flex:none;box-shadow:0 0 0 6px #f4f3fa}
#end .eg1>*{flex:none}.egdr{background:#fff;border-radius:20px;padding:12px 0 10px}.egdr>b{padding:0 14px;font-size:15px;color:#1d1b2e}.egdl{display:flex;gap:10px;overflow-x:auto;padding:8px 14px 2px;scrollbar-width:none}.egdl::-webkit-scrollbar{display:none}
.egd{width:104px;flex:none;text-align:start}.egd img{display:block;width:104px;height:94px;object-fit:contain;border-radius:14px;background:#fff;border:1.5px solid #e4e1f2;box-sizing:border-box}.egd>div{display:flex;align-items:center;gap:4px;margin-top:5px;min-height:34px}.egd span{flex:1;min-width:0}.egd b,.egd small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.egd b{font-size:13px;color:#1d1b2e}.egd small{color:#8a86a3;font-weight:700;font-size:12px}
.egd button{flex:none;width:34px;height:34px;min-height:0;padding:0;border:0;border-radius:50%;background:#fdeef0;font-size:14px;display:grid;place-items:center}.egd button:disabled{background:#e3f6ea;color:#2a9d5c;font-weight:900;opacity:1}
.eg1:has(.egdr) .egcol.c1 .egblk{height:74px}.eg1:has(.egdr) .egcol.c2 .egblk{height:54px}.eg1:has(.egdr) .egcol.c3 .egblk{height:38px}.eg1:has(.egdr){gap:9px}.eg1:has(.egdr) .egrow{padding:5px 14px}.eg1:has(.egdr) .eghd{padding:11px}
.egfi{width:min(210px,60vw);border-radius:18px;border:1.5px solid #e4e1f2;background:#fff;display:block;margin:0 auto 10px}.egfr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.egfr button{border:2px solid #e4e1f2;background:#fff;color:#1d1b2e;border-radius:14px;padding:11px 6px;font-weight:800;font-size:14px}.egfr button[aria-pressed="true"]{border-color:#3b5bfd;background:#eef1ff;color:#3b5bfd}.egfn{font-size:12.5px;color:#8a86a3}
.eglink{border:0;background:none;color:#8a86a3;font-weight:800;font-size:16px;padding:6px;align-self:center}
.eg2 h2{margin:4px 0 0;font-size:24px}.eg2 p{color:#8a86a3;font-weight:700;margin:0}
.eggrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
.egpick{position:relative;background:#fff;border:3px solid transparent;border-radius:20px;padding:8px;text-align:start}
.egpick.on{border-color:#3b5bfd}.egpick img{width:100%;aspect-ratio:1;object-fit:contain;background:#fafafe;border-radius:14px}
.egpick b{display:block;font-size:17px;margin-top:4px;text-transform:uppercase}.egpick small{color:#e0283c;font-weight:800}
.egpick .ck{position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;background:#3b5bfd;color:#fff;display:grid;place-items:center;font-weight:900}
.eg3{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}
.eg3hd{display:flex;justify-content:space-between;align-items:center}.eg3hd b{font-size:22px}.eg3hd span{color:#8a86a3;font-weight:800}
.eglist{flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:4px 0;min-height:200px}
.egm{display:flex;align-items:flex-end;gap:8px}.egm .eav{width:32px;height:32px;flex:none}.egm .eav>*{width:32px!important;height:32px!important;border-radius:50%;font-size:16px}
.egbub{background:#fff;border-radius:16px;padding:8px 12px;max-width:78%;box-shadow:0 2px 8px rgba(40,30,90,.05)}
.egbub small{display:block;color:#8a86a3;font-weight:800;font-size:13px}
.egre{display:inline-block;background:#eceaff;color:#5b3fd8;border-radius:8px;padding:1px 8px;font-weight:800;font-size:13px;margin:2px 0}
.egsh{background:#fff;border-radius:18px;padding:10px;width:min(58vw,230px);box-shadow:0 2px 8px rgba(40,30,90,.05)}
.egsh small{color:#8a86a3;font-weight:800}.egsh img{width:100%;aspect-ratio:1;object-fit:contain;background:#fafafe;border-radius:12px;margin:4px 0;cursor:pointer}
.egsh .egshb{display:flex;justify-content:space-between;align-items:center}.egsh .egshb b{text-transform:uppercase}
.egheart{border:0;background:none;color:#e0283c;font-weight:900;font-size:16px;padding:2px 4px}
.egsave{width:100%;border:0;border-radius:12px;background:#3b5bfd;color:#fff;font-weight:900;padding:9px;margin-top:6px}.egsave:disabled{background:#2ecc71}
.egonly{display:block;text-align:center;color:#8a86a3;font-size:12px;font-weight:700;margin-top:3px}
.egform{display:flex;gap:8px}.egform input{flex:1;border:2px solid #dcdae6;border-radius:16px;padding:12px 14px;font-size:16px;background:#fff}
.egform button{width:52px;border:0;border-radius:16px;background:#3b5bfd;color:#fff;font-size:20px}
.egreplying{display:flex;justify-content:space-between;align-items:center;background:#eceaff;color:#5b3fd8;border-radius:12px;padding:6px 10px;font-weight:800;font-size:14px}
.egreplying button{border:0;background:none;color:#5b3fd8;font-weight:900}
.egbtns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.egbtns button{border:0;border-radius:16px;padding:12px 4px;font-weight:900;font-size:16px;background:#fff;color:#1d1b2e}
.egbtns .rm{background:#3b5bfd;color:#fff}.egbtns .rm.in{background:#2ecc71}.egbtns .lv{color:#e0283c}.egbtns.guest{grid-template-columns:1fr}
#end.fresh .egbig{opacity:.35}#end .egbig{transition:opacity .3s}
.egwait{text-align:center;color:#8a86a3;font-weight:700;font-size:13px}
`;document.head.appendChild(ecss);
const ES={};// per game: step 'res' | 'share' | 'chat', chosen drawing
let endGid='',endAt=0;
let shared={},sharedOff=null,sharedCode='',egReply=null,egSig='';
function watchShared(){if(sharedCode===D.code)return;if(sharedOff)try{sharedOff()}catch(e){}sharedCode=D.code;shared={};if(!D.code)return;
  sharedOff=D.onValue(D.r(`rooms/${D.code}/shared`),sn=>{shared=sn.val()||{};egSig='';renderChat3()},()=>{})}
const prevOnEnd=X.onEnd;
X.onEnd=function(){
  try{if(prevOnEnd)prevOnEnd()}catch(e){}
  const M=D.M;if(!M||!M.gid)return;const end=$('end');end.classList.add('e2');watchShared();
  const st=ES[M.gid]=ES[M.gid]||{step:'res',pick:null};
  winPost(M);
  let g1=$('eg1'),g2=$('eg2'),g3=$('eg3');
  document.body.classList.add('endOn');
  if(endGid!==M.gid){const had=turnK.startsWith(D.code+':');endGid=M.gid;if(had&&X.sndNext)X.sndNext('end',150);endAt=performance.now();end.classList.add('fresh');setTimeout(()=>end.classList.remove('fresh'),1300); // the scoreboard always comes first, with nothing on top of it
    const cs=$('chatSheet');if(cs)cs.hidden=true;document.querySelectorAll('.mjpage').forEach(p=>{p.hidden=true});document.querySelectorAll('.gcard').forEach(p=>p.remove());try{document.activeElement&&document.activeElement.blur()}catch(e){}}
  if(!g1){g1=document.createElement('div');g1.id='eg1';g1.className='eg eg1';g2=document.createElement('div');g2.id='eg2';g2.className='eg eg2';g3=document.createElement('div');g3.id='eg3';g3.className='eg eg3';end.append(g1,g2,g3);wireEnd()}
  g1.hidden=st.step!=='res';g2.hidden=st.step!=='share';g3.hidden=st.step!=='chat';
  if(st.step==='res')results(M,g1);else if(st.step==='share')shareStep(M,st,g2);else{egSig='';renderChat3()}
};
function winPost(M){ // Feed: "X won a game with N pts" — written once by the winner's own phone
  try{const sc=M.scores||{},ids=Object.keys(sc).sort((a,b)=>(sc[b]||0)-(sc[a]||0));if(!ids.length||ids[0]!==D.me||(ids[1]&&sc[ids[1]]===sc[ids[0]])||!sc[D.me])return;
    const k='eya_winpost_'+M.gid;if(localStorage.getItem(k))return;localStorage.setItem(k,'1');X.feedPost&&X.feedPost({t:'win',a:sc[D.me]|0})}catch(e){}
}
function results(M,box){
  const sc=M.scores||{},P=D.players||{};
  const ids=[...new Set([...(M.order||[]),...Object.keys(sc)])].filter(id=>P[id]).sort((a,b)=>(sc[b]||0)-(sc[a]||0));
  const top=sc[ids[0]]||0,tie=ids.filter(id=>(sc[id]||0)===top).length>1;
  const av=id=>`<span class="eav">${D.avFor(id,D.nameOf(id))}</span>`;
  const col=(id,i)=>id?`<div class="egcol c${i}">${i===1?'<span class="egcrown">👑</span>':''}${av(id)}<b>${esc(D.n15(D.nameOf(id)))}</b><small>${sc[id]|0}</small><div class="egblk">${i}</div></div>`:'<div></div>';
  const earn=($('exp')&&$('exp').textContent)||'';
  const sl=(box.querySelector('.egdl')||{}).scrollLeft||0;
  box.innerHTML=`<div class="eghd"><small>${esc(D.T('gameOver')||tx('Game over','انتهت اللعبة'))}</small><b>🏆 ${esc(tie?D.T('tie'):D.nameOf(ids[0])+' '+tx('wins!','فاز!'))}</b><span>${top} ${esc(D.T('pts'))}</span></div>
    <div class="egpod">${col(ids[1],2)}${col(ids[0],1)}${col(ids[2],3)}</div>
    ${earn?`<div class="egearn">${esc(earn)}</div>`:''}
    <div class="egrows">${ids.map((id,i)=>`<div class="egrow" data-card="${esc(id)}"><span class="rk">${i+1}</span>${av(id)}<b>${esc(D.nameOf(id))}</b><i>${sc[id]|0}</i></div>`).join('')}</div>${gameDrawings(M)}
    <button class="egbig" data-egnext>${esc(tx('Next','التالي'))} ➜</button>`;
  if(sl)box.querySelector('.egdl').scrollLeft=sl;
}
/* every drawing of the game under the scores, each with a small flag to report it (not on my own) */
const flagged=new Set();
function gameDrawings(M){const L=Object.entries(D.turnPics[M.gid]||{}).map(([n,x])=>({n:+n,...x})).filter(x=>x.img&&x.drawer).sort((a,b)=>a.n-b.n);if(!L.length)return '';
  return `<div class="egdr"><b>🖼️ ${esc(tx('Drawings in this game','رسمات هاللعبة'))}</b><div class="egdl">${L.map(x=>{const me=x.drawer===D.me,k=M.gid+':'+x.n,f=flagged.has(k);
    return `<div class="egd"><img alt="" src="${x.img}"><div><span><b>${esc(x.word||'')}</b><small>${esc(me?tx('You','إنت'):D.n15(D.nameOf(x.drawer)))}</small></span>${me?'':`<button data-egflag="${x.n}" ${f?'disabled':''} aria-label="${esc(tx('Report this drawing','بلّغ عن الرسمة'))}">${f?'✓':'🚩'}</button>`}</div></div>`}).join('')}</div></div>`}
function flagDrawing(M,n){const x=(D.turnPics[M.gid]||{})[n];if(!x||x.drawer===D.me)return;const gid=M.gid,name=D.n15(D.nameOf(x.drawer));let why='drawing';
  const R=[['drawing',tx('Rude drawing','رسمة غير لائقة')],['bad',tx('Bad words','كلام سيء')],['cheat',tx('Wrote the answer','كتب الجواب')],['other',tx('Something else','شي ثاني')]];
  const w=X.popup(`<img class="egfi" alt="" src="${x.img}"><h2>${esc(tx('Report this drawing?','تبلّغ عن هالرسمة؟'))}</h2><p>${esc(tx(`“${x.word||''}” by ${name}`,`«${x.word||''}» رسم ${name}`))}</p><div class="egfr">${R.map(([k,t])=>`<button type="button" data-why="${k}" aria-pressed="${k===why}">${esc(t)}</button>`).join('')}</div><p class="egfn">🔒 ${esc(tx(`Only the Admin sees this. ${name} won't know it was you.`,`بس الأدمن يشوفه. ${name} ما راح يدري إنه إنت.`))}</p>`,
    [{t:tx('Cancel','إلغاء')},{t:'🚩 '+tx('Send report','أرسل البلاغ'),pri:1,fn:async()=>{const k=gid+':'+n;if(flagged.has(k))return;flagged.add(k);
      try{await D.set(D.r('reports/'+D.push(D.r('reports')).key),{from:D.me,fromName:D.acct.name,about:x.drawer,aboutName:name,reason:why,word:String(x.word||'').slice(0,40),img:x.img,room:D.code||'',at:D.serverTimestamp()});D.toast('🚩 '+tx('Sent to the Admin. Thank you.','انرسل للأدمن. شكرًا.'))}catch(e){flagged.delete(k);D.wErr(e)}if(D.M&&D.M.phase==='end')X.onEnd()}}]);
  document.querySelectorAll('.egfr [data-why]').forEach(b=>b.onclick=()=>{why=b.dataset.why;b.parentNode.querySelectorAll('[data-why]').forEach(o=>o.setAttribute('aria-pressed',o===b))})}
// my drawings of this game are also kept on the phone, so a reload in the middle of a game doesn't lose them
function keepDraws(M){try{const L=((D.myDraws||{})[M.gid]||[]).filter(d=>d&&d.img);if(!L.length)return;const k=M.gid+':'+L.length;if(k===keepDraws.k)return;
  const old=JSON.parse(localStorage.getItem('eya_md')||'null'),m={};if(old&&old.gid===M.gid&&old.me===D.me)for(const d of old.L)m[d.n]=d;for(const d of L)m[d.n]={n:d.n,word:d.word,img:d.img,strokes:d.strokes};
  let v={gid:M.gid,me:D.me,L:Object.values(m).sort((a,b)=>a.n-b.n)},j=JSON.stringify(v);if(j.length>1.5e6){v.L=v.L.map(({strokes,...x})=>x);j=JSON.stringify(v)}localStorage.setItem('eya_md',j);keepDraws.k=k}catch(e){}}
function myGameDraws(M){const L=((D.myDraws||{})[M.gid]||[]).filter(d=>d&&d.img);
  try{const o=JSON.parse(localStorage.getItem('eya_md')||'null');if(o&&o.gid===M.gid&&o.me===D.me){const miss=o.L.filter(d=>!L.some(x=>x.n===d.n));if(miss.length){const A=D.myDraws[M.gid]=D.myDraws[M.gid]||[];for(const d of miss)A.push({pid:'',posted:false,draft:false,strokes:[],...d});A.sort((a,b)=>a.n-b.n);return A.filter(d=>d&&d.img)}}}catch(e){}return L}
function shareStep(M,st,box){
  const L=myGameDraws(M);if(!L.length){box.innerHTML=`<h2>🖼️ ${esc(tx('Share one drawing','شارك رسمة وحدة'))}</h2><p>${esc(tx("You didn't draw in this game, so there is nothing to share this time.",'ما رسمت في هاللعبة، فما في شي تشاركه هالمرة.'))}</p><div style="flex:1"></div><button class="egbig" data-egskip>💬 ${esc(tx('Go to the chat','روح للشات'))}</button>`;return}
  if(st.pick==null)st.pick=L[0].n;const sel=L.find(d=>d.n===st.pick)||L[0];
  box.innerHTML=`<h2>🖼️ ${esc(tx('Share one drawing','شارك رسمة وحدة'))}</h2><p>${esc(tx('These are your drawings from this game. Pick one to show everyone in the chat.','هذي رسماتك من هاللعبة. اختر وحدة عشان يشوفها الكل في الشات.'))}</p>
    <div class="eggrid">${L.map(d=>`<button class="egpick${d.n===sel.n?' on':''}" data-egpick="${d.n}">${d.n===sel.n?'<span class="ck">✓</span>':''}<img alt="" src="${d.img}"><b>${esc(d.word||'')}</b><small>❤️ ${D.turnLikes(d.n)}</small></button>`).join('')}</div>
    <div style="flex:1"></div><button class="egbig" data-egshare>💬 ${esc(tx(`Share ${String(sel.word||'').toUpperCase()} to the chat`,`شارك ${sel.word||''} في الشات`))}</button><button class="eglink" data-egskip>${esc(D.T('skip'))}</button>`;
}
async function doShare(){
  const M=D.M;if(!M||!D.code)return;const st=ES[M.gid];const d=myGameDraws(M).find(x=>x.n===st.pick);if(!d)return;
  const b=$('eg2').querySelector('[data-egshare]');if(b)b.disabled=true;
  try{const k=D.push(D.r(`rooms/${D.code}/chat`)).key;
    await D.update(D.ref(D.db),{[`rooms/${D.code}/shared/${D.me}`]:{img:d.img,word:String(d.word||'').slice(0,40),n:d.n,lk:D.turnLikes(d.n),at:D.serverTimestamp()},[`rooms/${D.code}/chat/${k}`]:{uid:D.me,name:D.myName(),text:'',share:D.me,at:D.serverTimestamp()}});
    st.shared=d.n;st.step='chat';X.onEnd()}catch(e){if(b)b.disabled=false;D.wErr(e)}
}
function renderChat3(){
  const M=D.M,box=$('eg3');if(!box||box.hidden||!M)return;
  const chat=(D.chat||[]).filter(m=>m&&typeof m.text==='string'&&!(D.myBlocks||{})[m.uid]);
  const sig=JSON.stringify([chat.map(m=>m.key),shared,egReply,D.isHost(),Object.entries(D.players||{}).map(([k,v])=>k+(v&&v.ready?1:0))]);if(sig===egSig&&box.querySelector('.eglist'))return;egSig=sig;
  const st=ES[M.gid]||{};
  const av=id=>`<span class="eav">${D.avFor(id,D.nameOf(id))}</span>`;
  const msg=m=>{
    if(m.share){const sh=shared[m.share];if(!sh)return '';const mine=m.share===D.me,h=Object.keys(sh.h||{}).length+(sh.lk|0),on=!!(sh.h||{})[D.me];
      return `<div class="egm">${av(m.uid)}<div class="egsh"><small>${esc(mine?tx('You shared a drawing','شاركت رسمة'):D.nameOf(m.uid)+' '+tx('shared a drawing','شارك رسمة'))}</small><img alt="" src="${sh.img}" data-egre="${esc(m.share)}"><div class="egshb"><b>${esc(sh.word||'')}</b><button class="egheart" data-eghe="${esc(m.share)}" ${mine?'disabled':''}>${on?'❤️':'🤍'} ${h}</button></div>
        ${mine?`<button class="egsave" data-egsave ${st.saved?'disabled':''}>${st.saved?'✓ '+esc(tx('Saved to your Showroom','انحفظت في معرضك')):'🖼️ '+esc(tx('Save to my Showroom','احفظها في معرضي'))}</button><span class="egonly">${esc(tx('only you see this button','بس إنت تشوف هالزر'))}</span>`:''}</div></div>`}
    if(m.post)return '';
    return `<div class="egm">${av(m.uid)}<div class="egbub"><small>${esc(D.nameOf(m.uid)==='?'?(m.name||'?'):D.nameOf(m.uid))}</small>${m.re&&m.re.u?`<span class="egre">↩ ${esc(D.n15(D.nameOf(m.re.u)))}'s ${esc(String(m.re.w||'').toUpperCase())}</span><br>`:''}${esc(D.maskBad(m.text))}</div></div>`};
  const host=D.isHost(),P=D.players||{},imIn=!!(P[D.me]&&P[D.me].ready),ins=Object.keys(P).filter(id=>id!==(M.hostId)&&P[id]&&P[id].ready&&!P[id].left).length;
  box.innerHTML=`<div class="eg3hd"><b>💬 ${esc(tx('Room chat','شات الغرفة'))}</b><span>${esc(D.T('gameOver')||tx('Game over','انتهت اللعبة'))}</span></div>
    <div class="eglist">${chat.map(msg).join('')||`<p class="egwait">${esc(tx('Say gg to everyone!','قول gg للكل!'))}</p>`}</div>
    ${egReply?`<div class="egreplying">↩ ${esc(D.n15(D.nameOf(egReply.u)))}'s ${esc(String(egReply.w||'').toUpperCase())}<button data-egrex>✕</button></div>`:''}
    <form class="egform" data-egform><input data-eginp maxlength="150" placeholder="${esc(tx('Type a message','اكتب رسالة'))}"><button aria-label="${esc(tx('Send','أرسل'))}">➤</button></form>
    <div class="egbtns"><button class="rm${!host&&imIn?' in':''}" data-egrm>${!host&&imIn?'✓ '+esc(tx("I'm in",'أنا داخل')):'🔁 '+esc(D.T('rematch'))}${host&&ins?` · ${ins} ${esc(tx('in','داخلين'))}`:''}</button><button data-eglb>🏠 ${esc(tx('Lobby','اللوبي'))}</button><button class="lv" data-eglv>${esc(D.T('leave'))}</button></div>
    ${!host&&imIn?`<p class="egwait">${esc(tx('The game starts again when the host taps Rematch.','اللعبة تبدأ من جديد لما المضيف يضغط إعادة.'))}</p>`:''}`;
  const L=box.querySelector('.eglist');L.scrollTop=L.scrollHeight;
}
setInterval(()=>{const b=$('eg3');if(b&&!b.hidden&&!$('end').hidden)renderChat3()},400);
function wireEnd(){
  const end=$('end');
  end.addEventListener('click',async e=>{const M=D.M;if(!M)return;const st=ES[M.gid]||(ES[M.gid]={step:'res'});
    const q=s=>e.target.closest(s);
    if(performance.now()-endAt<1300&&q('.egbig'))return; // Next sits where the guess box was: a last fast tap must not skip the scoreboard
    const fl=q('[data-egflag]');if(fl){if(!fl.disabled)flagDrawing(M,+fl.dataset.egflag);return}
    if(q('[data-egnext]')){st.step='share';X.onEnd();return}
    const pk=q('[data-egpick]');if(pk){st.pick=+pk.dataset.egpick;X.onEnd();return}
    if(q('[data-egshare]')){doShare();return}
    if(q('[data-egskip]')){st.step='chat';X.onEnd();return}
    const he=q('[data-eghe]');if(he&&!he.disabled){const u=he.dataset.eghe,on=!!((shared[u]||{}).h||{})[D.me];D.set(D.r(`rooms/${D.code}/shared/${u}/h/${D.me}`),on?null:true).catch(D.wErr);return}
    const re=q('[data-egre]');if(re){const u=re.dataset.egre;egReply={u,w:(shared[u]||{}).word||''};egSig='';renderChat3();const i=end.querySelector('[data-eginp]');if(i)i.focus();return}
    if(q('[data-egrex]')){egReply=null;egSig='';renderChat3();return}
    if(q('[data-egsave]')){saveMine(st);return}
    if(q('[data-egrm]')){if(D.isHost()){$('rematch').click();return} // everyone can tap: a guest says "I'm in", the host starts it
      const on=!!((D.players||{})[D.me]||{}).ready;D.update(D.r(`rooms/${D.code}/players/${D.me}`),{ready:on?null:true}).catch(D.wErr);return}
    if(q('[data-eglb]')){if(D.isHost())$('toLobby').click();else D.goLobbyLocal();return}
    if(q('[data-eglv]')){$('leave3').click();return}
  });
  end.addEventListener('submit',e=>{const f=e.target.closest('[data-egform]');if(!f)return;e.preventDefault();
    const i=f.querySelector('[data-eginp]'),v=i.value.trim().replace(/\s+/g,' ').slice(0,150);if(!v||!D.code)return;
    if(/(https?:|www\.)/i.test(v)){D.toast(D.T('noLinks'),true);return}
    const m={uid:D.me,name:D.myName(),text:v,at:D.serverTimestamp()};if(egReply)m.re={u:egReply.u,w:String(egReply.w||'').slice(0,40)};
    i.value='';egReply=null;D.push(D.r(`rooms/${D.code}/chat`),m).catch(D.wErr)});
}
async function saveMine(st){
  const M=D.M;const d=myGameDraws(M).find(x=>x.n===st.shared);if(!d||st.saved)return;
  let full=false;try{const sn=await D.get(D.r('drafts/'+D.me));full=Object.keys(sn.val()||{}).length>=(X.showroomMax?X.showroomMax():20)}catch(e){}
  if(full){X.popup(`<div class="mjpop-ic">🖼️🚫</div><h2>${esc(tx('Your Showroom is full','معرضك مليان'))}</h2><p class="mjsub">${esc(tx("You can't save this drawing. You have no space.",'ما تقدر تحفظ هالرسمة. ما عندك مكان.'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
  try{const pid=await D.ensurePost(d);await D.set(D.r(`drafts/${D.me}/${pid}`),D.serverTimestamp());st.saved=true;egSig='';renderChat3();D.toast('🖼️ '+tx('Saved to your Showroom','انحفظت في معرضك'))}catch(e){D.wErr(e)}
}
export function init(){}

/* ---------- Express your art: same tools card as the game, Last touch, Saved (Express your art - 1/2/3) ---------- */
const xcss=document.createElement('style');xcss.textContent=`
#artPg{background:#f4f3fa}
.azbar.z1{display:none!important}
.mjbtns:has(button:nth-child(3)){flex-direction:column!important}.mjbtns:has(button:nth-child(3)) button{width:100%}
#artPg .bar.exbar2{display:grid!important;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:8px 12px}
#artPg .bar.exbar2 .ptitle{display:none}
#artPg .bar.exbar2 [data-back]{background:#efeef6!important;border:0!important;border-radius:16px!important;padding:10px 14px!important;font-weight:800;color:#1d1b2e}
#artPg .bar.exbar2 #asave{background:#3b5bfd!important;color:#fff!important;border:0!important;border-radius:16px!important;padding:10px 16px!important;font-weight:900;font-size:17px}
#exName{min-width:0;width:100%;box-sizing:border-box;border:2.5px solid #3b5bfd;border-radius:16px;padding:10px 10px;font-size:16px;font-weight:800;background:#fff;color:#1d1b2e}
#exName[hidden]{display:none}
#exBar{padding:0 12px!important}#exBar[hidden]{display:none!important}
#exCost{display:flex!important;flex-direction:column;align-items:stretch!important;gap:2px!important;background:#fff3c7!important;border:0!important;border-radius:16px!important;padding:8px 14px!important;color:#7a5200!important;font-weight:800}
#exCost .exch{text-align:end;color:#6a6688;font-size:14px}
#artPg #abh{margin:6px 12px 0}
#artPg #abw{background:#fff;border-radius:24px;box-shadow:0 4px 18px rgba(40,30,90,.07)}
#artPg .tcard{background:#fff;border-radius:22px;padding:10px;margin:8px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 18px rgba(40,30,90,.06)}
#exCost i{font-style:normal}#exCost .sm{display:none}
#artPg .azbar{background:rgba(255,255,255,.93);border:0;border-radius:12px;padding:4px;box-shadow:0 2px 10px rgba(0,0,0,.18)}[dir=rtl] #artPg .azbar{right:auto;left:10px}
/* slimmer bars and buttons on shorter screens, see artFit() in app.js */
#artPg.fit1 #exCost{flex-direction:row!important;justify-content:space-between;align-items:center!important;padding:5px 12px!important;font-size:14px;border-radius:12px!important;white-space:nowrap}#artPg.fit1 #exCost .lg{display:none}#artPg.fit1 #exCost .sm{display:inline}
#artPg.fit1 .artwrap{gap:4px;padding:4px 12px 4px}#artPg.fit1 #anote:empty{display:none}#artPg.fit1 #exChalStrip{padding:4px 12px;font-size:13px;border-radius:12px;margin-bottom:4px}#exChalStrip .thl{font-style:normal}@media(max-width:480px){#artPg.fit1 #exChalStrip .thl{display:none}#artPg.fit1 #exChalStrip [data-chleft]{font-size:12px}}
#artPg.fit1 .bar.exbar2{padding:4px 12px}#artPg.fit1 #abh{margin-top:2px}#artPg.fit1 .tcard{margin:4px 12px}
#artPg.fit2 .tcard{padding:8px;gap:6px}#artPg.fit2 .szb{width:30px;height:30px}#artPg.fit2 .bar.exbar2 [data-back]{padding:7px 12px!important;min-height:0}#artPg.fit2 .bar.exbar2 #asave{padding:7px 14px!important;font-size:16px;min-height:0}#artPg.fit2 #exName{padding:6px 10px;min-height:0;border-radius:13px}
#artPg.fit3 [data-brushes] button,#artPg.fit3 .tools2 button{padding:3px 2px!important;font-size:12px!important;line-height:1.15}#artPg.fit3 .tools2 .te{line-height:21px;font-size:18px}#artPg.fit3 [data-brushes] svg,#artPg.fit3 .bre{width:20px;height:20px;line-height:20px;font-size:17px}#artPg.fit3 [data-brushes] .ct{top:-6px}
#artPg.fit4 [data-brushes] button>span:not(.ct),#artPg.fit4 .tools2 .tl{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#artPg.fit4 .tools2 button{position:relative}#artPg.fit4 [data-brushes] button,#artPg.fit4 .tools2 button{min-height:34px!important;justify-content:center;border-radius:12px!important}
/* game screen on shorter phones: slimmer step by step so the board stays big (gameFit in app.js) */
#game.gfit1 .gtop{padding:3px 12px 0}#game.gfit1 #strip{padding:4px 10px 2px}#game.gfit1 .pl2 .pav,#game.gfit1 .pl2 .pav>.av,#game.gfit1 .pl2 .pav>span:first-child{width:38px!important;height:38px!important;font-size:19px}#game.gfit1 #drawDock{padding:6px 12px 3px!important}#game.gfit1 #drawDock .tcard{padding:8px;gap:6px}#game.gfit1 #drawDock .szb{width:30px;height:30px}#game.gfit1 #drawDock .bar{padding:5px 0 0;min-height:36px;box-sizing:border-box}#game.gfit1 #drawDock #glist button{padding:4px 12px!important;font-size:14px}#game.gfit1 #drawDock #glist .note{padding:2px}#game.gfit1 #g2list{min-height:64px;max-height:104px;padding:8px 14px}
#game.gfit2 #strip{gap:6px;padding:2px 12px}#game.gfit2 .pl2{width:auto;display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:6px;row-gap:0;align-items:center;justify-items:start;padding-inline-end:6px}#game.gfit2 .pl2 .pav{grid-row:1/3;margin:3px}#game.gfit2 .pl2 .pav,#game.gfit2 .pl2 .pav>.av,#game.gfit2 .pl2 .pav>span:first-child{width:30px!important;height:30px!important;font-size:15px}#game.gfit2 .pl2 b{align-self:end;line-height:1.15}#game.gfit2 .pl2 small{align-self:start;line-height:1.15}#game.gfit2 .pl2 .pok{width:15px;height:15px;font-size:9px}
#game.gfit3 #drawDock [data-brushes] button,#game.gfit3 #drawDock .tools2 button{padding:3px 2px!important;font-size:12px!important;line-height:1.15}#game.gfit3 #drawDock .tools2 .te{line-height:21px;font-size:18px}#game.gfit3 #drawDock [data-brushes] svg,#game.gfit3 #drawDock .bre{width:20px;height:20px;line-height:20px;font-size:17px}#game.gfit3 #gword{font-size:25px}#game.gfit3 #timer.circ{width:46px!important;height:46px!important}#game.gfit3 #timer.circ>span{font-size:17px}#game.gfit3 #leave2{padding:6px 12px!important;font-size:15px}#game.gfit3 #g2list{min-height:40px;max-height:62px;padding:6px 14px;gap:2px}#game.gfit3 #g2list div{font-size:14px}
#game.gfit4 #drawDock [data-brushes] button>span:not(.ct),#game.gfit4 #drawDock .tools2 .tl{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#game.gfit4 #drawDock .tools2 button{position:relative}#game.gfit4 #drawDock [data-brushes] button,#game.gfit4 #drawDock .tools2 button{min-height:34px!important;justify-content:center;border-radius:12px!important}#game.gfit4 #wordbox{gap:0}#game.gfit4 #gcat{padding:0 10px;font-size:12.5px;margin-top:0}#game.gfit4 #wlen{margin:1px 0 4px}#game.gfit4 #gword{font-size:22px}
#game.gfit5 #drawDock{padding:4px 12px 2px!important}#game.gfit5 #drawDock .tcard{padding:6px 8px;gap:4px}#game.gfit5 #drawDock .szb{width:26px;height:26px;font-size:17px}#game.gfit5 #drawDock .colors button{max-width:26px}#game.gfit5 #drawDock [data-brushes] button,#game.gfit5 #drawDock .tools2 button{min-height:30px!important;padding:1px!important}#game.gfit5 #drawDock .bar{min-height:31px;padding:3px 0 0}#game.gfit5 #gsub{line-height:1.1}#game.gfit5 .gtop{padding:1px 12px 0}#game.gfit5 .pl2 .pav,#game.gfit5 .pl2 .pav>.av,#game.gfit5 .pl2 .pav>span:first-child{width:26px!important;height:26px!important;font-size:13px}#game.gfit5 .boardwrap{margin-top:2px}
#artPg.fit5 .tcard{padding:6px 8px;gap:4px;margin:2px 12px}#artPg.fit5 .szb{width:26px;height:26px;font-size:17px}#artPg.fit5 #acolors button{max-width:26px}#artPg.fit5 [data-brushes] button,#artPg.fit5 .tools2 button{min-height:30px!important;padding:1px!important}#artPg.fit5 #exCost{padding:2px 12px!important;font-size:13px}#artPg.fit5 #exChalStrip{padding:3px 12px;margin-bottom:3px}#artPg.fit5 .bar.exbar2{padding:2px 12px}#artPg.fit5 .artwrap{gap:3px;padding:2px 12px}
#artPg [data-brushes]{display:grid!important;grid-template-columns:repeat(5,1fr);gap:6px}
#artPg [data-brushes] button{display:flex;flex-direction:column;align-items:center;gap:1px;background:#f3f2fa!important;border:0!important;border-radius:14px!important;padding:6px 2px!important;color:#8a86a3;font-weight:800;font-size:13px;min-height:0;position:relative}
#artPg [data-brushes] button[aria-pressed="true"]{background:#3b5bfd!important;color:#fff}
#artPg [data-brushes] svg,#artPg .bre{width:22px;height:22px;font-size:19px;font-style:normal;line-height:22px}
#artPg [data-brushes] button{overflow:visible}#artPg [data-brushes] .ct{position:absolute;top:-7px;right:-3px;display:flex;align-items:center;gap:2px;font-size:11px;font-weight:900;color:#7b5cff;background:#efeaff;border:1.5px solid #fff;box-shadow:0 1px 3px #0002;border-radius:8px;padding:1px 5px 1px 3px;line-height:1.3}#artPg [data-brushes] .ct[hidden]{display:none}#artPg [data-brushes] .ct i{font-style:normal;font-size:11px;line-height:1}#artPg [data-brushes] .ct i *{width:12px!important;height:12px!important;font-size:11px!important}
#artPg #acolors{display:flex!important;gap:4px;justify-content:space-between;flex-wrap:nowrap}
#artPg #acolors button{width:auto!important;height:auto!important;aspect-ratio:1;flex:1 1 0!important;max-width:30px;min-height:0;min-width:0;border-radius:50%!important;border:2px solid #fff!important;box-shadow:0 0 0 1.5px #dcdae6;padding:0;flex:none}
#artPg #acolors button[aria-pressed="true"]{box-shadow:0 0 0 3px #3b5bfd!important}
#artPg #acolors .wheel{background:conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red)!important}
#artPg #acolors .lastc{box-shadow:0 0 0 1.5px #dcdae6,0 0 0 4px #fff,0 0 0 5.5px #cfcce0}
#artPg .szrow{display:flex;align-items:center;gap:8px}#artPg .szrow [data-szdot],#artPg .szrow [data-szval]{display:none}
#artPg .szb{width:36px;height:36px;border-radius:50%!important;background:#f3f2fa!important;border:0!important;font-size:20px;padding:0;min-height:0}
#artPg .bsize{flex:1;accent-color:#3b5bfd}
#artPg .tools2{display:grid!important;grid-template-columns:repeat(6,1fr);gap:5px}
#artPg .tools2 button{display:flex;flex-direction:column;align-items:center;gap:0;background:#f3f2fa!important;border:0!important;border-radius:14px!important;padding:6px 2px!important;font-weight:800;font-size:13px;color:#1d1b2e!important;min-height:0}
#artPg .tools2 button[aria-pressed="true"]{background:#dfe5ff!important}
#artPg .tools2 button>svg{display:none!important}#artPg .tools2 .te{font-style:normal;font-size:20px;line-height:24px}#artPg .tools2 .te svg,#artPg .tools2 .te .has-svg{width:22px;height:22px;display:inline-block}
.shtabs{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#efeef6;border-radius:14px;padding:4px}
.shtabs button{border:0!important;background:none!important;border-radius:10px!important;padding:8px 2px!important;font-weight:900;color:#6a6688;min-height:0}
.shtabs button.on{background:#1d1b2e!important;color:#fff}
.shscroll{scroll-behavior:auto;touch-action:pan-y}
#artBar .unfstrip{position:relative;z-index:3;display:flex;align-items:center;gap:10px;margin:2px 14px 14px;background:#fff;border:2px solid #d9d0ff;border-radius:18px;padding:8px 10px;box-shadow:0 4px 12px #5b3fd81a;text-align:start}
#artBar .unfstrip img,#artBar .unfstrip .uimg{width:44px;height:44px;border-radius:10px;object-fit:cover;flex:none;border:3px solid #c99a3b;background:#fff;display:grid;place-items:center;font-style:normal;font-size:22px}
#artBar .unfstrip .ut{flex:1;min-width:0;display:flex;flex-direction:column}#artBar .unfstrip .ut small{color:#8a86a3;font-weight:800;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#artBar .unfstrip .ut b{color:#1d1b2e;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#artBar .unfstrip .ugo{flex:none;background:#5b3fd8;color:#fff;border-radius:12px;padding:8px 12px;font-weight:900;font-size:14px}
.unfpop{display:flex;flex-direction:column;align-items:center;gap:4px}.unfpop img{width:150px;height:150px;border-radius:14px;border:1.5px solid #ecebf3;object-fit:contain;background:#fff}.unfpop small{color:#8a86a3}
.exl2,.exs2{background:#f4f3fa!important}.exl2>.scr>.mjhead,.exs2>.scr>.mjhead{display:none!important}
.exl2>.scr,.exs2>.scr{padding:10px 14px calc(18px + env(safe-area-inset-bottom))!important}
.lthead{display:flex;align-items:center;gap:8px;margin-bottom:12px}.lthead b{font-size:20px;white-space:nowrap;flex:1;text-align:center}
.ltback{border:0;background:#efeef6;border-radius:14px;padding:9px 12px;font-weight:800;color:#1d1b2e;white-space:nowrap}
.ltprev{display:flex;justify-content:center}.ltfr{display:block;width:min(56vw,230px);aspect-ratio:1;box-sizing:content-box}.ltfr img{width:100%;height:100%;display:block;background:#fff}
.ltname{text-align:center;font-size:24px;font-weight:900;margin-top:12px}.ltby{text-align:center;color:#8a86a3;font-weight:800}
.ltsec{color:#6a6688;font-weight:900;margin:14px 2px 8px}
.ltgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ltf{display:flex;flex-direction:column;align-items:center;gap:4px;background:#fff;border:2px solid #ecebf3;border-radius:16px;padding:8px 2px}.ltf.on{border-color:#3b5bfd;box-shadow:0 0 0 1px #3b5bfd}
.ltf .lfr{width:56px;height:56px;box-sizing:border-box;display:block}.ltf .lsmp{display:block;width:100%;height:100%;background:linear-gradient(#bfe0ff 58%,#79c26a 58%)}
.ltf b{font-size:13px}.ltf small{color:#8a86a3;font-size:12px}
.ltcost{margin-top:14px;background:linear-gradient(90deg,#fff3c7,#ffe9b0);border:2px solid #ffd76a;border-radius:20px;padding:10px 14px;color:#7a5200}
.ltcost.bad{background:#fde8ea;border-color:#f6a4ad;color:#a3111f}
.ltct,.ltwarn{font-weight:900}.ltrow{display:flex;align-items:center;gap:14px;margin-top:4px}
.ltit{display:flex;align-items:center;gap:6px}.ltit i{font-style:normal;font-size:30px}.ltit b{font-size:28px;font-weight:900}.ltit b.r{color:#e0283c}.ltit small{font-weight:800;align-self:flex-end;margin-bottom:4px}
.lthave{margin-inline-start:auto;text-align:end;font-weight:900;display:flex;flex-direction:column}.lthave small{font-weight:800}.lthv{display:flex;align-items:center;gap:3px;white-space:nowrap}
.ltbtns{display:grid;grid-template-columns:1fr 1.3fr;gap:10px;margin-top:16px}
.ltlater{border:2px solid #ecebf3;background:#fff;border-radius:20px;padding:14px 8px;font-weight:900;font-size:16px;color:#1d1b2e}
.ltsave{border:0;background:#3b5bfd;color:#fff;border-radius:20px;padding:14px 8px;font-weight:900;font-size:17px}.ltsave:disabled{opacity:.6}
.svtop{text-align:center}.svtop h1{margin:10px 0 0;font-size:38px}.svtop p{color:#6a6688;font-weight:800;margin:4px 0 14px}
.svwall{background:#efe3d2;border-radius:24px;padding:22px 18px 18px;display:flex;flex-direction:column;align-items:center;gap:14px;box-shadow:0 6px 0 #ddcdb5}
.svfr{display:block;width:min(58vw,240px);aspect-ratio:1;box-shadow:0 10px 24px rgba(0,0,0,.18)}.svfr img{width:100%;height:100%;display:block;background:#fff}
.svtag{background:#fff;border-radius:10px;padding:6px 18px;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.08)}.svtag b{display:block}.svtag small{color:#8a86a3;font-weight:800}
.svused{text-align:center;color:#8a5a00;font-weight:800;margin:14px 0}
.svbtns{display:flex;flex-direction:column;gap:10px;margin-top:16px}.svbtns .ltsave{font-size:19px;padding:16px}
.svw{border:0;background:#fff;border-radius:20px;padding:16px;font-weight:900;font-size:18px;color:#1d1b2e}.svh{border:0;background:none;color:#8a86a3;font-weight:900;font-size:17px}
`;document.head.appendChild(xcss);
(function artLayout(){
  const pg=$('artPg');if(!pg)return;const wrap=pg.querySelector('.artwrap')||pg;
  const card=document.createElement('div');card.className='tcard';
  const br=pg.querySelector('[data-brushes]'),co=$('acolors'),sz=pg.querySelector('.szrow'),t2=pg.querySelector('.tools2');
  if(!br||!co||!sz||!t2)return;
  const anchor=$('anote');[br,co,sz,t2].forEach(e=>card.appendChild(e));anchor.after(card);
  const tl=pg.querySelector('.tools:not(.tools2)');if(tl)tl.hidden=true;
  const ord=['bucket','eraser','shape','undo','redo','clear'],E2={bucket:'🪣',eraser:'🧽',shape:'⭐',undo:'↩️',redo:'↩️',clear:'🗑️'};
  const get=k=>k==='shape'?t2.querySelector('[data-shape]'):t2.querySelector(`[data-at="${k}"]`);
  ord.forEach(k=>{const b=get(k);if(!b)return;b.classList.remove('redt');t2.appendChild(b)});
  const icons=()=>ord.forEach(k=>{const b=get(k);if(b&&!b.querySelector('.te'))b.insertAdjacentHTML('afterbegin',`<i class="te">${E2[k]}</i>`)});
  icons();new MutationObserver(icons).observe(t2,{childList:true,subtree:true});
})();
