---
id: createFormGroup
title: createFormGroup
---

```ts
function createFormGroup<TFormData, TGroupName, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, TSubmitMeta>(options): FormGroupApi<TGroupValue, ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>, FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [packages/svelte-form/src/SvelteForm/createFormGroup.public.svelte.ts:15](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/createFormGroup.public.svelte.ts#L15)

## Type Parameters

### TFormData

`TFormData`

### TGroupName

`TGroupName`

### TGroupValue

`TGroupValue`

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`TSubmitMeta`\>\>

### TFormError

`TFormError` *extends* `ScopedErrorTypes`\<`ValidationIssue`, `ValidationIssue`\>

### TSubmitReturn

`TSubmitReturn` = `void`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### options

() => `FormGroupOptions`\<`TFormData`, `TGroupName`, `TGroupValue`, `TGroupValidators`, `TFormError`, `TSubmitReturn`, `TSubmitMeta`\>

## Returns

`FormGroupApi`\<`TGroupValue`, `ToFormGroupErrorTypes`\<`TGroupValidators`, `TSubmitReturn`\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>\>
