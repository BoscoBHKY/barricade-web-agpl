function wrapFn(name,make){
  var orig=window[name];
  if(typeof orig==='function'){window[name]=make(orig);}
}
if(kind==='sq'){
  wrapFn('newState',function(o){return function(){return applyTo(o());};});
}
if(kind==='hex'){
  wrapFn('hNew',function(o){return function(n){return applyTo(o(n));};});
}
