/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { pageIdToHash, hashToPageId, isExperienceDetailPage, getActiveNavSection } from './router.ts';
import { CASE_STUDIES, BEYOND_PROJECTS, CANDIDATE_PROFILE } from './data/portfolioData.ts';

test('router maps pageId to correct URL hash', () => {
  assert.equal(pageIdToHash('home'), '#/');
  assert.equal(pageIdToHash('experience'), '#/experience');
  assert.equal(pageIdToHash('experience/tba'), '#/experience/tba');
  assert.equal(pageIdToHash('experience/uehg'), '#/experience/uehg');
  assert.equal(pageIdToHash('experience/choo'), '#/experience/choo');
  assert.equal(pageIdToHash('beyond'), '#/beyond');
  assert.equal(pageIdToHash('about'), '#/about');
  assert.equal(pageIdToHash('contact'), '#/contact');
});

test('router parses URL hashes back to pageId correctly', () => {
  assert.equal(hashToPageId(''), 'home');
  assert.equal(hashToPageId('#/'), 'home');
  assert.equal(hashToPageId('#/experience'), 'experience');
  assert.equal(hashToPageId('#/experience/tba'), 'experience/tba');
  assert.equal(hashToPageId('#/experience/uehg'), 'experience/uehg');
  assert.equal(hashToPageId('#/experience/choo'), 'experience/choo');
  assert.equal(hashToPageId('#/beyond'), 'beyond');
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

test('getActiveNavSection preserves experience parent tab highlight', () => {
  assert.equal(getActiveNavSection('experience'), 'experience');
  assert.equal(getActiveNavSection('experience/tba'), 'experience');
  assert.equal(getActiveNavSection('experience/uehg'), 'experience');
  assert.equal(getActiveNavSection('experience/choo'), 'experience');
  assert.equal(getActiveNavSection('home'), 'home');
  assert.equal(getActiveNavSection('beyond'), 'beyond');
  assert.equal(getActiveNavSection('about'), 'about');
  assert.equal(getActiveNavSection('contact'), 'contact');
});

test('portfolio verified data matches prompt specifications exactly', () => {
  assert.equal(CASE_STUDIES.length, 3, 'Must contain exactly 3 main experiences');
  
  // 01 TBA Communication
  const tba = CASE_STUDIES.find((c) => c.slug === 'tba');
  assert.ok(tba);
  assert.equal(tba.company, 'TBA COMMUNICATION');
  assert.equal(tba.role, 'Project Admin');
  assert.equal(tba.period, 'March–June 2026');
  assert.ok(tba.oneLineSummary.includes('22 project documentation items across 2 corporate events'));

  // 02 UEH Guitar Club
  const uehg = CASE_STUDIES.find((c) => c.slug === 'uehg');
  assert.ok(uehg);
  assert.equal(uehg.company, 'UEH GUITAR CLUB');
  assert.ok(uehg.oneLineSummary.includes('26-member Event Department'));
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
  assert.ok(choo.oneLineSummary.includes('4 personnel'));
  assert.ok(choo.oneLineSummary.includes('2,800 planned gifts'));

  // Beyond projects
  assert.equal(BEYOND_PROJECTS.length, 4);
  assert.ok(BEYOND_PROJECTS.some((p) => p.title.includes('APEC')));
  assert.ok(BEYOND_PROJECTS.some((p) => p.title.includes('BOATS The Musical')));
  assert.ok(BEYOND_PROJECTS.some((p) => p.title.includes('Tiếp Sức Mùa Thi 2025')));
  assert.ok(BEYOND_PROJECTS.some((p) => p.title.includes('VPBank VnExpress Marathon')));

  // Candidate Profile
  assert.equal(CANDIDATE_PROFILE.name, 'Trần Như Minh Vân');
  assert.equal(CANDIDATE_PROFILE.email, 'tnminhvan.0902@gmail.com');
  assert.equal(CANDIDATE_PROFILE.gpa, '3.40 / 4.00');
  assert.equal(CANDIDATE_PROFILE.expectedGraduation, '2028');
});
