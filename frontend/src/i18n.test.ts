import test from 'node:test';
import assert from 'node:assert/strict';
import { vi, readLanguage, translateKey, translateText, translateFormat, setTranslationLanguage, untranslated } from './i18n/translate.ts';
import { resolveHashRoute } from './router.ts';
import { CV_DOCUMENTS } from './components/cvDocument.ts';

test('every candidate translation is nonempty and retains interpolation placeholders', () => {
  assert.ok(Object.keys(vi).length > 850);
  for (const [source, candidate] of Object.entries(vi)) {
    assert.ok(candidate.trim(), source);
    assert.deepEqual(candidate.match(/\{\d+\}/g)?.sort(), source.match(/\{\d+\}/g)?.sort(), source);
    assert.equal(translateText(source, 'en'), source);
  }
});
test('language preference defaults to EN and tolerates denied or invalid storage', () => {
  assert.equal(readLanguage(), 'en');
  assert.equal(readLanguage({ getItem: () => 'vi' }), 'vi');
  assert.equal(readLanguage({ getItem: () => 'fr' }), 'en');
  assert.equal(readLanguage({ getItem: () => { throw Error('denied'); } }), 'en');
});

test('Vietnamese preserves professional role and functional terminology', () => {
  for (const term of ['Project Admin', 'Freelance Project Admin', 'Project Administration', 'Event Coordinator', 'Event Planning', 'Project Coordination', 'Event Operations']) {
    assert.equal(translateText(term, 'vi'), term);
  }
  const invitation = translateText('I welcome discussions regarding upcoming internship opportunities in Event Planning, Project Coordination, and Event Operations.', 'vi');
  for (const term of ['Event Planning', 'Project Coordination', 'Event Operations']) assert.ok(invitation.includes(term));
});
test('switching language preserves route identity, official assets and professional boundaries', () => {
  const hashes = ['#/experience/main', '#/experience/more?project=boats', '#/experience/tba', '#/experience/choo', '#/experience/uehg', '#/experience/uehg/nbd-2026', '#/experience/uehg/httyt-2026', '#/about', '#/contact'];
  for (const hash of hashes) {
    const before = resolveHashRoute(hash);
    setTranslationLanguage('vi');
    assert.deepEqual(resolveHashRoute(translateText(hash)), before);
    assert.equal(translateText('/media/about/portrait_gallery_dark.webp'), '/media/about/portrait_gallery_dark.webp');
    setTranslationLanguage('en');
    assert.equal(translateKey('Main Experience'), 'Main Experience');
  }
  assert.match(translateText('Academic proposal · Not a live production', 'vi'), /Proposal học thuật/);
  assert.equal(translateText('2025 Exam Support Campaign', 'en'), '2025 Exam Support Campaign');
  assert.equal(translateText('2025 Exam Support Campaign', 'vi'), 'Tiếp Sức Mùa Thi 2025');
  assert.equal(translateText('Big Idea', 'vi'), 'Big Idea');
  assert.equal(translateText('Merchandise', 'vi'), 'Merchandise');
  assert.match(translateText('22 workstreams', 'vi'), /22 hạng mục/);
  assert.match(translateText('Originally planned gift allocation', 'vi'), /dự kiến/);
  assert.match(translateText("Guest selection and invitations were handled by the club's Executive Board. My responsibilities focused on Event Department preparation, coordination and show-day staff operations.", 'vi'), /Ban Chủ nhiệm/);
  assert.deepEqual(CV_DOCUMENTS.map(document => document.url), ['/documents/minh-van-cv-en.pdf', '/documents/minh-van-cv-vi.pdf']);
});
test('derived labels and dynamic accessible names use complete reviewed phrases', () => {
  untranslated.clear();
  assert.equal(translateText('Prepare and submit', 'vi'), 'Chuẩn bị và trình hồ sơ');
  assert.equal(translateFormat('View photos of {0}', ['Gemadept'], 'vi'), 'Xem ảnh của Gemadept');
  const caption = translateFormat('Proposal page {0} · {1}', [6, 'Interplay Productions introduction'], 'vi');
  assert.equal(translateText(caption, 'vi'), caption);
  assert.equal(translateText('MOS Excel · MOS Word · MOS PowerPoint', 'vi'), 'MOS Excel · MOS Word · MOS PowerPoint');
  assert.equal(untranslated.size, 0);
});
