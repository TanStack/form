---
id: SvelteFormFieldProps
title: SvelteFormFieldProps
---

Defined in: [packages/svelte-form/src/Components.public.ts:106](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L106)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: Snippet<[TanStackFieldApi<TFieldValue, FallbackToValidationIssue<
  | TInheritedFieldError
| ExtractValidatorSelfError<NoInfer<TFieldValidators>, FieldValidators<any, any, any, any>>>, FormApi<TFormData, TFormError, TSubmitMeta>, TFieldComponents>]>;
```

Defined in: [packages/svelte-form/src/Components.public.ts:131](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/Components.public.ts#L131)
