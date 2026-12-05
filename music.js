(function(){
'use strict';
var S=window.SETTINGS=window.SETTINGS||{bg:0,music:0.4,sfx:1};
var MAXB=20*1024*1024;
var audio=new Audio();audio.loop=true;audio.volume=S.music;
var url=null,fname='',ctx=null,master=null,timer=null,on=false,step=0,ui={};
var NOTES=[261.63,293.66,329.63,392.0,440.0,523.25];
var CHORDS=[[0,2,4],[1,3,5],[0,3,4],[2,4,5]];
var D={
music:['Music','音樂','音乐'],
errtype:['Please choose an audio file.','請選擇音訊檔案。','请选择音频文件。'],
errsize:['File too large (max 20 MB).','檔案太大（上限 20 MB）。','文件太大（上限 20 MB）。']
};
function L(k){var l=(window.I18N&&window.I18N.lang)||'en',i=l==='zh-Hant'?1:(l==='zh-Hans'?2:0);return D[k][i];}
function audioCtx(){
  if(!ctx){
    var C=window.AudioContext||window.webkitAudioContext;
    if(!C)return null;
    ctx=new C();master=ctx.createGain();master.connect(ctx.destination);
  }
  master.gain.value=0.5*S.music;
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
}
function tone(f,t,dur,vol,type){
  var o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(vol,t+Math.min(0.4,dur/3));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);
}
function tick(){
  if(!on||!ctx)return;
  var t=ctx.currentTime+0.05,ch=CHORDS[Math.floor(step/8)%CHORDS.length],s=step%8;
  if(s===0){ch.forEach(function(n){tone(NOTES[n]/2,t,5.4,0.12,'sine');});}
  tone(NOTES[ch[s%3]]*(s%4===3?2:1),t,1.4,0.1,'triangle');
  step++;
}
function playing(){return on||(url&&!audio.paused);}
function label(){if(ui.btn)ui.btn.textContent=playing()?'Music: ON':'Music: OFF';}
function stopSynth(){
  on=false;if(timer){clearInterval(timer);timer=null;}
  if(master&&ctx){try{master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(master.gain.value,ctx.currentTime);master.gain.linearRampToValueAtTime(0.0001,ctx.currentTime+0.3);}catch(e){}}
}
function toggle(){
  if(url){
    if(audio.paused){var p=audio.play();if(p&&p.catch)p.catch(function(){});}else audio.pause();
  }else if(on){stopSynth();}
  else if(audioCtx()){on=true;step=0;tick();timer=setInterval(tick,600);}
  label();
}
function setFile(f){
  if(!f)return;
  if(!/^audio\//.test(f.type)){alert(L('errtype'));return;}
  if(f.size>MAXB){alert(L('errsize'));return;}
  stopSynth();
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(f);fname=f.name;
  audio.src=url;audio.volume=S.music;
  var p=audio.play();if(p&&p.catch)p.catch(function(){});
  if(ui.name)ui.name.textContent=fname;
  label();
}
window.MUSIC={setVol:function(v){audio.volume=v;if(master)master.gain.value=0.5*v;}};
function el(tag,css,text){var e=document.createElement(tag);if(css)e.style.cssText=css;if(text)e.textContent=text;return e;}
function refresh(){if(ui.lbl)ui.lbl.textContent=L('music')+' ';}
function build(){
  var bar=document.getElementById('bar');if(!bar||!bar.parentNode)return;
  var box=el('div');box.id='bar2';
  var lab=el('label');lab.className='file';
  ui.lbl=el('span');lab.appendChild(ui.lbl);
  var inp=el('input');inp.type='file';inp.accept='audio/*';
  inp.onchange=function(){setFile(inp.files&&inp.files[0]);inp.value='';};
  lab.appendChild(inp);
  ui.btn=el('button');ui.btn.onclick=toggle;
  ui.name=el('span');ui.name.id='musicname';
  [lab,ui.btn,ui.name].forEach(function(x){box.appendChild(x);});
  bar.parentNode.insertBefore(box,bar.nextSibling);
  refresh();label();
  var sel=document.getElementById('langsel');
  if(sel)sel.addEventListener('change',refresh);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
