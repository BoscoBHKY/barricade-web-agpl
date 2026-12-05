for(var q=0;6>q;q=q+1){
  var v=null;
  if(raw){v=raw[q];}
  if(typeof v==='number'&&v>=0&&MAXW>=v){cfg.push(Math.floor(v));}
  else{cfg.push(null);}
}
