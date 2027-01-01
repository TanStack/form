---
id: SolidFormFieldProps
title: SolidFormFieldProps
---

Defined in: [packages/solid-form/src/Components.public.ts:94](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L94)

## Extends

- `FieldApiOptions`\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\>

## Extended by

- [`SolidFormArrayFieldProps`](SolidFormArrayFieldProps.md)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (fieldApi) => Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:119](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L119)

#### Parameters

##### fieldApi

[`InferredFieldApi`](../type-aliases/InferredFieldApi.md)\<`TFieldValue`, `ToFieldError`\<`NoInfer`\<`TFieldValidators`\>, `TInheritedFieldError`\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`Element`
