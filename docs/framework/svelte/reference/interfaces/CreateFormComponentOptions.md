---
id: CreateFormComponentOptions
title: CreateFormComponentOptions
---

Defined in: [packages/svelte-form/src/AppForm/formComponent.public.ts:153](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/formComponent.public.ts#L153)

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

Defined in: [packages/svelte-form/src/AppForm/formComponent.public.ts:158](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/formComponent.public.ts#L158)

The Svelte component that receives the form.

***

### replaceProperty

```ts
replaceProperty: InjectableFormPropKey<ComponentProps<TComponent>, TPropKey>;
```

Defined in: [packages/svelte-form/src/AppForm/formComponent.public.ts:166](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/formComponent.public.ts#L166)

The name of the prop to fill with the current form. Omit this prop when
you render the prepared component.

The prop must accept forms with any values and errors. Use `SvelteForm`
for a prop that can accept any form.
