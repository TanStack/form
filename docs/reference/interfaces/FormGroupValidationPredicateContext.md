---
id: FormGroupValidationPredicateContext
title: FormGroupValidationPredicateContext
---

Defined in: [pipeline/validation/validation.public.ts:358](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L358)

Current form group state available to validator conditions and delay callbacks.

## Extends

- `BaseValidationPredicateContext`\<`any`, `TGroupValue`, `"group"`, `TSubmitMeta`\>

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### fieldApi?

```ts
optional fieldApi?: UnknownFieldApi<unknown, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:370](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L370)

The field that triggered validation, when available.

***

### formApi

```ts
formApi: FormApi<any, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:328](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L328)

The owning form, including its complete values and state.

#### Inherited from

```ts
BaseValidationPredicateContext.formApi
```

***

### groupApi

```ts
groupApi: FormGroupApi<TGroupValue, any, FormApi<any, any, TSubmitMeta>>;
```

Defined in: [pipeline/validation/validation.public.ts:368](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L368)

The form group whose value is being validated.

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
scope: "group";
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
value: TGroupValue;
```

Defined in: [pipeline/validation/validation.public.ts:330](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L330)

The current value in this validator's scope when the callback is evaluated.

#### Inherited from

```ts
BaseValidationPredicateContext.value
```
