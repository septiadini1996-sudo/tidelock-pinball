// EMBERTIDE palette, stage geometry, number formatting.
export const VIEW={width:720,height:1280,hud:56,footer:50};export const SCREEN={COVER:"cover",PLAY:"play",OVER:"over"};export const STAGE={landscape:!1,tableX:330,tableW:620,
hud:null,hudH:!1,crewClear:!1,cam:null};export function setLandscapeStage(){VIEW.width=1280,VIEW.height=720,STAGE.landscape=!0}export function setHudVariant(e){STAGE.hudH="H"===e,
STAGE.hud=STAGE.hudH?"G":e,STAGE.tableX=190,STAGE.tableW=900}export const INK={base:"#181209",panel:"#241505",gold:"#ffd257",amber:"#ffb340",cream:"#f5ead2",muted:"#a79a85",
cyan:"#37e0ff",red:"#c0453e",wood:"#5d4423",water:"#27506e",deep:"#201912",sky:"#332619",silhouette:"#0a0806",woodDark:"#33240f",woodMid:"#77572a",woodLight:"#d9ab5e",
teal:"#175263",brass:"#8a6a24"};export const FONT=['"Avenir Next"','"Segoe UI"',"system-ui","sans-serif"].join(", ");export function fmt(e){
return Math.round(e).toLocaleString("en-US")}
