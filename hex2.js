/* Hex Barricade UI, multi-pawn (uses hexengine.js + hexengine2.js) */
const $=id=>document.getElementById(id);
const cv=$('hboard'),ctx=cv.getContext('2d');
const SQ=Math.sqrt(3);
const SZ=Math.min(32,540/(SQ*(2*HR+1)),500/(3*HR+2)),CX=280,CY=260;
const COLS=['#4aa3ff','#ff6b6b','#5fd38d','#ffcf4a'];
const NAMES=['Blue 藍','Red 紅','Green 綠','Yellow 黃'];
const px=(q,r)=>[CX+SZ*SQ*(q+r/2),CY+SZ*1.5*r];
const statusEl=$('hstatus'),infoEl=$('hinfo'),noteEl=$('hnote');
let S=mNew(2,[1,1],false),over=false,busy=false,hover=null,tok=0,raf=0,pwSel=-1;
let hotseat=false,aiLevel=2;
const isHuman=i=>hotseat||i===0;

/* ---------- settings (kept in a closure to avoid name clashes) ---------- */
const PW=(function(){
  const cfg={c:[],sj:false};
  try{const o=JSON.parse(localStorage.getItem('hexPawns'));if(o){cfg.c=Array.isArray(o.c)?o.c:[];cfg.sj=!!o.sj;}}catch(e){}
  const save=()=>{try{localStorage.setItem('hexPawns',JSON.stringify(cfg));}catch(e){}};
  const maxP=()=>mMax(+$('hplayers').value);
  const clampN=v=>Math.max(1,Math.min(maxP(),Math.round(+v)||1));
  const cnt=i=>clampN(cfg.c[i]||1);
  const panel=document.createElement('details');
  panel.id='pwpanel';
  panel.open=true;
  panel.style.cssText='max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px';
  panel.innerHTML='<summary style="cursor:pointer;font-weight:bold">每位玩家的棋子數 Pawns per player</summary><div id="pwRows"></div><div id="pwGrp"></div>';
  const anchor=$('guide');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(panel,anchor);else document.body.appendChild(panel);
  $('pwGrp').innerHTML='<input id="pwNum" type="number" min="1" max="5" value="1" style="width:48px"> <select id="pwWho"><option value="all">所有玩家</option><option value="human">所有真人</option><option value="ai">所有電腦</option></select> <button id="pwApply">套用</button> <button id="pwReset">全部恢復預設</button> <button id="pwNew">開始新的一局</button><br><label><input type="checkbox" id="pwSj"> 自己的棋子可跳過 (不勾選則自己的棋子擋路)</label><div id="pwHint" style="font-size:12px;opacity:.7"></div>';
  function build(){
    const n=+$('hplayers').value,mx=maxP(),rows=$('pwRows');
    rows.innerHTML='';
    $('pwNum').max=mx;
    if(+$('pwNum').value>mx)$('pwNum').value=mx;
    $('pwHint').textContent='每人 1 到 '+mx+' 顆，新的一局開始時才生效。'+(n===4?' (4 人局相鄰兩邊共用角落格，上限比其他人數少 1 顆)':'');
    for(let i=0;i<n;i++){
      const d=document.createElement('label');
      d.style.cssText='display:inline-block;margin:4px 10px 4px 0;color:'+COLS[i];
      d.textContent='P'+(i+1)+(isHuman(i)?' 真人 ':' 電腦 ');
      const inp=document.createElement('input');
      inp.type='number';inp.min=1;inp.max=mx;inp.style.width='48px';inp.value=cnt(i);
      inp.onchange=()=>{cfg.c[i]=clampN(inp.value);inp.value=cfg.c[i];save();};
      d.appendChild(inp);rows.appendChild(d);
    }
  }
  $('pwSj').checked=cfg.sj;
  $('pwSj').onchange=()=>{cfg.sj=$('pwSj').checked;save();};
  $('pwApply').onclick=()=>{
    const v=clampN($('pwNum').value),who=$('pwWho').value,n=+$('hplayers').value;
    for(let i=0;i<n;i++){
      if(who==='all'||(who==='human'&&isHuman(i))||(who==='ai'&&!isHuman(i)))cfg.c[i]=v;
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
const muteBtn=$('hmute');
const muteLabel=()=>{muteBtn.textContent=muted?'SFX: OFF':'SFX: ON';};
muteBtn.onclick=()=>{muted=!muted;try{localStorage.setItem('muted',muted?'1':'0');}catch(e){}muteLabel();if(!muted)sfx('move');};
muteLabel();

/* ---------- geometry ---------- */
function edgeSeg(e){
  const [a,b]=e.split('|').map(s=>s.split(',').map(Number));
  const A=px(a[0],a[1]),B=px(b[0],b[1]);
  const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);
  const nx=-dy/L,ny=dx/L;
  return [mx+nx*SZ/2,my+ny*SZ/2,mx-nx*SZ/2,my-ny*SZ/2];
}
function hexPath(x,y,s){
  ctx.beginPath();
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
  let bc=null,bd=1e9;
  for(const [q,r] of HCELLS){const [x,y]=px(q,r),d=Math.hypot(mx-x,my-y);if(d<bd){bd=d;bc=[q,r];}}
  if(bd<SZ*0.6)return {t:'m',q:bc[0],r:bc[1]};
  let bt=-1,btd=1e9;
  HTRI.forEach((t,ti)=>{
    const P=t.cells.map(c=>px(c[0],c[1]));
    const x=(P[0][0]+P[1][0]+P[2][0])/3,y=(P[0][1]+P[1][1]+P[2][1])/3,d=Math.hypot(mx-x,my-y);
    if(d<btd){btd=d;bt=ti;}
  });
  if(bt<0||btd>SZ*0.8)return null;
  const t=HTRI[bt];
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
function pwGetSel(){
  const p=S.p[S.turn];
  if(p.pw.length===1)return 0;
  return pwSel>=0&&pwSel<p.pw.length?pwSel:-1;
}
function draw(){
  ctx.clearRect(0,0,cv.width,cv.height);
  const humanTurn=!over&&!busy&&isHuman(S.turn),gs=humanTurn?pwGetSel():-1;
  const legal=gs>=0?new Set(mMoves(S,S.turn,gs).map(c=>ck(c[0],c[1]))):new Set();
  const WW=Math.max(3,SZ*0.19),R=SZ*0.47;
  for(const [q,r] of HCELLS){
    const [x,y]=px(q,r);
    hexPath(x,y,SZ-1);ctx.fillStyle='rgba(68,68,79,.9)';ctx.fill();
    S.p.forEach((p,i)=>{
      if(HGOAL[p.goal].has(ck(q,r))){hexPath(x,y,SZ-1);ctx.fillStyle=COLS[i]+'33';ctx.fill();}
    });
    if(legal.has(ck(q,r))){hexPath(x,y,SZ-1);ctx.fillStyle='rgba(120,255,160,.45)';ctx.fill();}
    hexPath(x,y,SZ-1);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.stroke();
  }
  for(const w of S.walls)drawEdges(HTRI[w.ti].edges.filter((e,i)=>i!==w.skip),'#e8b04a',WW);
  if(hover&&hover.t==='w'&&humanTurn&&S.p[S.turn].w>0){
    const ok=mWallLegal(S,hover.ti,hover.skip);
    drawEdges(HTRI[hover.ti].edges.filter((e,i)=>i!==hover.skip),ok?'rgba(255,255,255,.75)':'rgba(255,60,60,.75)',WW);
  }
  S.p.forEach((p,i)=>p.pw.forEach((q,k)=>{
    const [x,y]=px(q.q,q.r),cur=i===S.turn&&!over,isSel=cur&&k===gs&&humanTurn;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+R*0.65,R*0.85,R*0.33,0,0,7);ctx.fill();
    ctx.fillStyle=COLS[i];ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
    ctx.strokeStyle=isSel?'#ffff66':(cur?'#fff':'rgba(255,255,255,.5)');ctx.lineWidth=isSel?5:(cur?3:2);ctx.stroke();
    ctx.fillStyle='#111';ctx.font='bold '+Math.max(9,Math.round(SZ*0.4))+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),x,y+1);
  }));
  const w=mWinner(S);
  statusEl.textContent=w!==-1?('Player '+(w+1)+' ('+NAMES[w]+') wins! 勝利')
    :'Player '+(S.turn+1)+' ('+NAMES[S.turn]+') '+(isHuman(S.turn)?'- your turn 輪到你':'- AI thinking...');
  statusEl.style.color=COLS[S.turn];
  infoEl.textContent=S.p.map((p,i)=>'P'+(i+1)+': walls '+p.w+', 已到達 '+(p.tot-p.pw.length)+'/'+p.tot+', path '+mDist(S,i)).join('   |   ');
}
function kick(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});}

/* ---------- game flow ---------- */
function note(t){noteEl.textContent=t;}
function newGame(){
  tok++;
  const n=+$('hplayers').value;
  hotseat=$('hmode').value==='hot';
  aiLevel=+$('hlevel').value;
  S=mNew(n,Array.from({length:n},(_,i)=>PW.cnt(i)),PW.sj());
  over=false;busy=false;hover=null;pwSel=-1;
  note(hotseat?'Hot-seat: everyone plays on this device 同一部裝置輪流':'You are Player 1 (blue). Click a pawn, then a green cell 你是 1 號(藍),先點棋再點綠格');
  PW.build();kick();maybeAI();
}
function afterMove(passes){
  pwSel=-1;
  over=mWinner(S)!==-1;
  kick();
  if(over){setTimeout(()=>sfx('win'),250);return;}
  if(mActions(S).length===0&&(passes||0)<S.n){
    const who=S.turn;
    S=mClone(S);S.turn=(S.turn+1)%S.n;
    note('Player '+(who+1)+' has no legal move and is skipped 無法行動,跳過');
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
    const a=mAI(S,aiLevel);
    busy=false;
    if(a){S=mApply(S,a);sfx(a.t==='w'?'wall':'move');}
    else{S=mClone(S);S.turn=(S.turn+1)%S.n;}
    afterMove(0);
  },450);
}
cv.addEventListener('mousemove',e=>{const [x,y]=pos(e);hover=locate(x,y);kick();});
cv.addEventListener('mouseleave',()=>{hover=null;kick();});
cv.addEventListener('click',e=>{
  audio();
  if(over||busy||!isHuman(S.turn))return;
  const [x,y]=pos(e),a=locate(x,y);
  if(!a)return;
  if(a.t==='m'){
    const k=S.p[S.turn].pw.findIndex(q=>q.q===a.q&&q.r===a.r);
    if(k>=0){pwSel=k;sfx('move');kick();return;}
    const gs=pwGetSel();
    if(gs<0||!mMoves(S,S.turn,gs).some(c=>c[0]===a.q&&c[1]===a.r)){sfx('bad');return;}
    S=mApply(S,{t:'m',pi:gs,q:a.q,r:a.r});sfx('move');
  }else{
    if(!mWallLegal(S,a.ti,a.skip)){sfx('bad');return;}
    S=mApply(S,{t:'w',ti:a.ti,skip:a.skip});sfx('wall');
  }
  afterMove(0);
});
$('hnew').onclick=newGame;
['hplayers','hmode','hlevel'].forEach(id=>{$(id).onchange=newGame;});
newGame();
