---
id: SvelteFormGroupComponent
title: SvelteFormGroupComponent
---

```ts
type SvelteFormGroupComponent<TForm, TFieldComponents> = <TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(options) => SvelteComponent & Component<any> & WithoutFunction<Component>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:336](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L336)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>
