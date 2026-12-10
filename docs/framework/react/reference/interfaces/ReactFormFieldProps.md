---
id: ReactFormFieldProps
title: ReactFormFieldProps
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:116](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L116)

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

`TFieldComponents` *extends* [`ReactComponentTree`](../type-aliases/ReactComponentTree.md)

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (fieldApi) => ReactNode;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:141](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L141)

#### Parameters

##### fieldApi

[`TanStackFieldApi`](../type-aliases/TanStackFieldApi.md)\<`TFieldValue`, `NoInfer`\<`ToFieldError`\<`TFieldValidators`, `TInheritedFieldError`\>\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`ReactNode`
