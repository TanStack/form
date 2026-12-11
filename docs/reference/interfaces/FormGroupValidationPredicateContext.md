---
id: FormGroupValidationPredicateContext
title: FormGroupValidationPredicateContext
---

Defined in: [pipeline/validation/validation.public.ts:365](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L365)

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

Defined in: [pipeline/validation/validation.public.ts:377](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L377)

The field that triggered validation, when available.

***

### formApi

```ts
formApi: FormApi<any, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:335](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L335)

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

Defined in: [pipeline/validation/validation.public.ts:375](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L375)

The form group whose value is being validated.

***

### meta?

```ts
optional meta?: TSubmitMeta;
```

Defined in: [pipeline/validation/validation.public.ts:338](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L338)

#### Inherited from

```ts
BaseValidationPredicateContext.meta
```

***

### scope

```ts
scope: "group";
```

Defined in: [pipeline/validation/validation.public.ts:333](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L333)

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

Defined in: [pipeline/validation/validation.public.ts:337](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L337)

The current value in this validator's scope when the callback is evaluated.

#### Inherited from

```ts
BaseValidationPredicateContext.value
```
