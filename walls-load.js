var wlFiles=['walls','walls-b','walls-b2','walls-b3','walls-c','walls-c2','walls-c3','walls-c4','walls-d','walls-d2','walls-e','walls-e2','walls-f','walls-g1','walls-g2','walls-h','walls-i','walls-j1','walls-j2','walls-k1','walls-k2','polywallfix','sidecore','undo','botsim','repeat','sidestep'];
var wlN;
for(var wlN=0;wlFiles.length>wlN;wlN=wlN+1){
  document.write('<'+'script src="'+wlFiles[wlN]+'.js"></'+'script>');
}
