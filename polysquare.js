'use strict';
/* Square 4-player board (replaces the rhombus in the polygon page; same look and rules as the square game).
   Same API as makePenta: points are pseudo-cells [id,0]; a wall candidate is a "tri" entry whose first two edges are the
   blocked edges (third entry is a dummy, skip is always 2). Load after polyengine.js, polyengine2.js and polypenta.js. */
function makeSquare(N){
  N=N||9;
  const U=Math.sqrt(3),T=N*N;
  const id=(x,y)=>y*N+x;
  const ek=(a,b)=>a<b?a+',0|'+b+',0':b+',0|'+a+',0';
  const xy=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)xy.push([x*U,y*U]);
  const nbrs=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const l=[];
    [[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<N&&b<N)l.push(id(a,b));});
    nbrs.push(l.sort((p,q)=>p-q));
  }
  const tri=[],edgeTri=new Map();
  for(let cy=0;cy<N-1;cy++)for(let cx=0;cx<N-1;cx++){
    const a=id(cx,cy),b=id(cx+1,cy),c=id(cx,cy+1),d=id(cx+1,cy+1);
    tri.push({cells:[[a,0],[b,0],[c,0]],edges:[ek(a,c),ek(b,d),'0,0|0,0']});
    tri.push({cells:[[a,0],[b,0],[c,0]],edges:[ek(a,b),ek(c,d),'0,0|0,0']});
  }
  tri.forEach((t,ti)=>{[0,1].forEach(idx=>{const e=t.edges[idx];if(!edgeTri.has(e))edgeTri.set(e,[]);edgeTri.get(e).push([ti,idx]);});});
  const straight=new Map(),side=new Map();
  for(let a=0;a<T;a++)for(const b of nbrs[a]){
    const dx=xy[b][0]-xy[a][0],dy=xy[b][1]-xy[a][1],dl=Math.hypot(dx,dy);
    let best=-1;const sd=[];
    for(const c of nbrs[b]){
      if(c===a)continue;
      const ex=xy[c][0]-xy[b][0],ey=xy[c][1]-xy[b][1],cs=(dx*ex+dy*ey)/(dl*Math.hypot(ex,ey));
      if(cs>0.9)best=c;
      else if(Math.abs(cs)<0.25)sd.push(c);
    }
    straight.set(a+','+b,best);side.set(a+','+b,sd);
  }
  const spec={name:'Square 正方形',walls:PSPEC[4].walls};
  const cells=[];for(let i=0;i<T;i++)cells.push([i,0]);
  const row=y=>{const a=[];for(let x=0;x<N;x++)a.push(id(x,y));return a;};
  const col=x=>{const a=[];for(let y=0;y<N;y++)a.push(id(x,y));return a;};
  const inner=a=>a.slice(1,-1);
  const starts=[inner(row(N-1)),inner(col(0)),inner(row(0)),inner(col(N-1))];
  const goalN=[new Set(row(0)),new Set(col(N-1)),new Set(row(N-1)),new Set(col(0))];
  const goals=goalN.map(g=>new Set([...g].map(x=>x+',0')));
  const G={n:4,spec,cells,tri,edgeTri,goals,xy,square:true,N,wallK:U,nbrs,straight,side};
  G.maxPawns=N-2;
  G.set=s=>{if(!s._set)s._set=new Set(s.edges);return s._set;};
  G.active=s=>{const a=[];s.p.forEach((p,i)=>{if(!p.done)a.push(i);});return a;};
  G.next=(s,t)=>{for(let q=1;q<=s.n;q++){const j=(t+q)%s.n;if(!s.p[j].done)return j;}return t;};
  G.path=(bl,i0,goal)=>{
    if(goal.has(i0))return [i0];
    const prev=new Map([[i0,-1]]);let fr=[i0];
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
  G.distBl=(bl,i0,goal)=>{const p=G.path(bl,i0,goal);return p?p.length-1:99;};
  G.newState=(cnt,sj)=>{
    let uid=0;
    return {n:4,turn:0,sj:!!sj,edges:[],walls:[],order:[],p:starts.map((st,i)=>{
      const c=Math.max(1,Math.min(G.maxPawns,(cnt&&cnt[i])||1));
      const pw=pOrder(st.length).slice(0,c).map(x=>({q:st[x],r:0,id:uid++}));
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
    if(!Number.isInteger(ti)||skip!==2||ti<0||ti>=tri.length)return false;
    if(s.p[s.turn].done||s.p[s.turn].w<=0)return false;
    for(const w of s.walls)if((w.ti>>1)===(ti>>1))return false;
    const t=tri[ti],bl=G.set(s);
    if(bl.has(t.edges[0])||bl.has(t.edges[1]))return false;
    const bl2=new Set(bl);bl2.add(t.edges[0]);bl2.add(t.edges[1]);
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
      m.edges.push(tri[a.ti].edges[0],tri[a.ti].edges[1]);
      m.walls.push({ti:a.ti,skip:2});me.w--;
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
          for(const [ti] of (edgeTri.get(ek(path[m],path[m+1]))||[])){
            if(seen.has(ti))continue;seen.add(ti);
            if(G.wallLegal(s,ti,2))list.push({t:'w',ti,skip:2});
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
(function(){
  var baseBoard=makeBoard;
  makeBoard=function(n){return n===4?makeSquare(9):baseBoard(n);};
})();
