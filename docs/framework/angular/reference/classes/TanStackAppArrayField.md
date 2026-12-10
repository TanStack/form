---
id: TanStackAppArrayField
title: TanStackAppArrayField
---

Defined in: [app-field.ts:42](https://github.com/TanStack/form/blob/main/packages/angular-form/src/app-field.ts#L42)

## Extends

- [`TanStackArrayField`](TanStackArrayField.md)\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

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
new TanStackAppArrayField<TSource, TFieldName, TFieldValue, TFieldValidators>(): TanStackAppArrayField<TSource, TFieldName, TFieldValue, TFieldValidators>;
```

Defined in: [app-field.ts:62](https://github.com/TanStack/form/blob/main/packages/angular-form/src/app-field.ts#L62)

#### Returns

`TanStackAppArrayField`\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

#### Overrides

[`TanStackArrayField`](TanStackArrayField.md).[`constructor`](TanStackArrayField.md#constructor)

## Properties

### errorBoundary

```ts
errorBoundary: InputSignal<boolean | undefined>;
```

Defined in: [tanstack-field.ts:154](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L154)

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`errorBoundary`](TanStackArrayField.md#errorboundary)

***

### errorVisibility

```ts
errorVisibility: InputSignal<ErrorVisibilityFn<AngularParentFormData<TSource>> | undefined>;
```

Defined in: [tanstack-field.ts:153](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L153)

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`errorVisibility`](TanStackArrayField.md#errorvisibility)

***

### isArrayField

```ts
protected readonly isArrayField: true = true;
```

Defined in: [tanstack-field.ts:304](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L304)

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`isArrayField`](TanStackArrayField.md#isarrayfield)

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

[`TanStackArrayField`](TanStackArrayField.md).[`listeners`](TanStackArrayField.md#listeners)

***

### name

```ts
name: InputSignal<TFieldName>;
```

Defined in: [tanstack-field.ts:135](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L135)

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`name`](TanStackArrayField.md#name)

***

### tanstackArrayField

```ts
tanstackArrayField: InputSignal<TSource>;
```

Defined in: [tanstack-field.ts:303](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L303)

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`tanstackArrayField`](TanStackArrayField.md#tanstackarrayfield)

***

### validators

```ts
validators: InputSignal<NoInfer<TFieldValidators> | undefined>;
```

Defined in: [tanstack-field.ts:136](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L136)

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`validators`](TanStackArrayField.md#validators)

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

[`TanStackArrayField`](TanStackArrayField.md).[`api`](TanStackArrayField.md#api)

## Methods

### getSource()

```ts
protected getSource(): TSource;
```

Defined in: [tanstack-field.ts:305](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L305)

#### Returns

`TSource`

#### Inherited from

[`TanStackArrayField`](TanStackArrayField.md).[`getSource`](TanStackArrayField.md#getsource)
