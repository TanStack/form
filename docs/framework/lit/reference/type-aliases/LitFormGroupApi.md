---
id: LitFormGroupApi
title: LitFormGroupApi
---

```ts
type LitFormGroupApi<TGroupValue, TGroupError, TForm> = FormGroupApi<TGroupValue, TGroupError, TForm> & LitFieldMethods<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, FormDataOf<TForm>, FormErrorTypesOf<TForm>, SubmitMetaOf<TForm>> & LitSubscribeMethod<FormGroupState<TGroupValue, TGroupError>>;
```

Defined in: [tanstack-form-controller.ts:174](https://github.com/TanStack/form/blob/main/packages/lit-form/src/tanstack-form-controller.ts#L174)

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* `ScopedErrorTypes`

### TForm

`TForm`
