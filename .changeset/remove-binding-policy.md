---
'@ankhorage/studio-authoring': minor
---

Remove the superseded portable binding policy. Binding capability metadata projection is now owned by `@ankhorage/runtime` (6.3.0) and binding mutation helpers by `@ankhorage/templates` (13.5.1). Removed exports: `collectBindingCapabilityOptions`, `findBindingCapabilityOption`, `projectBindingInputFieldMetadata`, `upsertBindingProp`, `appendBindingEvent`, `removeBindingProp`, and the `BindingCapabilityOption`, `BindingInputFieldOption`, `BindingInputFieldMetadataProjection`, `BindingInputFieldMetadataProjectionContext` and `BindingResponsePathOption` types.
