---
id: TanStackAppField
title: TanStackAppField
---

Defined in: [app-field.ts:16](https://github.com/TanStack/form/blob/main/packages/angular-form/src/app-field.ts#L16)

## Extends

- [`TanStackField`](TanStackField.md)\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

## Type Parameters

### TSource

`TSource` *extends* [`AngularFieldSource`](../type-aliases/AngularFieldSource.md)

### TFieldName

`TFieldName` *extends* `DeepKeys`\<[`AngularFieldData`](../type-aliases/AngularFieldData.md)\<`TSource`\>\>

### TFieldValue

`TFieldValue` *extends* `DeepValue`\<[`AngularFieldData`](../type-aliases/AngularFieldData.md)\<`TSource`\>, `TFieldName`\>

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<[`AngularFieldData`](../type-aliases/AngularFieldData.md)\<`TSource`\>, `TFieldValue`, `AngularParentFormData`\<`TSource`\>, `NoInfer`\<`AngularSourceSubmitMeta`\<`TSource`\>\>\>

## Constructors

### Constructor

```ts
new TanStackAppField<TSource, TFieldName, TFieldValue, TFieldValidators>(): TanStackAppField<TSource, TFieldName, TFieldValue, TFieldValidators>;
```

Defined in: [app-field.ts:31](https://github.com/TanStack/form/blob/main/packages/angular-form/src/app-field.ts#L31)

#### Returns

`TanStackAppField`\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

#### Overrides

[`TanStackField`](TanStackField.md).[`constructor`](TanStackField.md#constructor)

## Properties

### errorBoundary

```ts
errorBoundary: InputSignal<boolean | undefined>;
```

Defined in: [tanstack-field.ts:154](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L154)

#### Inherited from

[`TanStackField`](TanStackField.md).[`errorBoundary`](TanStackField.md#errorboundary)

***

### errorVisibility

```ts
errorVisibility: InputSignal<ErrorVisibilityFn<AngularParentFormData<TSource>> | undefined>;
```

Defined in: [tanstack-field.ts:153](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L153)

#### Inherited from

[`TanStackField`](TanStackField.md).[`errorVisibility`](TanStackField.md#errorvisibility)

***

### isArrayField

```ts
protected readonly isArrayField: false = false;
```

Defined in: [tanstack-field.ts:276](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L276)

#### Inherited from

[`TanStackField`](TanStackField.md).[`isArrayField`](TanStackField.md#isarrayfield)

***

### listeners

```ts
listeners: InputSignal<
  | NoInfer<FieldListeners<AngularFieldData<TSource>, TFieldValue, FallbackToValidationIssue<
  | AngularSourceInheritedFieldError<TSource>
  | ExtractValidatorSelfError<TFieldValidators, FieldValidators<any, any, any, any>>>, AngularParentFormData<TSource>, AngularSourceFormErrorTypes<TSource>, NoInfer<AngularSourceSubmitMeta<TSource>>>>
| undefined>;
```

Defined in: [tanstack-field.ts:137](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L137)

#### Inherited from

[`TanStackField`](TanStackField.md).[`listeners`](TanStackField.md#listeners)

***

### name

```ts
name: InputSignal<TFieldName>;
```

Defined in: [tanstack-field.ts:135](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L135)

#### Inherited from

[`TanStackField`](TanStackField.md).[`name`](TanStackField.md#name)

***

### tanstackField

```ts
tanstackField: InputSignal<TSource>;
```

Defined in: [tanstack-field.ts:275](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L275)

#### Inherited from

[`TanStackField`](TanStackField.md).[`tanstackField`](TanStackField.md#tanstackfield)

***

### validators

```ts
validators: InputSignal<NoInfer<TFieldValidators> | undefined>;
```

Defined in: [tanstack-field.ts:136](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L136)

#### Inherited from

[`TanStackField`](TanStackField.md).[`validators`](TanStackField.md#validators)

## Accessors

### api

#### Get Signature

```ts
get api(): AngularSourceFieldApi<TSource, TFieldName, TFieldValue, TFieldValidators>;
```

Defined in: [tanstack-field.ts:194](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L194)

##### Returns

`AngularSourceFieldApi`\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

#### Inherited from

[`TanStackField`](TanStackField.md).[`api`](TanStackField.md#api)

## Methods

### getSource()

```ts
protected getSource(): TSource;
```

Defined in: [tanstack-field.ts:277](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L277)

#### Returns

`TSource`

#### Inherited from

[`TanStackField`](TanStackField.md).[`getSource`](TanStackField.md#getsource)
