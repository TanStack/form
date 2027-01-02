---
id: ReactFormFieldProps
title: ReactFormFieldProps
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:170](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L170)

## Extends

- `FieldApiOptions`\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\>

## Extended by

- [`ReactFormArrayFieldProps`](ReactFormArrayFieldProps.md)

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

`TFieldComponents` *extends* `FieldComponentTree`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (fieldApi) => ReactNode;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:195](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L195)

#### Parameters

##### fieldApi

[`InferredFieldApi`](../type-aliases/InferredFieldApi.md)\<`TFieldValue`, `NoInfer`\<`ToFieldError`\<`TFieldValidators`, `TInheritedFieldError`\>\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`ReactNode`
