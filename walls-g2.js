function wlRow(i,n){
  var row=wlEl('div','display:flex;gap:8px;align-items:center;margin:4px 0');
  var lab=wlEl('span','min-width:120px','P'+(i+1)+' ('+wlL(human(i)?'human':'bot')+')');
  var inp=wlEl('input','width:70px');
  inp.type='number';inp.min='0';inp.max=String(MAXW);inp.step='1';
  inp.placeholder=String(defWalls(n));
  inp.value=cfg[i]===null?'':String(cfg[i]);
  inp.onchange=function(){
    var t=String(inp.value).trim();
    cfg[i]=(t==='')?null:wlClamp(t);
    inp.value=cfg[i]===null?'':String(cfg[i]);
    save();
  };
  row.appendChild(lab);
  row.appendChild(inp);
  wui.list.appendChild(row);
}
