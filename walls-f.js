wlD.human=['human','真人','真人'];
wlD.bot=['bot','電腦','电脑'];
wlD.group=['Set several at once','一次設定多位玩家','一次设置多位玩家'];
wlD.all=['All players','所有玩家','所有玩家'];
wlD.humans=['All humans','所有真人','所有真人'];
wlD.bots=['All bots','所有電腦','所有电脑'];
wlD.apply=['Apply','套用','应用'];
wlD.reset=['Reset to defaults','全部恢復預設','全部恢复默认'];
wlD.newg=['Start new game','開始新的一局','开始新的一局'];
function wlL(k){
  var l=(window.I18N&&window.I18N.lang)||'en',i=0;
  if(l==='zh-Hant')i=1;
  if(l==='zh-Hans')i=2;
  return wlD[k][i];
}
