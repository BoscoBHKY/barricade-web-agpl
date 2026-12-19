/* Poly page: per-shape map size (saved in localStorage as polySize3..polySize6). Load after polysquare.js and BEFORE walls-load.js. */
(function(){
  var SPEC={
    3:{def:9,min:4,max:14,lab:'邊長 Side (格)',cells:function(v){return v*(v+1)/2;}},
    4:{def:9,min:5,max:15,lab:'邊長 Size (格)',cells:function(v){return v*v;}},
    5:{def:5,min:3,max:9,lab:'圈數 Rings (圈)',cells:function(v){return 1+5*v*(v+1)/2;}},
    6:{def:4,min:3,max:8,lab:'半徑 Radius (格)',cells:function(v){return 3*v*(v+1)+1;}}
  };
  function sizeOf(n){
    var c=SPEC[n];
    try{var v=parseInt(localStorage.getItem('polySize'+n),10);if(v>=c.min&&v<=c.max)return v;}catch(e){}
    return c.def;
  }
  if(typeof PSPEC!=='undefined'){
    PSPEC[3].b.ymin=-(sizeOf(3)-1);
    var R=sizeOf(6);
    PSPEC[6].b={xmin:-R,xmax:R,ymin:-R,ymax:R,zmin:-R,zmax:R};
  }
  if(typeof makeBoard==='function'&&typeof makeSquare==='function'&&typeof makePenta==='function'){
    var base=makeBoard;
    makeBoard=function(n){
      if(n===4)return makeSquare(sizeOf(4));
      if(n===5)return makePenta(sizeOf(5));
      return base(n);
    };
  }
  var sel=document.getElementById('pplayers');
  if(!sel)return;
  try{
    var pk=localStorage.getItem('polyPick');
    if(pk!==null){localStorage.removeItem('polyPick');if(SPEC[pk])sel.value=pk;}
  }catch(e){}
  var d=document.createElement('details');
  d.id='mspanel';d.open=true;
  d.style.cssText='max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px';
  d.innerHTML='<summary style="cursor:pointer;font-weight:bold">地圖大小 Map size</summary><div style="margin-top:6px"><span id="psLab"></span> <input id="psNum" type="number" style="width:56px"> <button id="psApply">套用</button> <button id="psDef">預設</button></div><div id="psInfo" style="font-size:12px;opacity:.7;margin-top:4px"></div>';
  var anchor=document.getElementById('guide');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(d,anchor);else document.body.appendChild(d);
  var lab=document.getElementById('psLab'),num=document.getElementById('psNum'),info=document.getElementById('psInfo');
  function refresh(){
    var n=+sel.value,c=SPEC[n],cur=sizeOf(n);
    lab.textContent=c.lab;
    num.min=c.min;num.max=c.max;num.value=cur;
    info.textContent='目前 '+cur+(cur===c.def?' (預設)':' (預設 '+c.def+')')+'，範圍 '+c.min+' 到 '+c.max+'，共 '+c.cells(cur)+' 格，牆的數量不變。每種形狀各自記住大小，套用後會重新載入並開始新的一局。';
  }
  refresh();
  sel.addEventListener('change',refresh);
  document.getElementById('psApply').onclick=function(){
    var n=+sel.value,c=SPEC[n],v=Math.round(+num.value);
    if(!(v>=c.min))v=c.min;
    if(v>c.max)v=c.max;
    try{
      if(v===c.def)localStorage.removeItem('polySize'+n);else localStorage.setItem('polySize'+n,String(v));
      localStorage.setItem('polyPick',String(n));
    }catch(e){}
    location.reload();
  };
  document.getElementById('psDef').onclick=function(){
    var n=+sel.value;
    try{localStorage.removeItem('polySize'+n);localStorage.setItem('polyPick',String(n));}catch(e){}
    location.reload();
  };
})();
