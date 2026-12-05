import {PageId} from '../../types.ts';
export const LIGHTING_PRESETS={home:{key:520},experience:{key:440},about:{key:380},contact:{key:300}} as const;
export function routeCue(page:PageId):keyof typeof LIGHTING_PRESETS{return page.startsWith('experience')||page==='beyond'?'experience':page==='about'||page==='contact'?page:'home';}
