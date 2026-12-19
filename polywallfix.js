/* Poly page only: makePolyM (polyengine2.js) replaces newState after the makePoly wrapper in walls-e.js ran, and the square (4) and pentagon (5) boards bypass makePoly, so the custom wall counts never reached any polygon board. Wrap newState of every board returned by makeBoard with applyTo (idempotent). Loaded last by walls-load.js. */
(function(){
  if(typeof kind==='undefined'||kind!=='poly')return;
  if(typeof makeBoard!=='function'||typeof applyTo!=='function')return;
  var base=makeBoard;
  makeBoard=function(n){
    var G=base(n);
    if(!G._wallfix){
      var f=G.newState;
      G.newState=function(){return applyTo(f.apply(this,arguments));};
      G._wallfix=true;
    }
    return G;
  };
})();
