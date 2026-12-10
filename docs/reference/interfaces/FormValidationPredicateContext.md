---
id: FormValidationPredicateContext
title: FormValidationPredicateContext
---

Defined in: [pipeline/validation/validation.public.ts:339](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L339)

Current form state available to validator conditions and delay callbacks.

## Extends

- `BaseValidationPredicateContext`\<`TFormData`, `TFormData`, `"form"`, `TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### fieldApi?

```ts
optional fieldApi?: UnknownFieldApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:350](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L350)

The field that triggered validation, when available.

***

### formApi

```ts
formApi: FormApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:328](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L328)

The owning form, including its complete values and state.

#### Inherited from

```ts
BaseValidationPredicateContext.formApi
```

***

### groupApi?

```ts
optional groupApi?: undefined;
```

Defined in: [pipeline/validation/validation.public.ts:348](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L348)

***

### meta?

```ts
optional meta?: TSubmitMeta;
```

Defined in: [pipeline/validation/validation.public.ts:331](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L331)

#### Inherited from

```ts
BaseValidationPredicateContext.meta
```

***

### scope

```ts
scope: "form";
```

Defined in: [pipeline/validation/validation.public.ts:326](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L326)

Identifies whether `value` belongs to a form, form group, or field.

#### Inherited from

```ts
BaseValidationPredicateContext.scope
```

***

### value

```ts
value: TFormData;
```

Defined in: [pipeline/validation/validation.public.ts:330](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L330)

The current value in this validator's scope when the callback is evaluated.

#### Inherited from

```ts
BaseValidationPredicateContext.value
```
