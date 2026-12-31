---
id: ReactFormArrayFieldProps
title: ReactFormArrayFieldProps
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:199](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L199)

## Extends

- [`ReactFormFieldProps`](ReactFormFieldProps.md)\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `TFieldComponents`, `TSubmitMeta`\>

## Type Parameters

### TFieldData

`TFieldData`

### TFieldName

`TFieldName`

### TFieldValue

`TFieldValue`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFieldData`, `TFieldValue`, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

### TInheritedFieldError

`TInheritedFieldError`

### TFormData

`TFormData`

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

### TFieldComponents

`TFieldComponents` *extends* [`ReactComponentTree`](../type-aliases/ReactComponentTree.md)

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (fieldApi) => ReactNode;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:189](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L189)

#### Parameters

##### fieldApi

[`TanStackFieldApi`](../type-aliases/TanStackFieldApi.md)\<`TFieldValue`, `NoInfer`\<`FallbackToValidationIssue`\<
  \| `TInheritedFieldError`
  \| `ExtractValidatorSelfError`\<`TFieldValidators`, `FieldValidators`\<`any`, `any`, `any`, `any`\>\>\>\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`ReactNode`

#### Inherited from

[`ReactFormFieldProps`](ReactFormFieldProps.md).[`children`](ReactFormFieldProps.md#children)

***

### subscribeToMeta?

```ts
optional subscribeToMeta?: boolean;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:234](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L234)

Whether `ArrayField` also re-renders when the array field's meta changes.

- Set to `true` when the render callback reads `field.meta`, including
  validation errors and flags from subfields.
- This option does not subscribe to every change in individual item values.

#### Default

```ts
false
```
