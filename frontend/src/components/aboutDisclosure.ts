export interface DisclosureState {locked:boolean;pointer:boolean;focus:boolean;suppressed:boolean}
export type DisclosureAction={type:'pointer'|'focus';inside:boolean}|{type:'toggle'};
export function disclosureOpen(state:DisclosureState){return state.locked||(!state.suppressed&&(state.pointer||state.focus));}
export function disclosureReducer(state:DisclosureState,action:DisclosureAction):DisclosureState{
 if(action.type==='toggle')return {...state,locked:!state.locked,suppressed:state.locked};
 const next={...state,[action.type]:action.inside};
 return !next.pointer&&!next.focus?{...next,suppressed:false}:next;
}
