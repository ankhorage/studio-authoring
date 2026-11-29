import type {
  AppManifest,
  ThemeConfig,
  ThemeModeConfig,
  ThemeRegistry,
} from '@ankhorage/contracts';
import {
  STRUCTURE_DESCRIPTOR,
  type StructureDescriptor,
  type StructureDescriptorDocument,
  type StructureReferenceDescriptor,
} from '@ankhorage/contracts/structure';
import { isRecord, readOwnProperty } from '@ankhorage/utility/object';

import { applyAuthoringMutationToStructure } from '../editor/application/applyAuthoringMutationToStructure.js';
import { deriveAuthoringModel } from '../editor/application/deriveAuthoringModel.js';
import type {
  AuthoringMutation,
  AuthoringMutationResult,
  AuthoringNode,
  AuthoringPresentationPolicy,
  AuthoringPrimitive,
  AuthoringStructure,
} from '../editor/model.js';

/** Describe the mutable branches a theme author may change through the portable authoring API. */
export type ThemeAuthoringUpdates = Pick<ThemeConfig, 'dark' | 'light' | 'name' | 'tokens'>;

/** Describe the selected manifest theme and mode without taking ownership of a host's active surface. */
export interface ActiveThemeModeSelection {
  readonly mode: NonNullable<AppManifest['activeThemeMode']>;
  readonly modeConfig: ThemeModeConfig;
  readonly theme: ThemeConfig;
}

/** Create the default portable light/dark theme configuration for a host-supplied identifier. */
export function createDefaultThemeConfig(themeIndex: number, id: string): ThemeConfig {
  return {
    id,
    name: `New Theme ${themeIndex + 1}`,
    light: { primaryColor: '#3B82F6', harmony: 'monochromatic' },
    dark: { primaryColor: '#3B82F6', harmony: 'monochromatic' },
  };
}

/** Add or replace one theme in a manifest without selecting it or persisting the change. */
export function addManifestTheme<TManifest extends Pick<AppManifest, 'themes'>>(
  manifest: TManifest,
  theme: ThemeConfig,
): TManifest {
  return { ...manifest, themes: { ...manifest.themes, [theme.id]: theme } };
}

/** Merge explicit shared and mode-specific updates into one known manifest theme. */
export function updateManifestTheme<TManifest extends Pick<AppManifest, 'themes'>>(
  manifest: TManifest,
  themeId: string,
  updates: Partial<ThemeAuthoringUpdates>,
): TManifest {
  const theme = readOwnProperty<ThemeConfig>(manifest.themes, themeId);
  if (!theme) return manifest;
  const { light, dark, ...shared } = updates;
  return {
    ...manifest,
    themes: {
      ...manifest.themes,
      [themeId]: {
        ...theme,
        ...shared,
        ...(light ? { light: { ...theme.light, ...light } } : {}),
        ...(dark ? { dark: { ...theme.dark, ...dark } } : {}),
      },
    },
  };
}

/** Delete a non-final theme and choose a deterministic replacement when it was active. */
export function deleteManifestTheme<
  TManifest extends Pick<AppManifest, 'activeThemeId' | 'themes'>,
>(manifest: TManifest, themeId: string): TManifest {
  if (Object.keys(manifest.themes).length <= 1 || !readOwnProperty(manifest.themes, themeId)) {
    return manifest;
  }
  const { [themeId]: _removed, ...themes } = manifest.themes;
  return {
    ...manifest,
    themes,
    ...(manifest.activeThemeId === themeId
      ? { activeThemeId: Object.keys(themes).sort()[0] ?? manifest.activeThemeId }
      : {}),
  };
}

/** Select a known theme id and retain the manifest unchanged for an unknown id. */
export function setManifestActiveThemeId<
  TManifest extends Pick<AppManifest, 'activeThemeId' | 'themes'>,
>(manifest: TManifest, activeThemeId: string): TManifest {
  return readOwnProperty(manifest.themes, activeThemeId)
    ? { ...manifest, activeThemeId }
    : manifest;
}

/** Set the active manifest theme mode without coupling to a platform appearance API. */
export function setManifestActiveThemeMode<TManifest extends Pick<AppManifest, 'activeThemeMode'>>(
  manifest: TManifest,
  activeThemeMode: NonNullable<AppManifest['activeThemeMode']>,
): TManifest {
  return { ...manifest, activeThemeMode };
}

/** Resolve a selected theme/mode pair for a host that already owns surface application. */
export function resolveActiveThemeModeSelection(args: {
  readonly activeThemeId: string | undefined;
  readonly surfaceMode: NonNullable<AppManifest['activeThemeMode']>;
  readonly themes: ThemeRegistry;
}): ActiveThemeModeSelection | null {
  if (!args.activeThemeId) return null;
  const theme = readOwnProperty<ThemeConfig>(args.themes, args.activeThemeId);
  return theme ? { theme, mode: args.surfaceMode, modeConfig: theme[args.surfaceMode] } : null;
}

/** Apply one owner-described theme mutation and return only the touched portable theme branch. */
export function applyThemeAuthoringMutation(
  theme: ThemeConfig,
  mutation: AuthoringMutation,
): AuthoringMutationResult<Partial<ThemeAuthoringUpdates>> {
  const resolution = resolveContractsAuthoringStructure(STRUCTURE_DESCRIPTOR, 'theme-config');
  if (!resolution.ok) return resolution;
  const applied = applyAuthoringMutationToStructure(theme, resolution.value, mutation);
  if (!applied.ok) return applied;
  const root = mutation.path[0];
  if (root === 'name') return { ok: true, value: { name: applied.value.name } };
  if (root === 'light') return { ok: true, value: { light: applied.value.light } };
  if (root === 'dark') return { ok: true, value: { dark: applied.value.dark } };
  if (root === 'tokens') return { ok: true, value: { tokens: applied.value.tokens } };
  return {
    ok: false,
    diagnostic: {
      code: 'mutation-rejected',
      message: `Theme path "${root ?? '<root>'}" is not exposed by portable theme authoring.`,
      path: mutation.path,
    },
  };
}

/** Derive one selected theme editor node from released Contracts structure and optional resolved values. */
export function deriveThemeAuthoringModel(args: {
  readonly path: readonly string[];
  readonly policy?: AuthoringPresentationPolicy;
  readonly resolvedValue?: unknown;
  readonly theme: ThemeConfig;
}): AuthoringNode {
  const resolution = resolveContractsAuthoringStructure(STRUCTURE_DESCRIPTOR, 'theme-config');
  if (!resolution.ok) return unsupportedThemeNode(args.path, resolution.diagnostic);
  const root = deriveAuthoringModel({
    structure: resolution.value,
    value: args.theme,
    policy: args.policy ?? createInheritancePolicy(resolution.value, args.resolvedValue),
    label: 'Theme',
  });
  return (
    findNode(root, args.path) ??
    unsupportedThemeNode(args.path, {
      code: 'unresolved-reference',
      message: `Theme authoring path "${args.path.join('.')}" is not published by Contracts.`,
      path: args.path,
    })
  );
}

/** Translate the released Contracts descriptor through the existing neutral editor structure adapter. */
function resolveContractsAuthoringStructure(
  document: StructureDescriptorDocument,
  rootName: string,
): AuthoringMutationResult<AuthoringStructure> {
  const rootId = document.roots[rootName];
  const definition = rootId ? document.descriptors[rootId] : undefined;
  if (!rootId || !definition) {
    return {
      ok: false,
      diagnostic: {
        code: 'unresolved-reference',
        message: `Structure root "${rootName}" is not published by ${document.packageName}.`,
        path: [],
      },
    };
  }
  return {
    ok: true,
    value: resolveDescriptor(definition.descriptor, document, new Set([rootId]), []),
  };
}

/** Translate one published Contracts descriptor into the neutral editor vocabulary. */
function resolveDescriptor(
  descriptor: StructureDescriptor,
  document: StructureDescriptorDocument,
  visited: ReadonlySet<string>,
  path: readonly string[],
): AuthoringStructure {
  switch (descriptor.kind) {
    case 'scalar':
      return { kind: 'scalar', scalarType: descriptor.type };
    case 'enum':
      return { kind: 'choice', values: descriptor.values };
    case 'object':
      return {
        kind: 'object',
        fields: Object.entries(descriptor.fields)
          .sort(([left], [right]) => left.localeCompare(right))
          .map(([name, field]) => ({
            name,
            optional: field.optional === true,
            structure: resolveDescriptor(field.value, document, visited, [...path, name]),
          })),
      };
    case 'set':
      return {
        kind: 'set',
        member: resolveDescriptor(descriptor.member, document, visited, [...path, '*']),
      };
    case 'ordered-list':
      return {
        kind: 'ordered-list',
        item: resolveDescriptor(descriptor.item, document, visited, [...path, '*']),
      };
    case 'value-map':
      return {
        kind: 'value-map',
        key: resolveDescriptor(descriptor.key, document, visited, [...path, '<key>']),
        value: resolveDescriptor(descriptor.value, document, visited, [...path, '*']),
      };
    case 'entity-registry':
      return {
        kind: 'entity-registry',
        key: resolveDescriptor(descriptor.key, document, visited, [...path, '<key>']),
        value: resolveDescriptor(descriptor.value, document, visited, [...path, '*']),
        ...(descriptor.identityField === undefined
          ? {}
          : { identityField: descriptor.identityField }),
      };
    case 'union':
      return {
        kind: 'union',
        variants: descriptor.variants.map((variant, index) =>
          resolveDescriptor(variant, document, visited, [...path, `<variant:${index}>`]),
        ),
        ...(descriptor.discriminator === undefined
          ? {}
          : { discriminator: descriptor.discriminator }),
      };
    case 'ref':
      return resolveReference(descriptor, document, visited, path);
  }
}

/** Resolve a local descriptor reference and expose unsupported external or cyclic references honestly. */
function resolveReference(
  descriptor: StructureReferenceDescriptor,
  document: StructureDescriptorDocument,
  visited: ReadonlySet<string>,
  path: readonly string[],
): AuthoringStructure {
  if (descriptor.packageName && descriptor.packageName !== document.packageName) {
    return unsupportedStructure(
      'external-ref',
      `External structure reference ${descriptor.packageName}#${descriptor.id} is not loaded.`,
      path,
    );
  }
  if (visited.has(descriptor.id)) {
    return unsupportedStructure(
      'recursive-ref',
      `Recursive structure reference "${descriptor.id}" requires a recursive authoring adapter.`,
      path,
    );
  }
  const definition = document.descriptors[descriptor.id];
  if (!definition)
    return unsupportedStructure(
      'missing-ref',
      `Structure reference "${descriptor.id}" is missing from ${document.packageName}.`,
      path,
    );
  return resolveDescriptor(
    definition.descriptor,
    document,
    new Set([...visited, descriptor.id]),
    path,
  );
}

/** Make a published descriptor gap visible to the generic editor. */
function unsupportedStructure(
  sourceKind: string,
  message: string,
  path: readonly string[],
): AuthoringStructure {
  return {
    kind: 'unsupported',
    sourceKind,
    diagnostic: { code: 'unresolved-reference', message, path },
  };
}

/** Project resolved primitive leaves into editor inheritance without copying them into authored values. */
function createInheritancePolicy(
  structure: AuthoringStructure,
  value: unknown,
): AuthoringPresentationPolicy | undefined {
  if (value === undefined) return undefined;
  if (structure.kind === 'scalar' || structure.kind === 'choice') {
    return isPrimitive(value) ? { inheritance: { value } } : undefined;
  }
  if (!isRecord(value)) return undefined;
  if (structure.kind === 'object') {
    const fields = Object.fromEntries(
      structure.fields.flatMap((field) => {
        const policy = createInheritancePolicy(field.structure, value[field.name]);
        return policy ? [[field.name, policy]] : [];
      }),
    );
    return Object.keys(fields).length > 0 ? { fields } : undefined;
  }
  if (structure.kind === 'value-map') {
    const fields = Object.fromEntries(
      Object.entries(value).flatMap(([key, entry]) => {
        const policy = createInheritancePolicy(structure.value, entry);
        return policy ? [[key, policy]] : [];
      }),
    );
    return Object.keys(fields).length > 0 ? { fields } : undefined;
  }
  return undefined;
}

/** Find a derived node by its canonical authoring path. */
function findNode(node: AuthoringNode, path: readonly string[]): AuthoringNode | undefined {
  if (node.path.length === path.length && node.path.every((part, index) => part === path[index])) {
    return node;
  }
  if (node.kind === 'object')
    return node.fields.map((field) => findNode(field, path)).find(Boolean);
  if (node.kind === 'value-map')
    return node.entries.map((entry) => findNode(entry.value, path)).find(Boolean);
  return undefined;
}

/** Return an explicit unsupported node when owner data cannot resolve the requested theme path. */
function unsupportedThemeNode(
  path: readonly string[],
  diagnostic: {
    readonly code:
      'invalid-value' | 'mutation-rejected' | 'unresolved-reference' | 'unsupported-structure';
    readonly message: string;
    readonly path: readonly string[];
  },
): AuthoringNode {
  return deriveAuthoringModel({
    structure: { kind: 'unsupported', sourceKind: 'theme-config', diagnostic },
    value: undefined,
    label: 'Theme',
    path,
  });
}

/** Narrow a resolved owner value to the neutral editor primitive vocabulary. */
function isPrimitive(value: unknown): value is AuthoringPrimitive {
  return (
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'number' ||
    typeof value === 'string'
  );
}
