import { PageId } from './types.ts';
const projectAliases:Record<string,string>={boats:'beyond-boats','beyond-boats':'beyond-boats',tsmt:'beyond-tsmt','beyond-tsmt':'beyond-tsmt',xdv:'beyond-xdv','beyond-xdv':'beyond-xdv'};
const projectAlias=(key:string)=>Object.hasOwn(projectAliases,key)?projectAliases[key]:undefined;
const mainProjects = ['uehg', 'choo', 'tba'];
export function pageIdToHash(pageId:PageId):string {
  if(pageId==='home')return '#/';
  if(pageId==='experience')return '#/experience/main';
  if(pageId==='beyond')return '#/experience/more';
  return '#/'+pageId;
}
export interface HashRoute {pageId:PageId;hash:string;projectId?:string}
/** Preserve hash routing, detail URLs and historical Beyond bookmarks. */
export function resolveHashRoute(hash:string):HashRoute {
  const [rawPath,query='']=hash.replace(/^#\/?/,'').split('?');
  const routePath=rawPath.replace(/\/+$/,'');
  const params=new URLSearchParams(query);
  let pageId:PageId='home',projectId:string|undefined;
  if(routePath==='beyond'||routePath.startsWith('beyond/')){
    pageId='experience/more';projectId=projectAlias(routePath.slice('beyond/'.length))||projectAlias(params.get('project')||'');
  }else if(routePath==='experience/more'){
    pageId='experience/more';projectId=projectAlias(params.get('project')||'');
  }else if(routePath==='experience'||routePath==='experience/main'||routePath==='experience/selected'){
    pageId='experience/main';
    const selected=params.get('project')?.replace(/^experience-work-/, '');
    if(selected && mainProjects.includes(selected))projectId=`experience-work-${selected}`;
  }
  else if(routePath==='experience/tba'||routePath==='tba')pageId='experience/tba';
  else if(routePath==='experience/uehg'||routePath==='uehg')pageId='experience/uehg';
  else if(routePath==='experience/uehg/nbd-2026')pageId='experience/uehg/nbd-2026';
  else if(routePath==='experience/uehg/httyt-2026')pageId='experience/uehg/httyt-2026';
  else if(routePath==='experience/choo'||routePath==='choo')pageId='experience/choo';
  else if(routePath==='about'||routePath==='contact')pageId=routePath;
  return {pageId,hash:pageIdToHash(pageId)+(projectId?'?project='+projectId:''),...(projectId?{projectId}:{})};
}
export function hashToPageId(hash:string):PageId {return resolveHashRoute(hash).pageId;}
export function isExperienceDetailPage(pageId:PageId):boolean {return ['experience/tba','experience/uehg','experience/uehg/nbd-2026','experience/uehg/httyt-2026','experience/choo'].includes(pageId);}
export function getActiveNavSection(pageId:PageId):'home'|'experience'|'about'|'contact' {
  if(pageId.startsWith('experience')||pageId==='beyond')return 'experience';
  if(pageId==='about'||pageId==='contact')return pageId;
  return 'home';
}
