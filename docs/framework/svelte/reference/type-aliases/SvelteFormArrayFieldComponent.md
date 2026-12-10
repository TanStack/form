---
id: SvelteFormArrayFieldComponent
title: SvelteFormArrayFieldComponent
---

```ts
type SvelteFormArrayFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:172](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L172)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
