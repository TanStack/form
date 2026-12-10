---
id: TanStackArrayField
title: TanStackArrayField
---

Defined in: [tanstack-field.ts:287](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L287)

## Extends

- `TanStackFieldBase`\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

## Extended by

- [`TanStackAppArrayField`](TanStackAppArrayField.md)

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
new TanStackArrayField<TSource, TFieldName, TFieldValue, TFieldValidators>(): TanStackArrayField<TSource, TFieldName, TFieldValue, TFieldValidators>;
```

Defined in: [tanstack-field.ts:205](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L205)

#### Returns

`TanStackArrayField`\<`TSource`, `TFieldName`, `TFieldValue`, `TFieldValidators`\>

#### Inherited from

```ts
TanStackFieldBase<
  TSource,
  TFieldName,
  TFieldValue,
  TFieldValidators
>.constructor
```

## Properties

### errorBoundary

```ts
errorBoundary: InputSignal<boolean | undefined>;
```

Defined in: [tanstack-field.ts:154](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L154)

#### Inherited from

```ts
TanStackFieldBase.errorBoundary
```

***

### errorVisibility

```ts
errorVisibility: InputSignal<ErrorVisibilityFn<AngularParentFormData<TSource>> | undefined>;
```

Defined in: [tanstack-field.ts:153](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L153)

#### Inherited from

```ts
TanStackFieldBase.errorVisibility
```

***

### isArrayField

```ts
protected readonly isArrayField: true = true;
```

Defined in: [tanstack-field.ts:304](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L304)

#### Overrides

```ts
TanStackFieldBase.isArrayField
```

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

```ts
TanStackFieldBase.listeners
```

***

### name

```ts
name: InputSignal<TFieldName>;
```

Defined in: [tanstack-field.ts:135](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L135)

#### Inherited from

```ts
TanStackFieldBase.name
```

***

### tanstackArrayField

```ts
tanstackArrayField: InputSignal<TSource>;
```

Defined in: [tanstack-field.ts:303](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L303)

***

### validators

```ts
validators: InputSignal<NoInfer<TFieldValidators> | undefined>;
```

Defined in: [tanstack-field.ts:136](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L136)

#### Inherited from

```ts
TanStackFieldBase.validators
```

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

```ts
TanStackFieldBase.api
```

## Methods

### getSource()

```ts
protected getSource(): TSource;
```

Defined in: [tanstack-field.ts:305](https://github.com/TanStack/form/blob/main/packages/angular-form/src/tanstack-field.ts#L305)

#### Returns

`TSource`

#### Overrides

```ts
TanStackFieldBase.getSource
```
