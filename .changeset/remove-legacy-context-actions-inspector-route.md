---
'@ankhorage/studio-authoring': minor
---

Remove the legacy `authoringContextActions` and `inspectorRoute` modules and their public exports (`resolveAuthoringContextActions`, `createInspectorRoute`, and related types). Context actions belong to manifest configuration; navigation and route parameters belong to Navigator and the existing utility APIs.
