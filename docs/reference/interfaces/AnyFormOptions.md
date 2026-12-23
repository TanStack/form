---
id: AnyFormOptions
title: AnyFormOptions
---

Defined in: [FormApi/formOptions.public.ts:426](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L426)

Form options whose data, validator, and submission return types are erased.

Use this type only when reusable code does not need type-safe access to
values, validators, or submission results.

## Extends

- `Omit`\<[`FormOptions`](FormOptions.md)\<`any`, `any`, `any`, `any`, `any`, `any`\>, `"onSubmit"` \| `"onSubmitInvalid"`\>

## Properties

### \[formOptionsTypePayloadSymbol\]?

```ts
readonly optional [formOptionsTypePayloadSymbol]?: any;
```

Defined in: [FormApi/formOptions.public.ts:56](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L56)

INTERNAL USE ONLY

A custom type payload that adapters need for things like form composition. Not a real runtime value.

#### Inherited from

```ts
Omit.[formOptionsTypePayloadSymbol]
```

***

### defaultValues

```ts
defaultValues: any;
```

Defined in: [FormApi/formOptions.public.ts:83](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L83)

The values your form starts with.

`reset()` restores these values, and `isDefaultValue` checks whether the
current values match them.

You can supply a new object whenever options are updated. Defaults are
compared deeply, so recreating equal objects and arrays leaves them unchanged.

When defaults change, untouched top-level fields receive the new values.
Values under touched top-level fields are preserved.

#### Example

```ts
formOptions({
  defaultValues: {
    name: '',
    age: 0,
    interests: [] as string[],
  },
  onSubmit: ({ value }) => {
     // Use values
  },
})
```

#### Inherited from

```ts
Omit.defaultValues
```

***

### errorVisibility?

```ts
optional errorVisibility?: ErrorVisibilityFn<any>;
```

Defined in: [FormApi/formOptions.public.ts:110](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L110)

Controls when fields expose validation errors. Return `true` to show errors
or `false` to hide them. This only affects their visibility and does not
change the form's validity.

Applies to every field unless the field supplies its own `errorVisibility`.
When no `errorVisibility` is provided, errors are always exposed.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  errorVisibility: ({ state, fieldState }) =>
    fieldState.meta.isBlurred || state.submissionAttempts > 0,
})
```

#### Inherited from

```ts
Omit.errorVisibility
```

***

### formId?

```ts
optional formId?: string;
```

Defined in: [FormApi/formOptions.public.ts:92](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L92)

Identifies this form through `formApi.formId`.

When omitted, an identifier is generated when the form is created and
preserved across option updates. Supplying a new `formId` replaces it.

#### Inherited from

[`FormOptions`](FormOptions.md).[`formId`](FormOptions.md#formid)

***

### listeners?

```ts
optional listeners?: FormListeners<any, NoInfer<GetFormErrorTypes<any, unknown>>, any>;
```

Defined in: [FormApi/formOptions.public.ts:170](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L170)

Callbacks for change, blur, submit, mount, and reset events.

Use listeners for work that does not depend on other listeners. Return
values are ignored, and returned promises are not awaited.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  listeners: [
    {
      triggers: ['change'],
      triggerDebounceMs: 200,
      run: ({ value }) => {
        localStorage.setItem('profile-draft', JSON.stringify(value))
      },
    },
  ],
})
```

#### Inherited from

```ts
Omit.listeners
```

***

### onSubmit?

```ts
optional onSubmit?: FormOptionsOnSubmitFn<any, any, any, any>;
```

Defined in: [FormApi/formOptions.public.ts:430](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L430)

***

### onSubmitInvalid?

```ts
optional onSubmitInvalid?: FormOptionsOnSubmitInvalidFn<any, any, any>;
```

Defined in: [FormApi/formOptions.public.ts:431](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L431)

***

### onSubmitMeta?

```ts
optional onSubmitMeta?: any;
```

Defined in: [FormApi/formOptions.public.ts:85](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L85)

Default metadata used when a submission does not supply an override.

#### Inherited from

```ts
Omit.onSubmitMeta
```

***

### serverState?

```ts
optional serverState?: 
  | ServerStateInput<any, any>
  | null;
```

Defined in: [FormApi/formOptions.public.ts:185](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L185)

Applies each new server result. Only the initial result restores a value
snapshot. An explicit server reset can replace values and defaults later.

#### Inherited from

```ts
Omit.serverState
```

***

### validators?

```ts
optional validators?: any;
```

Defined in: [FormApi/formOptions.public.ts:141](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts#L141)

An ordered array of validators for the complete form values.

By default, validators run only on submission. See `triggers` and
`skipOnSubmit` to change when they run.

Submission outputs follow the same array order.

Make sure to not dynamically change the array length.

#### Example

```ts
formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      triggers: ['change'],
      run: ({ value, createErrorMap }) => {
        // Form validators can set errors on fields
        const map = createErrorMap();
        if (!value.name.trim()) {
          map.fields.name = 'Enter a name';
        }
        return map;
      },
    },
  ],
})
```

#### Inherited from

```ts
Omit.validators
```
