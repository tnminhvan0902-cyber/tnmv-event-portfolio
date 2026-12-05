export const OPENING_MS=4800;
const ease = (value: number) => { const p=Math.min(1,Math.max(0,value)); return p*p*(3-2*p); };
/** Curtains first, searching spots, name focus, then the house lights. */
export function openingCue(progress: number) {
 const p=Math.min(1,Math.max(0,progress));
 const focus=ease((p-.46)/.18);
 return {
  curtain:ease(p/.16),
  light:ease((p-.72)/.28),
  name:ease((p-.49)/.16),
  support:ease((p-.76)/.20),
  focus,
  spotX:.5+Math.sin((p-.05)*Math.PI*7)*.35*(1-focus),
  spotY:.44+Math.sin(p*Math.PI*5)*.13*(1-focus),
  beam:ease((p-.03)/.09)*(1-ease((p-.80)/.20)),
 };
}
export const living={pending:false,start:-1,open:1,light:1,opening:1,home:false,reduced:false,chapter:0,pointer:{x:2,y:2},drag:{side:0,x:0,y:0,amount:0,target:0},revealAt:-1,burstAt:-10000,ring:0,ringTarget:0};
export function finishOpening(){living.pending=false;living.start=-1;living.open=1;living.light=1;living.opening=1;window.dispatchEvent(new Event('stage-opening-end'));}
export function openingProgress(now:number,start:number){return Math.min(1,Math.max(0,(now-start)/OPENING_MS));}
export function tickOpening(now=performance.now()){
 if(living.pending&&living.start<0){living.start=now;window.dispatchEvent(new Event('stage-opening-start'));}
 if(living.pending){
  const p=openingProgress(now,living.start), cue=openingCue(p);
  living.open=cue.curtain;living.light=cue.light;living.opening=p;
  if(typeof document!=='undefined'){
   const style=document.documentElement.style;
   style.setProperty('--opening-name',String(cue.name));
   style.setProperty('--opening-support',String(cue.support));
   style.setProperty('--opening-glow',String(cue.focus*(1-cue.light)));
   document.documentElement.dataset.openingBeat=p<.49?'search':p<.72?'name':'lights';
  }
  if(p===1)finishOpening();
 }
 return living.open;
}
