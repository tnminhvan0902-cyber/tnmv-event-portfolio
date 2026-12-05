export function portraitMotion(x:number,y:number){
 const clamp=(n:number)=>Math.max(0,Math.min(1,Number.isFinite(n)?n:.5));
 const dx=clamp(x)-.5,dy=clamp(y)-.5;
 return {rotateX:-dy*5,rotateY:dx*5,translateX:dx*10,translateY:dy*10};
}
