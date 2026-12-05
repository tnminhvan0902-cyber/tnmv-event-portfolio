import test from 'node:test';
import assert from 'node:assert/strict';
import {CV_DOCUMENT_URL,CV_DOWNLOAD_NAME,probeCvDocument} from './components/cvDocument.ts';
test('CV stays pending for missing files or SPA HTML fallback',async()=>{
 let calls=0;const html=async()=>{calls++;return new Response('<html>app</html>',{headers:{'content-type':'text/html'}});};
 assert.equal(await probeCvDocument(html as typeof fetch),false);assert.equal(calls,1);
 assert.equal(await probeCvDocument((async()=>new Response(null,{status:404})) as typeof fetch),false);
 assert.equal(await probeCvDocument((async()=>{throw Error('offline');}) as typeof fetch),false);
});
test('CV links require PDF MIME AND signature; both actions use one fixed file',async()=>{
 let calls=0;const valid=async(url:unknown)=>{assert.equal(url,CV_DOCUMENT_URL);calls++;return calls===1?new Response(null,{headers:{'content-type':'application/pdf'}}):new Response('%PDF-1.7\nTest prefix only, not a document');};
 assert.equal(await probeCvDocument(valid as typeof fetch),true);assert.equal(calls,2);
 calls=0;const invalid=async()=>++calls===1?new Response(null,{headers:{'content-type':'application/pdf'}}):new Response('<html>wrong content</html>');
 assert.equal(await probeCvDocument(invalid as typeof fetch),false);assert.equal(CV_DOCUMENT_URL,'/documents/'+CV_DOWNLOAD_NAME);
});
