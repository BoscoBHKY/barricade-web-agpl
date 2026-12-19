/* Square page only: settings checkbox for sidestep (diagonal) moves. Default OFF. Takes effect from the next game.
   Online games: the host's setting is sent to the guest. */
(function(){
  var K=(typeof kind!=='undefined')?kind:'';
  if(K!=='sq')return;
  function init(){
    if(typeof resetGame!=='function'||typeof SIDESTEP==='undefined')return;
    var pend=false;
    try{pend=localStorage.getItem('sqSide')==='1';}catch(e){}
    SIDESTEP=pend;
    var panel=document.createElement('details');
    panel.id='sidepanel';
    panel.style.cssText='max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px';
    panel.innerHTML='<summary style="cursor:pointer;font-weight:bold">走法 Moves</summary><label style="display:block;margin:6px 0"><input type="checkbox" id="sidecb"> 允許側步（斜走）：直線跳不過對手時，可改走對手左右兩側的格子 Allow sidestep when the straight jump is blocked</label><div id="sidecur" style="font-size:12px;opacity:.7"></div>';
    var guide=document.getElementById('guide');
    if(guide&&guide.parentNode)guide.parentNode.insertBefore(panel,guide);else document.body.appendChild(panel);
    var cb=document.getElementById('sidecb'),cur=document.getElementById('sidecur');
    cb.checked=pend;
    function show(extra){
      cur.textContent='目前這局 Current game: '+(SIDESTEP?'允許側步 ON':'不允許側步 OFF')+(extra||'');
    }
    cb.onchange=function(){
      pend=cb.checked;
      try{localStorage.setItem('sqSide',pend?'1':'0');}catch(e){}
      show(pend!==SIDESTEP?'（下一局生效 applies from the next game）':'');
    };
    var baseReset=resetGame;
    resetGame=function(){
      if(!(mode==='net'&&role==='guest')){
        SIDESTEP=pend;
        if(mode==='net'&&role==='host')sendRaw({t:'ss',v:SIDESTEP});
      }
      baseReset.apply(this,arguments);
      show(mode==='net'&&role==='guest'?'（網路對戰跟隨主機 follows the host）':'');
    };
    if(typeof onNetMsg==='function'){
      var baseNet=onNetMsg;
      onNetMsg=function(m){
        if(m&&m.t==='ss'){
          if(mode==='net'&&role==='guest'){SIDESTEP=!!m.v;show('（網路對戰跟隨主機 follows the host）');}
          return;
        }
        return baseNet.apply(this,arguments);
      };
    }
    [typeof aiWorker!=='undefined'?aiWorker:null,typeof wpWorker!=='undefined'?wpWorker:null].forEach(function(w){
      if(!w)return;
      var o=w.postMessage.bind(w);
      w.postMessage=function(m){if(m&&typeof m==='object')m.ss=SIDESTEP;return o(m);};
    });
    show();
  }
  if(document.readyState==='complete')init();
  else window.addEventListener('load',init);
})();
