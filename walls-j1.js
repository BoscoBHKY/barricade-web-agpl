function wlMk1(){
  var box=wlEl('details','max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px');
  box.id='wallpanel';
  wui.box=box;
  wui.sum=wlEl('summary','cursor:pointer;font-weight:bold');
  wui.note=wlEl('p','font-size:13px;color:#bbb;margin:6px 0');
  wui.list=wlEl('div');
  box.appendChild(wui.sum);
  box.appendChild(wui.note);
  box.appendChild(wui.list);
}
