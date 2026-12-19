/* Poly page only: the square (4) and pentagon (5) boards are built outside makePoly, so the custom wall counts (walls-*.js) never reached them. Wrap their newState with applyTo. Loaded last by walls-load.js. */
(function(){
  if(typeof kind==='undefined'||kind!=='poly')return;
  if(typeof makeBoard!=='function'||typeof applyTo!=='function')return;
  var base=makeBoard;
  makeBoard=function(n){
    var G=base(n);
    if((n===4||n===5)&&!G._wallfix){
      var f=G.newState;
      G.newState=function(){return applyTo(f.apply(this,arguments));};
      G._wallfix=true;
    }
    return G;
  };
})();
