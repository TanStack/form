---
id: ValidationErrorMapHelper
title: ValidationErrorMapHelper
---

Defined in: [validation/results/results.public.ts:64](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/results.public.ts#L64)

## Extends

- `Required`\<[`ValidationErrorMap`](ValidationErrorMap.md)\<`TFormData`, [`ValidationFailureItem`](../type-aliases/ValidationFailureItem.md)[], [`ValidationFailureItem`](../type-aliases/ValidationFailureItem.md)[]\>\>

## Type Parameters

### TFormData

`TFormData`

## Properties

### addFieldError

```ts
addFieldError: (name, error) => void;
```

Defined in: [validation/results/results.public.ts:72](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/results.public.ts#L72)

#### Parameters

##### name

[`DeepKeys`](../type-aliases/DeepKeys.md)\<`TFormData`\>

##### error

[`ValidationFailure`](../type-aliases/ValidationFailure.md)

#### Returns

`void`

***

### addFormError

```ts
addFormError: (error) => void;
```

Defined in: [validation/results/results.public.ts:71](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/results.public.ts#L71)

#### Parameters

##### error

[`ValidationFailure`](../type-aliases/ValidationFailure.md)

#### Returns

`void`

***

### fields

```ts
fields: ValidationFieldMap<TFormData, TFieldError>;
```

Defined in: [validation/results/results.public.ts:61](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/results.public.ts#L61)

#### Inherited from

```ts
Required.fields
```

***

### form

```ts
form: ValidationFailureItem[];
```

Defined in: [validation/results/results.public.ts:60](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/results.public.ts#L60)

#### Inherited from

```ts
Required.form
```
