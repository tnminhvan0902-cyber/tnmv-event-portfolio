import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CHOO_FACTS, CHOO_GIFTS, CHOO_MEDIA, CHOO_JOURNEY, CHOO_AFTERMOVIE, chooPhoto} from './data/choo2026.ts';
import {ChooCustomerJourney} from './components/ChooCustomerJourney.tsx';
import {ChooJourneyVisual} from './components/ChooJourneyVisual.tsx';
import {ChooMediaProvider, ChooPhoto} from './components/ChooMedia.tsx';
import {ChooBrand} from './components/ChooBrand.tsx';
import {ChooCreditRecognition, CHOO_CREDIT_DETAIL} from './components/ChooCreditRecognition.tsx';
import {CHOO_ARCHIVE_GROUPS, ChooPhotoArchive} from './components/ChooPhotoArchive.tsx';
import {galleryReducer} from './components/galleryState.ts';
import {resolveHashRoute, pageIdToHash, getActiveNavSection} from './router.ts';

test('CHOO keeps one existing canonical route and Experience navigation context', () => {
  for (const input of ['#/experience/choo', '#/experience/choo/', '#/choo']) assert.deepEqual(resolveHashRoute(input), {pageId: 'experience/choo', hash: '#/experience/choo'});
  assert.equal(pageIdToHash('experience/choo'), '#/experience/choo');
  assert.equal(getActiveNavSection('experience/choo'), 'experience');
});

test('approved stock allocation totals planned items, with no invented supplementary count', () => {
  assert.equal(CHOO_GIFTS.reduce((sum, gift) => sum + gift.quantity, 0), 2800);
  assert.deepEqual(CHOO_GIFTS.map(gift => gift.quantity), [100, 2200, 500]);
  assert.equal(CHOO_FACTS.plannedGifts, 2800);
  assert.equal(CHOO_FACTS.staff, CHOO_FACTS.pgs + CHOO_FACTS.helpers);
  assert.equal(CHOO_FACTS.days, 3);
  assert.equal(CHOO_FACTS.supplementaryGifts, null);
});

test('all eighteen transfer files retain their manifest hashes and native dimensions', () => {
  const manifest = JSON.parse(readFileSync(new URL('../design/references/choo2026/CHOO_2026_MEDIA_MANIFEST.json', import.meta.url), 'utf8'));
  const local = CHOO_MEDIA.filter(item => item.publicPath?.startsWith('/media/choo2026/'));
  assert.equal(local.length, 18);
  assert.equal(new Set(local.map(item => item.publicPath)).size, 18);
  for (const source of manifest.assets) {
    const item = local.find(item => item.publicPath?.endsWith('/' + source.handoffRelativeFile))!;
    assert.ok(item, source.sourceFile);
    const data = readFileSync(new URL('../public' + item.publicPath, import.meta.url));
    assert.equal(createHash('sha256').update(data).digest('hex'), source.webpSha256);
    assert.equal(item.sha256, source.webpSha256);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP');
    assert.deepEqual(item.resolution, {width: source.outputWidth, height: source.outputHeight});
    assert.equal(item.publicationStatus, source.publicationStatus);
    assert.ok(!item.publicPath?.includes('/previews/'));
  }
});

test('unapproved schedule and unknown assets cannot enter the public explanation', () => {
  assert.equal(chooPhoto('official-jan18-schedule-art'), null);
  assert.equal(chooPhoto('unknown'), null);
  assert.ok(chooPhoto('personal-contribution')?.subjectVerification);
  assert.ok(chooPhoto('hero')!.resolution.width >= 1200);
});

test('journey highlights can preview without changing the clicked explanation', () => {
  let state = {locked: 'verification', transient: null, origin: null} as Parameters<typeof galleryReducer>[0];
  state = galleryReducer(state, {type: 'preview', id: 'participation', origin: 'pointer'});
  assert.equal(state.locked, 'verification');
  state = galleryReducer(state, {type: 'lock', id: 'redemption'});
  state = galleryReducer(state, {type: 'preview', id: 'eligibility', origin: 'focus'});
  assert.equal(state.locked, 'redemption');
  state = galleryReducer(state, {type: 'clear', origin: 'focus'});
  assert.equal(state.locked, 'redemption');
});

test('sanitized journey has five real controls and visible operational focus', () => {
  const html = renderToStaticMarkup(React.createElement(ChooCustomerJourney));
  assert.equal((html.match(/<button/g) || []).length, 5);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.match(html, /My operational focus begins at verification and redemption/);
  assert.match(html, /Simplified explanatory workflow for public viewing/);
  assert.equal(CHOO_JOURNEY.filter(step => step.operational).length, 2);
  assert.doesNotMatch(html, /<iframe|<img|<input|phone number|QR record|complete [0-9]+ stations/i);
});

test('closed gallery loads no modal copy and keeps single-tap photo semantics', () => {
  const html = renderToStaticMarkup(React.createElement(ChooMediaProvider, {children: React.createElement(ChooPhoto, {id: 'personal-contribution'})}));
  assert.equal((html.match(/<button/g) || []).length, 1);
  assert.equal((html.match(/<img/g) || []).length, 1);
  assert.match(html, /aria-label="View image:/);
  assert.match(html, /loading="lazy"/);
  assert.doesNotMatch(html, /<dialog|<iframe/);
});

test('aftermovie identity is confirmed but playback stays external', () => {
  assert.equal(CHOO_AFTERMOVIE.watch, 'https://www.youtube.com/watch?v=1hTiw_G1FZo');
  assert.equal(CHOO_AFTERMOVIE.author, 'CHOO Communications');
  assert.equal(CHOO_AFTERMOVIE.presentation, 'external');
});

test('each journey step has a visual state, with distinct sanitized review and completion', () => {
  const states = CHOO_JOURNEY.map(({id}) => renderToStaticMarkup(React.createElement(ChooJourneyVisual, {step:id})));
  CHOO_JOURNEY.forEach(({id}, index) => assert.ok(states[index].includes(`data-state="${id}"`)));
  const review = states[2], completion = states[4];
  for (const label of ['QR scan', 'Participation record', 'Eligibility review']) assert.ok(review.includes(label));
  for (const label of ['Handover documentation', 'Before', 'After', 'Redemption complete']) assert.ok(completion.includes(label));
  assert.doesNotMatch(review, /Redemption complete/);
  assert.doesNotMatch(completion, /QR scan/);
  for (const html of [review,completion]) {
    assert.match(html,/Illustrative/);
    assert.doesNotMatch(html,/<img|<image|<input|<iframe|data:image|<button|(?:href|src)="https?:/);
  }
});

test('supplied CHOO logos keep exact PNG bytes and dimensions', () => {
  const manifest=JSON.parse(readFileSync(new URL('../design/references/choo2026/CHOO_BRAND_MEDIA_MANIFEST.json',import.meta.url),'utf8'));
  assert.equal(manifest.assetCount,2);
  for(const item of manifest.assets){const bytes=readFileSync(new URL('../public/'+item.relativePublicPath,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);assert.equal(bytes.readUInt32BE(16),item.width);assert.equal(bytes.readUInt32BE(20),item.height);}
});

test('hero names the agency and client using the supplied brand marks', () => {
  const html = renderToStaticMarkup(React.createElement(ChooBrand, {variant: 'hero'}));
  assert.equal((html.match(/<img/g) || []).length, 2);
  assert.match(html, /brand\/choo-red-transparent\.png/);
  assert.match(html, /alt="CHOO Communications"/);
  assert.match(html, />Agency</);
  assert.match(html, /brand\/Pepsi_2023\.svg/);
  assert.match(html, /alt="PEPSI"/);
  assert.match(html, />Client \/ campaign brand</);
  assert.doesNotMatch(html, /choo-white-on-red-square|<img[^>]+src="[^"]*pepsi[^"]*\.png/i);
  const preview = renderToStaticMarkup(React.createElement(ChooBrand));
  assert.match(preview, />CHOO Communications</);
  assert.match(preview, />Client brand</);
});

test('credits annotation keeps the original photograph available and names the approved credit', () => {
  const photo = chooPhoto('event-credits')!;
  const {viewBox: [x, y, width, height], target} = CHOO_CREDIT_DETAIL;
  assert.equal(CHOO_CREDIT_DETAIL.name, 'VÂN TRẦN');
  assert.ok(x >= 0 && y >= 0 && x + width <= photo.resolution.width && y + height <= photo.resolution.height);
  assert.ok(target.cx - target.rx >= x && target.cx + target.rx <= x + width);
  assert.ok(target.cy - target.ry >= y && target.cy + target.ry <= y + height);
  const html = renderToStaticMarkup(React.createElement(ChooMediaProvider, {children: React.createElement(ChooCreditRecognition)}));
  assert.equal((html.match(/<button/g) || []).length, 2);
  assert.match(html, /<image href="\/media\/choo2026\/team\/operations-credits-tower\.webp"/);
  assert.match(html, /View original credits photograph:/);
  assert.match(html, /VÂN TRẦN/);
  assert.match(html, /Highlighted in the official Operations Team credits/);
  assert.equal((html.match(/<ellipse/g) || []).length, 1);
  assert.doesNotMatch(html, /data:image|<dialog|It.s me/i);
});

test('archive curates distinct supporting frames across three groups', () => {
  assert.deepEqual(CHOO_ARCHIVE_GROUPS.map(group => group.title), ['The Activation', 'People at Work', 'Final Moments']);
  const ids = CHOO_ARCHIVE_GROUPS.flatMap(group => [...group.ids]);
  assert.equal(ids.length, 5);
  assert.equal(new Set(ids).size, 4);
  const narrative = ['hero', 'campaign-identity', 'personal-contribution', 'redemption-zone', 'guest-experience', 'peak-redemption', 'peak-redemption-night-secondary', 'operations-team', 'event-credits'];
  for (const id of ids) {
    assert.ok(chooPhoto(id), id);
    assert.ok(!narrative.includes(id), id + ' should stay distinct from the main narrative');
  }
  const html = renderToStaticMarkup(React.createElement(ChooMediaProvider, {children: React.createElement(ChooPhotoArchive)}));
  assert.equal((html.match(/<figure/g) || []).length, 3);
  assert.match(html, /data-count="3"/);
  assert.match(html, /Explore the Photo Archive/);
  assert.doesNotMatch(html, /More from activation|operations-credits-close/);
});
