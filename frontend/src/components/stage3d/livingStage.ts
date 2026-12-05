export const OPENING_MS=1800;
export const living={pending:false,start:-1,open:1,home:false,reduced:false,pointer:{x:2,y:2},drag:{side:0,x:0,y:0,amount:0,target:0},revealAt:-1,burstAt:-10000,ring:0,ringTarget:0};
export function finishOpening(){living.pending=false;living.start=-1;living.open=1;window.dispatchEvent(new Event('stage-opening-end'));}
export function openingProgress(now:number,start:number){return Math.min(1,Math.max(0,(now-start)/OPENING_MS));}
export function tickOpening(now=performance.now()){
 if(living.pending&&living.start<0){living.start=now;window.dispatchEvent(new Event('stage-opening-start'));}
 if(living.pending){const p=openingProgress(now,living.start);living.open=p*p*(3-2*p);if(p===1)finishOpening();}
 return living.open;
}
