function wlMk3(){
  var r2=wlEl('div','display:flex;gap:8px;flex-wrap:wrap;margin:6px 0');
  wui.gr=wlEl('button');
  wui.gr.onclick=wlResetAll;
  wui.gn=wlEl('button');
  wui.gn.onclick=wlNewGame;
  r2.appendChild(wui.gr);r2.appendChild(wui.gn);
  wui.box.appendChild(r2);
  var a=document.getElementById('guide');
  if(a&&a.parentNode)a.parentNode.insertBefore(wui.box,a);
  else document.body.appendChild(wui.box);
  wlRefresh();
  wui.box.addEventListener('toggle',wlRebuild);
}
