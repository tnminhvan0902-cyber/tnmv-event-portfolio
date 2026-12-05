export const CUE_DURATION=780;
let ticket=0;
let current:{id:number;start:number;direction:1|-1}|null=null;
export function beginNavigationCue(direction:1|-1,now=performance.now()){
 current={id:++ticket,start:now,direction};return current.id;
}
export function cancelNavigationCue(id?:number){if(id===undefined||current?.id===id)current=null;}
export function readNavigationCue(now=performance.now()){
 if(!current)return {active:false,progress:1,direction:1 as const,id:ticket};
 const progress=Math.min(1,Math.max(0,(now-current.start)/CUE_DURATION));
 return {active:progress<1,progress,direction:current.direction,id:current.id};
}
