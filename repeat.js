/* Repetition rule. The same position (pieces, walls, walls left, side to move) appearing for the 3rd time ends the game.
   Decided by shortest path (smaller wins), then walls left (more wins), otherwise a draw. Loaded by walls-load.js on all three pages. */
(function(){
  var K=(typeof kind!=='undefined')?kind:'';
  if(K!=='sq'&&K!=='hex'&&K!=='poly')return;
  var REP=3;
  function init(){
    if(typeof kick!=='function'||typeof draw!=='function')return;
    var hist=[],lastS=null,lastTok=(K!=='sq')?tok:0,res='',undoing=false;
    function key(){
      if(K==='sq')return S.turn+'|'+S.p.map(function(p){return p.x+','+p.y+','+p.w;}).join(';')+'|'+S.walls.length;
      return S.turn+'|'+S.p.map(function(p){
        return (p.done?'D':'')+p.w+':'+p.pw.map(function(q){return q.q+','+q.r;}).sort().join('/');
      }).join(';')+'|'+S.edges.length;
    }
    function say(t){if(K==='sq')coachEl.textContent=t;else note(t);}
    function sqName(i){return i===me?'你 You':(mode==='net'?'對手 Opponent':'電腦 AI');}
    function judge(){
      var head='同一局面第 '+REP+' 次出現 Repetition ×'+REP+' — 依最短路徑判定 decided by shortest path: ';
      if(K==='sq'){
        var d0=dist(S,0),d1=dist(S,1),w=-1;
        if(d0!==d1)w=d0<d1?0:1;
        else if(S.p[0].w!==S.p[1].w)w=S.p[0].w>S.p[1].w?0:1;
        var info=' (最短路徑 path: 你 You '+dist(S,me)+' | '+dist(S,1-me)+'; 牆 walls: '+S.p[me].w+' | '+S.p[1-me].w+')';
        if(w!==-1)sfx(w===me?'win':'lose');
        return head+(w<0?'路徑與牆數都相同,和局 Draw':sqName(w)+' 贏 wins')+info;
      }
      var rows,fin=[],txt;
      if(K==='hex'){
        rows=S.p.map(function(p,i){return {i:i,d:mDist(S,i),w:p.w};});
      }else{
        fin=S.order.slice();
        rows=G.active(S).map(function(i){return {i:i,d:G.dist(S,i),w:S.p[i].w};});
      }
      rows.sort(function(a,b){return a.d-b.d||b.w-a.w||a.i-b.i;});
      var tie=!fin.length&&rows.length>1&&rows[0].d===rows[1].d&&rows[0].w===rows[1].w;
      var nm=function(i){return K==='hex'?('P'+(i+1)+' '+NAMES[i]):tag(i);};
      var parts=[];
      fin.forEach(function(i,k){parts.push('#'+(k+1)+' '+nm(i)+' (已完成 finished)');});
      rows.forEach(function(r,k){parts.push('#'+(fin.length+k+1)+' '+nm(r.i)+' (path '+r.d+', walls '+r.w+')');});
      sfx('win');
      return head+(tie?'領先者完全相同,和局 Draw — ':'')+parts.join(' | ');
    }
    function observe(){
      if(S===lastS)return;
      lastS=S;
      if(K!=='sq'&&tok!==lastTok){lastTok=tok;if(!undoing)hist=[];}
      var k=key();
      if(undoing){
        var ix=hist.lastIndexOf(k);
        hist=ix>=0?hist.slice(0,ix+1):[k];
        res='';
        return;
      }
      hist.push(k);
      res='';
      var c=0;
      hist.forEach(function(x){if(x===k)c++;});
      if(over)return;
      if(c>=REP){res=judge();over=true;}
      else if(c===REP-1)say('同一局面已出現 '+c+' 次,再重複一次將依最短路徑判定勝負 Same position seen '+c+' times; once more and the shortest path decides.');
    }
    var baseKick=kick;
    kick=function(){baseKick.apply(this,arguments);observe();};
    if(K==='sq'&&typeof resetGame==='function'){
      var baseReset=resetGame;
      resetGame=function(){hist=[];lastS=null;res='';baseReset.apply(this,arguments);};
    }
    var baseDraw=draw;
    draw=function(){
      baseDraw.apply(this,arguments);
      if(res)statusEl.textContent=res;
    };
    var ub=document.getElementById('undobtn');
    if(ub)ub.addEventListener('click',function(){undoing=true;setTimeout(function(){undoing=false;},0);},true);
    observe();
  }
  if(document.readyState==='complete')init();
  else window.addEventListener('load',init);
})();
