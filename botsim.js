/* Bot vs Bot simulation with a separate level for every bot. Loaded by walls-load.js on all three pages; starts on window load.
   Square: this driver plays both seats (levels 1 Easy, 2 Hard, 3 Expert). Hex/poly: every seat is played by bots, each seat has its own level (1 Easy, 2 Medium). */
(function(){
  var K=(typeof kind!=='undefined')?kind:'';
  if(K!=='sq'&&K!=='hex'&&K!=='poly')return;
  function init(){
    var anchorId=K==='sq'?'hintbtn':(K==='hex'?'hnew':'pnew');
    var a=document.getElementById(anchorId);
    if(!a||typeof kick!=='function'||typeof draw!=='function')return;
    var btn=document.createElement('button');
    btn.id='simbtn';
    btn.title='Let the bots play each other 讓電腦互相對戰';
    var spd=document.createElement('select');
    spd.id='simspeed';
    spd.title='Speed 速度';
    [['700','慢 Slow'],['300','中 Medium'],['60','快 Fast']].forEach(function(o){
      var op=document.createElement('option');op.value=o[0];op.textContent=o[1];
      if(o[0]==='300')op.selected=true;
      spd.appendChild(op);
    });
    var after=document.getElementById('undobtn')||a;
    after.parentNode.insertBefore(btn,after.nextSibling);
    btn.parentNode.insertBefore(spd,btn.nextSibling);

    var LVN=K==='sq'?[['1','簡單 Easy'],['2','困難 Hard'],['3','專家 Expert']]:[['1','簡單 Easy'],['2','中等 Medium']];
    var lvl=[],defLv=2;
    if(K==='sq'){var l0=+levelSel.value;if(l0>=1&&l0<=3)defLv=l0;}
    function seats(){
      if(K==='sq')return 2;
      return +document.getElementById(K==='hex'?'hplayers':'pplayers').value;
    }
    function lv(i){return lvl[i]||defLv;}
    var panel=document.createElement('details');
    panel.id='simpanel';panel.open=true;
    panel.style.cssText='max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px';
    panel.innerHTML='<summary style="cursor:pointer;font-weight:bold">電腦對戰設定 Bot vs Bot levels</summary><div id="simRows" style="margin-top:6px"></div><div style="font-size:12px;opacity:.7;margin-top:4px">每個電腦可以各自選難度，按「電腦對戰」才會生效。Each bot has its own level; applies when you press Bot vs Bot.</div>';
    var guide=document.getElementById('guide');
    if(guide&&guide.parentNode)guide.parentNode.insertBefore(panel,guide);else document.body.appendChild(panel);
    var rows=document.getElementById('simRows');
    function build(){
      rows.innerHTML='';
      var n=seats(),i;
      for(i=0;i<n;i++){
        (function(i){
          var d=document.createElement('label');
          var col=(K==='sq')?(i===0?'#4aa3ff':'#ff6b6b'):((typeof COLS!=='undefined'&&COLS[i])?COLS[i]:'#fff');
          d.style.cssText='display:inline-block;margin:4px 12px 4px 0;color:'+col;
          d.appendChild(document.createTextNode('P'+(i+1)+(K==='sq'?(i===0?' 藍 Blue ':' 紅 Red '):' ')));
          var s=document.createElement('select');
          LVN.forEach(function(o){
            var op=document.createElement('option');op.value=o[0];op.textContent=o[1];
            if(+o[0]===lv(i))op.selected=true;
            s.appendChild(op);
          });
          s.onchange=function(){lvl[i]=+s.value;};
          d.appendChild(s);
          rows.appendChild(d);
        })(i);
      }
    }
    build();
    ['hplayers','pplayers'].forEach(function(id){
      var e=document.getElementById(id);
      if(e)e.addEventListener('change',build);
    });

    var sim=false,timer=0;
    if(K==='hex'&&typeof mAI==='function'){
      var baseAI=mAI;
      mAI=function(s,l){return baseAI(s,sim?lv(s.turn):l);};
    }
    function wrapPolyAI(){
      if(K==='poly'&&typeof G!=='undefined'&&G&&!G._simlv){
        var o=G.ai;
        G.ai=function(s,l){return o(s,sim?lv(s.turn):l);};
        G._simlv=true;
      }
    }
    function label(){btn.textContent=sim?'停止模擬 Stop':'電腦對戰 Bot vs Bot';}
    function can(){return K!=='sq'||mode==='ai';}
    function stop(){
      sim=false;clearTimeout(timer);
      if(K==='sq')busy=false;
      label();kick();
    }
    function sched(){clearTimeout(timer);timer=setTimeout(step,+spd.value);}
    function step(){
      if(!sim)return;
      if(over||!can()){stop();return;}
      wrapPolyAI();
      if(K==='sq'){
        var l=lv(S.turn),a2=(l===3)?aiExpert(S,300):aiChoose(S,l);
        if(!a2){stop();return;}
        doAction(a2);
      }else if(!busy&&isHuman(S.turn)){
        if(K==='hex'){
          var b=mAI(S,aiLevel);
          if(b){S=mApply(S,b);sfx(b.t==='w'?'wall':'move');}
          else{S=mClone(S);S.turn=(S.turn+1)%S.n;}
          afterMove(0);
        }else{
          var c=G.ai(S,aiLevel);
          if(c)commit(c);
          else{S=G.clone(S);S.turn=G.next(S,S.turn);}
          afterMove(0);
        }
      }
      if(sim)sched();
    }
    function start(){
      if(!can())return;
      build();
      sim=true;label();
      if(K==='sq'){resetGame();busy=true;}
      else document.getElementById(K==='hex'?'hnew':'pnew').click();
      kick();sched();
    }
    btn.onclick=function(){if(sim)stop();else start();};
    document.addEventListener('click',function(e){
      if(sim&&e.target===cv)e.stopImmediatePropagation();
    },true);
    var baseDraw=draw;
    draw=function(){
      wrapPolyAI();
      baseDraw.apply(this,arguments);
      btn.disabled=!can()&&!sim;
      if(sim){
        if(K==='sq'&&!over)statusEl.textContent='Bot vs Bot 電腦對戰 — '+(S.turn===0?'Blue 藍':'Red 紅')+' 思考中';
        else statusEl.textContent+=' · 電腦對戰 Bot vs Bot';
      }
    };
    label();
    kick();
  }
  if(document.readyState==='complete')init();
  else window.addEventListener('load',init);
})();
