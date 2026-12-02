import type { FilterPreset, ImageAdjustments } from '@/types/canvas';

export type ColorMatrix4x5 = [
  number, number, number, number, number,
  number, number, number, number, number,
  number, number, number, number, number,
  number, number, number, number, number,
];

export const IDENTITY_MATRIX: ColorMatrix4x5 = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0,
];

const FILTER_MATRICES: Record<FilterPreset, ColorMatrix4x5> = {
  original: IDENTITY_MATRIX,
  vivid: [
    1.22, -0.09, -0.09, 0, 0.02,
    -0.09, 1.22, -0.09, 0, 0.02,
    -0.09, -0.09, 1.22, 0, 0.02,
    0, 0, 0, 1, 0,
  ],
  mono: [
    0.299, 0.587, 0.114, 0, 0,
    0.299, 0.587, 0.114, 0, 0,
    0.299, 0.587, 0.114, 0, 0,
    0, 0, 0, 1, 0,
  ],
  warm: [
    1.12, 0, 0, 0, 0.04,
    0, 1.02, 0, 0, 0.01,
    0, 0, 0.88, 0, -0.02,
    0, 0, 0, 1, 0,
  ],
  cool: [
    0.9, 0, 0, 0, -0.02,
    0, 1.0, 0, 0, 0.01,
    0, 0, 1.15, 0, 0.04,
    0, 0, 0, 1, 0,
  ],
  fade: [
    0.88, 0.04, 0.04, 0, 0.07,
    0.04, 0.88, 0.04, 0, 0.07,
    0.04, 0.04, 0.84, 0, 0.09,
    0, 0, 0, 1, 0,
  ],
};

/**
 * Multiplies two 4x5 RGBA color matrices (outer * inner).
 */
export function multiplyColorMatrices(
  outer: ColorMatrix4x5,
  inner: ColorMatrix4x5
): ColorMatrix4x5 {
  const result = new Array<number>(20).fill(0);

  for (let row = 0; row < 4; row++) {
    const rOffset = row * 5;
    for (let col = 0; col < 5; col++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) {
        sum += outer[rOffset + k] * inner[k * 5 + col];
      }
      if (col === 4) {
        sum += outer[rOffset + 4];
      }
      result[rOffset + col] = sum;
    }
  }

  return result as ColorMatrix4x5;
}

function createBrightnessMatrix(brightness: number): ColorMatrix4x5 {
  const offset = brightness * 0.45;
  return [
    1, 0, 0, 0, offset,
    0, 1, 0, 0, offset,
    0, 0, 1, 0, offset,
    0, 0, 0, 1, 0,
  ];
}

function createContrastMatrix(contrast: number): ColorMatrix4x5 {
  const t = (1 - contrast) * 0.5;
  return [
    contrast, 0, 0, 0, t,
    0, contrast, 0, 0, t,
    0, 0, contrast, 0, t,
    0, 0, 0, 1, 0,
  ];
}

function createSaturationMatrix(saturation: number): ColorMatrix4x5 {
  const inv = 1 - saturation;
  const rWeight = 0.2126 * inv;
  const gWeight = 0.7152 * inv;
  const bWeight = 0.0722 * inv;

  return [
    rWeight + saturation, gWeight, bWeight, 0, 0,
    rWeight, gWeight + saturation, bWeight, 0, 0,
    rWeight, gWeight, bWeight + saturation, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

export function buildImageColorMatrix(
  filter: FilterPreset,
  adjustments: ImageAdjustments
): ColorMatrix4x5 {
  let matrix = FILTER_MATRICES[filter];

  if (adjustments.saturation !== 1) {
    matrix = multiplyColorMatrices(createSaturationMatrix(adjustments.saturation), matrix);
  }
  if (adjustments.contrast !== 1) {
    matrix = multiplyColorMatrices(createContrastMatrix(adjustments.contrast), matrix);
  }
  if (adjustments.brightness !== 0) {
    matrix = multiplyColorMatrices(createBrightnessMatrix(adjustments.brightness), matrix);
  }

  return matrix;
}
