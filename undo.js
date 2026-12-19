/* Undo for games with exactly one human vs bots (square: vs AI, hex: not hot-seat, poly: 1 human). Loaded by walls-load.js on all three pages; starts on window load. */
(function(){
  var K=(typeof kind!=='undefined')?kind:'';
  if(K!=='sq'&&K!=='hex'&&K!=='poly')return;
  function init(){
    var anchorId=K==='sq'?'hintbtn':(K==='hex'?'hnew':'pnew');
    var a=document.getElementById(anchorId);
    if(!a||typeof kick!=='function')return;
    var btn=document.createElement('button');
    btn.id='undobtn';
    btn.textContent='悔棋 Undo';
    btn.title='Take back your last move (and the bots replies) 退回你的上一步';
    a.parentNode.insertBefore(btn,a.nextSibling);
    var stack=[];
    var lastTok=(K!=='sq')?tok:0;
    function allowed(){
      if(K==='sq')return mode==='ai';
      if(K==='hex')return !hotseat;
      return humans===1;
    }
    function active(){
      if(!allowed()||over||busy)return false;
      if(K==='sq')return S.turn===me;
      return isHuman(S.turn);
    }
    function cl(s){
      if(K==='sq')return clone(s);
      if(K==='hex')return mClone(s);
      return G.clone(s);
    }
    function syncTok(){
      if(K!=='sq'&&tok!==lastTok){stack=[];lastTok=tok;}
    }
    function snap(){
      syncTok();
      btn.disabled=!allowed();
      if(!active())return;
      var top=stack[stack.length-1];
      if(top&&top.ref===S)return;
      stack.push({snap:cl(S),ref:S});
    }
    function restore(s,e){
      S=s;e.ref=S;
      over=false;busy=false;hover=null;
      if(K==='sq'){
        hintAct=null;aiId++;hintId++;pendingAi=null;pendingHint=null;
        coachEl.textContent='';
        pawnPx=S.p.map(function(p){return cc(p.x,p.y);});
        wallBorn.clear();winFx=null;
        kick();updateWinProb();
      }else if(K==='hex'){
        pwSel=-1;tok++;lastTok=tok;
        note('');
        kick();
      }else{
        pwSel=-1;fx=[];tok++;lastTok=tok;lastFin=S.order.length;
        pawnPx=new Map();
        S.p.forEach(function(p){p.pw.forEach(function(q){pawnPx.set(q.id,px(q.q,q.r).slice());});});
        note('');
        kick();
      }
    }
    function undo(){
      if(!allowed())return;
      syncTok();
      var e=stack[stack.length-1];
      if(!e)return;
      if(e.ref===S){
        if(stack.length<2)return;
        stack.pop();
        e=stack[stack.length-1];
      }
      restore(cl(e.snap),e);
    }
    var baseKick=kick;
    kick=function(){baseKick.apply(this,arguments);snap();};
    if(K==='sq'&&typeof resetGame==='function'){
      var baseReset=resetGame;
      resetGame=function(){stack=[];baseReset.apply(this,arguments);snap();};
    }
    btn.onclick=undo;
    snap();
  }
  if(document.readyState==='complete')init();
  else window.addEventListener('load',init);
})();
