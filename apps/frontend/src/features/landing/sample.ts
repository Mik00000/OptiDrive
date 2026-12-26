import manifest from './variants.json';

export interface SampleImage {
  width: number;
  height: number;
  bytes: number;
}

export const SAMPLE = manifest as {
  original: SampleImage;
  variants: Record<string, SampleImage>;
};

/** Decimal units, as file managers and browsers show them. */
export const formatFileSize = (bytes: number): string =>
  bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(2)} MB` : `${Math.round(bytes / 1000)} KB`;

export const savedPercent = (bytes: number): number =>
  Math.round((1 - bytes / SAMPLE.original.bytes) * 100);
