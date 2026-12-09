---
id: ValidatorPredicateContext
title: ValidatorPredicateContext
---

Defined in: [pipeline/validation/formValidators.public.ts:231](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L231)

Current form state passed to `when` and `skipOnSubmit` callbacks.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValue

`TValue`

Library-managed. Do not specify explicitly.

## Properties

### fieldApi?

```ts
optional fieldApi?: UnknownFieldApi<TFormData>;
```

Defined in: [pipeline/validation/formValidators.public.ts:243](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L243)

The field that triggered validation. `undefined` when no field triggered
the run.

***

### formApi

```ts
formApi: FormApi<TFormData, any>;
```

Defined in: [pipeline/validation/formValidators.public.ts:238](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L238)

The owning form calling this function.

***

### scope

```ts
scope: "form";
```

Defined in: [pipeline/validation/formValidators.public.ts:236](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L236)

Identifies a form validator in predicates shared with field or form group
validators. Remains `'form'` when a field change or blur triggers validation.

***

### value

```ts
value: TValue;
```

Defined in: [pipeline/validation/formValidators.public.ts:247](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L247)

The current value when the condition is evaluated.
