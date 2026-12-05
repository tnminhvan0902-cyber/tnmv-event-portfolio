import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {NBD_GUESTS, NBD_GUEST_ATTRIBUTION, RAP_GUEST_NAMES, RAP_GUEST_PHOTOS, RAP_GUEST_ATTRIBUTION, KY_PREPARATION, nbdGuestPoster} from './data/caseGuests2026.ts';
import {HttytKyJourney} from './components/HttytKyJourney.tsx';
import {KY_RESPONSIBILITIES, HTTYT_KY_INVOLVEMENT} from './data/httyt2026.ts';

test('guest showcase uses the supplied posters and keeps invitations attributed to the Executive Board', () => {
  assert.equal(NBD_GUESTS.length, 2);
  assert.equal(RAP_GUEST_NAMES.length, 2);
  assert.deepEqual(RAP_GUEST_PHOTOS.map(photo => photo.id), ['httyt-rap-guest-ensemble', 'rap-show-performer-fullbody']);
  assert.deepEqual(RAP_GUEST_PHOTOS.map(photo => photo.caption), [...RAP_GUEST_NAMES]);
  const audit = JSON.parse(readFileSync(new URL('../design/references/uehg-artdirection-20261126/restoration-audit.json', import.meta.url), 'utf8'));
  assert.equal(audit.files.length, 13);
  for (const guest of NBD_GUESTS) {
    const slot = nbdGuestPoster(guest);
    const file = readFileSync(new URL('../public' + slot.src, import.meta.url));
    const record = audit.files.find((item: {relativePath: string}) => item.relativePath.endsWith(guest.file));
    assert.ok(record);
    assert.equal(createHash('sha256').update(file).digest('hex'), record.sha256);
    assert.equal(file.readUInt32BE(16), 512);
    assert.equal(file.readUInt32BE(20), 640);
  }
  for (const attribution of [NBD_GUEST_ATTRIBUTION, RAP_GUEST_ATTRIBUTION]) {
    assert.match(attribution, /Executive Board/);
    assert.doesNotMatch(attribution, /I (invited|booked|contracted)|fees|exclusive/);
  }
});

test('Ký preparation is approximate and distinguished from the team’s onsite Community Day', () => {
  assert.deepEqual(Object.keys(KY_PREPARATION), ['duration', 'communityDay']);
  assert.equal(KY_PREPARATION.communityDay, '12 June 2026');
  const html = renderToStaticMarkup(React.createElement(HttytKyJourney));
  assert.match(html, /Approximately two weeks/);
  assert.match(html, /Onsite program delivered by the Organizing Team/);
  assert.match(html, /dateTime="2026-06-12"/);
  assert.ok(html.includes(HTTYT_KY_INVOLVEMENT.replaceAll("'", '&#x27;')));
  for (const responsibility of KY_RESPONSIBILITIES) assert.ok(html.includes(responsibility));
  assert.match(html, /Recorded educational support gift packages/);
  assert.doesNotMatch(html, /388 (recipients|children|students)|2026-05-29|2026-05-30/);
});
