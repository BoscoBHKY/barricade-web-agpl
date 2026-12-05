function wlApply(){
  var t=String(wui.gv.value).trim();
  if(t==='')return;
  var x=wlClamp(t);
  if(x===null)return;
  var sc=wui.gs.value,n=count(),i,h;
  for(i=0;n>i;i=i+1){
    h=human(i);
    if(sc==='all'||(sc==='humans'&&h)||(sc==='bots'&&!h))cfg[i]=x;
  }
  save();
  wlRebuild();
}
function wlResetAll(){
  var i;
  for(i=0;cfg.length>i;i=i+1){cfg[i]=null;}
  save();
  wlRebuild();
}
function wlNewGame(){
  var id='pnew';
  if(kind==='sq')id='restart';
  if(kind==='hex')id='hnew';
  var b=document.getElementById(id);
  if(b)b.click();
}
