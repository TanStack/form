---
id: CreateFormComponentOptions
title: CreateFormComponentOptions
---

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:138](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L138)

Options for choosing which prop of a Svelte component receives the form.

## Type Parameters

### TComponent

`TComponent` *extends* `Component`\<`any`\>

Library-managed. Do not specify explicitly.

### TPropKey

`TPropKey` *extends* `StringProps`\<`TComponent`\>

Library-managed. Do not specify explicitly.

## Properties

### component

```ts
component: TComponent;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:143](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L143)

The Svelte component that receives the form.

***

### replaceProperty

```ts
replaceProperty: InjectableFormPropKey<ComponentProps<TComponent>, TPropKey>;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:151](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L151)

The name of the prop to fill with the current form. Omit this prop when
you render the prepared component.

The prop must accept forms with any values and errors. Use `TanStackForm`
for a prop that can accept any form.
