---
id: getFormHookHelpers
title: getFormHookHelpers
---

```ts
function getFormHookHelpers(): FormHookHelpers;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts:74](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L74)

Returns helpers for preparing reusable Svelte components and sharing
forms with descendants.

Use `formComponent` or `fieldComponent` to supply the current form or field
to the prop named by `replaceProperty`. Omit that prop when you render the
component. Register a component directly to keep all its props.

Registered form components provide the form to prepared components
inside them. Use `formContext` to share a form with other descendants
through a separate Svelte context.

## Returns

[`FormHookHelpers`](../interfaces/FormHookHelpers.md)

## Example

```ts
const { fieldComponent, formComponent } = getFormHookHelpers()

// Supply the current form to Summary's form prop.
const Summary = formComponent.create({
  component: SummaryComponent,
  replaceProperty: 'form',
})

// Expose TextField only on fields whose value type matches exactly.
const TextField = fieldComponent.strict()({
  component: TextInput,
  replaceProperty: 'field',
})

// Register Counter directly so callers supply all its props.
const { createAppForm } = createFormHook({
  formComponents: { Summary, Counter },
  fieldComponents: { inputs: { TextField } },
})
```
