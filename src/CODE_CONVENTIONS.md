# Frontend Code Conventions

## Architecture

The frontend owns UI, navigation, interaction workflows, and voice
orchestration.

### Structure

```text
src/
├── app/        Application initialization, routing, and provider composition.
├── providers/  Shared React context providers.
├── screens/    Route-level feature composition.
├── features/   User-facing capabilities.
├── modules/    Supporting functional capabilities.
├── shared/     Reusable technical primitives.
│   ├── ui/
│   ├── icons/
│   └── helpers/
├── ipc/        Generated backend bindings.
└── main.tsx
```

### Dependencies

    app -> screens -> features -> modules -> shared

- Layers may import from lower layers.
- Features cannot import other features.
- Cross-module imports use module-specific public APIs.
- Circular dependencies are prohibited.
- IPC is a separate integration boundary.

## Naming

- Use kebab-case for directory names.
- Use PascalCase for components and type aliases.
- Use camelCase for functions and local variables.
- Use UPPER_SNAKE_CASE for module-level constants and enum names.
- Use camelCase for enum members.

## React

- Keep components focused on rendering and UI interaction.
- Derive values during rendering instead of storing redundant state.
- Avoid unnecessary effects.
- Reuse existing components and hooks where appropriate.

## TypeScript

- Keep TypeScript `strict` mode enabled.
- Do not use `any` or non-null assertions (`!`). Do not use `as` to bypass type checking.
- Treat data from untyped boundaries as `unknown` until it has been decoded with a runtime schema.

### Object Types

- Define object shapes using type aliases.
- Use composition through intersections and generics.
- Extract and reuse common object shapes.

```ts
type FieldValue<Value> = {
	value: Value;
};

type TextField = FieldValue<string> & {
	label: string;
};
```

## Styling

- Use Tailwind CSS exclusively.
- Use existing design tokens.
- Use existing utility classes instead of arbitrary values.
- Do not use inline styles.
- Define global styles and design tokens in `app/styles.css`.
- Use semantic HTML and preserve keyboard accessibility.

## IPC

- Treat rejected IPC values as unknown until validated.
- Use stable backend error codes for conditional error handling.
