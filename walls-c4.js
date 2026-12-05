function defWalls(n){
  if(kind==='hex')return HWALLS[n];
  if(kind==='poly')return PSPEC[n].walls;
  return 10;
}
