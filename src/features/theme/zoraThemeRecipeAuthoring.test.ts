import { ZORA_THEME_RECIPE_META } from '@ankhorage/zora/metadata';
import { expect, test } from 'bun:test';

import { resolveZoraThemeRecipeAuthoring } from './zoraThemeRecipeAuthoring.js';

test('derives recipe fields from released ZORA metadata without local recipe definitions', () => {
  const card = ZORA_THEME_RECIPE_META.Card;
  if (!card) throw new Error('Expected the released Card recipe.');
  const resolved = resolveZoraThemeRecipeAuthoring(card, (family) => [`owner-${family}`]);

  expect(resolved.policy.label).toBe(card.name);
  expect(resolved.structure).toMatchObject({
    kind: 'object',
    fields: expect.arrayContaining([
      expect.objectContaining({
        name: 'padding',
        structure: { kind: 'choice', values: ['owner-spacing'] },
      }),
    ]),
  });
});
