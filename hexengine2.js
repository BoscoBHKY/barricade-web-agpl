'use strict';
/* Multi-pawn hex engine; load after hexengine.js */
const MORD=[2,1,3,0,4];
function mNew(n,cnt,sj){
  const base=hNew(n);
  return {n,turn:0,sj:!!sj,edges:[],walls:[],p:HSIDES[n].map((k,i)=>{
    const c=Math.max(1,Math.min(5,cnt[i]||1));
    return {side:k,goal:(k+3)%6,w:base.p[i].w,tot:c,pw:MORD.slice(0,c).map(x=>({q:HSIDE[k][x][0],r:HSIDE[k][x][1]}))};
  })};
}
function mClone(s){return {n:s.n,turn:s.turn,sj:s.sj,edges:s.edges.slice(),walls:s.walls.slice(),p:s.p.map(x=>({...x,pw:x.pw.map(y=>({...y}))}))};}
function mset(s){if(!s._set)s._set=new Set(s.edges);return s._set;}
function mDist(s,i){const g=HGOAL[s.p[i].goal],bl=mset(s);return s.p[i].pw.reduce((a,q)=>a+hDistBl(bl,q.q,q.r,g),0);}
function mMoves(s,i,pi){
  const bl=mset(s),me=s.p[i].pw[pi],occ=new Map();
  s.p.forEach((p,j)=>p.pw.forEach((q,k)=>{if(!(j===i&&k===pi))occ.set(ck(q.q,q.r),j===i);}));
  const res=[];
  for(let d=0;d<6;d++){
    const a=me.q+HDIR[d][0],b=me.r+HDIR[d][1];
    if(!hon(a,b)||bl.has(ekey([me.q,me.r],[a,b])))continue;
    const k=ck(a,b);
    if(!occ.has(k)){res.push([a,b]);continue;}
    if(occ.get(k)&&!s.sj)continue;
    const jq=a+HDIR[d][0],jr=b+HDIR[d][1];
    if(hon(jq,jr)&&!bl.has(ekey([a,b],[jq,jr]))&&!occ.has(ck(jq,jr))){res.push([jq,jr]);}
    else{
      for(const e of [(d+1)%6,(d+5)%6]){
        const tq=a+HDIR[e][0],tr=b+HDIR[e][1];
        if(hon(tq,tr)&&!bl.has(ekey([a,b],[tq,tr]))&&!occ.has(ck(tq,tr)))res.push([tq,tr]);
      }
    }
  }
  return res;
}
function mWallLegal(s,ti,skip){
  const t=HTRI[ti];
  if(!t||!Number.isInteger(ti)||!Number.isInteger(skip)||skip<0||skip>2)return false;
  if(s.p[s.turn].w<=0)return false;
  const es=t.edges.filter((e,i)=>i!==skip),bl=mset(s);
  if(es.some(e=>bl.has(e)))return false;
  const bl2=new Set(bl);es.forEach(e=>bl2.add(e));
  return s.p.every(p=>p.pw.every(q=>hDistBl(bl2,q.q,q.r,HGOAL[p.goal])<99));
}
function mApply(s,a){
  const n=mClone(s),me=n.p[n.turn];
  if(a.t==='m'){
    const pw=me.pw[a.pi];pw.q=a.q;pw.r=a.r;
    if(HGOAL[me.goal].has(ck(a.q,a.r)))me.pw.splice(a.pi,1);
  }else{
    HTRI[a.ti].edges.forEach((e,i)=>{if(i!==a.skip)n.edges.push(e);});
    n.walls.push({ti:a.ti,skip:a.skip});me.w--;
  }
  n.turn=(n.turn+1)%n.n;
  return n;
}
function mWinner(s){for(let i=0;i<s.n;i++)if(s.p[i].pw.length===0)return i;return -1;}
function mActions(s){
  const i=s.turn,list=[];
  s.p[i].pw.forEach((q,pi)=>{for(const [x,y] of mMoves(s,i,pi))list.push({t:'m',pi,q:x,r:y});});
  if(s.p[i].w>0){
    let lead=-1,ld=1e9;
    for(let j=0;j<s.n;j++)if(j!==i){const d=mDist(s,j);if(d<ld){ld=d;lead=j;}}
    const bl=mset(s),L=s.p[lead];
    let path=[];
    for(const q of L.pw){const pp=hPath(bl,q.q,q.r,HGOAL[L.goal])||[];if(!path.length||pp.length<path.length)path=pp;}
    const seen=new Set();
    for(let k=0;k+1<path.length;k++){
      const e=ekey(path[k],path[k+1]);
      for(const [ti,idx] of (HEDGETRI.get(e)||[])){
        for(let skip=0;skip<3;skip++){
          if(skip===idx)continue;
          const key=ti+':'+skip;
          if(seen.has(key))continue;seen.add(key);
          if(mWallLegal(s,ti,skip))list.push({t:'w',ti,skip});
        }
      }
    }
  }
  return list;
}
function mScore(s,me){
  const w=mWinner(s);
  if(w===me)return 1000;
  if(w!==-1)return -1000;
  const mine=mDist(s,me),opp=[];
  for(let j=0;j<s.n;j++)if(j!==me)opp.push(mDist(s,j));
  const mn=Math.min(...opp),avg=opp.reduce((a,b)=>a+b,0)/opp.length;
  return (mn-mine)+0.25*(avg-mine)+0.05*s.p[me].w;
}
function mAI(s,level){
  const me=s.turn,acts=mActions(s);
  if(!acts.length)return null;
  const noise=level===1?1.5:0.1;
  let best=null,bs=-Infinity;
  for(const a of acts){
    const v=mScore(mApply(s,a),me)+Math.random()*noise;
    if(v>bs){bs=v;best=a;}
  }
  return best;
}
