var kind='sq';
if(document.getElementById('hplayers')){kind='hex';}
else if(document.getElementById('pplayers')){kind='poly';}
var KEY='wallcfg_'+kind;
var MAXW=50;
var cfg=[];
