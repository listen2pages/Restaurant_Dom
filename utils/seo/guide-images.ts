import * as fs from 'node:fs';
import * as path from 'node:path';
import { BASE_URL } from '@/i18n/routing';

export interface GuideImageMeta {
  filename: string;
  src: string;
  url: string;
  width: number;
  height: number;
}

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const cache = new Map<string, GuideImageMeta | null>();

export function getGuideImageMeta(filename: string): GuideImageMeta | null {
  if (cache.has(filename)) return cache.get(filename) ?? null;
  try {
    const filePath = path.join(process.cwd(), 'public', 'guides', filename);
    if (!fs.existsSync(filePath)) {
      cache.set(filename, null);
      return null;
    }
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(24);
    try {
      const bytes = fs.readSync(fd, buf, 0, 24, 0);
      if (bytes < 24 || !buf.subarray(0, 8).equals(PNG_SIG)) {
        cache.set(filename, null);
        return null;
      }
    } finally {
      fs.closeSync(fd);
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (!width || !height) {
      cache.set(filename, null);
      return null;
    }
    const meta: GuideImageMeta = {
      filename,
      src: `/guides/${filename}`,
      url: `${BASE_URL}/guides/${filename}`,
      width,
      height,
    };
    cache.set(filename, meta);
    return meta;
  } catch {
    return null;
  }
}

export function buildGuideImageAlt(h1: string, sectionHeading: string): string {
  return `${h1} — ${sectionHeading}`;
}
