function applyTo(s){
  if(netMode()){return s;}
  var i;
  for(i=0;s.p.length>i;i=i+1){
    if(cfg[i]!==null){s.p[i].w=cfg[i];}
  }
  return s;
}
