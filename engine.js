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
  else if(s.b==='H'){c.lineCap='square';c.lineWidth=w*1.4;trace(c,p,k);c.stroke()} // the marker's shape, solid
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
/* A picture has two layers: the PAPER (fills only, flat colours that go on under the lines) and the INK (every line, with its own soft edge).
   A fill changes the paper under the lines and never the lines themselves, so refilling a shape again and again cannot wear its outline away.
   Ink of the very colour that is tapped (a thick line, a solid shape, eraser marks) is recoloured, keeping its soft edge. */
const toRows=(k,W,H)=>{const o=[];for(let y=0,q=0;y<H;y++){let from=-1;for(let x=0;x<W;x++,q++){if(k[q]){if(from<0)from=x}else if(from>=0){o.push(y,from,x-1);from=-1}}if(from>=0)o.push(y,from,W-1)}return Int16Array.from(o)};
const paintRows=(c,R,hex,s,ox,oy)=>{const W=c.canvas.width,H=c.canvas.height;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=hex;
  for(let j=0;j<R.length;j+=3){const y0=Math.max(0,Math.ceil(R[j]*s+oy-.5)),y1=Math.min(H,Math.ceil((R[j]+1)*s+oy-.5));if(y1<=y0)continue;const x0=Math.max(0,Math.ceil(R[j+1]*s+ox-.5)),x1=Math.min(W,Math.ceil((R[j+2]+1)*s+ox-.5));if(x1>x0)c.fillRect(x0,y0,x1-x0,y1-y0)}
  c.restore()};
const near=(d,i,T,t)=>Math.abs(d[i]-T[0])+Math.abs(d[i+1]-T[1])+Math.abs(d[i+2]-T[2])<=t;
const inkIs=(d,i,T)=>d[i+3]>2&&near(d,i,T,TOL+400/d[i+3]); // faint ink has rough colours, so it gets more slack
/* a pixel where another line crosses ink that is being recoloured: split it once into that line (how much of it, 0..1) and the colour under it */
function split(d,q,W,H,T,F){const x=q%W,y=(q/W)|0;let L=0,b=q;const df=i=>Math.abs(d[i]-T[0])+Math.abs(d[i+1]-T[1])+Math.abs(d[i+2]-T[2]);
  for(let yy=Math.max(0,y-2);yy<=Math.min(H-1,y+2);yy++)for(let xx=Math.max(0,x-2);xx<=Math.min(W-1,x+2);xx++){const j=yy*W+xx;if(d[j*4+3]<250)continue;const v=df(j*4);if(v>L){L=v;b=j}}
  if(L<=TOL)return null;const v=Math.min(1,df(q*4)/L);if(v>.97)return null;return [q,d[b*4],d[b*4+1],d[b*4+2],Math.round(v*255)]}
const putSplit=(d,S)=>{for(const [q,r,g,b,a] of S){const i=q*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a}};
/* fill the full picture from a point. pic: c (what you see), i (ink), u (paper). Gives back what changed, in rows, so a zoomed picture changes exactly the same places */
/* o.edge: this is only a window on the picture; if the area runs out of the window give back {big} (where it is) and change nothing
   o.big: start from an area that was found in such a window, so the fill begins on the right side of a line that is thinner than a pixel here */
function flood(pic,x,y,hex,o={}){
  const W=pic.c.width,H=pic.c.height;x=Math.min(W-1,Math.max(0,x|0));y=Math.min(H-1,Math.max(0,y|0));pic.flush();
  const D=pic.x.getImageData(0,0,W,H).data,inkImg=pic.ix.getImageData(0,0,W,H),I=inkImg.data,papImg=pic.u.x.getImageData(0,0,W,H),P=papImg.data,D32=new Uint32Array(D.buffer),F=rgb(hex);
  let B=pic.u.b,s0=y*W+x;
  if(B&&B[s0]){ // tapped right on an outline that has the colour of its own fill: use the fill beside it
    let bd=1e9,bq=-1;for(let yy=Math.max(0,y-12);yy<=Math.min(H-1,y+12);yy++)for(let xx=Math.max(0,x-12);xx<=Math.min(W-1,x+12);xx++){const q=yy*W+xx;if(!B[q]&&I[q*4+3]<8){const v=(yy-y)**2+(xx-x)**2;if(v<bd){bd=v;bq=q}}}if(bq>=0)s0=bq}
  let i0=s0*4,onInk=I[i0+3]>=128,T=onInk?[I[i0],I[i0+1],I[i0+2]]:[P[i0],P[i0+1],P[i0+2]];
  if(o.big){const G=o.big,k=W/1000;onInk=G.onInk;T=G.T;let bd=1e9,bq=-1,ad=1e9,aq=-1;const X0=Math.max(0,Math.floor(G.x0*k)),X1=Math.min(W-1,Math.ceil((G.x0+G.W/G.q)*k)),Y0=Math.max(0,Math.floor(G.y0*k)),Y1=Math.min(H-1,Math.ceil((G.y0+G.H/G.q)*k));
    for(let yy=Y0;yy<=Y1;yy++)for(let xx=X0;xx<=X1;xx++){const hx=Math.floor(((xx+.5)/k-G.x0)*G.q),hy=Math.floor(((yy+.5)/k-G.y0)*G.q);if(hx<0||hy<0||hx>=G.W||hy>=G.H||G.m[hy*G.W+hx]!==1)continue;const q=yy*W+xx,a=I[q*4+3],v=(yy-y)**2+(xx-x)**2;
      if((onInk?a>=250&&inkIs(I,q*4,T):a<3&&near(P,q*4,T,TOL)||(a>=250&&inkIs(I,q*4,T)))&&!(B&&B[q])){if(v<bd){bd=v;bq=q}}else if(v+a*9<ad){ad=v+a*9;aq=q}}
    s0=bq>=0?bq:aq>=0?aq:s0;i0=s0*4}
  if(o.at){s0=o.at.s0;onInk=o.at.onInk;T=o.at.T;i0=s0*4} // the same fill as before, painted again
  if(Math.abs(T[0]-F[0])+Math.abs(T[1]-F[1])+Math.abs(T[2]-F[2])<8)return null;
  const t32=(255<<24|T[2]<<16|T[1]<<8|T[0])>>>0,m=new Uint8Array(W*H),ok=p=>{if(B&&B[p])return false;return D32[p]===t32||(D[p*4+3]>250&&near(D,p*4,T,TOL))||(onInk&&I[p*4+3]>76&&inkIs(I,p*4,T))};
  const st=[s0];
  while(st.length){const p=st.pop();if(m[p])continue;const row=(p/W)|0,a=row*W,z=a+W-1;let l=p,r=p;while(l>a&&!m[l-1]&&ok(l-1))l--;while(r<z&&!m[r+1]&&ok(r+1))r++;m.fill(1,l,r+1);
    // look one step past both ends too: a thin slanted gap only touches itself corner to corner
    const L=l>a?l-1:l,Q=r<z?r+1:r;
    if(row>0){let run=false;for(let q=L-W;q<=Q-W;q++){if(!m[q]&&ok(q)){if(!run){st.push(q);run=true}}else run=false}}
    if(row<H-1){let run=false;for(let q=L+W;q<=Q+W;q++){if(!m[q]&&ok(q)){if(!run){st.push(q);run=true}}else run=false}}}
  if(o.edge){let out=false;for(let q=0;q<W&&!out;q++)out=m[q]===1||m[W*(H-1)+q]===1;for(let q=0;q<H&&!out;q++)out=m[q*W]===1||m[q*W+W-1]===1;if(out)return {big:{m,W,H,T,onInk}}}
  const pap=new Uint8Array(W*H),ink=new Uint8Array(W*H),S=[],white=F[0]+F[1]+F[2]>740;let anyInk=false,flag=null,ring=[],from=[];
  const setInk=q=>{ink[q]=1;anyInk=true};
  const wide=(q,f)=>{const x=q%W;if(x>0&&!m[q-1]){m[q-1]=2;ring.push(q-1);from.push(f)}if(x<W-1&&!m[q+1]){m[q+1]=2;ring.push(q+1);from.push(f)}if(q>=W&&!m[q-W]){m[q-W]=2;ring.push(q-W);from.push(f)}if(q<W*(H-1)&&!m[q+W]){m[q+W]=2;ring.push(q+W);from.push(f)}};
  for(let q=0,i=0;q<m.length;q++,i+=4){if(m[q]!==1)continue;const a=I[i+3];if(!a||near(P,i,T,TOL))pap[q]=1;if(a>2){if(inkIs(I,i,T))setInk(q);else if(!white&&inkIs(I,i,F))(flag=flag||[]).push(q)}
    const x=q%W;if((x>0&&m[q-1]!==1)||(x<W-1&&m[q+1]!==1)||(q>=W&&m[q-W]!==1)||(q<W*(H-1)&&m[q+W]!==1))wide(q,a>=250&&ink[q]?-1:a)}
  /* go on under the edge of every line, uphill only: to the middle of a thin line, just inside a thick one, never out on the other side */
  for(let pass=0;pass<200&&ring.length;pass++){const R=ring,G=from;ring=[];from=[];
    for(let j=0;j<R.length;j++){const q=R[j],i=q*4,a=I[i+3],hard=G[j]>=512,f=hard?G[j]-512:G[j],same=a>2&&inkIs(I,i,T)&&!(B&&B[q]),pt=near(P,i,T,TOL);
      if(same){setInk(q);if(pt)pap[q]=1;if(pass<6)wide(q,a>=250?-1:G[j]);continue}
      if(a>2&&!white&&inkIs(I,i,F))(flag=flag||[]).push(q); // this line now has the colour of the fill beside it: remember it is a line, so the next fill still stops there
      if(f===-1){if(a>=250){const v=pass<3?split(I,q,W,H,T,F):null;if(v){S.push(v);pap[q]=1;wide(q,-1)}continue}if(!pt||!a)continue}
      else if(!pt||!a)continue;
      if(f>2&&(hard?a<=f:a<f-3))continue; // downhill: this is the other side of the line (a soft glow rises slowly and unevenly, so it gets a little slack)
      pap[q]=1;
      if(a<250)wide(q,a-f>25?a+512:a)}}
  const u=pic.paper();
  if(u.soft){const M=new Uint8Array(W*H);for(let q=0;q<M.length;q++)if(pap[q]&&near(P,q*4,T,TOL))M[q]=1;const keep=new Uint8Array(M);finish(P,M,W,H,T,F);for(const v of S){const i=v[0]*4;P[i]=F[0];P[i+1]=F[1];P[i+2]=F[2];P[i+3]=255}u.x.putImageData(papImg,0,0);pap.set(keep)}
  if(flag){if(!u.b)u.b=new Uint8Array(W*H);for(const q of flag){u.b[q]=1;for(const n of [q-1,q+1,q-W,q+W])if(n>=0&&n<m.length&&m[n]!==1&&I[n*4+3]>2&&inkIs(I,n*4,F))u.b[n]=1}} // one pixel thicker, so nothing slips through corner to corner
  const rows=toRows(pap,W,H);if(!u.soft)paintRows(u.x,rows,hex,1,0,0);
  let inkRows=null;if(anyInk||S.length){for(let q=0,i=0;q<ink.length;q++,i+=4)if(ink[q]){I[i]=F[0];I[i+1]=F[1];I[i+2]=F[2]}putSplit(I,S);pic.ix.putImageData(inkImg,0,0);if(anyInk)inkRows=toRows(ink,W,H)}
  for(let q=0;q<m.length;q++)if(m[q]!==1)pap[q]=0;pic.stale=true;let fl=null;if(flag){const f=new Uint8Array(W*H);for(const q of flag)f[q]=1;fl=toRows(f,W,H)}
  let bx=[1e9,1e9,-1,-1];for(const R of [rows,inkRows||[]])for(let j=0;j<R.length;j+=3){if(R[j+1]<bx[0])bx[0]=R[j+1];if(R[j]<bx[1])bx[1]=R[j];if(R[j+2]+1>bx[2])bx[2]=R[j+2]+1;if(R[j]+1>bx[3])bx[3]=R[j]+1}
  return {rows,core:toRows(pap,W,H),inkRows,flagRows:fl,at:{s0,onInk,T},T,u:1000/W,x0:0,y0:0,box:bx};
}
/* zoomed in a lot: one pixel of the full picture is wider than a thin line, so the colour goes up to the line and stops, without peeping out on its other side */
function thinEdge(pic,info,hex,s,ox,oy){
  const W=pic.c.width,H=pic.c.height,m=new Uint8Array(W*H),put=(R,v)=>{for(let j=0;j<R.length;j+=3){const y0=Math.max(0,Math.ceil(R[j]*s+oy-.5)),y1=Math.min(H,Math.ceil((R[j]+1)*s+oy-.5)),x0=Math.max(0,Math.ceil(R[j+1]*s+ox-.5)),x1=Math.min(W,Math.ceil((R[j+2]+1)*s+ox-.5));if(x1>x0)for(let y=y0;y<y1;y++)m.fill(v,y*W+x0,y*W+x1)}};
  put(info.rows,1);put(info.core,2);const d=pic.ix.getImageData(0,0,W,H).data;let fr=[];
  const t=(q,L)=>{if(m[q]===1){m[q]=2;if(d[q*4+3]<250)L.push(q)}},all=(q,L)=>{const x=q%W;if(x>0)t(q-1,L);if(x<W-1)t(q+1,L);if(q>=W)t(q-W,L);if(q<W*(H-1))t(q+W,L)};
  const C=[];for(let q=0;q<m.length;q++)if(m[q]===2){const x=q%W;if((x>0&&m[q-1]===1)||(x<W-1&&m[q+1]===1)||(q>=W&&m[q-W]===1)||(q<W*(H-1)&&m[q+W]===1))C.push(q)}
  for(const q of C)all(q,fr);while(fr.length){const nx=[];for(const q of fr)all(q,nx);fr=nx}
  // the edge of the window can cut an area off from its middle: keep whatever touches it
  for(let q=0;q<m.length;q++)if(m[q]===1){const x=q%W,y=(q/W)|0;if((x<1||y<1||x>W-2||y>H-2)&&d[q*4+3]<250){m[q]=2;fr.push(q)}}
  while(fr.length){const nx=[];for(const q of fr)all(q,nx);fr=nx}
  for(let q=0;q<m.length;q++)if(m[q]===1)m[q]=0;
  paintRows(pic.u.x,toRows(m,W,H),hex,1,0,0);
}
/* the same fill in a zoomed window: the same places as in the full picture, with the sharp edges of the window's own lines */
function floodView(pic,info,hex,k,ox,oy){
  const s=k*info.u,W=pic.c.width,H=pic.c.height,T=info.T,F=rgb(hex),B=info.box;ox+=info.x0*k;oy+=info.y0*k;
  if(B[2]*s+ox<-4||B[3]*s+oy<-4||B[0]*s+ox>W+4||B[1]*s+oy>H+4)return; // nothing of it in this window
  const u=pic.paper();
  if(u.soft)softView(u.x,info,hex,k,ox,oy);else if(s<2.5)paintRows(u.x,info.rows,hex,s,ox,oy);else thinEdge(pic,info,hex,s,ox,oy);
  if(info.inkRows){const img=pic.ix.getImageData(0,0,W,H),d=img.data,may=new Uint8Array(W*H),R=info.inkRows,g=Math.ceil(s*1.2);let any=false;
    for(let j=0;j<R.length;j+=3){const y0=Math.max(0,Math.ceil(R[j]*s+oy-.5)-g),y1=Math.min(H-1,Math.ceil((R[j]+1)*s+oy-.5)-1+g),x0=Math.max(0,Math.ceil(R[j+1]*s+ox-.5)-g),x1=Math.min(W-1,Math.ceil((R[j+2]+1)*s+ox-.5)-1+g);if(y1<y0||x1<x0)continue;any=true;for(let y=y0;y<=y1;y++)may.fill(1,y*W+x0,y*W+x1+1)}
    if(any){const hit=[];for(let q=0,i=0;q<may.length;q++,i+=4)if(may[q]===1&&inkIs(d,i,T)){may[q]=2;hit.push(q)}
      const S=[];let fr=hit;for(let p=0;p<3&&fr.length;p++){const nx=[];const t=q=>{if(may[q]===1){may[q]=3;if(d[q*4+3]>=250){const v=split(d,q,W,H,T,F);if(v){S.push(v);nx.push(q)}}}};for(const q of fr){if(d[q*4+3]<250)continue;const x=q%W;if(x>0)t(q-1);if(x<W-1)t(q+1);if(q>=W)t(q-W);if(q<W*(H-1))t(q+W)}fr=nx}
      for(const q of hit){const i=q*4;d[i]=F[0];d[i+1]=F[1];d[i+2]=F[2]}putSplit(d,S);pic.ix.putImageData(img,0,0);
      if(S.length){u.x.fillStyle=hex;for(const v of S)u.x.fillRect(v[0]%W,(v[0]/W)|0,1,1)}}}
  // outlines that now have the colour of their own fill, for the next fill (only pictures that work fills out need it)
  if(info.flagRows&&(!pic.v||pic.near)){const d=pic.ix.getImageData(0,0,W,H).data,R=info.flagRows;if(!u.b)u.b=new Uint8Array(W*H);for(let j=0;j<R.length;j+=3){const y0=Math.max(0,Math.floor(R[j]*s+oy)-1),y1=Math.min(H-1,Math.ceil((R[j]+1)*s+oy)),x0=Math.max(0,Math.floor(R[j+1]*s+ox)-1),x1=Math.min(W-1,Math.ceil((R[j+2]+1)*s+ox));for(let y=y0;y<=y1;y++)for(let q=y*W+x0,z=y*W+x1;q<=z;q++)if(d[q*4+3]>2&&inkIs(d,q*4,F))u.b[q]=1}}
  pic.stale=true;
}
/* the paper has soft edges of its own (a photo under it, or marker on it): find the area again by colour in the window */
function softView(c,info,hex,k,ox,oy){
  const W=c.canvas.width,H=c.canvas.height,img=c.getImageData(0,0,W,H),d=img.data,u=new Uint32Array(d.buffer),T=info.T,F=rgb(hex),t32=(255<<24|T[2]<<16|T[1]<<8|T[0])>>>0,m=new Uint8Array(W*H),s=k*info.u,R=info.rows;
  const ok=p=>{if(u[p]===t32)return true;const i=p*4;return d[i+3]===255&&Math.abs(d[i]-T[0])+Math.abs(d[i+1]-T[1])+Math.abs(d[i+2]-T[2])<=TOL};
  let any=false;for(let j=0;j<R.length;j+=3){const y0=Math.max(0,Math.ceil(R[j]*s+oy-.5)),y1=Math.min(H-1,Math.ceil((R[j]+1)*s+oy-.5)-1);if(y1<0||y0>=H||y1<y0)continue;const x0=Math.max(0,Math.ceil(R[j+1]*s+ox-.5)),x1=Math.min(W-1,Math.ceil((R[j+2]+1)*s+ox-.5)-1);if(x1<x0)continue;
    for(let y=y0;y<=y1;y++)for(let q=y*W+x0,z=y*W+x1;q<=z;q++)if(ok(q)){m[q]=1;any=true}}
  if(!any)return;
  let fr=[];for(let y=0,q=0;y<H;y++)for(let x=0;x<W;x++,q++)if(m[q]===1&&((x>0&&!m[q-1]&&ok(q-1))||(x<W-1&&!m[q+1]&&ok(q+1))||(y>0&&!m[q-W]&&ok(q-W))||(y<H-1&&!m[q+W]&&ok(q+W))))fr.push(q);
  for(let g=Math.ceil(3*s);g>0&&fr.length;g--){const nx=[];for(const q of fr){const x=q%W;if(x>0&&!m[q-1]&&ok(q-1)){m[q-1]=1;nx.push(q-1)}if(x<W-1&&!m[q+1]&&ok(q+1)){m[q+1]=1;nx.push(q+1)}if(q>=W&&!m[q-W]&&ok(q-W)){m[q-W]=1;nx.push(q-W)}if(q<W*(H-1)&&!m[q+W]&&ok(q+W)){m[q+W]=1;nx.push(q+W)}}fr=nx}
  finish(d,m,W,H,T,F);c.putImageData(img,0,0);
}

/* ---------- a picture made of ops, with quick undo ----------
   It keeps a few copies from along the way (always one from just before the newest op). Undo goes back to the nearest copy instead of painting everything again. */
const SEEN=new WeakMap(); // fill op -> what came before it and what it covered, so painting again from the start is quick
const lost=c=>{try{return c.width>2&&c.getContext('2d').getImageData(0,0,1,1).data[3]===0}catch(e){return false}}; // older phones can throw a picture away when memory is short
/* ---------- a fill worked out up close ----------
   The full picture is 1600 pixels: a very small or thin shape is only a few of them, too rough to see where it ends. So a fill made while zoomed in (s.z),
   or one that lands beside a line, is worked out in a detailed window around the finger. If the area is bigger than that window, the full picture does it, starting from the right place. */
const NEAR=1000,STEPS=[2,3,4,6,8,12,16,20];let near1=null;
function closeUp(pic,list,i,s){
  const z=+s.z||1,thin=list.slice(0,i).some(o=>o.t==='s'&&o.w<1.6),r=thin?26:3;
  if(z<1.5){const W=pic.c.width,k=W/1000,x=Math.min(W-1,s.x*k|0),y=Math.min(pic.c.height-1,s.y*k|0),d=pic.ix.getImageData(x-r,y-r,2*r+1,2*r+1).data;let hit=false;for(let j=3;j<d.length;j+=4)if(d[j]>2){hit=true;break}if(!hit)return null}
  let out=null;for(const v of [...new Set([...(thin?[20]:[]),z<1.5?6:STEPS.find(v=>v>=z-.01)||20])]){ // very thin lines: look as close as possible first
    const q=Math.max(2.4,.8*v),st=NEAR/8/q,x0=Math.round((s.x-NEAR/2/q)/st)*st,y0=Math.round((s.y-NEAR/2/q)/st)*st;
    const L=near1||(near1=new Picture(NEAR,NEAR,0));L.near=true;if(L.bg!==pic.bg){L.reset();L.bg=pic.bg}L.view(NEAR,NEAR,q,-x0*q,-y0*q);L.render(list.slice(0,i));
    const f=flood(L,(s.x-x0)*q,(s.y-y0)*q,s.c,{edge:true});if(!f)return {none:true};
    if(f.big){out={big:{...f.big,q,x0,y0}};continue}
    L.done.push(s);L.flush();f.u=1/q;f.x0=x0;f.y0=y0;return {info:f}}
  return out;
}
const FILL=new WeakMap(); // fill op -> the area it covered in the full picture
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export class Picture{
  constructor(w,h,keep=2){this.near=false;this.c=mkC(w,h);this.x=this.c.getContext('2d');this.i=mkC(1,1);this.ix=this.i.getContext('2d');this.u=null;this.stale=false;this.keep=keep;this.snaps=[];this.pool=[];this.done=[];this.bg=null;this.v=null;this.fresh=false;this.fut=[]}
  /* the paper is shared between copies and only copied when a fill is about to change it (n = how many use it) */
  _new(){const c=this.pool.pop()||mkC(this.c.width,this.c.height),x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';return {c,x,b:null,soft:false,n:1}}
  _drop(u){if(u&&--u.n<=0)this.pool.push(u.c)}
  _let(s){this.pool.push(s.c);this._drop(s.u)}
  paper(){const u=this.u;if(u.n<2)return u;const v=this._new();v.x.globalCompositeOperation='copy';v.x.drawImage(u.c,0,0);v.x.globalCompositeOperation='source-over';v.soft=u.soft;v.b=u.b&&u.b.slice();u.n--;return this.u=v}
  flush(){if(!this.stale)return;const x=this.x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.drawImage(this.u.c,0,0);x.globalCompositeOperation='source-over';x.drawImage(this.i,0,0);this.stale=false}
  free(){if(near1&&near1!==this){near1.free();near1=null}this.reset();this.pool.forEach(c=>{c.width=c.height=0});this.pool=[];this.i.width=this.i.height=1} // give the memory back when the board closes
  reset(){for(const s of [...this.snaps,...this.fut])this._let(s);if(this.u){this._drop(this.u);this.u=null}this.snaps=[];this.fut=[];this.done=[];this.fresh=false}
  view(w,h,k,ox,oy){const v=this.v;if(v&&v.k===k&&v.ox===ox&&v.oy===oy&&this.c.width===w&&this.c.height===h)return;this.reset();if(this.c.width!==w||this.c.height!==h){this.c.width=w;this.c.height=h;this.pool.forEach(c=>{c.width=c.height=0});this.pool=[]}this.v={k,ox,oy}}
  _clear(){const W=this.c.width,H=this.c.height;if(this.i.width!==W||this.i.height!==H){this.i.width=W;this.i.height=H}else{this.ix.setTransform(1,0,0,1,0,0);this.ix.clearRect(0,0,W,H)}
    this._drop(this.u);const u=this.u=this._new(),x=u.x,v=this.v||{k:W/1000,ox:0,oy:0};u.soft=!!this.bg;x.clearRect(0,0,W,H);x.fillStyle='#fff';if(this.v){x.fillRect(v.ox,v.oy,1000*v.k,1000*v.k);if(this.bg)x.drawImage(this.bg,v.ox,v.oy,1000*v.k,1000*v.k)}else{x.fillRect(0,0,W,H);if(this.bg)x.drawImage(this.bg,0,0,W,H)}this.fresh=true;this.stale=true}
  _copy(){const c=this.pool.pop()||mkC(this.c.width,this.c.height),x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.drawImage(this.i,0,0);x.globalCompositeOperation='source-over';this.u.n++;return {c,u:this.u}}
  _back(s){const x=this.ix;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(s.c,0,0);x.globalCompositeOperation='source-over';if(this.u!==s.u){this._drop(this.u);s.u.n++;this.u=s.u}this.stale=true}
  _snap(n){if(!n||!this.keep||this.snaps.some(s=>s.n===n))return;if(this.snaps.length>=this.keep){ // drop the one closest to its neighbour, keep the newest
      let bi=0,bd=1e9;for(let i=0;i<this.snaps.length-1;i++){const d=this.snaps[i+1].n-(i?this.snaps[i-1].n:0);if(d<bd){bd=d;bi=i}}this._let(this.snaps.splice(bi,1)[0])}
    this.snaps.push({n,...this._copy()});this.snaps.sort((a,b)=>a.n-b.n)}
  _on(x,s){const v=this.v;x.save();if(v){x.beginPath();x.rect(v.ox,v.oy,1000*v.k,1000*v.k);x.clip();x.setTransform(1,0,0,1,v.ox,v.oy)}const k=v?v.k:this.c.width/1000;if(s.t==='g')paintPoly(x,s,k);else paintStroke(x,s,k);x.restore()}
  _op(s,list,i){
    if(s.t==='f'){
      if(this.v){const f=FILL.get(s);if(f)floodView(this,f,s.c,this.v.k,this.v.ox,this.v.oy);return}
      const k=this.c.width/1000,old=SEEN.get(s);
      if(old&&old.bg===this.bg&&old.L.length===i&&old.L.every((o,j)=>o===list[j])){if(old.near){FILL.set(s,old.f);floodView(this,old.f,s.c,k,0,0)}else if(old.f)FILL.set(s,flood(this,s.x*k,s.y*k,s.c,{at:old.f.at})||old.f);else FILL.delete(s);return} // the same painting as last time: no need to work it out again
      const n=closeUp(this,list,i,s);let f=null;
      if(n&&n.info){f=n.info;FILL.set(s,f);floodView(this,f,s.c,k,0,0)}
      else if(!(n&&n.none)){f=flood(this,s.x*k,s.y*k,s.c,n?{big:n.big}:{});if(f)FILL.set(s,f)}
      if(!f)FILL.delete(s);SEEN.set(s,{L:list.slice(0,i),f,near:!!(n&&n.info),bg:this.bg});return}
    if(s.b==='h'){ // the marker tints what is under it, lines too: that part of the picture goes to the paper as it looks now
      this.flush();const u=this.paper(),t=this._new(),z={...s,b:'H'};this._on(t.x,z);
      const m=this._new();m.x.globalCompositeOperation='copy';m.x.drawImage(this.c,0,0);m.x.globalCompositeOperation='source-over';this._on(m.x,s);m.x.globalCompositeOperation='destination-in';m.x.drawImage(t.c,0,0);
      u.x.setTransform(1,0,0,1,0,0);u.x.drawImage(m.c,0,0);u.soft=true;const x=this.ix;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.drawImage(t.c,0,0);x.globalCompositeOperation='source-over';this._drop(t);this._drop(m)}
    else this._on(this.ix,s);
    this.stale=true}
  /* bring the picture to this list of ops. ms = stop after about that long (true = finished) */
  render(list,ms){
    let p=0;const D=this.done;while(p<D.length&&p<list.length&&D[p]===list[p])p++;
    if(this.fresh&&p===list.length&&D.length>p&&D.length-p<=2&&D[D.length-1].t==='f'){this.fut.push({...this._copy(),L:D.slice()});if(this.fut.length>1)this._let(this.fut.shift())} // undoing a fill: remember how it looked, so Redo is instant
    if(p<D.length||!this.fresh){while(this.snaps.length&&this.snaps[this.snaps.length-1].n>p)this._let(this.snaps.pop());
      const s=this.snaps[this.snaps.length-1];if(s){this._back(s);p=s.n}else{this._clear();p=0}}
    const t0=performance.now();this.done=list.slice(0,p);
    for(let i=p;i<list.length;i++){if(ms&&i>p&&performance.now()-t0>ms)return false;if(i===list.length-1||list[i].t==='f'||i%12===0)this._snap(i);
      const fi=list[i].t==='f'?this.fut.findIndex(f=>f.L.length===i+1&&f.L.every((o,j)=>o===list[j])):-1;
      if(fi>=0){const f=this.fut.splice(fi,1)[0];this._back(f);this._let(f)}else this._op(list[i],list,i);this.done.push(list[i])}
    this.flush();return true}
}

/* ---------- what you see: the board on the screen, the line under your finger, and a sharp picture while zoomed ----------
   o.cv the board canvas · o.wrap the box around it · o.ops() the list · o.cur() the line being drawn · o.zoom() {z,x,y} · o.size() its size on screen · o.pic the full Picture */
export function makeScreen(o){
  const {cv,wrap,pic}=o,ctx=cv.getContext('2d'),vw=document.createElement('canvas'),vx=vw.getContext('2d'),V=new Picture(2,2,1);vw.className='zoomv';vw.hidden=true;vw.style.cssText='position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0';cv.after(vw);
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
    const P=place();dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2e6/(P.w*P.h)));const W=Math.round(P.w*dpr),H=Math.round(P.h*dpr),k=o.size()*P.z*dpr/1000;V.bg=pic.bg;V.view(W,H,k,P.x*dpr,P.y*dpr);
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
