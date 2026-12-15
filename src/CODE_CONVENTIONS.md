# Frontend conventions

## TypeScript

Use kebab-case for authored files and folders, named exports, and type aliases for object shapes. Use PascalCase for components and type aliases and UPPER_SNAKE_CASE for named constants and enums. Follow the import restrictions in [biome.json](../biome.json).

## Styling

Use Tailwind and the existing tokens in [src/app/styles.css](./app/styles.css). Use semantic HTML and check keyboard operation when changing interactive controls.

## Tauri

Specta generates the TypeScript bindings under `src/ipc/`. Treat rejected values as `unknown` until validated. Use a backend error's `code` to choose recovery and preserve any saved state returned with the error.
