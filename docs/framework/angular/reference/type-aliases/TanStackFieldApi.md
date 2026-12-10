---
id: TanStackFieldApi
title: TanStackFieldApi
---

```ts
type TanStackFieldApi<TFormData, TFieldName, TFieldValue, TFieldValidators, TFormError, TSubmitMeta> = FieldApi<TFieldValue, ToFieldError<TFieldValidators, ExtractSubfieldError<TFormError>>, FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [tanstack-field.ts:105](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L105)

## Type Parameters

### TFormData

`TFormData`

### TFieldName

`TFieldName` *extends* `DeepKeys`\<`TFormData`\>

### TFieldValue

`TFieldValue` *extends* `DeepValue`\<`TFormData`, `TFieldName`\>

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFormData`, `TFieldValue`, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

### TSubmitMeta

`TSubmitMeta` = `undefined`
