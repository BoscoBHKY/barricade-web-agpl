function wlRebuild(){
  if(!wui.list)return;
  var n=count(),i;
  wui.list.innerHTML='';
  for(i=0;n>i;i=i+1){wlRow(i,n);}
  wui.note.textContent=wlL('note')+(netMode()?' '+wlL('net'):'');
}
function wlRefresh(){
  if(!wui.box)return;
  wui.sum.textContent=wlL('title');
  wui.gl.textContent=wlL('group');
  wui.o[0].textContent=wlL('all');
  wui.o[1].textContent=wlL('humans');
  wui.o[2].textContent=wlL('bots');
  wui.ga.textContent=wlL('apply');
  wui.gr.textContent=wlL('reset');
  wui.gn.textContent=wlL('newg');
  wlRebuild();
}
