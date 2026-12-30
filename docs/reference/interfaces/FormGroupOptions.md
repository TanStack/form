---
id: FormGroupOptions
title: FormGroupOptions
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:229](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L229)

Options for validating and submitting part of a form independently.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TGroupName

`TGroupName`

Library-managed. Do not specify explicitly.

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TGroupValidators

`TGroupValidators` *extends* [`FormGroupValidators`](../type-aliases/FormGroupValidators.md)\<`TGroupValue`, `NoInfer`\<`TSubmitMeta`\>\>

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn` = `void`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Properties

### form

```ts
form: FormApi<TFormData, TFormError, TSubmitMeta>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:242](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L242)

The form that supplies the group's values and defaults.

***

### name

```ts
name: TGroupName;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:253](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L253)

The field path in the form that identifies the group.

For example, a group named `guestDetails` reads its values from
`form.state.values.guestDetails`.

#### Remarks

**Important:** The group occupies this field path. Do not mount a
separate field at the same path or nest one form group inside another.

***

### onSubmit?

```ts
optional onSubmit?: FormGroupSubmitFn<TFormData, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, NoInfer<TSubmitMeta>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:327](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L327)

Called with the submitted group values after field and group
validation pass. The group waits for the callback to finish.

Return errors through `createValidationError` or `createErrorMap` to
report a failure. Field paths are relative to the group. Returning
an empty error map counts as success.

#### Example

```ts
{
  form,
  name: 'guestDetails',
  onSubmit: async ({ value, createErrorMap }) => {
    if (await nameIsTaken(value.name)) {
      const errors = createErrorMap()
      errors.addFieldError('name', 'Name is already taken')
      return errors
    }
    await saveGuest(value)
  },
}
```

***

### onSubmitInvalid?

```ts
optional onSubmitInvalid?: FormGroupOnSubmitInvalidFn<TFormData, TGroupValue, NoInfer<ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>>, TFormError, NoInfer<TSubmitMeta>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:357](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L357)

Called when a field validator, group validator, or the group's
`onSubmit` callback reports errors or throws. The group waits for
this callback to finish.

#### Remarks

**Important:** Exceptions reject `group.handleSubmit()` unless you
call `preventThrow()`. Exceptions from this callback still reject
the promise.

#### Example

```ts
{
  onSubmitInvalid: ({ reason, error, preventThrow }) => {
    if (reason === 'exception') {
      showSubmissionError(error)
      preventThrow()
    }
  },
}
```

***

### validators?

```ts
optional validators?: { [K in string | number | symbol]: TGroupValidators[K] & Record<Exclude<keyof TGroupValidators[K], keyof FormGroupValidator<TGroupValue, NoInfer<TSubmitMeta>>>, never> };
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:290](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L290)

Validators for the group's values. Each `run` accepts a validator
function or a Standard Schema.

Use `triggers` to select events such as `'change'` or `'blur'`.
Validators run on group submission by default, even with `triggers: []`.
Use `skipOnSubmit` to opt out. Field paths in errors are relative to
the group.

#### Remarks

**Important:** Keep the number of validators constant. Use conditions
to control when a validator runs.

#### Example

```ts
{
  form,
  name: 'guestDetails',
  validators: [
    {
      triggers: ['blur'],
      run: ({ value }) => {
        if (!value.name.trim()) {
          return { fields: { name: 'Enter a guest name' } }
        }
      },
    },
    { triggers: [], run: guestSchema },
  ],
}
```
