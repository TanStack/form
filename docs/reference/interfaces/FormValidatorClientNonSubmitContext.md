---
id: FormValidatorClientNonSubmitContext
title: FormValidatorClientNonSubmitContext
---

Defined in: [pipeline/validation/formValidators.public.ts:179](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L179)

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

Defined in: [pipeline/validation/formValidators.public.ts:78](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L78)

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

Defined in: [pipeline/validation/formValidators.public.ts:106](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L106)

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

Defined in: [pipeline/validation/formValidators.public.ts:184](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L184)

***

### formApi

```ts
formApi: FormApi<TFormData, any, TSubmitMeta>;
```

Defined in: [pipeline/validation/formValidators.public.ts:158](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L158)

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

Defined in: [pipeline/validation/formValidators.public.ts:185](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L185)

***

### parseWithSchema

```ts
parseWithSchema: ParseWithSchema<TFormData, ValidationErrorMapHelper<TFormData>>;
```

Defined in: [validation/results/standardSchema.public.ts:138](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L138)

Parses the context value or a supplied replacement without changing form
values. Return the failure's `errors` to report them. Successful output
stays local unless a validator returns it with `createOutput`.
Throws for promise-like schema results; use `parseWithSchemaAsync` instead.

#### Inherited from

```ts
BaseFormValidatorClientContext.parseWithSchema
```

***

### parseWithSchemaAsync

```ts
parseWithSchemaAsync: ParseWithSchemaAsync<TFormData, ValidationErrorMapHelper<TFormData>>;
```

Defined in: [validation/results/standardSchema.public.ts:140](https://github.com/TanStack/form/blob/main/packages/form-core/src/validation/results/standardSchema.public.ts#L140)

Parses with synchronous or asynchronous schemas and always returns a promise.

#### Inherited from

```ts
BaseFormValidatorClientContext.parseWithSchemaAsync
```

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [pipeline/validation/formValidators.public.ts:163](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L163)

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

Defined in: [pipeline/validation/formValidators.public.ts:168](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L168)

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

Defined in: [pipeline/validation/formValidators.public.ts:156](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L156)

The complete form values being validated in this run.

#### Inherited from

```ts
BaseFormValidatorClientContext.value
```
