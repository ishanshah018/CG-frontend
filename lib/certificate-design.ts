/**
 * Shared certificate design canvas.
 * MUST stay in sync with CG-backend/src/config/certificateDesign.js
 *
 * Aspect ratio matches certificate preview: 1.414 (A4 landscape).
 * Font sizes in mappings are authored against DESIGN_WIDTH CSS pixels.
 * Preview scales fontSize by (containerWidth / DESIGN_WIDTH) so WYSIWYG holds.
 */
export const CERTIFICATE_DESIGN = {
  width: 1123,
  height: 794, // 1123 / 1.414 ≈ 794
  aspectRatio: 1.414,
  scaleFactor: 2,
} as const

export function getCertificateFontScale(containerWidth: number): number {
  if (!containerWidth || containerWidth <= 0) return 1
  return containerWidth / CERTIFICATE_DESIGN.width
}
