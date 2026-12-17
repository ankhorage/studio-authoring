# Changelog

## 0.17.0

### Minor Changes

- efd4873: Remove the legacy `authoringContextActions` and `inspectorRoute` modules and their public exports (`resolveAuthoringContextActions`, `createInspectorRoute`, and related types). Context actions belong to manifest configuration; navigation and route parameters belong to Navigator and the existing utility APIs.

## 0.16.0

### Minor Changes

- 455817e: Remove the legacy manifest draft persistence API. Projects owns manifest revisions, conflict handling, persistence, and reload behavior.

## 0.15.0

### Minor Changes

- 272dc50: Remove the superseded authoring-state, selection, and runtime-overlay modules and their public exports. Runtime state, `createRuntimeAuthoringOverlayConfig`, and ZORA's `RuntimeAuthoringOverlay` are the canonical replacements.

## 0.14.0

### Minor Changes

- f9a87d8: Remove the obsolete descriptor authoring model, mutation helpers, instance property authoring and the React `AuthoringEditor`. Use the published Structure and ZORA APIs instead. Route delivery and `ScreensAuthoringScreen` are unchanged.

## 0.13.0

### Minor Changes

- 65b67fc: Remove the superseded portable screen and media authoring helpers. Screen metadata and requirements mutations, the media registry, media references, usage collection, and safe media mutations are now owned by `@ankhorage/templates` (13.5.5, `@ankhorage/templates/authoring`), and `isMediaAssetReference` by `@ankhorage/contracts`. Removed exports: `updateScreenMetadata`, `updateScreenRequirements`, `listMediaAssets`, `createMediaAssetId`, `createMediaAssetReference`, `readMediaAssetReference`, `createUrlMediaAsset`, `upsertMediaAsset`, `collectMediaAssetUsages`, `removeMediaAsset`, and the `MediaAssetUsage`, `MediaAssetRemovalResult` and `UrlMediaAssetResult` types.

## 0.12.0

### Minor Changes

- f504579: Remove the superseded portable binding policy. Binding capability metadata projection is now owned by `@ankhorage/runtime` (6.3.0) and binding mutation helpers by `@ankhorage/templates` (13.5.1). Removed exports: `collectBindingCapabilityOptions`, `findBindingCapabilityOption`, `projectBindingInputFieldMetadata`, `upsertBindingProp`, `appendBindingEvent`, `removeBindingProp`, and the `BindingCapabilityOption`, `BindingInputFieldOption`, `BindingInputFieldMetadataProjection`, `BindingInputFieldMetadataProjectionContext` and `BindingResponsePathOption` types.

## 0.11.0

### Minor Changes

- f35d2f0: Require `@ankhorage/zora` `^29.0.0` as the optional peer dependency, dropping support for ZORA 27 and 28.

## 0.10.3

### Patch Changes

- 9f6787c: Prepare the authoring package for React Native 0.88 and React 19.3 while retaining the existing supported peer lines.

## 0.10.2

### Patch Changes

- 72d9fd3: Support Contracts 27 in authoring APIs.

## 0.10.1

### Patch Changes

- 8f4df0e: Support the released ZORA 28.1.3 authoring and reader-free APIs while retaining compatible ZORA 27 support.

## 0.10.0

### Minor Changes

- 3f50627: Add a host metadata projection API for selected binding input fields.

## 0.9.0

### Minor Changes

- 9bade57: Expose portable binding policy and host-injected capability catalog composition.

## 0.8.0

### Minor Changes

- 9d70659: Expose portable instance-property metadata projection for neutral authoring editors.

## 0.7.0

### Minor Changes

- 750d7a0: Expose portable manifest media-authoring policy for IDs, references, URL assets, usage analysis, and safe removal.

## 0.6.0

### Minor Changes

- 3e2023a: Expose the portable descriptor-driven authoring editor, including its neutral model derivation and validated manifest mutation helpers.

## 0.5.0

### Minor Changes

- 918534b: Add portable Inspector action, selection, and Edit/Preview models.

## 0.4.0

### Minor Changes

- 27897ae: Expose a portable `/ankh/screens` authoring screen backed by released ZORA selection controls.

## 0.3.0

### Minor Changes

- f16978f: Publish portable `/ankh` route-delivery declarations with canonical path patterns, encoded parameter contracts, and explicit unresolved-screen requirements for generated-app runtimes.

## 0.2.0

### Minor Changes

- c47abae: Expose a host-independent manifest draft and save-state port for authoring consumers.

All notable changes to this project are documented in this file.
