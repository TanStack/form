---
id: FieldApi
title: FieldApi
---

Defined in: [FieldApi/FieldApi.public.ts:581](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L581)

A field with access to its owning form. You can read and write the same
value type.

## Extends

- [`MutableFieldApi`](MutableFieldApi.md)\<`TFieldValue`, `TFieldValue`, `TFieldError`, `TForm`\>

## Type Parameters

### TFieldValue

`TFieldValue`

Library-managed. Do not specify explicitly.

### TFieldError

`TFieldError`

Library-managed. Do not specify explicitly.

### TForm

`TForm`

Library-managed. Do not specify explicitly.

## Properties

### clearValues

```ts
clearValues: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldClearValuesFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:442](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L442)

Removes all elements and their fields, leaving an empty array.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`clearValues`](MutableFieldApi.md#clearvalues)

***

### errors

```ts
readonly errors: FieldErrors<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:326](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L326)

All errors on this field, or an empty array when `errorVisibility`
hides them. This is the same as `meta.errors`.

Use `meta.original.errors` to read the field's errors regardless of `errorVisibility`.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`errors`](MutableFieldApi.md#errors)

***

### filterValues

```ts
filterValues: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldFilterValuesFn<TFieldValue>>;
```

Defined in: [FieldApi/FieldApi.public.ts:466](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L466)

Filters the field's array using the same predicate as
[Array.prototype.filter()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter).

Updates the field's value with the filtered array.

#### Example

```ts
field.filterValues((guest) => guest.isAttending)
```

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`filterValues`](MutableFieldApi.md#filtervalues)

***

### form

```ts
form: TForm;
```

Defined in: [FieldApi/FieldApi.public.ts:587](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L587)

The form that owns this field.

#### Overrides

[`MutableFieldApi`](MutableFieldApi.md).[`form`](MutableFieldApi.md#form)

***

### handleBlur

```ts
handleBlur: () => void;
```

Defined in: [FieldApi/FieldApi.public.ts:332](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L332)

Marks the field as touched and blurred.
Runs listeners and validators configured for blur.

#### Returns

`void`

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`handleBlur`](MutableFieldApi.md#handleblur)

***

### handleChange

```ts
handleChange: (value, options?) => void;
```

Defined in: [FieldApi/FieldApi.public.ts:386](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L386)

Updates the field with a new value or a function of its previous value.

By default, a change
- marks the field as touched
- marks the field as dirty
- runs change listeners
- runs change validators

This also applies when the value stays the same.

Use `options` to control how the field is updated.

#### Parameters

##### value

[`Updater`](../type-aliases/Updater.md)\<`TFieldValue`, `TFieldValue`\>

##### options?

[`FieldUpdateOptions`](FieldUpdateOptions.md)

#### Returns

`void`

#### Example

```ts
// Supply a new name.
field.handleChange('John')

// Trim the current name.
field.handleChange((previousValue) => previousValue.trim())
```

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`handleChange`](MutableFieldApi.md#handlechange)

***

### insertValue

```ts
insertValue: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldInsertValueFn<TryGetArrayElementType<TFieldValue>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:439](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L439)

Inserts a value at `index`, shifting elements at and after it to the right.
Use the array length as the index to append the value.

#### Example

```ts
// Insert 'x' before 'b' in ['a', 'b', 'c'].
field.insertValue(1, 'x')
// field.value is now ['a', 'x', 'b', 'c']

// Append 'd' after the last element.
field.insertValue(field.value.length, 'd')
// field.value is now ['a', 'x', 'b', 'c', 'd']
```

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`insertValue`](MutableFieldApi.md#insertvalue)

***

### meta

```ts
readonly meta: FieldMeta<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:318](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L318)

Interaction state and validation results for this field and its subfields.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`meta`](MutableFieldApi.md#meta)

***

### moveValue

```ts
moveValue: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldMoveValueFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:416](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L416)

Moves an array element from `fromIndex` to `toIndex`, shifting the
elements in between. Both indexes must exist.

#### Example

```ts
// Starting with ['a', 'b', 'c']
field.moveValue(0, 2)
// field.value is now ['b', 'c', 'a']
```

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`moveValue`](MutableFieldApi.md#movevalue)

***

### name

```ts
readonly name: string;
```

Defined in: [FieldApi/FieldApi.public.ts:302](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L302)

The full path to this field in the form, such as `users[0].name`.

#### Remarks

**Important:** The path includes the form group prefix. A field named
`name` in the `guestDetails` group has the path `guestDetails.name`.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`name`](MutableFieldApi.md#name)

***

### pushValue

```ts
pushValue: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldPushValueFn<TryGetArrayElementType<TFieldValue>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:422](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L422)

Appends a value to the array. If the field is `null` or `undefined`,
set it to an array first.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`pushValue`](MutableFieldApi.md#pushvalue)

***

### removeValue

```ts
removeValue: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldRemoveValueFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:453](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L453)

Removes the element at an existing index and shifts later elements to the left.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`removeValue`](MutableFieldApi.md#removevalue)

***

### replaceValue

```ts
replaceValue: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldReplaceValueFn<TryGetArrayElementType<TFieldValue>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:448](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L448)

Replaces the element at an existing index and keeps its field in place.
By default, change validation also runs for that element and its subfields.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`replaceValue`](MutableFieldApi.md#replacevalue)

***

### reset

```ts
reset: (options?) => void;
```

Defined in: [FieldApi/FieldApi.public.ts:346](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L346)

Restores the default value and resets interaction state for this field
and its subfields. Cancels pending validation and notifies reset listeners.

Pass `{ keepErrors: true }` to keep errors on this field. Subfield errors
always clear.

#### Parameters

##### options?

[`ResetFieldOptions`](ResetFieldOptions.md)

#### Returns

`void`

#### Remarks

**Important:** Resetting a field preserves the form's dirty history.
After a submission attempt, `isTouched` stays true even when the reset
clears `isSelfTouched`.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`reset`](MutableFieldApi.md#reset)

***

### store

```ts
readonly store: ReadonlyAtom<FieldState<TFieldValue, TFieldError>>;
```

Defined in: [FieldApi/FieldApi.public.ts:313](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L313)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
containing the field's current value and metadata.

Use this store to subscribe to changes in the field's state.

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`store`](MutableFieldApi.md#store)

***

### swapValues

```ts
swapValues: FieldArrayMethod<SupportsArrayMethods<TFieldValue>, FieldSwapValuesFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:403](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L403)

Swaps two array elements and moves their fields with them. Both indexes must exist.

#### Example

```ts
// Starting with ['a', 'b', 'c']
field.swapValues(0, 2)
// field.value is now ['c', 'b', 'a']
```

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`swapValues`](MutableFieldApi.md#swapvalues)

## Accessors

### value

#### Get Signature

```ts
get value(): TRead;
```

Defined in: [FieldApi/FieldApi.public.ts:356](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L356)

The current value at this field's path.

##### Returns

`TRead`

#### Set Signature

```ts
set value(next): void;
```

Defined in: [FieldApi/FieldApi.public.ts:362](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L362)

Sets the field's value and triggers a change with the default options.
Use `handleChange` to pass an updater function or custom options.

##### Parameters

###### next

`TWrite`

##### Returns

`void`

#### Inherited from

[`MutableFieldApi`](MutableFieldApi.md).[`value`](MutableFieldApi.md#value)
