---
id: SolidFormFieldProps
title: SolidFormFieldProps
---

Defined in: [packages/solid-form/src/Components.public.ts:96](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L96)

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

Defined in: [packages/solid-form/src/Components.public.ts:121](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L121)

#### Parameters

##### fieldApi

[`TanStackFieldApi`](../type-aliases/TanStackFieldApi.md)\<`TFieldValue`, `ToFieldError`\<`NoInfer`\<`TFieldValidators`\>, `TInheritedFieldError`\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`Element`
