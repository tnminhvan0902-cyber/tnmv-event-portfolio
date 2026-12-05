import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {HTTYT_ACTS, HTTYT_MEDIA, HTTYT_OUTCOMES, HTTYT_RAP_WORLDS, HTTYT_KY_ESSAY, KY_VIDEO, httytMedia} from './data/httyt2026.ts';
import {HttytKyVideo} from './components/HttytKyVideo.tsx';
import {HttytGallery, HttytPhoto} from './components/HttytGallery.tsx';
import {calendarSpan, approximatePreparationSpan, cyclicSelection, preservedScroll, swipeSelection} from './httyt2026Interactions.ts';

test('available HTTYT files retain their audited hashes and unique canonical paths', () => {
  const available = HTTYT_MEDIA.filter(item => item.available);
  assert.equal(available.length, 22);
  assert.equal(new Set(available.map(item => item.src)).size, available.length);
  for (const item of available) {
    const file = readFileSync(new URL('../public' + item.src, import.meta.url));
    assert.equal(createHash('sha256').update(file).digest('hex'), item.sha256, item.id);
    assert.equal(file.toString('ascii', 8, 12), 'WEBP', item.id);
    assert.ok(item.publicationReview);
  }
  for (const item of available.filter(item => item.phase === 'ky')) {
    assert.equal(item.provenance, 'contact-sheet-preview');
    assert.equal(item.width, 430);
    assert.equal(item.height, 287);
    assert.match(item.publicationReview, /child-image rights/);
  }
  assert.equal(HTTYT_MEDIA.filter(item => !item.available).length, 7);
  assert.equal(HTTYT_MEDIA.find(item => item.id === 'httyt-team-ueh')?.classification, 'unverified-event-context');
});

test('the handoff map retains missing records, source confidence and pending publication rights', () => {
  const inventory = JSON.parse(readFileSync(new URL('../design/references/HTTYT_2026_ALL_ACTS_MEDIA_INVENTORY.json', import.meta.url), 'utf8'));
  assert.equal(HTTYT_MEDIA.filter(item => item.provenance !== 'owner-delta-handoff-20261126').length, inventory.assets.length);
  assert.deepEqual(HTTYT_MEDIA.filter(item => item.provenance === 'owner-delta-handoff-20261126').map(item => item.id), ['httyt-rap-live-stage-side', 'httyt-rap-guest-ensemble']);
  for (const source of inventory.assets) {
    const asset = HTTYT_MEDIA.find(item => item.canonicalFilename === source.suggested_filename)!;
    assert.ok(asset, source.source_filename);
    assert.equal(asset.originalUpload, source.source_filename);
    assert.equal(asset.confidence, source.phase_confidence);
    assert.equal(asset.expectedOriginalSha256, source.source_sha256 || null);
    assert.equal(asset.expectedConvertedSha256, source.converted_sha256 || null);
    assert.ok(asset.intendedUsage);
    assert.ok(asset.destination.endsWith('/' + asset.canonicalFilename));
    if (asset.confidence !== 'verified') assert.equal(asset.contextStatus, 'unverified');
    if (asset.phase === 'ky') assert.equal(asset.rightsStatus, 'pending-publication-approval');
  }
  assert.throws(() => httytMedia('httyt-team-ueh'), /context verification/);
  assert.throws(() => httytMedia('rap-workshop-reception'), /unavailable/);
  assert.equal(httytMedia('rap-workshop-booth').confidence, 'probable');
});

test('the calendar preserves Mộng/Rạp overlap and recorded gifts are packages', () => {
  const [mong, rap, ky] = HTTYT_ACTS;
  assert.ok(rap.start < mong.end && rap.start > mong.start);
  assert.equal(ky.start, '2026-06-12');
  assert.equal(HTTYT_OUTCOMES.fundraisingSalesProfit, 16614000);
  assert.equal(HTTYT_OUTCOMES.supportPackages + HTTYT_OUTCOMES.encouragementPackages, 388);
});

test('official recap has one real program-photography cover and a clearly scoped YouTube link', () => {
  const html = renderToStaticMarkup(React.createElement(HttytKyVideo));
  assert.doesNotMatch(html, /<iframe/);
  assert.doesNotMatch(html, /<button/);
  assert.equal(KY_VIDEO.presentation, 'external');
  assert.ok(html.includes(KY_VIDEO.watch));
  assert.match(html, /Ký — The Official Recap/);
  assert.match(html, /Hành Trình Trao Yêu Thương 2026 · Final Act/);
  assert.match(html, /Watch the Official Recap/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.match(html, /Watch the Official Recap on YouTube/);
  assert.match(html, /opens in a new tab/);
  assert.match(html, /httyt-recap-cover/);
  assert.match(html, /httyt-recap-play/);
  assert.ok(html.includes(httytMedia('ky-team-activities').src));
  assert.ok(!html.includes(httytMedia('httyt-rap-live-stage-side').src));
  assert.ok(!html.includes(httytMedia('httyt-official-poster').src));
  assert.match(html, /Ký program photography used as the video cover/);
  assert.equal((html.match(/<a /g) || []).length, 1);
  assert.equal((html.match(/<img /g) || []).length, 1, 'One full-frame Ký cover without decorative image pillars');
  const embed = new URL(KY_VIDEO.embed);
  assert.equal(embed.hostname, 'www.youtube-nocookie.com');
  assert.equal(embed.pathname, '/embed/YkvGXdScMJU');
  assert.equal(embed.searchParams.get('autoplay'), '0');
  assert.equal(embed.searchParams.get('controls'), '1');
});

test('timeline lanes share the same inclusive calendar and show concurrent work', () => {
  const [mong, rap, ky] = HTTYT_ACTS.map(act => calendarSpan(act.start, act.end));
  assert.equal(mong.left, 0);
  assert.ok(mong.left + mong.width > rap.left, 'Mộng continues after Rạp begins');
  assert.ok(rap.left + rap.width > mong.left + mong.width, 'Rạp finishes after Mộng');
  assert.ok(rap.left + rap.width < ky.left);
  assert.equal(ky.point, true);
  assert.ok(Math.abs(ky.left + ky.width - 100) < .0001);
  assert.throws(() => calendarSpan('2026-04-01', '2026-04-11'), RangeError);
  assert.throws(() => calendarSpan('2026-05-17', '2026-04-11'), RangeError);
});

test('gallery and segmented navigation wrap and support Home/End without handling Tab', () => {
  assert.equal(cyclicSelection(0, 'ArrowLeft', 3), 2);
  assert.equal(cyclicSelection(2, 'ArrowRight', 3), 0);
  assert.equal(cyclicSelection(1, 'Home', 3), 0);
  assert.equal(cyclicSelection(0, 'End', 3), 2);
  assert.equal(cyclicSelection(0, 'ArrowRight', 2), 1);
  assert.equal(cyclicSelection(0, 'ArrowLeft', 1), 0);
  assert.equal(cyclicSelection(0, 'ArrowRight', 0), null);
  assert.equal(cyclicSelection(0, 'Tab', 3), null);
});

test('estimated Ký preparation uses shared calendar units without an exact start-date claim', () => {
  const day = calendarSpan('2026-06-12', '2026-06-12');
  const preparation = approximatePreparationSpan('2026-06-12');
  assert.ok(Math.abs(preparation.width - 14 * day.width) < .0001);
  assert.ok(Math.abs(preparation.left + preparation.width - (day.left + day.width)) < .0001);
  assert.deepEqual(Object.keys(preparation), ['left', 'width', 'approximate']);
  assert.equal(preparation.approximate, true);
  assert.throws(() => approximatePreparationSpan('2026-06-12', 0), RangeError);
  assert.throws(() => approximatePreparationSpan('2026-04-11', 14), RangeError);
});

test('touch gallery ignores taps and vertical reading gestures', () => {
  assert.equal(swipeSelection({x: 100, y: 100}, {x: 98, y: 103}), null);
  assert.equal(swipeSelection({x: 100, y: 100}, {x: 30, y: 240}), null);
  assert.equal(swipeSelection({x: 100, y: 100}, {x: 30, y: 105}), 'ArrowRight');
  assert.equal(swipeSelection({x: 100, y: 100}, {x: 170, y: 105}), 'ArrowLeft');
});

test('switching content preserves its reading landmark and clamps at document boundaries', () => {
  assert.equal(preservedScroll(900, -200, 100, 3000), 1200);
  assert.equal(preservedScroll(900, -200, 100, 1000), 1000);
  assert.equal(preservedScroll(100, 200, 0, 3000), 0);
  assert.equal(preservedScroll(900, -200, 100, -10), 0);
});

test('curated galleries render real single-tap controls without loading a closed modal', () => {
  const photos = [HTTYT_KY_ESSAY.preparation, HTTYT_KY_ESSAY.giving];
  const html = renderToStaticMarkup(React.createElement(HttytGallery, {photos, label: 'Ký photographs', children: photos.map(photo => React.createElement(HttytPhoto, {...photo, key: photo.id}))}));
  assert.equal((html.match(/<button/g) || []).length, 2);
  assert.equal((html.match(/<img/g) || []).length, 2);
  assert.match(html, /aria-label="View image:/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /width="430" height="287"/);
  assert.doesNotMatch(html, /<dialog|<iframe/);
});

test('visual roles keep one primary per Rạp state and every foreground photo distinct', () => {
  const ids = ['httyt-official-poster', 'rap-show-production-group'];
  for (const scene of Object.values(HTTYT_RAP_WORLDS)) {
    assert.equal(scene.supporting.length, 2);
    ids.push(scene.primary.id, ...scene.supporting.map(item => item.id));
    assert.equal(httytMedia(scene.primary.id).classification, 'verified');
  }
  const ky = [HTTYT_KY_ESSAY.preparation, ...HTTYT_KY_ESSAY.activities, HTTYT_KY_ESSAY.giving, ...HTTYT_KY_ESSAY.supporting, HTTYT_KY_ESSAY.recap, HTTYT_KY_ESSAY.closing];
  assert.equal(ky.length, 9);
  for (const photo of ky) assert.equal(httytMedia(photo.id).phase, 'ky');
  ids.push(...ky.map(photo => photo.id));
  assert.equal(ids.length, new Set(ids).size, 'Foreground media must have distinct narrative roles');
});
