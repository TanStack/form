---
id: FormValidatorClientNonSubmitContext
title: FormValidatorClientNonSubmitContext
---

Defined in: [pipeline/validation/formValidators.public.ts:191](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L191)

## Extends

- `BaseFormValidatorClientContext`\<`TFormData`, `TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

### TEvents

`TEvents` *extends* [`ClientSideEvents`](../type-aliases/ClientSideEvents.md)

### TSubmitMeta

`TSubmitMeta`

## Properties

### createErrorMap

```ts
createErrorMap: CreateErrorMapFn<TFormData>;
```

Defined in: [pipeline/validation/formValidators.public.ts:71](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L71)

Builds a mutable error map for the form and its field paths from optional
initial errors. Return the created map to report its errors.

Returning an empty error map is considered successful validation.

#### Example

```ts
formOptions({
  defaultValues: { name: '', email: '' },
  validators: [
    {
      run: ({ createErrorMap, value }) => {
        // Return a map directly.
        if (value.name.trim().length > 0) return;
        return createErrorMap({
          form: 'Please check your details',
          fields: { name: 'Name is required' },
        });
      },
    },
    {
      run: ({ createErrorMap, value }) => {
        // Collect errors before returning the map.
        const errors = createErrorMap()

        if (value.name.trim().length === 0) {
          errors.fields.name = 'Name is required'
        }
        if (value.email.trim().length === 0) {
          errors.fields.email = 'Email is required'
        }

        return errors
      },
    },
  ],
})
```

#### Inherited from

```ts
BaseFormValidatorClientContext.createErrorMap
```

***

### createOutput

```ts
createOutput: CreateOutputFn;
```

Defined in: [pipeline/validation/formValidators.public.ts:118](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L118)

Use this to return custom data when validation succeeds. The data is
available in `validatorOutputs` during submission or server validation.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      run: ({ createOutput, value }) => {
        return createOutput({ displayName: value.name.trim() })
      },
    },
    {
      // Schemas pass their output data by default.
      run: mySchema
    }
  ],
  onSubmit: ({ validatorOutputs }) => {
    // Outputs follow the same order as the validators array.
    const [customData, schemaOutput] = validatorOutputs
    console.log(customData.displayName)
  },
})
```

#### Inherited from

```ts
BaseFormValidatorClientContext.createOutput
```

***

### event

```ts
event: TEvents;
```

Defined in: [pipeline/validation/formValidators.public.ts:196](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L196)

***

### formApi

```ts
formApi: FormApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/formValidators.public.ts:170](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L170)

The form instance that owns this validator.

#### Inherited from

```ts
BaseFormValidatorClientContext.formApi
```

***

### meta?

```ts
optional meta?: undefined;
```

Defined in: [pipeline/validation/formValidators.public.ts:197](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L197)

***

### parseIssues

```ts
parseIssues: ParseIssuesFn<TFormData>;
```

Defined in: [pipeline/validation/formValidators.public.ts:90](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L90)

Converts Standard Schema issues into a mutable error map to return from
this validator.

By default, issues with field paths are grouped in `fields`, and issues
without a field path go in `form`. The validator's `fieldErrorTarget`
option can report field issues in both places or only in `form`.

#### Example

```ts
run: ({ value, parseIssues }) => {
  const result = schema.safeParse(value)
  if (!result.success) {
    return parseIssues(result.error.issues)
  }
}
```

#### Inherited from

```ts
BaseFormValidatorClientContext.parseIssues
```

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [pipeline/validation/formValidators.public.ts:175](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L175)

Aborted when this validation run is cancelled. Pass it to asynchronous work
such as `fetch` to cancel that work too.

#### Inherited from

```ts
BaseFormValidatorClientContext.signal
```

***

### triggerFieldApi?

```ts
optional triggerFieldApi?: UnknownFieldApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/formValidators.public.ts:180](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L180)

The field whose change or blur triggered validation. `undefined` when no
field triggered the run.

#### Inherited from

```ts
BaseFormValidatorClientContext.triggerFieldApi
```

***

### value

```ts
value: TFormData;
```

Defined in: [pipeline/validation/formValidators.public.ts:168](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L168)

The complete form values being validated in this run.

#### Inherited from

```ts
BaseFormValidatorClientContext.value
```
