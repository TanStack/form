---
id: VueFormGroupComponent
title: VueFormGroupComponent
---

```ts
type VueFormGroupComponent<TForm, TFieldComponents> = <TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props) => VueComponentInstance<VueFormGroupProps<FormDataOf<TForm>, TGroupName, TGroupValue, TGroupValidators, FormErrorTypesOf<TForm>, TFieldComponents, TSubmitReturn, SubmitMetaOf<TForm>>, {
  default: {
     group: VueFormGroupApi<TGroupValue, ToFormGroupErrorTypes<NoInfer<TGroupValidators>, NoInfer<TSubmitReturn>>, FormApi<FormDataOf<TForm>, FormErrorTypesOf<TForm>, SubmitMetaOf<TForm>>, TFieldComponents>;
  };
}>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:414](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L414)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>

## Parameters

### props

[`VueFormGroupProps`](../interfaces/VueFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\> & `PublicProps`

## Returns

`VueComponentInstance`\<[`VueFormGroupProps`](../interfaces/VueFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>, \{
  `default`: \{
     `group`: [`VueFormGroupApi`](../interfaces/VueFormGroupApi.md)\<`TGroupValue`, `ToFormGroupErrorTypes`\<`NoInfer`\<`TGroupValidators`\>, `NoInfer`\<`TSubmitReturn`\>\>, `FormApi`\<`FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `SubmitMetaOf`\<`TForm`\>\>, `TFieldComponents`\>;
  \};
\}\>
