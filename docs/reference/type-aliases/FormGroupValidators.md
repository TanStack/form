---
id: FormGroupValidators
title: FormGroupValidators
---

```ts
type FormGroupValidators<TGroupValue, TSubmitMeta> = ReadonlyArray<FormGroupValidator<TGroupValue, TSubmitMeta>>;
```

Defined in: [pipeline/validation/validation.public.ts:732](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts#L732)

Group validators in configuration order, which also determines their `validatorOutputs` indexes.

## Type Parameters

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`
