---
id: FieldComponentSpecialization
title: FieldComponentSpecialization
---

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:104](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L104)

Describes how a generic component's props depend on the field value type.

Extend the class returned by `fieldComponent.generic()` and declare
`component` using `this['value']` for the field's value type.

## Type Parameters

### TValue

`TValue`

Library-managed. Do not specify explicitly.

### TComponent

`TComponent` *extends* `AnyFieldComponent` = `AnyFieldComponent`

Library-managed. Do not specify explicitly.

## Constructors

### Constructor

```ts
new FieldComponentSpecialization<TValue, TComponent>(input): FieldComponentSpecialization<TValue, TComponent>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:108](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L108)

#### Parameters

##### input

`TComponent`

#### Returns

`FieldComponentSpecialization`\<`TValue`, `TComponent`\>

## Properties

### component

```ts
abstract component: (props) => ReactNode;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:131](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L131)

Declare the specialized component including its field prop, or the
signature callers use after the field has been supplied.

#### Parameters

##### props

`never`

#### Returns

`ReactNode`

***

### input

```ts
protected readonly input: TComponent;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:108](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L108)

***

### value

```ts
readonly value: TValue;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:113](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L113)

Use `this['value']` to refer to the field's value type in the subclass.

## Methods

### define()

```ts
protected define<TProps, TResult>(component): (props) => TResult;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:119](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L119)

Use `component = this.define(this.input<this['value']>)` when the
field value is the component's only type parameter.

#### Type Parameters

##### TProps

`TProps`

##### TResult

`TResult`

#### Parameters

##### component

(`props`) => `TResult`

#### Returns

(`props`) => `TResult`

***

### generic()

```ts
static generic<TComponent, TKey>(__namedParameters): GenericFieldComponentBase<TComponent, TKey>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:141](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L141)

Creates a base class for a generic component whose required field
prop is named by `replaceProperty`. See [FieldComponentHelper.generic](../interfaces/FieldComponentHelper.md#generic)
for an example.

#### Type Parameters

##### TComponent

`TComponent` *extends* `AnyFieldComponent`

Library-managed. Do not specify explicitly.

##### TKey

`TKey` *extends* `string`

Library-managed. Do not specify explicitly.

#### Parameters

##### \_\_namedParameters

`FieldBindingOptions`\<`TComponent`, `TKey`\>

#### Returns

[`GenericFieldComponentBase`](../type-aliases/GenericFieldComponentBase.md)\<`TComponent`, `TKey`\>
