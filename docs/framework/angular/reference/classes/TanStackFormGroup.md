---
id: TanStackFormGroup
title: TanStackFormGroup
---

Defined in: [form-group.ts:25](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L25)

## Type Parameters

### TFormData

`TFormData`

### TGroupName

`TGroupName` *extends* `DeepKeys`\<`TFormData`\>

### TGroupValue

`TGroupValue` *extends* `DeepValue`\<`TFormData`, `TGroupName`\>

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`TSubmitMeta`\>\>

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

### TSubmitReturn

`TSubmitReturn` = `void`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Constructors

### Constructor

```ts
new TanStackFormGroup<TFormData, TGroupName, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, TSubmitMeta>(): TanStackFormGroup<TFormData, TGroupName, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, TSubmitMeta>;
```

Defined in: [form-group.ts:91](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L91)

#### Returns

`TanStackFormGroup`\<`TFormData`, `TGroupName`, `TGroupValue`, `TGroupValidators`, `TFormError`, `TSubmitReturn`, `TSubmitMeta`\>

## Properties

### name

```ts
name: InputSignal<TGroupName>;
```

Defined in: [form-group.ts:39](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L39)

***

### onSubmit

```ts
onSubmit: InputSignal<
  | FormGroupSubmitFn<TFormData, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, NoInfer<TSubmitMeta>>
| undefined>;
```

Defined in: [form-group.ts:41](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L41)

***

### onSubmitInvalid

```ts
onSubmitInvalid: InputSignal<
  | FormGroupOnSubmitInvalidFn<TFormData, TGroupValue, NoInfer<ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>>, TFormError, NoInfer<TSubmitMeta>>
| undefined>;
```

Defined in: [form-group.ts:52](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L52)

***

### tanstackFormGroup

```ts
tanstackFormGroup: InputSignal<FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [form-group.ts:37](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L37)

***

### validators

```ts
validators: InputSignal<NoInfer<TGroupValidators> | undefined>;
```

Defined in: [form-group.ts:40](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L40)

## Accessors

### api

#### Get Signature

```ts
get api(): InternalFormGroupApi<TFormData, TGroupName, TGroupValue, TGroupValidators, TFormError, TSubmitReturn, TSubmitMeta>;
```

Defined in: [form-group.ts:84](https://github.com/TanStack/form/blob/main/packages/angular-form/src/form-group.ts#L84)

##### Returns

`InternalFormGroupApi`\<`TFormData`, `TGroupName`, `TGroupValue`, `TGroupValidators`, `TFormError`, `TSubmitReturn`, `TSubmitMeta`\>
