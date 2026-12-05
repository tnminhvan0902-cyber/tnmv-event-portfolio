/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MousePosition {
  x: number;
  y: number;
  isHovering: boolean;
}

export interface Stage3DProps {
  className?: string;
  mousePos: MousePosition;
}
