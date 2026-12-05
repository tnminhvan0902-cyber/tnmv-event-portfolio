/** Official owner-supplied bilingual CV PDFs; original bytes are preserved. */
export const CV_DOCUMENT_URL='/documents/minh-van-cv-en.pdf';
export const CV_DOWNLOAD_NAME='minh-van-cv-en.pdf';
export async function probeCvDocument(fetcher:typeof fetch=fetch,signal?:AbortSignal):Promise<boolean>{
 try{
  const head=await fetcher(CV_DOCUMENT_URL,{method:'HEAD',cache:'no-store',signal});
  if(!head.ok||head.headers.get('content-type')?.split(';')[0].trim()!=='application/pdf')return false;
  const response=await fetcher(CV_DOCUMENT_URL,{headers:{Range:'bytes=0-4'},signal});
  if(!response.ok||!response.body)return false;
  const reader=response.body.getReader();let prefix='';
  try{while(prefix.length<5){const {value,done}=await reader.read();if(done)break;prefix+=String.fromCharCode(...value.subarray(0,5-prefix.length));}}finally{await reader.cancel();}
  return prefix==='%PDF-';
 }catch{return false;}
}

export const CV_DOCUMENTS = [
 {language:'en',url:CV_DOCUMENT_URL,label:'View CV (English)',accessibleLabel:'Open English CV PDF in a new tab'},
 {language:'vi',url:'/documents/minh-van-cv-vi.pdf',label:'Vietnamese CV',accessibleLabel:'Open Vietnamese CV PDF in a new tab'},
] as const;
