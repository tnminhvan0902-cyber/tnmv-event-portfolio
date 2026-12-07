/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { pageIdToHash, hashToPageId, isExperienceDetailPage, getActiveNavSection,resolveHashRoute } from './router.ts';
import { CASE_STUDIES, CANDIDATE_PROFILE } from './data/portfolioData.ts';
import {routeCue,LIGHTING_PRESETS} from './components/stage3d/lightingPresets.ts';
import {beginNavigationCue,cancelNavigationCue,readNavigationCue} from './components/stage3d/navigationTransition.ts';
import {openingProgress,openingCue,OPENING_MS,living,finishOpening} from './components/stage3d/livingStage.ts';

test('interrupted opening clears pending state and notifies HTML to reveal',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'window');
 const events=new EventTarget();let ended=false;
 events.addEventListener('stage-opening-end',()=>{ended=true;});
 Object.defineProperty(globalThis,'window',{value:events,configurable:true});
 try{living.pending=true;living.start=100;living.open=.3;finishOpening();assert.equal(living.pending,false);assert.equal(living.open,1);assert.equal(living.start,-1);assert.equal(ended,true);}
 finally{if(previous)Object.defineProperty(globalThis,'window',previous);else Reflect.deleteProperty(globalThis,'window');}
});

test('opening clock clamps before start and completes in 2.7 seconds',()=>{
 assert.equal(OPENING_MS,2700);assert.equal(openingProgress(0,100),0);assert.equal(openingProgress(1450,100),.5);assert.equal(openingProgress(2800,100),1);assert.equal(openingProgress(9000,100),1);
});
test('follow spots search in darkness, reveal the name before the house lights, then settle',()=>{
 assert.equal(openingCue(0).light,0);assert.equal(openingCue(0).beam,0);
 assert.equal(openingCue(.3).name,0);assert.equal(openingCue(.3).light,0);
 assert.ok(openingCue(.15).spotX>.5);assert.ok(openingCue(.3).spotX<.5);
 assert.equal(openingCue(.67).name,1);assert.equal(openingCue(.67).light,0);assert.equal(openingCue(.67).support,0);
 assert.equal(openingCue(1).light,1);assert.equal(openingCue(1).support,1);assert.equal(openingCue(1).beam,0);
});
test('navigation cues replace stale transitions and preserve reverse direction',()=>{
 const old=beginNavigationCue(1,100);assert.equal(readNavigationCue(490).progress,.5);
 const latest=beginNavigationCue(-1,500);cancelNavigationCue(old);assert.equal(readNavigationCue(600).id,latest);assert.equal(readNavigationCue(600).direction,-1);
 assert.equal(readNavigationCue(1280).active,false);cancelNavigationCue(latest);assert.equal(readNavigationCue(600).active,false);
});

test('route cues use finite discrete presets and share the Experience cue for detail routes',()=>{
 for(const page of ['experience','experience/more','experience/tba','experience/uehg','experience/choo','beyond'] as const)assert.equal(routeCue(page),'experience');
 assert.equal(routeCue('home'),'home');assert.equal(routeCue('contact'),'contact');assert.equal(routeCue('about'),'about');
 for(const preset of Object.values(LIGHTING_PRESETS))assert.ok(Number.isFinite(preset.key)&&preset.key>0);
 assert.equal(LIGHTING_PRESETS.home.key,520);
});

test('router maps pageId to correct URL hash', () => {
  assert.equal(pageIdToHash('home'), '#/');
  assert.equal(pageIdToHash('experience'), '#/experience/main');
  assert.equal(pageIdToHash('experience/tba'), '#/experience/tba');
  assert.equal(pageIdToHash('experience/uehg'), '#/experience/uehg');
  assert.equal(pageIdToHash('experience/choo'), '#/experience/choo');
  assert.equal(pageIdToHash('beyond'), '#/experience/more');
  assert.equal(pageIdToHash('experience/more'),'#/experience/more');
  assert.equal(pageIdToHash('about'), '#/about');
  assert.equal(pageIdToHash('contact'), '#/contact');
});

test('router parses URL hashes back to pageId correctly', () => {
  assert.equal(hashToPageId(''), 'home');
  assert.equal(hashToPageId('#/'), 'home');
  assert.equal(hashToPageId('#/experience'), 'experience/main');
  assert.equal(hashToPageId('#/experience/tba'), 'experience/tba');
  assert.equal(hashToPageId('#/experience/uehg'), 'experience/uehg');
  assert.equal(hashToPageId('#/experience/choo'), 'experience/choo');
  assert.equal(hashToPageId('#/beyond'), 'experience/more');
  assert.equal(hashToPageId('#/experience/more'),'experience/more');
  assert.equal(hashToPageId('#/about'), 'about');
  assert.equal(hashToPageId('#/contact'), 'contact');
  // Tolerant parsing for short paths
  assert.equal(hashToPageId('#/tba'), 'experience/tba');
  assert.equal(hashToPageId('#/uehg'), 'experience/uehg');
  assert.equal(hashToPageId('#/choo'), 'experience/choo');
  // Unknown falls back to home
  assert.equal(hashToPageId('#/unknown-route'), 'home');
});

test('isExperienceDetailPage correctly identifies detail sub-routes', () => {
  assert.equal(isExperienceDetailPage('experience/tba'), true);
  assert.equal(isExperienceDetailPage('experience/uehg'), true);
  assert.equal(isExperienceDetailPage('experience/choo'), true);
  assert.equal(isExperienceDetailPage('experience'), false);
  assert.equal(isExperienceDetailPage('home'), false);
  assert.equal(isExperienceDetailPage('beyond'), false);
});

test('NBD has a direct case-study route with UEHG as its separate parent', () => {
  const nbd = 'experience/uehg/nbd-2026';
  assert.equal(pageIdToHash(nbd), '#/experience/uehg/nbd-2026');
  assert.equal(hashToPageId('#/experience/uehg/nbd-2026'), nbd);
  assert.equal(resolveHashRoute('#/experience/uehg/nbd-2026/').hash, '#/experience/uehg/nbd-2026');
  assert.equal(resolveHashRoute('#/experience/uehg').pageId, 'experience/uehg');
  assert.equal(resolveHashRoute('#/uehg').hash, '#/experience/uehg');
  assert.equal(isExperienceDetailPage(nbd), true);
  assert.equal(getActiveNavSection(nbd), 'experience');
  assert.equal(routeCue(nbd), 'experience');
});

test('HTTYT opens directly under UEHG and retains the Experience navigation context', () => {
  const route = 'experience/uehg/httyt-2026';
  assert.equal(pageIdToHash(route), '#/' + route);
  assert.equal(hashToPageId('#/' + route), route);
  assert.equal(resolveHashRoute('#/' + route + '/').hash, '#/' + route);
  assert.equal(isExperienceDetailPage(route), true);
  assert.equal(getActiveNavSection(route), 'experience');
  assert.equal(routeCue(route), 'experience');
});

test('getActiveNavSection preserves experience parent tab highlight', () => {
  assert.equal(getActiveNavSection('experience'), 'experience');
  assert.equal(getActiveNavSection('experience/tba'), 'experience');
  assert.equal(getActiveNavSection('experience/uehg'), 'experience');
  assert.equal(getActiveNavSection('experience/choo'), 'experience');
  assert.equal(getActiveNavSection('home'), 'home');
  assert.equal(getActiveNavSection('beyond'), 'experience');
  assert.equal(getActiveNavSection('experience/more'),'experience');
  assert.equal(getActiveNavSection('about'), 'about');
  assert.equal(getActiveNavSection('contact'), 'contact');
});

test('historical Beyond project links retain their target and canonical group URL',()=>{
  for(const id of ['beyond-boats','beyond-tsmt','beyond-xdv']){
    const short=id.replace('beyond-','');
    for(const input of ['#/beyond/'+short,'#/beyond?project='+id,'#/experience/more?project='+id]){
      const route=resolveHashRoute(input);
      assert.equal(route.pageId,'experience/more');assert.equal(route.projectId,id);
      assert.equal(route.hash,'#/experience/more?project='+id);
    }
  }
  assert.equal(resolveHashRoute('#/beyond').hash,'#/experience/more');
  for(const input of ['#/beyond/apec', '#/beyond/marathon', '#/experience/more?project=beyond-apec', '#/experience/more?project=beyond-marathon']) {
    assert.deepEqual(resolveHashRoute(input),{pageId:'experience/more',hash:'#/experience/more'});
  }
  assert.equal(resolveHashRoute('#/beyond?project=unrecognized').projectId,undefined);
  assert.equal(resolveHashRoute('#/beyond?project=__proto__').projectId,undefined);
  assert.equal(resolveHashRoute('#/experience/uehg/').hash,'#/experience/uehg');
});

test('Main Experience project links resolve to the matching cards', () => {
  for (const slug of ['uehg', 'choo', 'tba']) {
    const projectId = `experience-work-${slug}`;
    const hash = `#/experience/main?project=${projectId}`;
    assert.deepEqual(resolveHashRoute(hash), {pageId: 'experience/main', hash, projectId});
    assert.deepEqual(resolveHashRoute(`#/experience?project=${slug}`), {pageId: 'experience/main', hash, projectId});
  }
  assert.equal(resolveHashRoute('#/experience/main?project=boats').hash, '#/experience/main');
});

test('portfolio baseline data matches prompt specifications exactly', () => {
  assert.equal(CASE_STUDIES.length, 3, 'Must contain exactly 3 main experiences');
  
  // 01 TBA Communication
  const tba = CASE_STUDIES.find((c) => c.slug === 'tba');
  assert.ok(tba);
  assert.equal(tba.company, 'TBA COMMUNICATION');
  assert.equal(tba.role, 'Project Admin');
  assert.equal(tba.period, 'March–June 2026');
  assert.equal(tba.oneLineSummary, '22 service/vendor workstreams across 2 corporate events.');

  // 02 UEH Guitar Club
  const uehg = CASE_STUDIES.find((c) => c.slug === 'uehg');
  assert.ok(uehg);
  assert.equal(uehg.company, 'UEH GUITAR CLUB');
  assert.ok(uehg.oneLineSummary.includes('26 Event Department members'));
  assert.equal(uehg.subProjects?.length, 2, 'UEH Guitar Club must have 2 interactive sub-projects');
  assert.equal(uehg.subProjects[0].name, 'Nơi Bắt Đầu 2026');
  assert.ok(uehg.subProjects[0].metric.includes('900+ Attendees'));
  assert.equal(uehg.subProjects[1].name, 'Hành Trình Trao Yêu Thương 2026');
  assert.ok(uehg.subProjects[1].metric.includes('1,000 Tickets'));

  // 03 CHOO Communications
  const choo = CASE_STUDIES.find((c) => c.slug === 'choo');
  assert.ok(choo);
  assert.equal(choo.company, 'CHOO COMMUNICATIONS');
  assert.equal(choo.role, 'Event Coordinator');
  assert.equal(choo.period, 'January 2026');
  assert.ok(choo.oneLineSummary.includes('PEPSI — Ngàn Khoảnh Khắc Vàng'));
  assert.ok(choo.oneLineSummary.includes('2 PG + 2 helpers'));
  assert.ok(choo.oneLineSummary.includes('planned distribution of 2,800 gifts'));

  // Candidate Profile
  assert.equal(CANDIDATE_PROFILE.name, 'Trần Như Minh Vân');
  assert.equal(CANDIDATE_PROFILE.email, 'tnminhvan.0902@gmail.com');
  assert.equal(CANDIDATE_PROFILE.gpa, '3.40 / 4.00');
  assert.equal(CANDIDATE_PROFILE.expectedGraduation, '2028');
});


