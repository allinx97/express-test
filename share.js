/* Express your art 2.0 · share a painting outside the game: makes one neat picture (painting in its frame, name, who painted it, logo and link)
   and opens the phone's own share menu. Used by sharePainting() in paint.js. */
const D=window.DG,X=window.DGX;const {esc}=D;const tx=(e,a)=>D.ui==='ar'?a:e;
const LINK=()=>location.origin+location.pathname.replace(/index\.html$/,''),SHORT=()=>LINK().replace(/^https?:\/\//,'').replace(/\/$/,'');
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const split=s=>{const o=[];let d=0,b='';for(const c of s){if(c==='(')d++;if(c===')')d--;if(c===','&&!d){o.push(b.trim());b=''}else b+=c}if(b.trim())o.push(b.trim());return o};

/* a CSS gradient, painted on a small square canvas the same way the browser does it */
function gradient(txt,W,k){
  const m=txt.match(/^(repeating-)?(linear|radial)-gradient\((.*)\)$/);const c=document.createElement('canvas');c.width=c.height=Math.round(W*k);const x=c.getContext('2d');x.scale(c.width/W,c.width/W);if(!m)return c;
  let parts=split(m[3]),g,L;
  if(m[2]==='radial'){parts=parts.slice(/circle|ellipse/.test(parts[0])?1:0);L=W*Math.SQRT1_2;g=x.createRadialGradient(W/2,W/2,0,W/2,W/2,L)}
  else{let a=180;if(/deg$/.test(parts[0]))a=parseFloat(parts.shift());a=a*Math.PI/180;const s=Math.sin(a),q=Math.cos(a);L=W*(Math.abs(s)+Math.abs(q));g=x.createLinearGradient(W/2-s*L/2,W/2+q*L/2,W/2+s*L/2,W/2-q*L/2)}
  const st=[];for(const p of parts){const w=p.match(/^(.*?)((?:\s+[\d.]+(?:px|%)?)*)$/),pos=(w[2].trim().match(/[\d.]+(?:px|%)?/g)||[]).map(v=>/px$/.test(v)?parseFloat(v)/L:/%$/.test(v)?parseFloat(v)/100:0);if(!pos.length)st.push([null,w[1]]);else for(const v of pos)st.push([v,w[1]])}
  if(st[0][0]==null)st[0][0]=0;if(st[st.length-1][0]==null)st[st.length-1][0]=1;
  for(let i=1;i<st.length;i++)if(st[i][0]==null){let j=i;while(st[j][0]==null)j++;const a=st[i-1][0],n=j-i+1;for(let q=i;q<j;q++)st[q][0]=a+(st[j][0]-a)*(q-i+1)/n}
  if(m[1]){const e=st[st.length-1][0];for(let o=0;o<1;o+=e)for(const [v,q] of st){if(o+v<=1)g.addColorStop(o+v,q)}}else for(const [v,q] of st)g.addColorStop(Math.min(1,v),q);
  x.fillStyle=g;x.fillRect(0,0,W,W);return c}

/* the painting in its frame, the same look as in the game. B = the size the frame was designed for */
function drawFramed(c,img,css,x0,y0,size){
  const B=300,k=size/B,get=n=>{const m=css.match(new RegExp('(?:^|;)\\s*'+n+':([^;]+)'));return m?m[1].trim():''};
  const b=get('border').match(/^([\d.]+)px\s+(\w+)\s*(.*)$/)||[0,3,'solid','#e3e6ee'],w=+b[1]*k,style=b[2],col=b[3]||'#e3e6ee',bi=get('border-image').match(/^(.*\))\s+([\d.]+)$/),out=get('outline').match(/^([\d.]+)px\s+\w+\s+(.+)$/);
  const glow=split(get('box-shadow')).find(s=>s&&!/^inset/.test(s)),gm=glow&&glow.match(/^0 0 ([\d.]+)px (.+)$/);
  c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=46;c.shadowOffsetY=20;c.fillStyle='#fff';c.fillRect(x0,y0,size,size);c.restore();
  if(gm){c.save();c.shadowColor=gm[2];c.shadowBlur=+gm[1]*k*1.3;c.fillStyle='#fff';c.fillRect(x0,y0,size,size);c.restore()}
  if(out){const o=+out[1]*k;c.fillStyle=out[2];c.fillRect(x0-o,y0-o,size+2*o,size+2*o)}
  c.fillStyle='#fff';c.fillRect(x0,y0,size,size);
  const s=Math.min(img.naturalWidth,img.naturalHeight);c.imageSmoothingQuality='high';c.drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,x0+w,y0+w,size-2*w,size-2*w);
  if(bi){const q=gradient(bi[1],B,k),t=Math.max(1,+bi[2]*k),n=q.width,A=(sx,sy,sw,sh,dx,dy,dw,dh)=>c.drawImage(q,sx,sy,sw,sh,dx,dy,dw,dh),i=size-2*w,m=n-2*t,R=x0+size-w,Bt=y0+size-w;
    A(t,0,m,t,x0+w,y0,i,w);A(t,n-t,m,t,x0+w,Bt,i,w);A(0,t,t,m,x0,y0+w,w,i);A(n-t,t,t,m,R,y0+w,w,i);
    A(0,0,t,t,x0,y0,w,w);A(n-t,0,t,t,R,y0,w,w);A(0,n-t,t,t,x0,Bt,w,w);A(n-t,n-t,t,t,R,Bt,w,w)}
  else if(style==='ridge'){const half=(o,lt,dk)=>{const a=x0+o,e=y0+o,z=size-2*o,h=w/2;const P=(f,...p)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
      P(lt,a,e,a+z,e,a+z-h,e+h,a+h,e+h);P(lt,a,e,a+h,e+h,a+h,e+z-h,a,e+z);P(dk,a+z,e,a+z,e+z,a+z-h,e+z-h,a+z-h,e+h);P(dk,a,e+z,a+h,e+z-h,a+z-h,e+z-h,a+z,e+z)};half(0,'#b88b47','#2b1f0e');half(w/2,'#2b1f0e','#b88b47')}
  else if(style==='solid'){c.strokeStyle=col;c.lineWidth=w;c.strokeRect(x0+w/2,y0+w/2,size-w,size-w)}
  else{ // dashed and dotted: whole dashes on every side
    c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=w;const L=size-w;
    if(style==='dotted'){const n=Math.round(L/(w*2));for(let i=0;i<n;i++)for(const [a,e] of [[i/n,0],[1,i/n],[1-i/n,1],[0,1-i/n]]){c.beginPath();c.arc(x0+w/2+L*a,y0+w/2+L*e,w/2,0,6.2832);c.fill()}}
    else{const n=Math.round((size/w-2)/3.05),g=(size-(n+1)*2*w)/n;c.setLineDash([2*w,g]);c.beginPath();for(const [a,e,d,f] of [[0,.5,1,.5],[0,-.5,1,-.5],[.5,0,.5,1],[-.5,0,-.5,1]]){const px=a===.5?w/2:a===-.5?size-w/2:0,py=e===.5?w/2:e===-.5?size-w/2:0;c.moveTo(x0+px,y0+py);c.lineTo(x0+(d===1?size:px),y0+(f===1?size:py))}c.stroke()}
    c.restore()}
}
X.drawFramed=drawFramed;

/* the whole picture, 1080 x 1350 */
async function sharePic(p){
  const [img,logo]=await Promise.all([load(p.img),load('eya-icon-192.png').catch(()=>null)]);
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),ar=D.ui==='ar',font=getComputedStyle(document.body).fontFamily||'system-ui,sans-serif';
  try{if(document.fonts)await Promise.race([Promise.all([900,800,700].map(w=>document.fonts.load(`${w} 40px ${font}`,'Aأ'))),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  let g=c.createRadialGradient(W/2,H*.34,0,W/2,H*.34,W*.92);g.addColorStop(0,'#4a3f7a');g.addColorStop(1,'#221c3d');c.fillStyle=g;c.fillRect(0,0,W,H);
  const f=X.FR?X.FR(p.fr):null;drawFramed(c,img,f?f.css:'border:3px solid #e3e6ee',100,68,880);
  c.direction=ar?'rtl':'ltr';c.textBaseline='alphabetic';c.textAlign='center';
  const fit=(t,wt,px,max,y,col,x=W/2)=>{do{c.font=`${wt} ${px}px ${font}`}while(c.measureText(t).width>max&&(px-=2)>22);c.fillStyle=col;while(c.measureText(t).width>max&&t.length>4)t=t.slice(0,-2)+'…';c.fillText(t,x,y)};
  fit(D.maskBad(X.nameOf(p)),900,68,940,1056,'#fff');
  fit(tx('Painted by','رسمها')+' '+D.n15(p.name||''),700,38,900,1114,'#cfc8ee');
  // logo and link
  c.fillStyle='#fff';c.fillRect(0,1182,W,168);const s=ar?-1:1,X0=ar?W:0,at=v=>X0+s*v;
  if(logo){c.save();c.beginPath();const lx=ar?W-44-124:44;if(c.roundRect)c.roundRect(lx,1204,124,124,30);else c.rect(lx,1204,124,124);c.clip();c.drawImage(logo,lx,1204,124,124);c.restore()}
  c.direction='ltr';c.fillStyle='#1d1b2e';c.textAlign=ar?'right':'left';c.font=`900 40px ${font}`;c.fillText('Express',at(196),1258);c.fillText('your art',at(196),1302);
  c.textAlign=ar?'left':'right';c.direction=ar?'rtl':'ltr';fit(tx('Come draw with us!','تعال ارسم معنا!'),900,34,560,1260,'#1d1b2e',at(W-44));c.direction='ltr';fit(SHORT(),800,29,560,1296,'#3b5bfd',at(W-44));
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.92));return new File([blob],'Express your art.jpg',{type:'image/jpeg'});
}
X.sharePic=sharePic;

/* phones, tablets and most computers have a share menu; the rest can save the picture and copy the link */
X.shareOut=async(file,p)=>{
  const text=tx('Look at this painting!','شوف هاللوحة!')+' '+LINK();let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  if(can){try{await navigator.share({files:[file],text});return 'shared'}catch(e){if(e&&e.name==='AbortError')return 'closed'}} // closing the menu is fine
  const url=URL.createObjectURL(file);
  X.popup(`<h2>${esc(tx('Your picture is ready','صورتك جاهزة'))}</h2><img src="${url}" alt="" style="width:min(62vw,250px);border-radius:14px;margin:0 auto;display:block"><p class="mjsub">${esc(tx('Save the picture, then send it to your friends.','احفظ الصورة، وبعدها أرسلها لربعك.'))}</p>`,
    [{t:tx('Copy link','انسخ الرابط'),keep:1,fn:async()=>{try{await navigator.clipboard.writeText(LINK());D.toast(tx('Link copied','تم نسخ الرابط'))}catch(e){D.toast(LINK())}}},
     {t:tx('Save picture','احفظ الصورة'),pri:1,keep:1,fn:()=>{const a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove()}}],{onClose:()=>setTimeout(()=>URL.revokeObjectURL(url),6e4)});
  return 'popup';
};
