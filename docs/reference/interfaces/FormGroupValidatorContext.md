---
id: FormGroupValidatorContext
title: FormGroupValidatorContext
---

Defined in: [pipeline/validation/validation.public.ts:513](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L513)

Values and helpers passed to a form group validation function.

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

## Properties

### createErrorMap

```ts
createErrorMap: CreateErrorMapFn<TGroupValue>;
```

Defined in: [pipeline/validation/validation.public.ts:527](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L527)

Builds a mutable error map from optional group errors and errors at group-relative field paths.

***

### createOutput

```ts
createOutput: CreateOutputFn;
```

Defined in: [pipeline/validation/validation.public.ts:531](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L531)

Creates a successful result to return data in this validator's `validatorOutputs` entry.

***

### event

```ts
event: "mount" | ValidationTrigger;
```

Defined in: [pipeline/validation/validation.public.ts:515](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L515)

The event that caused this validation run.

***

### formApi

```ts
formApi: FormApi<any, any>;
```

Defined in: [pipeline/validation/validation.public.ts:519](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L519)

The owning form, including values outside this group.

***

### groupApi

```ts
groupApi: FormGroupApi<any, any, TGroupValue, any, any>;
```

Defined in: [pipeline/validation/validation.public.ts:521](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L521)

The group whose value is being validated.

***

### parseIssues

```ts
parseIssues: ParseIssuesFn<TGroupValue>;
```

Defined in: [pipeline/validation/validation.public.ts:529](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L529)

Converts Standard Schema issues into a mutable error map using the group's values and field paths.

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [pipeline/validation/validation.public.ts:517](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L517)

Aborted when this run is cancelled. Pass it to asynchronous work such as `fetch`.

***

### triggerFieldApi?

```ts
optional triggerFieldApi?: UnknownFieldApi;
```

Defined in: [pipeline/validation/validation.public.ts:523](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L523)

The field that caused validation, when available.

***

### value

```ts
value: TGroupValue;
```

Defined in: [pipeline/validation/validation.public.ts:525](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L525)

The group's current value, without the surrounding form values.
