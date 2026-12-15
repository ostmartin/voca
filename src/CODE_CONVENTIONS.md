# Frontend conventions

## TypeScript

Use kebab-case for authored files and folders, named exports, and type aliases for object shapes. Use PascalCase for components and type aliases, UPPER_SNAKE_CASE for named constants and enums, and camelCase for enum members.

Use public aliases to import from any layer to the right: `app` → `screens` → `features` → `shared`. A feature cannot import from another feature.

Keep `strict` enabled in [tsconfig.json](../tsconfig.json). Biome rejects explicit `any`. Use `unknown` and narrow values from untyped boundaries before accessing their fields. Use type-only imports for symbols used only as types.

## Styling

Use Tailwind and the existing tokens in [src/app/styles.css](./app/styles.css). Use semantic HTML and check keyboard operation when changing interactive controls.

## Tauri

Specta generates the TypeScript bindings under `src/ipc/`. Treat rejected values as `unknown` until validated. Use the backend error's `code` when a fallback depends on the specific failure. If a session response includes saved state, preserve it and use its phase to determine the next action.

## Errors and logging

Keep `console.log` out of committed frontend code. Biome permits `console.warn` and `console.error`.
