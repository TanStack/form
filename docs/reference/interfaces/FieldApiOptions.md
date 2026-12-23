---
id: FieldApiOptions
title: FieldApiOptions
---

Defined in: [FieldApi/FieldApi.public.ts:214](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L214)

## Type Parameters

### TFieldData

`TFieldData`

### TFieldName

`TFieldName`

### TFieldValue

`TFieldValue`

### TFieldValidators

`TFieldValidators` *extends* [`FieldValidators`](../type-aliases/FieldValidators.md)\<`TFieldData`, `TFieldValue`, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

### TInheritedFieldError

`TInheritedFieldError`

### TFormData

`TFormData`

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### errorBoundary?

```ts
optional errorBoundary?: boolean;
```

Defined in: [FieldApi/FieldApi.public.ts:234](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L234)

Route descendant field errors from form and form group validators to this field.

***

### errorVisibility?

```ts
optional errorVisibility?: ErrorVisibilityFn<TFormData>;
```

Defined in: [FieldApi/FieldApi.public.ts:230](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L230)

***

### listeners?

```ts
optional listeners?: FieldListeners<TFieldData, TFieldValue, NoInfer<FallbackToValidationIssue<
  | TInheritedFieldError
| ExtractValidatorSelfError<TFieldValidators, FieldValidators<any, any, any, any>>>>, TFormData, TFormError, NoInfer<TSubmitMeta>>;
```

Defined in: [FieldApi/FieldApi.public.ts:236](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L236)

***

### name

```ts
name: TFieldName;
```

Defined in: [FieldApi/FieldApi.public.ts:229](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L229)

***

### validators?

```ts
optional validators?: TFieldValidators;
```

Defined in: [FieldApi/FieldApi.public.ts:235](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L235)
