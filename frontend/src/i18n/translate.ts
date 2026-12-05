import homeLanding from "./locales/homeLanding.ts";
import experienceIndex from './locales/experienceIndex.ts';
import interfaceCopy from './locales/interface.ts';
﻿import common from './locales/common.ts';
import tba from './locales/tba.ts';
import choo from './locales/choo.ts';
import more from './locales/more.ts';
import uehg from './locales/uehg.ts';
import nbd from './locales/nbd.ts';
import shared from './locales/shared.ts';
import dynamic from './locales/dynamic.ts';
import supplement from './locales/supplement.ts';
export const vi = { ...common, ...tba, ...choo, ...more, ...uehg, ...nbd, ...shared, ...dynamic, ...supplement, ...interfaceCopy, ...homeLanding, ...experienceIndex } as const;
export type TranslationKey = keyof typeof vi;
export type Language = 'en' | 'vi';
export const LANGUAGE_KEY = 'portfolio-language';
let language: Language = 'en';
export function currentLanguage() { return language; }
export function setTranslationLanguage(value: Language) { language = value; }
export function readLanguage(storage?: Pick<Storage, 'getItem'>): Language {
  try { return storage?.getItem(LANGUAGE_KEY) === 'vi' ? 'vi' : 'en'; } catch { return 'en'; }
}
export function translateKey(key: TranslationKey, locale: Language = language): string {
  return locale === 'vi' ? vi[key] : key;
}
const retained = new Set([
  'Trần Như Minh Vân', 'Trần Như', 'Minh Vân', 'TRẦN NHƯ', 'MINH VÂN', 'University of Economics Ho Chi Minh City (UEH)',
  'University of Economics Ho Chi Minh City', 'Google Workspace', 'Canva', 'Microsoft Office (Excel, Word, PowerPoint)',
  'MOS Excel', 'MOS Word', 'MOS PowerPoint', 'Email', 'TBA COMMUNICATION', 'UEH GUITAR CLUB', 'CHOO COMMUNICATIONS',
  'TBA Communication', 'BOATS The Musical', 'Tiếp Sức Mùa Thi 2025', 'The Pathfinder', 'Travel Group UEH', 'BOATS',
  'Pathfinder', 'Interplay', 'Website', 'WBS', 'Kim Oanh Group', 'Tri Ân Khách Hàng Legacy Central', 'Gemadept',
  'Hội Nghị Sản Xuất Kinh Doanh 2026', 'Kim Oanh', 'LED', 'PEPSI', 'Ngàn Khoảnh Khắc Vàng, Mang Tết Về Nhà',
  'CHOO', 'CHOO Communications', 'UEH Guitar Club', 'Hành Trình Trao Yêu Thương 2026',
  'Đội Văn nghệ Trường Đại học Kiến trúc TP.HCM', 'Nghệ sĩ T.R.I.', 'Hành Trình Trao Yêu Thương 2026 — Mộng Rạp Ký',
  'Nơi Bắt Đầu 2026 — Ngược Dòng', 'Mộng Rạp Ký', 'UEH Guitar Club · 2026', 'VND', 'Guitar Show', 'Workshop',
  'CLB Guitar Trường Đại học Ngân hàng TP.HCM', 'Nghệ sĩ Chi Xê',
]);
const dictionary: Readonly<Record<string, string>> = vi;
const translatedValues = new Set<string>(Object.values(vi));
const localizedTemplates = Object.entries(vi).filter(([key]) => /\{\d+\}/.test(key)).map(([, value]) => {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('^' + escaped.replace(/\\\{\d+\\\}/g, '.+') + '$');
});
export const untranslated = new Set<string>();
// Read-only QA inventory. No source text is sent over the network.
if (typeof window !== 'undefined') Object.defineProperty(window, '__portfolioUntranslated', { value: untranslated, configurable: true });
function isRetained(text: string) {
  return retained.has(text.replace(/^[—·]\s*|\s*[—·]$/g, '')) || translatedValues.has(text) || localizedTemplates.some(pattern => pattern.test(text));
}
/** Translate complete editorial strings at render boundaries; asset IDs and objects pass through. */
export function translateText<T>(value: T, locale: Language = language): T {
  if (locale === 'en' || typeof value !== 'string' || !value.trim()) return value;
  const text = value.replace(/\s+/g, ' ').trim();
  const translated = dictionary[text];
  if (translated !== undefined) return value.replace(value.trim(), translated) as T;
  if (isRetained(text) || !/[A-Za-z]/.test(text)) return value;
  // Delimited lists consist of whole independently reviewed labels, not word replacements.
  for (const delimiter of [' · ', ' — ', ' / ', ' | ', '\n']) {
    if (!value.includes(delimiter)) continue;
    const parts = value.split(delimiter);
    const result = parts.map(part => translateText(part, locale));
    if (result.some((part, index) => part !== parts[index])) return result.join(delimiter) as T;
    if (parts.every(part => isRetained(part.trim()))) return value;
  }
  if (dictionary[text + '.']) return dictionary[text + '.'].replace(/\.$/, '') as T;
  if (dictionary[text.replace(/[.:]$/, '')]) return (dictionary[text.replace(/[.:]$/, '')] + text.slice(-1)) as T;
  if (/[A-Za-z]{3,}/.test(text) && !/^(https?:|\/|#)|@|^[0-9a-f]{64}$/.test(text)) untranslated.add(text);
  return value;
}
export function translateFormat(source: string, values: readonly unknown[], locale: Language = language): string {
  return translateText(source, locale).replace(/\{(\d+)\}/g, (_, index) => String(translateText(values[Number(index)], locale)));
}
