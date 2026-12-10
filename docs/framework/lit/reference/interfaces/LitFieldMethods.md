---
id: LitFieldMethods
title: LitFieldMethods
---

Defined in: [tanstack-form-controller.ts:94](https://github.com/TanStack/form/blob/main/packages/lit-form/src/tanstack-form-controller.ts#L94)

## Type Parameters

### TFieldData

`TFieldData`

### TInheritedFieldError

`TInheritedFieldError`

### TFormData

`TFormData`

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Methods

### arrayField()

```ts
arrayField<TFieldName, TFieldValidators>(options, render): unknown;
```

Defined in: [tanstack-form-controller.ts:133](https://github.com/TanStack/form/blob/main/packages/lit-form/src/tanstack-form-controller.ts#L133)

#### Type Parameters

##### TFieldName

`TFieldName` *extends* `never`

##### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

#### Parameters

##### options

`LitFieldOptions`\<`TFieldData`, `TFieldName`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\>

##### render

`RenderCallback`\<`LitFieldRenderApi`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `TSubmitMeta`\>\>

#### Returns

`unknown`

***

### field()

```ts
field<TFieldName, TFieldValidators>(options, render): unknown;
```

Defined in: [tanstack-form-controller.ts:101](https://github.com/TanStack/form/blob/main/packages/lit-form/src/tanstack-form-controller.ts#L101)

#### Type Parameters

##### TFieldName

`TFieldName` *extends* `string`

##### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `TFormData`, `NoInfer`\<`TSubmitMeta`\>\>

#### Parameters

##### options

`LitFieldOptions`\<`TFieldData`, `TFieldName`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `NoInfer`\<`TSubmitMeta`\>\>

##### render

`RenderCallback`\<`LitFieldRenderApi`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `TFormData`, `TFormError`, `TSubmitMeta`\>\>

#### Returns

`unknown`
