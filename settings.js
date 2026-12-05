(function(){
'use strict';
var S=window.SETTINGS=window.SETTINGS||{bg:0,music:0.4,sfx:1};
var DEF={bg:0,music:0.4,sfx:1};
try{var sv=JSON.parse(localStorage.getItem('settings')||'{}');['bg','music','sfx'].forEach(function(k){if(typeof sv[k]==='number'&&sv[k]>=0&&sv[k]<=1)S[k]=sv[k];});}catch(e){}
function save(){try{localStorage.setItem('settings',JSON.stringify(S));}catch(e){}}
var D={
title:['Settings','設定','设置'],
bg:['Background transparency','背景透明度','背景透明度'],
music:['Music volume','背景音樂音量','背景音乐音量'],
sfx:['Sound effect volume','音效音量','音效音量'],
def:['Default','預設','默认']
};
function L(k){var l=(window.I18N&&window.I18N.lang)||'en',i=l==='zh-Hant'?1:(l==='zh-Hans'?2:0);return D[k][i];}
var pct=function(v){return Math.round(v*100)+'%';};
/* sound-effect volume also scales the built-in synthesized sounds */
if(typeof tone==='function'){
  var baseTone=tone;
  tone=function(f,d,type,v,delay,slide){return baseTone(f,d,type,Math.max(0.0001,(v||0.15)*S.sfx),delay,slide);};
}
/* background transparency: a dark layer on top of the background */
var layer=null;
function applyBg(){if(layer)layer.style.opacity=String(S.bg);}
var musicEl=document.getElementById('musicvol');
function applyMusic(){
  if(musicEl){
    musicEl.value=String(S.music);
    var ev;try{ev=new Event('input',{bubbles:true});}catch(e){ev=document.createEvent('Event');ev.initEvent('input',true,true);}
    musicEl.dispatchEvent(ev);
  }else if(window.MUSIC)window.MUSIC.setVol(S.music);
}
var rows=[];
function el(tag,css,text){var e=document.createElement(tag);if(css)e.style.cssText=css;if(text)e.textContent=text;return e;}
function addRow(box,key){
  var row=el('div','display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0');
  var label=el('span','min-width:170px');
  var rng=el('input');rng.type='range';rng.min='0';rng.max='100';rng.step='1';rng.style.cssText='flex:1;min-width:120px';
  var val=el('span','min-width:42px;text-align:right;font-variant-numeric:tabular-nums');
  var def=el('button');
  function apply(){
    if(key==='bg')applyBg();else if(key==='music')applyMusic();
  }
  function show(){rng.value=String(Math.round(S[key]*100));val.textContent=pct(S[key]);}
  rng.oninput=function(){S[key]=(+rng.value)/100;val.textContent=pct(S[key]);apply();save();};
  def.onclick=function(){S[key]=DEF[key];show();apply();save();};
  [label,rng,val,def].forEach(function(x){row.appendChild(x);});
  box.appendChild(row);
  rows.push({key:key,label:label,def:def,show:show});
  show();
}
function refresh(){
  if(!rows.length)return;
  title.textContent=L('title');
  rows.forEach(function(r){r.label.textContent=L(r.key);r.def.textContent=L('def')+' ('+pct(DEF[r.key])+')';r.show();});
}
var title=null;
function build(){
  layer=el('div','position:fixed;top:0;left:0;right:0;bottom:0;background:#1e1e24;pointer-events:none;z-index:-1;opacity:0');
  layer.id='bgdim';document.body.appendChild(layer);
  var box=el('details','max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px');
  box.id='settingspanel';
  title=el('summary','cursor:pointer;font-weight:bold');box.appendChild(title);
  addRow(box,'bg');
  addRow(box,'music');
  if(musicEl)musicEl.style.display='none';
  addRow(box,'sfx');
  var anchor=document.getElementById('sfxpanel')||document.getElementById('guide');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(box,anchor);else document.body.appendChild(box);
  applyBg();applyMusic();refresh();
  var sel=document.getElementById('langsel');
  if(sel)sel.addEventListener('change',refresh);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
