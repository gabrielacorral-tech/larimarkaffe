import fs from 'node:fs';
import path from 'node:path';

/** Anzahl der Einzelbilder einer Sequenz in public/seq/<name> (zur Build-Zeit). */
export function frameCount(name: string): number {
  const dir = path.join(process.cwd(), 'public', 'seq', name);
  return fs.readdirSync(dir).filter((f) => /^\d{4}\.webp$/.test(f)).length;
}
export const frameSrc = (name: string, i: number) => `/seq/${name}/${String(i).padStart(4, '0')}.webp`;
