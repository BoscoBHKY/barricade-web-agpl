/* Polygon Barricade UI, multi-pawn (uses polyengine.js + polyengine2.js + polypenta.js + polysquare.js) */
const $=id=>document.getElementById(id);
const cv=$('pboard'),ctx=cv.getContext('2d');
const COLS=['#4aa3ff','#ff6b6b','#5fd38d','#ffcf4a','#c58bff','#ff9ad5'];
const NAMES=['Blue 藍','Red 紅','Green 綠','Yellow 黃','Purple 紫','Pink 粉'];
const statusEl=$('pstatus'),infoEl=$('pinfo'),noteEl=$('pnote');
let G=null,S=null,SZ=32,OX=280,OY=260;
let over=false,busy=false,hover=null,tok=0,raf=0,fx=[],humans=1,aiLevel=2,pawnPx=new Map(),lastFin=0,pwSel=-1;
const isHuman=i=>i<humans;
const nodeXY=(q,r)=>(G&&G.xy)?G.xy[q]:pxu(q,r);
const px=(q,r)=>{const p=nodeXY(q,r);return [OX+SZ*p[0],OY+SZ*p[1]];};
const tag=i=>'P'+(i+1)+' ('+NAMES[i]+(isHuman(i)?', human':', bot')+')';
(function(){const o=$('pplayers').options[1];if(o&&o.value==='4')o.textContent='4 (square 正方形)';})();

/* ---------- pawn settings (closure, avoids name clashes) ---------- */
const PW=(function(){
  const cfg={c:[],sj:false},cache={};
  try{const o=JSON.parse(localStorage.getItem('polyPawns'));if(o){cfg.c=Array.isArray(o.c)?o.c:[];cfg.sj=!!o.sj;}}catch(e){}
  const save=()=>{try{localStorage.setItem('polyPawns',JSON.stringify(cfg));}catch(e){}};
  const maxFor=n=>cache[n]||(cache[n]=makeBoard(n).maxPawns);
  const maxP=()=>maxFor(+$('pplayers').value);
  const clampN=v=>Math.max(1,Math.min(maxP(),Math.round(+v)||1));
  const cnt=i=>clampN(cfg.c[i]||1);
  const nHuman=()=>(+$('pplayers').value)-(+$('pbots').value);
  const panel=document.createElement('details');
  panel.id='pwpanel';panel.open=true;
  panel.style.cssText='max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px';
  panel.innerHTML='<summary style="cursor:pointer;font-weight:bold">每位玩家的棋子數 Pawns per player</summary><div id="pwRows"></div><div id="pwGrp"></div>';
  const anchor=$('guide');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(panel,anchor);else document.body.appendChild(panel);
  $('pwGrp').innerHTML='<input id="pwNum" type="number" min="1" max="3" value="1" style="width:48px"> <select id="pwWho"><option value="all">所有玩家</option><option value="human">所有真人</option><option value="ai">所有電腦</option></select> <button id="pwApply">套用</button> <button id="pwReset">全部恢復預設</button> <button id="pwNew">開始新的一局</button><br><label><input type="checkbox" id="pwSj"> 自己的棋子可跳過 (不勾選則自己的棋子擋路)</label><div id="pwHint" style="font-size:12px;opacity:.7"></div>';
  function build(){
    const n=+$('pplayers').value,mx=maxP(),h=nHuman(),rows=$('pwRows');
    rows.innerHTML='';
    $('pwNum').max=mx;
    if(+$('pwNum').value>mx)$('pwNum').value=mx;
    $('pwHint').textContent='每人 1 到 '+mx+' 顆 (一邊的格數減 2，兩個角落不放棋)，新的一局開始時才生效。';
    for(let i=0;i<n;i++){
      const d=document.createElement('label');
      d.style.cssText='display:inline-block;margin:4px 10px 4px 0;color:'+COLS[i];
      d.textContent='P'+(i+1)+(i<h?' 真人 ':' 電腦 ');
      const inp=document.createElement('input');
      inp.type='number';inp.min=1;inp.max=mx;inp.style.width='48px';inp.value=cnt(i);
      inp.onchange=()=>{cfg.c[i]=clampN(inp.value);inp.value=cfg.c[i];save();};
      d.appendChild(inp);rows.appendChild(d);
    }
  }
  $('pwSj').checked=cfg.sj;
  $('pwSj').onchange=()=>{cfg.sj=$('pwSj').checked;save();};
  $('pwApply').onclick=()=>{
    const v=clampN($('pwNum').value),who=$('pwWho').value,n=+$('pplayers').value,h=nHuman();
    for(let i=0;i<n;i++){
      if(who==='all'||(who==='human'&&i<h)||(who==='ai'&&i>=h))cfg.c[i]=v;
    }
    save();build();
  };
  $('pwReset').onclick=()=>{cfg.c=[];cfg.sj=false;$('pwSj').checked=false;save();build();};
  $('pwNew').onclick=()=>newGame();
  return {cnt,build,sj:()=>cfg.sj};
})();

/* ---------- sound ---------- */
let actx=null,muted=false;
try{muted=localStorage.getItem('muted')==='1';}catch(e){}
function audio(){
  if(!actx){try{actx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(actx&&actx.state==='suspended')actx.resume();
  return actx;
}
function tone(f,d,type,vol,delay,slide){
  if(muted)return;
  const c=audio();if(!c)return;
  const t0=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
  g.gain.setValueAtTime(vol||0.15,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
  o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+0.02);
}
const SFX={
  move:()=>tone(520,.09,'sine',.15,0,780),
  wall:()=>{tone(160,.14,'square',.1,0,70);tone(900,.04,'triangle',.08,0);},
  bad:()=>tone(130,.16,'sawtooth',.08),
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.18,i*.12))
};
const sfx=n=>{if(SFX[n])SFX[n]();};
const muteBtn=$('pmute');
const muteLabel=()=>{muteBtn.textContent=muted?'SFX: OFF':'SFX: ON';};
muteBtn.onclick=()=>{muted=!muted;try{localStorage.setItem('muted',muted?'1':'0');}catch(e){}muteLabel();if(!muted)sfx('move');};
muteLabel();

/* ---------- geometry ---------- */
function setupBoard(n){
  G=makeBoard(n);
  let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
  for(const [q,r] of G.cells){const p=nodeXY(q,r);minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1]);}
  SZ=Math.min(32,520/(maxx-minx+2),480/(maxy-miny+2));
  OX=280-SZ*(minx+maxx)/2;OY=260-SZ*(miny+maxy)/2;
}
function edgeSeg(e){
  const [a,b]=e.split('|').map(s=>s.split(',').map(Number));
  const A=px(a[0],a[1]),B=px(b[0],b[1]);
  const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);
  const nx=-dy/L,ny=dx/L,h=SZ*((G&&G.wallK)||1)/2;
  return [mx+nx*h,my+ny*h,mx-nx*h,my-ny*h];
}
function cellPath(x,y,s){
  ctx.beginPath();
  if(G&&G.round){ctx.arc(x,y,SZ*0.62,0,7);return;}
  if(G&&G.square){const h=SZ*1.7320508*0.42;ctx.rect(x-h,y-h,2*h,2*h);return;}
  for(let k=0;k<6;k++){
    const a=Math.PI/180*(60*k-30);
    const X=x+s*Math.cos(a),Y=y+s*Math.sin(a);
    if(k===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
  }
  ctx.closePath();
}
function pos(e){
  const r=cv.getBoundingClientRect(),k=cv.width/r.width;
  return [(e.clientX-r.left)*k,(e.clientY-r.top)*k];
}
function locate(mx,my){
  if(G.square){
    const U=1.7320508,N=G.N,gx=(mx-OX)/(SZ*U),gy=(my-OY)/(SZ*U);
    const rx=Math.round(gx),ry=Math.round(gy);
    if(rx>=0&&ry>=0&&rx<N&&ry<N&&Math.abs(gx-rx)<0.42&&Math.abs(gy-ry)<0.42)return {t:'m',q:ry*N+rx,r:0};
    if(gx<-0.5||gy<-0.5||gx>N-0.5||gy>N-0.5)return null;
    const cx=Math.max(0,Math.min(N-2,Math.round(gx-0.5))),cy=Math.max(0,Math.min(N-2,Math.round(gy-0.5)));
    const dx=gx-(cx+0.5),dy=gy-(cy+0.5);
    return {t:'w',ti:(cy*(N-1)+cx)*2+(Math.abs(dy)<Math.abs(dx)?0:1),skip:2};
  }
  let bc=null,bd=1e9;
  for(const [q,r] of G.cells){const [x,y]=px(q,r),d=Math.hypot(mx-x,my-y);if(d<bd){bd=d;bc=[q,r];}}
  if(bd<SZ*0.6)return {t:'m',q:bc[0],r:bc[1]};
  let bt=-1,btd=1e9;
  G.tri.forEach((t,ti)=>{
    const P=t.cells.map(c=>px(c[0],c[1]));
    const x=(P[0][0]+P[1][0]+P[2][0])/3,y=(P[0][1]+P[1][1]+P[2][1])/3,d=Math.hypot(mx-x,my-y);
    if(d<btd){btd=d;bt=ti;}
  });
  if(bt<0||btd>SZ*0.8)return null;
  const t=G.tri[bt];
  const mids=[[0,1],[1,2],[2,0]].map(([i,j])=>{
    const A=px(t.cells[i][0],t.cells[i][1]),B=px(t.cells[j][0],t.cells[j][1]);
    return [(A[0]+B[0])/2,(A[1]+B[1])/2];
  });
  let skip=0,far=-1;
  mids.forEach((m,i)=>{const d=Math.hypot(mx-m[0],my-m[1]);if(d>far){far=d;skip=i;}});
  return {t:'w',ti:bt,skip};
}

/* ---------- drawing ---------- */
function drawEdges(edges,col,w){
  ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';
  for(const e of edges){const [x1,y1,x2,y2]=edgeSeg(e);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  ctx.restore();
}
function resultText(){
  const r=G.ranking(S),parts=[];
  r.finished.forEach((i,k)=>parts.push('#'+(k+1)+' '+tag(i)));
  r.rest.forEach((x,k)=>parts.push('#'+(r.finished.length+k+1)+' '+tag(x.i)+' (not finished, '+x.d+' steps left)'));
  return 'Game over 遊戲結束 — '+parts.join(' | ');
}
function pwGetSel(){
  const p=S.p[S.turn];
  if(!p.pw.length)return -1;
  if(p.pw.length===1)return 0;
  return pwSel>=0&&pwSel<p.pw.length?pwSel:-1;
}
function draw(){
  const now=performance.now();
  ctx.clearRect(0,0,cv.width,cv.height);
  if(G.round){
    ctx.save();ctx.strokeStyle='#9aa0b4';ctx.lineWidth=3;ctx.lineCap='round';
    for(const e of G.edgeTri.keys()){
      const [a,b]=e.split('|').map(s=>s.split(',').map(Number));
      const A=px(a[0],a[1]),B=px(b[0],b[1]);
      ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();
    }
    ctx.restore();
  }
  const humanTurn=!over&&!busy&&isHuman(S.turn),gs=humanTurn?pwGetSel():-1;
  const legal=gs>=0?new Set(G.moves(S,S.turn,gs).map(c=>pck(c[0],c[1]))):new Set();
  for(const [q,r] of G.cells){
    const [x,y]=px(q,r);
    cellPath(x,y,SZ-1);ctx.fillStyle='rgba(68,68,79,.9)';ctx.fill();
    G.goals.forEach((g,i)=>{if(!S.p[i].done&&g.has(pck(q,r))){cellPath(x,y,SZ-1);ctx.fillStyle=COLS[i]+'33';ctx.fill();}});
    if(legal.has(pck(q,r))){cellPath(x,y,SZ-1);ctx.fillStyle='rgba(120,255,160,'+(0.35+0.15*Math.sin(now/200))+')';ctx.fill();}
    cellPath(x,y,SZ-1);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.stroke();
  }
  for(const w of S.walls)drawEdges(G.tri[w.ti].edges.filter((e,i)=>i!==w.skip),'#e8b04a',Math.max(4,SZ/5));
  if(hover&&hover.t==='w'&&humanTurn&&S.p[S.turn].w>0){
    const ok=G.wallLegal(S,hover.ti,hover.skip);
    drawEdges(G.tri[hover.ti].edges.filter((e,i)=>i!==hover.skip),ok?'rgba(255,255,255,.75)':'rgba(255,60,60,.75)',Math.max(4,SZ/5));
  }
  const R=SZ*(G.square?0.62:0.47);
  S.p.forEach((p,i)=>p.pw.forEach((q,k)=>{
    const [x,y]=pawnPx.get(q.id)||px(q.q,q.r),cur=i===S.turn&&!over,isSel=cur&&humanTurn&&k===gs;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+R*0.65,R*0.85,R*0.33,0,0,7);ctx.fill();
    ctx.fillStyle=COLS[i];ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
    ctx.strokeStyle=isSel?'#ffff66':(cur?'#fff':'rgba(255,255,255,.5)');ctx.lineWidth=isSel?5:(cur?3:2);ctx.stroke();
    ctx.fillStyle='#111';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((isHuman(i)?'':'⚙')+String(i+1),x,y+1);
  }));
  fx=fx.filter(f=>now-f.t<1500);
  for(const f of fx){
    const age=now-f.t;
    ctx.save();ctx.globalAlpha=1-age/1500;ctx.strokeStyle=f.col;ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(f.x,f.y,R+age/1500*70,0,7);ctx.stroke();ctx.restore();
  }
  if(over){statusEl.textContent=resultText();statusEl.style.color='#fff';}
  else{
    statusEl.textContent=tag(S.turn)+(isHuman(S.turn)?' - your turn 輪到你':' - thinking...');
    statusEl.style.color=COLS[S.turn];
  }
  infoEl.textContent=S.p.map((p,i)=>'P'+(i+1)+(isHuman(i)?'':'⚙')+': '+(p.done?'finished #'+(S.order.indexOf(i)+1):'walls '+p.w+', 已到達 '+(p.tot-p.pw.length)+'/'+p.tot+', path '+G.dist(S,i))).join('   |   ');
}
function kick(){if(!raf)raf=requestAnimationFrame(loop);}
function loop(){
  raf=0;let again=false;
  S.p.forEach(p=>p.pw.forEach(q=>{
    const [tx,ty]=px(q.q,q.r),a=pawnPx.get(q.id);
    if(!a){pawnPx.set(q.id,[tx,ty]);return;}
    const dx=tx-a[0],dy=ty-a[1];
    if(Math.abs(dx)<.5&&Math.abs(dy)<.5){a[0]=tx;a[1]=ty;}else{a[0]+=dx*.3;a[1]+=dy*.3;again=true;}
  }));
  if(fx.length)again=true;
  draw();
  if(again)kick();
}

/* ---------- game flow ---------- */
function note(t){noteEl.textContent=t;}
function fillBots(n,val){
  const sel=$('pbots');sel.innerHTML='';
  for(let b=0;b<=n-1;b++){const o=document.createElement('option');o.value=b;o.textContent=b+' bot'+(b===1?'':'s')+' / '+(n-b)+' human'+(n-b===1?'':'s');sel.appendChild(o);}
  sel.value=String(Math.max(0,Math.min(n-1,val)));
}
function newGame(){
  tok++;
  const n=+$('pplayers').value;
  humans=n-(+$('pbots').value);
  aiLevel=+$('plevel').value;
  setupBoard(n);
  S=G.newState(Array.from({length:n},(_,i)=>PW.cnt(i)),PW.sj());
  over=false;busy=false;hover=null;fx=[];lastFin=0;pwSel=-1;
  pawnPx=new Map();
  S.p.forEach(p=>p.pw.forEach(q=>pawnPx.set(q.id,px(q.q,q.r).slice())));
  note(G.spec.name+' — '+n+' players: P1-P'+humans+' human'+(humans===1?'':'s (take turns on this device)')+(humans<n?', P'+(humans+1)+'-P'+n+' bots. The game continues until every human has finished.':'. No bots: the game ends when one player is left.')+' 每人所有棋子到達才算完成 A player finishes when all pawns arrive.');
  PW.build();kick();maybeAI();
}
function commit(a){
  const who=S.turn,before=S.p[who].pw.length;
  S=G.apply(S,a);
  if(a.t==='m'&&S.p[who].pw.length<before){
    const [x,y]=px(a.q,a.r);
    fx.push({t:performance.now(),x,y,col:COLS[who]});
  }
  sfx(a.t==='w'?'wall':'move');
}
function afterMove(passes){
  pwSel=-1;
  if(S.order.length>lastFin){
    const who=S.order[S.order.length-1];
    note(tag(who)+' finished #'+S.order.length+'!');
    setTimeout(()=>sfx('win'),150);
    lastFin=S.order.length;
  }
  over=G.over(S,isHuman,humans<S.n);
  kick();
  if(over)return;
  if(G.actions(S).length===0&&(passes||0)<S.n){
    const who=S.turn;
    S=G.clone(S);S.turn=G.next(S,S.turn);
    note(tag(who)+' has no legal move and is skipped 無法行動,跳過');
    afterMove((passes||0)+1);return;
  }
  maybeAI();
}
function maybeAI(){
  if(over||isHuman(S.turn))return;
  busy=true;kick();
  const my=tok;
  setTimeout(()=>{
    if(my!==tok)return;
    const a=G.ai(S,aiLevel);
    busy=false;
    if(a)commit(a);
    else{S=G.clone(S);S.turn=G.next(S,S.turn);}
    afterMove(0);
  },450);
}
cv.addEventListener('mousemove',e=>{const [x,y]=pos(e);hover=locate(x,y);if(!raf)draw();});
cv.addEventListener('mouseleave',()=>{hover=null;if(!raf)draw();});
cv.addEventListener('click',e=>{
  audio();
  if(over||busy||!isHuman(S.turn))return;
  const [x,y]=pos(e),a=locate(x,y);
  if(!a)return;
  if(a.t==='m'){
    const k=S.p[S.turn].pw.findIndex(q=>q.q===a.q&&q.r===a.r);
    if(k>=0){pwSel=k;sfx('move');kick();return;}
    const gs=pwGetSel();
    if(gs<0||!G.moves(S,S.turn,gs).some(c=>c[0]===a.q&&c[1]===a.r)){sfx('bad');return;}
    commit({t:'m',pi:gs,q:a.q,r:a.r});
  }else{
    if(!G.wallLegal(S,a.ti,a.skip)){sfx('bad');return;}
    commit({t:'w',ti:a.ti,skip:a.skip});
  }
  afterMove(0);
});
$('pnew').onclick=newGame;
$('pplayers').onchange=()=>{const n=+$('pplayers').value;fillBots(n,n-1);newGame();};
['pbots','plevel'].forEach(id=>{$(id).onchange=newGame;});
fillBots(+$('pplayers').value,+$('pplayers').value-1);
newGame();
