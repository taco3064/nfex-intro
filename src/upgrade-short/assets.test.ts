import { afterEach, describe, expect, it, vi } from 'vitest';
import { getMissingCharacters, loadUpgradeAssets } from './assets';

const stubBrowser = (load: () => Promise<{ unicodeRange: string }[]>, decode = async () => {}) => {
  vi.stubGlobal('document', { fonts: { load } });
  vi.stubGlobal('Image', class {
    decode = decode;
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the characters without a loaded font', () => {
  it('are those outside every range', () => {
    expect(getMissingCharacters('Aı✕升', ['U+0-FF, U+131', 'U+5347'])).toBe('✕');
    expect(getMissingCharacters('A', [])).toBe('A');
  });
});

describe('loading the upgrade horror Short\'s fonts and logo', () => {
  it('gives the logo when every character has its font', async () => {
    stubBrowser(async () => [{ unicodeRange: 'U+0-10FFFF' }]);
    await expect(loadUpgradeAssets('zh-TW')).resolves.toBeInstanceOf(Image);
  });

  it('is an error that names a font that is missing, incomplete or broken', async () => {
    stubBrowser(async () => []);
    await expect(loadUpgradeAssets('en')).rejects.toThrow('Space Grotesk Variable');
    stubBrowser(async () => [{ unicodeRange: 'U+0-FF' }]);
    await expect(loadUpgradeAssets('en')).rejects.toThrow('was not loaded for these characters: ✕');
    stubBrowser(() => Promise.reject(new Error('network')));
    await expect(loadUpgradeAssets('en')).rejects.toThrow('could not be loaded');
  });

  it('is an error that names the logo when it cannot be loaded', async () => {
    stubBrowser(async () => [{ unicodeRange: 'U+0-10FFFF' }], () => Promise.reject(new Error('broken')));
    await expect(loadUpgradeAssets('en')).rejects.toThrow('assets/logo.png');
  });
});
