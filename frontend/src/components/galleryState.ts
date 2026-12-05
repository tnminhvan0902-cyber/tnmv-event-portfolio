export interface GalleryState {locked:string|null;transient:string|null;origin:'pointer'|'focus'|null}
export type GalleryAction={type:'preview';id:string;origin:'pointer'|'focus'}|{type:'clear';origin:'pointer'|'focus'}|{type:'lock';id:string}|{type:'reset'};
export const emptyGallery:GalleryState={locked:null,transient:null,origin:null};
export function galleryReducer(state:GalleryState,action:GalleryAction):GalleryState{
 if(action.type==='reset')return emptyGallery;
 if(action.type==='lock')return {locked:action.id,transient:null,origin:null};
 if(action.type==='preview')return {...state,transient:action.id,origin:action.origin};
 return state.origin===action.origin?{...state,transient:null,origin:null}:state;
}
export function previewId(state:GalleryState){return state.transient??state.locked;}
