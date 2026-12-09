---
id: ServerFormValidatorContext
title: ServerFormValidatorContext
---

Defined in: [pipeline/validation/validation.public.ts:479](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L479)

Values and helpers passed to a server form validation function.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

## Properties

### createErrorMap

```ts
createErrorMap: CreateErrorMapFn<TFormData>;
```

Defined in: [pipeline/validation/validation.public.ts:491](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L491)

Builds a mutable error map from optional form and field errors.

***

### createOutput

```ts
createOutput: CreateOutputFn;
```

Defined in: [pipeline/validation/validation.public.ts:495](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L495)

Creates a successful result to return data in this validator's server `validatorOutputs` entry.

***

### event

```ts
event: "server" | ValidationTrigger;
```

Defined in: [pipeline/validation/validation.public.ts:481](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L481)

The validation event. `serverValidate` supplies `'server'`.

***

### formApi

```ts
formApi: FormApi<TFormData, any> | undefined;
```

Defined in: [pipeline/validation/validation.public.ts:485](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L485)

`undefined` during server validation, where no client form instance exists.

***

### parseIssues

```ts
parseIssues: ParseIssuesFn<TFormData>;
```

Defined in: [pipeline/validation/validation.public.ts:493](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L493)

Converts Standard Schema issues into a mutable error map using the server values.

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [pipeline/validation/validation.public.ts:483](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L483)

Aborted when this run is cancelled. Pass it to asynchronous work such as `fetch`.

***

### triggerFieldApi?

```ts
optional triggerFieldApi?: UnknownFieldApi<TFormData>;
```

Defined in: [pipeline/validation/validation.public.ts:487](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L487)

Absent during server validation, which is not triggered by a client field.

***

### value

```ts
value: TFormData;
```

Defined in: [pipeline/validation/validation.public.ts:489](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L489)

The complete form values passed to server validation.
