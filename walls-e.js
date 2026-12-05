if(kind==='poly'){
  wrapFn('makePoly',function(o){
    return function(n){
      var G=o(n);
      var f=G.newState;
      G.newState=function(){return applyTo(f());};
      return G;
    };
  });
}
