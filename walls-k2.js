function wlWire(){
  var ids=['hplayers','hmode','pplayers','pbots'],j,e;
  for(j=0;ids.length>j;j=j+1){
    e=document.getElementById(ids[j]);
    if(e)e.addEventListener('change',wlRebuild);
  }
  var sel=document.getElementById('langsel');
  if(sel)sel.addEventListener('change',wlRefresh);
}
function wlBuild(){wlMk1();wlMk2();wlMk3();wlWire();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wlBuild);
else wlBuild();
