---
id: SvelteFormArrayFieldProps
title: SvelteFormArrayFieldProps
---

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:167](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L167)

Props for `ArrayField` on a form, form group or field group.

By default, the field updates when the array structure changes, such as
when you add, remove or move an item.

## Extends

- [`SvelteFormFieldProps`](SvelteFormFieldProps.md)\<`TFieldData`, `TFieldName`, `TFieldValue`, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `TFieldComponents`, `TSubmitMeta`\>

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

`TFormError` *extends* `ScopedErrorTypes`

Library-managed. Do not specify explicitly.

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Properties

### children

```ts
children: Snippet<[TanStackFieldApi<TFieldValue, FallbackToValidationIssue<
  | TInheritedFieldError
| ExtractValidatorSelfError<NoInfer<TFieldValidators>, FieldValidators<any, any, any, any>>>, FormApi<TFormData, TFormError, TSubmitMeta>, TFieldComponents>]>;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:139](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L139)

#### Inherited from

[`SvelteFormFieldProps`](SvelteFormFieldProps.md).[`children`](SvelteFormFieldProps.md#children)

***

### subscribeToMeta?

```ts
optional subscribeToMeta?: boolean;
```

Defined in: [packages/svelte-form/src/SvelteForm/Components.public.ts:203](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/Components.public.ts#L203)

Whether `ArrayField` tracks changes to the array field's meta as well
as changes to the array structure.

Enable this when the snippet displays `field.errors` or reads flags
such as `field.meta.isBlurred`. This does not subscribe to every
change in an item's value.

#### Default

```ts
false
```
