---
id: FieldComponentHelper
title: FieldComponentHelper
---

Defined in: [packages/svelte-form/src/AppForm/helpers/fieldComponent.public.ts:220](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/fieldComponent.public.ts#L220)

Prepares field components for registration with `createFormHook`.

Call `strict()` or `loose()` to choose how TypeScript matches field value
types. Pass the component options to the returned function.

## Properties

### loose

```ts
loose: FieldComponentFactory<"loose">;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/fieldComponent.public.ts:261](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/fieldComponent.public.ts#L261)

Exposes the registered component on fields whose value type is assignable
to the component's value type.

When you set `replaceProperty`, the field must also fit that prop.
A `ReadonlyFormField<string>` reader accepts a `'draft' | 'published'`
field. A `FormField<string>` editor could write any string, so it doesn't.

#### Example

```ts
// Infer string from TextPreview's ReadonlyFormField<string> prop.
const Preview = fieldComponent.loose()({
  component: TextPreview,
  replaceProperty: 'field',
})

// Make Hint available on every field and keep all its props.
const FieldHint = fieldComponent.loose<unknown>()({ component: Hint })
```

***

### strict

```ts
strict: FieldComponentFactory<"strict">;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/fieldComponent.public.ts:240](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/fieldComponent.public.ts#L240)

Exposes the registered component on fields whose value type matches
the component's value type exactly.

For example, a component for `string` matches a `string` field but excludes
a field typed as `'draft' | 'published'`. Use `loose()` for a reader that accepts both.

#### Example

```ts
// Infer string from TextInput's field prop of type FormField<string>.
const TextField = fieldComponent.strict()({
  component: TextInput,
  replaceProperty: 'field',
})

// Specify string explicitly and keep all of Hint's props.
const TextHint = fieldComponent.strict<string>()({ component: Hint })
```
