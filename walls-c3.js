function human(i){
  if(kind==='hex')return val('hmode')==='hot'||i===0;
  if(kind==='poly')return count()-(+val('pbots')||0)>i;
  return netMode()||i===0;
}
