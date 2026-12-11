---
id: FormGroupValidator
title: FormGroupValidator
---

Defined in: [pipeline/validation/validation.public.ts:699](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L699)

Configures validation of a form group's value.

## Extends

- [`Validator`](Validator.md)\<`TGroupValue`, 
  \| [`FormGroupValidatorFn`](../type-aliases/FormGroupValidatorFn.md)\<`TGroupValue`, `TSubmitMeta`\>
  \| [`StandardSchemaV1`](../type-aliases/StandardSchemaV1.md)\<`TGroupValue`, `any`\>, `TGroupValue`, [`ConfigurableValidationTrigger`](../type-aliases/ConfigurableValidationTrigger.md), `"group"`, `TSubmitMeta`\>

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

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

### fieldErrorTarget?

```ts
optional fieldErrorTarget?: FieldErrorTarget;
```

Defined in: [pipeline/validation/validation.public.ts:724](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L724)

Selects where returned field errors are reported, including Standard
Schema issues and entries in group-relative error maps.

- `'field'`: Report field errors on their fields.
- `'field-and-self'`: Report field errors on their fields and the group.
- `'self'`: Report field errors only on the group.

Group errors remain on the group. When field errors are included on the
group, they follow its existing errors in field-entry order.

#### Default

```ts
'field'
```

***

### run

```ts
run: 
  | FormGroupValidatorFn<TGroupValue, TSubmitMeta>
| StandardSchemaV1<TGroupValue, any>;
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
| ValidationPredicateFn<TGroupValue, TGroupValue, "group", TSubmitMeta>;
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
| ValidationDebounceFn<TGroupValue, TGroupValue, "group", TSubmitMeta>;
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
  | ValidationTriggerConfig<TGroupValue, TGroupValue, "change", "group", TSubmitMeta>
  | ValidationTriggerConfig<TGroupValue, TGroupValue, "blur", "group", TSubmitMeta>
  | ValidationTriggerConfig<TGroupValue, TGroupValue, "mount", "group", TSubmitMeta>)[];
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
