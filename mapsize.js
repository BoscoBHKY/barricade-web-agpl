/* Shared map-size panel. mapSizeGet reads a saved size from localStorage; mapSizePanel builds the UI (Apply saves + reloads, Default clears + reloads). */
function mapSizeGet(key,def,min,max){
  try{const v=parseInt(localStorage.getItem(key),10);if(v>=min&&v<=max)return v;}catch(e){}
  return def;
}
function mapSizePanel(o){
  const cur=mapSizeGet(o.key,o.def,o.min,o.max);
  const d=document.createElement('details');
  d.id='mspanel';d.open=true;
  d.style.cssText='max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px';
  d.innerHTML='<summary style="cursor:pointer;font-weight:bold">地圖大小 Map size</summary><div style="margin-top:6px">'+o.label+' <input id="msNum" type="number" min="'+o.min+'" max="'+o.max+'" value="'+cur+'" style="width:56px"> <button id="msApply">套用</button> <button id="msDef">預設</button></div><div id="msInfo" style="font-size:12px;opacity:.7;margin-top:4px"></div>';
  const anchor=document.getElementById('guide');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(d,anchor);else document.body.appendChild(d);
  const info=document.getElementById('msInfo');
  info.textContent='目前 '+cur+(cur===o.def?' (預設)':' (預設 '+o.def+')')+'，範圍 '+o.min+' 到 '+o.max+'。'+(o.info?o.info(cur):'')+' 套用後會重新載入並開始新的一局。';
  document.getElementById('msApply').onclick=function(){
    let v=Math.round(+document.getElementById('msNum').value);
    if(!(v>=o.min))v=o.min;
    if(v>o.max)v=o.max;
    try{if(v===o.def)localStorage.removeItem(o.key);else localStorage.setItem(o.key,String(v));}catch(e){}
    location.reload();
  };
  document.getElementById('msDef').onclick=function(){
    try{localStorage.removeItem(o.key);}catch(e){}
    location.reload();
  };
}
