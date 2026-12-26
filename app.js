// Draw & Guess / ارسم وخمّن — Firebase version (part 2: friends, messages, levels, leaderboard, admin)
// Firebase project settings live in config.js. Word lists live in words.js.
import config from './config.js?v=11';
import {GROUPS,CATEGORIES,ROOM_SETTINGS,WORDS as RAW} from './words.js?v=77';
import * as W from './words.js?v=77';
import {N as OFF,paintStroke,Picture,makeScreen} from './engine.js?v=77';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth,initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserSessionPersistence,inMemoryPersistence,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,deleteUser} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getDatabase,ref,get,set,update,remove,push,onValue,onChildAdded,onChildChanged,onChildRemoved,onDisconnect,serverTimestamp,query,orderByChild,startAt,endAt,equalTo,limitToFirst,limitToLast,runTransaction,increment,orderByValue,goOffline,goOnline} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAX_PLAYERS=10;

/* ---------- text in both languages ---------- */
const L={
en:{exWait:'✨ Your canvas is waiting',exTitle:'Express your art',exSub:'Draw anything you want and hang it in your Showroom',exGo:'🖌️ Start drawing',museCap:'🏛️ THE MUSEUM',museSub:'Buy, sell and make offers',enter:'Enter ›',friendsChat:'Friends & chat',frSub:'Friends and messages',feed:'Feed',feedSub:'New posts from friends',workshop:'Workshop',home:'Home',profileT:'Profile',alerts:'Alerts',settingsT:'Settings',eyaTitle:'Express your art',eyaTag:'Welcome back, artist. Your canvas missed you 🎨',title:'Express your art',tag:'Draw a word. Your friends race to guess it.',login:'Log in',signup:'Create account',username:'Username',password:'Password',
userRule:'Username: 2–15 letters, numbers or _. Password: 6–10 characters. Use a password you don\'t use anywhere else.',taken:'That username is taken. Try another.',badLogin:'Wrong username or password.',badUser:'Username must be 2–15 letters, numbers or _.',badPw:'Password must be 6–10 characters.',
hello:'Hi',logout:'Log out',invites:'Invites',invitedYou:'invited you to room',dismiss:'Dismiss',join:'Join',quick:'Quick play',create:'Create room',code:'Code',rejoin:'Rejoin room',foot:'Play together on iPhone, Android or computer',
setup:'Setup not finished: paste your Firebase settings into config.js.',offline:'No connection. Check your internet.',failed:'Something went wrong. Try again.',connecting:'Connecting…',looking:'Looking for a room…',needAcct:'Log in first.',notFound:'Room not found. Check the code.',ended:'That room has ended.',roomClosed:'The room was closed.',
leave:'Leave',leaveHome:'Leave',roomCode:'Room code',copyLink:'Copy link',copyCode:'Copy code',linkCopied:'Link copied. Send it to your friends.',codeCopied:'Code copied.',inviteMsg:'Join my Draw & Guess game! Room code:',
players:'Players',findPlayers:'Invite players',searchPh:'Search by username',invite:'Invite',invited:'Invited',inviteSent:'Invite sent to',noResults:'No players found',inRoom:'in room',host:'host',you:'you',away:'away',
settings:'Game settings',roomType:'Room type',private:'Private',public:'Public',privDesc:'Only people with the code or link can join.',pubDesc:'Anyone can land here with Quick play. During a game, you approve who joins.',
difficulty:'Difficulty',easy:'Easy',medium:'Medium',hard:'Hard',easyDesc:'Simple words for kids.',mediumDesc:'Famous things everyone knows.',hardDesc:'Tough words for expert players.',
wordLang:'Word language',cats:'Categories',all:'All',selected:'selected',customHint:'When Custom comes up, the drawer types their own word, or changes the category.',timer:'Time per turn',unlimited:'Unlimited',turns:'Turns per player',start:'Start game',
needTwo:'You need at least 2 players online to start.',needCat:'Pick at least one category.',waitHost:'Waiting for the host to start the game.',hostNow:'You are now the host.',
yourWord:'Your word',tapWord:'Tap your word to block it',guessPh:'Type your guess',send:'Send',skip:'Skip',isDrawing:'is drawing',letters:'letters',choosing:'is choosing a word',chooseTitle:'Type the word you will draw',chooseHint:'Nothing in mind? Change the category.',useWord:'Draw this',changeCat:'Change category',wordPh:'Your word',
getReady:'Get ready',next:'Next',draws:'draws',wordWas:'The word was',guessedIt:'guessed it!',nobody:'Nobody guessed it',skipped:'skipped the word',drawerLeft:'The drawer left',blockedWord:'The word was changed. Players who voted block won\'t see it again.',newWord:'New word for',
confirmQ:'Is this the word?',confirm:'Yes, correct',cancel:'Cancel',willGet:'gets',andYou:'and you get',noGuessYet:'Guesses will show here',
blockWord:'Block this word',blockNote:'Everyone votes for 10 seconds. You get a new word either way and keep your points. Players who vote block never see this word again.',blockUsed:'You already used the block vote this turn.',
skipQ:'Skip this word?',skipNote:'You will lose 20 points, and the next player draws.',skipYes:'Skip (−20)',
voteQ:'wants to block this word:',voteNote:'Block it and it never shows up for you again. Keep it and you can still get it later. No answer counts as block.',keep:'Keep it',block:'Block it',voting:'Voting',keptWord:'New word! Everyone kept the old one for later.',
wantsJoin:'wants to join the game',accept:'Accept',decline:'Decline',askingHost:'Asking the host to let you in…',askNote:'The game already started. You\'ll join as soon as the host accepts.',declined:'The host declined your request.',kicked:'You were removed from the room by the host.',roomFull:'This room is full.',
soonSocial:'Add friend and messages are coming in the next update.',kick:'Remove from room',close:'Close',points:'points',
chat:'Chat',chatPh:'Type a message',chatHidden:'Message hidden: it had the answer',noLinks:'Links are not allowed in chat.',drawerMuted:'You can\'t chat while you are drawing.',hasWord:'You can\'t send the answer in chat.',
pickColor:'Pick a color',useColor:'Use color',undo:'Undo',redo:'Redo',correct:'Correct:',tapAgain:'Tap again to accept',autoRight:'guessed the exact word!',gameOver:'Game over',wins:'wins!',tie:'It\'s a tie!',pts:'pts',rematch:'Rematch',lobby:'Back to lobby',waitNext:'Waiting for the host…'},
ar:{exWait:'✨ لوحتك تنتظرك',exTitle:'عبّر بفنّك',exSub:'ارسم اللي تبيه وعلّقه في معرضك',exGo:'🖌️ ابدأ الرسم',museCap:'🏛️ المتحف',museSub:'اشترِ وبيع وقدّم عروض',enter:'ادخل ›',friendsChat:'الأصدقاء والدردشة',frSub:'أصدقاء ورسائل',feed:'الأخبار',feedSub:'منشورات جديدة من أصدقائك',workshop:'الورشة',home:'الرئيسية',profileT:'حسابي',alerts:'التنبيهات',settingsT:'الإعدادات',eyaTitle:'عبّر بفنّك',eyaTag:'هلا بالفنان. لوحتك اشتاقت لك 🎨',title:'عبّر بفنّك',tag:'ارسم كلمة، وأصدقاؤك يتسابقون لتخمينها.',login:'تسجيل الدخول',signup:'إنشاء حساب',username:'اسم المستخدم',password:'كلمة المرور',
userRule:'اسم المستخدم: من 2 إلى 15 حرفاً أو رقماً أو _. كلمة المرور: من 6 إلى 10 أحرف. لا تستخدم كلمة مرور تستعملها في مكان آخر.',taken:'اسم المستخدم مأخوذ. جرّب اسماً آخر.',badLogin:'اسم المستخدم أو كلمة المرور غير صحيحة.',badUser:'اسم المستخدم يجب أن يكون من 2 إلى 15 حرفاً أو رقماً أو _.',badPw:'كلمة المرور يجب أن تكون من 6 إلى 10 أحرف.',
hello:'مرحباً',logout:'تسجيل الخروج',invites:'الدعوات',invitedYou:'دعاك إلى الغرفة',dismiss:'تجاهل',join:'انضمام',quick:'لعب سريع',create:'إنشاء غرفة',code:'الرمز',rejoin:'العودة إلى الغرفة',foot:'العبوا معاً على آيفون أو أندرويد أو الكمبيوتر',
setup:'الإعداد لم يكتمل: الصق إعدادات Firebase في ملف config.js.',offline:'لا يوجد اتصال. تحقق من الإنترنت.',failed:'حدث خطأ. حاول مرة أخرى.',connecting:'جارٍ الاتصال…',looking:'جارٍ البحث عن غرفة…',needAcct:'سجّل الدخول أولاً.',notFound:'الغرفة غير موجودة. تأكد من الرمز.',ended:'انتهت هذه الغرفة.',roomClosed:'تم إغلاق الغرفة.',
leave:'خروج',leaveHome:'خروج',roomCode:'رمز الغرفة',copyLink:'نسخ الرابط',copyCode:'نسخ الرمز',linkCopied:'تم نسخ الرابط. أرسله لأصدقائك.',codeCopied:'تم نسخ الرمز.',inviteMsg:'انضم للعبتي ارسم وخمّن! رمز الغرفة:',
players:'اللاعبون',findPlayers:'دعوة لاعبين',searchPh:'ابحث باسم المستخدم',invite:'دعوة',invited:'تمت الدعوة',inviteSent:'تم إرسال الدعوة إلى',noResults:'لا يوجد لاعبون',inRoom:'في الغرفة',host:'المضيف',you:'أنت',away:'غير متصل',
settings:'إعدادات اللعبة',roomType:'نوع الغرفة',private:'خاصة',public:'عامة',privDesc:'فقط من لديه الرمز أو الرابط يستطيع الانضمام.',pubDesc:'أي شخص يستطيع الدخول عبر اللعب السريع. أثناء اللعب، أنت توافق على من ينضم.',
difficulty:'الصعوبة',easy:'سهل',medium:'متوسط',hard:'صعب',easyDesc:'كلمات بسيطة للأطفال.',mediumDesc:'أشياء مشهورة يعرفها الجميع.',hardDesc:'كلمات صعبة للمحترفين.',
wordLang:'لغة الكلمات',cats:'الفئات',all:'الكل',selected:'مختارة',customHint:'عندما تظهر فئة الكلمات الخاصة، يكتب الرسّام كلمته بنفسه أو يغيّر الفئة.',timer:'وقت كل دور',unlimited:'بدون حد',turns:'عدد الأدوار لكل لاعب',start:'ابدأ اللعبة',
needTwo:'تحتاج لاعبَين متصلَين على الأقل للبدء.',needCat:'اختر فئة واحدة على الأقل.',waitHost:'بانتظار المضيف ليبدأ اللعبة.',hostNow:'أصبحت أنت المضيف.',
yourWord:'كلمتك',tapWord:'اضغط على كلمتك لحظرها',guessPh:'اكتب تخمينك',send:'إرسال',skip:'تخطي',isDrawing:'يرسم الآن',letters:'حروف',choosing:'يختار كلمة',chooseTitle:'اكتب الكلمة التي سترسمها',chooseHint:'ليس لديك فكرة؟ غيّر الفئة.',useWord:'ارسم هذه',changeCat:'تغيير الفئة',wordPh:'كلمتك',
getReady:'استعد',next:'التالي',draws:'يرسم',wordWas:'الكلمة كانت',guessedIt:'خمّنها!',nobody:'لم يخمّنها أحد',skipped:'تخطّى الكلمة',drawerLeft:'الرسّام غادر',blockedWord:'تغيّرت الكلمة. اللي صوّتوا حظر ما بتطلع لهم مرة ثانية.',newWord:'كلمة جديدة لـ',
confirmQ:'هل هذه هي الكلمة؟',confirm:'نعم، صحيح',cancel:'إلغاء',willGet:'يحصل على',andYou:'وأنت تحصل على',noGuessYet:'ستظهر التخمينات هنا',
blockWord:'حظر هذه الكلمة',blockNote:'الكل يصوّت ١٠ ثواني. بتاخذ كلمة جديدة بكل الأحوال وتبقى نقاطك. اللي يصوّت حظر ما تطلع له هالكلمة مرة ثانية.',blockUsed:'استخدمت تصويت الحظر في هذا الدور.',
skipQ:'تخطي هذه الكلمة؟',skipNote:'ستخسر 20 نقطة، ويرسم اللاعب التالي.',skipYes:'تخطي (−20)',
voteQ:'يريد حظر هذه الكلمة:',voteNote:'إذا حظرتها ما تطلع لك مرة ثانية. إذا أبقيتها ممكن تطلع لك بعدين. عدم الرد يُحسب حظر.',keep:'أبقِها',block:'احظرها',voting:'تصويت',keptWord:'كلمة جديدة! الكل أبقى الكلمة القديمة لبعدين.',
wantsJoin:'يريد الانضمام إلى اللعبة',accept:'قبول',decline:'رفض',askingHost:'جارٍ طلب الإذن من المضيف…',askNote:'اللعبة بدأت. ستنضم فور موافقة المضيف.',declined:'المضيف رفض طلبك.',kicked:'قام المضيف بإخراجك من الغرفة.',roomFull:'هذه الغرفة ممتلئة.',
soonSocial:'إضافة الأصدقاء والرسائل قادمة في التحديث القادم.',kick:'إخراج من الغرفة',close:'إغلاق',points:'نقطة',
chat:'الدردشة',chatPh:'اكتب رسالة',chatHidden:'رسالة مخفية: كانت تحتوي على الإجابة',noLinks:'الروابط غير مسموحة في الدردشة.',drawerMuted:'لا يمكنك الدردشة أثناء الرسم.',hasWord:'لا يمكنك إرسال الإجابة في الدردشة.',
pickColor:'اختر لوناً',useColor:'استخدم اللون',undo:'تراجع',redo:'إعادة',correct:'صحيح:',tapAgain:'اضغط مرة أخرى للتأكيد',autoRight:'كتب الكلمة بالضبط!',gameOver:'انتهت اللعبة',wins:'فاز!',tie:'تعادل!',pts:'نقطة',rematch:'جولة جديدة',lobby:'العودة إلى الغرفة',waitNext:'بانتظار المضيف…'}};

const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
let ui=ls.get('dg_ui')||((navigator.language||'').startsWith('ar')?'ar':'en');
const T=k=>(L[ui]&&L[ui][k])||L.en[k]||k;
const catName=k=>{const c=CATEGORIES[k];return c&&c.name?(c.name[ui==='ar'?1:0]||c.name[0]):k};
const L2=a=>Array.isArray(a)?(a[ui==='ar'?1:0]||a[0]):String(a??'');
const SITE=location.origin+location.pathname;

/* ---------- words ---------- */
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const WORDS={};
for(const c of Object.keys(RAW))WORDS[c]=RAW[c].map(txt=>txt.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [en,ar]=l.split('|');return {en:en.trim(),ar:(ar||en).trim(),k:c+'_'+slug(en)}}));
// a place that is also in Kuwait & Gulf counts as the same word, so it never comes twice in one game
if(WORDS.landmarks&&WORDS.kuwait){const m={};WORDS.kuwait.flat().forEach(w=>{m[w.en]=w.k});WORDS.landmarks.flat().forEach(w=>{if(m[w.en])w.k=m[w.en]})}
const grp=k=>(CATEGORIES[k]&&CATEGORIES[k].group)||'other';
const isCustom=k=>!!(CATEGORIES[k]&&CATEGORIES[k].custom);
/* live word lists: the admin can add or remove words and categories (config/words) with no update needed */
const BASE_WORDS={};for(const c of Object.keys(WORDS))BASE_WORDS[c]=WORDS[c].map(l=>l.slice());
function applyLiveWords(v){
  for(const [c,x] of Object.entries(v||{})){
    if(!x||!/^[a-z0-9_]{2,30}$/.test(c))continue;
    if(x.name&&!CATEGORIES[c]){CATEGORIES[c]={name:x.name,group:x.group||'everyday'};if(!CATS.includes(c))CATS.push(c)}
    if(x.off){if(CATEGORIES[c])CATEGORIES[c].hidden=true}
    const base=BASE_WORDS[c]||[[],[],[]],del=x.del||{};
    WORDS[c]=[0,1,2].map(i=>base[i].filter(w=>!del[w.k]).concat(String((x.add||{})[i]||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [en,ar]=l.split('|');return {en:en.trim(),ar:(ar||en).trim(),k:c+'_'+slug(en)}})));
  }
}
const HIDE_CUSTOM=true; // Custom (party mode) is hidden for now; set to false to bring it back
const CATS=[...Object.keys(CATEGORIES).filter(k=>(isCustom(k)&&!HIDE_CUSTOM)||(CATEGORIES[k]&&CATEGORIES[k].mix)||WORDS[k]),...Object.keys(WORDS).filter(k=>!CATEGORIES[k])];
/* room settings come from ROOM_SETTINGS in words.js */
const setDef=st=>st.default==='app'?ui:Array.isArray(st.default)?st.default.slice():st.default;
const settingDefaults=()=>Object.fromEntries(ROOM_SETTINGS.map(st=>[st.key,setDef(st)]));
function getS(sv,k){const v=sv&&sv[k];if(v!==undefined&&v!==null)return v;const st=ROOM_SETTINGS.find(x=>x.key===k);if(!st)return undefined;return st.type==='cats'&&sv?[]:setDef(st)}
const LV={easy:[[0],[1]],medium:[[0,1],[2]],hard:[[1,2],[0]]};
function poolFor(cat,diff){const W=WORDS[cat];if(!W)return [];const [pri,fb]=LV[diff]||LV.medium;let p=pri.flatMap(i=>W[i]);if(!p.length)p=fb.flatMap(i=>W[i]);return p}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- Firebase ---------- */
const configured=config&&config.apiKey&&!String(config.apiKey).startsWith('PASTE')&&config.databaseURL;
let fb=null,auth=null,db=null;
// Major update: keep players logged in after a refresh. Try the best storage first, then fall back
// (Safari private tabs and some home-screen apps block indexedDB).
if(configured){fb=initializeApp(config);
  try{auth=initializeAuth(fb,{persistence:[indexedDBLocalPersistence,browserLocalPersistence,browserSessionPersistence,inMemoryPersistence]})}catch(e){auth=getAuth(fb)}
  db=getDatabase(fb)}
let authKnown=!configured; // until Firebase tells us who is logged in, show "loading" instead of the login form
const r=p=>ref(db,p);
let off=0;const now=()=>Date.now()+off;
let connected=false;

/* ---------- state ---------- */
let acct=null,me=null;
let code=null,M=null,players={},online=new Set(),presenceReady=false,unsubs=[],pFail=false,writingPlayer=false,reqSent=false;
const guessGapMs=()=>{try{const g=window.DGX&&DGX.E?+DGX.E('guessGap'):1.5;return Math.max(300,Math.round((g>0?g:1.5)*1000))}catch(e){return 1500}};
let strokes=new Map(),guesses=[],myGuesses=[],curN=0,lastGuess=0,chat=[],votes={},reqs={};
let color='#232038',sizeI=1,tool='brush',cur=null;
let hostGoneAt=0,drawerGoneAt=0,hbAt=0,advBusy=false,toastT=0,voteBusy=false,lastVoteShown='';
const blockedBy={},blUnsub={},appliedVotes=new Set(),popShown=new Set();
const clean=o=>JSON.parse(JSON.stringify(o));
const arr=v=>Array.isArray(v)?v.filter(x=>x!=null):v&&typeof v==='object'?Object.keys(v).sort((a,b)=>a-b).map(k=>v[k]):[];

function applyLang(){try{window.DGX&&DGX.homeVer&&setTimeout(DGX.homeVer,0)}catch(e){}
  const h=document.documentElement;h.lang=ui;h.dir=ui==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=T(e.dataset.ph));
  document.querySelectorAll('[data-cat]').forEach(e=>e.textContent=catName(e.dataset.cat));
  buildSettings();
  document.querySelectorAll('[data-lang]').forEach(b=>b.textContent=b.classList.contains('mini')?(ui==='ar'?'EN':'ع'):(ui==='ar'?'English':'العربية'));
  document.title=T('title');
  renderHome();render();
}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{ui=ui==='ar'?'en':'ar';ls.set('dg_ui',ui);applyLang();renderBrushes();if(!$('chatSheet').hidden)renderChat()}));

const SCREENS=['home','lobby','game','end','waitScr'];
function show(id){for(const s of SCREENS)$(s).hidden=s!==id}
function msg(el,t,bad){el.textContent=t||'';el.classList.toggle('err',!!bad)}
// a short message that floats on top, so it's seen even when a page or pop-up covers the main menu
function floatToast(t,bad){if(!t)return;let el=$('ftoast');if(!el){el=document.createElement('div');el.id='ftoast';el.setAttribute('role','status');document.body.appendChild(el)}
  el.textContent=t;el.className=bad?'bad':'';el.hidden=false;void el.offsetWidth;el.classList.add('on');clearTimeout(floatToast.t);floatToast.t=setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{el.hidden=true},250)},3800)}
function toast(t,bad){if(t&&code&&M&&(M.phase==='lobby'||!$('lobby').hidden)){floatToast(t,bad);return}let ps=0;try{ps=pageStack.length}catch(e){}if(t&&(document.querySelector('.mjpage:not([hidden]),.mjwrap')||ps)){floatToast(t,bad);return}
  const el=!code?$('hmsg'):M&&M.phase==='lobby'?$('lmsg'):M&&M.phase==='end'?$('emsg'):null;
  if(el){msg(el,t,bad);clearTimeout(toastT);toastT=setTimeout(()=>{msg(el,'');if(code)render()},4500)}else flash(t)}
function flash(t){const v=$('votebar');v.textContent=t;v.hidden=false;clearTimeout(flash.t);flash.t=setTimeout(()=>{v.hidden=true},3500)}
function wErr(e){console.warn(e);toast(connected?T('failed'):T('offline'),true)}
const myName=()=>acct?acct.name:'';
const nameOf=id=>(players[id]&&players[id].name)||'?';
const isHost=()=>M&&M.hostId===me;
const amDrawer=()=>M&&M.phase==='play'&&M.turn&&M.turn.drawer===me;
const live=()=>M&&M.turn&&now()>=M.turn.start;
const base=()=>'rooms/'+code;
const kickedSet=()=>M&&M.kicked||{};
const gone=id=>!players[id]||players[id].left||!!kickedSet()[id]||!!(M&&M.off&&M.off[id]&&!online.has(id)&&id!==me); // off: lost signal for too long (the host's phone marks it)
const activeIds=()=>Object.keys(players).filter(id=>!gone(id)&&online.has(id)).sort((a,b)=>(players[a].joinedAt||0)-(players[b].joinedAt||0));

/* ---------- avatars ---------- */
const AVC=['#2f5bff','#e5484d','#2fbf71','#ff8b1f','#8e4ec6','#ff6fae','#00a3bf','#8b5a2b','#d9a400','#16171b'];
function avColor(id){
  if(players[id]){const ids=Object.keys(players).sort((x,y)=>(players[x].joinedAt||0)-(players[y].joinedAt||0)||(x<y?-1:1));return AVC[ids.indexOf(id)%AVC.length]}
  let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;return AVC[h%AVC.length]}
const initial=n=>esc(([...String(n||'?')][0]||'?').toUpperCase());
const avHTML=id=>`<span class="av" data-avu="${esc(id)}" style="background:${avColor(id)}">${initial(nameOf(id))}</span>`;

/* ---------- home & accounts ---------- */
let authMode='in',pendingName='';
function renderHome(){
  document.body.classList.toggle('in',!!acct);if(window.DGX&&DGX.onHome)DGX.onHome();
  $('auth').hidden=!!acct||!authKnown;$('menu').hidden=!acct;if($('authWait'))$('authWait').hidden=authKnown;
  document.querySelectorAll('#authTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===authMode));
  $('asub').textContent=T(authMode==='in'?'login':'signup');
  $('apass').autocomplete=authMode==='in'?'current-password':'new-password';
  $('arule').textContent=authMode==='up'?T('userRule'):'';
  if(acct){$('uname').textContent=acct.name;$('uname').dataset.card=acct.uid;$('uname').dataset.n=acct.name;$('meAvIn').style.background=avColor(acct.uid);$('meAvIn').textContent=([...acct.name][0]||'?').toUpperCase();if(avCache[acct.uid])avPaint($('meAvIn'),avCache[acct.uid])}
  const last=ls.get('dg_last');
  $('rejoin').hidden=!last||!!code;
  if(last)$('rejoin').textContent=T('rejoin')+' '+last;
  renderInvites();renderLevel();renderBadges();
  $('adminBtn').hidden=!isAdmin;if(acct)showSugHint();
}
$('jcode').addEventListener('input',e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,''));
function ready(){
  if(!db){msg($('hmsg'),T('setup'),true);return false}
  if(!acct){msg($('hmsg'),T('needAcct'),true);return false}
  return true;
}
const USER_RE=/^[\p{L}\p{N}_]{2,15}$/u;
const norm=s=>s.trim().normalize('NFC').toLowerCase();
const hex=bytes=>[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');
// Firebase needs an email and a 6+ character password, so the username becomes a hidden email
// and the player's password is wrapped before it is sent.
const emailFor=lower=>'u'+hex(new TextEncoder().encode(lower))+'@drawguess.app';
const wrapPw=pw=>'dg:'+pw+':gd';
$('authTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;authMode=b.dataset.m;msg($('hmsg'),'');renderHome()});
$('auth').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!db){msg($('hmsg'),T('setup'),true);return}
  const name=$('auser').value.trim().normalize('NFC'),pw=$('apass').value;
  const lower=norm(name),email=emailFor(lower);
  if(!USER_RE.test(name)||email.length>80){msg($('hmsg'),T('badUser'),true);return}
  if(authMode==='up'&&badName(name)){msg($('hmsg'),T('badName'),true);return}
  if(pw.length>10||pw.length<(authMode==='up'?6:3)){msg($('hmsg'),T('badPw'),true);return}
  $('asub').disabled=true;msg($('hmsg'),T('connecting'));
  try{
    if(authMode==='up'){
      try{if((await get(r('names/'+lower))).exists())throw {code:'auth/email-already-in-use'}}catch(x){if(x&&x.code)throw x}
      pendingName=name;let key=lower,c;
      try{c=await createUserWithEmailAndPassword(auth,email,wrapPw(pw))}
      catch(x){if(!(x&&x.code==='auth/email-already-in-use'))throw x; // that login belongs to someone who changed their name
        key=lower+'~'+Math.random().toString(36).slice(2,6);c=await createUserWithEmailAndPassword(auth,emailFor(key),wrapPw(pw));
        let clash=false;try{const q=(await get(query(r('users'),orderByChild('lower'),equalTo(lower)))).val()||{};clash=Object.keys(q).some(k=>k!==c.user.uid)}catch(e){}
        if(clash){try{await deleteUser(c.user)}catch(e){}pendingName='';throw {code:'auth/email-already-in-use'}}}
      await set(r('users/'+c.user.uid),{name,lower,createdAt:serverTimestamp()});
      set(r('names/'+lower),{u:c.user.uid,k:key}).catch(()=>{});
      // everyone sees "just joined the game" in the General feed (one post per account)
      if(email!==ADMIN_EMAIL)set(r('feed/new_'+c.user.uid),{t:'new',by:c.user.uid,u:c.user.uid,n:String(name).slice(0,20),at:serverTimestamp()}).catch(()=>{});
      if(!acct||acct.uid!==c.user.uid){acct={uid:c.user.uid,name};me=c.user.uid;renderHome();watchInvites();startSocial()}
    }else{
      let key=lower;try{const v=(await get(r('names/'+lower))).val();if(v&&typeof v.k==='string')key=v.k}catch(x){}
      const cr=await signInWithEmailAndPassword(auth,emailFor(key),wrapPw(pw));
      try{const cl=(await get(r('users/'+cr.user.uid+'/lower'))).val();if(cl&&cl!==lower){await signOut(auth);throw {code:'auth/invalid-credential'}}}catch(x){if(x&&x.code)throw x}
    }
    $('apass').value='';msg($('hmsg'),'');
  }catch(err){
    const c=err&&err.code||'';
    msg($('hmsg'),c==='auth/email-already-in-use'?T('taken'):/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)?T('badLogin'):c==='auth/network-request-failed'?T('offline'):T('failed'),true);
  }finally{$('asub').disabled=false}
});
$('logout').addEventListener('click',async()=>{ls.set('dg_last',null);await stopSocial();if(auth)signOut(auth)});
if(auth)onAuthStateChanged(auth,async u=>{
  authKnown=true;
  if(!u){acct=null;me=null;isAdmin=false;stopSocial();watchInvites();
    // logged out: close every page, pop-up and sheet so the login screen is free to use
    try{closePages()}catch(e){}document.querySelectorAll('.mjpage').forEach(p=>p.hidden=true);document.querySelectorAll('.mjwrap,.popwrap,.pfull,.chbigwrap,.tur2,.thint').forEach(w=>w.remove());document.querySelectorAll('.sheetwrap').forEach(w=>w.hidden=true);
    renderHome();return}
  me=u.uid;isAdmin=u.email===ADMIN_EMAIL;
  let name=pendingName||(acct&&acct.uid===u.uid?acct.name:'');pendingName='';
  if(!name){try{const s=await get(r('users/'+u.uid));name=(s.val()&&s.val().name)||''}catch(e){}}
  if(!name){name=nameFromEmail(u.email);if(name)set(r('users/'+u.uid),{name,lower:norm(name),createdAt:serverTimestamp()}).catch(()=>{})}
  acct={uid:u.uid,name:name||'?'};renderHome();watchInvites();watchBlocked(me);startSocial();
  if(!isAdmin&&name){const lk=norm(nameFromEmail(u.email)||name);get(r('names/'+norm(name))).then(x=>{if(!x.exists())return set(r('names/'+norm(name)),{u:u.uid,k:lk})}).catch(()=>{})}
  const h=(location.hash||'').slice(1).toUpperCase();
  if(!code&&/^[A-Z]{4}$/.test(h))tryJoin(h);
});

/* ---------- invites & player search ---------- */
let invites=[],invUnsub=null,invRaw={};
function watchInvites(){
  if(invUnsub){invUnsub();invUnsub=null}
  invites=[];renderInvites();if(!db||!acct)return;
  invUnsub=onValue(r('invites/'+acct.uid),s=>{
    const v=s.val()||{},t=now();invites=[];invRaw=v;
    for(const c of Object.keys(v)){const x=v[c]||{};if(t-(x.at||0)>3600000){remove(r('invites/'+acct.uid+'/'+c)).catch(()=>{});continue}if(/^[A-Z]{4}$/.test(c))invites.push({...x,code:c})} // other names here are join requests and answers (join.js)
    invites.sort((a,b)=>(b.at||0)-(a.at||0));renderInvites();invitePop();if(window.DGX&&DGX.onInvites)try{DGX.onInvites(v)}catch(e){console.warn(e)}
  },()=>{});
}
function renderInvites(){
  const ok=invites.filter(v=>/^[A-Z]{4}$/.test(v.code));
  $('invbox').hidden=!acct||!ok.length;
  $('invlist').innerHTML=ok.map(v=>`<li><span class="nm"><b>${esc(String(v.fromName||'?').slice(0,15))}</b> ${esc(T('invitedYou'))} ${esc(v.code)}</span><button class="pri" data-j="${esc(v.code)}">${esc(T('join'))}</button><button data-x="${esc(v.code)}" aria-label="${esc(T('dismiss'))}">✕</button></li>`).join('');
}
$('invlist').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!acct)return;
  const c=b.dataset.j||b.dataset.x;if(/^[A-Z]{4}$/.test(c))remove(r('invites/'+acct.uid+'/'+c)).catch(()=>{});
  if(b.dataset.j)tryJoin(b.dataset.j);
});
let sT=0,sentInv=new Set();
$('psearch').addEventListener('input',()=>{clearTimeout(sT);sT=setTimeout(searchPlayers,300)});
async function searchPlayers(){
  const q=norm($('psearch').value);
  if(!q){renderInviteFriends();return}
  try{
    const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(8)));
    if(norm($('psearch').value)!==q)return;
    const list=[];s.forEach(c=>{if(c.key!==me)list.push([c.key,c.val()||{}])});
    $('presults').innerHTML=list.length?list.map(([id,v])=>{const inR=players[id]&&!gone(id),sent=sentInv.has(id),n=String(v.name||'').slice(0,15);
      return `<li><span class="av" data-avu="${esc(id)}" style="background:${avColor(id)}">${initial(n)}</span><span class="nm">${esc(n)}</span>${inR?`<span class="badge">${esc(T('inRoom'))}</span>`:`<button class="${sent?'':'pri'}" data-inv="${esc(id)}" data-n="${esc(n)}"${sent?' disabled':''}>${esc(T(sent?'invited':'invite'))}</button>`}</li>`}).join(''):`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
$('presults').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-inv]');if(!b||!code)return;
  const to=b.dataset.inv;if(!/^[A-Za-z0-9]{10,40}$/.test(to))return;b.disabled=true;
  try{await set(r(`invites/${to}/${code}`),{from:me,fromName:acct.name,code,at:serverTimestamp()});sentInv.add(to);toast(T('inviteSent')+' '+b.dataset.n);searchPlayers()}
  catch(err){b.disabled=false;wErr(err)}
});

/* ---------- blocked words (saved on each account) ---------- */
function watchBlocked(id){
  if(!db||blUnsub[id])return;
  blUnsub[id]=onValue(r(`users/${id}/blocked`),s=>{blockedBy[id]=new Set(Object.keys(s.val()||{}))},()=>{});
}
function syncBlockedWatchers(){
  const want=new Set(Object.keys(players).filter(id=>!gone(id)));if(me)want.add(me);
  for(const id of want)watchBlocked(id);
  for(const id of Object.keys(blUnsub))if(!want.has(id)){blUnsub[id]();delete blUnsub[id];delete blockedBy[id]}
}
function roomBlocked(){const s=new Set();for(const id of Object.keys(players))if(!gone(id)&&blockedBy[id])for(const k of blockedBy[id])s.add(k);if(blockedBy[me])for(const k of blockedBy[me])s.add(k);return s}
const isMix=k=>!!(CATEGORIES[k]&&CATEGORIES[k].mix);
function pickWord(st,used,cats,extraBan){
  cats=[...new Set((cats||[]).flatMap(k=>isMix(k)?Object.keys(WORDS):[k]))].filter(k=>WORDS[k]);if(!cats.length)cats=Object.keys(WORDS);
  const ban=roomBlocked();for(const k of extraBan||[])ban.add(k);
  const u=new Set(used);
  for(const c of shuffle(cats)){
    const p=poolFor(c,st.diff).filter(w=>!ban.has(w.k));if(!p.length)continue;
    let a=p.filter(w=>!u.has(w.k));if(!a.length)a=p;
    const w=a[Math.random()*a.length|0];
    return {text:st.lang==='ar'?w.ar:w.en,k:w.k,cat:c,used:used.concat(w.k).slice(-400)};
  }
  const all=Object.keys(WORDS).flatMap(c=>poolFor(c,st.diff).map(w=>[w,c]));const [w,c]=all[Math.random()*all.length|0];
  return {text:st.lang==='ar'?w.ar:w.en,k:w.k,cat:c,used};
}

/* ---------- rooms ---------- */
async function isDead(c,m){
  if(now()-(m.aliveAt||0)<=180000)return false;
  try{return !(await get(r('presence/'+c))).exists()}catch(e){return false}
}
async function createRoom(pub){
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let c=null;
  for(let i=0;i<8&&!c;i++){
    const t=Array.from({length:4},()=>A[Math.random()*A.length|0]).join('');
    const s=await get(r('rooms/'+t+'/meta'));
    if(!s.exists())c=t;else if(await isDead(t,s.val())){await remove(r('lobbies/'+t)).catch(()=>{});await remove(r('rooms/'+t));c=t}
  }
  if(!c)throw new Error('no code');
  const t=now();
  await set(r('rooms/'+c+'/meta'),{code:c,hostId:me,createdAt:t,aliveAt:t,phase:'lobby',settings:{...settingDefaults(),pub:!!pub}});
  bump('rooms');bumpMe('created');
  await enter(c);
}
$('create').addEventListener('click',async()=>{
  if(!ready())return;$('create').disabled=true;
  try{await createRoom(false)}catch(e){wErr(e)}finally{$('create').disabled=false}
});
$('quick').addEventListener('click',async()=>{
  if(!ready())return;$('quick').disabled=true;msg($('hmsg'),T('looking'));
  try{
    const s=await get(query(r('lobbies'),orderByChild('open'),equalTo(1),limitToFirst(30)));
    const list=[];s.forEach(c=>{list.push({code:c.key,...(c.val()||{})})});
    list.sort((a,b)=>((a.phase==='lobby'?0:1)-(b.phase==='lobby'?0:1))||((b.n||0)-(a.n||0)));
    for(const l of list){
      if(!/^[A-Z]{4}$/.test(l.code))continue;
      const ms=await get(r('rooms/'+l.code+'/meta'));
      if(!ms.exists()){remove(r('lobbies/'+l.code)).catch(()=>{});continue}
      const m=ms.val();if(!m.settings||!m.settings.pub||(m.kicked&&m.kicked[me]))continue;
      if(await isDead(l.code,m)){remove(r('lobbies/'+l.code)).catch(()=>{});continue}
      if(Object.keys(myBlocks).length){try{const pr=(await get(r('presence/'+l.code))).val()||{};if(Object.keys(pr).some(u=>myBlocks[u]))continue}catch(e){}} // no Quick play with someone you blocked
      msg($('hmsg'),'');await enter(l.code);return;
    }
    msg($('hmsg'),'');await createRoom(true);
  }catch(e){wErr(e)}finally{$('quick').disabled=false}
});
async function tryJoin(c){
  if(!ready())return;
  c=(c||'').toUpperCase();if(!/^[A-Z]{4}$/.test(c)){msg($('hmsg'),T('notFound'),true);return}
  try{
    const s=await get(r('rooms/'+c+'/meta'));
    if(!s.exists()){msg($('hmsg'),T('notFound'),true);if(ls.get('dg_last')===c){ls.set('dg_last',null);renderHome()}return}
    if(await isDead(c,s.val())){await remove(r('lobbies/'+c)).catch(()=>{});await remove(r('rooms/'+c)).catch(()=>{});msg($('hmsg'),T('ended'),true);ls.set('dg_last',null);renderHome();return}
    await enter(c);
  }catch(e){wErr(e)}
}
$('join').addEventListener('click',()=>tryJoin($('jcode').value));
$('rejoin').addEventListener('click',()=>tryJoin(ls.get('dg_last')));

function armPresence(){
  if(!code||!me||!db)return;const p=r(`presence/${code}/${me}`);
  onDisconnect(p).remove().then(()=>set(p,true)).catch(()=>{});
}
async function enter(c){
  leaveSubs();code=c;M=null;players={};pFail=false;reqSent=false;presenceReady=false;online=new Set([me]);strokes=new Map();guesses=[];chat=[];votes={};reqs={};curN=0;chatSeen=Date.now();chatSeenKeys=null;rdone={};emoSeen=new Set();earlyAsked=0;
  sentInv=new Set();$('psearch').value='';$('presults').innerHTML='';$('linktxt').hidden=true;
  ls.set('dg_last',c);try{history.replaceState(history.state,'','#'+c)}catch(e){location.hash=c}
  show('waitScr');$('wcode').textContent=c;$('wmsg').textContent=T('connecting');$('wnote').textContent='';
  armPresence();setOnlineRoom();
  const b='rooms/'+c;
  unsubs.push(onValue(r(b+'/meta'),s=>{
    if(code!==c)return;
    if(!s.exists()){if(M)exitRoom(T('roomClosed'));return}
    M=s.val();M.order=arr(M.order);M.used=arr(M.used);M.scores=M.scores||{};M.draws=M.draws||{};M.settings=M.settings||{};M.settings.cats=arr(M.settings.cats);
    if(M.kicked&&M.kicked[me]){exitRoom(T('kicked'),true);return}
    const n=M.turn?M.turn.n:0;
    if(n!==curN){captureRecap(curN);if(pendingG){clearTimeout(pendingG.timer);pendingG=null;$('undobar').hidden=true}curN=n;strokes=new Map();strokeVer++;myGuesses=[];cur=null;dirty=true;if(window.__gZoomReset)window.__gZoomReset();closeSheets();$('chinp').value='';$('ginp').value='';try{if(document.activeElement===$('ginp'))$('ginp').blur()}catch(e){}reloadBoard()} // fresh guess box every turn
    if(M.phase!=='play')closeSheets(['choose','wordSheet','skipSheet','voteSheet','sheet']);
    applyVoteResult();
    render();
  },wErr));
  unsubs.push(onValue(r(b+'/players'),s=>{if(code!==c)return;players=s.val()||{};syncBlockedWatchers();render()},()=>{}));
  unsubs.push(onValue(r('presence/'+c),s=>{
    if(code!==c)return;online=new Set([...Object.keys(s.val()||{}),me]);
    if(!presenceReady)setTimeout(()=>{if(code===c)presenceReady=true},3000);
    render();
  },()=>{}));
  unsubs.push(onChildAdded(r(b+'/board'),s=>putStroke(s.key,s.val()),()=>{}));
  unsubs.push(onChildChanged(r(b+'/board'),s=>putStroke(s.key,s.val()),()=>{}));
  unsubs.push(onChildRemoved(r(b+'/board'),s=>{if(strokes.delete(s.key)){strokeVer++;dirty=true}},()=>{}));
  unsubs.push(onValue(r(b+'/guesses'),s=>{if(code!==c)return;const v=s.val()||{};guesses=Object.keys(v).map(k=>({...v[k],key:k}));renderGuesses()},()=>{}));
  unsubs.push(onValue(query(r(b+'/chat'),limitToLast(80)),s=>{if(code!==c)return;const v=s.val()||{};chat=Object.keys(v).sort().map(k=>({...v[k],key:k}));notePosts();renderChat()},()=>{}));
  unsubs.push(onValue(r(b+'/votes'),s=>{if(code!==c)return;votes=s.val()||{}},()=>{}));
  unsubs.push(onValue(r(b+'/rdone'),s=>{if(code!==c)return;rdone=s.val()||{};const md={};for(const n of Object.keys(rdone))if((rdone[n]||{})[me])md[n]=1;renderTimer()},()=>{}));
  unsubs.push(onValue(r(b+'/emo'),s=>{if(code!==c)return;const v=s.val()||{},first=!emoSeen.size&&!emoSeen.init;emoSeen.init=1;for(const n of Object.keys(v))for(const k of Object.keys(v[n]||{})){const id=n+'/'+k;if(!emoSeen.has(id)){emoSeen.add(id);if(!first&&M&&M.turn&&String(M.turn.n-1)===n&&typeof v[n][k].e==='string'&&RC_EMO.includes(v[n][k].e))flyEmo(v[n][k].e);else if(!first&&M&&M.turn&&String(M.turn.n)===n&&typeof v[n][k].e==='string'&&window.DGX&&DGX.flySide)DGX.flySide(v[n][k].e)}}},()=>{}));
  unsubs.push(onValue(r(b+'/likes'),s=>{if(code!==c)return;likes=s.val()||{};renderLikes();if(M&&M.phase==='end')renderEndExtras()},()=>{}));
  unsubs.push(onValue(r(b+'/requests'),s=>{if(code!==c)return;reqs=s.val()||{};render()},()=>{}));
}
function leaveSubs(){for(const u of unsubs){try{u()}catch(e){}}unsubs=[]}
function exitRoom(note,bad){
  const c=code;leaveSubs();
  if(c&&me){const p=r(`presence/${c}/${me}`);onDisconnect(p).cancel().catch(()=>{});remove(p).catch(()=>{});remove(r(`rooms/${c}/requests/${me}`)).catch(()=>{})}
  code=null;M=null;players={};strokes=new Map();strokeVer++;guesses=[];chat=[];gScr.off();gPic.free();
  ls.set('dg_last',null);try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}
  closeSheets();$('chatSheet').hidden=true;if(window.DGX&&DGX.roomLeft)DGX.roomLeft();show('home');renderHome();setOnlineRoom();if(note)msg($('hmsg'),note,bad);
}
async function leaveRoom(){
  if(!code)return;const c=code;
  const others=activeIds().filter(id=>id!==me);
  try{
    if(players[me])await set(r(`rooms/${c}/players/${me}`),{...players[me],left:true});
    if(isHost()&&others.length)await update(r(`rooms/${c}/meta`),{hostId:others[0]});
    const p=r(`presence/${c}/${me}`);await onDisconnect(p).cancel();await remove(p);
    if(!others.length){await remove(r('lobbies/'+c)).catch(()=>{});await remove(r('rooms/'+c))}
  }catch(e){console.warn(e)}
  exitRoom();
}
['leave1','leave2','leave3','leave4'].forEach(id=>$(id).addEventListener('click',leaveRoom));

function joinState(){
  if(kickedSet()[me])return 'kicked';
  if((players[me]&&!players[me].left)||M.order.includes(me))return 'ok';
  if(activeIds().filter(id=>id!==me).length>=Math.min(MAX_PLAYERS,+((M.settings||{}).maxp)||MAX_PLAYERS))return 'full';
  if(M.phase!=='play'||!M.settings.pub||(M.allow&&M.allow[me]))return 'ok';
  return 'ask';
}
async function writePlayer(){
  if(writingPlayer)return;writingPlayer=true;
  try{const ex=players[me];await set(r(`${base()}/players/${me}`),{name:myName()||(ex&&ex.name)||'?',joinedAt:(ex&&ex.joinedAt)||now(),left:false,lvl:isAdmin?0:levelOf(myXp)});if(!ex&&M&&M.hostId!==me)bumpMe('joined');if(reqs[me])remove(r(`${base()}/requests/${me}`)).catch(()=>{})}
  catch(e){pFail=true;wErr(e)}finally{writingPlayer=false}
}

/* ---------- render ---------- */
let lobbyGid='';
function render(){
  if(!code||!M)return;
  const joined=players[me]&&!players[me].left;
  if(!joined){
    const st=joinState();
    if(st==='kicked'){exitRoom(T('kicked'),true);return}
    if(st==='ok'){if(!pFail)writePlayer()}
    else{
      show('waitScr');$('wcode').textContent=code;
      if(st==='full'){$('wmsg').textContent=T('roomFull');$('wnote').textContent='';return}
      if(reqs[me]&&reqs[me].st==='no'){exitRoom(T('declined'),true);return}
      $('wmsg').textContent=T('askingHost');$('wnote').textContent=T('askNote');
      if(!reqSent){reqSent=true;set(r(`${base()}/requests/${me}`),{name:myName(),at:serverTimestamp()}).catch(wErr)}
      return;
    }
  }
  if(window.DGX&&DGX.roomPhase&&M.phase!=='lobby'&&!(lobbyGid&&lobbyGid===M.gid&&M.phase==='end'))DGX.roomPhase(M.phase);
  if(M.phase==='lobby')renderLobby();
  else if(M.phase==='play')renderGame();
  else if(lobbyGid&&lobbyGid===M.gid)renderLobby(); // 2.0: a player tapped Lobby after the game: they wait in the room
  else renderEnd();
  renderRequest();
}
function plistHTML(ids){
  return ids.map(id=>{const on=online.has(id);
    return `<li class="tap${on?'':' off'}" data-card="${esc(id)}">${avHTML(id)}<span class="nm">${esc(nameOf(id))}</span>${window.DGX&&DGX.adminUidVal===id?'<span class="adminb">ADMIN</span>':players[id]&&players[id].lvl?tBadge(players[id].lvl):''}${M.hostId===id?`<span class="badge">${CROWN}${esc(T('host'))}</span>`:''}${id===me?`<span class="badge">${esc(T('you'))}</span>`:''}${on?'':`<span class="badge">${esc(T('away'))}</span>`}</li>`}).join('');
}
const CROWN='<svg class="crown" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z" fill="currentColor"/></svg>';
const PEN='<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M3 21l3.5-1 11-11-2.5-2.5-11 11L3 21zM16 5.5l2.5 2.5 2-2-2.5-2.5z" fill="currentColor"/></svg>';
function renderLobby(){
  if(!(window.DGX&&DGX.roomPeek))show('lobby');
  $('lcode').textContent=code;
  const ids=Object.keys(players).filter(id=>!gone(id)).sort((a,b)=>(players[a].joinedAt||0)-(players[b].joinedAt||0));
  $('plist').innerHTML=plistHTML(ids);
  $('pcount').textContent=ids.filter(id=>online.has(id)).length+' / '+Math.min(MAX_PLAYERS,+((M.settings||{}).maxp)||MAX_PLAYERS);
  const s=M.settings,h=isHost();
  $('setwrap').classList.toggle('locked',!h);
  patchSettings(s,h);
  $('startBtn').hidden=!h;
  if(h){const n=activeIds().length;$('startBtn').disabled=n<2||!s.cats.length;if(!$('lmsg').classList.contains('err'))msg($('lmsg'),n<2?T('needTwo'):!s.cats.length?T('needCat'):'')}
  else msg($('lmsg'),T('waitHost'));
  if(window.DGX&&DGX.onLobby)try{DGX.onLobby(ids)}catch(e){console.warn(e)}
}
let setT=0,pend={};
function saveSet(p,wait){
  if(!isHost())return;Object.assign(pend,p);M={...M,settings:{...M.settings,...p}};renderLobby();
  clearTimeout(setT);setT=setTimeout(()=>{const x=pend;pend={};update(r(base()+'/meta/settings'),x).catch(wErr)},wait||0);
}
function groupsHTML(){
  const byG={};for(const k of CATS)(byG[grp(k)]=byG[grp(k)]||[]).push(k);
  const order=[...Object.keys(GROUPS),...Object.keys(byG).filter(g=>!GROUPS[g])];
  return order.filter(g=>byG[g]).map(g=>`<div class="cgroup"><button class="ghead" data-g="${esc(g)}"><b>${esc(L2(GROUPS[g]||[g,g]))}</b><span data-gn="${esc(g)}"></span></button><div class="chips">${byG[g].map(k=>`<button data-k="${esc(k)}">${esc(catName(k))}</button>`).join('')}</div></div>`).join('');
}
function buildSettings(){
  $('setlist').innerHTML=ROOM_SETTINGS.map((st,i)=>{
    const lab=`<div class="t"><b>${esc(L2(st.label))}</b><span data-sv></span></div>`;
    if(st.type==='seg')return `<div data-si="${i}">${lab}<div class="seg">${st.options.map((o,j)=>`<button data-o="${j}">${esc(L2(o.name))}</button>`).join('')}</div><p class="desc" data-sn></p></div>`;
    if(st.type==='step')return `<div data-si="${i}">${lab}<div class="step"><button data-d="-1" aria-label="minus">−</button><b data-sb></b><button data-d="1" aria-label="plus">+</button></div></div>`;
    if(st.type==='time')return `<div data-si="${i}">${lab}<input type="range" min="${st.min}" max="${st.max}" step="${st.step||10}" data-sr aria-label="${esc(L2(st.label))}"><label class="sw"><input type="checkbox" data-su><span>${esc(T('unlimited'))}</span></label></div>`;
    if(st.type==='cats')return `<div data-si="${i}">${lab}<div class="chips"><button class="all" data-k="__all">${esc(T('all'))}</button></div>${groupsHTML()}<p class="desc" data-sc>${esc(T('customHint'))}</p></div>`;
    return '';
  }).join('');
  if(M&&code)patchSettings(M.settings,isHost());
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function patchSettings(sv,h){
  document.querySelectorAll('#setlist [data-si]').forEach(el=>{
    const st=ROOM_SETTINGS[+el.dataset.si],v=getS(sv,st.key);
    if(st.type==='seg'){
      el.querySelectorAll('[data-o]').forEach(b=>{const on=same(st.options[+b.dataset.o].value,v);b.setAttribute('aria-pressed',on);b.disabled=!h&&!on});
      const o=st.options.find(o=>same(o.value,v));el.querySelector('[data-sn]').textContent=o&&o.note?L2(o.note):'';
    }else if(st.type==='step'){el.querySelector('[data-sb]').textContent=v;el.querySelectorAll('[data-d]').forEach(b=>b.disabled=!h)}
    else if(st.type==='time'){
      const rg=el.querySelector('[data-sr]'),u=el.querySelector('[data-su]');
      if(document.activeElement!==rg)rg.value=v||st.default;rg.disabled=!h||!v;u.checked=!v;u.disabled=!h;
      el.querySelector('[data-sv]').textContent=v?(v+(ui==='ar'?' ث':'s')):T('unlimited');
    }else if(st.type==='cats'){
      const c=arr(v),allOn=CATS.every(k=>c.includes(k));
      el.querySelectorAll('[data-k]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.k==='__all'?allOn:c.includes(b.dataset.k));b.disabled=!h});
      el.querySelectorAll('[data-g]').forEach(b=>b.disabled=!h);
      el.querySelectorAll('[data-gn]').forEach(sp=>{const ks=CATS.filter(k=>grp(k)===sp.dataset.gn);sp.textContent=ks.filter(k=>c.includes(k)).length+'/'+ks.length});
      el.querySelector('[data-sv]').textContent=c.length+' '+T('selected');
      el.querySelector('[data-sc]').hidden=!c.some(isCustom);
    }
  });
}
$('setlist').addEventListener('click',e=>{
  const el=e.target.closest('[data-si]'),b=e.target.closest('button');if(!el||!b||!M)return;
  const st=ROOM_SETTINGS[+el.dataset.si];
  if(st.type==='seg'&&b.dataset.o!=null)saveSet({[st.key]:st.options[+b.dataset.o].value});
  else if(st.type==='step'&&b.dataset.d){const v=(+getS(M.settings,st.key)||st.default)+(+b.dataset.d);saveSet({[st.key]:Math.min(st.max,Math.max(st.min,v))})}
  else if(st.type==='cats'){
    const c=new Set(arr(getS(M.settings,st.key)));
    if(b.dataset.k==='__all'){saveSet({[st.key]:CATS.every(k=>c.has(k))?[]:CATS.slice()});return}
    if(b.dataset.g){const ks=CATS.filter(k=>grp(k)===b.dataset.g),all=ks.every(k=>c.has(k));ks.forEach(k=>all?c.delete(k):c.add(k))}
    else if(b.dataset.k){c.has(b.dataset.k)?c.delete(b.dataset.k):c.add(b.dataset.k)}
    saveSet({[st.key]:CATS.filter(k=>c.has(k))});
  }
});
$('setlist').addEventListener('input',e=>{const el=e.target.closest('[data-si]');if(!el||!e.target.matches('[data-sr]'))return;saveSet({[ROOM_SETTINGS[+el.dataset.si].key]:+e.target.value},400)});
$('setlist').addEventListener('change',e=>{const el=e.target.closest('[data-si]');if(!el||!e.target.matches('[data-su]'))return;const st=ROOM_SETTINGS[+el.dataset.si];saveSet({[st.key]:e.target.checked?0:(+el.querySelector('[data-sr]').value||st.default)})});
function copyText(t,ok){
  const fail=()=>{$('linktxt').textContent=t;$('linktxt').hidden=false};
  try{navigator.clipboard.writeText(t).then(()=>{toast(ok);$('linktxt').textContent=t;$('linktxt').hidden=false},fail)}catch(e){fail()}
}
$('copyLink').addEventListener('click',()=>copyText(T('inviteMsg')+' '+code+'\n'+SITE+'#'+code,T('linkCopied')));
$('copyCode').addEventListener('click',()=>copyText(code,T('codeCopied')));

/* ---------- player card, players list, join requests ---------- */
let cardId=null,cardName='';
const sentReq=new Set();
function openCard(id,n){
  if(!id)return;cardId=id;
  cardName=String((players[id]&&players[id].name)||n||(friends[id]&&friends[id].name)||'?').slice(0,15);
  $('cav').style.background=avColor(id);$('cav').textContent=([...cardName][0]||'?').toUpperCase();
  $('cname').textContent=cardName;$('clvl').textContent='';
  const inRoom=code&&M&&players[id];
  $('cinfo').textContent=inRoom?[(M.phase!=='lobby'?(M.scores[id]||0)+' '+T('pts'):''),(M.hostId===id?T('host'):''),(id===me?T('you'):'')].filter(Boolean).join(' · '):(id===me?T('you'):'');
  if(db&&acct){
    get(r('users/'+id)).then(s=>{if(cardId!==id)return;const v=s.val()||{};if(cardName==='?'&&v.name){cardName=String(v.name).slice(0,15);$('cname').textContent=cardName;$('cav').textContent=([...cardName][0]||'?').toUpperCase()}$('clvl').textContent=lvLabel(+v.xp||0)}).catch(()=>{});
    if(id!==me&&!friends[id]&&!freqs[id])get(r(`friendReq/${id}/${me}`)).then(s=>{if(s.exists())sentReq.add(id);else sentReq.delete(id);renderCardBtns()}).catch(()=>{});
  }
  renderCardBtns();loadPapers(id);$('card').hidden=false;
}
function renderCardBtns(){
  const id=cardId;if(!id)return;const bl=!!myBlocks[id];
  $('csocial').hidden=!acct||id===me;
  const fb=$('cfriend');
  fb.textContent=T(friends[id]?'removeFriend':freqs[id]?'acceptReq':sentReq.has(id)?'reqSent':'addFriend');
  fb.className=friends[id]?'':'pri';fb.disabled=bl||(!friends[id]&&!freqs[id]&&sentReq.has(id));
  $('cmsg').disabled=bl;$('cblock').textContent=T(bl?'unblock':'blockUser');
  $('kickBtn').hidden=!(code&&isHost()&&id!==me&&players[id]);
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-card]');if(el&&!e.target.closest('button:not([data-card])')){$('playersSheet').hidden=true;openCard(el.dataset.card,el.dataset.n)}});
$('cclose').addEventListener('click',()=>{$('card').hidden=true});
$('kickBtn').addEventListener('click',()=>{
  const id=cardId;$('card').hidden=true;if(!isHost()||!id||id===me)return;
  update(r(base()+'/meta/kicked'),{[id]:true}).then(()=>{if(M.turn&&M.turn.drawer===id)advance('left')}).catch(wErr);
});
function openPlayers(){
  const ids=Object.keys(players).filter(id=>!gone(id)).sort((a,b)=>((M.scores[b]||0)-(M.scores[a]||0)));
  $('plist2').innerHTML=ids.map(id=>`<li class="tap${online.has(id)?'':' off'}" data-card="${esc(id)}">${avHTML(id)}<span class="nm">${esc(nameOf(id))}</span>${M.hostId===id?CROWN:''}<b>${M.phase!=='lobby'?(M.scores[id]||0):''}</b></li>`).join('');
  $('playersSheet').hidden=false;
}
$('endPlayers').addEventListener('click',openPlayers);
$('psclose').addEventListener('click',()=>{$('playersSheet').hidden=true});
let reqShown=null;
function renderRequest(){
  if(!isHost()){$('reqSheet').hidden=true;reqShown=null;return}
  const t=now();
  const pend=Object.keys(reqs).filter(id=>{const q=reqs[id]||{};return !q.st&&t-(q.at||t)<180000&&!(M.allow&&M.allow[id])&&!kickedSet()[id]&&!(players[id]&&!players[id].left)});
  const id=pend[0];
  if(!id){$('reqSheet').hidden=true;reqShown=null;return}
  if(reqShown!==id){reqShown=id;const n=String(reqs[id].name||'?').slice(0,15);$('rqav').style.background=avColor(id);$('rqav').textContent=([...n][0]||'?').toUpperCase();$('rqname').textContent=n}
  $('reqSheet').hidden=false;
}
$('rqyes').addEventListener('click',()=>{const id=reqShown;if(!id||!isHost())return;$('reqSheet').hidden=true;update(r(base()+'/meta/allow'),{[id]:true}).then(()=>remove(r(`${base()}/requests/${id}`))).catch(wErr)});
$('rqno').addEventListener('click',()=>{const id=reqShown;if(!id||!isHost())return;$('reqSheet').hidden=true;update(r(`${base()}/requests/${id}`),{st:'no'}).catch(wErr)});

/* ---------- turns (decided on the host's or drawer's phone) ---------- */
function nextTurn(d,n,afterDrawer){
  const order=arr(d.order),T2=d.settings.turns||2,draws={...(d.draws||{})};
  const kk=d.kicked||{};
  const i0=afterDrawer?order.indexOf(afterDrawer)+1:0;let pick=null;
  for(let i=0;i<order.length;i++){const id=order[(i0+i)%order.length];const p=players[id];if((draws[id]||0)<T2&&p&&!p.left&&!kk[id]&&online.has(id)){pick=id;break}}
  if(!pick)return null;
  draws[pick]=(draws[pick]||0)+1;
  let cats=arr(d.settings.cats);if(d.settings.pub||HIDE_CUSTOM)cats=cats.filter(k=>!isCustom(k));if(!cats.length)cats=['animals']; // party mode (Custom) only in private rooms
  if(!cats.length)cats=['animals'];const cat=cats[Math.random()*cats.length|0];
  const start=now()+(n===1?2500:6000),tm=d.settings.time||0; // 2.0: 5 s end-of-turn card
  if(isCustom(cat))return {turn:{n,drawer:pick,word:'',wk:'',cat,choosing:true,start,end:0},draws,used:arr(d.used)};
  const x=pickWord(d.settings,arr(d.used),[cat]);
  return {turn:{n,drawer:pick,word:x.text,wk:x.k,cat:x.cat,choosing:false,start,end:tm?start+tm*1000:0},draws,used:x.used};
}
function tx(fn){return runTransaction(r(base()+'/meta'),d=>{if(!d)return;const out=fn(d);return out===undefined?undefined:clean(out)})}
function startGame(){
  if(!isHost())return;$('startBtn').disabled=true;$('rematch').disabled=true;
  tx(d=>{
    const order=activeIds();if(order.length<2||!arr(d.settings&&d.settings.cats).filter(k=>!(HIDE_CUSTOM&&isCustom(k))).length)return;
    const g={...d,order,draws:{},scores:{},last:null,vote:null,lastVote:null,phase:'play',turn:null,allow:null,gid:Math.random().toString(36).slice(2,12)};
    const nx=nextTurn(g,1,null);if(!nx)return;
    return {...g,turn:nx.turn,draws:nx.draws,used:nx.used,aliveAt:now()};
  }).then(res=>{remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{});if(res&&res.committed){bump('games');remove(r(base()+'/shared')).catch(()=>{});remove(r(base()+'/chat')).catch(()=>{});remove(r(base()+'/likes')).catch(()=>{});remove(r(base()+'/rdone')).catch(()=>{});remove(r(base()+'/emo')).catch(()=>{})}}).catch(wErr).finally(()=>{$('rematch').disabled=false});
}
$('startBtn').addEventListener('click',startGame);
$('rematch').addEventListener('click',startGame);
// kind: 'guess' (opt: winner, text, at) | 'time' | 'skip' | 'left'
const EXACT_BONUS=20;
function advance(kind,opt){
  if(advBusy||!M||!M.turn)return;advBusy=true;const myN=M.turn.n;opt=opt||{};let swk='';
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN)return;
    const t=d.turn,sc={...(d.scores||{})};swk=t.choosing?'':(t.wk||'');
    const last={word:t.word,cat:t.cat,drawer:t.drawer,kind};
    if(kind==='guess'){
      const dur=t.end?(t.end-t.start):120000,el=Math.min(1,Math.max(0,((opt.at||now())-t.start)/dur));
      const p=Math.round(100-80*el),dp=Math.round(p/2),bon=opt.exact?EXACT_BONUS:0; // 2.0: exact word +20 bonus; drawer gets half of the base points
      sc[opt.winner]=(sc[opt.winner]||0)+p+bon;sc[t.drawer]=(sc[t.drawer]||0)+dp;
      Object.assign(last,{winner:opt.winner,guess:opt.text||'',pts:p+bon,base:p,bonus:bon,exact:opt.exact?1:0,acc:opt.exact?0:1,dpts:dp});
    }else if(kind==='time'||kind==='skip'){
      const before=sc[t.drawer]||0;sc[t.drawer]=Math.max(0,before-20);last.dpts=sc[t.drawer]-before;
    }
    const nx=nextTurn(d,t.n+1,t.drawer);
    return {...d,scores:sc,last,vote:null,turn:nx?nx.turn:null,draws:nx?nx.draws:d.draws,used:nx?nx.used:d.used,phase:nx?'play':'end',aliveAt:now()};
  }).then(res=>{if(res.committed){remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{});remove(r(base()+'/votes')).catch(()=>{});wordStat(swk,kind==='guess'?'g':(kind==='time'||kind==='skip')?'n':'')}})
  .catch(wErr).finally(()=>{advBusy=false});
}
function chooseWord(word,cat,wk,used){
  if(!amDrawer()||!M.turn.choosing)return;const myN=M.turn.n;$('choose').hidden=true;
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN||!d.turn.choosing)return;
    const t=now(),tm=d.settings.time||0;
    return {...d,used:used||arr(d.used),turn:{...d.turn,word,cat,wk:wk||'',choosing:false,start:t,end:tm?t+tm*1000:0}};
  }).catch(wErr);
}
$('chform').addEventListener('submit',e=>{e.preventDefault();const v=$('chinp').value.trim().replace(/\s+/g,' ').slice(0,30);if(!v){$('chinp').focus();return}$('chinp').value='';chooseWord(v,M.turn.cat||'custom','')});
$('chcat').addEventListener('click',()=>{if(!M)return;const x=pickWord(M.settings,M.used,M.settings.cats.filter(k=>!isCustom(k)));chooseWord(x.text,x.cat,x.k,x.used)});
$('toLobby').addEventListener('click',()=>{
  if(!isHost())return;
  tx(d=>({...d,phase:'lobby',order:null,draws:null,scores:null,turn:null,last:null,vote:null,lastVote:null,allow:null,aliveAt:now()})).then(()=>{remove(r(base()+'/guesses')).catch(()=>{});remove(r(base()+'/shared')).catch(()=>{});remove(r(base()+'/chat')).catch(()=>{});remove(r(base()+'/likes')).catch(()=>{}); // 2.0: the game and its history are gone (only what players saved stays)
  remove(r(base()+'/board')).catch(()=>{})}).catch(wErr);
});

/* ---------- block vote ---------- */
$('wordbox').addEventListener('click',()=>{
  if(!amDrawer()||!live()||M.turn.choosing||M.vote)return; // 2.0: tap the word -> Skip / Block
  $('blockBtn').hidden=!M.turn.wk;
  $('wsword').textContent=M.turn.word;
  const used=!!M.turn.voted;$('blockBtn').disabled=used;$('blocknote').textContent=T(used?'blockUsed':'blockWordSub');
  $('wordSheet').hidden=false;
});
$('wsclose').addEventListener('click',()=>{$('wordSheet').hidden=true});
$('wsSkip').addEventListener('click',()=>{$('wordSheet').hidden=true;if(amDrawer()&&live()&&!M.vote)advance('skip')});
$('blockBtn').addEventListener('click',()=>{
  $('wordSheet').hidden=true;if(!amDrawer())return;const myN=M.turn.n;
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN||d.vote||d.turn.voted||!d.turn.wk)return;
    const t=now();
    return {...d,vote:{n:myN,wk:d.turn.wk,word:d.turn.word,cat:d.turn.cat,by:me,at:t,ends:t+10000,id:Math.random().toString(36).slice(2,10)},turn:{...d.turn,voted:true}};
  }).then(()=>remove(r(base()+'/votes')).catch(()=>{})).catch(wErr);
});
function myVote(v){const x=votes[me];return x&&x.id===v.id?x.v:null}
function sendVote(val){
  const v=M&&M.vote;if(!v)return;$('voteSheet').hidden=true;
  set(r(`${base()}/votes/${me}`),{id:v.id,v:val}).catch(wErr);
}
$('vkeep').addEventListener('click',()=>sendVote('k'));
$('vblock').addEventListener('click',()=>sendVote('b'));
function voters(){return activeIds().filter(id=>M.turn&&id!==M.turn.drawer)}
function resolveVote(){
  const v=M.vote;if(!v||voteBusy)return;voteBusy=true;
  // the word always changes (drawer keeps points); it is blocked only for the drawer and players who voted block (or didn't answer)
  const vs=voters(),who=[];for(const id of vs){const x=votes[id];if(!(x&&x.id===v.id&&x.v==='k'))who.push(id)}
  const blocked=true,anyBlock=true;
  tx(d=>{
    if(!d.vote||d.vote.id!==v.id||!d.turn)return;
    const res={id:v.id,wk:v.wk,word:v.word,res:'b',who:who.concat(d.turn.drawer),keepers:vs.length-who.length};
    if(blocked){
      const start=now()+3000,tm=d.settings.time||0;
      const cats=arr(d.settings.cats).filter(k=>!isCustom(k));
      const x=pickWord(d.settings,arr(d.used),cats.length?cats:[d.turn.cat],[v.wk]);
      return {...d,vote:null,lastVote:res,used:x.used,last:{kind:'block',word:v.word,cat:v.cat,drawer:d.turn.drawer},
        turn:{n:d.turn.n+1,drawer:d.turn.drawer,word:x.text,wk:x.k,cat:x.cat,choosing:false,voted:true,start,end:tm?start+tm*1000:0}};
    }
    const t={...d.turn};if(t.end)t.end+=Math.max(0,now()-(v.at||now()));
    return {...d,vote:null,lastVote:res,turn:t};
  }).then(res=>{if(res.committed){remove(r(base()+'/votes')).catch(()=>{});if(blocked){wordStat(v.wk,'b');remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{})}}})
  .catch(wErr).finally(()=>{voteBusy=false});
}
function applyVoteResult(){
  const lv=M&&M.lastVote;if(!lv||!lv.id)return;
  if(lastVoteShown!==lv.id){lastVoteShown=lv.id;if(lv.res==='k'&&M.phase==='play')flash(T('keptWord'))}
  if(lv.res!=='b'||appliedVotes.has(lv.id))return;appliedVotes.add(lv.id);
  if(!arr(lv.who).includes(me)||!lv.wk||!/^[a-z0-9_-]+$/.test(lv.wk))return;
  (blockedBy[me]=blockedBy[me]||new Set()).add(lv.wk);
  set(r(`users/${me}/blocked/${lv.wk}`),true).catch(()=>{});
}
function renderVote(){
  const v=M&&M.phase==='play'&&M.vote;const t=now();
  if(!v){$('voteSheet').hidden=true;if($('votebar').dataset.v){$('votebar').hidden=true;$('votebar').dataset.v=''}return}
  const left=Math.max(0,Math.ceil((v.ends-t)/1000));
  $('votebar').textContent=T('voting')+' · '+left+'s';$('votebar').hidden=false;$('votebar').dataset.v='1';
  const canVote=!amDrawer()&&players[me]&&!gone(me)&&!myVote(v)&&left>0;
  if(canVote){$('vq').textContent=nameOf(v.by)+' '+T('voteQ');$('vword').textContent=v.word;$('vcount').textContent=left;$('voteSheet').hidden=false}
  else $('voteSheet').hidden=true;
  const drawerHere=online.has(M.turn.drawer)&&!gone(M.turn.drawer);
  const iResolve=amDrawer()||(isHost()&&!drawerHere);
  if(iResolve&&(t>=v.ends+300||voters().every(id=>{const x=votes[id];return x&&x.id===v.id})))resolveVote();
}

/* ---------- referee loop: timer, votes, host hand-off, keep-alive ---------- */
let lobSig='',orderSent={sig:'',at:0};
function syncLobby(force){
  if(!isHost()||!M)return;
  const pub=!!M.settings.pub,n=activeIds().length;
  const sig=[pub,M.phase,n,M.settings.lang,M.settings.diff].join('|');
  if(!force&&sig===lobSig)return;lobSig=sig;
  const lr=r('lobbies/'+code);
  if(!pub)remove(lr).catch(()=>{});
  else set(lr,{open:n<MAX_PLAYERS?1:0,phase:M.phase,n,lang:M.settings.lang||'en',diff:M.settings.diff||'medium',at:serverTimestamp()}).catch(()=>{});
}
setInterval(()=>{
  if(!code||!M)return;const t0=now();
  if(M.phase==='play'){renderTimer();renderVote()}
  if(presenceReady){
    const hostOk=online.has(M.hostId)&&!gone(M.hostId);
    if(hostOk)hostGoneAt=0;else{hostGoneAt=hostGoneAt||t0;
      if(t0-hostGoneAt>3000||(players[M.hostId]&&gone(M.hostId))){const nx=activeIds()[0];if(nx===me&&M.hostId!==me){hostGoneAt=t0;update(r(base()+'/meta'),{hostId:me}).then(()=>toast(T('hostNow'))).catch(()=>{})}}}
  }
  if(!isHost())return;
  const force=t0-hbAt>60000;
  if(force){hbAt=t0;update(r(base()+'/meta'),{aliveAt:serverTimestamp()}).catch(()=>{})}
  syncLobby(force);
  if(M.phase!=='play'||!M.turn)return;
  const t=M.turn;
  if(kickedSet()[t.drawer]){advance('left');return}
  if(t.end&&t0>t.end+400&&!M.vote){advance('time');return}
  if(presenceReady&&t0>t.start){
    const ok=online.has(t.drawer)&&!gone(t.drawer);
    if(ok)drawerGoneAt=0;else{drawerGoneAt=drawerGoneAt||t0;if(t0-drawerGoneAt>12000){drawerGoneAt=0;advance('left');return}}
  }
  if(!advBusy){
    const add=Object.keys(players).filter(id=>!gone(id)&&!M.order.includes(id));
    const sig=add.join(',');
    if(add.length&&(sig!==orderSent.sig||t0-orderSent.at>3000)){orderSent={sig,at:t0};update(r(base()+'/meta'),{order:M.order.concat(add)}).catch(()=>{})}
  }
},400);

/* ---------- game screen ---------- */
function renderGame(){
  show('game');const t=M.turn;if(!t)return;const dr=t.drawer===me;
  $('drawDock').hidden=!dr;$('guessDock').hidden=dr;
  $('gcat').textContent=catName(t.cat);
  $('wordbox').classList.toggle('tapw',dr&&!t.choosing&&!!t.wk);
  if(t.choosing){$('gword').textContent='…';$('gword').className='word';$('gsub').textContent=dr?T('chooseTitle'):nameOf(t.drawer)+' '+T('choosing')}
  else if(dr){$('gword').textContent=t.word;$('gword').className='word';$('gsub').textContent=t.wk&&!t.voted?T('tapWord'):T('yourWord')}
  else{
    $('gword').textContent=T('guessIt')+' 🤔';$('gword').className='word guessit';
    $('gsub').textContent=nameOf(t.drawer)+' '+T('isDrawing');
  }
  const ids=M.order.filter(id=>players[id]&&!kickedSet()[id]);
  $('strip').innerHTML=ids.map(id=>`<button class="pchip${id===t.drawer?' dr':''}${online.has(id)&&!gone(id)?'':' off'}" data-card="${esc(id)}">${avHTML(id)}<span class="ps">${M.scores[id]||0}</span>${id===t.drawer?`<span class="pen">${PEN}</span>`:''}<span class="pn">${M.hostId===id?CROWN:''}${esc(nameOf(id))}</span></button>`).join('');
  $('mine').innerHTML=myGuesses.map(g=>`<span style="background:${avColor(me)};color:#fff">${esc(g)}</span>`).join('');
  renderTimer();renderVote();renderGuesses();layout();blockHint();
  if(window.DGX&&DGX.onGame)try{DGX.onGame()}catch(e){console.warn(e)}
}
function renderTimer(){
  if(!M||!M.turn)return;const t=M.turn,t0=now();
  const pre=t0<t.start;
  let left=t.end?Math.max(0,Math.ceil((t.end-Math.max(t0,t.start))/1000)):null;
  if(M.vote&&t.end)left=Math.max(0,Math.ceil((t.end-(M.vote.at||t0))/1000));
  $('timer').textContent=pre?'–':t.choosing?'…':left==null?'∞':left;
  $('timer').classList.toggle('low',!pre&&left!=null&&left<=10);
  if(window.DGX&&DGX.onTimer)try{DGX.onTimer(pre,left)}catch(e){}
  const ch=!pre&&!!t.choosing&&amDrawer();if($('choose').hidden===ch){$('choose').hidden=!ch;if(ch)setTimeout(()=>$('chinp').focus(),50)}
  const ov=$('over');
  if(pre){
    const l=M.last;let h='';
    if(l&&t.n>1){
      if(l.kind==='block')h+=`<span>${esc(T('blockedWord'))}</span><span class="w">${esc(l.word)}</span><span style="opacity:.75;margin-top:6px">${esc(T('newWord')+' '+nameOf(t.drawer))}</span>`;
      else{
        h+=`<span>${esc(T('wordWas'))}</span><span class="w">${esc(l.word)}</span>`;
        if(!recapOpenFor(t.n-1)){h=`<span class="w" style="font-size:20px">${esc(T('waitOthers'))}</span>`}
        else if(recap&&recap.n===t.n-1&&recap.img)h+=`<img class="recap" alt="" src="${recap.img}">`+(l.drawer!==me&&players[me]?`<div class="likes"><button type="button" data-like="1" aria-label="like"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-8c1.7 0 2.6 1.2 2.2 2.9L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg> <b data-lc="1">0</b></button><button type="button" data-like="-1" aria-label="dislike"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="transform:scaleY(-1)"><path d="M7 11v9H4v-9zM7 11l4-8c1.7 0 2.6 1.2 2.2 2.9L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg> <b data-lc="-1">0</b></button></div>`:`<div class="likes ro"><span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-8c1.7 0 2.6 1.2 2.2 2.9L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg> <b data-lc="1">0</b></span><span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="transform:scaleY(-1)"><path d="M7 11v9H4v-9zM7 11l4-8c1.7 0 2.6 1.2 2.2 2.9L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg> <b data-lc="-1">0</b></span></div>`);
        if(l.kind==='guess')h+=`<span>${esc(nameOf(l.winner)+' '+T('guessedIt'))} <span class="pt">+${l.pts|0}</span></span><span>${esc(nameOf(l.drawer))} <span class="pt">+${l.dpts|0}</span></span>`;
        else if(l.kind==='skip')h+=`<span>${esc(nameOf(l.drawer)+' '+T('skipped'))}${l.dpts?` <span class="ng">${l.dpts}</span>`:''}</span>`;
        else if(l.kind==='left')h+=`<span>${esc(T('drawerLeft'))}</span>`;
        else h+=`<span>${esc(T('nobody'))}${l.dpts?` · ${esc(nameOf(l.drawer))} <span class="ng">${l.dpts}</span>`:''}</span>`;
      }
    }else h+=`<span class="w">${esc(T('getReady'))}</span>`;
    if(!(l&&l.kind==='block'&&t.n>1))h+=`<span style="opacity:.75;margin-top:6px">${esc(T('next'))}: ${esc(nameOf(t.drawer)+' '+T('draws'))}</span>`;
    const isRc=!!(l&&t.n>1&&l.kind!=='block'),open=isRc&&recapOpenFor(t.n-1);
    if(open&&!h.includes('class="w" style="font-size:20px"'))h+=recapExtras(t,l);
    const key=t.n+':'+(open?'o':'c')+':'+JSON.stringify(likes[t.n-1]||{});
    if(ov.hidden||ov.dataset.k!==key){const first=ov.dataset.n!=String(t.n);$('overin').innerHTML=h;if(first&&l&&t.n>1&&l.kind!=='block'){if(l.kind==='guess'&&!amDrawerOf(l))confetti();if(l.kind==='guess'||l.kind==='time'||l.kind==='skip')reactPop(l.kind==='guess')}ov.dataset.n=t.n;ov.dataset.k=key;renderLikes()}
    ov.classList.toggle('act',open);ov.hidden=false;maybeStartEarly();if(window.DGX&&DGX.onOver)try{DGX.onOver()}catch(e){}
  }else ov.hidden=true;
  $('ginp').disabled=pre||!!t.choosing;
  const gG=guessGapMs(),cd=Math.max(0,gG-(Date.now()-lastGuess));$('cool').style.width=(cd/gG*100)+'%';
}
const amDrawerOf=l=>l&&l.drawer===me;
function curGuesses(){
  if(!M||!M.turn)return [];const n=M.turn.n;
  return guesses.filter(g=>g&&g.n===n&&typeof g.text==='string'&&typeof g.uid==='string').sort((a,b)=>(a.at||0)-(b.at||0));
}
function renderGuesses(){
  if(!amDrawer()){$('pops').innerHTML='';return}
  const list=curGuesses();
  $('glist').innerHTML=list.length?list.slice().reverse().map(g=>`<button data-gk="${esc(g.key)}"${pendingG&&pendingG.g.key===g.key?' class="ok"':armed.key===g.key?' class="armed"':''}><b>${esc(n15(nameOf(g.uid)))}:</b> ${esc(g.text)}<i class="tapacc">${esc(T('tapAgainAcc'))}</i></button>`).join(''):`<span class="note">${esc(T('noGuessYet'))}</span>`;
  for(const g of list){
    if(popShown.has(g.key))continue;popShown.add(g.key);
    if(now()-(g.at||0)>4000)continue;
    const b=document.createElement('button');b.dataset.gk=g.key;b.innerHTML=`<b>${esc(n15(nameOf(g.uid)))}:</b> ${esc(g.text)}<i class="tapacc">${esc(T('tapAgainAcc'))}</i>`;
    $('pops').appendChild(b);setTimeout(()=>{b.classList.add('fade');setTimeout(()=>b.remove(),600)},3600);
    while($('pops').children.length>3)$('pops').firstChild.remove(); // 2.0: last 3 bubbles in the board corner
  }
  checkExact(list);
}
let pick=null,pendingG=null;
function pickGuess(key){
  const g=guesses.find(x=>x.key===key);if(!g||pendingG||!amDrawer()||!live()||M.turn.choosing||M.vote)return;
  const t=M.turn,left=t.end?t.end-now():1e9;
  pendingG={g,n:t.n,timer:null};
  document.querySelectorAll(`[data-gk="${CSS.escape(key)}"]`).forEach(b=>b.classList.add('ok'));
  confetti();
  commitGuess();return; // 2.0: the second tap accepts it (no undo bar)
  if(left<4000){commitGuess();return}
  $('undotxt').textContent=T('correct')+' '+g.text+' · '+nameOf(g.uid);
  const bar=$('undobar');bar.hidden=false;const pr=$('undoprog');pr.style.animation='none';void pr.offsetWidth;pr.style.animation='';
  pendingG.timer=setTimeout(commitGuess,3000);
}
function commitGuess(){
  const p=pendingG;pendingG=null;$('undobar').hidden=true;if(!p)return;clearTimeout(p.timer);
  if(amDrawer()&&M.turn&&M.turn.n===p.n)advance('guess',{winner:p.g.uid,text:p.g.text,at:p.g.at});
}
function undoGuess(){
  const p=pendingG;pendingG=null;$('undobar').hidden=true;if(!p)return;clearTimeout(p.timer);
  document.querySelectorAll('.glist .ok,.pops .ok').forEach(b=>b.classList.remove('ok'));
}
$('undoBtn').addEventListener('click',undoGuess);
const confC=$('confetti'),confX=confC.getContext('2d');let confP=[],confRun=false;
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const W=confC.width=innerWidth*devicePixelRatio,H=confC.height=innerHeight*devicePixelRatio;
  const cols=['#2fbf71','#ffcc00','#2f5bff','#e5484d','#ff6fae','#ff8b1f'];
  for(let i=0;i<110;i++)confP.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.45,vx:(Math.random()-.5)*W*.022,vy:-Math.random()*H*.028-H*.006,r:(4+Math.random()*5)*devicePixelRatio,c:cols[i%cols.length],a:Math.random()*6,va:(Math.random()-.5)*.4,life:0});
  if(!confRun){confRun=true;requestAnimationFrame(confTick)}
}
function confTick(){
  const W=confC.width,H=confC.height;confX.clearRect(0,0,W,H);
  confP=confP.filter(p=>p.life<110&&p.y<H+40);
  for(const p of confP){p.life++;p.vy+=H*.0009;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;
    confX.save();confX.translate(p.x,p.y);confX.rotate(p.a);confX.fillStyle=p.c;confX.globalAlpha=Math.min(1,(110-p.life)/30);confX.fillRect(-p.r/2,-p.r/3,p.r,p.r*.66);confX.restore()}
  if(confP.length)requestAnimationFrame(confTick);else{confRun=false;confX.clearRect(0,0,W,H)}
}
let armed={key:'',at:0};
function clearArm(){document.querySelectorAll('.glist .armed,.pops .armed').forEach(b=>b.classList.remove('armed'))}
function tapGuess(key){
  const t=Date.now();
  if(armed.key===key&&t-armed.at<2000){armed={key:'',at:0};clearArm();pickGuess(key);return}
  armed={key,at:t};clearArm();
  document.querySelectorAll(`[data-gk="${CSS.escape(key)}"]`).forEach(b=>b.classList.add('armed'));
  flash(T('tapAgain'));
  setTimeout(()=>{if(armed.key===key&&Date.now()-armed.at>=2000){armed={key:'',at:0};clearArm()}},2100);
}
let autoDone='';
function checkExact(list){
  if(!amDrawer()||!live()||M.turn.choosing||M.vote||pendingG||advBusy||!M.turn.word)return;
  const w=normW(M.turn.word);if(!w)return;
  const hit=list.find(g=>normW(g.text)===w);if(!hit||autoDone===hit.key)return;
  autoDone=hit.key;
  document.querySelectorAll(`[data-gk="${CSS.escape(hit.key)}"]`).forEach(b=>b.classList.add('ok'));
  confetti();flash(nameOf(hit.uid)+' '+T('autoRight'));
  advance('guess',{winner:hit.uid,text:hit.text,at:hit.at,exact:1});
}
$('pops').addEventListener('click',e=>{const b=e.target.closest('button[data-gk]');if(b)tapGuess(b.dataset.gk)});
$('glist').addEventListener('click',e=>{const b=e.target.closest('button[data-gk]');if(b)tapGuess(b.dataset.gk)});
function closeSheets(only){for(const id of only||['sheet','choose','wordSheet','skipSheet','voteSheet','card','playersSheet','wheelSheet'])$(id).hidden=true;pick=null}
$('sno').addEventListener('click',()=>{$('sheet').hidden=true;pick=null});
document.querySelectorAll('.sheetwrap').forEach(s=>s.addEventListener('click',e=>{if(e.target===s&&!['voteSheet','reqSheet','choose'].includes(s.id))s.hidden=true}));
$('syes').addEventListener('click',()=>{if(pick&&amDrawer())advance('guess',{winner:pick.uid,text:pick.text,at:pick.at});$('sheet').hidden=true;pick=null});
$('skip').addEventListener('click',()=>{if(amDrawer()&&live()&&!M.vote)$('skipSheet').hidden=false});
$('skipNo').addEventListener('click',()=>{$('skipSheet').hidden=true});
$('skipYes').addEventListener('click',()=>{$('skipSheet').hidden=true;if(amDrawer())advance('skip')});
$('gform').addEventListener('submit',e=>{
  e.preventDefault();if(!M||!M.turn||amDrawer()||!live()||M.turn.choosing)return;
  const v=$('ginp').value.trim().slice(0,40);if(!v)return;if(Date.now()-lastGuess<guessGapMs()){if(window.DGX&&DGX.noteFast)DGX.noteFast();return}
  lastGuess=Date.now();$('ginp').value='';myGuesses.unshift(v);myGuesses=myGuesses.slice(0,20);
  $('mine').innerHTML=myGuesses.map(g=>`<span style="background:${avColor(me)};color:#fff">${esc(g)}</span>`).join('');
  push(r(base()+'/guesses'),{n:M.turn.n,uid:me,text:v,at:serverTimestamp()}).catch(wErr);
});

/* ---------- room chat ---------- */
let chatSeen=Date.now();
const normW=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]/gu,'');
function hasAnswer(text){
  if(!M||M.phase!=='play'||!M.turn||!M.turn.word)return false;
  const w=M.turn.word,nt=normW(text);
  if(normW(w).length>=2&&nt.includes(normW(w)))return true;
  return w.split(/\s+/).some(p=>normW(p).length>=4&&nt.includes(normW(p)));
}
const LINK_RE=/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|me|ly|app|co|xyz|info|link|tv|ru|be|to|site|online)\b)/i;
function renderChat(){
  const box=$('msgs');if(!box)return;
  const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<40;
  box.innerHTML=chat.filter(m=>m&&typeof m.text==='string'&&!myBlocks[m.uid]).map(m=>{
    if(m.post)return postMsgHTML(m);
    const mine=m.uid===me,hid=hasAnswer(m.text);
    return `<div class="msg${mine?' me':''}${hid?' hid':''}"><small>${esc(nameOf(m.uid)==='?'?(m.name||'?'):nameOf(m.uid))}</small>${esc(hid?T('chatHidden'):maskBad(m.text))}</div>`}).join('');
  if(atBottom||!renderChat.done){box.scrollTop=box.scrollHeight;renderChat.done=true}
  const open=!$('chatSheet').hidden;
  if(open)chatSeen=Math.max(chatSeen,...chat.map(m=>m.at||0),Date.now());
  const unread=open?0:chat.filter(m=>m.uid!==me&&!myBlocks[m.uid]&&(m.at||0)>chatSeen).length;
  document.querySelectorAll('[data-chat] .dotn').forEach(d=>{d.hidden=!unread;d.textContent=unread>9?'9+':unread});
  const muted=amDrawer()&&live();
  $('chnote').textContent=muted?T('drawerMuted'):'';$('chinp2').disabled=muted;
}
document.querySelectorAll('[data-chat]').forEach(b=>b.addEventListener('click',()=>{$('chatSheet').hidden=false;renderChat.done=false;renderChat()}));
$('chclose').addEventListener('click',()=>{$('chatSheet').hidden=true;chatSeen=Date.now();renderChat()});
$('chform2').addEventListener('submit',e=>{
  e.preventDefault();if(!code)return;
  const v=$('chinp2').value.trim().replace(/\s+/g,' ').slice(0,150);if(!v)return;
  if(amDrawer()&&live()){$('chnote').textContent=T('drawerMuted');return}
  if(LINK_RE.test(v)){$('chnote').textContent=T('noLinks');return}
  if(hasAnswer(v)){$('chnote').textContent=T('hasWord');return}
  $('chinp2').value='';$('chnote').textContent='';
  push(r(base()+'/chat'),{uid:me,name:myName(),text:v,at:serverTimestamp()}).catch(wErr);
});

/* ---------- end screen ---------- */
function renderEnd(){
  show('end');
  const sc=M.scores||{};
  const ids=[...new Set([...M.order,...Object.keys(sc)])].filter(id=>players[id]&&!kickedSet()[id]).sort((a,b)=>(sc[b]||0)-(sc[a]||0));
  const top=sc[ids[0]]||0,winners=ids.filter(id=>(sc[id]||0)===top);
  $('ewin').textContent=!ids.length?'':winners.length>1?T('tie'):nameOf(ids[0])+' '+T('wins');
  $('epts').textContent=top+' '+T('pts');
  $('rank').innerHTML=ids.map((id,i)=>`<li class="tap${online.has(id)?'':' off'}" data-card="${esc(id)}"><span class="n">${i+1}</span>${avHTML(id)}<span class="nm">${esc(nameOf(id))}</span>${M.hostId===id?CROWN:''}<b>${sc[id]||0}</b></li>`).join('');
  const h=isHost();$('rematch').hidden=!h;$('toLobby').hidden=!h;
  if(!$('emsg').classList.contains('err'))msg($('emsg'),h?'':T('waitNext'));
  $('exp').textContent=xpMsg[M.gid]||'';awardXP();renderEndExtras();
  if(window.DGX&&DGX.onEnd)try{DGX.onEnd()}catch(e){console.warn(e)}
}

/* ---------- drawing board ----------
   Everything is drawn on a fixed 800x800 canvas so the fill bucket gives the same result on every phone,
   then scaled to the screen. Strokes and fills are saved in the database in the order they were made. */
const cv=$('cv');let S=300,dirty=true;
const gPic=new Picture(OFF,OFF),offC=gPic.c; // the whole game drawing (engine.js)
const gOps=()=>{if(gOps.v!==strokes||gOps.n!==strokeVer){gOps.v=strokes;gOps.n=strokeVer;gOps.L=[...strokes.keys()].sort().map(k=>strokes.get(k))}return gOps.L};let strokeVer=0;
const gScr=makeScreen({cv,wrap:$('bw'),pic:gPic,ops:()=>gOps(),cur:()=>cur,zoom:()=>window.__gView?window.__gView():{z:1,x:0,y:0},size:()=>S,busy:()=>!!(window.__gTwo&&window.__gTwo())});
function layout(){
  if(typeof gameFit==='function'&&gameFit.wait&&!cur){gameFit();return}
  const bw=$('bw');const w=bw.clientWidth-24,h=bw.clientHeight-8;const s=Math.max(120,Math.floor(Math.min(w,h)));
  const d=Math.min(devicePixelRatio||1,2.5);
  if(s!==S||cv.width!==Math.round(s*d)){S=s;cv.style.width=cv.style.height=s+'px';cv.width=cv.height=Math.round(s*d);dirty=true;gScr.moved()}
}
/* same idea as the drawing page (artFit): the bars, players and buttons get slimmer step by step (gfit1-gfit5) until the board is as wide as the phone. Never while someone is drawing a line or typing */
function gameFit(){const g=$('game'),bw=$('bw');if(g.hidden||!bw.clientWidth)return;if(cur||document.body.classList.contains('kb')||document.activeElement===$('ginp')||(window.__gTwo&&window.__gTwo())){layout();gameFit.wait=!!cur;return}
  gameFit.wait=false;for(let l=0;l<=5;l++){for(let i=1;i<=5;i++)g.classList.toggle('gfit'+i,i<=l);if(bw.clientHeight-8>=Math.min(bw.clientWidth-24,560))break}layout()}
{const ro=new ResizeObserver(()=>gameFit());ro.observe($('bw'));ro.observe($('game'));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>gameFit()).catch(()=>{})}
const okColor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#16171b';
function cleanStroke(v){
  if(v.t==='f')return {t:'f',c:okColor(v.c),x:Math.max(0,Math.min(1000,+v.x||0)),y:Math.max(0,Math.min(1000,+v.y||0)),...(+v.z>1?{z:Math.min(20,+v.z)}:{})};
  if(v.t==='g'){const p=[];for(const ch of arr(v.p))for(const x of (Array.isArray(ch)||typeof ch==='object'?arr(ch):[ch]))if(typeof x==='number')p.push(rd2(Math.max(-600,Math.min(1600,x))));return {t:'g',c:okColor(v.c),p}} // solid shape fill
  const w=Math.min(120,Math.max(.3,+v.w||8));
  const p=[];for(const ch of arr(v.p))for(const x of arr(ch))if(typeof x==='number')p.push(rd2(Math.max(-600,Math.min(1600,x))));
  const o={t:'s',c:okColor(v.c),w,p};if('gsch'.includes(v.b)&&String(v.b).length===1)o.b=v.b;return o; // the brush too: without it every special brush turned into a plain pen
}
function putStroke(key,v){
  if(!v||!M||!M.turn||v.n!==M.turn.n)return;
  const o=cleanStroke(v),e=strokes.get(key);if(e&&JSON.stringify(e)===JSON.stringify(o))return; // the same thing coming back from the server
  strokes.set(key,o);strokeVer++;dirty=true;
}
async function reloadBoard(){
  if(!code||!M||!M.turn)return;
  try{const s=await get(r(base()+'/board'));s.forEach(c=>{putStroke(c.key,c.val())})}catch(e){}
}
Object.assign(L.en,{wsWhat:'What do you want to do with',skipWord:'Skip word',skipWordSub:'You lose 20 points · next player draws',blockWordT:'Block word',blockWordSub:'Players vote to keep or block it',
  guessIt:'Guess it!',round:'Round',drawingNow:'drawing',typeGuess:'Type your guess...',loveIt:'Love it',lovedIt:'loved it',wordWasT:'The word was',drawnBy:'Drawn by',guessedItT:'guessed it!',
  exactBonus:'EXACT word · +20 bonus',drawerT:'drawer',nextDraws:'draws',tapOutside:'Tap anywhere outside to skip',acceptedBy:'accepted by',wonTurn:'won this turn! It was',firstRight:'first right guess!',
  nobodyGot:'Nobody got it',skippedT:'skipped the word',tapAgainAcc:'Tap again to accept',chatLocked:"You can't chat while you're drawing."});
Object.assign(L.ar,{wsWhat:'وش تبي تسوي بكلمة',skipWord:'تخطّى الكلمة',skipWordSub:'تخسر ٢٠ نقطة · اللاعب اللي بعدك يرسم',blockWordT:'احظر الكلمة',blockWordSub:'اللاعبين يصوّتون: تبقى أو تنحظر',
  guessIt:'خمّنها!',round:'الجولة',drawingNow:'يرسم',typeGuess:'اكتب تخمينك...',loveIt:'حبيتها',lovedIt:'حبوها',wordWasT:'الكلمة كانت',drawnBy:'رسمها',guessedItT:'عرفها!',
  exactBonus:'الكلمة بالضبط · +٢٠ بونص',drawerT:'الرسّام',nextDraws:'يرسم',tapOutside:'اضغط بأي مكان برّا عشان تتخطّى',acceptedBy:'قبلها',wonTurn:'فاز بهالدور! كانت',firstRight:'أول تخمين صح!',
  nobodyGot:'محد عرفها',skippedT:'تخطّى الكلمة',tapAgainAcc:'اضغط مرة ثانية عشان تقبل',chatLocked:'ما تقدر تسولف وانت ترسم.'});
Object.assign(L.en,{pen:'Pen',glow:'Glow',spray:'Spray',crayon:'Crayon',highlighter:'Marker',fill:'Fill',eraser:'Eraser',clearT:'Clear',shapesT:'Shapes',clearBoardQ:'Clear the whole drawing?'});
Object.assign(L.ar,{pen:'قلم',glow:'توهّج',spray:'بخّاخ',crayon:'شمع',highlighter:'هايلايتر',fill:'تعبئة',eraser:'ممحاة',clearT:'مسح',shapesT:'أشكال',clearBoardQ:'تمسح الرسمة كلها؟'});
const BRUSHES=[['p','pen'],['g','glow'],['s','spray'],['c','crayon'],['h','highlighter']];
const BR_ICON={p:'<i class="bre">🖊️</i>',g:'<i class="bre">✨</i>',c:'<i class="bre">🖍️</i>',
  s:'<svg viewBox="0 0 24 24" class="brc"><rect x="7" y="9" width="10" height="13" rx="2.5" fill="#e23a4b"/><rect x="9" y="5.5" width="6" height="3.5" rx="1" fill="#9aa0b4"/><rect x="10.5" y="3" width="3" height="2.5" fill="#55516e"/><circle cx="4" cy="4" r="1" fill="#e23a4b"/><circle cx="6" cy="2.5" r=".8" fill="#e23a4b"/><circle cx="3.5" cy="7" r=".8" fill="#e23a4b"/><rect x="7" y="13" width="10" height="3" fill="#fff" opacity=".5"/></svg>',
  h:'<svg viewBox="0 0 24 24" class="brc"><path d="M14.5 3.5l6 6-9.5 9.5-6-6z" fill="#ffd23f" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><path d="M5 13l6 6-3 1.5-4.5-4.5z" fill="#1d1b2e" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><path d="M14.5 3.5l2-2 6 6-2 2z" fill="#ff8a1f" stroke="#fff" stroke-width="1.6" paint-order="stroke"/></svg>'};
let brush='p';const bSize={p:12,g:14,s:24,c:14,h:26,e:28};try{Object.assign(bSize,JSON.parse(ls.get('dg_bsize')||'{}'))}catch(e){}
const curW=()=>Math.max(1,Math.min(100,tool==='eraser'?bSize.e:bSize[brush]||12));
// slider is gentle for small sizes: 0..100 position -> 1..100 width
const szW=pos=>Math.max(1,Math.round(1+99*(pos/100)**2)),szPos=w=>Math.round(100*Math.sqrt(Math.max(0,w-1)/99));
const szStep=(w,d)=>{const st=w<10?1:w<30?2:5;return Math.max(1,Math.min(100,w+d*st))};
const curB=()=>tool==='brush'&&brush!=='p'?brush:null;
const FANCY_COST={g:1,s:1,c:1,h:1};
window.__renderBrushes=()=>renderBrushes();
function renderBrushes(){
  const art=!$('artPg').hidden&&window.DGX&&DGX.expressOn&&DGX.expressOn();
  document.querySelectorAll('[data-brushes]').forEach(box=>{box.innerHTML=BRUSHES.map(([b,n])=>`<button type="button" data-br="${b}" aria-pressed="${tool==='brush'&&brush===b}">${BR_ICON[b]}<span>${esc(T(n))}</span>${art&&FANCY_COST[b]?`<span class="ct" title="uses 1 paint"${(window.D_used||new Set()).has(b)?' hidden':''}><i>🎨</i>1</span>`:''}</button>`).join('')});
  const v=curW();document.querySelectorAll('[data-bsize]').forEach(i=>i.value=szPos(v));document.querySelectorAll('[data-szval]').forEach(b=>b.textContent=v);
  document.querySelectorAll('[data-szdot]').forEach(d=>{const z=Math.max(2,Math.min(28,2+v*.26));d.innerHTML=`<i style="width:${z}px;height:${z}px;color:${tool==='eraser'?'#bbb':color}"></i>`});
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-br],[data-at],#bucket,#eraser');if(b&&typeof keepShapes==='function')keepShapes()},true); // picking a tool while a shape is still being placed: the shape stays where it is and the tool works straight away
function keepShapes(){try{artShapes.keep();if(canDraw())gameShapes.keep()}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-br]');if(!b)return;brush=b.dataset.br;tool='brush';syncTools()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-szstep]');if(!b)return;const v=szStep(curW(),+b.dataset.szstep);if(tool==='eraser')bSize.e=v;else bSize[brush]=v;ls.set('dg_bsize',JSON.stringify(bSize));renderBrushes()});
document.addEventListener('input',e=>{const i=e.target.closest('[data-bsize]');if(!i)return;const v=szW(+i.value);if(tool==='eraser')bSize.e=v;else bSize[brush]=v;ls.set('dg_bsize',JSON.stringify(bSize));renderBrushes()});
function compose(){gPic.render(gOps())}
(function frame(){if(dirty&&!$('game').hidden){dirty=false;gScr.paint()}requestAnimationFrame(frame)})();
const gZ=()=>window.__gView?window.__gView().z:1;
function pt(e){const b=cv.getBoundingClientRect();return [(window.__gView&&window.__gView().z>2?rd2:rd1)(Math.max(0,Math.min(1000,(e.clientX-b.left)/b.width*1000))),(window.__gView&&window.__gView().z>2?rd2:rd1)(Math.max(0,Math.min(1000,(e.clientY-b.top)/b.height*1000)))]}
const canDraw=()=>amDrawer()&&live()&&!M.turn.choosing;
let gRedo=[];window.__gRedo=()=>gRedo; // strokes you undid this turn, so Redo can put them back
let gFill=null; // Fill waits for the finger to lift, so a two-finger zoom never fills
cv.addEventListener('pointerdown',e=>{
  if(window.__gTwo&&window.__gTwo())return; // a second finger is zooming, not drawing
  if(!canDraw())return;e.preventDefault();
  const [x,y]=pt(e);
  if(tool==='bucket'){gFill={id:e.pointerId,x,y,cx:e.clientX,cy:e.clientY};return}
  gRedo=[];
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  cur={id:push(r(base()+'/board')).key,t:'s',c:tool==='eraser'?'#ffffff':color,w:curW(),p:[x,y],sent:0,k:0,started:false};if(curB())cur.b=curB();dirty=true;
});
cv.addEventListener('pointermove',e=>{
  if(!cur||(window.__gTwo&&window.__gTwo()))return;e.preventDefault();
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of evs){const [x,y]=pt(ev);const p=cur.p;if(Math.abs(x-p[p.length-2])+Math.abs(y-p[p.length-1])>=Math.max(.4,3/gZ()))p.push(x,y)}
  dirty=true;
});
function endStroke(){if(!cur)return;flush();cur=null;dirty=true}
window.__gCancelStroke=()=>{gFill=null;if(!cur)return;const id=cur.id,st=cur.started;cur=null;dirty=true;if(st)remove(r(base()+'/board/'+id)).catch(()=>{})}; // second finger came down: the line just started is dropped
cv.addEventListener('pointerup',e=>{if(gFill&&gFill.id===e.pointerId){const f=gFill;gFill=null;if(canDraw()&&!(window.__gTwo&&window.__gTwo())&&Math.hypot(e.clientX-f.cx,e.clientY-f.cy)<14){gRedo=[];const k=push(r(base()+'/board')).key;set(r(base()+'/board/'+k),{t:'f',x:f.x,y:f.y,c:color,n:M.turn.n,...zTag(window.__gView?window.__gView().z:1)}).catch(()=>{})}}});
cv.addEventListener('pointerup',endStroke);cv.addEventListener('pointercancel',endStroke);
/* ---- zoom on the game board: two fingers pinch and move, a small bar floats in the corner while zoomed ---- */
(()=>{const bw=$('bw'),G={z:1,x:0,y:0},ZM=20,pts=new Map();window.__gView=()=>G;let pin=null;
  const bar=document.createElement('div');bar.className='gzbar';bar.hidden=true;
  bar.innerHTML='<button type="button" data-gz="out" aria-label="Zoom out">−</button><b data-gzl>100%</b><button type="button" data-gz="in" aria-label="Zoom in">+</button><button type="button" class="full" data-gz="fit">⤢ <span class="gzft">Full</span></button>';
  bw.appendChild(bar);
  const clamp=()=>{G.z=Math.max(1,Math.min(ZM,G.z));const m=S*(G.z-1);G.x=Math.max(-m,Math.min(0,G.x));G.y=Math.max(-m,Math.min(0,G.y))};
  const apply=()=>{clamp();window.__gZ=G.z;cv.style.transformOrigin='0 0';cv.style.transform=G.z>1.001?`translate(${G.x}px,${G.y}px) scale(${G.z})`:'';
    bw.classList.toggle('gzoomed',G.z>1.001);bar.hidden=!(G.z>1.001);bar.querySelector('[data-gzl]').textContent=Math.round(G.z*100)+'%';bar.querySelector('.gzft').textContent=(typeof AR==='function'&&AR())?'كامل':'Full';
    gScr.moved()};
  let sp=null;window.__gShapeZoom={start(P){const [a,c]=P,b=cv.getBoundingClientRect();sp={d:Math.hypot(a[0]-c[0],a[1]-c[1])||1,z:G.z,L:b.left-G.x,T:b.top-G.y,ux:((a[0]+c[0])/2-b.left)/G.z,uy:((a[1]+c[1])/2-b.top)/G.z}},
    move(P){if(!sp)return;const [a,c]=P;G.z=Math.max(1,Math.min(ZM,sp.z*(Math.hypot(a[0]-c[0],a[1]-c[1])||1)/sp.d));G.x=(a[0]+c[0])/2-sp.L-G.z*sp.ux;G.y=(a[1]+c[1])/2-sp.T-G.z*sp.uy;apply()},end(){sp=null}};
  const zoomAt=(nz,cx,cy)=>{const b=cv.getBoundingClientRect(),ox=b.left-G.x,oy=b.top-G.y,px=(cx-ox-G.x)/G.z,py=(cy-oy-G.y)/G.z;G.z=Math.max(1,Math.min(ZM,nz));G.x=cx-ox-px*G.z;G.y=cy-oy-py*G.z;apply()};
  window.__gZoomReset=()=>{G.z=1;G.x=G.y=0;apply()};
  window.__gTwo=()=>!!pin;
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-gz]');if(!b)return;const r0=cv.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;
    if(b.dataset.gz==='fit')window.__gZoomReset();else zoomAt(G.z*(b.dataset.gz==='in'?1.5:1/1.5),cx,cy)});
  cv.addEventListener('pointerdown',e=>{if(e.isPrimary&&pts.size){pts.clear();pin=null;if(window.__gCancelStroke)window.__gCancelStroke()} /* forget any finger the phone lost track of */ pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){window.__gCancelStroke&&window.__gCancelStroke();const [a,c]=[...pts.values()];pin={d:Math.hypot(a[0]-c[0],a[1]-c[1])||1,z:G.z,mx:(a[0]+c[0])/2,my:(a[1]+c[1])/2,x:G.x,y:G.y}}},true);
  cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(!pin||pts.size<2)return;e.preventDefault();e.stopImmediatePropagation();
    const [a,c]=[...pts.values()],d=Math.hypot(a[0]-c[0],a[1]-c[1])||1,mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;
    const nz=Math.max(1,Math.min(ZM,pin.z*d/pin.d)),k=nz/pin.z;G.z=nz;
    const b=cv.getBoundingClientRect(),ox=b.left-G.x,oy=b.top-G.y; // where the board sits with no zoom
    G.x=mx-ox-(pin.mx-ox-pin.x)*k;G.y=my-oy-(pin.my-oy-pin.y)*k;apply()},true);
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2&&pin){pin=null;if(G.z<1.12){G.z=1;G.x=G.y=0}apply()}};
  cv.addEventListener('pointerup',up,true);cv.addEventListener('pointercancel',up,true);
})();
function flush(){
  if(!cur||!M||!M.turn)return;
  const pts=cur.p.slice(cur.sent);if(cur.started&&!pts.length)return;
  const u={};if(!cur.started){u.t='s';u.c=cur.c;u.w=cur.w;u.n=M.turn.n;if(cur.b)u.b=cur.b;cur.started=true}
  if(pts.length){u['p/'+(cur.k++)]=pts;cur.sent=cur.p.length}
  update(r(base()+'/board/'+cur.id),u).catch(()=>{});
}
setInterval(()=>{if(cur)flush()},90);

/* ---------- colors, tools, color wheel ---------- */
const COLORS=['#232038','#e23a4b','#ff8a1f','#ffd23f','#2ecc71','#3b5bfd','#7b5cff','#ff5fa2','#8a5a2b','#ffffff'];
const SIZES=[5,12,26];
let customColor=ls.get('dg_custom');if(!/^#[0-9a-f]{6}$/i.test(customColor||''))customColor=null;
function renderColors(){
  // 2.0: 10 ready colours (white is the last one), the rainbow picker, then the last colour picked from the rainbow
  const one=(c,i)=>`<button data-c="${c}" style="background:${c}" aria-label="color ${i+1}" aria-pressed="${tool!=='eraser'&&c===color}"></button>`;
  $('colors').innerHTML=COLORS.map(one).join('')+`<button class="wheel" id="openWheel" aria-label="${esc(T('pickColor'))}"></button>`+(customColor&&!COLORS.includes(customColor)?one(customColor,10).replace('<button ','<button class="lastc" '):'');
}
function syncTools(){
  renderColors();
  document.querySelectorAll('.sz').forEach(b=>b.setAttribute('aria-pressed',tool==='brush'&&+b.dataset.s===sizeI));
  $('bucket').setAttribute('aria-pressed',tool==='bucket');$('eraser').setAttribute('aria-pressed',tool==='eraser');
  if(typeof renderArtTools==='function'&&$('acolors'))renderArtTools();
  renderBrushes();if(window.DGX&&DGX.expressCost)DGX.expressCost();
}
$('colors').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='openWheel'){openWheel();return}color=b.dataset.c;if(tool==='eraser')tool='brush';syncTools()});
document.querySelectorAll('.sz').forEach(b=>b.addEventListener('click',()=>{sizeI=+b.dataset.s;tool='brush';syncTools()}));
$('bucket').addEventListener('click',()=>{tool=tool==='bucket'?'brush':'bucket';syncTools()});
$('eraser').addEventListener('click',()=>{tool=tool==='eraser'?'brush':'eraser';syncTools()});
$('undo').addEventListener('click',()=>{if(!amDrawer()||!strokes.size)return;const k=[...strokes.keys()].sort().pop();{const v=strokes.get(k);if(v)gRedo.push({k,n:M.turn.n,v})}strokes.delete(k);strokeVer++;dirty=true;remove(r(base()+'/board/'+k)).catch(()=>{})});
window.__gameRedo=()=>{if(!amDrawer())return;gRedo=gRedo.filter(o=>o.n===M.turn.n);const o=gRedo.pop();if(!o)return;const v=o.v,d=v.t==='f'?{t:'f',x:v.x,y:v.y,c:v.c,n:o.n,...zTag(v.z)}:v.t==='g'?{t:'g',c:v.c,n:o.n,p:{0:v.p}}:{t:'s',c:v.c,w:v.w,n:o.n,p:{0:v.p},...(v.b?{b:v.b}:{})};strokes.set(o.k,v);strokeVer++;dirty=true;set(r(base()+'/board/'+o.k),d).catch(()=>{})};
if($('redo'))$('redo').addEventListener('click',()=>window.__gameRedo());
$('clear').addEventListener('click',()=>{if(!amDrawer())return;ask(T('clearBoardQ'),T('clearT'),()=>{if(!amDrawer())return;strokes=new Map();strokeVer++;dirty=true;remove(r(base()+'/board')).catch(()=>{})})});

const wc=$('wheel'),wctx=wc.getContext('2d');let wh=0,wsat=0,wv=1,wDrag=false;
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5),f(3),f(1)].map(x=>Math.round(x*255))}
const toHex=([r1,g,b])=>'#'+[r1,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
function drawWheel(){
  const W=wc.width,R=W/2,img=wctx.createImageData(W,W),d=img.data;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const dx=x-R,dy=y-R,dist=Math.sqrt(dx*dx+dy*dy);const i=(y*W+x)*4;
    if(dist>R){d[i+3]=0;continue}const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360;const [r1,g,b]=hsv2rgb(h,dist/R,wv);d[i]=r1;d[i+1]=g;d[i+2]=b;d[i+3]=dist>R-1.5?Math.round((R-dist)/1.5*255):255}
  wctx.putImageData(img,0,0);
  const a=wh*Math.PI/180,px=R+Math.cos(a)*wsat*R,py=R+Math.sin(a)*wsat*R;
  wctx.lineWidth=5;wctx.strokeStyle='#fff';wctx.beginPath();wctx.arc(px,py,16,0,6.2832);wctx.stroke();wctx.lineWidth=2;wctx.strokeStyle='#000';wctx.beginPath();wctx.arc(px,py,19,0,6.2832);wctx.stroke();
  $('wprev').style.background=toHex(hsv2rgb(wh,wsat,wv));
}
function wheelPick(e){const b=wc.getBoundingClientRect();const dx=(e.clientX-b.left)/b.width*2-1,dy=(e.clientY-b.top)/b.height*2-1;wh=(Math.atan2(dy,dx)*180/Math.PI+360)%360;wsat=Math.min(1,Math.sqrt(dx*dx+dy*dy));drawWheel()}
wc.addEventListener('pointerdown',e=>{wDrag=true;try{wc.setPointerCapture(e.pointerId)}catch(_){}wheelPick(e)});
wc.addEventListener('pointermove',e=>{if(wDrag)wheelPick(e)});
wc.addEventListener('pointerup',()=>{wDrag=false});
$('wval').addEventListener('input',()=>{wv=+$('wval').value/100;drawWheel()});
function openWheel(){
  const c=customColor||color;const rr=parseInt(c.slice(1,3),16)/255,gg=parseInt(c.slice(3,5),16)/255,bb=parseInt(c.slice(5,7),16)/255;
  const mx=Math.max(rr,gg,bb),mn=Math.min(rr,gg,bb),dl=mx-mn;wv=mx;wsat=mx?dl/mx:0;
  wh=!dl?0:mx===rr?60*(((gg-bb)/dl)%6):mx===gg?60*((bb-rr)/dl+2):60*((rr-gg)/dl+4);wh=(wh+360)%360;
  $('wval').value=Math.round(wv*100);drawWheel();$('wheelSheet').hidden=false;
}
$('wno').addEventListener('click',()=>{$('wheelSheet').hidden=true});
$('wyes').addEventListener('click',()=>{customColor=toHex(hsv2rgb(wh,wsat,wv));ls.set('dg_custom',customColor);color=customColor;if(tool==='eraser')tool='brush';$('wheelSheet').hidden=true;syncTools()});
syncTools();

/* =====================================================================
   PART 2: friends, messages, block & report, swear filter, levels & XP,
   leaderboard, suggestions, admin
   ===================================================================== */
Object.assign(L.en,{
friends:'Friends',messages:'Messages',leaderboard:'Leaderboard',suggest:'Ideas',admin:'Admin',back:'Back',
sugHint:'Suggest a category, report a bug, help us improve!',level:'Level',titleL:'Title',nSale:'bought your drawing as a banner',draftMax:'You can keep up to 20 drafts. Delete one to save a new one.',blockHint:'Word impossible to draw? Tap it to vote it out.',expressArt:'Express your art',paintings:'Paintings',artSave:'Save',artMax:'You can keep up to 5 paintings. Delete one to make room.',artDelQ:'Delete this painting?',artSaved:'Saved to your profile!',artBy:'Painted by',artEmpty:'Draw something first.',artTooBig:'This painting is too detailed to save. Try clearing some.',delPainting:'Delete painting',myProfile:'Tap your name to see your profile',lvUpT:'Level up!',newTitle:'New title!',nowTitle:'Your title right now',nextTitle:'Next title at level {n}:',topTitle:'You reached the top title!',okNice:'Nice!',lv:'Lv',
friendReqs:'Friend requests',addFriend:'Add friend',yourFriends:'Your friends',noFriends:'No friends yet. Search for a username above, or tap a player during a game.',
reqSent:'Request sent',friendsYes:'Friends ✓',acceptReq:'Accept request',removeFriend:'Remove friend',removeFriendQ:'Remove {n} from your friends?',remove:'Remove',
friendAdded:'You are now friends with',reqSentTo:'Friend request sent to',message:'Message',blockUser:'Block',unblock:'Unblock',blockedList:'Blocked players',blockedTag:'Blocked',
blockQ:'Block {n}? They won\'t be able to message you, invite you or add you as a friend.',blockedNote:'You blocked this player.',cantMsg:'You can\'t message this player.',
report:'Report',reportTitle:'Report {n}',rBad:'Bad words',rCheat:'Cheating',rSpam:'Spam',rOther:'Other',reportPh:'Tell us what happened (optional)',reportSent:'Thanks. Your report was sent to the admin.',
onlineS:'Online',playing:'Playing',offlineS:'Offline',
noChats:'No messages yet. Open a friend or a player card to start a chat.',dmNote:'Text only, no links.',dmEmpty:'Say hi 👋',
delMsgQ:'Delete this message for everyone?',del:'Delete',clearChat:'Clear chat',clearQ:'Clear this chat? Messages are removed from your screen only.',clearYes:'Clear',
newMsgFrom:'New message from',viewProfile:'View profile',
lbWeekly:'This week',lbAll:'All time',lbNote:'The weekly board starts again every Sunday.',lbEmpty:'No scores yet. Play a game to be first!',
sugTitle:'Send a suggestion',sugPh:'Your idea, a new category, or a bug you found…',words:'words',sugSent:'Thanks! The admin will read it.',sugLong:'Please keep it under 300 words.',wait1:'Please wait a minute before sending again.',
badName:'Please choose a different username.',xpEarned:'You earned',levelUp:'Level up!',
aOverview:'Overview',aInbox:'Inbox',aWords:'Words',aGames:'Games played',aRooms:'Rooms created',aUsers:'Players',aOnline:'Online now',aOffline:'Offline',
aReports:'Reports',aSugs:'Suggestions',aReply:'Reply',aDone:'Done',aEmpty:'Nothing here.',aGuessed:'Most guessed',aNever:'Never guessed',aBlocked:'Most blocked',
aViewChats:'View chats',aSince:'Joined',aWins:'Wins',aJoinedR:'Rooms joined',aPoints:'Total points',aReadOnly:'Read only (admin view)',aAbout:'about',aNoPerm:'Admin access failed. Check that the new database rules are published.',aViewChat:'View chat',aTimes:'times'},
);
Object.assign(L.ar,{
friends:'الأصدقاء',messages:'الرسائل',leaderboard:'المتصدرون',suggest:'أفكار',admin:'الإدارة',back:'رجوع',
sugHint:'اقترح فئة، بلّغ عن مشكلة، وساعدنا نطوّر اللعبة!',level:'المستوى',titleL:'اللقب',nSale:'اشترى رسمتك كغلاف',draftMax:'تقدر تحتفظ بـ 20 مسوّدة بس. احذف وحدة عشان تحفظ جديدة.',blockHint:'الكلمة مستحيلة ترسمها؟ اضغط عليها وصوّتوا تحذفونها.',expressArt:'عبّر عن فنّك',paintings:'اللوحات',artSave:'حفظ',artMax:'تقدر تحتفظ بـ 5 لوحات بس. احذف وحدة عشان تضيف جديدة.',artDelQ:'حذف هذه اللوحة؟',artSaved:'انحفظت في ملفك!',artBy:'رسم',artEmpty:'ارسم شي أول.',artTooBig:'اللوحة فيها تفاصيل وايد. جرّب تمسح شوي.',delPainting:'حذف اللوحة',myProfile:'اضغط على اسمك عشان تشوف ملفك',lvUpT:'مستوى جديد!',newTitle:'لقب جديد!',nowTitle:'لقبك الحالي',nextTitle:'اللقب الجاي عند المستوى {n}:',topTitle:'وصلت لأعلى لقب!',okNice:'حلو!',lv:'مستوى',
friendReqs:'طلبات الصداقة',addFriend:'إضافة صديق',yourFriends:'أصدقاؤك',noFriends:'لا يوجد أصدقاء بعد. ابحث باسم المستخدم في الأعلى، أو اضغط على لاعب أثناء اللعب.',
reqSent:'تم إرسال الطلب',friendsYes:'أصدقاء ✓',acceptReq:'قبول الطلب',removeFriend:'إزالة الصديق',removeFriendQ:'إزالة {n} من أصدقائك؟',remove:'إزالة',
friendAdded:'أصبحتما صديقين:',reqSentTo:'تم إرسال طلب صداقة إلى',message:'مراسلة',blockUser:'حظر',unblock:'إلغاء الحظر',blockedList:'اللاعبون المحظورون',blockedTag:'محظور',
blockQ:'حظر {n}؟ لن يستطيع مراسلتك أو دعوتك أو إضافتك كصديق.',blockedNote:'قمت بحظر هذا اللاعب.',cantMsg:'لا يمكنك مراسلة هذا اللاعب.',
report:'إبلاغ',reportTitle:'الإبلاغ عن {n}',rBad:'كلام غير لائق',rCheat:'غش',rSpam:'إزعاج',rOther:'أخرى',reportPh:'اكتب لنا ماذا حدث (اختياري)',reportSent:'شكراً. تم إرسال بلاغك إلى الإدارة.',
onlineS:'متصل',playing:'يلعب الآن',offlineS:'غير متصل',
noChats:'لا توجد رسائل بعد. افتح صفحة صديق أو بطاقة لاعب لبدء محادثة.',dmNote:'نصوص فقط، بدون روابط.',dmEmpty:'قل مرحباً 👋',
delMsgQ:'حذف هذه الرسالة عند الجميع؟',del:'حذف',clearChat:'مسح المحادثة',clearQ:'مسح هذه المحادثة؟ تُحذف الرسائل من شاشتك فقط.',clearYes:'مسح',
newMsgFrom:'رسالة جديدة من',viewProfile:'عرض الملف',
lbWeekly:'هذا الأسبوع',lbAll:'كل الأوقات',lbNote:'ترتيب الأسبوع يبدأ من جديد كل يوم أحد.',lbEmpty:'لا توجد نتائج بعد. العب لتكون الأول!',
sugTitle:'أرسل اقتراحاً',sugPh:'فكرتك، أو فئة جديدة، أو مشكلة واجهتك…',words:'كلمة',sugSent:'شكراً! ستقرأه الإدارة.',sugLong:'الحد الأقصى 300 كلمة.',wait1:'انتظر دقيقة قبل الإرسال مرة أخرى.',
badName:'اختر اسم مستخدم آخر من فضلك.',xpEarned:'حصلت على',levelUp:'مستوى جديد!',
aOverview:'نظرة عامة',aInbox:'البريد',aWords:'الكلمات',aGames:'الألعاب الملعوبة',aRooms:'الغرف المُنشأة',aUsers:'اللاعبون',aOnline:'متصل الآن',aOffline:'غير متصل',
aReports:'البلاغات',aSugs:'الاقتراحات',aReply:'رد',aDone:'تم',aEmpty:'لا يوجد شيء.',aGuessed:'الأكثر تخميناً',aNever:'لم يخمّنها أحد',aBlocked:'الأكثر حظراً',
aViewChats:'عرض المحادثات',aSince:'انضم',aWins:'الانتصارات',aJoinedR:'الغرف التي دخلها',aPoints:'مجموع النقاط',aReadOnly:'للقراءة فقط (عرض الإدارة)',aAbout:'عن',aNoPerm:'تعذّر فتح الإدارة. تأكد أن قواعد قاعدة البيانات الجديدة منشورة.',aViewChat:'عرض المحادثة',aTimes:'مرة'});

const ADMIN_EMAIL=emailFor('admin');
let isAdmin=false;
const Tn=(k,n)=>T(k).replace('{n}',n);
const n15=v=>String(v??'?').slice(0,15);
const okId=id=>/^[A-Za-z0-9]{10,40}$/.test(id||'');
const avFor=(id,n)=>`<span class="av" data-avu="${esc(id)}" style="background:${avColor(id)}">${initial(n)}</span>`;
function nameFromEmail(e){const m=/^u([0-9a-f]+)@drawguess\.app$/.exec(e||'');if(!m)return '';try{return new TextDecoder().decode(new Uint8Array(m[1].match(/../g).map(h=>parseInt(h,16))))}catch(x){return ''}}
const bump=k=>{if(db&&acct)set(r('stats/'+k),increment(1)).catch(()=>{})};
const bumpMe=k=>{if(db&&acct)set(r(`users/${me}/stats/${k}`),increment(1)).catch(()=>{})};
const wordStat=(wk,f)=>{if(db&&f&&wk&&/^[a-z0-9_-]+$/.test(wk))set(r(`wordStats/${wk}/${f}`),increment(1)).catch(()=>{})};
const fmtTime=at=>{if(!at)return '';const d=new Date(at),t=new Date(),loc=ui==='ar'?'ar-KW-u-nu-latn':'en-GB';
  return d.toDateString()===t.toDateString()?d.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(loc,{day:'numeric',month:'short'})};

/* ---------- swear filter ---------- */
const deleet=s=>String(s||'').toLowerCase().replace(/[0@4$5137]/g,c=>({'0':'o','@':'a','4':'a','$':'s','5':'s','1':'i','3':'e','7':'t'}[c]));
const BAD_BASE=new Set((W.BAD_WORDS||[]).map(w=>normW(w)).filter(Boolean));
let BAD_SET=new Set(BAD_BASE);
// Admin's live list (config/badwords): {add:{word:1}, del:{word:1}} on top of the built-in list
function setBadLive(v){v=v||{};const add=Object.keys(v.add||{}).map(w=>normW(w)).filter(Boolean),del=new Set(Object.keys(v.del||{}).map(w=>normW(w)));
  BAD_SET=new Set([...BAD_BASE].filter(w=>!del.has(w)).concat(add))}
const BAD_ROOTS=['fuck','shit','bitch','cunt','nigg','fagg','whore','slut','porn','dildo','wank','asshole','bastard','pussy'];
const AR_PRE=['وال','بال','لل','ال','يا','و'];
function badTok(t){
  if(BAD_SET.has(t))return true;
  for(const p of AR_PRE)if(t.length>p.length+1&&t.startsWith(p)&&BAD_SET.has(t.slice(p.length)))return true;
  return BAD_ROOTS.some(b=>t.includes(b));
}
const tokOf=w=>normW(deleet(w));
function maskBad(s){
  s=String(s||'');
  return s.replace(/\S+/g,w=>{const t=tokOf(w),t2=normW(w);return (t&&badTok(t))||(t2&&badTok(t2))?'★★★':w});
}
const hasBad=s=>maskBad(s)!==String(s||'');
const RESERVED=(W.RESERVED_NAMES||['admin']).map(x=>normW(x));
function badName(n){
  const a=normW(n),b=tokOf(n);
  if(RESERVED.some(x=>a===x||b===x)||a.startsWith('admin')||b.startsWith('admin'))return true;
  const lk=String(n||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/0/g,'o').replace(/[1!|l]/g,'i').replace(/3/g,'e').replace(/[4@]/g,'a').replace(/5/g,'s').replace(/rn/g,'m').replace(/[^\p{L}]/gu,'');
  if(/admin|ادمن|ادمين|مشرف|الادارة|اداره/.test(lk))return true; // no look-alikes of the admin
  if(hasBad(n))return true;
  for(const w of BAD_SET){if(w.length>=4&&(a.includes(w)||b.includes(w)))return true}
  return BAD_ROOTS.some(x=>a.includes(x)||b.includes(x));
}

/* ---------- levels & XP ----------
   Reaching level L needs 25 × (L−1)² XP in total, so every level needs a bit more than the one before.
   A game gives your room points (max 1000) + 20 for finishing. Level 100 ≈ 800 games. */
const MAXLV=100;
const LV_K=35; // level curve: reaching level L needs 35 x (L-1)^2 XP
const lvTotal=l=>LV_K*(l-1)*(l-1);
const levelOf=xp=>Math.min(MAXLV,Math.floor(Math.sqrt(Math.max(0,+xp||0)/LV_K))+1);
const TITLES=Array.isArray(W.LEVEL_TITLES)&&W.LEVEL_TITLES.length?W.LEVEL_TITLES:[['Scribbler','مُخربِش']];
const titleOf=l=>L2(TITLES[Math.min(TITLES.length-1,Math.floor(l/10))]);
const descOf=l=>{const t=TITLES[Math.min(TITLES.length-1,Math.floor(l/10))]||[];return (ui==='ar'?t[3]:t[2])||t[2]||''};
const lvLabel=xp=>{const l=levelOf(xp);return T('level')+' '+l+' · '+T('titleL')+': '+titleOf(l)};
const weekId=()=>'w'+Math.floor((now()+3*3600000-Date.UTC(1970,0,4))/604800000); // weeks start Sunday, Kuwait time
let myXp=0;
const xpMsg={},awarded=new Set();
function renderLevel(){
  if(!acct)return;const l=levelOf(myXp);
  $('lvname').textContent=lvLabel(myXp);
  $('lvxp').textContent=l>=MAXLV?myXp+' XP':(myXp-lvTotal(l))+' / '+(lvTotal(l+1)-lvTotal(l))+' XP';
  $('lvbar').style.width=(l>=MAXLV?100:Math.round((myXp-lvTotal(l))/(lvTotal(l+1)-lvTotal(l))*100))+'%';
  const adm=isAdmin; // the admin has no level or title
  if(adm)$('lvname').textContent=ui==='ar'?'👑 الأدمن · صانع اللعبة':"👑 ADMIN · The game's maker";
  { // the title's funny line in a little speech bubble under the level
    let td=$('tdesc');if(!td){td=document.createElement('span');td.id='tdesc';td.className='tdesc';$('lvname').after(td)}
    const d=adm?'':descOf(levelOf(myXp));td.hidden=!d;td.innerHTML=d?`<i>💬</i><span>${esc(d)}</span>`:'';}
  ['lvbar','lvxp'].forEach(k=>{const e=$(k);if(e&&e.parentElement)(k==='lvbar'?e.parentElement:e).style.display=adm?'none':''});
  const rt=document.querySelector('#lvlcard .roadtag');if(rt)rt.style.display=adm?'none':'';
}
async function awardXP(){
  if(!db||!acct||!M||M.phase!=='end'||!M.gid||awarded.has(M.gid)||!M.order.includes(me))return;
  awarded.add(M.gid);if(ls.get('dg_xpg')===M.gid)return;ls.set('dg_xpg',M.gid);
  if(isAdmin){xpMsg[M.gid]='👑 '+(ui==='ar'?'الأدمن ما ياخذ جوائز من اللعب.':'The admin earns no rewards from games.');return}
  const gid=M.gid,sc=M.scores||{},my=Math.max(0,sc[me]||0);
  let gain=Math.min(1000,my)+20,top=Math.max(0,...M.order.map(id=>sc[id]||0)),win=my>0&&my===top;
  try{
    const wk=weekId();
    const [xs,ws]=await Promise.all([get(r(`users/${me}/xp`)),get(r(`lb/${wk}/${me}/xp`))]);
    let ex=null;try{ex=window.DGX&&DGX.gameRewards?await DGX.gameRewards({gid,my,win,oldXp:+xs.val()||0}):null}catch(e){console.warn(e)}
    if(ex&&ex.minusXp)gain=Math.max(20,gain-ex.minusXp);
    const oldXp=+xs.val()||0,newXp=oldXp+gain+(ex&&ex.plusXp||0);
    const u={[`users/${me}/xp`]:newXp,[`users/${me}/xpAt`]:serverTimestamp(),[`users/${me}/stats/games`]:increment(1),[`users/${me}/stats/points`]:increment(my),
      [`lb/${wk}/${me}`]:{name:acct.name,xp:(+ws.val()||0)+gain,lvl:levelOf(newXp)}};
    if(win)u[`users/${me}/stats/wins`]=increment(1);
    let cg=20+(win?30:0);if(ex){cg+=ex.plusCoins||0;Object.assign(u,ex.upd||{})}u[`users/${me}/coins`]=myCoins+cg;u[`users/${me}/coinsAt`]=serverTimestamp();
    await update(ref(db),u);if(ex&&ex.after)ex.after();
    const up=levelOf(newXp)>levelOf(oldXp);
    xpMsg[gid]=T('xpEarned')+' +'+(newXp-oldXp)+' XP · '+Tn('coinsEarned',cg)+(ex&&ex.msg?' · '+ex.msg:'')+(up?' · '+T('levelUp')+' '+lvLabel(newXp):'');
    if(M&&M.gid===gid&&M.phase==='end'){$('exp').textContent=xpMsg[gid];if(up)confetti()}
    if(up)showLevelPop('up',newXp,oldXp);
  }catch(e){console.warn('xp',e)}
}

// popup: 'up' after levelling up, 'hello' once per visit after logging in
function showLevelPop(kind,xp,oldXp){
  if(isAdmin)return; // no level pop-ups for the admin
  const l=levelOf(xp),changed=kind==='up'&&titleOf(l)!==titleOf(levelOf(oldXp));
  $('lpkind').textContent=kind==='up'?T('lvUpT'):T('nowTitle');
  $('lpnum').textContent=l;$('lplv').textContent=T('level')+' '+l;
  $('lpnew').textContent=changed?T('newTitle'):'';$('lpnew').hidden=!changed;
  $('lptitle').textContent=titleOf(l);$('lpdesc').textContent=descOf(l);
  const next=(Math.floor(l/10)+1)*10;
  $('lpnext').textContent=l>=MAXLV?T('topTitle'):Tn('nextTitle',Math.min(next,MAXLV))+' '+titleOf(Math.min(next,MAXLV));
  $('lpok').textContent=T('okNice');$('lvSheet').hidden=false;
  if(kind==='up'){confetti();if(window.DGX&&DGX.sndNext)DGX.sndNext(changed?'title':'level',0)}
}
function helloPop(u){
  let k='dg_hi_'+u,seen=null;try{seen=sessionStorage.getItem(k);sessionStorage.setItem(k,'1')}catch(e){}
  if(seen||helloPop.done===u)return;helloPop.done=u;
  if(!code)setTimeout(()=>{if(acct&&acct.uid===u&&!code)showLevelPop('hello',myXp)},400);
}
$('lpok').addEventListener('click',()=>{$('lvSheet').hidden=true});

/* ---------- pages (full-screen, on top of the game) ---------- */
const PAGES=['friendsPg','inboxPg','dmPg','lbPg','adminPg','artPg'];
let pageStack=[];
function showPage(){const top=pageStack[pageStack.length-1];for(const p of PAGES)$(p).hidden=p!==top;document.body.classList.toggle('pg',!!top);if(top!=='artPg'&&window.__artShapes){window.__artShapes.close();if(window.__artFree)window.__artFree()}} // the shape tools never stay behind on another page
function openPage(id){pageStack=pageStack.filter(x=>x!==id);pageStack.push(id);showPage();$(id).scrollTop=0}
function backPage(){const top=pageStack.pop();if(top==='dmPg')closeDm();if(top==='adminPg')stopAdminOnline();showPage();if(pageStack[pageStack.length-1]==='adminPg')loadAdmin()}
function closePages(){if(pageStack.includes('dmPg'))closeDm();stopAdminOnline();pageStack=[];showPage()}
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',backPage));

/* ---------- global online status ---------- */
function armOnline(){
  if(!db||!acct||!connected)return;const p=r('online/'+acct.uid);
  onDisconnect(p).remove().then(()=>set(p,{name:acct.name,lvl:levelOf(myXp),room:code?1:0,at:serverTimestamp()})).catch(()=>{});
}
function setOnlineRoom(){if(db&&acct&&connected)update(r('online/'+acct.uid),{name:acct.name,room:code?1:0,at:serverTimestamp()}).catch(()=>{})}

/* ---------- social listeners ---------- */
let friends={},freqs={},myBlocks={},chats={},chatsReady=false,socUnsubs=[],fOn={},fOnUnsub={};
function startSocial(){
  if(!db||!acct)return;stopListeners();const u=acct.uid;
  socUnsubs.push(onValue(r(`users/${u}/xp`),s=>{const old=myXp;myXp=+s.val()||0;renderLevel();if(levelOf(old)!==levelOf(myXp)&&connected)update(r('online/'+u),{lvl:levelOf(myXp)}).catch(()=>{});if(old>0&&!isAdmin){const a=levelOf(old),b=levelOf(myXp);for(let L=a+1;L<=b;L++)if(L%10===0&&window.DGX&&DGX.feedPost)DGX.feedPost({t:'lvl',lvl:L})}},()=>{})); // Feed: reached level 10, 20, 30…
  socUnsubs.push(onValue(r('friends/'+u),s=>{friends=s.val()||{};syncFriendOnline();renderFriends();renderCardBtns()},()=>{}));
  socUnsubs.push(onValue(r('friendReq/'+u),s=>{freqs=s.val()||{};renderFriends();renderCardBtns();renderBadges();if(!$('notifPg').hidden)renderNotifs()},()=>{}));
  socUnsubs.push(onValue(r('blocks/'+u),s=>{myBlocks=s.val()||{};renderFriends();renderChat();renderInbox();if(dmCid)renderDm();renderCardBtns()},()=>{}));
  socUnsubs.push(onValue(r('userChats/'+u),s=>{const v=s.val()||{};notifyNew(v);chats=v;chatsReady=true;if(dmCid&&!document.hidden&&!$('dmPg').hidden)markRead();renderBadges();renderInbox();if(dmCid)renderDm();if(!$('notifPg').hidden)renderNotifs()},()=>{}));
  // Major update fix: my own avatar updates everywhere right away (no refresh needed)
  socUnsubs.push(onValue(r('avatars/'+u),s=>{avCache[u]=s.val()||null;avAt[u]=Date.now();avRefresh(u,true);renderHome()},()=>{}));
  armOnline();watchNotifs();watchMine();
}
function stopListeners(){if(notifUnsub){notifUnsub();notifUnsub=null}for(const f of socUnsubs){try{f()}catch(e){}}socUnsubs=[];for(const k of Object.keys(fOnUnsub)){fOnUnsub[k]();delete fOnUnsub[k]}fOn={};chatsReady=false}
async function stopSocial(){
  if(db&&acct&&connected){const p=r('online/'+acct.uid);try{await onDisconnect(p).cancel();await remove(p)}catch(e){}}
  stopListeners();friends={};freqs={};myBlocks={};chats={};myXp=0;sentReq.clear();closePages();renderBadges();
}
function syncFriendOnline(){
  for(const id of Object.keys(friends))if(!fOnUnsub[id]&&okId(id))fOnUnsub[id]=onValue(r('online/'+id),s=>{fOn[id]=s.val();renderFriends()},()=>{});
  for(const id of Object.keys(fOnUnsub))if(!friends[id]){fOnUnsub[id]();delete fOnUnsub[id];delete fOn[id]}
}
const stOf=id=>fOn[id]?(fOn[id].room?'pl':'on'):'';
const stHTML=id=>{const s=stOf(id);return `<small><i class="st ${s}"></i> ${esc(T(s==='pl'?'playing':s==='on'?'onlineS':'offlineS'))}</small>`};
const stRank=id=>({on:2,pl:1}[stOf(id)]||0);
function notifyNew(v){
  if(!chatsReady)return;
  for(const c of Object.keys(v)){const x=v[c]||{},o=chats[c]||{};
    if((x.unread||0)>(o.unread||0)&&c!==dmCid&&!myBlocks[x.with])toast(T('newMsgFrom')+' '+n15(x.name))}
}
function renderBadges(){
  const nf=window.DGX?0:Object.keys(freqs).filter(id=>!myBlocks[id]&&!friends[id]).length;
  const nm=Object.values(chats).reduce((a,x)=>a+(x&&!myBlocks[x.with]?(x.unread|0):0),0);
  document.querySelectorAll('[data-friends] .dotn').forEach(d=>{d.hidden=!nf;d.textContent=nf>9?'9+':nf});
  document.querySelectorAll('[data-inbox] .dotn').forEach(d=>{d.hidden=!nm;d.textContent=nm>9?'9+':nm});
  renderBell();
}

/* ---------- friends ---------- */
function friendBtn(id,n){
  if(myBlocks[id])return `<span class="badge">${esc(T('blockedTag'))}</span>`;
  if(friends[id])return `<span class="badge">${esc(T('friendsYes'))}</span>`;
  if(freqs[id])return `<button class="pri" data-facc="${esc(id)}">${esc(T('accept'))}</button>`;
  if(sentReq.has(id))return `<button disabled>${esc(T('reqSent'))}</button>`;
  return `<button class="pri" data-fadd="${esc(id)}" data-n="${esc(n)}">${esc(T('addFriend'))}</button>`;
}
function renderFriends(){
  if(!acct)return;
  const reqIds=Object.keys(freqs).filter(id=>okId(id)&&!myBlocks[id]&&!friends[id]);
  $('freqBox').hidden=!reqIds.length;
  $('freqList').innerHTML=reqIds.map(id=>{const n=n15(freqs[id].name);return `<li><span class="tap row1" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}</span></span><button class="pri" data-facc="${esc(id)}">${esc(T('accept'))}</button><button data-fdec="${esc(id)}" aria-label="${esc(T('decline'))}">✕</button></li>`}).join('');
  const ids=Object.keys(friends).filter(okId).sort((a,b)=>(stRank(b)-stRank(a))||n15(friends[a].name).localeCompare(n15(friends[b].name)));
  $('fcount').textContent=ids.length||'';
  $('flist').innerHTML=ids.map(id=>{const n=n15(friends[id].name);return `<li><span class="tap row1" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)} ${fOn[id]&&fOn[id].lvl?tBadge(fOn[id].lvl):''}${stHTML(id)}</span></span><button data-dm="${esc(id)}" data-n="${esc(n)}">${esc(T('message'))}</button></li>`}).join('');
  $('fempty').textContent=ids.length?'':T('noFriends');
  const bl=Object.keys(myBlocks).filter(okId);
  $('fblockBox').hidden=!bl.length;
  $('fblocked').innerHTML=bl.map(id=>{const n=n15(myBlocks[id]&&myBlocks[id].name);return `<li>${avFor(id,n)}<span class="nm">${esc(n)}</span><button data-unbl="${esc(id)}">${esc(T('unblock'))}</button></li>`}).join('');
  renderBadges();
  if(code&&M&&M.phase==='lobby'&&!$('psearch').value.trim())renderInviteFriends();
}
function renderInviteFriends(){
  const ids=Object.keys(friends).filter(id=>okId(id)&&!myBlocks[id]).sort((a,b)=>stRank(b)-stRank(a));
  $('presults').innerHTML=ids.length?`<li class="sub2">${esc(T('friends'))}</li>`+ids.map(id=>{const n=n15(friends[id].name),inR=players[id]&&!gone(id),sent=sentInv.has(id);
    return `<li>${avFor(id,n)}<span class="nm">${esc(n)}${stHTML(id)}</span>${inR?`<span class="badge">${esc(T('inRoom'))}</span>`:`<button class="${sent?'':'pri'}" data-inv="${esc(id)}" data-n="${esc(n)}"${sent?' disabled':''}>${esc(T(sent?'invited':'invite'))}</button>`}</li>`}).join(''):'';
}
async function addFriend(id,n){
  if(window.DGX&&DGX.follow)return DGX.follow(id,n); // friends are follows now
  if(!acct||!okId(id)||id===me||friends[id]||myBlocks[id])return;
  if(freqs[id])return acceptFriend(id);
  try{await set(r(`friendReq/${id}/${me}`),{name:acct.name,at:serverTimestamp()});sentReq.add(id);toast(T('reqSentTo')+' '+n15(n));renderCardBtns();renderFriendSearch()}catch(e){wErr(e)}
}
async function acceptFriend(id){
  if(!acct||!okId(id)||!freqs[id])return;const n=n15(freqs[id].name);
  if(window.DGX&&DGX.follow){remove(r(`friendReq/${me}/${id}`)).catch(()=>{});return DGX.follow(id,n)}
  try{await update(ref(db),{[`friends/${me}/${id}`]:{name:n,at:serverTimestamp()},[`friends/${id}/${me}`]:{name:acct.name,at:serverTimestamp()},[`friendReq/${me}/${id}`]:null,[`friendReq/${id}/${me}`]:null});
    sentReq.delete(id);toast(T('friendAdded')+' '+n)}catch(e){wErr(e)}
}
const declineFriend=id=>{if(okId(id))remove(r(`friendReq/${me}/${id}`)).catch(wErr)};
const removeFriend=id=>{if(okId(id))update(ref(db),{[`friends/${me}/${id}`]:null,[`friends/${id}/${me}`]:null}).catch(wErr)};
function blockUser(id,n){
  if(!okId(id)||id===me)return;
  update(ref(db),{[`blocks/${me}/${id}`]:{name:n15(n),at:serverTimestamp()},[`friends/${me}/${id}`]:null,[`friends/${id}/${me}`]:null,[`friendReq/${me}/${id}`]:null}).catch(wErr);
  remove(r(`friendReq/${id}/${me}`)).catch(()=>{});sentReq.delete(id);
}
const unblockUser=id=>{if(okId(id))remove(r(`blocks/${me}/${id}`)).catch(wErr)};
let fsT=0;
$('fsearch').addEventListener('input',()=>{clearTimeout(fsT);fsT=setTimeout(renderFriendSearch,300)});
let fsLast=[];
async function renderFriendSearch(){
  const q=norm($('fsearch').value);
  if(!q){$('fresults').innerHTML='';return}
  try{
    const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(8)));
    if(norm($('fsearch').value)!==q)return;
    fsLast=[];s.forEach(c=>{if(c.key!==me)fsLast.push([c.key,c.val()||{}])});
    $('fresults').innerHTML=fsLast.length?fsLast.map(([id,v])=>{const n=n15(v.name);return `<li><span class="tap row1" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)} ${tBadge(levelOf(v.xp))}</span></span>${friendBtn(id,n)}</li>`}).join(''):`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
// one click handler for all friend buttons on every page
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!acct)return;const d=b.dataset;
  if(d.fadd){b.disabled=true;addFriend(d.fadd,d.n)}
  else if(d.facc){b.disabled=true;acceptFriend(d.facc)}
  else if(d.fdec)declineFriend(d.fdec);
  else if(d.unbl)unblockUser(d.unbl);
  else if(d.dm&&!b.closest('#ilist'))openDm(d.dm,d.n);
});
$('friendsBtn').addEventListener('click',()=>{if(!ready())return;if(window.DGX&&DGX.openFollows)return DGX.openFollows();$('fsearch').value='';$('fresults').innerHTML='';renderFriends();openPage('friendsPg')});

/* ---------- player card buttons ---------- */
$('cfriend').addEventListener('click',()=>{
  const id=cardId,n=cardName;if(!id)return;
  if(friends[id]){$('card').hidden=true;ask(Tn('removeFriendQ',n),T('remove'),()=>removeFriend(id))}
  else if(freqs[id])acceptFriend(id);else addFriend(id,n);
});
$('cmsg').addEventListener('click',()=>{const id=cardId,n=cardName;$('card').hidden=true;openDm(id,n)});
$('cblock').addEventListener('click',()=>{const id=cardId,n=cardName;$('card').hidden=true;if(myBlocks[id])unblockUser(id);else ask(Tn('blockQ',n),T('blockUser'),()=>blockUser(id,n))});
$('creport').addEventListener('click',()=>{const id=cardId,n=cardName;$('card').hidden=true;openReport(id,n,dmWith===id?dmCid:null)});

/* ---------- confirm sheet ---------- */
let confirmFn=null;
function ask(q,ok,fn){$('cfq').textContent=q;$('cfok').textContent=ok;confirmFn=fn;$('confirmSheet').hidden=false}
$('cfok').addEventListener('click',()=>{$('confirmSheet').hidden=true;const f=confirmFn;confirmFn=null;if(f)f()});
$('cfno').addEventListener('click',()=>{$('confirmSheet').hidden=true;confirmFn=null});

/* ---------- report ---------- */
let rep=null,repReason='bad',repAt=0;
const REASONS=[['bad','rBad'],['cheat','rCheat'],['spam','rSpam'],['other','rOther']];
function openReport(id,n,cid,art,post){
  if(!acct||!okId(id))return;rep={id,n:n15(n),cid:cid||'',art:art||'',post:post||''};repReason='bad';
  $('rptitle').textContent=Tn('reportTitle',rep.n);$('rptext').value='';$('rpnote').textContent='';
  $('rpreasons').innerHTML=REASONS.map(([k,t])=>`<button type="button" data-rr="${k}" aria-pressed="${k===repReason}">${esc(T(t))}</button>`).join('');
  $('reportSheet').hidden=false;
}
$('rpreasons').addEventListener('click',e=>{const b=e.target.closest('[data-rr]');if(!b)return;repReason=b.dataset.rr;$('rpreasons').querySelectorAll('[data-rr]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('rpno').addEventListener('click',()=>{$('reportSheet').hidden=true});
$('rpyes').addEventListener('click',async()=>{
  if(!rep)return;if(Date.now()-repAt<30000){$('rpnote').textContent=T('wait1');return}
  $('rpyes').disabled=true;
  try{await push(r('reports'),clean({from:me,fromName:acct.name,about:rep.id,aboutName:rep.n,art:rep.art||null,post:rep.post||null,reason:repReason,text:$('rptext').value.trim().slice(0,500),cid:rep.cid||null,room:code||null,at:serverTimestamp()}));
    repAt=Date.now();$('reportSheet').hidden=true;toast(T('reportSent'))}catch(e){wErr(e)}finally{$('rpyes').disabled=false}
});

/* ---------- suggestions ---------- */
let hintShown=false;
function showSugHint(){
  if(hintShown)return;hintShown=true;const h=$('sugHint');h.hidden=false;h.classList.remove('fade');
  setTimeout(()=>h.classList.add('fade'),5000);setTimeout(()=>{h.hidden=true},5700);
}
const wordCount=s=>(s.trim().match(/\S+/g)||[]).length;
$('sugBtn').addEventListener('click',()=>{if(!ready())return;$('sugHint').hidden=true;$('sugtext').value='';$('sugnote').textContent='';$('sugcount').textContent='0 / 300 '+T('words');$('sugSheet').hidden=false});
$('sugtext').addEventListener('input',()=>{const n=wordCount($('sugtext').value);$('sugcount').textContent=n+' / 300 '+T('words');$('sugcount').classList.toggle('err',n>300)});
$('sugno').addEventListener('click',()=>{$('sugSheet').hidden=true});
$('sugyes').addEventListener('click',async()=>{
  const v=$('sugtext').value.trim();if(!v){$('sugtext').focus();return}
  if(wordCount(v)>300||v.length>2500){$('sugnote').textContent=T('sugLong');return}
  if(Date.now()-(+ls.get('dg_sug')||0)<60000){$('sugnote').textContent=T('wait1');return}
  $('sugyes').disabled=true;
  try{await push(r('suggestions'),{from:me,fromName:acct.name,text:v,lang:ui,at:serverTimestamp()});ls.set('dg_sug',String(Date.now()));$('sugSheet').hidden=true;toast(T('sugSent'))}
  catch(e){wErr(e)}finally{$('sugyes').disabled=false}
});

/* ---------- messages: inbox ---------- */
function renderInbox(){
  if(!acct)return;
  const ids=Object.keys(chats).filter(c=>chats[c]&&okId(chats[c].with)&&chats[c].at).sort((a,b)=>(chats[b].at||0)-(chats[a].at||0));
  $('ilist').innerHTML=ids.map(c=>{const x=chats[c],n=n15(x.name),bl=!!myBlocks[x.with],u=bl?0:(x.unread|0);
    return `<li class="tap" data-dm="${esc(x.with)}" data-n="${esc(n)}">${avFor(x.with,n)}<span class="nm"><b>${esc(n)}</b><small>${esc(bl?T('blockedTag'):maskBad(x.last||''))}</small></span><span class="tm">${esc(fmtTime(x.at))}</span>${u?`<span class="cnt">${u>9?'9+':u}</span>`:''}</li>`}).join('');
  $('iempty').textContent=ids.length?'':T('noChats');
}
$('ilist').addEventListener('click',e=>{const li=e.target.closest('[data-dm]');if(li)openDm(li.dataset.dm,li.dataset.n)});
document.querySelectorAll('[data-inbox]').forEach(b=>b.addEventListener('click',()=>{if(!ready())return;renderInbox();openPage('inboxPg')}));

/* ---------- messages: one chat ---------- */
let dmCid=null,dmWith=null,dmName='',dmMsgs=[],dmUnsub=null,dmRO=null;
const cidFor=(a,b)=>a<b?a+'_'+b:b+'_'+a;
function openDm(id,n,ro){
  if(!db||!acct)return;
  closeDm();
  if(ro){dmRO=ro;dmCid=ro.cid;dmWith=null;dmName=ro.title}
  else{if(!okId(id)||id===me)return;dmWith=id;dmCid=cidFor(me,id);dmName=n15(n&&n!=='?'?n:(friends[id]&&friends[id].name)||(chats[dmCid]&&chats[dmCid].name)||'?')}
  $('dmname').textContent=dmName;
  const avId=ro?ro.a:id;$('dmav').style.background=avColor(avId);$('dmav').textContent=([...(ro?ro.an:dmName)][0]||'?').toUpperCase();
  $('dminp').value='';$('dmnote2').textContent='';dmMsgs=[];renderDm.done=false;renderDm();
  const c=dmCid;
  dmUnsub=onValue(query(r(`dms/${c}/msgs`),limitToLast(150)),s=>{if(dmCid!==c)return;const v=s.val()||{};dmMsgs=Object.keys(v).sort().map(k=>({...v[k],key:k}));renderDm();markRead()},e=>{if(dmCid===c){$('dmnote2').textContent=T('failed');console.warn(e)}});
  openPage('dmPg');
}
function closeDm(){if(dmUnsub){try{dmUnsub()}catch(e){}dmUnsub=null}dmCid=null;dmWith=null;dmRO=null;dmMsgs=[]}
function markRead(){if(dmRO||!dmCid||!acct)return;const c=chats[dmCid];if(c&&c.unread)update(r(`userChats/${me}/${dmCid}`),{unread:0}).catch(()=>{})}
function renderDm(){
  if(!dmCid)return;const box=$('dmmsgs');
  const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<60;
  const cleared=dmRO?0:((chats[dmCid]||{}).cleared||0);
  const list=dmMsgs.filter(m=>m&&typeof m.text==='string'&&(!m.at||m.at>cleared));
  box.innerHTML=list.length?list.map(m=>{
    const mine=dmRO?m.uid===dmRO.a:m.uid===me;
    const who=dmRO?`<small>${esc(m.uid===dmRO.a?dmRO.an:dmRO.bn)}</small>`:'';
    return `<div class="msg${mine?' me':''}"${!dmRO&&m.uid===me?` data-dmk="${esc(m.key)}"`:''}>${who}${m.post&&okPid(m.post)?`<button class="mini" data-dmpost="${esc(m.post)}" style="display:block;margin:2px 0;text-align:start">${esc(m.text)} ›</button>`:esc(dmRO?m.text:maskBad(m.text))}<time>${esc(fmtTime(m.at))}</time></div>`}).join(''):`<p class="note" style="text-align:center;margin:auto">${esc(T('dmEmpty'))}</p>`;
  if(atBottom||!renderDm.done){box.scrollTop=box.scrollHeight;renderDm.done=true}
  const bl=dmWith&&myBlocks[dmWith];
  $('dmform').hidden=!!dmRO;$('dmmenu').hidden=!!dmRO;$('dminp').disabled=!!bl;
  if(dmRO)$('dmnote2').textContent=T('aReadOnly');else if(bl)$('dmnote2').textContent=T('blockedNote');
  else if($('dmnote2').textContent===T('blockedNote')||$('dmnote2').textContent===T('aReadOnly'))$('dmnote2').textContent='';
}
$('dmmsgs').addEventListener('click',e=>{const b=e.target.closest('[data-dmpost]');if(b){e.stopPropagation();openPost(b.dataset.dmpost)}},true);
$('dmform').addEventListener('submit',async e=>{
  e.preventDefault();if(!dmCid||dmRO||!dmWith)return;
  const v=$('dminp').value.trim().replace(/\s+/g,' ').slice(0,300);if(!v)return;
  if(myBlocks[dmWith]){$('dmnote2').textContent=T('blockedNote');return}
  if(LINK_RE.test(v)){$('dmnote2').textContent=T('noLinks');return}
  if(window.DGX&&DGX.canMsg&&!(await DGX.canMsg(dmWith))){DGX.noMsg(dmName);return}
  $('dminp').value='';$('dmnote2').textContent='';
  const c=dmCid,to=dmWith,tn=dmName,k=push(r(`dms/${c}/msgs`)).key;
  try{await set(r(`dms/${c}/msgs/${k}`),{uid:me,text:v,at:serverTimestamp()})}
  catch(err){$('dmnote2').textContent=connected?T('cantMsg'):T('offline');$('dminp').value=v;return}
  const last=maskBad(v).slice(0,60);
  update(ref(db),{[`userChats/${me}/${c}/with`]:to,[`userChats/${me}/${c}/name`]:tn,[`userChats/${me}/${c}/last`]:last,[`userChats/${me}/${c}/at`]:serverTimestamp(),[`userChats/${me}/${c}/unread`]:0,
    [`userChats/${to}/${c}/with`]:me,[`userChats/${to}/${c}/name`]:acct.name,[`userChats/${to}/${c}/last`]:last,[`userChats/${to}/${c}/at`]:serverTimestamp(),[`userChats/${to}/${c}/unread`]:increment(1)}).catch(()=>{});
});
$('dmmsgs').addEventListener('click',e=>{
  const el=e.target.closest('[data-dmk]');if(!el||dmRO||!dmCid)return;const k=el.dataset.dmk,c=dmCid,to=dmWith;
  ask(T('delMsgQ'),T('del'),()=>{
    const wasLast=dmMsgs.length&&dmMsgs[dmMsgs.length-1].key===k;
    remove(r(`dms/${c}/msgs/${k}`)).then(()=>{if(wasLast&&to)update(ref(db),{[`userChats/${me}/${c}/last`]:'',[`userChats/${to}/${c}/last`]:''}).catch(()=>{})}).catch(wErr);
  });
});
$('dmmenu').addEventListener('click',()=>{if(!dmWith)return;$('dmblock').textContent=T(myBlocks[dmWith]?'unblock':'blockUser');$('dmMenuSheet').hidden=false});
$('dmwho').addEventListener('click',()=>{if(dmWith)openCard(dmWith,dmName)});
$('dmprof').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;if(dmWith)openCard(dmWith,dmName)});
$('dmclear').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;const c=dmCid,to=dmWith,n=dmName;if(!c)return;
  ask(T('clearQ'),T('clearYes'),()=>update(r(`userChats/${me}/${c}`),{with:to,name:n,cleared:serverTimestamp(),last:'',unread:0,at:serverTimestamp()}).catch(wErr))});
$('dmblock').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;const id=dmWith,n=dmName;if(!id)return;if(myBlocks[id])unblockUser(id);else ask(Tn('blockQ',n),T('blockUser'),()=>blockUser(id,n))});
$('dmreport').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;if(dmWith)openReport(dmWith,dmName,dmCid)});
$('dmcancel').addEventListener('click',()=>{$('dmMenuSheet').hidden=true});

/* ---------- leaderboard ---------- */
let lbTab='w';
$('lbBtn').addEventListener('click',()=>{if(!ready())return;openPage('lbPg');loadLb()});
$('lvlcard').addEventListener('click',()=>{if(!ready())return;openPage('lbPg');loadLb()});
$('lbTabs').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;lbTab=b.dataset.l;loadLb()});
async function loadLb(){
  $('lbTabs').querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lbTab));
  $('lbnote').textContent=lbTab==='w'?T('lbNote'):'';
  $('lblist').innerHTML=`<li><span class="nm note">${esc(T('connecting'))}</span></li>`;
  const tab=lbTab;
  try{
    const rows=[];
    if(tab==='w'){const s=await get(query(r('lb/'+weekId()),orderByChild('xp'),limitToLast(50)));s.forEach(c=>{const v=c.val()||{};if(v.xp>0)rows.push({id:c.key,name:v.name,xp:+v.xp||0,lvl:v.lvl|0})})}
    else{const s=await get(query(r('users'),orderByChild('xp'),limitToLast(50)));s.forEach(c=>{const v=c.val()||{};if(v.xp>0)rows.push({id:c.key,name:v.name,xp:+v.xp||0,lvl:levelOf(v.xp)})})}
    if(tab!==lbTab)return;
    {const au=window.DGX&&DGX.adminUidVal;for(let i=rows.length-1;i>=0;i--){const x=rows[i];if((au&&x.id===au)||String(x.name||'').toLowerCase()==='admin'||(isAdmin&&x.id===me))rows.splice(i,1)}} // the admin is never on the leaderboard
    rows.sort((a,b)=>b.xp-a.xp);
    $('lblist').innerHTML=rows.length?rows.map((x,i)=>{const n=n15(x.name);return `<li class="tap${x.id===me?' meRow':''}" data-card="${esc(x.id)}" data-n="${esc(n)}"><span class="n">${i+1}</span>${avFor(x.id,n)}<span class="nm">${esc(n)} ${tBadge(x.lvl||1)}<small>${esc(T('titleL'))}: ${esc(titleOf(x.lvl||1))}</small></span><b>${x.xp}</b></li>`}).join(''):`<li><span class="nm note">${esc(T('lbEmpty'))}</span></li>`;
  }catch(e){wErr(e)}
}

/* ---------- admin ---------- */
let admTab='ov',admOnUnsub=null,admPlayer=null;
function stopAdminOnline(){if(admOnUnsub){try{admOnUnsub()}catch(e){}admOnUnsub=null}}
$('adminBtn').addEventListener('click',()=>{if(!isAdmin)return;if(window.DGX&&DGX.openAdmin)return DGX.openAdmin();admPlayer=null;openPage('adminPg');loadAdmin()});
$('admTabs').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;admTab=b.dataset.a;admPlayer=null;loadAdmin()});
const tile=(n,t)=>`<div class="tile"><b>${n}</b><span>${esc(t)}</span></div>`;
const WMAP={};for(const c of Object.keys(WORDS))for(const lvl of WORDS[c])for(const w of lvl)WMAP[w.k]=w;
const wLabel=k=>{const w=WMAP[k];return w?(w.en===w.ar?w.en:w.en+' · '+w.ar):k};
const wCat=k=>{const c=Object.keys(WORDS).find(c=>k.startsWith(c+'_'));return c?catName(c):''};
async function loadAdmin(){
  if(!isAdmin)return;stopAdminOnline();
  $('admTabs').querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===admTab));
  const box=$('adm'),tab=admTab;box.innerHTML=`<p class="note">${esc(T('connecting'))}</p>`;
  try{
    if(tab==='ov'){
      const [st,us]=await Promise.all([get(r('stats')),get(r('users'))]);
      const S=st.val()||{},total=Object.keys(us.val()||{}).length;
      admOnUnsub=onValue(r('online'),s=>{
        if(admTab!=='ov')return;const on=s.val()||{},ids=Object.keys(on).filter(okId);
        box.innerHTML=`<div class="tiles">${tile(S.games||0,T('aGames'))}${tile(S.rooms||0,T('aRooms'))}${tile(total,T('aUsers'))}${tile(ids.length,T('aOnline'))}${tile(Math.max(0,total-ids.length),T('aOffline'))}</div>
          <h2>${esc(T('aOnline'))} · ${ids.length}</h2><ul class="plist scrollbox">${ids.map(id=>{const n=n15(on[id].name);return `<li class="tap" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}<small><i class="st ${on[id].room?'pl':'on'}"></i> ${esc(T(on[id].room?'playing':'onlineS'))} · ${esc(T('lv'))} ${on[id].lvl|0||1}</small></span></li>`}).join('')||`<li><span class="nm note">${esc(T('aEmpty'))}</span></li>`}</ul>`;
      },()=>{box.innerHTML=`<p class="note err">${esc(T('aNoPerm'))}</p>`});
    }else if(tab==='in'){
      const [rs,ss]=await Promise.all([get(r('reports')),get(r('suggestions'))]);
      const R=Object.entries(rs.val()||{}).sort((a,b)=>(b[1].at||0)-(a[1].at||0)),S=Object.entries(ss.val()||{}).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
      const rsn=k=>{const x=REASONS.find(z=>z[0]===k);return x?T(x[1]):''};
      box.innerHTML=`<h2>${esc(T('aReports'))} · ${R.length}</h2>`+(R.map(([k,x])=>`<div class="item rep"><div><b>${esc(n15(x.fromName))}</b> → <b class="tap" data-card="${esc(x.about)}" data-n="${esc(n15(x.aboutName))}">${esc(n15(x.aboutName))}</b> · ${esc(rsn(x.reason))}</div>${x.art?`<img class="rimg" alt="" data-raimg="art/${esc(x.about)}/${esc(x.art)}"><div class="meta">${esc(T('paintings'))}</div>`:''}${x.post?`<img class="rimg" alt="" data-raimg="posts/${esc(x.post)}"><div class="meta">${esc(T('museum'))}</div>`:''}${x.text?`<div>${esc(x.text)}</div>`:''}<div class="meta">${esc(fmtTime(x.at))}${x.room?' · '+esc(x.room):''}</div><div class="btns"><button class="pri" data-dm="${esc(x.from)}" data-n="${esc(n15(x.fromName))}">${esc(T('aReply'))}</button>${x.cid?`<button data-rocid="${esc(x.cid)}" data-ra="${esc(x.about)}" data-ran="${esc(n15(x.aboutName))}" data-rb="${esc(x.from)}" data-rbn="${esc(n15(x.fromName))}">${esc(T('aViewChat'))}</button>`:''}${x.art?`<button class="danger" data-adelart="art/${esc(x.about)}/${esc(x.art)}">${esc(T('delPainting'))}</button>`:''}${x.post?`<button class="danger" data-adelart="posts/${esc(x.post)}">${esc(T('delPainting'))}</button>`:''}<button data-adel="reports/${esc(k)}">${esc(T('aDone'))}</button></div></div>`).join('')||`<p class="note">${esc(T('aEmpty'))}</p>`)
        +`<h2 style="margin-top:12px">${esc(T('aSugs'))} · ${S.length}</h2>`+(S.map(([k,x])=>`<div class="item"><div><b class="tap" data-card="${esc(x.from)}" data-n="${esc(n15(x.fromName))}">${esc(n15(x.fromName))}</b></div><div style="white-space:pre-wrap">${esc(x.text)}</div><div class="meta">${esc(fmtTime(x.at))}</div><div class="btns"><button class="pri" data-dm="${esc(x.from)}" data-n="${esc(n15(x.fromName))}">${esc(T('aReply'))}</button><button data-adel="suggestions/${esc(k)}">${esc(T('aDone'))}</button></div></div>`).join('')||`<p class="note">${esc(T('aEmpty'))}</p>`);
      box.querySelectorAll('[data-raimg]').forEach(im=>get(r(im.dataset.raimg+'/img')).then(x=>{const v=x.val();if(IMG_RE.test(v||''))im.src=v;else im.replaceWith(Object.assign(document.createElement('span'),{className:'meta',textContent:'—'}))}).catch(()=>{}));
    }else if(tab==='pl'){
      box.innerHTML=`<input id="asearch" maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(T('searchPh'))}"><ul class="plist" id="aresults"></ul><div id="aplayer" class="stack"></div>`;
      $('asearch').addEventListener('input',()=>{clearTimeout(fsT);fsT=setTimeout(adminSearch,300)});
      if(admPlayer)adminPlayer(admPlayer.id,admPlayer.n);
    }else if(tab==='wd'){
      const s=await get(r('wordStats'));const all=Object.entries(s.val()||{});
      const row=([k,v],f)=>`<li><span class="nm">${esc(wLabel(k))}<small>${esc(wCat(k))}</small></span><b>${v[f]|0}</b></li>`;
      const gu=all.filter(x=>x[1].g).sort((a,b)=>b[1].g-a[1].g).slice(0,25);
      const nv=all.filter(x=>x[1].n&&!x[1].g).sort((a,b)=>b[1].n-a[1].n).slice(0,50);
      const bl=all.filter(x=>x[1].b).sort((a,b)=>b[1].b-a[1].b).slice(0,25);
      const sec=(t,l,f)=>`<h2>${esc(t)}</h2><ul class="plist rank">${l.map(x=>row(x,f)).join('')||`<li><span class="nm note">${esc(T('aEmpty'))}</span></li>`}</ul>`;
      box.innerHTML=sec(T('aGuessed'),gu,'g')+sec(T('aNever'),nv,'n')+sec(T('aBlocked'),bl,'b');
    }
  }catch(e){console.warn(e);if(admTab===tab)box.innerHTML=`<p class="note err">${esc(T('aNoPerm'))}</p>`}
}
async function adminSearch(){
  const q=norm(($('asearch')||{}).value||'');if(!q){$('aresults').innerHTML='';return}
  try{const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(10)));
    const l=[];s.forEach(c=>{l.push([c.key,c.val()||{}])});
    $('aresults').innerHTML=l.map(([id,v])=>{const n=n15(v.name);return `<li class="tap" data-ap="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}<small>${esc(lvLabel(v.xp))}</small></span></li>`}).join('')||`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
async function adminPlayer(id,n){
  admPlayer={id,n};const box=$('aplayer');if(!box)return;$('aresults').innerHTML='';
  try{
    const [us,ch]=await Promise.all([get(r('users/'+id)),get(r('userChats/'+id))]);
    const v=us.val()||{},st=v.stats||{},C=Object.entries(ch.val()||{}).filter(([c,x])=>x&&okId(x.with)).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
    const name=n15(v.name||n);
    box.innerHTML=`<div class="cardhead">${avFor(id,name).replace('class="av"','class="av big"')}<div><b>${esc(name)}</b><div class="q">${esc(lvLabel(v.xp))} · ${v.xp|0} XP</div><div class="q">${esc(T('aSince'))} ${esc(v.createdAt?new Date(v.createdAt).toLocaleDateString():'?')}</div></div></div>
      <div class="tiles">${tile(st.games|0,T('aGames'))}${tile(st.wins|0,T('aWins'))}${tile(st.created|0,T('aRooms'))}${tile(st.joined|0,T('aJoinedR'))}${tile(st.points|0,T('aPoints'))}</div>
      <div class="two"><button class="pri" data-dm="${esc(id)}" data-n="${esc(name)}">${esc(T('message'))}</button><button data-card="${esc(id)}" data-n="${esc(name)}">${esc(T('viewProfile'))}</button></div>
      <h2>${esc(T('aViewChats'))} · ${C.length}</h2><ul class="plist">${C.map(([c,x])=>`<li class="tap" data-rocid="${esc(c)}" data-ra="${esc(id)}" data-ran="${esc(name)}" data-rb="${esc(x.with)}" data-rbn="${esc(n15(x.name))}">${avFor(x.with,x.name)}<span class="nm">${esc(n15(x.name))}<small>${esc(x.last||'')}</small></span><span class="tm">${esc(fmtTime(x.at))}</span></li>`).join('')||`<li><span class="nm note">${esc(T('aEmpty'))}</span></li>`}</ul>`;
  }catch(e){box.innerHTML=`<p class="note err">${esc(T('aNoPerm'))}</p>`}
}
$('adm').addEventListener('click',e=>{
  const ap=e.target.closest('[data-ap]');if(ap){adminPlayer(ap.dataset.ap,ap.dataset.n);return}
  const ro=e.target.closest('[data-rocid]');if(ro){const d=ro.dataset;openDm(null,null,{cid:d.rocid,a:d.ra,an:d.ran,b:d.rb,bn:d.rbn,title:d.ran+' ↔ '+d.rbn});return}
  const da=e.target.closest('[data-adelart]');if(da){da.disabled=true;remove(r(da.dataset.adelart)).then(()=>{da.textContent='✓'}).catch(wErr);return}
  const del=e.target.closest('[data-adel]');if(del){del.disabled=true;remove(r(del.dataset.adel)).then(loadAdmin).catch(wErr)}
});


/* ---------- paintings on profiles ("Express your art") ----------
   Saved as small JPEG pictures in art/{uid}/{id}. Up to 5 per player. */
const ART_MAX=5,IMG_RE=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
let artCache={},artOf=null,artView=null;
async function loadPapers(id){
  const box=$('cpapers');box.innerHTML='';artOf=id;artCache={};$('cpapersBox').hidden=id!==me;
  $('cart').hidden=id!==me;$('cartnote').textContent='';
  if(!db||!acct)return;
  try{
    const s=await get(r('art/'+id));if(cardId!==id)return;
    const v=s.val()||{};const ks=Object.keys(v).filter(k=>v[k]&&IMG_RE.test(v[k].img||'')).sort((a,b)=>(v[a].at||0)-(v[b].at||0)).slice(0,ART_MAX);
    for(const k of ks)artCache[k]=v[k].img;
    box.innerHTML=ks.map((k,i)=>`<button class="paper" data-art="${esc(k)}" aria-label="${esc(T('paintings'))} ${i+1}" style="--r:${[-6,4,-2,7,-4][i]}deg"><i style="background-image:url(${artCache[k]})"></i></button>`).join('');
    $('cpapersBox').hidden=!ks.length&&id!==me;
    if(id===me){$('cart').disabled=ks.length>=ART_MAX;$('cartnote').textContent=ks.length>=ART_MAX?T('artMax'):''}
  }catch(e){console.warn(e)}
}
$('cpapers').addEventListener('click',e=>{
  const b=e.target.closest('[data-art]');if(!b||!artCache[b.dataset.art])return;
  artView={uid:artOf,k:b.dataset.art,name:cardName};
  $('artimg').src=artCache[artView.k];$('artcap').textContent=T('artBy')+' '+cardName;
  $('artdel').hidden=!(artOf===me||isAdmin);$('artrep').hidden=artOf===me;
  $('artSheet').hidden=false;
});
$('artclose').addEventListener('click',()=>{$('artSheet').hidden=true});
$('artdel').addEventListener('click',()=>{const v=artView;if(!v)return;$('artSheet').hidden=true;
  ask(T('artDelQ'),T('del'),()=>remove(r(`art/${v.uid}/${v.k}`)).then(()=>{if(cardId===v.uid&&!$('card').hidden)loadPapers(v.uid)}).catch(wErr))});
$('artrep').addEventListener('click',()=>{const v=artView;if(!v)return;$('artSheet').hidden=true;$('card').hidden=true;openReport(v.uid,v.name,null,v.k)});

// the studio: same tools as the game board, no timer, nothing sent until Save
const acv=$('acv');let aS=300,aStrokes=[],aCur=null,aRedo=[];
const aPic=new Picture(OFF,OFF),artBase=aPic.c;
const aScr=makeScreen({cv:acv,wrap:$('abw'),pic:aPic,ops:()=>aStrokes,cur:()=>aCur,zoom:()=>({z:aZ,x:aTx,y:aTy}),size:()=>aS,clip:1,busy:()=>!!aPinch});
function artReset(){aRedo=[];if(typeof aZoomReset==='function')try{aZoomReset()}catch(e){}aStrokes=[];aCur=null;artRebuild()}
function artRebuild(){const b=(window.DGX&&DGX.artBg)||null;if(b!==aPic.bg){aPic.bg=b;aPic.reset()}aPic.render(aStrokes);aScr.soon();if(aZ>1.001)aScr.moved()} // quick: it goes back to the nearest copy instead of painting everything again
/* the board comes first: it is as wide as the screen allows on every phone. On shorter screens the bars and buttons get slimmer, step by step (fit1-fit5), until the full-width board fits */
function artFit(){const pg=$('artPg'),hb=$('abh');if(pg.hidden)return;const nm=$('exName');if(nm&&document.activeElement===nm&&artFit.h&&pg.clientHeight<artFit.h-120)return; // the keyboard is open
  artFit.h=pg.clientHeight;for(let l=1;l<=5;l++){for(let i=1;i<=5;i++)pg.classList.toggle('fit'+i,i<=l);if(hb.clientHeight>=Math.min(hb.clientWidth,l>1?560:640))break}artLayout()}
function artLayout(){
  const hb=$('abh'),c=Math.max(128,Math.floor(Math.min(hb.clientWidth,hb.clientHeight)));$('abw').style.width=$('abw').style.height=c+'px';
  const s=c-8,d=Math.min(devicePixelRatio||1,2.5);
  if(s!==aS||acv.width!==Math.round(s*d)){aS=s;acv.style.width=acv.style.height=s+'px';acv.width=acv.height=Math.round(s*d);aScr.moved()}
  artDraw();
}
{const ro=new ResizeObserver(()=>artFit());ro.observe($('abh'));ro.observe($('artPg'));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>artFit()).catch(()=>{})}
function artDraw(){aScr.soon()} // at most once per frame, however many touch events arrive
function apt(e){const b=acv.getBoundingClientRect();return [(aZ>2?rd2:rd1)(Math.max(0,Math.min(1000,(e.clientX-b.left)/b.width*1000))),(aZ>2?rd2:rd1)(Math.max(0,Math.min(1000,(e.clientY-b.top)/b.height*1000)))]}
/* zoom: pinch with two fingers (or the + / − buttons) to draw small details; one finger draws */
let aZ=1,aTx=0,aTy=0,aPts=new Map(),aPinch=null;
const ZMIN=.5,ZMAX=20;
function aZoomApply(){aZ=Math.max(ZMIN,Math.min(ZMAX,aZ));if(Math.abs(aZ-1)<.03){aZ=1;aTx=0;aTy=0}const s0=aS;if(aZ<1){aTx=aTy=s0*(1-aZ)/2}else{aTx=Math.min(0,Math.max(s0*(1-aZ),aTx));aTy=Math.min(0,Math.max(s0*(1-aZ),aTy))}
  acv.style.transformOrigin='0 0';acv.style.transform=aZ===1?'':`translate(${aTx}px,${aTy}px) scale(${aZ})`;aScr.moved();
  const zl=$('azlvl');if(zl)zl.textContent=Math.round(aZ*100)+'%';{const zb=document.querySelector('.azbar');if(zb)zb.classList.toggle('z1',aZ===1)} /* 2.0: zoom bar only while zoomed */ const fb=document.querySelector('.azbar .azfit');if(fb){fb.hidden=aZ===1;const ft=fb.querySelector('.azft');if(ft)ft.textContent=ui==='ar'?'اللوحة كاملة':'Full view'}const pv=$('abw').querySelector('.exprev');if(pv)pv.style.visibility=aZ>1?'hidden':''}
function aZoomBy(f,cx,cy){const b=acv.getBoundingClientRect(),L=b.left-aTx,T=b.top-aTy;if(cx==null){cx=L+aS/2;cy=T+aS/2}
  const ux=(cx-L-aTx)/aZ,uy=(cy-T-aTy)/aZ;aZ=Math.max(ZMIN,Math.min(ZMAX,aZ*f));aTx=cx-L-aZ*ux;aTy=cy-T-aZ*uy;aZoomApply()}
function aZoomReset(){aZ=1;aTx=0;aTy=0;aZoomApply()}
{const zb=document.createElement('div');zb.className='azbar';zb.innerHTML='<button type="button" data-az="out" aria-label="Zoom out">−</button><span id="azlvl">100%</span><button type="button" data-az="in" aria-label="Zoom in">+</button><button type="button" class="azfit" data-az="fit" hidden>⤢ <b class="azft">Full view</b></button>';
  $('abw').appendChild(zb);zb.addEventListener('click',e=>{const b=e.target.closest('[data-az]');if(!b)return;const k=b.dataset.az;if(k==='in')aZoomBy(1.5);else if(k==='out')aZoomBy(1/1.5);else aZoomReset()});}
acv.addEventListener('pointerdown',e=>{if(e.isPrimary&&aPts.size){aPts.clear();aPinch=null;aWaitAll=false;aCur=null;aFill=null} /* the first finger of a new touch: forget any finger the phone lost track of */ aPts.set(e.pointerId,[e.clientX,e.clientY]);
  if(aPts.size>=2){ // second finger: stop drawing, start pinch
    e.preventDefault();aCur=null;aFill=null;artDraw();const [a,b]=[...aPts.values()];const r=acv.getBoundingClientRect();
    aPinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,z:aZ,L:r.left-aTx,T:r.top-aTy,ux:((a[0]+b[0])/2-r.left)/aZ,uy:((a[1]+b[1])/2-r.top)/aZ};
    try{acv.setPointerCapture(e.pointerId)}catch(_){}return}
},true);
acv.addEventListener('pointermove',e=>{if(!aPts.has(e.pointerId))return;aPts.set(e.pointerId,[e.clientX,e.clientY]);
  if(aPinch&&aPts.size>=2){e.preventDefault();e.stopImmediatePropagation();const [a,b]=[...aPts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    aZ=Math.max(ZMIN,Math.min(ZMAX,aPinch.z*d/aPinch.d));aTx=mx-aPinch.L-aZ*aPinch.ux;aTy=my-aPinch.T-aZ*aPinch.uy;aZoomApply()}
},true);
let aFill=null; // Fill waits for the finger to lift, so a two-finger zoom never fills
const aUp=e=>{if(aFill&&aFill.id===e.pointerId){const f=aFill;aFill=null;if(e.type==='pointerup'&&!aPinch&&aPts.size<=1&&Math.hypot(e.clientX-f.cx,e.clientY-f.cy)<14){const s={t:'f',x:f.x,y:f.y,c:color,...zTag(aZ)};aRedo=[];aStrokes.push(s);aPic.render(aStrokes);artDraw();if(window.DGX&&DGX.expressCost)DGX.expressCost()}}aPts.delete(e.pointerId);if(aPts.size<2&&aPinch){aPinch=null;if(aZ!==1&&aZ>.9&&aZ<1.12)aZoomReset(); /* a tiny zoom by accident goes back to the full board */ aCur=null;if(!aPts.size)aWaitAll=false;else aWaitAll=true}if(!aPts.size)aWaitAll=false};
let aWaitAll=false;
acv.addEventListener('pointerup',aUp,true);acv.addEventListener('pointercancel',aUp,true);
acv.addEventListener('pointerdown',e=>{
  if(aPinch||aWaitAll||aPts.size>=2)return;
  e.preventDefault();const [x,y]=apt(e);$('anote').textContent='';
  if(tool==='bucket'){aFill={id:e.pointerId,x,y,cx:e.clientX,cy:e.clientY};return}
  try{acv.setPointerCapture(e.pointerId)}catch(_){}
  aCur={t:'s',c:tool==='eraser'?'#ffffff':color,w:curW(),p:[x,y]};if(curB())aCur.b=curB();artDraw();
});
acv.addEventListener('pointermove',e=>{
  if(!aCur||aPinch||aWaitAll)return;e.preventDefault();
  for(const ev of (e.getCoalescedEvents?e.getCoalescedEvents():[e])){const [x,y]=apt(ev),p=aCur.p;if(Math.abs(x-p[p.length-2])+Math.abs(y-p[p.length-1])>=Math.max(.4,3/Math.max(1,aZ)))p.push(x,y)}
  artDraw();
});
function artEnd(){if(!aCur)return;aRedo=[];aStrokes.push(aCur);aCur=null;artDraw();if(window.DGX&&DGX.expressCost)DGX.expressCost()}
acv.addEventListener('pointerup',artEnd);acv.addEventListener('pointercancel',artEnd);
function renderArtTools(){
  const one=(c,i)=>`<button data-c="${c}" style="background:${c}" aria-label="color ${i+1}" aria-pressed="${tool!=='eraser'&&c===color}"></button>`;
  $('acolors').innerHTML=COLORS.map(one).join('')+`<button class="wheel" data-wheel aria-label="${esc(T('pickColor'))}"></button>`+(customColor&&!COLORS.includes(customColor)?one(customColor,10).replace('<button ','<button class="lastc" '):'');
  document.querySelectorAll('#artPg [data-at]').forEach(b=>{if(b.dataset.at==='bucket'||b.dataset.at==='eraser')b.setAttribute('aria-pressed',tool===b.dataset.at)});
}
$('acolors').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.wheel!=null){openWheel();return}color=b.dataset.c;if(tool==='eraser')tool='brush';syncTools()});
document.querySelectorAll('#artPg [data-at]').forEach(b=>b.addEventListener('click',()=>{
  const a=b.dataset.at;
  if(a==='bucket'||a==='eraser'){tool=tool===a?'brush':a;syncTools()}
  else if(a==='undo'){const s=aStrokes.pop();if(s)aRedo.push(s);artRebuild();if(window.DGX&&DGX.expressCost)DGX.expressCost()}
  else if(a==='redo'){const s=aRedo.pop();if(!s)return;aStrokes.push(s);artRebuild();if(window.DGX&&DGX.expressCost)DGX.expressCost()}
  else if(a==='clear'){if(aStrokes.length)ask(T('clearBoardQ'),T('clearT'),()=>{artReset();if(window.DGX&&DGX.expressCost)DGX.expressCost()})}
}));
/* =====================================================================
   SHAPES: pick a shape, Outline or Filled, a size; drag it, pull a corner to resize
   (a line: pull either end), then ✓ to stick it on the painting. Works on the game
   board (drawer) and in the drawing studio. Uses the picked colour and brush size.
   ===================================================================== */
// 20 more shapes: [English, Arabic, points in a box of -1..1]. The last four are open lines, so they are never filled
const NEWSH=(()=>{const P=Math.PI,arc=(cx,cy,rx,ry,a0,a1,n=40)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return o},poly=(n,r,a0)=>arc(0,0,r,r,a0,a0+2*P,n),shut=L=>[...L,L[0]],rt=(L,a)=>L.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]);
  const w=.3,plus=[[-w,-1],[w,-1],[w,-w],[1,-w],[1,w],[w,w],[w,1],[-w,1],[-w,w],[-1,w],[-1,-w],[-w,-w]];
  const q=(a,b,c,n=10)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]])}return o};
  return {oval:['Oval','بيضاوي',arc(0,0,1,.62,0,2*P,72)],half:['Half circle','نصف دائرة',shut(arc(0,.48,1,1,P,2*P))],slice:['Slice','شريحة',shut([[0,1],...arc(0,1,1.9,1.9,-P*.68,-P*.32,24)])],
   penta:['Pentagon','خماسي',poly(5,1,-P/2)],octa:['Octagon','ثماني',poly(8,1,P/8)],trap:['Trapezoid','شبه منحرف',shut([[-.5,-.6],[.5,-.6],[1,.6],[-1,.6]])],
   plus:['Plus','زائد',shut(plus)],cross:['Cross','إكس',shut(rt(plus,P/4))],check:['Check','صح',shut([[-1,.1],[-.68,-.2],[-.28,.2],[.7,-.8],[1,-.48],[-.28,.82]])],
   arrow2:['Two-way arrow','سهم باتجاهين',shut([[-1,0],[-.45,-.6],[-.45,-.24],[.45,-.24],[.45,-.6],[1,0],[.45,.6],[.45,.24],[-.45,.24],[-.45,.6]])],
   carrow:['Curved arrow','سهم منحني',shut([...arc(-.2,.6,.8,1.2,P,P*1.8,26),[.74,-.42],[.88,.5],[.05,.12],...arc(-.2,.6,.42,.8,P*1.76,P,22)])],
   spark:['Sparkle','لمعة',[...q([0,-1],[.12,-.12],[1,0]),...q([1,0],[.12,.12],[0,1]),...q([0,1],[-.12,.12],[-1,0]),...q([-1,0],[-.12,-.12],[0,-1])]],
   burst:['Burst','انفجار',Array.from({length:25},(_,i)=>{const a=-P/2+i*P/12,r=i%2?.68:1;return [r*Math.cos(a),r*Math.sin(a)]})],
   flower:['Flower','وردة',Array.from({length:121},(_,i)=>{const a=-P/2+i/120*2*P,r=.62+.38*Math.pow(Math.abs(Math.cos(2.5*(a+P/2))),.62);return [r*Math.cos(a),r*Math.sin(a)]})],
   leaf:['Leaf','ورقة شجر',[...q([-.85,.85],[-1.05,-.85],[.85,-.85],24),...q([.85,-.85],[1.05,.85],[-.85,.85],24)]],
   crown:['Crown','تاج',shut([[-.85,.72],[-1,-.62],[-.46,.02],[0,-.86],[.46,.02],[1,-.62],[.85,.72]])],
   wave:['Wave','موجة',Array.from({length:61},(_,i)=>[-1+i/30,.32*Math.sin(i/60*4*P)])],zigzag:['Zigzag','متعرج',[[-1,.35],[-.67,-.35],[-.33,.35],[0,-.35],[.33,.35],[.67,-.35],[1,.35]]],
   para:['Slanted box','متوازي أضلاع',shut([[-.5,-.6],[1,-.6],[.5,.6],[-1,.6]])],
   kite:['Kite','طيارة ورقية',shut([[0,-1],[.66,-.3],[0,1],[-.66,-.3]])],
   quarter:['Quarter circle','ربع دائرة',shut([[-.85,.85],...arc(-.85,.85,1.7,1.7,-P/2,0,34)])],
   arch:['Arch','باب مقوّس',shut([[-.68,1],...arc(0,-.3,.68,.68,P,2*P,34),[.68,1]])],
   star8:['8-point star','نجمة ثمانية',Array.from({length:17},(_,i)=>{const a=-P/2+i*P/8,r=i%2?.7654:1;return [r*Math.cos(a),r*Math.sin(a)]})],
   shield:['Shield','درع',[...q([0,-1],[.4,-.7],[.82,-.72]),...q([.82,-.72],[.92,.5],[0,1],20),...q([0,1],[-.92,.5],[-.82,-.72],20),...q([-.82,-.72],[-.4,-.7],[0,-1])]],
   ribbon:['Ribbon','شريط',shut([[-.62,-.42],[.62,-.42],[.62,-.2],[1,-.2],[.82,.12],[1,.44],[.46,.44],[.46,.24],[-.46,.24],[-.46,.44],[-1,.44],[-.82,.12],[-1,-.2],[-.62,-.2]])],
   flag:['Flag','علم',shut([[-.8,-1],...q([-.8,-.92],[-.3,-1.12],[.08,-.86],12),...q([.08,-.86],[.45,-.62],[.86,-.86],12),...q([.86,.08],[.45,.32],[.08,.08],12),...q([.08,.08],[-.3,-.18],[-.64,0],12),[-.64,1],[-.8,1]])],
   gear:['Gear','ترس',(()=>{const o=[];for(let i=0;i<8;i++){const a=-P/2+i*P/4;for(const [d,r] of [[-.27,.74],[-.17,1],[.17,1],[.27,.74]])o.push([r*Math.cos(a+d),r*Math.sin(a+d)])}return shut(o)})()],
   puzzle:['Puzzle piece','قطعة بازل',shut([[-.9,-.5],[-.42,-.5],...arc(-.2,-.73,.26,.26,P*.7,P*2.3,24),[.02,-.5],[.5,-.5],[.5,-.02],...arc(.73,.2,.26,.26,-P*.8,P*.8,24),[.5,.42],[.5,.9],[.02,.9],...arc(-.2,.67,.26,.26,P*.3,-P*1.3,24),[-.42,.9],[-.9,.9],[-.9,.42],...arc(-.67,.2,.26,.26,P*.8,-P*.8,24),[-.9,-.02]])],
   flame:['Flame','لهب',[...q([.05,-1],[.12,-.5],[.42,-.28],14),...q([.42,-.28],[.5,-.42],[.46,-.62],8),...q([.46,-.62],[.86,-.1],[.72,.4],16),...q([.72,.4],[.55,1],[0,1],16),...q([0,1],[-.6,1],[-.72,.4],16),...q([-.72,.4],[-.78,0],[-.42,-.34],14),...q([-.42,-.34],[-.4,-.12],[-.22,-.06],8),...q([-.22,-.06],[-.3,-.6],[.05,-1],16)]],
   bubble:['Square bubble','فقاعة مربعة',shut([...arc(-.75,-.5,.25,.25,P,P*1.5,8),...arc(.75,-.5,.25,.25,-P/2,0,8),...arc(.75,.2,.25,.25,0,P/2,8),[-.1,.45],[-.55,.9],[-.5,.45],...arc(-.75,.2,.25,.25,P/2,P,8)])],
   pin:['Map pin','دبوس خريطة',shut([[0,1],...arc(0,-.36,.64,.64,P*.86,P*2.14,44)])],
   house:['House','بيت',shut([[0,-.95],[1,-.08],[.74,-.08],[.74,.9],[-.74,.9],[-.74,-.08],[-1,-.08]])],
   pine:['Pine tree','شجرة صنوبر',shut([[0,-1],[.42,-.42],[.22,-.42],[.6,.1],[.34,.1],[.78,.64],[.15,.64],[.15,1],[-.15,1],[-.15,.64],[-.78,.64],[-.34,.1],[-.6,.1],[-.22,-.42],[-.42,-.42]])],
   hills:['Mountains','جبال',shut([[-1,.62],[-.38,-.62],[.02,.12],[.36,-.3],[1,.62]])],
   fish:['Fish','سمكة',[...q([-1,0],[-.62,-.62],[-.05,-.56],14),...q([-.05,-.56],[.32,-.5],[.5,-.12],12),[1,-.52],...q([1,-.52],[.8,0],[1,.52],10),[.5,.12],...q([.5,.12],[.32,.5],[-.05,.56],12),...q([-.05,.56],[-.62,.62],[-1,0],14)]],
   cat:['Cat face','وجه قطوة',shut([[-.8,-.95],[-.34,-.52],...q([-.34,-.52],[0,-.62],[.34,-.52],8),[.8,-.95],...q([.8,-.95],[.96,-.3],[.86,.12],10),...q([.86,.12],[.7,.86],[0,.86],18),...q([0,.86],[-.7,.86],[-.86,.12],18),...q([-.86,.12],[-.96,-.3],[-.8,-.95],10)])],
   ghost:['Ghost','شبح',shut([...arc(0,-.25,.72,.75,P,2*P,34),[.72,.95],...q([.72,.95],[.48,.45],[.24,.95],10),...q([.24,.95],[0,.45],[-.24,.95],10),...q([-.24,.95],[-.48,.45],[-.72,.95],10)])],
   bone:['Bone','عظمة',shut([...arc(-.72,-.2,.27,.27,P*.734,P*2.083,24),...arc(.72,-.2,.27,.27,P*.917,P*2.266,24),...arc(.72,.2,.27,.27,-P*.266,P*1.083,24),...arc(-.72,.2,.27,.27,-P*.083,P*1.266,24)])],
   shroom:['Mushroom','فطر',shut([...arc(0,-.05,.95,.88,P,2*P,40),...q([.95,-.05],[.98,.2],[.7,.2],8),[.28,.2],...q([.28,.2],[.24,.6],[.38,.95],10),[-.38,.95],...q([-.38,.95],[-.24,.6],[-.28,.2],10),[-.7,.2],...q([-.7,.2],[-.98,.2],[-.95,-.05],8)])],
   bow:['Bow','فيونكة',[...q([-.16,-.14],[-.6,-.75],[-.95,-.55],14),...q([-.95,-.55],[-1.05,0],[-.95,.55],12),...q([-.95,.55],[-.6,.75],[-.16,.14],14),...q([-.16,.14],[0,.26],[.16,.14],6),...q([.16,.14],[.6,.75],[.95,.55],14),...q([.95,.55],[1.05,0],[.95,-.55],12),...q([.95,-.55],[.6,-.75],[.16,-.14],14),...q([.16,-.14],[0,-.26],[-.16,-.14],6)]],
   stairs:['Stairs','درج',[[-1,.8],[-1,.4],[-.5,.4],[-.5,0],[0,0],[0,-.4],[.5,-.4],[.5,-.8],[1,-.8]]],
   curvef:['Very wide curve','قوس واسع وايد',arc(0,-2.65,2.74,2.74,P*.5+.374,P*.5-.374,30)],curvew:['Wide curve','قوس واسع',arc(0,-1.17,1.4,1.4,P*.5+.796,P*.5-.796,34)],
   curven:['Narrow curve','قوس ضيق',arc(0,-.85,.55,1.75,P,0,40)],curvet:['Very narrow curve','قوس ضيق وايد',arc(0,-.9,.27,1.85,P,0,40)],
   loops:['Loops','لفّات',Array.from({length:141},(_,i)=>{const t=i/140*8*P;return [-.72+1.44*i/140-.28*Math.sin(t),-.48*Math.cos(t)]})],
   spiral:['Spiral','حلزون',Array.from({length:111},(_,i)=>{const t=i/110,a=t*5.5*P;return [t*Math.cos(a),t*Math.sin(a)]})],curve:['Curve','قوس',arc(0,-.45,1,.95,P*.95,P*.05,30)]}})();
const OPENSH=['wave','zigzag','spiral','curve','stairs','loops','curvef','curvew','curven','curvet'];
const NEW3=['house','pine','hills','fish','cat','ghost','bone','shroom','flame','flag','shield','bow','ribbon','pin','bubble','puzzle','gear','star8','kite','arch','quarter','para','stairs','loops','curvef','curvew','curven','curvet']; // 28 more (26 Dec)
const SHAPES=['circle','square','rsquare','rectangle','rrect','triangle','rtri','star','egg','cone','line','heart','arrow','moon','cloud','speech','hexagon','diamond','bolt','drop',...Object.keys(NEWSH).filter(k=>!NEW3.includes(k)),...NEW3]; // 2.0: 11 + 9, then 20 more (NEWSH)
const DIGITS=['d0','d1','d2','d3','d4','d5','d6','d7','d8','d9'];
const ADIG='٠١٢٣٤٥٦٧٨٩'.split('').map(c=>'g'+c),LAT='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>'g'+c),ARB='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('').map(c=>'g'+c);
const isDigit=k=>/^d\d$/.test(k),isGlyph=k=>isDigit(k)||(typeof k==='string'&&k[0]==='g'&&k.length===2),noFill=k=>k==='line'||OPENSH.includes(k)||isGlyph(k);
const SH_NAME={en:{...Object.fromEntries([...LAT,...ARB].map(k=>[k,k.slice(1)])),rsquare:'Round square',rrect:'Round rectangle',rtri:'Round triangle',d0:'0',d1:'1',d2:'2',d3:'3',d4:'4',d5:'5',d6:'6',d7:'7',d8:'8',d9:'9',circle:'Circle',square:'Square',rectangle:'Rectangle',triangle:'Triangle',star:'Star',egg:'Egg',cone:'Cone',line:'Line',heart:'Heart',arrow:'Arrow',moon:'Moon',cloud:'Cloud',speech:'Speech bubble',hexagon:'Hexagon',diamond:'Diamond',bolt:'Lightning',drop:'Drop'},ar:{...Object.fromEntries([...LAT,...ARB].map(k=>[k,k.slice(1)])),rsquare:'مربع مدوّر',rrect:'مستطيل مدوّر',rtri:'مثلث مدوّر',d0:'٠',d1:'١',d2:'٢',d3:'٣',d4:'٤',d5:'٥',d6:'٦',d7:'٧',d8:'٨',d9:'٩',circle:'دائرة',square:'مربع',rectangle:'مستطيل',triangle:'مثلث',star:'نجمة',egg:'بيضة',cone:'مخروط',line:'خط',heart:'قلب',arrow:'سهم',moon:'هلال',cloud:'غيمة',speech:'فقاعة كلام',hexagon:'سداسي',diamond:'معيّن',bolt:'برق',drop:'قطرة'}};
for(const k in NEWSH){SH_NAME.en[k]=NEWSH[k][0];SH_NAME.ar[k]=NEWSH[k][1]}
for(const k of ADIG){SH_NAME.en[k]=k.slice(1);SH_NAME.ar[k]=k.slice(1)}
// numbers drawn as one smooth line each, in a box of -0.6..0.6 wide and -1..1 tall
const DIGIT_PTS=(()=>{const arc=(cx,cy,rx,ry,a0,a1,n=14)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push(cx+rx*Math.cos(a),cy+ry*Math.sin(a))}return o},P=Math.PI;
  const six=[.42,-.88,.1,-1,...arc(0,.38,.5,.6,-P*.95,P*1.0,18).slice(0,0),-.3,-.85,-.5,-.45,-.55,.2,...arc(0,.45,.55,.55,P,P*3,20)];
  return {d0:arc(0,0,.52,1,-P/2,P*1.5,32),d1:[-.3,-.6,.08,-1,.08,1],
    d2:[...arc(0,-.45,.5,.55,P*1.05,P*2.15,12),-.5,1,.55,1],
    d3:[...arc(0,-.5,.45,.5,P*1.15,P*2.5,12),...arc(0,.48,.52,.52,-P/2,P*.85,12)],
    d4:[.3,1,.3,-1,-.58,.38,.6,.38],
    d5:[.5,-1,-.38,-1,-.48,-.1,...arc(0,.42,.55,.58,-P*.8,P*.85,14)],
    d6:six,d7:[-.55,-1,.55,-1,-.12,1],
    d8:[...arc(0,-.52,.42,.48,P/2,P*2.5,18),...arc(0,.45,.52,.55,-P/2,P*1.5,20)],
    d9:six.map(v=>-v)}})();
const GLYPHS=(()=>{const P=Math.PI,arc=(cx,cy,rx,ry,a0,a1,n=16)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push(cx+rx*Math.cos(a),cy+ry*Math.sin(a))}return o},dot=(x,y)=>arc(x,y,.07,.07,0,P*2,8);
  const G={A:[[-.55,1,0,-1,.55,1,.36,.35,-.36,.35]],B:[[-.5,1,-.5,-1,.15,-1,...arc(.15,-.52,.33,.48,-P/2,P/2,10),-.5,-.04,.18,-.04,...arc(.18,.48,.37,.52,-P/2,P/2,10),-.5,1]],
   C:[arc(0,0,.55,1,-P*.22,-P*1.78,22)],D:[[-.5,1,-.5,-1,-.1,-1,...arc(-.1,0,.6,1,-P/2,P/2,16),-.5,1]],E:[[.5,-1,-.5,-1,-.5,0,.3,0,-.5,0,-.5,1,.5,1]],F:[[.5,-1,-.5,-1,-.5,0,.3,0,-.5,0,-.5,1]],
   G:[[...arc(0,0,.55,1,-P*.22,-P*2,22),.12,0]],H:[[-.5,-1,-.5,1,-.5,0,.5,0,.5,-1,.5,1]],I:[[-.3,-1,.3,-1,0,-1,0,1,-.3,1,.3,1]],J:[[.4,-1,.4,.45,...arc(0,.45,.4,.55,0,P,10)]],
   K:[[-.5,-1,-.5,1,-.5,.15,.5,-1,-.1,-.3,.5,1]],L:[[-.5,-1,-.5,1,.5,1]],M:[[-.55,1,-.55,-1,0,.25,.55,-1,.55,1]],N:[[-.5,1,-.5,-1,.5,1,.5,-1]],O:[arc(0,0,.55,1,-P/2,P*1.5,28)],
   P:[[-.5,1,-.5,-1,.15,-1,...arc(.15,-.5,.38,.5,-P/2,P/2,12),-.5,0]],Q:[[...arc(0,0,.55,1,P*.3,P*2.3,28),.6,1.05]],R:[[-.5,1,-.5,-1,.15,-1,...arc(.15,-.5,.38,.5,-P/2,P/2,12),-.5,0,.05,0,.5,1]],
   S:[[...arc(0,-.5,.48,.5,-P*.15,-P*1.5,12),...arc(0,.5,.5,.5,-P/2,P*.85,12)]],T:[[-.55,-1,.55,-1,0,-1,0,1]],U:[[-.5,-1,-.5,.45,...arc(0,.45,.5,.55,P,0,12),.5,-1]],V:[[-.55,-1,0,1,.55,-1]],
   W:[[-.6,-1,-.3,1,0,-.2,.3,1,.6,-1]],X:[[-.5,-1,.5,1,0,0,-.5,1,.5,-1]],Y:[[-.5,-1,0,0,.5,-1,0,0,0,1]],Z:[[-.5,-1,.5,-1,-.5,1,.5,1]]};
  // Arabic letters and numbers: plain, like the ones on an Arabic keyboard
  const A={'ا':[[0,-1,0,1]],
   'ب':[[-.65,-.44,-.66,-.36,-.68,-.26,-.68,-.2,-.66,-.12,-.65,-.08,-.62,-.05,-.59,-.02,-.55,0,-.43,.05,-.31,.07,-.16,.08,.05,.06,.26,.03,.41,-.02,.51,-.07,.55,-.1,.59,-.13,.62,-.17,.64,-.22,.66,-.29,.67,-.39,.68,-.46],dot(-0.06,0.4)],
   'ت':[[.68,-.21,.67,-.13,.66,-.03,.64,.04,.62,.08,.59,.12,.55,.16,.51,.19,.41,.24,.26,.28,.05,.32,-.16,.33,-.31,.33,-.43,.3,-.55,.26,-.59,.23,-.62,.2,-.65,.17,-.66,.14,-.68,.05,-.68,0,-.66,-.1,-.65,-.18],dot(-0.23,-0.27),dot(0.12,-0.27)],
   'ث':[[-.65,-.01,-.66,.06,-.68,.17,-.68,.22,-.66,.31,-.65,.34,-.62,.37,-.59,.4,-.55,.43,-.43,.47,-.31,.5,-.16,.5,.05,.49,.26,.45,.41,.41,.51,.35,.55,.33,.59,.29,.62,.25,.64,.2,.66,.13,.67,.04,.68,-.04],dot(-0.06,-0.44),dot(-0.23,-0.1),dot(0.12,-0.1)],
   'ج':[[0,-.58,-.1,-.51,-.21,-.44,-.29,-.37,-.39,-.26,-.46,-.13,-.5,0,-.52,.15,-.49,.3,-.47,.36,-.44,.42,-.37,.52,-.27,.59,-.15,.65,0,.68,.19,.69,.35,.68,.47,.65,.68,.57],[-.68,-.62,-.37,-.67,-.16,-.69,-.07,-.69,.01,-.65,.16,-.65,.3,-.64],dot(0.12,0.1)],
   'ح':[[0,-.58,-.1,-.51,-.21,-.44,-.29,-.37,-.39,-.26,-.46,-.13,-.5,0,-.52,.15,-.49,.3,-.47,.36,-.44,.42,-.37,.52,-.27,.59,-.15,.65,0,.68,.19,.69,.35,.68,.47,.65,.68,.57],[-.68,-.62,-.37,-.67,-.16,-.69,-.07,-.69,.01,-.65,.16,-.65,.3,-.64]],
   'خ':[[0,-.35,-.1,-.27,-.21,-.2,-.29,-.13,-.39,-.02,-.46,.1,-.5,.23,-.52,.38,-.49,.53,-.47,.6,-.44,.66,-.37,.75,-.27,.83,-.15,.88,0,.91,.19,.92,.35,.91,.47,.89,.68,.81],[.3,-.41,.16,-.42,.01,-.41,-.07,-.45,-.16,-.45,-.37,-.44,-.68,-.39],dot(-0.11,-0.85)],
   'د':[[-.68,.97,-.16,.99,.02,.97,.16,.94,.34,.86,.48,.76,.58,.64,.64,.5,.68,.32,.68,.18,.64,-.05,.56,-.26,.46,-.45,.33,-.62,.21,-.75,.06,-.86,-.06,-.99]],
   'ذ':[[-.49,.98,-.12,1,.01,.99,.12,.96,.24,.9,.35,.83,.42,.75,.47,.65,.49,.51,.49,.41,.47,.24,.41,.09,.33,-.05,.24,-.17,.15,-.27,.04,-.35,-.04,-.44],dot(-0.02,-0.88)],
   'ر':[[.63,-.86,.68,-.43,.67,-.18,.64,-.04,.61,.08,.55,.2,.48,.31,.4,.41,.29,.5,.18,.58,.05,.65,-.24,.76,-.68,.86]],
   'ز':[[.52,-.43,.56,-.07,.55,.14,.53,.25,.5,.36,.45,.45,.4,.54,.33,.62,.24,.7,.14,.77,.04,.83,-.2,.92,-.56,1],dot(0.46,-0.9)],
   'س':[[.33,-.08,.38,-.06,.43,-.01,.47,.01,.5,.01,.53,.01,.57,0,.6,-.01,.62,-.03,.64,-.05,.66,-.12,.67,-.18,.68,-.34],[0,0,.07,0,.15,.01,.2,0,.22,-.01,.25,-.03,.28,-.08,.32,-.11,.32,-.13,.33,-.18,.35,-.24],[-.07,-.33,-.04,-.19,-.02,-.04,-.05,.1,-.07,.14,-.09,.18,-.12,.21,-.15,.25,-.18,.28,-.21,.3,-.29,.33,-.34,.34,-.4,.34,-.46,.34,-.52,.33,-.56,.32,-.6,.3,-.62,.28,-.65,.25,-.66,.22,-.67,.18,-.68,.12,-.68,.08,-.66,-.02,-.62,-.18]],
   'ش':[[.33,.15,.38,.18,.43,.23,.47,.24,.5,.25,.53,.25,.57,.24,.6,.22,.62,.2,.64,.18,.66,.12,.67,.05,.68,-.11],[.35,0,.33,.05,.32,.1,.32,.12,.28,.15,.25,.2,.22,.22,.2,.24,.15,.24,.07,.23,0,.23],[-.62,.06,-.66,.21,-.68,.31,-.68,.36,-.67,.41,-.66,.45,-.65,.49,-.62,.51,-.6,.54,-.56,.55,-.52,.56,-.46,.57,-.4,.58,-.34,.57,-.29,.56,-.21,.53,-.18,.51,-.15,.48,-.12,.45,-.09,.41,-.07,.37,-.05,.34,-.02,.19,-.04,.04,-.07,-.1],dot(0.14,-0.66),dot(0.01,-0.42),dot(0.28,-0.42)],
   'ص':[[-.62,-.17,-.66,-.02,-.68,.07,-.68,.12,-.68,.17,-.67,.21,-.66,.25,-.64,.28,-.62,.3,-.59,.32,-.56,.33,-.52,.34,-.47,.35,-.41,.36,-.37,.36,-.28,.34,-.2,.31,-.16,.29,-.13,.26,-.11,.23,-.09,.2,-.07,.17,-.06,.12,-.05,.07,-.05,0,-.03,-.03,-.06,-.12,-.07,-.21],[0,-.03,.05,-.02,.1,.01,.13,.02,.19,.02,.33,.02,.41,.01,.49,-.01,.55,-.04,.61,-.07,.65,-.11,.67,-.13,.68,-.16,.68,-.19,.68,-.22,.67,-.26,.66,-.28,.63,-.32,.59,-.34,.53,-.36,.46,-.36,.41,-.35,.37,-.33,.31,-.31,.26,-.27,.2,-.22,.15,-.17,.11,-.12,.07,-.07,.04,-.04]],
   'ض':[[.04,.07,.07,.03,.11,-.02,.15,-.07,.2,-.12,.26,-.17,.31,-.2,.37,-.23,.41,-.25,.46,-.26,.53,-.25,.59,-.24,.63,-.22,.66,-.18,.67,-.15,.68,-.12,.68,-.09,.68,-.06,.67,-.03,.65,-.01,.61,.03,.55,.06,.49,.09,.41,.11,.33,.12,.19,.12,.13,.12,.1,.11,.05,.08,0,.07],[-.07,-.11,-.06,-.02,-.03,.07,-.05,.1,-.05,.17,-.06,.22,-.07,.27,-.09,.3,-.11,.33,-.13,.36,-.16,.39,-.2,.41,-.28,.44,-.37,.46,-.41,.46,-.47,.45,-.52,.44,-.56,.43,-.59,.42,-.62,.4,-.64,.38,-.66,.35,-.67,.31,-.68,.27,-.68,.23,-.68,.17,-.66,.08,-.62,-.07],dot(0.09,-0.41)],
   'ط':[[-.36,.58,-.36,-.65],[-.68,.65,-.38,.65,-.36,.65,-.31,.61,-.29,.6,-.26,.61,-.21,.65,-.18,.65,.05,.65,.19,.65,.28,.64,.37,.62,.44,.59,.51,.56,.61,.49,.64,.46,.66,.43,.68,.39,.68,.33,.67,.27,.66,.23,.64,.2,.61,.17,.58,.14,.55,.13,.49,.12,.42,.11,.32,.11,.25,.13,.19,.16,.11,.2,.04,.25,-.08,.37,-.15,.45,-.2,.52,-.27,.59]],
   'ظ':[[-.36,.58,-.36,-.65],[-.68,.65,-.38,.65,-.36,.65,-.31,.61,-.29,.6,-.26,.61,-.21,.65,-.18,.65,.05,.65,.19,.65,.28,.64,.37,.62,.44,.59,.51,.56,.61,.49,.64,.46,.66,.43,.68,.39,.68,.33,.67,.27,.66,.23,.64,.2,.61,.17,.58,.14,.55,.13,.49,.12,.42,.11,.32,.11,.25,.13,.19,.16,.11,.2,.04,.25,-.08,.37,-.15,.45,-.2,.52,-.27,.59],dot(0.08,-0.17)],
   'ع':[[-.42,-.19,-.46,-.28,-.53,-.37,-.55,-.45,-.55,-.55,-.54,-.63,-.52,-.68,-.46,-.76,-.37,-.83,-.29,-.87,-.16,-.91,-.06,-.96],[.36,-.39,.09,-.33,-.12,-.26,-.28,-.22,-.32,-.2,-.39,-.1,-.5,-.01,-.57,.07,-.61,.13,-.64,.19,-.67,.27,-.68,.38,-.67,.49,-.66,.59,-.63,.66,-.6,.71,-.56,.76,-.5,.81,-.43,.85,-.35,.89,-.18,.93,.08,.96,.28,.95,.43,.91,.68,.82]],
   'غ':[[-.36,.04,-.38,-.04,-.44,-.12,-.46,-.18,-.46,-.26,-.45,-.33,-.44,-.37,-.39,-.44,-.31,-.5,-.25,-.53,-.13,-.57,-.05,-.61],[.57,.89,.36,.96,.24,.99,.07,1,-.15,.98,-.3,.94,-.36,.91,-.42,.88,-.47,.84,-.51,.79,-.53,.75,-.55,.69,-.57,.61,-.57,.52,-.56,.43,-.54,.35,-.51,.3,-.48,.25,-.42,.19,-.33,.11,-.27,.03,-.24,.01,-.1,-.02,.08,-.08,.3,-.13],dot(-0.3,-0.92)],
   'ف':[[.65,.15,.57,.15,.49,.17,.45,.17,.38,.15,.36,.14,.34,.11,.31,.08,.3,.03,.3,-.01,.31,-.07,.32,-.1,.34,-.13,.37,-.16,.4,-.18,.44,-.19,.48,-.2,.55,-.18,.59,-.17,.61,-.15,.64,-.12,.66,-.09,.67,-.04,.68,.02,.68,.17,.67,.24,.66,.28,.64,.31,.61,.35,.56,.4,.49,.44,.4,.47,.3,.5,.17,.52,.03,.54,-.13,.54,-.27,.54,-.4,.52,-.49,.5,-.58,.46,-.61,.43,-.64,.4,-.67,.35,-.68,.28,-.68,.23,-.66,.14,-.65,.07],dot(0.47,-0.48)],
   'ق':[[.64,0,.52,.01,.41,.04,.34,.05,.26,.03,.2,-.01,.16,-.04,.14,-.08,.12,-.2,.13,-.32,.15,-.36,.18,-.4,.22,-.43,.27,-.46,.34,-.48,.41,-.48,.47,-.47,.52,-.45,.56,-.41,.6,-.36,.62,-.32,.64,-.27,.66,-.07,.68,.01,.67,.19,.64,.31,.59,.45,.5,.57,.39,.7,.26,.81,.15,.88,.03,.93,-.1,.96,-.25,.97,-.4,.95,-.49,.92,-.54,.88,-.58,.83,-.62,.77,-.65,.71,-.68,.59,-.68,.45,-.66,.29,-.6,.04],dot(0.1,-0.89),dot(0.56,-0.89)],
   'ك':[[.68,-.78,.68,.05,.67,.28,.65,.39,.63,.48,.59,.54,.54,.6,.47,.65,.4,.7,.31,.73,.23,.76,.12,.77,-.02,.78,-.22,.77,-.3,.76,-.39,.73,-.46,.7,-.51,.67,-.56,.62,-.61,.53,-.68,.45],[-.13,.09,-.01,.08,.05,.06,.12,.03,.16,-.01,.17,-.07,.17,-.09,.16,-.12,.12,-.15,.03,-.17,0,-.19,-.03,-.22,-.04,-.27,-.03,-.32,.01,-.36,.05,-.38,.16,-.42]],
   'ل':[[.59,-1,.59,.14,.58,.37,.57,.49,.54,.6,.5,.69,.44,.77,.37,.84,.28,.89,.18,.94,.06,.98,-.04,.99,-.17,1,-.29,.99,-.38,.96,-.45,.92,-.51,.87,-.55,.82,-.58,.76,-.59,.68,-.59,.62,-.56,.45,-.55,.34]],
   'م':[[-.29,-.28,-.21,-.43,-.16,-.62,-.09,-.73,-.02,-.79,.04,-.83,.14,-.86,.23,-.87,.36,-.85,.46,-.82,.54,-.78,.6,-.71,.65,-.61,.68,-.48,.68,-.38,.66,-.27,.61,-.18,.54,-.11,.46,-.07,.35,-.05,.24,-.04,.09,-.06,-.03,-.1,-.18,-.17,-.23,-.18,-.42,-.15,-.47,-.13,-.53,-.09,-.58,-.04,-.62,.02,-.66,.18,-.68,.36,-.68,.87]],
   'ن':[[-.64,-.17,-.68,.12,-.68,.22,-.67,.32,-.66,.41,-.64,.49,-.6,.56,-.56,.62,-.5,.67,-.42,.71,-.33,.75,-.22,.77,-.12,.79,-.03,.79,.1,.77,.21,.75,.29,.72,.37,.68,.43,.63,.49,.58,.54,.51,.58,.44,.62,.35,.65,.25,.67,.17,.68,.06,.67,-.14,.64,-.28,.56,-.55],dot(-0.13,-0.7)],
   'ه':[[-.31,-.68,-.42,-.64,-.52,-.56,-.59,-.45,-.65,-.29,-.68,-.1,-.68,.11,-.65,.32,-.6,.46,-.52,.55,-.41,.63,-.3,.67,-.16,.69,-.02,.69,.16,.66,.32,.6,.45,.53,.53,.47,.6,.4,.64,.31,.67,.22,.68,.1,.67,-.02,.64,-.14,.59,-.23,.52,-.33,.4,-.44,.28,-.53,.17,-.6,.06,-.64,-.05,-.67,-.21,-.69,-.31,-.68]],
   'و':[[.56,-.02,.05,-.12,-.06,-.17,-.14,-.25,-.18,-.31,-.2,-.37,-.22,-.47,-.22,-.55,-.2,-.65,-.17,-.72,-.13,-.78,-.07,-.84,.01,-.88,.1,-.91,.2,-.92,.29,-.91,.38,-.89,.45,-.85,.53,-.79,.58,-.71,.63,-.62,.65,-.52,.68,-.24,.67,-.13,.59,.28,.52,.41,.41,.53,.28,.65,.11,.75,-.01,.8,-.17,.84,-.68,.92]],
   'ي':[[-.64,-.27,-.65,-.17,-.68,-.04,-.68,.05,-.67,.11,-.65,.16,-.62,.21,-.58,.25,-.53,.28,-.46,.31,-.38,.33,-.31,.34,-.15,.34,.07,.31,.19,.28,.27,.26,.35,.22,.41,.18,.46,.14,.5,.09,.52,.03,.53,-.03,.5,-.13,.48,-.16,.45,-.19,.39,-.22,.12,-.33,.06,-.36,.02,-.39,0,-.43,-.01,-.49,0,-.55,.02,-.6,.07,-.65,.15,-.69,.25,-.71,.35,-.71,.43,-.69,.49,-.67,.54,-.64,.6,-.58,.68,-.54],dot(-0.37,0.63),dot(0.07,0.63)]};
  const N={'٠':[[...arc(0,0,.12,.12,0,P*2,10),...arc(0,0,.05,.05,0,P*2,8)]],'١':[[-.2,-1,-.01,-.48,.07,-.19,.11,.01,.17,.41,.2,1]],
   '٢':[[-.3,1,-.3,.92,-.29,.82,-.28,.69,-.27,.56,-.27,.42,-.27,.3,-.28,.18,-.29,.06,-.3,-.06,-.32,-.17,-.34,-.29,-.36,-.4,-.38,-.51,-.41,-.63,-.44,-.74,-.46,-.85,-.48,-.94,-.5,-1],[-.38,-.5,-.36,-.49,-.34,-.46,-.31,-.44,-.28,-.41,-.24,-.39,-.2,-.38,-.16,-.37,-.11,-.37,-.05,-.37,0,-.37,.05,-.38,.1,-.4,.14,-.42,.18,-.45,.21,-.48,.24,-.51,.27,-.55,.3,-.6,.32,-.66,.34,-.73,.36,-.81,.38,-.89,.39,-.95,.4,-1]],
   '٣':[[-.36,1,-.36,.92,-.35,.82,-.34,.69,-.33,.56,-.33,.42,-.33,.3,-.34,.18,-.35,.06,-.36,-.06,-.38,-.17,-.4,-.29,-.42,-.4,-.44,-.51,-.47,-.63,-.5,-.74,-.52,-.85,-.54,-.94,-.56,-1],[-.44,-.5,-.43,-.49,-.41,-.46,-.38,-.44,-.36,-.41,-.33,-.39,-.3,-.38,-.27,-.38,-.23,-.38,-.2,-.38,-.16,-.39,-.13,-.4,-.1,-.42,-.07,-.44,-.05,-.47,-.03,-.51,-.01,-.54,.01,-.58,.02,-.62,.03,-.67,.03,-.72,.04,-.77,.04,-.82,.04,-.87,.04,-.9],[.04,-.62,.05,-.6,.06,-.56,.07,-.52,.08,-.48,.1,-.45,.12,-.42,.14,-.4,.17,-.39,.21,-.38,.24,-.37,.27,-.37,.3,-.38,.33,-.39,.36,-.41,.39,-.43,.41,-.46,.44,-.5,.46,-.55,.48,-.61,.49,-.7,.5,-.79,.51,-.87,.51,-.95,.52,-1]],
   '٤':[[.27,-1,-.04,-.88,-.17,-.81,-.31,-.72,-.39,-.63,-.42,-.51,-.4,-.41,-.35,-.34,-.23,-.22,-.19,-.14,-.18,-.09,-.22,-.03,-.4,.09,-.47,.16,-.52,.23,-.55,.32,-.57,.42,-.58,.5,-.57,.6,-.53,.73,-.46,.84,-.36,.93,-.25,.98,-.09,1,.1,.99,.26,.96,.58,.86]],
   '٥':[[.32,-.75,.22,-.89,.13,-.97,0,-1,-.13,-.97,-.21,-.91,-.3,-.78,-.4,-.57,-.47,-.38,-.54,-.15,-.57,.07,-.57,.29,-.55,.52,-.51,.69,-.44,.82,-.35,.91,-.24,.96,-.13,.99,.01,1,.17,.98,.27,.95,.35,.91,.41,.85,.47,.77,.51,.67,.55,.52,.57,.35,.57,.18,.55,-.04,.52,-.22,.46,-.42,.39,-.6,.32,-.75]],
   '٦':[[-.45,-1,-.45,-.98,-.45,-.95,-.44,-.92,-.44,-.89,-.43,-.86,-.42,-.84,-.41,-.82,-.39,-.81,-.38,-.8,-.36,-.79,-.33,-.79,-.3,-.78,-.26,-.78,-.21,-.78,-.15,-.78,-.1,-.78,-.05,-.78,0,-.78,.04,-.78,.08,-.78,.12,-.78,.15,-.78,.18,-.78,.2,-.78,.2,-.78,.2,-.72,.2,-.63,.21,-.53,.21,-.42,.21,-.3,.22,-.2,.23,-.1,.23,0,.24,.1,.25,.2,.26,.3,.28,.4,.3,.51,.33,.62,.35,.74,.38,.84,.4,.93,.42,1]],
   '٧':[[-.48,-1,0,1,.48,-1]],
   '٨':[[-.48,1,0,-1,.48,1]],
   '٩':[[.3,-.12,-.08,-.15,-.23,-.18,-.34,-.22,-.42,-.26,-.49,-.31,-.54,-.38,-.57,-.46,-.59,-.6,-.57,-.69,-.55,-.76,-.51,-.82,-.46,-.87,-.4,-.92,-.34,-.96,-.26,-.98,-.16,-1,0,-.98,.06,-.96,.12,-.93,.23,-.82,.29,-.72,.33,-.61,.34,-.47,.36,-.17,.39,-.06,.47,.46,.59,1]]};
  const out={};for(const [c,v] of Object.entries(G))out['g'+c]=v;for(const [c,v] of Object.entries(A))out['g'+c]=v;for(const [c,v] of Object.entries(N))out['g'+c]=v;return out})();
const rd2=v=>Math.round(v*100)/100; // a hundredth: for small shapes and drawing while zoomed in
function zTag(z){return z>=1.5?{z:Math.round(z*10)/10}:{}} // a fill remembers how far you were zoomed in, so it is worked out with that much detail
const rd1=v=>Math.round(v*10)/10; // a tenth of a unit: whole numbers made small curves bumpy
window.__shapeSegs=(...a)=>shapeSegs(...a);function shapeSegs(k,cx,cy,s){if(isGlyph(k)&&!isDigit(k)){const S=GLYPHS[k]||[[0,-1,0,1]];return S.map(seg=>{const o=[];for(let i=0;i<seg.length;i+=2)o.push(rd2(Math.max(-600,Math.min(1600,cx+seg[i]*s))),rd2(Math.max(-600,Math.min(1600,cy+seg[i+1]*s))));return o})}return [shapePts(k,cx,cy,s)]}
function shapePts(k,cx,cy,s,ex,ey){ // points in board units (0..1000)
  const P=[],add=(x,y)=>P.push(rd2(Math.max(-600,Math.min(1600,x))),rd2(Math.max(-600,Math.min(1600,y))));
  if(k==='line'){add(cx,cy);add(ex,ey);return P}
  if(NEWSH[k]){NEWSH[k][2].forEach(([a,b])=>add(cx+a*s,cy+b*s));return P}
  if(k==='circle'){for(let i=0;i<=72;i++){const a=i/72*Math.PI*2;add(cx+s*Math.cos(a),cy+s*Math.sin(a))}}
  else if(k==='square'){[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='rectangle'){[[-1,-.6],[1,-.6],[1,.6],[-1,.6],[-1,-.6]].forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='triangle'){[[0,-1],[1,.8],[-1,.8],[0,-1]].forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='star'){for(let i=0;i<=10;i++){const r=i%2?s*.45:s,a=-Math.PI/2+i*Math.PI/5;add(cx+r*Math.cos(a),cy+r*Math.sin(a))}}
  else if(k==='egg'){for(let i=0;i<=72;i++){const t=i/72*Math.PI*2;add(cx+.74*s*Math.sin(t)*(1-.16*Math.cos(t)),cy-s*Math.cos(t))}}
  else if(k==='rsquare'||k==='rrect'||k==='rtri'){ // soft corners: each corner is a small arc
    const C=k==='rsquare'?[[-1,-1],[1,-1],[1,1],[-1,1]]:k==='rrect'?[[-1,-.6],[1,-.6],[1,.6],[-1,.6]]:[[0,-1],[1,.8],[-1,.8]];
    const r=(k==='rtri'?.28:.3)*s,V=C.map(([a,b])=>[cx+a*s,cy+b*s]),n=V.length,out=[];
    for(let i=0;i<n;i++){const p=V[i],a=V[(i+n-1)%n],b=V[(i+1)%n];const ua=[a[0]-p[0],a[1]-p[1]],ub=[b[0]-p[0],b[1]-p[1]],la=Math.hypot(...ua),lb=Math.hypot(...ub);
      const p1=[p[0]+ua[0]/la*r,p[1]+ua[1]/la*r],p2=[p[0]+ub[0]/lb*r,p[1]+ub[1]/lb*r];
      for(let t=0;t<=8;t++){const u=t/8,x=(1-u)*(1-u)*p1[0]+2*(1-u)*u*p[0]+u*u*p2[0],y=(1-u)*(1-u)*p1[1]+2*(1-u)*u*p[1]+u*u*p2[1];out.push([x,y])}}
    out.push(out[0]);out.forEach(([x,y])=>add(x,y))}
  else if(isDigit(k)){const D=DIGIT_PTS[k];for(let i=0;i<D.length;i+=2)add(cx+D[i]*s,cy+D[i+1]*s)}
  else if(k==='heart'){for(let i=0;i<=56;i++){const t=i/56*Math.PI*2;add(cx+s*16*Math.pow(Math.sin(t),3)/17,cy-s*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17-s*.1)}}
  else if(k==='arrow'){[[-1,-.25],[.2,-.25],[.2,-.62],[1,0],[.2,.62],[.2,.25],[-1,.25],[-1,-.25]].forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='moon'){for(let i=0;i<=30;i++){const a=Math.PI*.32+i/30*Math.PI*1.36;add(cx+s*Math.cos(a),cy+s*Math.sin(a))}for(let i=0;i<=30;i++){const a=Math.PI*1.62-i/30*Math.PI*1.24;add(cx+.42*s+.82*s*Math.cos(a),cy+.95*s*Math.sin(a))}}
  else if(k==='cloud'){for(let i=0;i<=72;i++){const t=i/72*Math.PI*2,top=Math.sin(t)<0,R=1+(top?.13*Math.abs(Math.sin(3*t)):0);let y=.62*R*Math.sin(t);if(y>.42)y=.42;add(cx+s*R*Math.cos(t),cy+s*(y+.05))}}
  else if(k==='speech'){ /* a rounded bubble with a clean little tail at the bottom-left */
    const L=-1,R=1,T=-.72,B=.38,rr=.34,Q=[],arcq=(x,y,a0,a1)=>{for(let i=0;i<=8;i++){const a=a0+(a1-a0)*i/8;Q.push([x+rr*Math.cos(a),y+rr*Math.sin(a)])}};
    arcq(L+rr,T+rr,Math.PI,Math.PI*1.5);arcq(R-rr,T+rr,-Math.PI/2,0);arcq(R-rr,B-rr,0,Math.PI/2);
    Q.push([-.12,B],[-.52,.92],[-.48,B]);arcq(L+rr,B-rr,Math.PI/2,Math.PI);Q.push(Q[0]);Q.forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='hexagon'){for(let i=0;i<=6;i++){const a=i*Math.PI/3;add(cx+s*Math.cos(a),cy+s*Math.sin(a))}}
  else if(k==='diamond'){[[0,-1],[.7,0],[0,1],[-.7,0],[0,-1]].forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='bolt'){[[.2,-1],[-.5,.15],[-.02,.15],[-.25,1],[.55,-.25],[.08,-.25],[.2,-1]].forEach(([a,b])=>add(cx+a*s,cy+b*s))}
  else if(k==='drop'){for(let i=0;i<=72;i++){const t=i/72*Math.PI*2;add(cx+.82*s*Math.sin(t)*Math.sin(t/2),cy-s*Math.cos(t))}}
  else if(k==='cone'){const by=cy+.75*s,rx=.65*s,ry=.2*s;add(cx-rx,by);for(let i=0;i<=64;i++){const a=Math.PI+i/64*Math.PI*2;add(cx+rx*Math.cos(a),by+ry*Math.sin(a))}add(cx,cy-s);add(cx+rx,by)}
  return P;
}
function shapeIcon(k){const SG=k==='line'?[[6,26,26,6]]:shapeSegs(k,16,16,11);let d='';for(const P of SG)for(let i=0;i<P.length;i+=2)d+=(i?'L':'M')+P[i]+' '+P[i+1];
  return `<svg viewBox="0 0 32 32"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
function rotPts(P,cx,cy,a){if(!a)return P;const c=Math.cos(a),s=Math.sin(a),Q=[];for(let i=0;i<P.length;i+=2){const x=P[i]-cx,y=P[i+1]-cy;Q.push(rd2(Math.max(-600,Math.min(1600,cx+x*c-y*s))),rd2(Math.max(-600,Math.min(1600,cy+x*s+y*c))))}return Q}
function makeShapeTool(o){ // o: {wrap, canvas, can(), commit(ops), btn}
  let sh='star',fill=false,size=45,pl=null,pick=null,ov=null,shTab='shapes';
  const L=()=>SH_NAME[ui==='ar'?'ar':'en'];
  let close=()=>{if(pick){pick.remove();pick=null}if(ov){ov.remove();ov=null}pl=null;o.btn&&o.btn.classList.remove('on')};
  function openPick(){if(!o.can())return;if(pick){close();return}if(ov){if(items.length){const keep=items.map(opsOf).flat();close();o.commit(keep)}else close()}o.btn&&o.btn.classList.add('on');
    pick=document.createElement('div');pick.className='shpick';
    const G4={shapes:SHAPES,num:[...DIGITS,...ADIG],lat:LAT,arb:ARB};if(!o.glyphs||!G4[shTab])shTab='shapes';
    const btns=L0=>L0.map(k=>`<button type="button" data-sh="${k}" class="${k===sh?'on':''}">${shapeIcon(k)}${esc(L()[k])}</button>`).join('');
    const tabs=o.glyphs?`<div class="shtabs">${[['shapes','◯ '+(ui==='ar'?'أشكال':'Shapes')],['num','123'],['lat','ABC'],['arb','أبج']].map(([k,n])=>`<button type="button" data-shtab="${k}" class="${shTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>`:'';
    const body=shTab==='num'?`<div class="shrow shnum">${btns(DIGITS)}</div><div class="shrow shnum">${btns(ADIG)}</div>`:shTab==='shapes'?`<div class="shrow">${btns(SHAPES)}</div>`:`<div class="shrow shnum${shTab==='lat'?' shlat':' shar'}">${btns(G4[shTab])}</div>`;
    pick.innerHTML=`<div class="shtop"><span>⭐ ${esc(T('shapesT'))}</span><button type="button" data-shx>✕</button></div>${tabs}<div class="shscroll">${body}</div>
      <div class="two"><button type="button" data-sf="0" class="${fill?'':'on'}">◯ ${esc(ui==='ar'?'إطار':'Outline')}</button><button type="button" data-sf="1" class="${fill?'on':''}">● ${esc(ui==='ar'?'معبّى':'Filled')}</button></div>
      <div class="shsz">${esc(ui==='ar'?'الحجم':'Size')}<input type="range" min="1" max="100" value="${size}" data-ss><span>${size}</span></div>`;
    pick.querySelectorAll('[data-shtab]').forEach(b=>b.onclick=()=>{shTab=b.dataset.shtab;pick.remove();pick=null;openPick()});
    document.body.appendChild(pick); // a sheet at the bottom of the screen; its list scrolls inside it
    pick.querySelector('[data-shx]').onclick=close;
    pick.querySelectorAll('[data-sf]').forEach(b=>b.onclick=()=>{fill=b.dataset.sf==='1';pick.querySelectorAll('[data-sf]').forEach(x=>x.classList.toggle('on',x===b))});
    const ss=pick.querySelector('[data-ss]');ss.oninput=()=>{size=+ss.value;ss.nextElementSibling.textContent=size};
    pick.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{sh=b.dataset.sh;place()});
  }
  // ---- placing: several shapes (Duplicate), one picked at a time ----
  let items=[],sel=-1,panel=null,mvOpen=false,pMin=false; // pMin: controls folded away so the whole board shows
  const AR=()=>ui==='ar';
  const ends=it=>[it.cx-it.s*Math.cos(it.a),it.cy-it.s*Math.sin(it.a),it.cx+it.s*Math.cos(it.a),it.cy+it.s*Math.sin(it.a)];
  const mirror=(P,it)=>{if(!it.fx&&!it.fy)return P;const Q=P.slice();for(let i=0;i<Q.length;i+=2){if(it.fx)Q[i]=2*it.cx-Q[i];if(it.fy)Q[i+1]=2*it.cy-Q[i+1]}return Q}; // flipped like a mirror
  const ptsOf=it=>{if(it.k==='line'){const e=ends(it);return shapePts('line',e[0],e[1],it.s,e[2],e[3])}return rotPts(mirror(shapePts(it.k,it.cx,it.cy,it.s),it),it.cx,it.cy,it.a)};
  const segsOf=it=>it.k==='line'?[ptsOf(it)]:shapeSegs(it.k,it.cx,it.cy,it.s).map(P=>rotPts(mirror(P,it),it.cx,it.cy,it.a));
  const wOf=q=>Math.max(.3,Math.min(60,q.w||o.width()));
  const zNow=()=>{const v=o.view?o.view():null;return v&&v.z>1?v.z:1};
  const S0=3,toS=v=>S0+(480-S0)*Math.pow(v/100,2),toV=s=>100*Math.sqrt(Math.max(0,s-S0)/(480-S0)); // the size slider: fine steps when small, big steps when big
  const W1=v=>v<=20?.3+v*.085:2+(v-20)*58/80,W0=w=>w<=2?(w-.3)/.085:20+(w-2)*80/58,showW=w=>w<10?String(Math.round(w*10)/10):String(Math.round(w)); // thickness: the first fifth of the slider is for thin lines
  const opsOf=q=>{const col=o.color(),S=segsOf(q),ops=[];if(q.fill&&!noFill(q.k))ops.push({t:'g',c:col,p:S[0]});for(const P of S)ops.push({t:'s',c:col,w:wOf(q),p:P});return ops}; // filled = a solid shape (not the bucket), so spray or marker underneath can't leave holes
  const snapA=a=>{const st=Math.PI/4,n=Math.round(a/st);return Math.abs(a-n*st)<4*Math.PI/180?n*st:a};
  const clampIt=it=>{it.cx=Math.max(0,Math.min(1000,it.cx));it.cy=Math.max(0,Math.min(1000,it.cy));it.s=Math.max(S0,Math.min(480,it.s))};
  const cur=()=>items[sel];
  const closeAll=()=>{items=[];sel=-1;mvOpen=false;pMin=false;if(panel){panel.remove();panel=null}close()};
  function place(){
    if(pick){pick.remove();pick=null}
    const v=o.view?o.view():null,zz=v&&v.z>1?v.z:1; // zoomed in: put the shape where you're looking, at the same size on screen
    pl={k:sh,cx:v?v.cx:500,cy:v?v.cy:500,s:(sh==='line'?size*3:size*4)/zz,a:0,fill:fill&&!noFill(sh),w:o.width()};clampIt(pl);pl.w=Math.max(.3,Math.min(pl.w,pl.s*(noFill(sh)?.4:.2))); /* a small shape starts with a line thin enough to see the shape */items=[pl];sel=0;
    ov=document.createElement('div');ov.className='shov';o.wrap.appendChild(ov);
    panel=document.createElement('div');panel.className='shpanel';document.body.appendChild(panel);
    renderPanel();render();
    const ptr=new Map(),scr=new Map();let drag=null,two=null,zm=false,firstOn=false;
    const hit=(x,y)=>{let best=-1,bd=1e9;items.forEach((it,n)=>{let d;if(it.k==='line'){const e=ends(it),vx=e[2]-e[0],vy=e[3]-e[1],t=Math.max(0,Math.min(1,((x-e[0])*vx+(y-e[1])*vy)/(vx*vx+vy*vy||1)));d=Math.hypot(x-e[0]-vx*t,y-e[1]-vy*t)-40/zNow()}else d=Math.hypot(x-it.cx,y-it.cy)-it.s*1.1;if(n===sel)d-=30/zNow();if(d<0&&d<bd){bd=d;best=n}});return best};
    ov.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();if(e.isPrimary&&ptr.size){ptr.clear();scr.clear();drag=two=null;if(zm){zm=false;if(o.zoom)o.zoom.end()}}ptr.set(e.pointerId,loc(e));try{ov.setPointerCapture(e.pointerId)}catch(_){}
      scr.set(e.pointerId,[e.clientX,e.clientY]);
      if(ptr.size===2&&o.zoom){const [p1,p2]=[...ptr.values()],h1=hit(p1[0],p1[1]),h2=hit(p2[0],p2[1]);
        if(!(cur()&&(firstOn||h1===sel||h2===sel))){zm=true;drag=null;two=null;o.zoom.start([...scr.values()]);return}} // two fingers off the shape = zoom the board
      if(ptr.size===2&&cur()){const [p1,p2]=[...ptr.values()];two={d:Math.hypot(p2[0]-p1[0],p2[1]-p1[1])||1,ang:Math.atan2(p2[1]-p1[1],p2[0]-p1[0]),s:cur().s,a:cur().a};drag=null;return}
      const [x,y]=loc(e),h=e.target.dataset&&e.target.dataset.h;
      if(ptr.size===1){firstOn=!!h||hit(x,y)>=0} // first finger on a shape: a second finger anywhere resizes and turns it
      if(!h){const n=hit(x,y);if(n>=0&&n!==sel){sel=n;pl=cur();renderPanel()}}
      if(!cur())return;const it=cur();drag={h:h||'move',x,y,cx:it.cx,cy:it.cy}});
    ov.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;e.preventDefault();scr.set(e.pointerId,[e.clientX,e.clientY]);if(zm){if(scr.size>=2){o.zoom.move([...scr.values()]);render()}return}ptr.set(e.pointerId,loc(e));const it=cur();if(!it)return;
      if(two&&ptr.size>=2){const [p1,p2]=[...ptr.values()],d=Math.hypot(p2[0]-p1[0],p2[1]-p1[1])||1,ang=Math.atan2(p2[1]-p1[1],p2[0]-p1[0]);it.s=two.s*d/two.d;it.a=snapA(two.a+(ang-two.ang));clampIt(it);render();syncPanel();return}
      if(!drag)return;const [x,y]=loc(e),dx=x-drag.x,dy=y-drag.y;
      if(drag.h==='move'){it.cx=drag.cx+dx;it.cy=drag.cy+dy}
      else if(drag.h==='a'||drag.h==='b'){const E=ends(it),fx=drag.h==='a'?E[2]:E[0],fy=drag.h==='a'?E[3]:E[1],ax=drag.h==='a'?x:fx,ay=drag.h==='a'?y:fy,bx=drag.h==='a'?fx:x,by=drag.h==='a'?fy:y;it.cx=(ax+bx)/2;it.cy=(ay+by)/2;it.s=Math.max(S0,Math.hypot(bx-ax,by-ay)/2);it.a=Math.atan2(by-ay,bx-ax)}
      else if(drag.h==='r'){it.a=snapA(Math.atan2(y-it.cy,x-it.cx)+Math.PI/2)}
      else{const c=Math.cos(-it.a),sn=Math.sin(-it.a),u=(x-it.cx)*c-(y-it.cy)*sn,v=(x-it.cx)*sn+(y-it.cy)*c;it.s=Math.max(Math.abs(u),Math.abs(v))}
      clampIt(it);render();syncPanel()});
    const up=e=>{ptr.delete(e.pointerId);scr.delete(e.pointerId);if(!ptr.size)firstOn=false;
      if(ptr.size===1&&two&&cur()){const [p]=[...ptr.values()],it=cur();drag={h:'move',x:p[0],y:p[1],cx:it.cx,cy:it.cy}} // one finger left after a pinch: it keeps moving the shape
      if(ptr.size<2){two=null;if(zm){zm=false;o.zoom.end&&o.zoom.end();render()}}if(!ptr.size)drag=null};ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
  }
  const deg=a=>{let d=Math.round(a*180/Math.PI)%360;if(d>180)d-=360;if(d<-180)d+=360;return d};
  function syncPanel(){if(!panel||!cur())return;const it=cur();const z=panel.querySelector('[data-pz]'),t=panel.querySelector('[data-pt]');
    z.value=Math.round(toV(it.s));{const pw=panel.querySelector('[data-pw]');if(pw){pw.value=Math.round(W0(wOf(it)));panel.querySelector('[data-pwv]').textContent=showW(wOf(it))}}t.value=deg(it.a);panel.querySelector('[data-pzv]').textContent=z.value;panel.querySelector('[data-ptv]').textContent=t.value+'°';
    panel.querySelectorAll('[data-pf]').forEach(b=>{b.classList.toggle('on',(b.dataset.pf==='1')===!!it.fill);b.disabled=noFill(it.k)})}
  function renderPanel(){if(!panel)return;
    const hold=(b,fn)=>{let t=null,iv=null,n=0;const stop=()=>{clearTimeout(t);clearInterval(iv);t=iv=null};
      b.addEventListener('pointerdown',e=>{e.preventDefault();n=0;fn(1);t=setTimeout(()=>{iv=setInterval(()=>{n++;fn(Math.min(6,1+n/12))},60)},400)}); // tap = one small step; hold = starts slow and speeds up gently
      ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));b.onclick=e=>e.preventDefault()};
    panel.classList.toggle('pmin',pMin);
    panel.innerHTML=`<button type="button" class="phide" data-phide>${pMin?(AR()?'▴ أظهر الأدوات':'▴ Show controls'):(AR()?'▾ أخفِ الأدوات':'▾ Hide controls')}</button><div class="shprow"><span class="nm">${AR()?'الحجم':'Size'}</span><button type="button" class="sb" data-pzs="-1">−</button><input type="range" min="0" max="100" step="1" data-pz><button type="button" class="sb" data-pzs="1">+</button><b data-pzv></b></div>
      <div class="shprow"><span class="nm">${AR()?'السماكة':'Thickness'}</span><button type="button" class="sb" data-pws="-1">−</button><input type="range" min="0" max="100" step="1" data-pw><button type="button" class="sb" data-pws="1">+</button><b data-pwv></b></div>
      <div class="shprow keep"><span class="nm">${AR()?'الدوران':'Turn'}</span><button type="button" class="sb" data-pts="-1">↺</button><input type="range" min="-180" max="180" step="1" data-pt><button type="button" class="sb" data-pts="1">↻</button><b data-ptv></b></div>
      <div class="shprow"><span class="nm">${AR()?'تحريك':'Move'}</span><button type="button" class="mvtog${mvOpen?' on':''}" data-pmv>✥ ${AR()?'تحريك دقيق':'Move exactly'}</button></div>
      ${mvOpen||pMin?`<div class="dpad"><button type="button" data-mvd="-1,0">◀</button><button type="button" data-mvd="0,-1">▲</button><button type="button" data-mvd="0,1">▼</button><button type="button" data-mvd="1,0">▶</button><button type="button" class="dpc" data-mvx aria-label="Close">✕</button></div>`:''}
      <div class="shprow"><span class="nm">${AR()?'اقلب':'Flip'}</span><span class="two"><button type="button" data-flip="x">⇋ ${AR()?'يمين ويسار':'Left–right'}</button><button type="button" data-flip="y">⇅ ${AR()?'فوق وتحت':'Up–down'}</button></span></div>
      <div class="shprow"><span class="nm">${AR()?'الشكل':'Style'}</span><span class="two"><button type="button" data-pf="0">◯ ${AR()?'إطار':'Outline'}</button><button type="button" data-pf="1">● ${AR()?'معبّى':'Filled'}</button></span></div>
      <div class="shpacts"><button type="button" class="dup" data-pdup>⧉ ${AR()?'نسخ':'Duplicate'}</button><button type="button" class="newsh" data-pnew>⭐ ${AR()?'شكل ثاني':'New shape'}</button><button type="button" class="no" data-shno>✕</button><button type="button" class="ok" data-shok>✓</button></div>`;
    const it=()=>cur();
    panel.querySelector('[data-pz]').oninput=e=>{if(!it())return;it().s=toS(+e.target.value);clampIt(it());render();syncPanel()};
    panel.querySelector('[data-pw]').oninput=e=>{if(!it())return;it().w=W1(+e.target.value);render();syncPanel()};
    panel.querySelectorAll('[data-pws]').forEach(b=>hold(b,m=>{if(!it())return;const w0=wOf(it()),dn=+b.dataset.pws<0,st=w0<2||(dn&&w0<=2)?.2:w0<5||(dn&&w0<=5)?.5:Math.max(1,Math.round(m));it().w=Math.max(.3,Math.min(60,Math.round((w0+(+b.dataset.pws)*st)*10)/10));render();syncPanel()}));
    panel.querySelector('[data-pt]').oninput=e=>{if(!it())return;it().a=snapA(+e.target.value*Math.PI/180);render();syncPanel()};
    panel.querySelectorAll('[data-pzs]').forEach(b=>hold(b,m=>{if(!it())return;it().s+=+b.dataset.pzs*Math.min(2,Math.max(.25,it().s*.04))*m;clampIt(it());render();syncPanel()})); // 2 at a time, faster if held
    panel.querySelectorAll('[data-pts]').forEach(b=>hold(b,m=>{if(!it())return;it().a+=(+b.dataset.pts)*m*Math.PI/180;render();syncPanel()})); // 1 degree at a time, faster if held
    panel.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{if(!it()||noFill(it().k))return;it().fill=b.dataset.pf==='1';render();syncPanel()});
    panel.querySelector('[data-pmv]').onclick=()=>{mvOpen=!mvOpen;renderPanel()};
    panel.querySelector('[data-phide]').onclick=()=>{pMin=!pMin;renderPanel()};
    {const x=panel.querySelector('[data-mvx]');if(x)x.onclick=()=>{mvOpen=false;renderPanel()}}
    panel.querySelectorAll('[data-mvd]').forEach(b=>hold(b,m=>{if(!it())return;const [dx,dy]=b.dataset.mvd.split(',').map(Number);{const zq=zNow();it().cx+=dx*1.5*m/zq;it().cy+=dy*1.5*m/zq}clampIt(it());render()})); // tap = tiny step, hold = keeps going (faster)
    panel.querySelectorAll('[data-flip]').forEach(b=>b.onclick=()=>{const q=it();if(!q)return;
      if(q.k==='line'){q.a=b.dataset.flip==='x'?Math.PI-q.a:-q.a}else if(b.dataset.flip==='x'){q.fx=!q.fx;q.a=-q.a}else{q.fy=!q.fy;q.a=-q.a}render();syncPanel()});
    panel.querySelector('[data-pnew]').onclick=()=>openPick(); // sticks this shape, then opens the list
    panel.querySelector('[data-pdup]').onclick=()=>{if(!it())return;const c={...it()};o.commit(opsOf(it()));items=[];const off=Math.max(50/zNow(),c.s*1.4);c.cx+=off;c.cy+=off*.3;if(c.cx>970){c.cx-=off*2}if(c.cy>970)c.cy-=off*.6;clampIt(c);items=[c];sel=0;pl=c;renderPanel();render()}; // the old one is stuck on now, only the copy moves
    panel.querySelector('[data-shno]').onclick=()=>{items.splice(sel,1);if(!items.length){closeAll();return}sel=items.length-1;pl=cur();renderPanel();render()};
    panel.querySelector('[data-shok]').onclick=()=>{const ops=items.map(opsOf).flat();closeAll();o.commit(ops)};
    syncPanel()}
  function loc(e){const b=o.canvas.getBoundingClientRect();return [(e.clientX-b.left)/b.width*1000,(e.clientY-b.top)/b.height*1000]}
  function render(){if(!ov)return;const b=o.canvas.getBoundingClientRect(),w=o.wrap.getBoundingClientRect(),k=b.width/1000,X=x=>b.left-w.left+x*k,Y=y=>b.top-w.top+y*k;
    const col=o.color(),sw=Math.max(2,o.width()*k);let paths='',hs='',box='';
    items.forEach((it,n)=>{let d='';for(const P of segsOf(it))for(let i=0;i<P.length;i+=2)d+=(i?'L':'M')+X(P[i]).toFixed(1)+' '+Y(P[i+1]).toFixed(1);
      paths+=`<path d="${d}" fill="${it.fill?col:'none'}" stroke="${col}" stroke-width="${Math.max(1.5,wOf(it)*k)}" stroke-linejoin="round" stroke-linecap="round" opacity="${n===sel?1:.85}"/>`});
    const it=cur();
    // no circles or handles: drag to move, hold it + a second finger to resize/turn, or use the panel
    ov.innerHTML=`<svg width="${w.width}" height="${w.height}">${box}${paths}${hs}</svg>
      <div class="shhint" style="top:6px"><span>${esc(AR()?'اسحب للتحريك · إصبع ثاني يكبّر ويلف':'Drag to move · second finger: size and turn')}</span></div>`;
  }
  const _close=close;close=()=>{mvOpen=false;pMin=false;if(panel){panel.remove();panel=null}items=[];sel=-1;_close()};
  if(o.wrap&&getComputedStyle(o.wrap).position==='static')o.wrap.style.position='relative';
  if(o.btn)o.btn.addEventListener('click',openPick);
  // keep(): a shape that isn't placed yet stays where it is, and the tools close
  return {close:()=>close(),isOpen:()=>!!(pick||ov),keep:()=>{if(!pick&&!ov)return;const ops=items.map(opsOf).flat();closeAll();if(ops.length)o.commit(ops)}};
}
// game board (only the drawer, during the turn)
const gameShapes=makeShapeTool({wrap:$('bw'),canvas:cv,view:()=>{const w=$('bw').getBoundingClientRect(),c=cv.getBoundingClientRect(),x0=Math.max(w.left,c.left),x1=Math.min(w.right,c.right),y0=Math.max(w.top,c.top),y1=Math.min(w.bottom,c.bottom);return {cx:((x0+x1)/2-c.left)/c.width*1000,cy:((y0+y1)/2-c.top)/c.height*1000,z:gZ()}},zoom:window.__gShapeZoom,btn:document.querySelector('#drawDock [data-shape]'),can:()=>canDraw(),color:()=>color,width:()=>curW(),
  commit:ops=>{if(!canDraw())return;gRedo=[];for(const op of ops){const k=push(r(base()+'/board')).key;const v=op.t==='f'?{t:'f',x:op.x,y:op.y,c:op.c,n:M.turn.n}:op.t==='g'?{t:'g',c:op.c,n:M.turn.n,p:{0:op.p}}:{t:'s',c:op.c,w:op.w,n:M.turn.n,p:{0:op.p}};set(r(base()+'/board/'+k),v).catch(()=>{});putStroke(k,v)}}});
setInterval(()=>{if(gameShapes.isOpen()&&!canDraw())gameShapes.close()},1000);
// drawing studio
let shZ=null;
const artShapes=makeShapeTool({glyphs:1,wrap:$('abw'),canvas:acv,view:()=>{const w=$('abw').getBoundingClientRect(),c=acv.getBoundingClientRect();
    const x0=Math.max(w.left,c.left),x1=Math.min(w.right,c.right),y0=Math.max(w.top,c.top),y1=Math.min(w.bottom,c.bottom);
    return {cx:((x0+x1)/2-c.left)/c.width*1000,cy:((y0+y1)/2-c.top)/c.height*1000,z:aZ}},zoom:{
  start(P){const [a,b]=P,r=acv.getBoundingClientRect();shZ={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,z:aZ,L:r.left-aTx,T:r.top-aTy,ux:((a[0]+b[0])/2-r.left)/aZ,uy:((a[1]+b[1])/2-r.top)/aZ}},
  move(P){if(!shZ)return;const [a,b]=P,d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;aZ=Math.max(ZMIN,Math.min(ZMAX,shZ.z*d/shZ.d));aTx=mx-shZ.L-aZ*shZ.ux;aTy=my-shZ.T-aZ*shZ.uy;aZoomApply()},
  end(){shZ=null}},btn:document.querySelector('#artPg [data-shape]'),can:()=>true,color:()=>color,width:()=>curW(),
  commit:ops=>{aRedo=[];for(const s of ops)aStrokes.push(s);aPic.render(aStrokes);artDraw();if(window.DGX&&DGX.expressCost)DGX.expressCost()}});
window.__artShapes=artShapes;window.__artFree=()=>{if(aPic.snaps.length||aPic.pool.length){aScr.off();aPic.free()}}; // leaving the drawing page gives its memory back
function openArtStudio(){if(!acct)return;setTimeout(()=>{try{if(!ls.get('dg_zoomTip')){ls.set('dg_zoomTip','1');const w=document.createElement('div');w.className='aztip';w.innerHTML=`<b>🔍 ${esc(ui==='ar'?'تقدر تقرّب!':'You can zoom!')}</b><span>${esc(ui==='ar'?'حط إصبعين على المكان اللي تبيه وبعّدهم عن بعض. حرّك بإصبعين. اضغط ⤢ عشان ترجع للوحة كاملة.':'Put two fingers where you want and spread them apart. Slide two fingers to move. Tap ⤢ to see the whole painting again.')}</span><button type="button">${esc(ui==='ar'?'تمام':'Got it')}</button>`;$('abw').appendChild(w);w.querySelector('button').onclick=()=>w.remove();setTimeout(()=>w.remove(),9000)}}catch(e){}},400);$('card').hidden=true;if(tool==='bucket')tool='brush';artReset();$('anote').textContent='';syncTools();openPage('artPg');setTimeout(artLayout,30)}
$('cart').addEventListener('click',()=>{if(!acct||cardId!==me)return;if(artMode!=='avatar'&&window.DGX&&DGX.openExpress){DGX.openExpress();return}openArtStudio()});
$('asave').addEventListener('click',async()=>{
  artShapes.keep();
  if(artMode==='avatar')return;
  if(window.DGX&&DGX.exSaveAny){DGX.exSaveAny();return} // every painting goes to the Showroom now (no more folded papers)
  if(!aStrokes.length){$('anote').textContent=T('artEmpty');return}
  const t=document.createElement('canvas');t.width=t.height=480;const tc=t.getContext('2d');tc.drawImage(artBase,0,0,480,480);
  let img=t.toDataURL('image/jpeg',0.75);if(img.length>190000)img=t.toDataURL('image/jpeg',0.5);
  if(img.length>190000||!IMG_RE.test(img)){$('anote').textContent=T('artTooBig');return}
  $('asave').disabled=true;
  try{
    const s=await get(r('art/'+me));if(Object.keys(s.val()||{}).length>=ART_MAX){$('anote').textContent=T('artMax');return}
    await push(r('art/'+me),{img,at:serverTimestamp()});
    backPage();toast(T('artSaved'));openCard(me,acct.name);
  }catch(e){wErr(e);$('anote').textContent=connected?T('failed'):T('offline')}finally{$('asave').disabled=false}
});


/* ---------- invite pop-up: shows on any screen, Join goes straight in ---------- */
const invShown=new Set();let invPopCode=null;
function invitePop(){
  const t=now();
  const v=invites.find(x=>/^[A-Z]{4}$/.test(x.code)&&x.code!==code&&t-(x.at||0)<300000&&!invShown.has(x.code+(x.at||0))&&!myBlocks[x.from]);
  if(!v){if(invPopCode&&!invites.some(x=>x.code===invPopCode)){$('invPop').hidden=true;invPopCode=null}return}
  invShown.add(v.code+(v.at||0));invPopCode=v.code;
  const n=n15(v.fromName);$('ipav').style.background=avColor(v.from||n);$('ipav').textContent=([...n][0]||'?').toUpperCase();
  $('iptxt').textContent=n+' '+T('invitedYou')+' '+v.code;$('ipjoin').textContent=T('join');
  const p=$('invPop');p.hidden=false;p.classList.remove('in');void p.offsetWidth;p.classList.add('in');
  try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}
}
$('ipno').addEventListener('click',()=>{const c=invPopCode;$('invPop').hidden=true;invPopCode=null;if(c&&acct)remove(r('invites/'+acct.uid+'/'+c)).catch(()=>{})});
$('ipjoin').addEventListener('click',async()=>{
  const c=invPopCode;$('invPop').hidden=true;invPopCode=null;if(!c||!acct)return;
  remove(r('invites/'+acct.uid+'/'+c)).catch(()=>{});
  closePages();closeSheets();$('chatSheet').hidden=true;['confirmSheet','reportSheet','sugSheet','dmMenuSheet','artSheet','lvSheet'].forEach(id=>$(id).hidden=true);
  if(code&&code!==c)await leaveRoom();
  tryJoin(c);
});


/* ---------- end-of-turn recap: the drawing + word for ~5 s, with like / dislike ---------- */
let recap=null,likes={};
function captureRecap(n){
  recap=null;
  if(!n||!strokes.size||!M)return;
  try{compose();const c=document.createElement('canvas');c.width=c.height=400;c.getContext('2d').drawImage(offC,0,0,400,400);
    recap={n,img:c.toDataURL('image/jpeg',0.8)}}catch(e){recap=null}
}
function renderLikes(){
  if(!recap)return;const L0=likes[recap.n]||{};let up=0,dn=0;for(const k of Object.keys(L0)){if(L0[k]===1)up++;else if(L0[k]===-1)dn++}
  document.querySelectorAll('#overin [data-lc]').forEach(b=>b.textContent=b.dataset.lc==='1'?up:dn);
  document.querySelectorAll('#overin [data-like]').forEach(b=>b.setAttribute('aria-pressed',L0[me]===+b.dataset.like));
}
$('overin').addEventListener('click',e=>{
  const b=e.target.closest('[data-like]');if(!b||!recap||!code||(M&&M.last&&M.last.drawer===me))return;
  const v=+b.dataset.like,cur=(likes[recap.n]||{})[me];
  set(r(`${base()}/likes/${recap.n}/${me}`),cur===v?null:v).catch(wErr);
});


/* =====================================================================
   POSTS, DRAFTS, PROFILE PAGE, MUSEUM, NOTIFICATIONS
   posts/{pid}: a saved drawing (picture + word + likes). postStrokes/{pid}: strokes for the replay.
   drafts/{uid}/{pid}: drawings a player saved. lbArt/{week}/{pid}: likes this week.
   notifs/{uid}/{id}: likes and comments people gave you.
   ===================================================================== */
Object.assign(L.en,{bestDrawing:'Best drawing',yourLiked:'Your liked drawings',yourLikedNote:'Post one to the chat, or save it to your drafts.',postChat:'Post to chat',posted:'Posted ✓',saveDraft:'Save to drafts',savedDraft:'Saved ✓',
  sayNice:'Say something nice about {n}\'s masterpiece!',comment:'Comment',commentOn:'Comment on {n}\'s drawing',commentPh:'A short comment (60 letters)',replay:'Replay',noReplay:'No replay for this drawing.',
  like:'Like',liked:'Liked ✓',likesN:'likes',pinProfile:'Pin to profile',pinned:'Pinned ✓',drafts:'Drafts',noDrafts:'No drafts yet. After a game, save drawings that got likes.',
  myProfileT:'Profile',viewProfile:'View profile',totalLikes:'Total likes',museum:'Museum',museumSub:'The best drawings, liked by players',
  mFriends:'Friends',mWeek:'This week',mAll:'All time',mEmpty:'No drawings here yet.',mWeekNote:'Likes this week. Starts again every Sunday.',
  notifs:'Notifications',noNotifs:'Nothing new yet.',nLike:'liked your drawing',nComment:'commented on your drawing',nMsg:'sent you a message',nReq:'sent you a friend request',
  likesXp:'You got {n} new likes!',delPostQ:'Delete this drawing?'});
Object.assign(L.ar,{bestDrawing:'أفضل رسمة',yourLiked:'رسماتك اللي عجبتهم',yourLikedNote:'انشر وحدة في الدردشة، أو احفظها في مسوّداتك.',postChat:'انشر في الدردشة',posted:'انتشرت ✓',saveDraft:'احفظ في المسوّدات',savedDraft:'انحفظت ✓',
  sayNice:'قول شي حلو عن تحفة {n}!',comment:'تعليق',commentOn:'علّق على رسمة {n}',commentPh:'تعليق قصير (60 حرف)',replay:'إعادة الرسم',noReplay:'ما في إعادة لهذي الرسمة.',
  like:'إعجاب',liked:'أعجبتك ✓',likesN:'إعجاب',pinProfile:'ثبّتها في ملفي',pinned:'تثبّتت ✓',drafts:'المسوّدات',noDrafts:'ما عندك مسوّدات للحين. بعد اللعبة، احفظ الرسمات اللي عجبتهم.',
  myProfileT:'الملف',viewProfile:'عرض الملف',totalLikes:'مجموع الإعجابات',museum:'المتحف',museumSub:'أحلى الرسمات اللي عجبت اللاعبين',
  mFriends:'الأصدقاء',mWeek:'هذا الأسبوع',mAll:'كل الأوقات',mEmpty:'ما في رسمات هني للحين.',mWeekNote:'إعجابات هذا الأسبوع. تبدأ من جديد كل يوم أحد.',
  notifs:'التنبيهات',noNotifs:'ما في شي جديد.',nLike:'عجبته رسمتك',nComment:'علّق على رسمتك',nMsg:'أرسل لك رسالة',nReq:'أرسل لك طلب صداقة',
  likesXp:'جاتك {n} إعجابات جديدة!',delPostQ:'حذف هذي الرسمة؟'});
PAGES.push('profPg','musePg','notifPg');
const STICKERS=['🔥','😂','👏','😍'],DRAFT_MAX=20;
async function draftFull(){try{const s=await get(r('drafts/'+me));if(Object.keys(s.val()||{}).length>=(window.DGX&&DGX.showroomMax?DGX.showroomMax():DRAFT_MAX)){toast(T('draftMax'),true);return true}}catch(e){}return false}
const HEART='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/></svg>';
const okPid=k=>/^[-A-Za-z0-9_]{10,40}$/.test(k||'');
const postCache={},postSubs={};
const smallImg=(src,size,q)=>{const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(src,0,0,size,size);return c.toDataURL('image/jpeg',q)};

/* ---------- remember my drawings and every turn's picture during a game ---------- */
const myDraws={},turnPics={};
const _cap=captureRecap;
captureRecap=function(n){
  _cap(n);
  if(!recap||!M||!M.gid||!M.last||M.last.kind==='block')return;
  const l=M.last;(turnPics[M.gid]=turnPics[M.gid]||{})[n]={img:recap.img,word:l.word,drawer:l.drawer};
  if(l.drawer===me){
    const st=[...strokes.keys()].sort().map(k=>{const s=strokes.get(k);return (s.t==='f'||s.t==='g')?s:{t:'s',c:s.c,w:s.w,p:[s.p]}});
    (myDraws[M.gid]=myDraws[M.gid]||[]).push({n,word:String(l.word||'').slice(0,40),img:smallImg(offC,320,0.72),strokes:st,pid:'',posted:false,draft:false});
  }
};
const turnLikes=n=>{const o=likes[n]||{};return Object.values(o).filter(v=>v===1).length};

/* ---------- end screen: best drawing + my liked drawings ---------- */
function renderEndExtras(){
  if(!M||M.phase!=='end'||!M.gid){$('bestBox').hidden=true;$('myLiked').hidden=true;return}
  const P=turnPics[M.gid]||{};let best=null,bn=0;
  for(const n of Object.keys(P)){const c=turnLikes(n);if(c>bn){bn=c;best=P[n]}}
  $('bestBox').hidden=!best;
  if(best){$('bestimg').src=best.img;$('bestword').textContent=best.word;$('bestby').textContent=T('artBy')+' '+nameOf(best.drawer);$('bestn').textContent=bn+' '+T('likesN')}
  const mine=(myDraws[M.gid]||[]).filter(d=>turnLikes(d.n)>0);
  $('myLiked').hidden=!mine.length;
  const anyPosted=(myDraws[M.gid]||[]).some(d=>d.posted);
  $('mylist').innerHTML=mine.map(d=>`<div class="dcard"><span class="cat">${esc(d.word)}</span><img alt="" src="${d.img}"><span class="lk">${HEART} ${turnLikes(d.n)}</span>
    <button class="pri" data-dpost="${d.n}"${anyPosted?' disabled':''}>${esc(T(d.posted?'posted':'postChat'))}</button>
    <button data-ddraft="${d.n}"${d.draft?' disabled':''}>${esc(T(d.draft?'savedDraft':'saveDraft'))}</button></div>`).join('');
}
async function ensurePost(d){
  if(d.pid)return d.pid;
  const pid=push(r('posts')).key,lk=Math.min(10,turnLikes(d.n)),s=JSON.stringify(d.strokes);
  const u={[`posts/${pid}`]:{uid:me,name:acct.name,word:d.word||'?',img:d.img,at:serverTimestamp(),likes:lk}};
  if(s.length<=80000)u[`postStrokes/${pid}`]=s;
  if(lk>0)u[`lbArt/${weekId()}/${pid}`]=lk;
  await update(ref(db),u);d.pid=pid;return pid;
}
$('mylist').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||!M||!M.gid)return;
  const n=+(b.dataset.dpost||b.dataset.ddraft),d=(myDraws[M.gid]||[]).find(x=>x.n===n);if(!d)return;b.disabled=true;
  try{
    if(b.dataset.ddraft&&await draftFull()){b.disabled=false;return}
    const pid=await ensurePost(d);
    if(b.dataset.dpost){await push(r(base()+'/chat'),{uid:me,name:myName(),text:'',post:pid,at:serverTimestamp()});d.posted=true;$('chatSheet').hidden=false;renderChat.done=false;renderChat()}
    else{if(await draftFull()){b.disabled=false;return}await set(r(`drafts/${me}/${pid}`),serverTimestamp());d.draft=true}
  }catch(err){b.disabled=false;wErr(err)}
  renderEndExtras();
});

/* ---------- posts inside the room chat ---------- */
function watchPost(pid){
  if(!okPid(pid)||postSubs[pid])return;
  const off=onValue(r('posts/'+pid),s=>{postCache[pid]=s.val();renderChat();if(pvPid===pid)renderPv()},()=>{});
  postSubs[pid]=off;unsubs.push(()=>{off();delete postSubs[pid]});
}
function postMsgHTML(m){
  const pid=m.post;watchPost(pid);const p=postCache[pid];
  if(!p)return `<div class="msg postmsg"><small>${esc(n15(m.name))}</small>…</div>`;
  const mine=p.uid===me,cm=p.comments||{},rc=p.react||{};
  const counts=STICKERS.map(s=>[s,Object.values(rc).filter(x=>x===s).length]);
  return `<div class="msg postmsg${mine?' me':''}"><small>${esc(n15(p.name))}</small>
    <div class="pword">${esc(p.word)}</div>
    <img class="pimg" alt="" data-pv="${esc(pid)}" src="${IMG_RE.test(p.img||'')?p.img:''}">
    <div class="prow">${mine?`<span class="lk">${HEART} ${p.likes|0}</span>`:`<button class="lkb" data-plike="${esc(pid)}"${p.likers&&p.likers[me]?' disabled aria-pressed="true"':''}>${HEART} ${p.likes|0}</button>`}<button data-pvr="${esc(pid)}">${esc(T('replay'))}</button></div>
    <div class="reacts">${counts.map(([s,c])=>`<button data-react="${esc(pid)}" data-s="${s}" aria-pressed="${rc[me]===s}"${mine?' disabled':''}>${s}${c?' '+c:''}</button>`).join('')}</div>
    ${Object.keys(cm).length?`<div class="comments">${Object.values(cm).sort((a,b)=>(a.at||0)-(b.at||0)).map(c=>`<div><b>${esc(n15(c.name))}</b> ${esc(maskBad(c.text))}</div>`).join('')}</div>`:''}
    ${!mine&&!cm[me]?`<button class="pri cmbtn" data-cm="${esc(pid)}">${esc(T('comment'))}</button>`:''}</div>`;
}
let chatSeenKeys=null;
function notePosts(){
  const ks=new Set(chat.map(m=>m.key));
  if(chatSeenKeys){for(const m of chat)if(!chatSeenKeys.has(m.key)&&m.post&&m.uid!==me)nicePop(Tn('sayNice',n15(m.name)))}
  chatSeenKeys=ks;
}
function nicePop(t){const p=$('nicePop');p.textContent=t;p.hidden=false;p.classList.remove('go');void p.offsetWidth;p.classList.add('go');clearTimeout(nicePop.t);nicePop.t=setTimeout(()=>{p.hidden=true},2800)}
$('msgs').addEventListener('click',e=>{
  const b=e.target.closest('[data-react],[data-cm],[data-pv],[data-pvr],[data-plike]');if(!b||!acct)return;
  if(b.dataset.plike){b.disabled=true;likePost(b.dataset.plike);return}
  if(b.dataset.react){const pid=b.dataset.react,p=postCache[pid];if(!p||p.uid===me)return;const cur=(p.react||{})[me];set(r(`posts/${pid}/react/${me}`),cur===b.dataset.s?null:b.dataset.s).catch(wErr)}
  else if(b.dataset.cm)openComment(b.dataset.cm);
  else openPost(b.dataset.pv||b.dataset.pvr,!!b.dataset.pvr);
});
let cmPid=null;
function openComment(pid){const p=postCache[pid];if(!p)return;cmPid=pid;$('cmtitle').textContent=Tn('commentOn',n15(p.name));$('cminp').value='';$('cmnote').textContent='';$('cmSheet').hidden=false;setTimeout(()=>$('cminp').focus(),60)}
$('cmno').addEventListener('click',()=>{$('cmSheet').hidden=true});
$('cmform').addEventListener('submit',async e=>{
  e.preventDefault();const pid=cmPid,p=postCache[pid];if(!p)return;
  const v=$('cminp').value.trim().replace(/\s+/g,' ').slice(0,60);if(!v)return;
  if(LINK_RE.test(v)){$('cmnote').textContent=T('noLinks');return}
  try{const nk=push(r('notifs/'+p.uid)).key;
    await update(ref(db),{[`posts/${pid}/comments/${push(ref(db,'posts/'+pid+'/comments')).key}`]:{u:me,name:acct.name,text:v,at:serverTimestamp()},[`users/${me}/lastCm`]:serverTimestamp(),[`notifs/${p.uid}/${nk}`]:{type:'comment',from:me,fromName:acct.name,pid,word:p.word,text:maskBad(v),at:serverTimestamp()}});
    $('cmSheet').hidden=true}catch(err){$('cmnote').textContent=T('failed')}
});

/* ---------- post viewer: big picture, like once, replay, comments ---------- */
let pvPid=null,pvOff=null,rpRun=0;
async function openPost(pid,doReplay){if(window.DGX&&DGX.openPainting&&!doReplay)return DGX.openPainting(pid);
  if(!okPid(pid)||!db)return;pvPid=pid;rpRun++;
  if(!postCache[pid]){try{postCache[pid]=(await get(r('posts/'+pid))).val()}catch(e){}}
  if(!postCache[pid]){toast(T('notFound'),true);return}
  if(!postSubs[pid]&&!pvOff)pvOff=onValue(r('posts/'+pid),s=>{postCache[pid]=s.val();if(pvPid===pid)renderPv()},()=>{});
  $('pvcv').hidden=true;$('pvimg').hidden=false;renderPv();$('postSheet').hidden=false;
  if(doReplay)replayPost(pid);
}
function closePv(){$('postSheet').hidden=true;pvPid=null;rpRun++;if(pvOff){pvOff();pvOff=null}}
function renderPv(){
  const p=postCache[pvPid];if(!p){closePv();return}
  const mine=p.uid===me,lk=!!(p.likers&&p.likers[me]);
  $('pvword').textContent=p.word;$('pvimg').src=IMG_RE.test(p.img||'')?p.img:'';
  $('pvby').textContent=T('artBy')+' '+n15(p.name);$('pvby').dataset.card=p.uid;$('pvby').dataset.n=n15(p.name);
  $('pvlikes').innerHTML=HEART+' '+(p.likes|0)+' '+esc(T('likesN'));
  $('pvlike').hidden=mine;$('pvlike').disabled=lk;$('pvlike').textContent=T(lk?'liked':'like');
  $('pvown').hidden=!mine;$('pvdel').hidden=!(mine||isAdmin);$('pvrep').hidden=mine;
  const rc=p.react||{};$('pvreacts').innerHTML=STICKERS.map(s=>{const c=Object.values(rc).filter(x=>x===s).length;return c?`<span>${s} ${c}</span>`:''}).join('');
  const cm=Object.values(p.comments||{}).sort((a,b)=>(a.at||0)-(b.at||0));
  $('pvcomments').innerHTML=cm.map(c=>`<div><b>${esc(n15(c.name))}</b> ${esc(maskBad(c.text))}</div>`).join('');
}
async function likePost(pid){
  const p=postCache[pid];if(!p||!acct||p.uid===me||(p.likers&&p.likers[me]))return;
  $('pvlike').disabled=true;
  try{const nk=push(r('notifs/'+p.uid)).key;
    await update(ref(db),{[`posts/${pid}/likers/${me}`]:true,[`posts/${pid}/likes`]:increment(1),[`lbArt/${weekId()}/${pid}`]:increment(1),[`users/${p.uid}/stats/likes`]:increment(1),
      [`notifs/${p.uid}/${nk}`]:{type:'like',from:me,fromName:acct.name,pid,word:p.word,at:serverTimestamp()}});
    musePatch(pid);
  }catch(e){$('pvlike').disabled=false;wErr(e)}
}
$('pvlike').addEventListener('click',()=>likePost(pvPid));
$('pvreplay').addEventListener('click',()=>replayPost(pvPid));
$('pvclose').addEventListener('click',closePv);
$('pvrep').addEventListener('click',()=>{const pid=pvPid,p=postCache[pid];if(!p)return;closePv();openReport(p.uid,p.name,null,null,pid)});
$('pvdraft').addEventListener('click',async()=>{const pid=pvPid;if(pid&&!(await draftFull()))set(r(`drafts/${me}/${pid}`),serverTimestamp()).then(()=>{$('pvdraft').textContent=T('savedDraft');if(!$('profPg').hidden)loadProfile(profId)}).catch(wErr)});
$('pvpin').addEventListener('click',async()=>{
  const p=postCache[pvPid];if(!p||p.uid!==me)return;
  try{const s=await get(r('art/'+me));if(Object.keys(s.val()||{}).length>=ART_MAX){toast(T('artMax'),true);return}
    await push(r('art/'+me),{img:p.img,at:serverTimestamp()});$('pvpin').textContent=T('pinned');if(!$('profPg').hidden)loadProfile(profId)}catch(e){wErr(e)}
});
$('pvdel').addEventListener('click',()=>{const pid=pvPid,p=postCache[pid];if(!p)return;closePv();
  ask(T('delPostQ'),T('del'),async()=>{try{const u={[`posts/${pid}`]:null};if(p.uid===me){u[`postStrokes/${pid}`]=null;u[`drafts/${me}/${pid}`]=null}await update(ref(db),u);if(!$('profPg').hidden)loadProfile(profId);if(!$('musePg').hidden)loadMuseum()}catch(e){wErr(e)}})});
async function replayPost(pid){
  const run=++rpRun;let st=[];
  try{st=JSON.parse((await get(r('postStrokes/'+pid))).val()||'[]')}catch(e){st=[]}
  if(run!==rpRun)return;
  st=Array.isArray(st)?st.map(cleanStroke):[];if(!st.length){toast(T('noReplay'),true);return}
  const img=$('pvimg'),cv=$('pvcv'),sz=Math.round(img.getBoundingClientRect().width)||300,d=Math.min(devicePixelRatio||1,2.5);
  cv.style.width=cv.style.height=sz+'px';cv.width=cv.height=Math.round(sz*d);const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
  img.hidden=true;cv.hidden=false;
  const rp=new Picture(OFF,OFF,1),off=rp.c;rp.render([]);
  const total=st.reduce((a,s)=>a+((s.t==='f'||s.t==='g')?6:Math.max(1,s.p.length/2)),0),per=Math.max(1,Math.ceil(total/(4000/16)));
  let i=0,j=0;
  (function step(){
    if(run!==rpRun){rp.free();return}
    let budget=per;
    while(budget>0&&i<st.length){const s=st[i];
      if(s.t==='f'||s.t==='g'){i++;rp.render(st.slice(0,i));budget-=6;continue}
      const n=s.p.length/2;j=Math.min(n,j+budget);budget-=n;if(j>=n){i++;rp.render(st.slice(0,i));j=0}else break}
    c.drawImage(off,0,0,sz,sz);
    if(i<st.length&&j>0){const s=st[i];paintStroke(c,{...s,p:s.p.slice(0,j*2)},sz/1000)}
    if(i<st.length)requestAnimationFrame(step);else rp.free();
  })();
}

/* ---------- profile page (mine or anyone's) ---------- */
let profId=null;
function openProfile(id,n){if(!acct||!okId(id))return;if(window.DGX&&DGX.openProfile){$('card').hidden=true;return DGX.openProfile(id,n)}profId=id;$('card').hidden=true;$('prname').textContent=n15(n||'?');openPage('profPg');loadProfile(id)}
async function loadProfile(id){
  const mine=id===me;$('prart').hidden=!mine;
  $('prav').style.background=avColor(id);
  try{
    const [us,ps,ds,as]=await Promise.all([get(r('users/'+id)),get(query(r('posts'),orderByChild('uid'),equalTo(id))),get(r('drafts/'+id)),get(r('art/'+id))]);
    if(profId!==id)return;
    const v=us.val()||{},name=n15(v.name||$('prname').textContent),xp=+v.xp||0,l=levelOf(xp);
    $('prname').textContent=name;$('prav').textContent=([...name][0]||'?').toUpperCase();
    $('prlvl').textContent=lvLabel(xp);$('prdesc').textContent=descOf(l);
    const P=ps.val()||{};for(const k of Object.keys(P))postCache[k]=P[k];
    $('prlikes').innerHTML=HEART+' '+Object.values(P).reduce((a,p)=>a+(p&&p.likes|0),0)+' · '+esc(T('totalLikes'));
    const A=as.val()||{},ak=Object.keys(A).filter(k=>IMG_RE.test(A[k].img||'')).sort((a,b)=>(A[a].at||0)-(A[b].at||0)).slice(0,ART_MAX);
    artCache={};artOf=id;cardName=name;for(const k of ak)artCache[k]=A[k].img;
    $('prpapers').innerHTML=ak.map((k,i)=>`<button class="paper" data-art="${esc(k)}" style="--r:${[-6,4,-2,7,-4][i]}deg"><i style="background-image:url(${artCache[k]})"></i></button>`).join('');
    $('prpapersBox').hidden=!ak.length&&!mine;$('prart').disabled=ak.length>=ART_MAX;
    const D=Object.keys(ds.val()||{}).filter(okPid);
    for(const k of D)if(!postCache[k]){try{postCache[k]=(await get(r('posts/'+k))).val()}catch(e){}}
    if(profId!==id)return;
    const dl=D.filter(k=>postCache[k]).sort((a,b)=>(ds.val()[b]||0)-(ds.val()[a]||0));
    $('prdrafts').innerHTML=dl.map(tileHTML).join('');$('prdempty').textContent=dl.length?'':T('noDrafts');
  }catch(e){console.warn(e)}
}
$('prpapers').addEventListener('click',e=>{const b=e.target.closest('[data-art]');if(!b)return;
  artView={uid:artOf,k:b.dataset.art,name:cardName};$('artimg').src=artCache[artView.k];$('artcap').textContent=T('artBy')+' '+cardName;
  $('artdel').hidden=!(artOf===me||isAdmin);$('artrep').hidden=artOf===me;$('artSheet').hidden=false});
$('prart').addEventListener('click',()=>{cardId=me;$('cart').click()});
$('meAv').addEventListener('click',()=>{if(ready())openProfile(me,acct.name)});
$('cprof').addEventListener('click',()=>openProfile(cardId,cardName));
let tileHTML=pid=>{const p=postCache[pid];if(!p)return '';return `<button class="tile2" data-pv="${esc(pid)}"><img alt="" src="${IMG_RE.test(p.img||'')?p.img:''}"><span class="tw">${esc(p.word)}</span><span class="tb"><b>${esc(n15(p.name))}</b><span class="lk">${HEART} <span data-lkc="${esc(pid)}">${p.likes|0}</span></span></span></button>`};
document.addEventListener('click',e=>{const b=e.target.closest('.tile2[data-pv]');if(b)openPost(b.dataset.pv)});

/* ---------- museum ---------- */
let museTab='wk';
$('museBtn').addEventListener('click',()=>{if(!ready())return;if(window.DGX&&DGX.openMuseum)return DGX.openMuseum();openPage('musePg');loadMuseum()});
$('museTabs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;museTab=b.dataset.m;loadMuseum()});
async function loadMuseum(){
  const tab=museTab;$('museTabs').querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===tab));
  $('musenote').textContent=tab==='wk'?T('mWeekNote'):'';$('musegrid').innerHTML=`<p class="note">${esc(T('connecting'))}</p>`;
  try{
    let ids=[];
    if(tab==='all'){const s=await get(query(r('posts'),orderByChild('likes'),limitToLast(30)));s.forEach(c=>{postCache[c.key]=c.val();if((c.val()||{}).likes>0)ids.push(c.key)});ids.sort((a,b)=>(postCache[b].likes|0)-(postCache[a].likes|0))}
    else if(tab==='wk'){const s=await get(query(r('lbArt/'+weekId()),orderByValue(),limitToLast(30)));const w={};s.forEach(c=>{if(okPid(c.key))w[c.key]=c.val()|0});
      ids=Object.keys(w).sort((a,b)=>w[b]-w[a]);await Promise.all(ids.map(async k=>{if(!postCache[k]){try{postCache[k]=(await get(r('posts/'+k))).val()}catch(e){}}}));ids=ids.filter(k=>postCache[k])}
    else{const fr=Object.keys(friends).filter(okId);
      const all=await Promise.all(fr.map(f=>get(query(r('posts'),orderByChild('uid'),equalTo(f))).then(s=>{const o=[];s.forEach(c=>{postCache[c.key]=c.val();if((c.val()||{}).likes>0)o.push(c.key)});return o.sort((a,b)=>(postCache[b].likes|0)-(postCache[a].likes|0)).slice(0,3)}).catch(()=>[])));
      ids=all.flat().sort((a,b)=>(postCache[b].likes|0)-(postCache[a].likes|0))}
    if(tab!==museTab)return;
    $('musegrid').innerHTML=ids.map(tileHTML).join('')||`<p class="note">${esc(T('mEmpty'))}</p>`;
  }catch(e){wErr(e)}
}
function musePatch(pid){document.querySelectorAll(`[data-lkc="${CSS.escape(pid)}"]`).forEach(x=>x.textContent=(postCache[pid]||{}).likes|0)}

/* ---------- notifications ---------- */
let notifs={},notifUnsub=null;
function watchNotifs(){
  if(notifUnsub){notifUnsub();notifUnsub=null}notifs={};
  if(!db||!acct)return;const u=acct.uid;
  notifUnsub=onValue(query(r('notifs/'+u),limitToLast(60)),s=>{const v=s.val()||{},old=notifs;notifs=v;
    if((Object.keys(old).length||notifs._loaded)&&!(window.DGX&&DGX.notifOn&&!DGX.notifOn()))for(const k of Object.keys(v))if(!old[k]&&v[k]&&v[k].type)toast((v[k].from===u&&v[k].type!=='chal'?'':n15(v[k].fromName)+' ')+(window.DGX&&DGX.notifText?DGX.notifText(v[k]):T(v[k].type==='like'?'nLike':v[k].type==='sale'?'nSale':'nComment')));
    notifs._loaded=1;renderBell();if(!$('notifPg').hidden)renderNotifs()},()=>{});
}
const seenAt=()=>+ls.get('dg_nseen_'+(acct&&acct.uid))||0;
function renderBell(){
  if(!acct)return;const t=seenAt();
  const n=Object.entries(notifs).filter(([k,x])=>k!=='_loaded'&&x&&x.at>t&&!myBlocks[x.from]).length
    +(window.DGX?0:Object.values(chats).reduce((a,x)=>a+(x&&!myBlocks[x.with]&&x.unread?1:0),0)) // 2.0: chats have their own badge on Friends & chat; the Alerts page doesn't list them
    +(window.DGX?0:Object.keys(freqs).filter(id=>!myBlocks[id]&&!friends[id]).length);
  document.querySelectorAll('[data-bell] .dotn').forEach(d=>{d.hidden=!n;d.textContent=n>9?'9+':n});
}
function renderNotifs(){
  const t=seenAt(),items=[];
  for(const [k,x] of Object.entries(notifs))if(k!=='_loaded'&&x&&x.type&&!myBlocks[x.from])items.push({at:x.at||0,html:`<li class="tap${x.at>t?' new':''}" data-nk="${esc(k)}" data-npost="${esc(x.pid||'')}">${avFor(x.from,x.fromName)}<span class="nm"><b>${esc(n15(x.fromName))}</b> ${esc((window.DGX&&DGX.notifText?DGX.notifText(x):T(x.type==='like'?'nLike':x.type==='sale'?'nSale':'nComment')))}<small>${esc(x.word||'')}${x.text?' · '+esc(x.text):''}</small></span><span class="tm">${esc(fmtTime(x.at))}</span></li>`});
  for(const [c,x] of Object.entries(chats))if(x&&okId(x.with)&&x.unread&&!myBlocks[x.with])items.push({at:x.at||0,html:`<li class="tap new" data-dm="${esc(x.with)}" data-n="${esc(n15(x.name))}">${avFor(x.with,x.name)}<span class="nm"><b>${esc(n15(x.name))}</b> ${esc(T('nMsg'))}<small>${esc(maskBad(x.last||''))}</small></span><span class="cnt">${x.unread>9?'9+':x.unread}</span></li>`});
  if(!window.DGX)for(const id of Object.keys(freqs))if(okId(id)&&!myBlocks[id]&&!friends[id])items.push({at:freqs[id].at||0,html:`<li class="tap new" data-nreq="${esc(id)}" data-n="${esc(n15(freqs[id].name))}">${avFor(id,freqs[id].name)}<span class="nm"><b>${esc(n15(freqs[id].name))}</b> ${esc(T('nReq'))}</span><span class="tm">${esc(fmtTime(freqs[id].at))}</span></li>`});
  items.sort((a,b)=>b.at-a.at);
  $('nlist').innerHTML=items.map(x=>x.html).join('');$('nempty').textContent=items.length?'':T('noNotifs');
}
document.querySelectorAll('[data-bell]').forEach(b=>b.addEventListener('click',()=>{if(!ready())return;if(window.DGX&&DGX.openAlerts){DGX.openAlerts();return} // 2.0 Alerts page
  renderNotifs();openPage('notifPg');ls.set('dg_nseen_'+acct.uid,String(now()));renderBell()}));
$('nlist').addEventListener('click',e=>{
  const li=e.target.closest('li');if(!li)return;
  const closeN=()=>{$('notifPg').hidden=true}; // the notifications page closes when you go somewhere from it
  if(li.dataset.nk&&window.DGX&&DGX.notifOpen&&DGX.notifOpen(notifs[li.dataset.nk])){closeN();return}
  if(li.dataset.npost){closeN();openPost(li.dataset.npost)}
  else if(li.dataset.dm){closeN();openDm(li.dataset.dm,li.dataset.n)}
  else if(li.dataset.nreq){closeN();if(okId(li.dataset.nreq)&&window.DGX&&DGX.openProfile)DGX.openProfile(li.dataset.nreq,li.dataset.n);else{renderFriends();openPage('friendsPg')}}
});

/* ---------- likes give the artist a little XP (5 per like, collected when they log in) ---------- */
async function claimLikeXp(){
  if(!db||!acct)return;
  try{const [l,c,x]=await Promise.all([get(r(`users/${me}/stats/likes`)),get(r(`users/${me}/likesClaimed`)),get(r(`users/${me}/xp`))]);
    const have=+l.val()||0,done=+c.val()||0,d=Math.min(have-done,200);if(d<=0)return;
    const oldXp=+x.val()||0,newXp=oldXp+Math.min(1000,d*5);
    const lc=Math.min(60,d*((window.DGX&&DGX.E)?DGX.E('likeCoins'):2)),co=+(await get(r(`users/${me}/coins`))).val()||0; // likes also give coins (max 60 at once)
    const u={[`users/${me}/xp`]:newXp,[`users/${me}/xpAt`]:serverTimestamp(),[`users/${me}/likesClaimed`]:done+d};
    if(lc>0&&!isAdmin){u[`users/${me}/coins`]=co+lc;u[`users/${me}/coinsAt`]=serverTimestamp()}
    await update(ref(db),u);
    toast(Tn('likesXp',d)+' +'+Math.min(1000,d*5)+' XP'+(lc>0&&!isAdmin?' · 🪙'+lc:''));
    if(levelOf(newXp)>levelOf(oldXp))setTimeout(()=>showLevelPop('up',newXp,oldXp),1500);
  }catch(e){console.warn('likes xp',e)}
}


/* first time someone draws: a tiny hint that points at the word */
function blockHint(){
  if(!amDrawer()||!live()||M.turn.choosing||!M.turn.wk||M.turn.voted||ls.get('dg_bhint'))return;
  ls.set('dg_bhint','1');const h=$('bhint');h.textContent=T('blockHint');h.hidden=false;h.classList.remove('go');void h.offsetWidth;h.classList.add('go');
  setTimeout(()=>{h.hidden=true},3200);
}


/* =====================================================================
   UPDATE 10: avatars, frames, banners, bio, coins, shop, banner market,
   full profile page, recap 2.0, turn reactions, language picker, Safari fix
   ===================================================================== */
Object.assign(L.en,{editProfile:'Edit profile',avatar:'Avatar',drawAvatar:'Draw my avatar',frame:'Frame',banner:'Banner',bio:'Bio',bioPh:'A short line about you (80 letters)',save:'Save',saved:'Saved ✓',
  gamesS:'Games',winsS:'Wins',likesS:'Likes',coins:'Coins',unlockAt:'Level {n}',buyFor:'Buy for {n} coins',notEnough:'Not enough coins.',bought:'Bought ✓',
  useBanner:'Use as banner',myPaintings:'My paintings',myBanners:'Bought banners',bannerBy:'by {n}',sellBanner:'Sell as banner',stopSelling:'Stop selling',priceQ:'Price in coins (10–500)',
  forSale:'For sale',buyBanner:'Buy banner for {n} coins',buyQ:'Buy this drawing as your banner for {n} coins?',ownBanner:'You own this ✓',youSold:'Your drawing sold! +{n} coins',
  dailyBonus:'Daily bonus! +{n} coins',coinsEarned:'+{n} coins',skip:'Skip',waitOthers:'Waiting for others…',likedBy:'Liked by',dislikedBy:'Disliked by',pickLang:'Choose your language',
  aboutAvatar:'Draw your own, or pick one.',shopNote:'Locked items open at a level, or buy them with coins.',kick:'Remove from room',bioBad:'Please remove the bad words.'});
Object.assign(L.ar,{editProfile:'تعديل الملف',avatar:'الصورة',drawAvatar:'ارسم صورتك',frame:'الإطار',banner:'الغلاف',bio:'نبذة',bioPh:'سطر قصير عنك (80 حرف)',save:'حفظ',saved:'انحفظ ✓',
  gamesS:'ألعاب',winsS:'فوز',likesS:'إعجابات',coins:'عملات',unlockAt:'مستوى {n}',buyFor:'اشتري بـ {n} عملة',notEnough:'عملاتك ما تكفي.',bought:'اشتريته ✓',
  useBanner:'استخدمه غلاف',myPaintings:'لوحاتي',myBanners:'أغلفة اشتريتها',bannerBy:'رسم {n}',sellBanner:'بيعها كغلاف',stopSelling:'وقّف البيع',priceQ:'السعر بالعملات (10–500)',
  forSale:'للبيع',buyBanner:'اشتري الغلاف بـ {n} عملة',buyQ:'تشتري هذي الرسمة كغلاف لك بـ {n} عملة؟',ownBanner:'عندك هذا ✓',youSold:'انباعت رسمتك! +{n} عملة',
  dailyBonus:'هدية اليوم! +{n} عملة',coinsEarned:'+{n} عملة',skip:'تخطي',waitOthers:'ننتظر الباقين…',likedBy:'عجبت',dislikedBy:'ما عجبت',pickLang:'اختار لغتك',
  aboutAvatar:'ارسم صورتك، أو اختار وحدة.',shopNote:'الأشياء المقفلة تنفتح عند مستوى، أو اشتريها بالعملات.',kick:'إخراج من الغرفة',bioBad:'احذف الكلمات غير اللائقة.'});
PAGES.push('editPg');

/* ---------- catalog: avatars, frames, banners ---------- */
const AVATARS=[['fox','🦊','#ff8b1f'],['frog','🐸','#2fbf71'],['panda','🐼','#5c6170'],['monkey','🐵','#9a6b3f'],['lion','🦁','#ffb300'],['octo','🐙','#e8457a'],['penguin','🐧','#2f5bff'],['unicorn','🦄','#a35ce0'],
  ['cat','🐱','#ff7a59'],['dog','🐶','#c08a5b'],['tiger','🐯','#ff9a1f'],['koala','🐨','#7d8597'],['alien','👽','#20b2aa'],['robot','🤖','#4a6cf7'],['ghost','👻','#8e9aaf'],['camel','🐪','#c9a227']];
const FRAMES=[{id:'none'},{id:'bronze',lv:10},{id:'silver',lv:30},{id:'gold',lv:60},{id:'rainbow',lv:100},{id:'neon',price:150},{id:'fire',price:250},{id:'stars',price:400},{id:'ice',price:300}];
const BANNERS=[{id:'sky',css:'linear-gradient(160deg,#5b8cff,#2f5bff)'},{id:'sunset',css:'linear-gradient(160deg,#ffb347,#ff5e62)'},{id:'mint',css:'linear-gradient(160deg,#8ef0c1,#1fbf8f)'},
  {id:'night',css:'radial-gradient(circle at 70% 25%,#ffe680 0 6%,transparent 7%),linear-gradient(180deg,#141b3d,#3a2a6e)',lv:10},
  {id:'desert',css:'radial-gradient(circle at 25% 30%,#fff3b0 0 10%,transparent 11%),linear-gradient(180deg,#ffd59a 0 60%,#e0a458 60%)',lv:20},
  {id:'sea',css:'repeating-linear-gradient(170deg,#3fa7ff 0 18px,#2e8fe6 18px 36px)',lv:40},
  {id:'dots',css:'radial-gradient(#ffffff55 2px,transparent 2.5px) 0 0/18px 18px,linear-gradient(160deg,#ff6fb5,#a35ce0)',price:120},
  {id:'stripes',css:'repeating-linear-gradient(45deg,#16171b 0 14px,#ffcc00 14px 28px)',price:180},
  {id:'galaxy',css:'radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 75% 60%,#fff 0 1px,transparent 2px),radial-gradient(circle at 50% 15%,#fff 0 1.5px,transparent 2.5px),linear-gradient(160deg,#0b0f2e,#5a189a,#ff006e)',price:350},
  {id:'gold',css:'linear-gradient(135deg,#bf953f,#fcf6ba,#b38728,#fbf5b7,#aa771c)',lv:100}];
const COIN='<span class="coin" aria-hidden="true"></span>';
let myCoins=0,myOwned={},myProf={},myStats={};
const ownedItem=(kind,it)=>!it.lv&&!it.price||(it.lv&&levelOf(myXp)>=it.lv)||!!myOwned[kind+'_'+it.id];

/* ---------- avatars everywhere: avatars/{uid} = {a:'p:fox' or a picture, f:'gold'} ---------- */
const avCache={},avWait={},avAt={};
function avLoad(id){
  // other players' avatars are re-checked every 2 minutes, so a new avatar shows without a refresh
  if(id in avCache&&(id===me||Date.now()-(avAt[id]||0)<120000))return Promise.resolve(avCache[id]);
  if(avWait[id])return avWait[id];
  const ask=get(r('avatars/'+id)).then(s=>{avCache[id]=s.val()||null;avAt[id]=Date.now();avKeep();return avCache[id]});
  // no answer in 6 seconds (weak internet, phone just woke up): stop waiting and ask again. A late answer is still used.
  let late=false;const wait=new Promise((_,no)=>setTimeout(()=>{late=true;no(new Error('slow'))},6000));
  ask.then(()=>{if(late)avRefresh(id,true)},()=>{});
  return avWait[id]=Promise.race([ask,wait]).then(v=>{delete avWait[id];return v}).catch(()=>{delete avWait[id];setTimeout(()=>avRefresh(id,true),3000);return id in avCache?avCache[id]:AVFAIL}); // a failed load is tried again; it used to leave the letter until the page was opened again
}
const AVFAIL={};
// avatars seen before are kept on the phone, so they show at once next time
let avKT=0;function avKeep(){clearTimeout(avKT);avKT=setTimeout(()=>{try{const o={};let n=0;for(const [k,v] of Object.entries(avCache).sort((a,b)=>(avAt[b[0]]||0)-(avAt[a[0]]||0))){const j=JSON.stringify(v||0).length;if(!v||j>60000||n+j>900000)continue;o[k]=v;n+=j}localStorage.setItem('eya_av',JSON.stringify(o))}catch(e){}},1500)}
try{const o=JSON.parse(localStorage.getItem('eya_av')||'{}');for(const k in o)if(okId(k)&&o[k]&&typeof o[k]==='object'){avCache[k]=o[k];avAt[k]=0}}catch(e){}
const avSig=v=>v?String(v.a||'').length+':'+String(v.a||'').slice(-40)+'|'+(v.f||''):'0';
function avPaint(el,v){
  if(v===AVFAIL)return;
  if(v&&typeof v.a==='string'&&/^[dp]:/.test(v.a)&&!(window.DGX&&DGX.avatarImg)){el.removeAttribute('data-avd');setTimeout(hydrate,150);return} // the drawn avatars aren't loaded yet: wait for them instead of keeping the letter
  const sg=avSig(v);if(el.dataset.avs===sg&&(!v||(/url\(/.test(el.style.backgroundImage)&&!el.textContent.trim())||el.classList.contains('emo'))){el.dataset.avd='1';return} // already right: don't blink
  el.dataset.avs=sg;
  el.dataset.avd='1';el.style.backgroundImage='';
  [...el.classList].filter(c=>c.startsWith('fr-')).forEach(c=>el.classList.remove(c));
  if(!v)return;
  // old emoji avatars (before the Major update) now show the closest new drawn avatar
  const OLDAV={fox:'a_fox',frog:'a_frog',panda:'a_panda',monkey:'a_bear',lion:'a_golden_falcon',octo:'f_crying_onion',penguin:'a_falcon',unicorn:'a_bunny',cat:'a_cat',dog:'a_bear',tiger:'a_cat',koala:'a_bunny',alien:'f_sleepy_cloud',robot:'f_grumpy_eraser',ghost:'f_sleepy_cloud',camel:'a_camel'};
  if(typeof v.a==='string'&&v.a.startsWith('p:')&&OLDAV[v.a.slice(2)]&&window.DGX&&DGX.avatarImg&&DGX.avatarImg(OLDAV[v.a.slice(2)]))v={...v,a:'d:'+OLDAV[v.a.slice(2)]};
  if(typeof v.a==='string'&&v.a.startsWith('d:')&&window.DGX&&DGX.avatarImg){const u=DGX.avatarImg(v.a.slice(2));if(u){el.textContent='';el.style.background='#fff';el.style.backgroundImage=u;el.style.backgroundSize='cover'}}
  else if(typeof v.a==='string'&&v.a.startsWith('p:')){const p=AVATARS.find(x=>x[0]===v.a.slice(2));if(p){el.textContent=p[1];el.style.background=p[2];el.classList.add('emo')}}
  else if(typeof v.a==='string'&&IMG_RE.test(v.a)){el.textContent='';el.style.background='#fff';el.style.backgroundImage=`url(${v.a})`;el.style.backgroundSize='cover'}
  if(v.f&&FRAMES.some(f=>f.id===v.f&&f.id!=='none'))el.classList.add('fr-'+v.f);
}
let hyT=0;
function hydrate(){if(hyT)return;hyT=setTimeout(()=>{hyT=0;document.querySelectorAll('.av[data-avu]:not([data-avd])').forEach(el=>{const id=el.dataset.avu;if(!okId(id))return;el.dataset.avd='0';avLoad(id).then(v=>{avPaint(el,v)})});},30)}
// new avatars on the page are painted right away from what we already know (no letter flashing first), then checked
new MutationObserver(ms=>{let any=false;for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const L=n.matches('.av[data-avu]')?[n]:n.querySelectorAll('.av[data-avu]');for(const el of L){any=true;const id=el.dataset.avu;if(el.dataset.avd||!avCache[id])continue;avPaint(el,avCache[id]);if(el.dataset.avd&&!(id===me||Date.now()-(avAt[id]||0)<120000))el.removeAttribute('data-avd')}}
  if(any)hydrate()}).observe(document.body,{childList:true,subtree:true});
// anyone on the screen who still shows a letter is checked again now and then, and at once when the internet comes back
const avLetters=min=>{const t=Date.now(),seen=new Set();document.querySelectorAll('.av[data-avu]').forEach(el=>{const id=el.dataset.avu;if(seen.has(id)||!okId(id)||avWait[id]||!el.offsetParent||!el.textContent.trim()||el.classList.contains('emo')||t-(avAt[id]||0)<min)return;seen.add(id);if(id!==me)avAt[id]=0;else if(!avCache[id])delete avCache[id];avRefresh(id,true)})};
setInterval(()=>{if(!document.hidden&&me)avLetters(20000)},10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me)setTimeout(()=>avLetters(0),1500)});
const avTag=(id,n,cls)=>`<span class="av${cls?' '+cls:''}" data-avu="${esc(id)}" style="background:${avColor(id)}">${initial(n)}</span>`;
function avRefresh(id,keep){if(!keep)delete avCache[id];avKeep();document.querySelectorAll(`.av[data-avu="${CSS.escape(id)}"]`).forEach(el=>{el.removeAttribute('data-avd')});hydrate()}

/* title badge: a little chip with the level, coloured by title tier */
const tierOf=l=>Math.min(10,Math.floor((l||1)/10));
const tBadge=l=>{l=Math.max(1,l|0);return `<span class="tbadge t${tierOf(l)}" title="${esc(titleOf(l))}">${l}</span>`};

/* ---------- full profile page (replaces the small card everywhere) ---------- */
let prRoomActs=false;
openCard=function(id,n){if(!id)return;openProfile(id,n)};
const _openProfile=openProfile;
openProfile=function(id,n){
  if(!acct||!okId(id))return;
  if(window.DGX&&DGX.openProfile){$('card').hidden=true;return DGX.openProfile(id,n)} // always the new profile page
  cardId=id;cardName=n15((players[id]&&players[id].name)||n||(friends[id]&&friends[id].name)||'?');
  profId=id;$('prname').textContent=cardName;$('prav').setAttribute('data-avu',id);$('prav').removeAttribute('data-avd');$('prav').textContent=initial(cardName);$('prav').style.background=avColor(id);
  $('prbanner').style.background='var(--panel)';$('prbanner').style.backgroundImage='';$('prcredit').hidden=true;$('prbio').textContent='';$('prstats').innerHTML='';
  if(id!==me&&!friends[id]&&!freqs[id])get(r(`friendReq/${id}/${me}`)).then(s=>{if(s.exists())sentReq.add(id);renderPrActs()}).catch(()=>{});
  renderPrActs();openPage('profPg');loadProfile(id);hydrate();
};
function renderPrActs(){
  const id=profId;if(!id)return;const mine=id===me,bl=!!myBlocks[id];
  $('practs').hidden=mine;$('prown').hidden=!mine;
  const fb=$('pfriend');fb.textContent=T(friends[id]?'removeFriend':freqs[id]?'acceptReq':sentReq.has(id)?'reqSent':'addFriend');
  fb.className=friends[id]?'':'pri';fb.disabled=bl||(!friends[id]&&!freqs[id]&&sentReq.has(id));
  $('pmsg').disabled=bl;$('pblock').textContent=T(bl?'unblock':'blockUser');
  $('pkick').hidden=!(code&&isHost()&&id!==me&&players[id]);
}
const _renderCardBtns=renderCardBtns;renderCardBtns=function(){_renderCardBtns();if(!$('profPg').hidden)renderPrActs()};
$('pfriend').addEventListener('click',()=>{cardId=profId;$('cfriend').click()});
$('pmsg').addEventListener('click',()=>{const id=profId,n=cardName;openDm(id,n)});
$('pblock').addEventListener('click',()=>{cardId=profId;$('cblock').click()});
$('preport').addEventListener('click',()=>{openReport(profId,cardName,null)});
$('pkick').addEventListener('click',()=>{cardId=profId;backPage();$('kickBtn').click()});
const _loadProfile=loadProfile;
loadProfile=async function(id){
  await _loadProfile(id);if(profId!==id)return;
  try{
    const [us,av]=await Promise.all([get(r('users/'+id)),avLoad(id)]);if(profId!==id)return;
    const v=us.val()||{},pf=v.prof||{},st=v.stats||{},l=levelOf(v.xp);
    $('prbadge').innerHTML=tBadge(l);$('prbio').textContent=pf.bio?maskBad(pf.bio):'';
    $('prstats').innerHTML=`<div><b>${st.games|0}</b><span>${esc(T('gamesS'))}</span></div><div><b>${st.wins|0}</b><span>${esc(T('winsS'))}</span></div><div><b id="prlk">–</b><span>${esc(T('likesS'))}</span></div>`;
    const lk=$('prlikes').textContent.match(/\d+/);$('prlk').textContent=lk?lk[0]:'0';
    await paintBanner($('prbanner'),$('prcredit'),pf.bn);
    avPaint($('prav'),av);
  }catch(e){console.warn(e)}
};
async function paintBanner(el,cr,bn){
  el.style.backgroundImage='';el.style.background='var(--blue2)';cr.hidden=true;
  if(!bn)return;
  if(bn.t==='d'&&window.DGX&&DGX.bannerCss){const u=DGX.bannerCss(bn.id);if(u){el.style.background='#fff';el.style.backgroundImage=u;el.style.backgroundSize='cover';el.style.backgroundPosition='center'}return}
  if(bn.t==='c'){const b=BANNERS.find(x=>x.id===bn.id);if(b)el.style.background=b.css;return}
  let img='';
  try{if(bn.t==='p'||bn.t==='b')img=(await get(r(`posts/${bn.pid}/img`))).val();else if(bn.t==='a')img=(await get(r(`art/${bn.uid}/${bn.k}/img`))).val()}catch(e){}
  if(IMG_RE.test(img||'')){el.style.background='#fff';el.style.backgroundImage=`url(${img})`;el.style.backgroundSize='cover';el.style.backgroundPosition='center'}
  if(bn.t==='b'&&bn.byName){cr.hidden=false;cr.textContent=Tn('bannerBy',n15(bn.byName));cr.dataset.card=bn.by||'';cr.dataset.n=n15(bn.byName)}
}

/* ---------- my profile data: coins, owned items, profile, daily bonus, sales ---------- */
function watchMine(){
  const u=acct.uid;
  socUnsubs.push(onValue(r(`users/${u}/coins`),s=>{myCoins=+s.val()||0;document.querySelectorAll('[data-coins]').forEach(e=>e.textContent=myCoins);if(!$('editPg').hidden)renderEdit()},()=>{}));
  socUnsubs.push(onValue(r(`users/${u}/owned`),s=>{myOwned=s.val()||{};if(!$('editPg').hidden)renderEdit()},()=>{}));
  socUnsubs.push(onValue(r(`users/${u}/prof`),s=>{myProf=s.val()||{}},()=>{}));
  avLoad(u).then(v=>{avPaint($('meAvIn'),v)});
  setTimeout(claimRewards,2500);
}
const dayId=()=>Math.floor((now()+3*3600000)/86400000);
// one update for: likes XP + likes coins + daily bonus (rules allow one coin/XP reward update every 20 s)
async function claimRewards(){
  if(!db||!acct)return;
  try{
    const [us]=await Promise.all([get(r('users/'+me))]);const v=us.val()||{},st=v.stats||{};
    const have=+st.likes||0,done=+v.likesClaimed||0,d=Math.max(0,Math.min(have-done,200));
    const daily=false; // Major update: the daily reward is claimed with the Claim button on the menu (major.js)
    const u={},msgs=[];let coinsGain=0;
    if(d>0){const oldXp=+v.xp||0,newXp=oldXp+Math.min(1000,d*5);u[`users/${me}/xp`]=newXp;u[`users/${me}/xpAt`]=serverTimestamp();u[`users/${me}/likesClaimed`]=done+d;
      coinsGain+=Math.min(60,d*2);msgs.push(Tn('likesXp',d)+' +'+Math.min(1000,d*5)+' XP');if(levelOf(newXp)>levelOf(oldXp))setTimeout(()=>showLevelPop('up',newXp,oldXp),1800)}
    if(daily){coinsGain+=25;u[`users/${me}/daily`]=dayId();msgs.push(Tn('dailyBonus',25))}
    if(coinsGain){u[`users/${me}/coins`]=(+v.coins||0)+Math.min(100,coinsGain);u[`users/${me}/coinsAt`]=serverTimestamp()}
    if(Object.keys(u).length){await update(ref(db),u);msgs.forEach((m,i)=>setTimeout(()=>toast(m),i*2200))}
  }catch(e){console.warn('rewards',e)}
  claimSales();
}
claimLikeXp=claimRewards;
async function claimSales(){
  try{
    const s=await get(r('sales/'+me));const v=s.val()||{};
    for(const k of Object.keys(v)){const x=v[k];if(!x||x.claimed||!(x.price>0))continue;
      const cur=(await get(r(`users/${me}/coins`))).val()||0;
      await update(ref(db),{[`users/${me}/coins`]:cur+x.price,[`users/${me}/claimKey`]:k,[`sales/${me}/${k}/claimed`]:true});
      toast(Tn('youSold',x.price));}
  }catch(e){console.warn('sales',e)}
}
/* ---------- edit profile + shop ---------- */
let edTab='av';
$('predit').addEventListener('click',()=>{openPage('editPg');$('edbio').value=myProf.bio||'';$('ednote').textContent='';renderEdit()});
$('edtabs').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;edTab=b.dataset.e;renderEdit()});
async function renderEdit(){
  $('edtabs').querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===edTab));
  document.querySelectorAll('[data-coins]').forEach(e=>e.textContent=myCoins);
  const box=$('edbox'),av=avCache[me]||{},lv=levelOf(myXp);
  const lockTag=(kind,it)=>ownedItem(kind,it)?'':it.lv?`<i class="lock">${esc(Tn('unlockAt',it.lv))}</i>`:`<i class="lock">${COIN}${it.price}</i>`;
  if(edTab==='av'){
    box.innerHTML=`<p class="note">${esc(T('aboutAvatar'))}</p><button class="pri" id="eddraw">${esc(T('drawAvatar'))}</button>
      <div class="avgrid">${AVATARS.map(a=>`<button data-pav="${a[0]}" style="background:${a[2]}" aria-pressed="${av.a==='p:'+a[0]}">${a[1]}</button>`).join('')}</div>`;
  }else if(edTab==='fr'){
    box.innerHTML=`<p class="note">${esc(T('shopNote'))}</p><div class="frgrid">${FRAMES.map(f=>`<button data-fr="${f.id}" aria-pressed="${(av.f||'none')===f.id}"><span class="av frprev" data-frp="${f.id}"></span>${lockTag('fr',f)}</button>`).join('')}</div>`;
    box.querySelectorAll('[data-frp]').forEach(el=>{el.textContent=initial(acct.name);el.style.background=avColor(me);avPaint(el,{a:av.a,f:el.dataset.frp})});
  }else if(edTab==='bn'){
    let mine='';
    try{const [ps,as]=await Promise.all([get(query(r('posts'),orderByChild('uid'),equalTo(me))),get(r('art/'+me))]);
      const P=ps.val()||{},A=as.val()||{};
      mine=Object.keys(A).filter(k=>IMG_RE.test(A[k].img||'')).map(k=>`<button class="bnimg" data-bna="${esc(k)}" style="background-image:url(${A[k].img})"></button>`).join('')
        +Object.keys(P).filter(k=>IMG_RE.test(P[k].img||'')).map(k=>`<button class="bnimg" data-bnp="${esc(k)}" style="background-image:url(${P[k].img})"></button>`).join('');
    }catch(e){}
    const boughtIds=Object.keys(myOwned).filter(k=>k.startsWith('b_')).map(k=>k.slice(2)).filter(okPid);
    const bought=(await Promise.all(boughtIds.map(async pid=>{try{const p=postCache[pid]||(await get(r('posts/'+pid))).val();if(p)postCache[pid]=p;return p?`<button class="bnimg" data-bnb="${esc(pid)}" style="background-image:url(${p.img})"><i class="by">${esc(Tn('bannerBy',n15(p.name)))}</i></button>`:''}catch(e){return ''}}))).join('');
    if(edTab!=='bn')return;
    box.innerHTML=`<p class="note">${esc(T('shopNote'))}</p><div class="bngrid">${BANNERS.map(b=>`<button data-bnc="${b.id}" style="background:${b.css}">${lockTag('bn',b)}</button>`).join('')}</div>
      ${mine?`<h2>${esc(T('myPaintings'))}</h2><div class="bngrid">${mine}</div>`:''}
      ${bought?`<h2>${esc(T('myBanners'))}</h2><div class="bngrid">${bought}</div>`:''}
      <button id="edmarket">${esc(T('forSale'))} →</button>`;
  }
  hydrate();
}
async function setAvatar(patch){
  const cur=avCache[me]||{},nv={...cur,...patch};
  try{await set(r('avatars/'+me),clean(nv));avCache[me]=nv;avRefresh(me);avPaint($('meAvIn'),nv);renderEdit();if(profId===me)loadProfile(me)}catch(e){wErr(e)}
}
async function buyItem(kind,it){
  if(myCoins<it.price){toast(T('notEnough'),true);return}
  ask(Tn('buyFor',it.price)+'?',T('ok')||'OK',async()=>{try{await update(ref(db),{[`users/${me}/coins`]:myCoins-it.price,[`users/${me}/owned/${kind}_${it.id}`]:true});toast(T('bought'))}catch(e){wErr(e)}});
}
$('edbox').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='eddraw'){artMode='avatar';cardId=me;$('cart').click();return}
  if(b.id==='edmarket'){museTab='sale';openPage('musePg');loadMuseum();return}
  if(d.pav)setAvatar({a:'p:'+d.pav});
  else if(d.fr){const f=FRAMES.find(x=>x.id===d.fr);if(!f)return;if(!ownedItem('fr',f)){if(f.price)buyItem('fr',f);else toast(Tn('unlockAt',f.lv),true);return}setAvatar({f:f.id==='none'?null:f.id})}
  else if(d.bnc){const bn=BANNERS.find(x=>x.id===d.bnc);if(!bn)return;if(!ownedItem('bn',bn)){if(bn.price)buyItem('bn',bn);else toast(Tn('unlockAt',bn.lv),true);return}saveProf({bn:{t:'c',id:bn.id}})}
  else if(d.bna)saveProf({bn:{t:'a',uid:me,k:d.bna}});
  else if(d.bnp)saveProf({bn:{t:'p',pid:d.bnp}});
  else if(d.bnb){const p=postCache[d.bnb];saveProf({bn:{t:'b',pid:d.bnb,by:p&&p.uid||'',byName:p&&p.name||''}})}
});
async function saveProf(patch){try{await update(r(`users/${me}/prof`),patch);myProf={...myProf,...patch};toast(T('saved'));if(profId===me)loadProfile(me)}catch(e){wErr(e)}}
$('edbiosave').addEventListener('click',()=>{const v=$('edbio').value.trim().replace(/\s+/g,' ').slice(0,80);
  if(LINK_RE.test(v)){$('ednote').textContent=T('noLinks');return}if(hasBad(v)){$('ednote').textContent=T('bioBad');return}
  $('ednote').textContent='';saveProf({bio:v||null})});

// the studio also draws avatars
let artMode='paint';
const _asave=$('asave');
_asave.addEventListener('click',async e=>{
  if(artMode!=='avatar')return;e.stopImmediatePropagation();
  if(!aStrokes.length){$('anote').textContent=T('artEmpty');return}
  let img=smallImg(artBase,160,0.8);
  if(window.DGX&&DGX.cropAvatar){img=await DGX.cropAvatar(artBase);if(!img)return}
  artMode='paint';backPage();await setAvatar({a:img});
},true);
$('artPg').querySelector('[data-back]').addEventListener('click',()=>{artMode='paint'});

/* ---------- banner market: sell drafts, buy with coins (artist gets 100%) ---------- */
let priceFor=null;
$('pvsell').addEventListener('click',()=>{const p=postCache[pvPid];if(!p||p.uid!==me)return;
  if(p.price>0){update(r(`posts/${pvPid}`),{price:null}).catch(wErr);return}
  priceFor=pvPid;$('prcinp').value='50';$('prcnote').textContent='';$('priceSheet').hidden=false});
$('prcno').addEventListener('click',()=>{$('priceSheet').hidden=true});
$('prcyes').addEventListener('click',async()=>{const n=Math.round(+$('prcinp').value);if(!(n>=10&&n<=500)){$('prcnote').textContent=T('priceQ');return}
  try{await update(r(`posts/${priceFor}`),{price:n});$('priceSheet').hidden=true}catch(e){wErr(e)}});
$('pvbuy').addEventListener('click',()=>{
  const pid=pvPid,p=postCache[pid];if(!p||!(p.price>0)||p.uid===me||myOwned['b_'+pid])return;
  if(myCoins<p.price){toast(T('notEnough'),true);return}
  ask(Tn('buyQ',p.price),T('buyBanner').replace('{n}',p.price),async()=>{
    try{const sid=push(r('sales/'+p.uid)).key,nk=push(r('notifs/'+p.uid)).key;
      await update(ref(db),{[`users/${me}/coins`]:myCoins-p.price,[`buys/${pid}/${me}`]:p.price,[`users/${me}/owned/b_${pid}`]:true,
        [`sales/${p.uid}/${sid}`]:{pid,buyer:me,buyerName:acct.name,price:p.price,at:serverTimestamp()},
        [`notifs/${p.uid}/${nk}`]:{type:'sale',from:me,fromName:acct.name,pid,word:p.word,at:serverTimestamp()}});
      toast(T('bought'));renderPv()}catch(e){wErr(e)}});
});
const _renderPv=renderPv;
renderPv=function(){
  _renderPv();const p=postCache[pvPid];if(!p)return;const mine=p.uid===me,own=!!myOwned['b_'+pvPid];
  $('pvsell').hidden=!mine;$('pvsell').textContent=T(p.price>0?'stopSelling':'sellBanner')+(p.price>0?` (${p.price})`:'');
  $('pvbuy').hidden=mine||!(p.price>0);$('pvbuy').disabled=own;$('pvbuy').innerHTML=own?esc(T('ownBanner')):COIN+' '+esc(Tn('buyBanner',p.price));
};
const _tileHTML=tileHTML;
tileHTML=pid=>{const p=postCache[pid];let h=_tileHTML(pid);if(p&&p.price>0)h=h.replace('<span class="tw">',`<span class="price">${COIN}${p.price}</span><span class="tw">`);return h};
const _loadMuseum=loadMuseum;
loadMuseum=async function(){
  if(museTab!=='sale')return _loadMuseum();
  $('museTabs').querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==='sale'));$('musenote').textContent='';
  $('musegrid').innerHTML=`<p class="note">${esc(T('connecting'))}</p>`;
  try{const s=await get(query(r('posts'),orderByChild('price'),startAt(1),limitToLast(40)));const ids=[];s.forEach(c=>{postCache[c.key]=c.val();ids.push(c.key)});
    if(museTab!=='sale')return;ids.reverse();$('musegrid').innerHTML=ids.map(tileHTML).join('')||`<p class="note">${esc(T('mEmpty'))}</p>`}catch(e){wErr(e)}
};

/* ---------- recap 2.0: up to 10 s, closes on Like / Dislike / Skip / tap outside,
   next turn starts once everyone closed it. Emojis fly for everyone. ---------- */
const RC_EMO=['😂','🔥','😍','🤔','👏'];
let rdone={},emoSeen=new Set(),earlyAsked=0;
function recapOpenFor(n){return !(rdone[n]||{})[me]}
function closeRecap(){if(!M||!M.turn||!code)return;const n=M.turn.n-1;if(n<1)return;(rdone[n]=rdone[n]||{})[me]=true;
  set(r(`${base()}/rdone/${n}/${me}`),true).catch(()=>{});renderTimer()}
$('over').addEventListener('click',e=>{if(!$('over').classList.contains('act'))return;if(e.target.closest('#overin'))return;closeRecap()});
$('overin').addEventListener('click',e=>{
  const b=e.target.closest('[data-skip],[data-emo]');if(!b)return;
  if(b.dataset.skip!=null){closeRecap();return}
  const n=M&&M.turn?M.turn.n-1:0;if(n>0)push(r(`${base()}/emo/${n}`),{u:me,e:b.dataset.emo}).catch(()=>{});
},true);
// a like or dislike also closes it
// 2.0: Love it no longer closes the card (players can still react); Skip or tap outside closes it
function flyEmo(e){const el=document.createElement('span');el.className='flyemo';el.textContent=e;el.style.left=(15+Math.random()*70)+'%';$('over').appendChild(el);setTimeout(()=>el.remove(),1800)}
function recapExtras(t,l){
  // extra rows added under the recap picture
  const L0=likes[t.n-1]||{},up=[],dn=[];for(const k of Object.keys(L0)){if(L0[k]===1)up.push(nameOf(k));else if(L0[k]===-1)dn.push(nameOf(k))}
  let h='';
  if(l.drawer===me)h+=`<div class="whol">${up.length?`<span>👍 ${esc(T('likedBy'))}: ${esc(up.join(', '))}</span>`:''}${dn.length?`<span>👎 ${esc(T('dislikedBy'))}: ${esc(dn.join(', '))}</span>`:''}</div>`;
  h+=`<div class="emorow">${l.drawer!==me?RC_EMO.map(x=>`<button type="button" data-emo="${x}">${x}</button>`).join(''):''}<button type="button" class="skipb" data-skip>${esc(T('skip'))}</button></div>`;
  return h;
}
function maybeStartEarly(){
  if(!M||!M.turn||!code)return;const t=M.turn;if(t.n<2||now()>=t.start-600||!amDrawer()||earlyAsked===t.n)return;
  const active=arr(M.order).filter(id=>players[id]&&!gone(id));const d=rdone[t.n-1]||{};
  if(!active.length||!active.every(id=>d[id]))return;
  earlyAsked=t.n;const n=t.n;
  tx(x=>{if(!x.turn||x.turn.n!==n||now()>=x.turn.start-600)return;const ns=now()+700,dur=x.turn.end?x.turn.end-x.turn.start:0;return {...x,turn:{...x.turn,start:ns,end:dur?ns+dur:0}}}).catch(()=>{});
}

/* end-of-turn reaction word */
const REACT=W.REACTIONS||{good:[['Great job!','كفو!']],bad:[['Hard luck!','هاردلك!']]};
function reactPop(good){const list=good?REACT.good:REACT.bad;const x=list[Math.random()*list.length|0];const p=$('reactPop');p.textContent=L2(x);p.className='reactpop '+(good?'good':'bad');p.hidden=false;void p.offsetWidth;p.classList.add('go');clearTimeout(reactPop.t);reactPop.t=setTimeout(()=>{p.hidden=true},1900)}

/* ---------- language picker before logging in ---------- */
function langPick(){if(ls.get('dg_ui'))return;$('langPick').hidden=false}
$('langPick').addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b)return;ui=b.dataset.pl;ls.set('dg_ui',ui);$('langPick').hidden=true;applyLang()});

/* ---------- Safari: reconnect when coming back, and count messages as read while the chat is open ---------- */
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  if(db&&hiddenAt&&Date.now()-hiddenAt>15000){try{goOffline(db);setTimeout(()=>{goOnline(db)},300)}catch(e){}}
  hiddenAt=0;setTimeout(()=>{renderBadges();if(dmCid)markRead()},1200);
});

/* ---------- Major update: shared access for major.js (new features live there) ---------- */
window.DG={setBadLive,BAD_BASE,normW,
  get loginKey(){return auth&&auth.currentUser?norm(nameFromEmail(auth.currentUser.email)||''):''},setMyName(n){if(acct){acct.name=n;renderHome()}},USER_RE,norm,badName:n=>badName(n),
  get db(){return db},get acct(){return acct},get me(){return me},get isAdmin(){return isAdmin},get ui(){return ui},get code(){return code},get M(){return M},get notifs(){return notifs},
  get myXp(){return myXp},get myCoins(){return myCoins},get myOwned(){return myOwned},get myProf(){return myProf},get connected(){return connected},
  get friends(){return friends},get myBlocks(){return myBlocks},get players(){return players},
  L,PAGES,$,esc,r,ref,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,equalTo,runTransaction,serverTimestamp,increment,
  T,Tn,L2,now,dayId,levelOf,titleOf,descOf,lvTotal,MAXLV,TITLES,toast,flash,wErr,openPage,backPage,closePages,ask,confetti,n15,okId,fmtTime,maskBad,hasBad,
  openArtStudio,paintBanner,get tool(){return tool},avTag,avFor,avLoad,avPaint,avRefresh,tBadge,openProfile,openDm,openPost,show,render,applyLang,renderHome,showLevelPop,COIN,ADMIN_EMAIL,
  get socUnsubs(){return socUnsubs},
  startAt,endAt,orderByValue,limitToFirst,onChildAdded,
  // removing a login needs the password again; both use the same Firebase sign-in module
  checkPw:async p=>{const A=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),x=auth.currentUser;if(!x)throw {code:'auth/no-user'};await A.reauthenticateWithCredential(x,A.EmailAuthProvider.credential(x.email,wrapPw(p)))},
  dropLogin:async()=>{const A=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js');if(auth.currentUser)await A.deleteUser(auth.currentUser)},
  get dmWith(){return dmWith},get dmName(){return dmName},keepShape:()=>artShapes.keep(),get aStrokes(){return aStrokes},artBase,artReset,artRebuild,artLayout,smallImg,IMG_RE,postCache,likePost,openComment,weekId,okPid,
  FRAMES,AVATARS,ownedItem,buyItem:(k,it)=>buyItem(k,it),drawAvatar:()=>{artMode='avatar';cardId=me;openArtStudio()},openReport:(...a)=>openReport(...a),blockUser:(...a)=>blockUser(...a),
  get friendsMap(){return friends},get chats(){return chats},seenAt:()=>seenAt(),isHost:()=>isHost(),nameOf:id=>nameOf(id),get online(){return online},catName,isCustom,
  get presenceReady(){return presenceReady},leaveRoom:()=>leaveRoom(),saveSet:(p,w)=>saveSet(p,w),CATS,GROUPS,
  get invRaw(){return invRaw},tryJoin:c=>tryJoin(c),
  goLobbyLocal:()=>{if(M){lobbyGid=M.gid;render()}},
  curGuesses:()=>curGuesses(),get likes(){return likes},get rdone(){return rdone},myDraws,turnPics,turnLikes:n=>turnLikes(n),closeRecap:()=>closeRecap(),amDrawer:()=>amDrawer(),live:()=>live(),
  ensurePost:d=>ensurePost(d),draftFull:()=>draftFull(),myName:()=>myName(),get chat(){return chat},renderChat:()=>renderChat(),kickedSet:()=>kickedSet(),gone:id=>gone(id),get armedKey(){return armed.key},
applyLiveWords,WORDS,CATEGORIES,BASE_WORDS,adminOpenPlayer:(id,n)=>{admTab='pl';admPlayer={id,n};openPage('adminPg');loadAdmin()},adminOpenOld:t=>{admTab=t||'ov';admPlayer=null;openPage('adminPg');loadAdmin()},
openInbox:()=>{renderInbox();openPage('inboxPg')},renderBell,
};
/* ---------- start ---------- */
applyLang();langPick();
const h0=(location.hash||'').slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h0))$('jcode').value=h0;
if(!configured){msg($('hmsg'),T('setup'),true)}
else{
  onValue(r('.info/serverTimeOffset'),s=>{off=s.val()||0});
  onValue(r('.info/connected'),s=>{connected=!!s.val();if(connected){armPresence();armOnline();setTimeout(()=>avLetters(0),800)}});
}
// load the Major update features (kept in their own file)
import('./major.js?v=77').then(m=>m.start&&m.start()).catch(e=>console.error('major.js',e));
