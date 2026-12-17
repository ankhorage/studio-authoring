---
'@ankhorage/studio-authoring': minor
---

Remove the superseded portable screen and media authoring helpers. Screen metadata and requirements mutations, the media registry, media references, usage collection, and safe media mutations are now owned by `@ankhorage/templates` (13.5.5, `@ankhorage/templates/authoring`), and `isMediaAssetReference` by `@ankhorage/contracts`. Removed exports: `updateScreenMetadata`, `updateScreenRequirements`, `listMediaAssets`, `createMediaAssetId`, `createMediaAssetReference`, `readMediaAssetReference`, `createUrlMediaAsset`, `upsertMediaAsset`, `collectMediaAssetUsages`, `removeMediaAsset`, and the `MediaAssetUsage`, `MediaAssetRemovalResult` and `UrlMediaAssetResult` types.
