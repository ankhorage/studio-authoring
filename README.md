# Studio Authoring

`@ankhorage/studio-authoring` is the standalone, reusable authoring core for Ankhorage
applications. It owns the portable `/ankh` route catalog and the Screens authoring screen.

Context actions belong to manifest configuration. Navigation and route parameters belong to
Navigator and the existing utility APIs. Manifest drafts and persistence belong to Projects. Host
composition, generated Expo Router delivery, runtime overlays, and renderer UI remain external
adapter responsibilities.

## Development

```sh
bun install --frozen-lockfile
bun run test
bun run build
```

The repository uses managed Devtools quality gates. Run `bun run lint`, `bun run format:check`,
and `bun run knip:check` before contributing.
