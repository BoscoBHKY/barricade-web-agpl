/* Auto hint + hint colours (AI mode only). Loads after game.js. */
(function(){
  'use strict';
  var KEY='autoHint',on=false;
  try{on=localStorage.getItem(KEY)==='1';}catch(e){}
  var btn=document.getElementById('hintbtn');
  if(!btn||typeof requestHint!=='function'||typeof doAction!=='function'||typeof resetGame!=='function')return;
  if(typeof drawWall==='function'){
    var baseWall=drawWall;
    drawWall=function(w,col,k){baseWall(w,col==='rgba(255,213,74,.9)'?'rgba(60,255,110,.95)':col,k);};
  }
  var lab=document.createElement('label');
  var cb=document.createElement('input');
  cb.type='checkbox';cb.id='autohint';cb.checked=on;
  lab.appendChild(document.createTextNode(' '));
  lab.appendChild(cb);
  lab.appendChild(document.createTextNode(' Auto hint 自動提示'));
  lab.title='Show a hint at the start of every one of your turns 每回合自動顯示提示';
  if(btn.nextSibling)btn.parentNode.insertBefore(lab,btn.nextSibling);else btn.parentNode.appendChild(lab);
  function ask(){
    if(!on||mode!=='ai'||over||busy||S.turn!==me)return;
    requestHint();
  }
  var baseAction=doAction,baseReset=resetGame;
  doAction=function(a){baseAction(a);ask();};
  resetGame=function(){baseReset();ask();};
  cb.onchange=function(){
    on=cb.checked;
    try{localStorage.setItem(KEY,on?'1':'0');}catch(e){}
    if(on)ask();
    else{hintAct=null;hintId++;pendingHint=null;coachEl.textContent='';kick();}
  };
  ask();
})();
