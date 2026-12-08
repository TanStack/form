---
id: FormValidatorContext
title: FormValidatorContext
---

Defined in: [pipeline/validation/validation.public.ts:455](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L455)

Values and helpers passed to a form validation function.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

## Properties

### createErrorMap

```ts
createErrorMap: CreateErrorMapFn<TFormData>;
```

Defined in: [pipeline/validation/validation.public.ts:467](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L467)

Builds a mutable error map from optional form and field errors.

***

### createOutput

```ts
createOutput: CreateOutputFn;
```

Defined in: [pipeline/validation/validation.public.ts:471](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L471)

Creates a successful result to return data in this validator's `validatorOutputs` entry.

***

### event

```ts
event: 
  | "server"
  | "mount"
  | ValidationTrigger;
```

Defined in: [pipeline/validation/validation.public.ts:457](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L457)

The event that caused this validation run.

***

### formApi

```ts
formApi: FormApi<TFormData, any> | undefined;
```

Defined in: [pipeline/validation/validation.public.ts:461](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L461)

The owning form on the client. `undefined` during server validation.

***

### parseIssues

```ts
parseIssues: ParseIssuesFn<TFormData>;
```

Defined in: [pipeline/validation/validation.public.ts:469](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L469)

Converts Standard Schema issues into a mutable error map using the form values.

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [pipeline/validation/validation.public.ts:459](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L459)

Aborted when this run is cancelled. Pass it to asynchronous work such as `fetch`.

***

### triggerFieldApi?

```ts
optional triggerFieldApi?: UnknownFieldApi<TFormData>;
```

Defined in: [pipeline/validation/validation.public.ts:463](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L463)

The field that caused validation, when available.

***

### value

```ts
value: TFormData;
```

Defined in: [pipeline/validation/validation.public.ts:465](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L465)

The complete form values being validated.
