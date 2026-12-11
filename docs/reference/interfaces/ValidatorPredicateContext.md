---
id: ValidatorPredicateContext
title: ValidatorPredicateContext
---

Defined in: [pipeline/validation/formValidators.public.ts:243](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L243)

Current form state passed to `when` and `skipOnSubmit` callbacks.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### fieldApi?

```ts
optional fieldApi?: UnknownFieldApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/formValidators.public.ts:260](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L260)

The field that triggered validation. `undefined` when no field triggered
the run.

***

### formApi

```ts
formApi: FormApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/formValidators.public.ts:255](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L255)

The owning form calling this function.

***

### meta?

```ts
optional meta?: TSubmitMeta;
```

Defined in: [pipeline/validation/formValidators.public.ts:248](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L248)

***

### scope

```ts
scope: "form";
```

Defined in: [pipeline/validation/formValidators.public.ts:253](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L253)

Identifies a form validator in predicates shared with field or form group
validators. Remains `'form'` when a field change or blur triggers validation.

***

### value

```ts
value: TValue;
```

Defined in: [pipeline/validation/formValidators.public.ts:264](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L264)

The current value when the condition is evaluated.
