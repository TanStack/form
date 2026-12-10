---
id: SolidFormArrayFieldProps
title: SolidFormArrayFieldProps
---

Defined in: [packages/solid-form/src/Components.public.ts:131](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L131)

## Extends

- [`SolidFormFieldProps`](SolidFormFieldProps.md)\<`TFormData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `ExtractSubfieldError`\<`TFormError`\>, `TFormData`, `TFormError`, `Record`\<`never`, `never`\>, `TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

### TFieldName

`TFieldName`

### TFieldValue

`TFieldValue`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFormData`, `TFieldValue`, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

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

[`TanStackFieldApi`](../type-aliases/TanStackFieldApi.md)\<`TFieldValue`, `FallbackToValidationIssue`\<
  \| `ExtractSubfieldError`\<`TFormError`\>
  \| `ExtractValidatorSelfError`\<`NoInfer`\<`TFieldValidators`\>, `FieldValidators`\<`any`, `any`, `any`, `any`\>\>\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `Record`\<`never`, `never`\>\>

#### Returns

`Element`

#### Inherited from

[`SolidFormFieldProps`](SolidFormFieldProps.md).[`children`](SolidFormFieldProps.md#children)
