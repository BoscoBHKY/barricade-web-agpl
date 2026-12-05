function wlMk2(){
  var g=wlEl('div','display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0');
  wui.gl=wlEl('span');
  wui.gv=wlEl('input','width:70px');
  wui.gv.type='number';wui.gv.min='0';wui.gv.max=String(MAXW);wui.gv.step='1';
  wui.gs=wlEl('select');
  wui.o=[];
  var keys=['all','humans','bots'],k,o;
  for(k=0;keys.length>k;k=k+1){
    o=document.createElement('option');
    o.value=keys[k];
    wui.gs.appendChild(o);
    wui.o.push(o);
  }
  wui.ga=wlEl('button');
  wui.ga.onclick=wlApply;
  g.appendChild(wui.gl);g.appendChild(wui.gv);g.appendChild(wui.gs);g.appendChild(wui.ga);
  wui.box.appendChild(g);
}
