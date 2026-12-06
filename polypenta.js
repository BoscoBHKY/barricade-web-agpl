'use strict';
/* Regular pentagon board made of circles (load after polyengine.js and polyengine2.js).
   makePenta(k): k rings around a centre point, ring r has 5r points, so each outer side has k+1 points.
   The board is 5 triangular-lattice wedges glued around the centre (the centre has 5 neighbours, every other point has 6).
   Points are exposed as pseudo-cells [id,0] so the polygon UI can treat them like lattice cells. */
function makePenta(k){
  k=k||5;
  const U=Math.sqrt(3),RR=U*k;
  const gid=(r,s,j)=>{
    if(r===0)return 0;
    s=((s%5)+5)%5;
    if(j===r){s=(s+1)%5;j=0;}
    return 1+5*(r-1)*r/2+s*r+j;
  };
  const N=1+5*k*(k+1)/2;
  const xy=new Array(N).fill(null).map(()=>[0,0]);
  const ang=s=>(54+72*s)*Math.PI/180;
  const corner=s=>[RR*Math.cos(ang(s)),RR*Math.sin(ang(s))];
  for(let r=1;r<=k;r++)for(let s=0;s<5;s++)for(let j=0;j<r;j++){
    const A=corner(s),B=corner(s+1);
    xy[gid(r,s,j)]=[(r*A[0]+j*(B[0]-A[0]))/k,(r*A[1]+j*(B[1]-A[1]))/k];
  }
  const ek=(a,b)=>a<b?a+',0|'+b+',0':b+',0|'+a+',0';
  const tri=[];
  const addTri=(a,b,c)=>tri.push({cells:[[a,0],[b,0],[c,0]],edges:[ek(a,b),ek(b,c),ek(c,a)]});
  for(let s=0;s<5;s++)for(let r=1;r<=k;r++){
    for(let j=0;j<r;j++)addTri(gid(r-1,s,j),gid(r,s,j),gid(r,s,j+1));
    for(let j=0;j<r-1;j++)addTri(gid(r-1,s,j),gid(r-1,s,j+1),gid(r,s,j+1));
  }
  const nb=Array.from({length:N},()=>new Set());
  const edgeTri=new Map();
  tri.forEach((t,ti)=>{
    const c=t.cells.map(x=>x[0]);
    [[0,1],[1,2],[2,0]].forEach(([a,b])=>{nb[c[a]].add(c[b]);nb[c[b]].add(c[a]);});
    t.edges.forEach((e,idx)=>{if(!edgeTri.has(e))edgeTri.set(e,[]);edgeTri.get(e).push([ti,idx]);});
  });
  const nbrs=nb.map(s=>[...s].sort((a,b)=>a-b));
  const straight=new Map(),side=new Map();
  for(let a=0;a<N;a++)for(const b of nbrs[a]){
    const dx=xy[b][0]-xy[a][0],dy=xy[b][1]-xy[a][1],dl=Math.hypot(dx,dy);
    let best=-1,bc=-2;const sd=[];
    for(const c of nbrs[b]){
      if(c===a)continue;
      const ex=xy[c][0]-xy[b][0],ey=xy[c][1]-xy[b][1],cs=(dx*ex+dy*ey)/(dl*Math.hypot(ex,ey));
      if(cs>0.9){if(cs>bc){bc=cs;best=c;}}
      else if(cs>0.25)sd.push(c);
    }
    straight.set(a+','+b,best);side.set(a+','+b,sd);
  }
  const spec=PSPEC[5];
  const cells=[];for(let i=0;i<N;i++)cells.push([i,0]);
  const goalN=[],goals=[];
  for(let i=0;i<5;i++){
    const c=gid(k,(i+3)%5,0),g=new Set([c]);
    nbrs[c].forEach(x=>g.add(x));
    goalN.push(g);
    goals.push(new Set([...g].map(x=>x+',0')));
  }
  const G={n:5,spec,cells,tri,edgeTri,goals,xy,round:true,nbrs,straight,side};
  G.maxPawns=k-1;
  G.set=s=>{if(!s._set)s._set=new Set(s.edges);return s._set;};
  G.active=s=>{const a=[];s.p.forEach((p,i)=>{if(!p.done)a.push(i);});return a;};
  G.next=(s,t)=>{for(let q=1;q<=s.n;q++){const j=(t+q)%s.n;if(!s.p[j].done)return j;}return t;};
  G.path=(bl,id,goal)=>{
    if(goal.has(id))return [id];
    const prev=new Map([[id,-1]]);let fr=[id];
    while(fr.length){
      const nx=[];
      for(const a of fr)for(const b of nbrs[a]){
        if(prev.has(b)||bl.has(ek(a,b)))continue;
        prev.set(b,a);
        if(goal.has(b)){const p=[b];let c=a;while(c!==-1){p.push(c);c=prev.get(c);}return p.reverse();}
        nx.push(b);
      }
      fr=nx;
    }
    return null;
  };
  G.distBl=(bl,id,goal)=>{const p=G.path(bl,id,goal);return p?p.length-1:99;};
  G.newState=(cnt,sj)=>{
    let uid=0;
    return {n:5,turn:0,sj:!!sj,edges:[],walls:[],order:[],p:[0,1,2,3,4].map(i=>{
      const inner=[];for(let j=1;j<k;j++)inner.push(gid(k,i,j));
      const c=Math.max(1,Math.min(G.maxPawns,(cnt&&cnt[i])||1));
      const pw=pOrder(inner.length).slice(0,c).map(x=>({q:inner[x],r:0,id:uid++}));
      return {w:spec.walls,tot:pw.length,pw,done:false};
    })};
  };
  G.clone=s=>({n:s.n,turn:s.turn,sj:s.sj,edges:s.edges.slice(),walls:s.walls.slice(),order:s.order.slice(),
    p:s.p.map(x=>({...x,pw:x.pw.map(y=>({...y}))}))});
  G.dist=(s,i)=>{
    const p=s.p[i];if(p.done)return 0;
    const bl=G.set(s);
    return p.pw.reduce((a,q)=>a+G.distBl(bl,q.q,goalN[i]),0);
  };
  G.moves=(s,i,pi)=>{
    const me=s.p[i].pw[pi];
    if(s.p[i].done||!me)return [];
    const bl=G.set(s),occ=new Map(),a=me.q,res=[];
    s.p.forEach((p,j)=>p.pw.forEach((q,m)=>{if(!(j===i&&m===pi))occ.set(q.q,j===i);}));
    for(const b of nbrs[a]){
      if(bl.has(ek(a,b)))continue;
      if(!occ.has(b)){res.push([b,0]);continue;}
      if(occ.get(b)&&!s.sj)continue;
      const c=straight.get(a+','+b);
      if(c>=0&&!bl.has(ek(b,c))&&!occ.has(c)){res.push([c,0]);}
      else{
        for(const e of side.get(a+','+b)){
          if(!bl.has(ek(b,e))&&!occ.has(e))res.push([e,0]);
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
    return s.p.every((p,i)=>p.done||p.pw.every(q=>G.distBl(bl2,q.q,goalN[i])<99));
  };
  G.apply=(s,a)=>{
    const m=G.clone(s),who=m.turn,me=m.p[who];
    if(a.t==='m'){
      const pw=me.pw[a.pi];pw.q=a.q;pw.r=0;
      if(goalN[who].has(a.q)){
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
          const pp=G.path(bl,q.q,goalN[lead])||[];
          if(!path.length||pp.length<path.length)path=pp;
        }
        const seen=new Set();
        for(let m=0;m+1<path.length;m++){
          for(const [ti,idx] of (edgeTri.get(ek(path[m],path[m+1]))||[])){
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
  G.over=(s,isHuman,hasBots)=>{
    const act=G.active(s);
    if(hasBots)return !act.some(isHuman);
    return act.length<=1;
  };
  G.ranking=s=>{
    const rest=G.active(s).map(i=>({i,d:G.dist(s,i)})).sort((a,c)=>a.d-c.d||a.i-c.i);
    return {finished:s.order.slice(),rest};
  };
  return G;
}
function makeBoard(n){return n===5?makePenta(5):makePolyM(n);}
