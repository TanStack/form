---
id: FormHookHelpers
title: FormHookHelpers
---

Defined in: [packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts:21](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L21)

Prepares reusable components for registration with `createFormHook`.

Obtain these helpers from [getFormHookHelpers](../functions/getFormHookHelpers.md).

## Properties

### fieldComponent

```ts
fieldComponent: FieldComponentHelper;
```

Defined in: [packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts:25](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L25)

Prepares components to receive a field prop through `fieldComponents`.

***

### formComponent

```ts
formComponent: FormComponentHelper;
```

Defined in: [packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts:72](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L72)

***

### formContext

```ts
formContext: FormContextHelper;
```

Defined in: [packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts:73](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L73)

***

### formHook

```ts
formHook: object;
```

Defined in: [packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts:46](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts#L46)

Helpers for organizing the components you register with `createFormHook`.
Use `formHook.namespace()` to group components on the form or on a field.

#### namespace()

```ts
namespace<TTree>(tree): ComponentNamespace<TTree>;
```

Groups components under a shared name. The key you use in
`formComponents` or `fieldComponents` becomes the namespace name.
Call `namespace()` at each level to nest groups.

##### Type Parameters

###### TTree

`TTree` *extends* [`ReactComponentTree`](../type-aliases/ReactComponentTree.md)

Library-managed. Do not specify explicitly.

##### Parameters

###### tree

`TTree`

##### Returns

[`ComponentNamespace`](../type-aliases/ComponentNamespace.md)\<`TTree`\>

##### Example

```tsx
const { formHook } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    inputs: formHook.namespace({
      date: formHook.namespace({ Picker, RangePicker }),
    }),
  },
})

// Render <field.inputs.date.RangePicker /> inside a field.
```

#### Example

```tsx
const { formHook } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  formComponents: {
    actions: formHook.namespace({ SubmitButton }),
  },
  fieldComponents: {
    inputs: formHook.namespace({ TextInput }),
  },
})

// Render <form.actions.SubmitButton /> on the form.
// Render <field.inputs.TextInput /> inside a field.
```
