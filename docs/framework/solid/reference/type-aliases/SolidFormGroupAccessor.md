---
id: SolidFormGroupAccessor
title: SolidFormGroupAccessor
---

```ts
type SolidFormGroupAccessor<TGroupValue, TGroupErrorTypes, TForm, TFieldComponents> = Accessor<SolidFormGroupApi<TGroupValue, TGroupErrorTypes, TForm, TFieldComponents>> & Pick<SolidFormGroupApi<TGroupValue, TGroupErrorTypes, TForm, TFieldComponents>, "Field" | "ArrayField" | "Subscribe">;
```

Defined in: [packages/solid-form/src/Components.public.ts:309](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L309)

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupErrorTypes

`TGroupErrorTypes` *extends* `ScopedErrorTypes`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
