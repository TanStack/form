---
id: SvelteFormFieldComponent
title: SvelteFormFieldComponent
---

```ts
type SvelteFormFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:143](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L143)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
