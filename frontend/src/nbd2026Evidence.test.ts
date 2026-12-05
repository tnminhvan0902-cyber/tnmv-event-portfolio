import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {NBD_EVIDENCE} from './data/nbd2026Evidence.ts';
import {EvidenceViewer} from './components/NbdEvidenceViewer.tsx';
import {ProfessionalSnapshot} from './components/ProfessionalSnapshot.tsx';
import {NBD_SNAPSHOT, HTTYT_SNAPSHOT} from './data/uehgCaseSnapshots.ts';

test('seven source screenshots are represented by five attributed document groups', () => {
  assert.deepEqual(NBD_EVIDENCE.map(item => item.id), ['task-tracking', 'show-rundown', 'risk-preparedness', 'staff-deployment', 'technical-cues']);
  assert.equal(new Set(NBD_EVIDENCE.map(item => item.preview.src)).size, 5);
  assert.equal(NBD_EVIDENCE.filter(item => item.id === 'staff-deployment').length, 1);
  for (const item of NBD_EVIDENCE) {
    assert.equal(item.attribution, 'Organizing Committee planning material');
    assert.equal(item.publicationStatus, 'owner-authorized-portfolio-document');
    assert.match(item.preview.src, /^\/media\/nbd2026\/evidence\/full\//);
    assert.doesNotMatch(JSON.stringify(item), /private\/|https?:\/\/|docs\.google/);
    assert.ok(item.involvement && item.caveat && item.demonstrates.length);
  }
});

test('seven authorized public screenshots retain every original byte and image dimension', () => {
  const audit = JSON.parse(readFileSync(new URL('../design/references/nbd2026-evidence/full-document-audit.json', import.meta.url), 'utf8'));
  const pages = NBD_EVIDENCE.flatMap(item => item.pages);
  assert.equal(pages.length, 7);
  assert.equal(new Set(pages.map(item => item.src)).size, 7);
  assert.equal(audit.files.length, 7);
  for (const item of pages) {
    const bytes = readFileSync(new URL('../public' + item.src, import.meta.url));
    const record = audit.files.find((entry: {publicPath: string}) => item.src === entry.publicPath);
    assert.ok(record);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256);
    assert.equal(bytes.readUInt32BE(16), item.width);
    assert.equal(bytes.readUInt32BE(20), item.height);
  }
});

test('HR Map preserves upper, lower and legend segments in one document', () => {
  const item = NBD_EVIDENCE.find(item => item.id === 'staff-deployment')!;
  assert.equal(item.sourceType, 'Full supplied screenshot');
  assert.equal(item.pages.length, 3);
  assert.match(item.pages[0].label, /Upper/);
  assert.match(item.pages[1].label, /Lower/);
  assert.match(item.pages[2].label, /Legend/);
  assert.match(item.description, /preserves the original names, positions and descriptions/);
});

test('evidence defaults to Task Tracking with one preview and no hidden raw-image modal', () => {
  const html = renderToStaticMarkup(React.createElement(EvidenceViewer));
  assert.equal((html.match(/role="tab"/g) || []).length, 5);
  assert.equal((html.match(/aria-selected="true"/g) || []).length, 1);
  assert.match(html, /id="nbd-evidence-tab-task-tracking" role="tab" aria-selected="true"/);
  assert.equal((html.match(/<img/g) || []).length, 1);
  assert.match(html, /Inspect Full Document/);
  assert.match(html, /What It Shows/);
  assert.match(html, /What It Demonstrates/);
  assert.match(html, /My Involvement/);
  assert.doesNotMatch(html, /<dialog|Pending reviewed export|private\//);
});

test('planning caveats do not promote risks, timings or authorship to outcomes', () => {
  assert.match(NBD_EVIDENCE[0].caveat, /inconsistencies are retained/);
  assert.match(NBD_EVIDENCE[1].description, /not be interpreted as verified timestamps/);
  assert.match(NBD_EVIDENCE[2].description, /not a claim that a listed incident occurred/);
  assert.match(NBD_EVIDENCE[4].involvement, /authorship and full lighting approval are not established/);
});

test('snapshots separate role and focus from recorded team/collective outcomes', () => {
  for (const content of [NBD_SNAPSHOT, HTTYT_SNAPSHOT]) {
    const html = renderToStaticMarkup(React.createElement(ProfessionalSnapshot, {content}));
    assert.equal((html.match(/<dt/g) || []).length, 4);
    assert.equal((html.match(/<li/g) || []).length, 3);
    assert.match(html, /Head of Event Department/);
    assert.ok(html.includes(content.outcomeLabel));
  }
  assert.match(HTTYT_SNAPSHOT.focus, /pre-event planning\/delegation for Ký/);
  assert.equal(HTTYT_SNAPSHOT.outcomes[0], 'VND 16,614,000 fundraising sales profit.');
});

test('private originals retain their supplied hashes when available locally', context => {
  const manifestUrl = new URL('../design/references/nbd2026-evidence/private/manifest.json', import.meta.url);
  if (!existsSync(manifestUrl)) {context.skip('Private sources intentionally excluded from version control'); return;}
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'));
  assert.equal(manifest.length, 7);
  for (const item of manifest) {
    const name = item.relative_path.split('/').at(-1);
    const bytes = readFileSync(new URL('../design/references/nbd2026-evidence/private/' + name, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256);
  }
});
