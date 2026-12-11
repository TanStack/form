---
id: FieldValidator
title: FieldValidator
---

Defined in: [pipeline/validation/validation.public.ts:821](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L821)

Configures validation of a field's value, optionally reacting to related fields.

## Extends

- [`Validator`](Validator.md)\<`TFormData`, 
  \| [`FieldValidatorFn`](../type-aliases/FieldValidatorFn.md)\<`TFormData`, `TFieldValue`, `TSubmitMeta`\>
  \| [`StandardSchemaV1`](../type-aliases/StandardSchemaV1.md)\<`TFieldValue`, `any`\>, `TFieldValue`, [`ConfigurableValidationTrigger`](../type-aliases/ConfigurableValidationTrigger.md), `"field"`, `TSubmitMeta`\>

## Type Parameters

### TFieldData

`TFieldData`

Library-managed. Do not specify explicitly.

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TFormData

`TFormData`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### bailIfInvalid?

```ts
optional bailIfInvalid?: boolean;
```

Defined in: [pipeline/validation/validation.public.ts:44](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L44)

If `true`, skips this and subsequent validators when earlier validation has failed.

If `false`, earlier failures do not prevent this validator from running.

#### Default

```ts
false
```

#### Inherited from

[`Validator`](Validator.md).[`bailIfInvalid`](Validator.md#bailifinvalid)

***

### run

```ts
run: 
  | FieldValidatorFn<TFormData, TFieldValue, TSubmitMeta>
| StandardSchemaV1<TFieldValue, any>;
```

Defined in: [pipeline/validation/validation.public.ts:36](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L36)

The function or Standard Schema that validates the value in this validator's scope.

#### Inherited from

[`Validator`](Validator.md).[`run`](Validator.md#run)

***

### skipOnSubmit?

```ts
optional skipOnSubmit?: 
  | boolean
| ValidationPredicateFn<TFormData, TFieldValue, "field", TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:72](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L72)

Whether this validator runs during a submission attempt, independently of `triggers`.

Pass a boolean to enable or disable it, or pass a function that returns
`true` to skip it for the current attempt.

#### Default

```ts
false
```

#### Inherited from

[`Validator`](Validator.md).[`skipOnSubmit`](Validator.md#skiponsubmit)

***

### triggerDebounceMs?

```ts
optional triggerDebounceMs?: 
  | number
| ValidationDebounceFn<TFormData, TFieldValue, "field", TSubmitMeta>;
```

Defined in: [pipeline/validation/validation.public.ts:84](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L84)

The delay in milliseconds before validation runs for change or blur events.

Pass a number for a fixed delay, or pass a function that returns the delay
for the current event. Repeated events restart the delay.
Submission validation runs immediately.

#### Default

```ts
0
```

#### Inherited from

[`Validator`](Validator.md).[`triggerDebounceMs`](Validator.md#triggerdebouncems)

***

### triggers?

```ts
optional triggers?: (
  | "change"
  | "blur"
  | "mount"
  | ValidationTriggerConfig<TFormData, TFieldValue, "change", "field", TSubmitMeta>
  | ValidationTriggerConfig<TFormData, TFieldValue, "blur", "field", TSubmitMeta>
  | ValidationTriggerConfig<TFormData, TFieldValue, "mount", "field", TSubmitMeta>)[];
```

Defined in: [pipeline/validation/validation.public.ts:94](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L94)

Mount, change, and blur events that can run this validator, optionally with conditions.

Omitting this or passing an empty array disables mount, change, and blur
validation. Configure submission separately with `skipOnSubmit`.

#### Default

```ts
[]
```

#### Inherited from

[`Validator`](Validator.md).[`triggers`](Validator.md#triggers)

***

### watchFields?

```ts
optional watchFields?: DeepKeys<TFieldData>[];
```

Defined in: [pipeline/validation/validation.public.ts:841](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L841)

Other field paths whose change or blur events can run this validator.

Events must still match an enabled entry in `triggers`. The validator
receives its own field's value, even when a watched field caused the event.
