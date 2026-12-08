## Folder structure

```text
src/
├── main.tsx           Mount the React app
├── app/               App shell, setup, and global styles
├── hooks/             Custom hooks owned by the app or main entry point
├── providers/         Custom providers mounted in App
├── screens/           Top-level views that compose features
├── features/          User-facing behavior, UI, and feature tests
└── shared/            Product-agnostic building blocks
    ├── ui/            Reusable controls and component variants
    ├── helpers/       Purpose-named helpers
    ├── constants/     Constants
    └── types/         Types
```

## Imports and composition

Import down the layers from app to screens to features to shared. Use the target layer's public `index.ts` through its `@/` alias across layers. Keep relative imports inside the owning module. A feature may import its own files, shared code, and external packages. Compose features in screens and put cross-feature helpers in `src/shared/helpers/`.

## Feature and screen structure

```text
<feature-or-screen>/
  index.ts                          Public exports for new modules
  types.ts                          Types used across the module
  constants.ts                        Constants and enums used across the module
  hooks/                            Local React hooks
  helpers/                          Local helper functions
  components/<component>/index.tsx  Component entry and JSX composition
  tests/                            Module behavior tests
  flow.md                           User actions, data flow, and failure paths (features only)
```

Read the affected feature's `flow.md` before changing its behavior and update it in the same change when its flow changes.

## React

- Keep component bodies limited to custom hook calls and JSX. Put state, event handlers, and orchestration in custom hooks, pure calculations in helpers, and constants in the local `constants.ts` file.
- Use `useEffect` only to synchronize with systems outside React, such as Tauri subscriptions. Clean up subscriptions and timers when the effect ends. Compute values derived from props or state during render in the custom hook, using `useMemo` only for expensive calculations. Handle user actions in event handlers.
- Use semantic HTML elements and attributes, and verify keyboard operation, including logical focus order with `Tab` and `Shift+Tab`. Examples include `<button type="button">`, `<a href="/sessions">`, `<nav>`, `disabled`, `aria-label="Stop recording"`, and `aria-expanded={isOpen}`.

## TypeScript

- Prefer enums for closed sets such as session phases. Avoid `as const` assertions.
- When changing an IPC payload, update the Rust command and its TypeScript service together. Keep IPC calls in services and narrow boundary errors before the UI handles them.
- Define object shapes with type aliases and compose them with intersections (`&`). Put reusable field types such as `Id`, `Name`, `Title`, and `Message` in `src/types/`.

```ts
export type Id<T = number> = {
	id: T;
};

type SomeFeatureProps = Id<string> & {
	firstProp: string;
	secondProp: number;
};
```

## Styling

- Use Tailwind for components. Keep global CSS and theme definitions in `src/app/styles.css`. Use theme tokens for colors, sizes, radii, blur, and backgrounds.
- Add visual variants in the owning component and select them through props at call sites.
