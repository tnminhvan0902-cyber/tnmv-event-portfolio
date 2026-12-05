import {PhotoSlotItem} from '../types.ts';
export function publishableSource(slot?:PhotoSlotItem){return slot?.src&&/^\/(?!\/)|^https?:\/\//.test(slot.src)&&slot.metadata?.publicationPermission==='confirmed'&&slot.metadata.source?slot.src:undefined;}
