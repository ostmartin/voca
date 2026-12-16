# Frontend conventions

## Structure

| Path | Responsibility |
| --- | --- |
| [`main.tsx`](./main.tsx) | Mounts the React app. |
| [`app/`](./app/) | Composes the app shell, routes, and providers. |
| [`screens/`](./screens/) | Composes features and shared UI into route-level screens. |
| [`features/`](./features/) | Implements individual user-facing capabilities and their workflow logic. |
| [`shared/`](./shared/) | Holds reusable UI, helpers, types, and constants. |
| [`providers/`](./providers/) | Holds React providers for app-wide state. |
| [`icons/`](./icons/) | Holds reusable icon components. |
| [`ipc/`](./ipc/) | Holds generated TypeScript bindings to the Tauri backend. |

**Import flow**

`app` → `screens` → `features` → `shared`

Each layer may import from any layer to its right through a public entry point. A feature cannot import another feature. Use relative imports for files within the same feature.

## Naming

- Use kebab-case for files and folders.
- Use PascalCase for component names and type aliases.
- Use camelCase for local variables such as `currentTheme` and `setTheme`.
- Use UPPER_SNAKE_CASE for constants defined at the top level of a module, such as `THEME_STORAGE_KEY`.
- Use UPPER_SNAKE_CASE for enum names and camelCase for their members, as in `THEME.dark`.

## TypeScript

- Named exports are required. Default exports are allowed only in configuration files or when a tool requires them.
- Use type aliases for object shapes.
- Keep `strict` enabled. Biome rejects explicit `any`. Use `unknown` and narrow values from untyped boundaries before accessing their fields. Use type-only imports for symbols used only as types.


## Styling

- Use Tailwind and the existing tokens in [src/app/styles.css](./app/styles.css). Use semantic HTML and check keyboard operation when changing interactive controls.
- Use Tailwind's spacing scale for sizes and offsets that have an equivalent utility.

## Tauri

Specta generates the TypeScript bindings under `src/ipc/`. Treat rejected values as `unknown` until validated. Use the backend error's `code` when a fallback depends on the specific failure. If a session response includes saved state, preserve it and use its phase to determine the next action.

## Errors and logging

- Keep `console.log` out of committed frontend code. Biome permits `console.warn` and `console.error`.
