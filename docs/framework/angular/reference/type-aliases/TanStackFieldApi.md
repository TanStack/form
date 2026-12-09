---
id: TanStackFieldApi
title: TanStackFieldApi
---

```ts
type TanStackFieldApi<TFormData, TFieldName, TFieldValue, TFieldValidators, TFormError> = FieldApi<TFieldName, TFieldValue, ToFieldError<TFieldValidators, never, TFormError>, TFormData, TFormError>;
```

Defined in: [tanstack-field.ts:100](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L100)

## Type Parameters

### TFormData

`TFormData`

### TFieldName

`TFieldName` *extends* `DeepKeys`\<`TFormData`\>

### TFieldValue

`TFieldValue` *extends* `DeepValue`\<`TFormData`, `TFieldName`\>

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFormData`, `TFieldName`, `TFieldValue`\>

### TFormError

`TFormError` *extends* `ScopedErrorTypes`
