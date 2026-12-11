---
id: FieldValidationPredicateContext
title: FieldValidationPredicateContext
---

Defined in: [pipeline/validation/validation.public.ts:386](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L386)

Current field state available to validator conditions and delay callbacks.

## Extends

- `BaseValidationPredicateContext`\<`TFormData`, `TFieldValue`, `"field"`, `TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### fieldApi

```ts
fieldApi: FieldApi<TFieldValue, any, FormApi<TFormData, any, TSubmitMeta>>;
```

Defined in: [pipeline/validation/validation.public.ts:398](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L398)

The field being validated.

***

### formApi

```ts
formApi: FormApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:335](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L335)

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

Defined in: [pipeline/validation/validation.public.ts:396](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L396)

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
scope: "field";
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
value: TFieldValue;
```

Defined in: [pipeline/validation/validation.public.ts:337](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L337)

The current value in this validator's scope when the callback is evaluated.

#### Inherited from

```ts
BaseValidationPredicateContext.value
```
