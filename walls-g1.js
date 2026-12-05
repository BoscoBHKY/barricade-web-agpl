var wui={};
function wlEl(tag,css,text){
  var e=document.createElement(tag);
  if(css)e.style.cssText=css;
  if(text)e.textContent=text;
  return e;
}
function wlClamp(v){
  var x=Math.round(+v);
  if(!isFinite(x))return null;
  return Math.max(0,Math.min(MAXW,x));
}
