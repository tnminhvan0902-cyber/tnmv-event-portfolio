import React from 'react';
import {pageIdToHash} from '../router.ts';
import type {PageId} from '../types.ts';
export function NextProjectPanel({page, title, image}: {page: PageId; title: string; image: string}) {
  return <a className="case-next-project" href={pageIdToHash(page)}>
    <img src={image} alt="" loading="lazy" decoding="async"/>
    <span className="case-next-label">Next Production</span><h3>{title}</h3>
    <span className="case-next-action">Explore Case Study <span aria-hidden="true">↗</span></span>
  </a>;
}
