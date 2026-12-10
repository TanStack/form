---
id: VueFormGroupArrayFieldComponent
title: VueFormGroupArrayFieldComponent
---

```ts
type VueFormGroupArrayFieldComponent<TGroupValue, TInheritedFieldError, TForm, TFieldComponents> = <TFieldName, TFieldValidators>(props) => VueComponentInstance<VueFormFieldProps<TGroupValue, TFieldName, DeepValue<TGroupValue, TFieldName>, TFieldValidators, TInheritedFieldError, FormDataOf<TForm>, FormErrorTypesOf<TForm>, TFieldComponents, SubmitMetaOf<TForm>>, {
  default: {
     field: TanStackFieldApi<DeepValue<TGroupValue, TFieldName>, ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>, FormApi<FormDataOf<TForm>, FormErrorTypesOf<TForm>, SubmitMetaOf<TForm>>, TFieldComponents>;
  };
}>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:310](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L310)

## Type Parameters

### TGroupValue

`TGroupValue`

### TInheritedFieldError

`TInheritedFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>

## Parameters

### props

[`VueFormFieldProps`](../interfaces/VueFormFieldProps.md)\<`TGroupValue`, `TFieldName`, `DeepValue`\<`TGroupValue`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\> & `PublicProps`

## Returns

`VueComponentInstance`\<[`VueFormFieldProps`](../interfaces/VueFormFieldProps.md)\<`TGroupValue`, `TFieldName`, `DeepValue`\<`TGroupValue`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>, \{
  `default`: \{
     `field`: [`TanStackFieldApi`](TanStackFieldApi.md)\<`DeepValue`\<`TGroupValue`, `TFieldName`\>, `ToFieldError`\<`NoInfer`\<`TFieldValidators`\>, `TInheritedFieldError`\>, `FormApi`\<`FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `SubmitMetaOf`\<`TForm`\>\>, `TFieldComponents`\>;
  \};
\}\>
