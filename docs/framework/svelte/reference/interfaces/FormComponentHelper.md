---
id: FormComponentHelper
title: FormComponentHelper
---

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:159](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L159)

Prepares Svelte components to receive the current form as a prop.

Use `getFormHookHelpers().formComponent` to access this helper.

## Methods

### create()

```ts
create<TComponent, TPropKey>(options): FormComponentRegistration<TComponent, TPropKey>;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:196](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L196)

Returns a component that passes the current form to the prop named by
`replaceProperty`. You supply the remaining props when you render it.

The prop must accept forms with any values and errors, as `TanStackForm`
does. If it requires specific form or field components, register them
in the same `createFormHook` call.

#### Type Parameters

##### TComponent

`TComponent` *extends* `Component`\<`any`, \{
\}, `string`\>

Library-managed. Do not specify explicitly.

##### TPropKey

`TPropKey` *extends* `string` = `FormPropKeys`\<`ComponentProps`\<`TComponent`\>\>

Library-managed. Do not specify explicitly.

#### Parameters

##### options

[`CreateFormComponentOptions`](CreateFormComponentOptions.md)\<`TComponent`, `TPropKey`\>

#### Returns

[`FormComponentRegistration`](FormComponentRegistration.md)\<`TComponent`, `TPropKey`\>

#### Remarks

**Important:** Register the result in `formComponents` and render it
through the form API, or render it inside a registered form component.
The nearest registered form component provides the form. Rendering
without that context throws.

#### Example

```svelte
<script lang="ts">
  // ResetButton takes { form: TanStackForm, label: string }.
  const { formComponent } = getFormHookHelpers()
  const Reset = formComponent.create({
    component: ResetButton,
    replaceProperty: 'form',
  })

  // Make Reset available on each form created by this hook.
  const { createAppForm } = createFormHook({ formComponents: { Reset } })
  const form = createAppForm(() => ({ defaultValues: { name: '' } }))
</script>

<!-- Reset gets the form automatically. -->
<form.Reset label="Reset" />
```
