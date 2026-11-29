import type {
  ZoraThemeRecipeFieldMeta,
  ZoraThemeRecipeMeta,
  ZoraThemeTokenFamily,
} from '@ankhorage/zora/reader-free';

import type { AuthoringPresentationPolicy, AuthoringStructure } from '../editor/model.js';

/** Adapt released ZORA recipe metadata and host-resolved token choices into neutral editor inputs. */
export function resolveZoraThemeRecipeAuthoring(
  meta: ZoraThemeRecipeMeta,
  resolveTokens: (family: ZoraThemeTokenFamily) => readonly string[],
): { readonly policy: AuthoringPresentationPolicy; readonly structure: AuthoringStructure } {
  return {
    structure: {
      kind: 'object',
      fields: recipeEntries(meta).map(([name, field]) => ({
        name,
        optional: true,
        structure:
          field.type === 'boolean'
            ? { kind: 'scalar', scalarType: 'boolean' }
            : {
                kind: 'choice',
                values: field.type === 'choice' ? field.options : resolveTokens(field.tokenFamily),
              },
      })),
    },
    policy: {
      label: meta.name,
      description: meta.description,
      fields: Object.fromEntries(
        recipeEntries(meta).map(([name, field]) => [
          name,
          {
            label: field.label,
            description: field.description,
            inheritance: { value: field.default },
          },
        ]),
      ),
    },
  };
}

/** Preserve released recipe field metadata while iterating over its string-keyed registry. */
function recipeEntries(
  meta: ZoraThemeRecipeMeta,
): readonly (readonly [string, ZoraThemeRecipeFieldMeta])[] {
  return Object.entries(meta.fields) as readonly (readonly [string, ZoraThemeRecipeFieldMeta])[];
}
