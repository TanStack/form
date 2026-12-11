---
id: FormValidatorServerContext
title: FormValidatorServerContext
---

Defined in: [pipeline/validation/formValidators.public.ts:115](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L115)

Form values and result helpers passed to a validator during server validation.

## Extends

- `BaseFormValidatorContext`\<`TFormData`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TEvents

`TEvents` *extends* [`ServerSideEvents`](../type-aliases/ServerSideEvents.md)

Library-managed. Do not specify explicitly.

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
BaseFormValidatorContext.createErrorMap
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
BaseFormValidatorContext.createOutput
```

***

### event

```ts
event: TEvents;
```

Defined in: [pipeline/validation/formValidators.public.ts:126](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L126)

The event that caused this validation run.

- `'server'`: Form values are being validated on the server.

***

### meta?

```ts
optional meta?: undefined;
```

Defined in: [pipeline/validation/formValidators.public.ts:127](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L127)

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
BaseFormValidatorContext.parseWithSchema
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
BaseFormValidatorContext.parseWithSchemaAsync
```

***

### value

```ts
value: TFormData;
```

Defined in: [pipeline/validation/formValidators.public.ts:120](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L120)

The complete form values decoded from `FormData` for server validation.
