---
id: ValidatorOptions
title: ValidatorOptions
---

```ts
type ValidatorOptions<TFormData, TContextValue, TTrigger, TScope, TSubmitMeta> = Omit<Validator<TFormData, 
  | StandardSchemaV1<any, any>
  | ValidatorFn<any, any>, TContextValue, TTrigger, TScope, TSubmitMeta>, "run" | "triggers"> & object;
```

Defined in: [pipeline/validation/validation.public.ts:113](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L113)

Reusable scheduling and failure-handling options for `createValidator` or `createValidators`.

## Type Declaration

### fieldErrorTarget?

```ts
optional fieldErrorTarget?: TScope extends "field" ? never : FieldErrorTarget;
```

Fields can't target subfields

### triggers?

```ts
optional triggers?: FormValidationTriggerOption<TFormData, TContextValue, TScope, TSubmitMeta>[];
```

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TContextValue

`TContextValue`

Library-managed. Do not specify explicitly.

### TTrigger

`TTrigger` *extends* [`ValidatorTrigger`](ValidatorTrigger.md) = [`ValidatorTrigger`](ValidatorTrigger.md)

Library-managed. Do not specify explicitly.

### TScope

`TScope` *extends* [`ValidatorScope`](ValidatorScope.md) = [`ValidatorScope`](ValidatorScope.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
