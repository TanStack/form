---
id: FormComponentHelper
title: FormComponentHelper
---

Defined in: [packages/react-form/src/AppForm/helpers/formComponent.public.ts:202](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/formComponent.public.ts#L202)

Prepares reusable components for registration with `createFormHook`.

Obtain this helper from `getFormHookHelpers().formComponent`.

## Methods

### create()

```ts
create<TComponent, TPropKey>(options): FormComponentRegistration<TComponent, TPropKey>;
```

Defined in: [packages/react-form/src/AppForm/helpers/formComponent.public.ts:234](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/formComponent.public.ts#L234)

Selects the prop that the form supplies when you render a registered component.
The prop must accept any form values and errors, such as `TanStackForm`.

When rendering the component directly, pass the selected prop.

#### Type Parameters

##### TComponent

`TComponent` *extends* `FunctionComponent`\<`any`\>

Library-managed. Do not specify explicitly.

##### TPropKey

`TPropKey` *extends* `string` = `FormPropKeys`\<`GetProps`\<`TComponent`\>\>

Library-managed. Do not specify explicitly.

#### Parameters

##### options

[`CreateFormComponentOptions`](CreateFormComponentOptions.md)\<`TComponent`, `TPropKey`\>

#### Returns

[`FormComponentRegistration`](../type-aliases/FormComponentRegistration.md)\<`TComponent`, `TPropKey`\>

#### Example

```tsx
function ResetButtonComponent({ form }: { form: TanStackForm }) {
  return <button type="button" onClick={() => form.reset()}>Reset</button>
}

const { formComponent } = getFormHookHelpers()

const ResetButton = formComponent.create({
  component: ResetButtonComponent,
  replaceProperty: 'form',
})

const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {
    ResetButton
  },
})
```
