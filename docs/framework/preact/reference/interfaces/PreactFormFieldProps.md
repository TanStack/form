---
id: PreactFormFieldProps
title: PreactFormFieldProps
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:118](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L118)

## Extends

- `FieldApiOptions`\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\>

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

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (fieldApi) => ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:143](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L143)

#### Parameters

##### fieldApi

[`TanStackFieldApi`](../type-aliases/TanStackFieldApi.md)\<`TFieldValue`, `ToFieldError`\<`NoInfer`\<`TFieldValidators`\>, `TInheritedFieldError`\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`ComponentChildren`
