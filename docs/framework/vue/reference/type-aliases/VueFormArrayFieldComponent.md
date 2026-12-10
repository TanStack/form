---
id: VueFormArrayFieldComponent
title: VueFormArrayFieldComponent
---

```ts
type VueFormArrayFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(props) => VueComponentInstance<VueFormFieldProps<FormDataOf<TForm>, TFieldName, DeepValue<FormDataOf<TForm>, TFieldName>, TFieldValidators, ExtractSubfieldError<FormErrorTypesOf<TForm>>, FormDataOf<TForm>, FormErrorTypesOf<TForm>, TFieldComponents, SubmitMetaOf<TForm>>, {
  default: {
     field: TanStackFieldApi<DeepValue<FormDataOf<TForm>, TFieldName>, ToFieldError<NoInfer<TFieldValidators>, ExtractSubfieldError<FormErrorTypesOf<TForm>>>, FormApi<FormDataOf<TForm>, FormErrorTypesOf<TForm>, SubmitMetaOf<TForm>>, TFieldComponents>;
  };
}>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:184](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L184)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>

## Parameters

### props

[`VueFormFieldProps`](../interfaces/VueFormFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\> & `PublicProps`

## Returns

`VueComponentInstance`\<[`VueFormFieldProps`](../interfaces/VueFormFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>, \{
  `default`: \{
     `field`: [`TanStackFieldApi`](TanStackFieldApi.md)\<`DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `ToFieldError`\<`NoInfer`\<`TFieldValidators`\>, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>\>, `FormApi`\<`FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `SubmitMetaOf`\<`TForm`\>\>, `TFieldComponents`\>;
  \};
\}\>
