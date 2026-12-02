import { describe, expect, it } from 'vitest';
import { shouldShowIosHint } from '../../src/pwa/iosHint';
import { decodeSaveCode, encodeSaveCode, saveCodeText } from '../../src/transfer/saveCode';

const RAW = JSON.stringify({
  version: 1,
  state: {
    profile: { catName: 'Мурзик', fur: 'gray' },
    coins: 340,
    lessonStars: { 'home-1': 3, 'home-2': 2 },
    srs: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`w${i}`, { box: i % 5, due: 20000 + i, wrong: i % 3 }])),
    settings: { rate: 0.8, voiceName: 'Samantha', muted: false, unlockAll: false },
  },
});

describe('save code', () => {
  it('round-trips progress (voice is reset, like in the file transfer)', async () => {
    const code = await encodeSaveCode(RAW);
    expect(code).toMatch(/^KOTIK-1-[A-Za-z0-9_-]+$/);
    const save = JSON.parse((await decodeSaveCode(code!))!);
    expect(save.state.coins).toBe(340);
    expect(save.state.profile.catName).toBe('Мурзик');
    expect(save.state.srs.w199).toEqual({ box: 4, due: 20199, wrong: 1 });
    expect(save.state.settings).toMatchObject({ rate: 0.8, voiceName: null });
  });

  it('compresses well enough to paste into a note', async () => {
    const code = (await encodeSaveCode(RAW))!;
    expect(code.length).toBeLessThan(RAW.length / 2);
  });

  it('finds the code inside a note with surrounding text and line breaks', async () => {
    const code = (await encodeSaveCode(RAW))!;
    const note = saveCodeText(code, RAW, new Date(2026, 11, 2));
    expect(note).toContain('Мурзик');
    expect(note).toContain('02.12.2026');
    const wrapped = note.replace(/(KOTIK-1-\S{20})(\S{20})/, '$1\n $2');
    expect(JSON.parse((await decodeSaveCode(wrapped))!).state.coins).toBe(340);
  });

  it('reads uncompressed codes too', async () => {
    const bytes = new TextEncoder().encode(RAW);
    const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(JSON.parse((await decodeSaveCode(`KOTIK-0-${b64}`))!).state.coins).toBe(340);
  });

  it('rejects broken or empty codes', async () => {
    const code = (await encodeSaveCode(RAW))!;
    expect(await decodeSaveCode(code.slice(0, code.length / 2))).toBeNull();
    expect(await decodeSaveCode('KOTIK-1-abc')).toBeNull();
    expect(await decodeSaveCode('привет')).toBeNull();
    expect(await encodeSaveCode(null)).toBeNull();
    expect(await encodeSaveCode(JSON.stringify({ version: 1, state: { coins: 5 } }))).toBeNull();
  });
});

describe('iPhone Safari hint', () => {
  const base = { ios: true, standalone: false, protocol: 'https:', lastShown: null, now: 1_000_000_000_000 };
  const day = 24 * 60 * 60 * 1000;

  it('shows only in iPhone browser on a website', () => {
    expect(shouldShowIosHint(base)).toBe(true);
    expect(shouldShowIosHint({ ...base, ios: false })).toBe(false);
    expect(shouldShowIosHint({ ...base, standalone: true })).toBe(false);
    expect(shouldShowIosHint({ ...base, protocol: 'file:' })).toBe(false);
  });

  it('reminds again after a few days', () => {
    expect(shouldShowIosHint({ ...base, lastShown: base.now - day })).toBe(false);
    expect(shouldShowIosHint({ ...base, lastShown: base.now - 3 * day })).toBe(true);
  });
});
