'use strict';
/* Multi-pawn polygon engine; load after polyengine.js.
   makePolyM(n) = makePoly(n) plus multi-pawn rules. Pawns start on the inner cells of their own side
   (both corners are never used), so the cap is (shortest side length - 2). */
const pOrder=L=>{const o=[],m=(L-1)>>1;o.push(m);for(let d=1;o.length<L;d++){if(m-d>=0)o.push(m-d);if(m+d<L)o.push(m+d);}return o;};
function makePolyM(n){
  const G=makePoly(n),goals=G.goals,tri=G.tri,edgeTri=G.edgeTri,on=G.on;
  G.maxPawns=Math.min(...G.sides.map(s=>s.cells.length))-2;
  G.newState=(cnt,sj)=>{
    let uid=0;
    return {n,turn:0,sj:!!sj,edges:[],walls:[],order:[],p:G.sides.map((sd,i)=>{
      const inner=sd.cells.slice(1,-1);
      const c=Math.max(1,Math.min(G.maxPawns,(cnt&&cnt[i])||1));
      const pw=pOrder(inner.length).slice(0,c).map(x=>({q:inner[x][0],r:inner[x][1],id:uid++}));
      return {w:G.spec.walls,tot:pw.length,pw,done:false};
    })};
  };
  G.clone=s=>({n:s.n,turn:s.turn,sj:s.sj,edges:s.edges.slice(),walls:s.walls.slice(),order:s.order.slice(),
    p:s.p.map(x=>({...x,pw:x.pw.map(y=>({...y}))}))});
  G.dist=(s,i)=>{
    const p=s.p[i];if(p.done)return 0;
    const bl=G.set(s);
    return p.pw.reduce((a,q)=>a+G.distBl(bl,q.q,q.r,goals[i]),0);
  };
  G.moves=(s,i,pi)=>{
    const me=s.p[i].pw[pi];
    if(s.p[i].done||!me)return [];
    const bl=G.set(s),occ=new Map();
    s.p.forEach((p,j)=>p.pw.forEach((q,k)=>{if(!(j===i&&k===pi))occ.set(pck(q.q,q.r),j===i);}));
    const res=[];
    for(let d=0;d<6;d++){
      const a=me.q+PDIR[d][0],c=me.r+PDIR[d][1];
      if(!on(a,c)||bl.has(pekey([me.q,me.r],[a,c])))continue;
      const k=pck(a,c);
      if(!occ.has(k)){res.push([a,c]);continue;}
      if(occ.get(k)&&!s.sj)continue;
      const jq=a+PDIR[d][0],jr=c+PDIR[d][1];
      if(on(jq,jr)&&!bl.has(pekey([a,c],[jq,jr]))&&!occ.has(pck(jq,jr))){res.push([jq,jr]);}
      else{
        for(const e of [(d+1)%6,(d+5)%6]){
          const tq=a+PDIR[e][0],tr=c+PDIR[e][1];
          if(on(tq,tr)&&!bl.has(pekey([a,c],[tq,tr]))&&!occ.has(pck(tq,tr)))res.push([tq,tr]);
        }
      }
    }
    return res;
  };
  G.wallLegal=(s,ti,skip)=>{
    if(!Number.isInteger(ti)||!Number.isInteger(skip)||skip<0||skip>2)return false;
    const t=tri[ti];
    if(!t)return false;
    if(s.p[s.turn].done||s.p[s.turn].w<=0)return false;
    const es=t.edges.filter((e,i)=>i!==skip),bl=G.set(s);
    if(es.some(e=>bl.has(e)))return false;
    const bl2=new Set(bl);es.forEach(e=>bl2.add(e));
    return s.p.every((p,i)=>p.done||p.pw.every(q=>G.distBl(bl2,q.q,q.r,goals[i])<99));
  };
  G.apply=(s,a)=>{
    const m=G.clone(s),who=m.turn,me=m.p[who];
    if(a.t==='m'){
      const pw=me.pw[a.pi];pw.q=a.q;pw.r=a.r;
      if(goals[who].has(pck(a.q,a.r))){
        me.pw.splice(a.pi,1);
        if(!me.pw.length){me.done=true;m.order.push(who);}
      }
    }else{
      tri[a.ti].edges.forEach((e,i)=>{if(i!==a.skip)m.edges.push(e);});
      m.walls.push({ti:a.ti,skip:a.skip});me.w--;
    }
    m.turn=G.next(m,who);
    return m;
  };
  G.winner=s=>s.order.length?s.order[0]:-1;
  G.actions=s=>{
    const i=s.turn,list=[];
    if(s.p[i].done)return list;
    s.p[i].pw.forEach((q,pi)=>{for(const [x,y] of G.moves(s,i,pi))list.push({t:'m',pi,q:x,r:y});});
    if(s.p[i].w>0){
      let lead=-1,ld=1e9;
      for(let j=0;j<s.n;j++)if(j!==i&&!s.p[j].done){const d=G.dist(s,j);if(d<ld){ld=d;lead=j;}}
      if(lead>=0){
        const bl=G.set(s);
        let path=[];
        for(const q of s.p[lead].pw){
          const pp=G.path(bl,q.q,q.r,goals[lead])||[];
          if(!path.length||pp.length<path.length)path=pp;
        }
        const seen=new Set();
        for(let k=0;k+1<path.length;k++){
          const e=pekey(path[k],path[k+1]);
          for(const [ti,idx] of (edgeTri.get(e)||[])){
            for(let skip=0;skip<3;skip++){
              if(skip===idx)continue;
              const key=ti+':'+skip;
              if(seen.has(key))continue;seen.add(key);
              if(G.wallLegal(s,ti,skip))list.push({t:'w',ti,skip});
            }
          }
        }
      }
    }
    return list;
  };
  G.score=(s,me)=>{
    if(s.p[me].done)return 1000-20*s.order.indexOf(me);
    const opp=[];
    for(let j=0;j<s.n;j++)if(j!==me&&!s.p[j].done)opp.push(G.dist(s,j));
    const mine=G.dist(s,me);
    if(!opp.length)return -mine;
    const mn=Math.min(...opp),avg=opp.reduce((a,c)=>a+c,0)/opp.length;
    return (mn-mine)+0.25*(avg-mine)+0.05*s.p[me].w;
  };
  G.ai=(s,level)=>{
    const me=s.turn,acts=G.actions(s);
    if(!acts.length)return null;
    const noise=level===1?1.5:0.1;
    let best=null,bs=-Infinity;
    for(const a of acts){
      const v=G.score(G.apply(s,a),me)+Math.random()*noise;
      if(v>bs){bs=v;best=a;}
    }
    return best;
  };
  return G;
}
