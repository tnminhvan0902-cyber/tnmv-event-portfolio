/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PageId } from '../types.ts';

interface BackgroundLayerProps {
  currentPage: PageId;
}

/**
 * Shared canvas background layer for the entire application.
 * Designed to seamlessly host the interactive 3D stage and spotlight in Phase 2.
 * In Phase 1, renders an elegant, minimal static ambient backdrop.
 */
export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({ currentPage }) => {
  return (
    <div
      id="portfolio-stage-canvas"
      data-current-page={currentPage}
      data-phase="phase-1-static"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#111317] transition-colors duration-700"
      aria-hidden="true"
    >
      {/* Subtle deep burgundy ambient glow positioned for atmospheric warmth */}
      <div
        className="absolute -top-[15%] left-1/2 h-[650px] w-[1000px] -translate-x-1/2 rounded-full opacity-25 blur-[140px] transition-all duration-1000"
        style={{
          background: 'radial-gradient(circle, #612536 0%, rgba(97, 37, 54, 0.4) 40%, transparent 80%)',
        }}
      />

      {/* Subtle champagne gold atmospheric wash */}
      <div
        className="absolute top-1/3 -right-[15%] h-[500px] w-[600px] rounded-full opacity-15 blur-[160px] transition-all duration-1000"
        style={{
          background: 'radial-gradient(circle, #B69B78 0%, rgba(182, 155, 120, 0.2) 50%, transparent 80%)',
        }}
      />

      {/* Deep floor gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#111317]/50 to-[#111317]" />

      {/* Reserved 3D stage mount point comment / hook for Phase 2 */}
      {/* <canvas id="three-stage-root" /> will be mounted here in Phase 2 */}
    </div>
  );
};
