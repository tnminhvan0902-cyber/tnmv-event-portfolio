import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import {pageIdToHash} from '../router.ts';
import type {PageId} from '../types.ts';
export function NextProjectPanel({page, title, image}: {page: PageId; title: string; image: string}) {
  return <a className="case-next-project" href={pageIdToHash(page)}>
    <img src={image} alt={t("")} loading="lazy" decoding="async"/>
    <span className="case-next-label">{t("Next Production")}</span><h3>{t(title)}</h3>
    <span className="case-next-action">{t("Explore Case Study ")}<span aria-hidden="true">{t("↗")}</span></span>
  </a>;
}
