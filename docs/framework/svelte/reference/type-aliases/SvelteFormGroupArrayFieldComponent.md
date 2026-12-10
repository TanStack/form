---
id: SvelteFormGroupArrayFieldComponent
title: SvelteFormGroupArrayFieldComponent
---

```ts
type SvelteFormGroupArrayFieldComponent<TGroupValue, TInheritedFieldError, TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:243](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L243)

## Type Parameters

### TGroupValue

`TGroupValue`

### TInheritedFieldError

`TInheritedFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
