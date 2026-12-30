---
id: MutableFieldApi
title: MutableFieldApi
---

Defined in: [FieldApi/FieldApi.public.ts:360](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L360)

A field you can read and update.

The field may accept a narrower range of values than it can return.

## Extends

- [`ReadonlyFieldApi`](ReadonlyFieldApi.md)\<`TRead`, `TFieldError`, `TForm`\>

## Extended by

- [`FieldApi`](FieldApi.md)

## Type Parameters

### TRead

`TRead`

Library-managed. Do not specify explicitly.

### TWrite

`TWrite` *extends* `TRead`

Library-managed. Do not specify explicitly.

### TFieldError

`TFieldError`

Library-managed. Do not specify explicitly.

### TForm

`TForm`

Library-managed. Do not specify explicitly.

## Properties

### atom

```ts
readonly atom: ReadonlyAtom<FieldState<TRead, TFieldError>>;
```

Defined in: [FieldApi/FieldApi.public.ts:314](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L314)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
atom containing the field's current value and metadata.

Use this atom to subscribe to changes in the field's state.

#### Inherited from

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`atom`](ReadonlyFieldApi.md#atom)

***

### clearValues

```ts
clearValues: FieldArrayMethod<TWrite, FieldClearValuesFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:457](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L457)

Removes all elements and their fields, leaving an empty array.

***

### errors

```ts
readonly errors: FieldErrors<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:327](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L327)

All errors on this field, or an empty array when `errorVisibility`
hides them. This is the same as `meta.errors`.

Use `meta.original.errors` to read the field's errors regardless of `errorVisibility`.

#### Inherited from

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`errors`](ReadonlyFieldApi.md#errors)

***

### filterValues

```ts
filterValues: FieldArrayMethod<TWrite, FieldFilterValuesFn<TRead>>;
```

Defined in: [FieldApi/FieldApi.public.ts:484](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L484)

Filters the field's array using the same predicate as
[Array.prototype.filter()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter).

Updates the field's value with the filtered array.

#### Example

```ts
field.filterValues((guest) => guest.isAttending)
```

***

### form

```ts
readonly form: TForm;
```

Defined in: [FieldApi/FieldApi.public.ts:294](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L294)

The form that owns this field.

#### Inherited from

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`form`](ReadonlyFieldApi.md#form)

***

### handleBlur

```ts
handleBlur: () => void;
```

Defined in: [FieldApi/FieldApi.public.ts:333](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L333)

Marks the field as touched and blurred.
Runs listeners and validators configured for blur.

#### Returns

`void`

#### Inherited from

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`handleBlur`](ReadonlyFieldApi.md#handleblur)

***

### handleChange

```ts
handleChange: (value, options?) => void;
```

Defined in: [FieldApi/FieldApi.public.ts:397](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L397)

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

[`Updater`](../type-aliases/Updater.md)\<`TRead`, `TWrite`\>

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

***

### insertValue

```ts
insertValue: FieldArrayMethod<TWrite, FieldInsertValueFn<TryGetArrayElementType<TWrite>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:451](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L451)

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

***

### meta

```ts
readonly meta: FieldMeta<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:319](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L319)

Interaction state and validation results for this field and its subfields.

#### Inherited from

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`meta`](ReadonlyFieldApi.md#meta)

***

### moveValue

```ts
moveValue: FieldArrayMethod<TWrite, FieldMoveValueFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:425](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L425)

Moves an array element from `fromIndex` to `toIndex`, shifting the
elements in between. Both indexes must exist.

#### Example

```ts
// Starting with ['a', 'b', 'c']
field.moveValue(0, 2)
// field.value is now ['b', 'c', 'a']
```

***

### name

```ts
readonly name: string;
```

Defined in: [FieldApi/FieldApi.public.ts:303](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L303)

The full path to this field in the form, such as `users[0].name`.

#### Remarks

**Important:** The path includes the form group prefix. A field named
`name` in the `guestDetails` group has the path `guestDetails.name`.

#### Inherited from

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`name`](ReadonlyFieldApi.md#name)

***

### pushValue

```ts
pushValue: FieldArrayMethod<TWrite, FieldPushValueFn<TryGetArrayElementType<TWrite>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:431](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L431)

Appends a value to the array. If the field is `null` or `undefined`,
set it to an array first.

***

### removeValue

```ts
removeValue: FieldArrayMethod<TWrite, FieldRemoveValueFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:471](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L471)

Removes the element at an existing index and shifts later elements to the left.

***

### replaceValue

```ts
replaceValue: FieldArrayMethod<TWrite, FieldReplaceValueFn<TryGetArrayElementType<TWrite>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:463](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L463)

Replaces the element at an existing index and keeps its field in place.
By default, change validation also runs for that element and its subfields.

***

### reset

```ts
reset: (options?) => void;
```

Defined in: [FieldApi/FieldApi.public.ts:347](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L347)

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

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`reset`](ReadonlyFieldApi.md#reset)

***

### swapValues

```ts
swapValues: FieldArrayMethod<TWrite, FieldSwapValuesFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:412](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L412)

Swaps two array elements and moves their fields with them. Both indexes must exist.

#### Example

```ts
// Starting with ['a', 'b', 'c']
field.swapValues(0, 2)
// field.value is now ['c', 'b', 'a']
```

## Accessors

### value

#### Get Signature

```ts
get value(): TRead;
```

Defined in: [FieldApi/FieldApi.public.ts:367](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L367)

The current value at this field's path.

##### Returns

`TRead`

#### Set Signature

```ts
set value(next): void;
```

Defined in: [FieldApi/FieldApi.public.ts:373](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L373)

Sets the field's value and triggers a change with the default options.
Use `handleChange` to pass an updater function or custom options.

##### Parameters

###### next

`TWrite`

##### Returns

`void`

The current value at this field's path.

#### Overrides

[`ReadonlyFieldApi`](ReadonlyFieldApi.md).[`value`](ReadonlyFieldApi.md#value)
