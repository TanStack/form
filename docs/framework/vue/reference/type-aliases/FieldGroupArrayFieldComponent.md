---
id: FieldGroupArrayFieldComponent
title: FieldGroupArrayFieldComponent
---

```ts
type FieldGroupArrayFieldComponent<TFieldData, TFieldComponents> = <TFieldName>(props) => VueComponentInstance<VueFormFieldProps<TFieldData, TFieldName, DeepValue<TFieldData, TFieldName>, FieldValidators<TFieldData, DeepValue<TFieldData, TFieldName>, unknown, any>, ValidationIssue, unknown, ScopedErrorTypes, TFieldComponents, any>, {
  default: {
     field: TanStackFieldApi<DeepValue<TFieldData, TFieldName>, ToFieldError<FieldValidators<TFieldData, DeepValue<TFieldData, TFieldName>, unknown, any>, ValidationIssue>, FormApi<unknown, ScopedErrorTypes, unknown>, TFieldComponents>;
  };
}>;
```

Defined in: [packages/vue-form/src/FieldGroup/FieldGroupApi.public.ts:81](https://github.com/TanStack/form/blob/main/packages/vue-form/src/FieldGroup/FieldGroupApi.public.ts#L81)

## Type Parameters

### TFieldData

`TFieldData`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>

## Parameters

### props

[`VueFormFieldProps`](../interfaces/VueFormFieldProps.md)\<`TFieldData`, `TFieldName`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `FieldValidators`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `unknown`, `any`\>, `ValidationIssue`, `unknown`, `ScopedErrorTypes`, `TFieldComponents`, `any`\> & `PublicProps`

## Returns

`VueComponentInstance`\<[`VueFormFieldProps`](../interfaces/VueFormFieldProps.md)\<`TFieldData`, `TFieldName`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `FieldValidators`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `unknown`, `any`\>, `ValidationIssue`, `unknown`, `ScopedErrorTypes`, `TFieldComponents`, `any`\>, \{
  `default`: \{
     `field`: [`TanStackFieldApi`](TanStackFieldApi.md)\<`DeepValue`\<`TFieldData`, `TFieldName`\>, `ToFieldError`\<`FieldValidators`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `unknown`, `any`\>, `ValidationIssue`\>, `FormApi`\<`unknown`, `ScopedErrorTypes`, `unknown`\>, `TFieldComponents`\>;
  \};
\}\>
