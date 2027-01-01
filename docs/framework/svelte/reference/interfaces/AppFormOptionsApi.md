---
id: AppFormOptionsApi
title: AppFormOptionsApi
---

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:156](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L156)

The type of the `appFormOptions` helper returned by `createFormHook`.

Use `TanStackForm<typeof options>` to type a child component's form prop.
It includes the form and field components registered with the hook and
any field components you add in `options`.

## Type Parameters

### TComponents

`TComponents`

Library-managed. Do not specify explicitly.

```ts
AppFormOptionsApi<TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta, TLocalFields>(options): InferredAppFormOptions<TFormData, TValidators, TSubmitReturn, TComponents, TSubmitMeta, TLocalFields>;
```

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:196](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L196)

Defines reusable options for `createAppForm` with inferred form values,
validators, and callback types.

Use `fieldComponents` to add controls alongside those registered with
`createFormHook`. Only forms that use these options get the extra controls.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn` = `OmittedSubmitReturn`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

### TLocalFields

`TLocalFields` *extends* 
  \| [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)
  \| `undefined` = `undefined`

Library-managed. Do not specify explicitly.

## Parameters

### options

[`AppFormOptions`](AppFormOptions.md)\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`, `TLocalFields`\>

## Returns

`InferredAppFormOptions`\<`TFormData`, `TValidators`, `TSubmitReturn`, `TComponents`, `TSubmitMeta`, `TLocalFields`\>

The supplied options object unchanged.

## Example

```svelte
<script module lang="ts">
  // Register a date picker for booking forms.
  export const bookingOptions = appFormOptions({
    defaultValues: { startDate: '' },
    fieldComponents: { DatePicker },
  })
</script>

<script lang="ts">
  // Accept a form created with these options.
  type BookingForm = TanStackForm<typeof bookingOptions>
  let { form }: { form: BookingForm } = $props()
</script>

<!-- Use the date picker in the child component. -->
<form.Field name="startDate">
  {#snippet children(field)}
    <field.DatePicker />
  {/snippet}
</form.Field>
```

## Properties

### looseSchema

```ts
looseSchema: <TSchema, TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta, TLocalFields>(schema, options) => InferredAppFormOptions<InferUnion<TFormData, StandardSchemaInput<TSchema>>, TValidators, TSubmitReturn, TComponents, TSubmitMeta, TLocalFields>;
```

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:324](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L324)

Defines options for `createAppForm` from a Standard Schema's input type.
Default values may omit properties or use `null` or `undefined`.

Fields and callbacks retain these empty states in their value types,
including for nested objects and array items.

The schema supplies the value types without running validation. Add it to
`validators` when it should also validate the form.

#### Type Parameters

##### TSchema

`TSchema` *extends* `StandardSchemaV1`\<`any`, `any`\>

Library-managed. Do not specify explicitly.

##### TFormData

`TFormData` *extends* `any`

Library-managed. Do not specify explicitly.

##### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

##### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

##### TSubmitReturn

`TSubmitReturn` = `OmittedSubmitReturn`

Library-managed. Do not specify explicitly.

##### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

##### TLocalFields

`TLocalFields` *extends* 
  \| [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)
  \| `undefined` = `undefined`

Library-managed. Do not specify explicitly.

#### Parameters

##### schema

`TSchema`

##### options

[`LooseSchemaAppFormOptions`](LooseSchemaAppFormOptions.md)\<`StandardSchemaInput`\<`TSchema`\>, `TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`, `TLocalFields`\>

#### Returns

`InferredAppFormOptions`\<`InferUnion`\<`TFormData`, `StandardSchemaInput`\<`TSchema`\>\>, `TValidators`, `TSubmitReturn`, `TComponents`, `TSubmitMeta`, `TLocalFields`\>

The supplied options object unchanged.

#### Example

```svelte
<script lang="ts">
  // The schema requires a string for startDate.
  const bookingOptions = appFormOptions.looseSchema(schema, {
    defaultValues: { startDate: null },
    validators: [{ run: schema }],
    fieldComponents: { NullableDatePicker },
  })

  const form = createAppForm(() => bookingOptions)
</script>

<!-- field.value has type `string | null`. -->
<form.Field name="startDate">
  {#snippet children(field)}
    <field.NullableDatePicker />
  {/snippet}
</form.Field>
```

***

### strictSchema

```ts
strictSchema: <TSchema, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta, TLocalFields>(schema, options) => InferredAppFormOptions<NoInfer<StandardSchemaInput<TSchema>>, TValidators, TSubmitReturn, TComponents, TSubmitMeta, TLocalFields>;
```

Defined in: [packages/svelte-form/src/AppForm/appFormOptions.public.ts:258](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/appFormOptions.public.ts#L258)

Defines options for `createAppForm` whose values follow a Standard Schema's
input type. Default values must match that type, including all required
properties.

The schema supplies the value types without running validation. Add it to
`validators` when it should also validate the form.

#### Type Parameters

##### TSchema

`TSchema` *extends* `StandardSchemaV1`\<`any`, `any`\>

Library-managed. Do not specify explicitly.

##### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

##### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

##### TSubmitReturn

`TSubmitReturn` = `OmittedSubmitReturn`

Library-managed. Do not specify explicitly.

##### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

##### TLocalFields

`TLocalFields` *extends* 
  \| [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md)
  \| `undefined` = `undefined`

Library-managed. Do not specify explicitly.

#### Parameters

##### schema

`TSchema`

##### options

[`AppFormOptions`](AppFormOptions.md)\<`NoInfer`\<`StandardSchemaInput`\<`TSchema`\>\>, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`, `TLocalFields`\>

#### Returns

`InferredAppFormOptions`\<`NoInfer`\<`StandardSchemaInput`\<`TSchema`\>\>, `TValidators`, `TSubmitReturn`, `TComponents`, `TSubmitMeta`, `TLocalFields`\>

The supplied options object unchanged.

#### Example

```svelte
<script lang="ts">
  // The schema requires a string for startDate.
  const bookingOptions = appFormOptions.strictSchema(schema, {
    defaultValues: { startDate: '' },
    validators: [{ run: schema }],
    fieldComponents: { DatePicker },
  })

  const form = createAppForm(() => bookingOptions)
</script>

<!-- field.value has type `string`. -->
<form.Field name="startDate">
  {#snippet children(field)}
    <field.DatePicker />
  {/snippet}
</form.Field>
```
