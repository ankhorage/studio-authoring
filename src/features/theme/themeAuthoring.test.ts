import type { AppManifest, ThemeConfig } from '@ankhorage/contracts';
import { expect, test } from 'bun:test';

import {
  addManifestTheme,
  applyThemeAuthoringMutation,
  createDefaultThemeConfig,
  deleteManifestTheme,
  deriveThemeAuthoringModel,
  resolveActiveThemeModeSelection,
  setManifestActiveThemeId,
  updateManifestTheme,
} from './themeAuthoring.js';

const firstTheme = createDefaultThemeConfig(0, 'first');
const secondTheme = createDefaultThemeConfig(1, 'second');

test('adds, updates, selects, and deletes themes without taking persistence ownership', () => {
  const manifest = {
    themes: { first: firstTheme },
    activeThemeId: 'first',
    activeThemeMode: 'light',
  } as Pick<AppManifest, 'activeThemeId' | 'activeThemeMode' | 'themes'>;
  const added = addManifestTheme(manifest, secondTheme);
  const updated = updateManifestTheme(added, 'second', {
    name: 'Custom',
    dark: { ...secondTheme.dark, harmony: 'triadic' },
  });
  const selected = setManifestActiveThemeId(updated, 'second');
  const deleted = deleteManifestTheme(selected, 'second');

  expect(updated.themes.second?.name).toBe('Custom');
  expect(updated.themes.second?.dark.harmony).toBe('triadic');
  expect(selected.activeThemeId).toBe('second');
  expect(deleted).toMatchObject({ activeThemeId: 'first', themes: { first: firstTheme } });
  expect(deleteManifestTheme(manifest, 'first')).toBe(manifest);
});

test('resolves only an existing active theme and does not apply it to a host surface', () => {
  expect(
    resolveActiveThemeModeSelection({
      themes: { first: firstTheme },
      activeThemeId: 'first',
      surfaceMode: 'dark',
    }),
  ).toMatchObject({ theme: firstTheme, mode: 'dark', modeConfig: firstTheme.dark });
  expect(
    resolveActiveThemeModeSelection({
      themes: { first: firstTheme },
      activeThemeId: 'missing',
      surfaceMode: 'light',
    }),
  ).toBeNull();
});

test('derives and mutates Contracts-owned theme branches while rejecting identity changes', () => {
  const theme: ThemeConfig = firstTheme;
  const model = deriveThemeAuthoringModel({ theme, path: ['name'] });
  const renamed = applyThemeAuthoringMutation(theme, {
    kind: 'set',
    path: ['name'],
    value: 'Renamed',
  });
  const identity = applyThemeAuthoringMutation(theme, {
    kind: 'set',
    path: ['id'],
    value: 'changed',
  });

  expect(model).toMatchObject({ kind: 'scalar', path: ['name'], value: firstTheme.name });
  expect(renamed).toEqual({ ok: true, value: { name: 'Renamed' } });
  expect(identity).toMatchObject({
    ok: false,
    diagnostic: { code: 'mutation-rejected', path: ['id'] },
  });
});
