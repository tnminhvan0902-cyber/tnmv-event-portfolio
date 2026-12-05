/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PageId } from './types.ts';

/**
 * Maps a PageId to a clean URL hash string.
 */
export function pageIdToHash(pageId: PageId): string {
  switch (pageId) {
    case 'home':
      return '#/';
    case 'experience':
      return '#/experience';
    case 'experience/tba':
      return '#/experience/tba';
    case 'experience/uehg':
      return '#/experience/uehg';
    case 'experience/choo':
      return '#/experience/choo';
    case 'beyond':
      return '#/beyond';
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    default:
      return '#/';
  }
}

/**
 * Parses a URL hash string back into a valid PageId.
 */
export function hashToPageId(hash: string): PageId {
  const normalized = hash.replace(/^#\/?/, '').replace(/\/+$/, '');

  if (!normalized || normalized === '') {
    return 'home';
  }
  if (normalized === 'experience') {
    return 'experience';
  }
  if (normalized === 'experience/tba' || normalized === 'tba') {
    return 'experience/tba';
  }
  if (normalized === 'experience/uehg' || normalized === 'uehg') {
    return 'experience/uehg';
  }
  if (normalized === 'experience/choo' || normalized === 'choo') {
    return 'experience/choo';
  }
  if (normalized === 'beyond') {
    return 'beyond';
  }
  if (normalized === 'about') {
    return 'about';
  }
  if (normalized === 'contact') {
    return 'contact';
  }

  return 'home';
}

/**
 * Checks whether the current page is an experience detail page.
 */
export function isExperienceDetailPage(pageId: PageId): boolean {
  return (
    pageId === 'experience/tba' ||
    pageId === 'experience/uehg' ||
    pageId === 'experience/choo'
  );
}

/**
 * Determines primary active navigation tab for top bar.
 */
export function getActiveNavSection(pageId: PageId): 'home' | 'experience' | 'beyond' | 'about' | 'contact' {
  if (pageId.startsWith('experience')) {
    return 'experience';
  }
  if (pageId === 'beyond') {
    return 'beyond';
  }
  if (pageId === 'about') {
    return 'about';
  }
  if (pageId === 'contact') {
    return 'contact';
  }
  return 'home';
}
