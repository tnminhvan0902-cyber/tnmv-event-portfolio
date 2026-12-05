import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyGallery,galleryReducer,previewId} from './components/galleryState.ts';
import {publishableSource} from './components/mediaPolicy.ts';
import {resolveHashRoute} from './router.ts';
import {CASE_STUDIES} from './data/portfolioData.ts';
import {HOME_PROOF_POINTS} from './components/ExperienceHighlights.tsx';
test('Experience and Main canonical URLs retain detail/Beyond destinations',()=>{
 for(const input of ['#/experience','#/experience/main','#/experience/selected/']){assert.deepEqual(resolveHashRoute(input),{pageId:'experience/main',hash:'#/experience/main'});}
 assert.equal(resolveHashRoute('#/beyond/apec').hash,'#/experience/more');assert.equal(resolveHashRoute('#/experience/uehg').pageId,'experience/uehg');
});
test('gallery defaults empty; hover is temporary and click locks its choice',()=>{
 assert.equal(previewId(emptyGallery),null);
 let state=galleryReducer(emptyGallery,{type:'preview',id:'tba',origin:'pointer'});assert.equal(previewId(state),'tba');assert.equal(state.locked,null);
 state=galleryReducer(state,{type:'clear',origin:'pointer'});assert.equal(previewId(state),null);
 state=galleryReducer(state,{type:'lock',id:'uehg'});state=galleryReducer(state,{type:'preview',id:'choo',origin:'pointer'});assert.equal(previewId(state),'choo');
 state=galleryReducer(state,{type:'clear',origin:'pointer'});assert.equal(previewId(state),'uehg');
 state=galleryReducer(state,{type:'preview',id:'tba',origin:'focus'});state=galleryReducer(state,{type:'clear',origin:'pointer'});assert.equal(previewId(state),'tba');
 state=galleryReducer(state,{type:'clear',origin:'focus'});assert.equal(previewId(state),'uehg');
 state=galleryReducer(state,{type:'lock',id:'choo'});assert.equal(previewId(state),'choo');assert.equal(state.transient,null);
});
test('media cannot publish without confirmed permission and provenance',()=>{
 const slot={...CASE_STUDIES[0].heroSlot,src:undefined,metadata:undefined};assert.equal(publishableSource(slot),undefined);
 assert.equal(publishableSource({...slot,src:'/test-only.jpg'}),undefined);
 assert.equal(publishableSource({...slot,src:'/test-only.jpg',metadata:{source:'test fixture',publicationPermission:'pending'}}),undefined);
 assert.equal(publishableSource({...slot,src:'/test-only.jpg',metadata:{source:'test fixture',publicationPermission:'confirmed'}}),'/test-only.jpg');
 assert.equal(publishableSource({...slot,src:'javascript:invalid',metadata:{source:'test fixture',publicationPermission:'confirmed'}}),undefined);
});
test('M3 corrections preserve attendance and planned-gift scope',()=>{
 assert.equal(HOME_PROOF_POINTS[2].label,'Event Attendees');assert.ok(HOME_PROOF_POINTS[2].context.includes('Nơi Bắt Đầu 2026'));
 const uehg=CASE_STUDIES[1];assert.ok(uehg.outcomes.metrics[1].context.includes('not the number of people directly managed'));assert.ok(uehg.oneLineSummary.includes('26'));
 assert.ok(CASE_STUDIES[2].oneLineSummary.includes('2 PG + 2 helpers'));assert.equal(CASE_STUDIES[0].oneLineSummary,'22 service/vendor workstreams across 2 corporate events.');
});
