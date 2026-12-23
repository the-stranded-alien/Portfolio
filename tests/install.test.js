import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { installSteps, isAppleTouch } from '../src/lib/install';

const file = (path) => new URL(`../public${path}`, import.meta.url);

describe('installing as an app', () => {
  it('tells iPads apart from Macs', () => {
    const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
    expect(installSteps({ userAgent, maxTouchPoints: 5 })).toMatch(/Home Screen/);
    expect(installSteps({ userAgent, maxTouchPoints: 0 })).toMatch(/Dock/);
  });
  it('recognises Chrome on iPad, in mobile and desktop mode', () => {
    expect(isAppleTouch({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/140.0 Mobile/15E148 Safari/604.1', maxTouchPoints: 5 })).toBe(true);
    expect(isAppleTouch({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 CriOS/140 Version/18.0 Safari/605.1.15', maxTouchPoints: 5 })).toBe(true);
    expect(isAppleTouch({ userAgent: 'Mozilla/5.0 (Linux; Android 15) Chrome/140.0 Safari/537.36', maxTouchPoints: 5 })).toBe(false);
  });
  it('lists icons that exist at the size they claim', () => {
    const { icons } = JSON.parse(readFileSync(file('/manifest.webmanifest'), 'utf8'));
    icons.forEach(({ src, sizes }) => {
      expect(existsSync(file(src))).toBe(true);
      const png = readFileSync(file(src));
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes);
    });
  });
});
