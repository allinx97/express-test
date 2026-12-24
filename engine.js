/* Express your art 2.0 · the drawing engine: one set of brushes, fill, undo and zoom for EVERY board
   (the game, Express your art, the Daily challenge, replays). Fix something here and it is fixed everywhere.
   A drawing is a list of ops in units 0..1000: {t:'s',c,w,p,b} a line · {t:'f',x,y,c} a fill · {t:'g',c,p} a solid shape. */
export const N=1600; // every phone paints the board at this size, so everyone's fills come out the same

/* ---------- lines ---------- */
function rnd(seed){let x=seed|0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)%10000)/10000}}
// a soft curve through the points of a hand-drawn line; real corners (squares, stars) stay sharp
function trace(c,p,k,dx=0,dy=0){
  const n=p.length/2,X=i=>p[i*2]*k+dx,Y=i=>p[i*2+1]*k+dy;c.beginPath();c.moveTo(X(0),Y(0));if(n===1){c.lineTo(X(0)+.01,Y(0));return}
  for(let i=1;i<n-1;i++){const ax=p[i*2]-p[i*2-2],ay=p[i*2+1]-p[i*2-1],bx=p[i*2+2]-p[i*2],by=p[i*2+3]-p[i*2+1],la=ax*ax+ay*ay,lb=bx*bx+by*by;
    if(la<3600&&lb<3600&&la&&lb&&(ax*bx+ay*by)>.5*Math.sqrt(la*lb))c.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);else c.lineTo(X(i),Y(i))}
  c.lineTo(X(n-1),Y(n-1));
}
/* walk along a line in even steps, however fast or slow the finger moved. st = where we stopped (so a line being drawn only adds its new part) */
function walk(p,step,st,f){
  if(!st.on){st.on=1;st.i=2;st.left=step;f(p[0],p[1])}
  for(;st.i<p.length;st.i+=2){const x0=p[st.i-2],y0=p[st.i-1],x1=p[st.i],y1=p[st.i+1],L=Math.hypot(x1-x0,y1-y0);let d=st.left;while(d<=L){const t=L?d/L:0;f(x0+(x1-x0)*t,y0+(y1-y0)*t);d+=step}st.left=d-L}
}
// spray can: loose round dots, thick in the middle and thin at the edge
function spray(c,s,k,st){
  const p=s.p,w=s.w;if(!st.R)st.R=rnd(Math.round(p[0]*7919+p[1]*31)+7);const R=st.R,rad=w*.95+5,n=Math.round(15+w*1.25),B=[[],[],[]];
  walk(p,Math.max(2.5,w*.26),st,(x,y)=>{for(let j=0;j<n;j++){const a=R()*6.2832,u=R(),d=rad*Math.min(1.9,Math.sqrt(-Math.log(1-u*.985))*.8),z=R();B[z<.55?0:z<.88?1:2].push((x+Math.cos(a)*d)*k,(y+Math.sin(a)*d)*k)}});
  const u=Math.min(1.2,.68+w/90),SZ=[.62*u,.95*u,1.45*u];c.fillStyle=s.c;
  B.forEach((L,q)=>{if(!L.length)return;const r=Math.max(.42,SZ[q]*k);c.globalAlpha=[.55,.75,.92][q];c.beginPath();if(r<1.1)for(let i=0;i<L.length;i+=2)c.rect(L[i]-r,L[i+1]-r,r*2,r*2);else for(let i=0;i<L.length;i+=2){c.moveTo(L[i]+r,L[i+1]);c.arc(L[i],L[i+1],r,0,6.2832)}c.fill()});c.globalAlpha=1;
}
let glowC=null;
export function paintStroke(c,s,k,st){
  const p=s.p;if(!p||p.length<2)return;const w=s.w*k;c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=s.c;c.fillStyle=s.c;c.lineWidth=w;
  if(!s.b){if(p.length===2){c.beginPath();c.arc(p[0]*k,p[1]*k,w/2,0,6.2832);c.fill()}else{trace(c,p,k);c.stroke()}}
  else if(s.b==='s')spray(c,s,k,st||{});
  else if(s.b==='g'){const bl=w*1.6;
    if(bl<=90){c.shadowColor=s.c;c.shadowBlur=bl;trace(c,p,k);c.stroke();c.shadowBlur=w*.6}
    else{ // a very wide soft light is painted small and stretched: it looks the same and is many times faster
      const T=c.getTransform(),W=c.canvas.width,H=c.canvas.height,q=70/bl;glowC=glowC||document.createElement('canvas');const gw=Math.ceil(W*q),gh=Math.ceil(H*q);if(glowC.width!==gw||glowC.height!==gh){glowC.width=gw;glowC.height=gh}const g=glowC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,gw,gh);g.setTransform(1,0,0,1,T.e*q,T.f*q);g.lineCap=g.lineJoin='round';g.strokeStyle=s.c;g.shadowColor=s.c;g.shadowBlur=bl*q;g.lineWidth=w*q;trace(g,p,k*q);g.stroke();
      c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingQuality='high';c.drawImage(glowC,0,0,W,H);c.restore();trace(c,p,k);c.stroke()}
    c.globalAlpha=.9;c.strokeStyle='#fff';c.lineWidth=w*.35;trace(c,p,k);c.stroke()}
  else if(s.b==='c'){const R=rnd(Math.round(p[0]*131+p[1]*7)+3);c.globalAlpha=.55;c.lineWidth=w*.8;trace(c,p,k);c.stroke();
    c.globalAlpha=.35;c.lineWidth=Math.max(1,w*.25);for(let j=0;j<4;j++){const dx=(R()-.5)*w*.7,dy=(R()-.5)*w*.7;trace(c,p,k,dx,dy);c.stroke()}
    c.globalAlpha=.5;c.beginPath();const n=Math.max(2,Math.round(s.w/3)),z=1.5*k;walk(p,3,{},(x,y)=>{for(let j=0;j<n;j++)c.rect(x*k+(R()-.5)*w,y*k+(R()-.5)*w,z,z)});c.fill()}
  else if(s.b==='h'){c.globalAlpha=.38;c.globalCompositeOperation='multiply';c.lineCap='square';c.lineWidth=w*1.4;trace(c,p,k);c.stroke()}
  c.restore();
}
function paintPoly(c,s,k){const p=s.p||[];if(p.length<6)return;c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=s.c;c.beginPath();c.moveTo(p[0]*k,p[1]*k);for(let i=2;i<p.length;i+=2)c.lineTo(p[i]*k,p[i+1]*k);c.closePath();c.fill();c.restore()} // covers everything under it, whatever was drawn there

/* ---------- the fill bucket ---------- */
const TOL=30,rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* m marks the filled area (1). Paint it, and mix the new colour into the soft edge of every line around it, so the edge stays smooth instead of turning into steps. */
function finish(d,m,W,H,T,F){
  const tr=T[0],tg=T[1],tb=T[2],fr=F[0],fg=F[1],fb=F[2],df=i=>Math.abs(d[i]-tr)+Math.abs(d[i+1]-tg)+Math.abs(d[i+2]-tb);
  const E=[],V=[]; // edge pixels and how much of the line covers them (0..1)
  const cover=q=>{const x=q%W,y=(q/W)|0;let L=0;for(let yy=y>1?y-2:0,y2=y<H-2?y+2:H-1;yy<=y2;yy++)for(let xx=x>1?x-2:0,x2=x<W-2?x+2:W-1;xx<=x2;xx++){const v=df((yy*W+xx)*4);if(v>L)L=v}return L<=120?0:Math.min(1,df(q*4)/L)};
  let ring=[];
  for(let y=0,q=0;y<H;y++)for(let x=0;x<W;x++,q++){if(m[q]!==1)continue;const v=df(q*4);if(v>5){const a=cover(q);if(a>0){E.push(q);V.push(a)}}
    if(x>0&&!m[q-1]){m[q-1]=2;ring.push(q-1)}if(x<W-1&&!m[q+1]){m[q+1]=2;ring.push(q+1)}if(y>0&&!m[q-W]){m[q-W]=2;ring.push(q-W)}if(y<H-1&&!m[q+W]){m[q+W]=2;ring.push(q+W)}}
  for(let pass=0;pass<3&&ring.length;pass++){const nx=[];
    for(const q of ring){const a=cover(q);E.push(q);V.push(a);if(a<.75){const x=q%W;if(x>0&&!m[q-1]){m[q-1]=2;nx.push(q-1)}if(x<W-1&&!m[q+1]){m[q+1]=2;nx.push(q+1)}if(q>=W&&!m[q-W]){m[q-W]=2;nx.push(q-W)}if(q<W*(H-1)&&!m[q+W]){m[q+W]=2;nx.push(q+W)}}}
    ring=nx}
  const out=new Uint8ClampedArray(E.length*3);for(let j=0;j<E.length;j++){const i=E[j]*4,a=1-V[j];if(a>=1){out[j*3]=fr;out[j*3+1]=fg;out[j*3+2]=fb}else{out[j*3]=d[i]+a*(fr-tr);out[j*3+1]=d[i+1]+a*(fg-tg);out[j*3+2]=d[i+2]+a*(fb-tb)}}
  const u=new Uint32Array(d.buffer),f32=(255<<24|fb<<16|fg<<8|fr)>>>0;for(let q=0;q<m.length;q++)if(m[q]===1)u[q]=f32;
  for(let j=0;j<E.length;j++){const i=E[j]*4;d[i]=out[j*3];d[i+1]=out[j*3+1];d[i+2]=out[j*3+2];d[i+3]=255}
}
/* fill from a point. Gives back the area in rows (y, from, to), so a zoomed picture can fill the same area sharply */
export function flood(c,x,y,hex){
  const W=c.canvas.width,H=c.canvas.height;x=Math.min(W-1,Math.max(0,x|0));y=Math.min(H-1,Math.max(0,y|0));
  const img=c.getImageData(0,0,W,H),d=img.data,u=new Uint32Array(d.buffer),F=rgb(hex),i0=(y*W+x)*4,T=[d[i0],d[i0+1],d[i0+2]],t32=u[y*W+x];
  if(Math.abs(T[0]-F[0])+Math.abs(T[1]-F[1])+Math.abs(T[2]-F[2])<8)return null;
  const m=new Uint8Array(W*H),ok=p=>{if(u[p]===t32)return true;const i=p*4;return Math.abs(d[i]-T[0])+Math.abs(d[i+1]-T[1])+Math.abs(d[i+2]-T[2])<=TOL};
  const st=[y*W+x],rows=[];
  while(st.length){const p=st.pop();if(m[p])continue;const row=(p/W)|0,a=row*W,z=a+W-1;let l=p,r=p;while(l>a&&!m[l-1]&&ok(l-1))l--;while(r<z&&!m[r+1]&&ok(r+1))r++;m.fill(1,l,r+1);rows.push(row,l-a,r-a);
    // look one step past both ends too: a thin slanted gap only touches itself corner to corner
    const L=l>a?l-1:l,Q=r<z?r+1:r;
    if(row>0){let run=false;for(let q=L-W;q<=Q-W;q++){if(!m[q]&&ok(q)){if(!run){st.push(q);run=true}}else run=false}}
    if(row<H-1){let run=false;for(let q=L+W;q<=Q+W;q++){if(!m[q]&&ok(q)){if(!run){st.push(q);run=true}}else run=false}}}
  finish(d,m,W,H,T,F);c.putImageData(img,0,0);return {rows:Int16Array.from(rows),T,W};
}
/* the same fill in a zoomed window: the area comes from the full picture, its edges from the sharp lines in the window */
function floodView(c,info,hex,k,ox,oy){
  const W=c.canvas.width,H=c.canvas.height,img=c.getImageData(0,0,W,H),d=img.data,u=new Uint32Array(d.buffer),T=info.T,F=rgb(hex),t32=(255<<24|T[2]<<16|T[1]<<8|T[0])>>>0,m=new Uint8Array(W*H),s=k*1000/info.W,R=info.rows;
  const ok=p=>{if(u[p]===t32)return true;const i=p*4;return d[i+3]===255&&Math.abs(d[i]-T[0])+Math.abs(d[i+1]-T[1])+Math.abs(d[i+2]-T[2])<=TOL};
  let any=false;for(let j=0;j<R.length;j+=3){const y0=Math.max(0,Math.ceil(R[j]*s+oy-.5)),y1=Math.min(H-1,Math.ceil((R[j]+1)*s+oy-.5)-1);if(y1<0||y0>=H||y1<y0)continue;const x0=Math.max(0,Math.ceil(R[j+1]*s+ox-.5)),x1=Math.min(W-1,Math.ceil((R[j+2]+1)*s+ox-.5)-1);if(x1<x0)continue;
    for(let y=y0;y<=y1;y++)for(let q=y*W+x0,z=y*W+x1;q<=z;q++)if(ok(q)){m[q]=1;any=true}}
  if(!any)return;
  let fr=[];for(let y=0,q=0;y<H;y++)for(let x=0;x<W;x++,q++)if(m[q]===1&&((x>0&&!m[q-1]&&ok(q-1))||(x<W-1&&!m[q+1]&&ok(q+1))||(y>0&&!m[q-W]&&ok(q-W))||(y<H-1&&!m[q+W]&&ok(q+W))))fr.push(q);
  for(let g=Math.ceil(3*s);g>0&&fr.length;g--){const nx=[];for(const q of fr){const x=q%W;if(x>0&&!m[q-1]&&ok(q-1)){m[q-1]=1;nx.push(q-1)}if(x<W-1&&!m[q+1]&&ok(q+1)){m[q+1]=1;nx.push(q+1)}if(q>=W&&!m[q-W]&&ok(q-W)){m[q-W]=1;nx.push(q-W)}if(q<W*(H-1)&&!m[q+W]&&ok(q+W)){m[q+W]=1;nx.push(q+W)}}fr=nx}
  finish(d,m,W,H,T,F);c.putImageData(img,0,0);
}
export function paintOp(c,s){const k=c.canvas.width/1000;if(s.t==='f')return flood(c,s.x*k,s.y*k,s.c);if(s.t==='g')paintPoly(c,s,k);else paintStroke(c,s,k)}

/* ---------- a picture made of ops, with quick undo ----------
   It keeps a few copies from along the way (always one from just before the newest op). Undo goes back to the nearest copy instead of painting everything again. */
const lost=c=>{try{return c.width>2&&c.getContext('2d').getImageData(0,0,1,1).data[3]===0}catch(e){return false}}; // older phones can throw a picture away when memory is short
const FILL=new WeakMap(); // fill op -> the area it covered in the full picture
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export class Picture{
  constructor(w,h,keep=3){this.c=mkC(w,h);this.x=this.c.getContext('2d');this.keep=keep;this.snaps=[];this.pool=[];this.done=[];this.bg=null;this.v=null;this.fresh=false;this.fut=[]}
  free(){for(const s of [...this.snaps,...this.fut])this.pool.push(s.c);this.snaps=[];this.fut=[];this.done=[];this.fresh=false;this.pool.forEach(c=>{c.width=c.height=0});this.pool=[]} // give the memory back when the board closes
  reset(){for(const s of [...this.snaps,...this.fut])this.pool.push(s.c);this.snaps=[];this.fut=[];this.done=[];this.fresh=false}
  view(w,h,k,ox,oy){const v=this.v;if(v&&v.k===k&&v.ox===ox&&v.oy===oy&&this.c.width===w&&this.c.height===h)return;this.reset();if(this.c.width!==w||this.c.height!==h){this.c.width=w;this.c.height=h;this.pool=[]}this.v={k,ox,oy}}
  _clear(){const x=this.x,W=this.c.width,H=this.c.height;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';if(this.v){const {k,ox,oy}=this.v;x.clearRect(0,0,W,H);x.fillStyle='#fff';x.fillRect(ox,oy,1000*k,1000*k);if(this.bg)x.drawImage(this.bg,ox,oy,1000*k,1000*k)}else{x.fillStyle='#fff';x.fillRect(0,0,W,H);if(this.bg)x.drawImage(this.bg,0,0,W,H)}this.fresh=true}
  _snap(n){if(!n||this.snaps.some(s=>s.n===n))return;let c;if(this.snaps.length>=this.keep){ // drop the one closest to its neighbour, keep the newest
      let bi=0,bd=1e9;for(let i=0;i<this.snaps.length-1;i++){const d=this.snaps[i+1].n-(i?this.snaps[i-1].n:0);if(d<bd){bd=d;bi=i}}c=this.snaps.splice(bi,1)[0].c}else c=this.pool.pop()||mkC(this.c.width,this.c.height);
    const x=c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(this.c,0,0);this.snaps.push({n,c});this.snaps.sort((a,b)=>a.n-b.n)}
  _copy(){const c=this.pool.pop()||mkC(this.c.width,this.c.height),x=c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(this.c,0,0);return c}
  _op(s){const x=this.x;if(!this.v){if(s.t==='f'){const f=paintOp(x,s);if(f)FILL.set(s,f);else FILL.delete(s)}else paintOp(x,s);return}
    const {k,ox,oy}=this.v;if(s.t==='f'){const f=FILL.get(s);if(f)floodView(x,f,s.c,k,ox,oy);return}
    x.save();x.beginPath();x.rect(ox,oy,1000*k,1000*k);x.clip();x.setTransform(1,0,0,1,ox,oy);if(s.t==='g')paintPoly(x,s,k);else paintStroke(x,s,k);x.restore()}
  /* bring the picture to this list of ops. ms = stop after about that long (true = finished) */
  render(list,ms){
    let p=0;const D=this.done;while(p<D.length&&p<list.length&&D[p]===list[p])p++;
    if(this.fresh&&p===list.length&&D.length>p&&D.length-p<=2&&D[D.length-1].t==='f'){this.fut.push({c:this._copy(),L:D.slice()});if(this.fut.length>1)this.pool.push(this.fut.shift().c)} // undoing a fill: remember how it looked, so Redo is instant
    if(p<D.length||!this.fresh){while(this.snaps.length&&this.snaps[this.snaps.length-1].n>p)this.pool.push(this.snaps.pop().c);
      const s=this.snaps[this.snaps.length-1];if(s){this.x.setTransform(1,0,0,1,0,0);this.x.globalCompositeOperation='copy';this.x.drawImage(s.c,0,0);this.x.globalCompositeOperation='source-over';p=s.n}else{this._clear();p=0}}
    const t0=performance.now();this.done=list.slice(0,p);
    for(let i=p;i<list.length;i++){if(ms&&i>p&&performance.now()-t0>ms)return false;if(i===list.length-1||list[i].t==='f'||i%12===0)this._snap(i);
      const fi=list[i].t==='f'?this.fut.findIndex(f=>f.L.length===i+1&&f.L.every((o,j)=>o===list[j])):-1;
      if(fi>=0){const x=this.x;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(this.fut[fi].c,0,0);x.globalCompositeOperation='source-over';this.pool.push(this.fut.splice(fi,1)[0].c)}else this._op(list[i]);this.done.push(list[i])}
    return true}
}

/* ---------- what you see: the board on the screen, the line under your finger, and a sharp picture while zoomed ----------
   o.cv the board canvas · o.wrap the box around it · o.ops() the list · o.cur() the line being drawn · o.zoom() {z,x,y} · o.size() its size on screen · o.pic the full Picture */
export function makeScreen(o){
  const {cv,wrap,pic}=o,ctx=cv.getContext('2d'),vw=document.createElement('canvas'),vx=vw.getContext('2d'),V=new Picture(2,2,2);vw.className='zoomv';vw.hidden=true;vw.style.cssText='position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0';cv.after(vw);
  let live=null,liveFor=null,liveSt=null,at=null,ready=false,job=0,t=0,dpr=1;
  // the spray line being drawn only adds its new dots
  const curOn=(x,W,H,k,ox,oy)=>{const cur=o.cur();if(!cur){liveFor=null;return}
    if(cur.b!=='s'){x.save();x.setTransform(1,0,0,1,ox,oy);if(o.clip){x.beginPath();x.rect(0,0,1000*k,1000*k);x.clip()}paintStroke(x,cur,k);x.restore();return}
    const key=W+'/'+H+'/'+k+'/'+ox+'/'+oy;if(liveFor!==cur||liveSt.key!==key){live=live||mkC(W,H);if(live.width!==W||live.height!==H){live.width=W;live.height=H}else live.getContext('2d').clearRect(0,0,W,H);liveFor=cur;liveSt={key}}
    const l=live.getContext('2d');l.save();l.beginPath();l.rect(ox,oy,1000*k,1000*k);l.clip();l.setTransform(1,0,0,1,ox,oy);paintStroke(l,cur,k,liveSt);l.restore();x.drawImage(live,0,0)};
  const place=()=>{const w=wrap.clientWidth,h=wrap.clientHeight,Z=o.zoom();return {w,h,z:Z.z,x:cv.offsetLeft+Z.x,y:cv.offsetTop+Z.y}};
  const heal=()=>{if(pic.fresh&&lost(pic.c)){pic.reset();V.reset();soon();return true}};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cv.offsetParent)setTimeout(()=>{if(heal())moved();else soon()},60)}); // back from another app
  function build(){ // paint the zoomed window sharply, a little per frame, then show it
    const id=++job,Z=o.zoom();ready=false;if(cv.offsetParent)heal();if(!(Z.z>1.001)||!cv.offsetParent){vw.hidden=true;at=null;return}
    const P=place();dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(3e6/(P.w*P.h)));const W=Math.round(P.w*dpr),H=Math.round(P.h*dpr),k=o.size()*P.z*dpr/1000;V.bg=pic.bg;V.view(W,H,k,P.x*dpr,P.y*dpr);
    const go=()=>{if(id!==job)return;pic.render(o.ops());if(!V.render(o.ops(),9)){requestAnimationFrame(go);return}
      at=P;ready=true;if(vw.width!==W||vw.height!==H){vw.width=W;vw.height=H;vw.style.width=P.w+'px';vw.style.height=P.h+'px'}vw.style.transform='';paintView();vw.hidden=false};go()}
  function paintView(){V.render(o.ops());const {k,ox,oy}=V.v;vx.setTransform(1,0,0,1,0,0);vx.globalCompositeOperation='copy';vx.drawImage(V.c,0,0);vx.globalCompositeOperation='source-over';curOn(vx,vw.width,vw.height,k,ox,oy)}
  function paint(){pic.render(o.ops());
    if(ready&&at){paintView();return}
    ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(pic.c,0,0,cv.width,cv.height);curOn(ctx,cv.width,cv.height,cv.width/1000,0,0)}
  let q=0;const soon=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;paint()})};
  function moved(){ // the board moved or changed its zoom: slide the sharp picture along, then paint a new one
    const Z=o.zoom();job++;if(at&&ready&&Z.z>1.001){const P=place(),s=P.z/at.z;vw.style.transform=`translate(${P.x-s*at.x}px,${P.y-s*at.y}px) scale(${s})`;under()}else{if(!vw.hidden&&cv.width)base();vw.hidden=true;ready=false;soon()} /* the normal picture is brought up to date before the sharp one goes away, so nothing flashes in old colours */
    clearTimeout(t);t=setTimeout(()=>{if(o.busy&&o.busy()){moved();return}build()},140)}
  function base(){pic.render(o.ops());ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingQuality='high';ctx.drawImage(pic.c,0,0,cv.width,cv.height)}
  let uq=0;function under(){if(uq)return;uq=requestAnimationFrame(()=>{uq=0;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(pic.c,0,0,cv.width,cv.height)})} // what shows around it while you slide
  return {soon,paint,moved,rebuild:build,off(){job++;ready=false;at=null;vw.hidden=true},free(){this.off();V.reset();V.free();pic.free()}};
}
