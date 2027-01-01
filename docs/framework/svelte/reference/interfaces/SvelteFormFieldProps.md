---
id: SvelteFormFieldProps
title: SvelteFormFieldProps
---

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:87](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L87)

## Extends

- `FieldApiOptions`\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\>

## Extended by

- [`SvelteFormArrayFieldProps`](SvelteFormArrayFieldProps.md)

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

`TFieldComponents` *extends* [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: Snippet<[InferredFieldApi<TFieldValue, FallbackToValidationIssue<
  | TInheritedFieldError
| ExtractValidatorSelfError<NoInfer<TFieldValidators>, FieldValidators<any, any, any, any>>>, FormApi<TFormData, TFormError, TSubmitMeta>, TFieldComponents>]>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:112](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L112)
