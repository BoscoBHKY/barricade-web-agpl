importScripts('engine.js','sidecore.js');
self.onmessage=function(e){
  const d=e.data;
  if(d.n)setBoardSize(d.n);
  if('ss' in d)SIDESTEP=!!d.ss;
  if(d.type==='ai'||d.type==='hint'){
    self.postMessage({type:d.type,id:d.id,a:aiExpert(d.s,d.ms)});
    return;
  }
  const p=estimate(d.s,d.sims);
  self.postMessage({type:'wp',id:d.id,p,sims:d.sims});
};
