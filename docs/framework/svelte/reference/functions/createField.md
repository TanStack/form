---
id: createField
title: createField
---

```ts
function createField<TFieldData, TFieldName, TFieldValue, TFieldValidators, TInheritedFieldError, TFormData, TFormError, TSubmitMeta>(
   options, 
   array?, 
subscribeToMeta?): FieldApi<TFieldValue, ToFieldError<TFieldValidators, TInheritedFieldError>, FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [packages/svelte-form/src/SvelteForm/createField.public.svelte.ts:36](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/createField.public.svelte.ts#L36)

Creates a reactive field API that tracks the field's value and meta.

In array mode, the field tracks structural changes such as adding,
removing or moving items. Enable meta updates to react to changes in
the array field's errors or flags. Neither array setting tracks every
change to individual item values.

## Type Parameters

### TFieldData

`TFieldData`

Library-managed. Do not specify explicitly.

### TFieldName

`TFieldName`

Library-managed. Do not specify explicitly.

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFieldData`, `TFieldValue`, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

Library-managed. Do not specify explicitly.

### TInheritedFieldError

`TInheritedFieldError`

Library-managed. Do not specify explicitly.

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* `ScopedErrorTypes`\<`ValidationIssue`, `ValidationIssue`\>

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Parameters

### options

() => `FieldApiOptions`\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\> & `object`

A function that supplies the form and field options.

### array?

`boolean` = `false`

Set to `true` for array mode. Defaults to `false`.

### subscribeToMeta?

() => `boolean`

A getter that enables meta updates in array
mode when it returns `true`. By default it returns `false`.

## Returns

`FieldApi`\<`TFieldValue`, `ToFieldError`\<`TFieldValidators`, `TInheritedFieldError`\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>\>
