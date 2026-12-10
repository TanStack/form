---
id: FormOptionsValidators
title: FormOptionsValidators
---

```ts
type FormOptionsValidators<TFormData, TValidatorConfig, TValidators, TSubmitMeta> = { [K in keyof TValidatorConfig]: FormOptionsValidator<TFormData, TValidatorConfig, TValidators, K, TSubmitMeta> };
```

Defined in: [pipeline/validation/formValidators.public.ts:648](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts#L648)

Matches each form validator to its own trigger and submission settings so
callback values and events are inferred for that validator.

Validator array positions are preserved.

## Type Parameters

### TFormData

`TFormData`

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

### TValidators

`TValidators` = `unknown`

### TSubmitMeta

`TSubmitMeta` = `undefined`
