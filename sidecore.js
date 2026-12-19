/* Sidestep switch for the square board (shared by the page and worker.js). Non-strict on purpose.
   SIDESTEP=false: when the straight jump over the opponent is impossible, there is no sidestep either. */
var SIDESTEP=false;
(function(){
  if(typeof legalMoves!=='function'||typeof bfs!=='function'||typeof blocked!=='function'||typeof inb!=='function')return;
  var base=legalMoves;
  legalMoves=function(s,i){
    if(SIDESTEP)return base(s,i);
    var me=s.p[i],op=s.p[1-i],res=[];
    for(var k=0;k<DIRS.length;k++){
      var dx=DIRS[k][0],dy=DIRS[k][1],nx=me.x+dx,ny=me.y+dy;
      if(!inb(nx,ny)||blocked(s.walls,me.x,me.y,dx,dy))continue;
      if(nx===op.x&&ny===op.y){
        var jx=nx+dx,jy=ny+dy;
        if(inb(jx,jy)&&!blocked(s.walls,nx,ny,dx,dy))res.push([jx,jy]);
      }else res.push([nx,ny]);
    }
    return res;
  };
})();
