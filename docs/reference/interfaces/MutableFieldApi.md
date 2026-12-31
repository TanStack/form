---
id: MutableFieldApi
title: MutableFieldApi
---

Defined in: [FieldApi/FieldApi.public.ts:479](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L479)

A field you can read and update.

The field may accept a narrower range of values than it can return.

## Extends

- `FieldValueApi`\<`TRead`, `TWrite`, `TFieldError`, `TForm`\>.`FieldArrayApi`\<`TRead`, [`TryGetArrayElementType`](../type-aliases/TryGetArrayElementType.md)\<`TWrite`\>, `SupportsArrayMethods`\<`TWrite`\>\>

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

### clearValues

```ts
clearValues: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldClearValuesFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:442](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L442)

Removes all elements and their fields, leaving an empty array.

#### Inherited from

```ts
FieldArrayApi.clearValues
```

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

```ts
FieldValueApi.errors
```

***

### filterValues

```ts
filterValues: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldFilterValuesFn<TRead>>;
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

```ts
FieldArrayApi.filterValues
```

***

### form

```ts
readonly form: TForm;
```

Defined in: [FieldApi/FieldApi.public.ts:293](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L293)

The form that owns this field.

#### Inherited from

```ts
FieldValueApi.form
```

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

```ts
FieldValueApi.handleBlur
```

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

#### Inherited from

```ts
FieldValueApi.handleChange
```

***

### insertValue

```ts
insertValue: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldInsertValueFn<TryGetArrayElementType<TWrite>>>;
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

```ts
FieldArrayApi.insertValue
```

***

### meta

```ts
readonly meta: FieldMeta<TFieldError>;
```

Defined in: [FieldApi/FieldApi.public.ts:318](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L318)

Interaction state and validation results for this field and its subfields.

#### Inherited from

```ts
FieldValueApi.meta
```

***

### moveValue

```ts
moveValue: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldMoveValueFn>;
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

```ts
FieldArrayApi.moveValue
```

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

```ts
FieldValueApi.name
```

***

### pushValue

```ts
pushValue: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldPushValueFn<TryGetArrayElementType<TWrite>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:422](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L422)

Appends a value to the array. If the field is `null` or `undefined`,
set it to an array first.

#### Inherited from

```ts
FieldArrayApi.pushValue
```

***

### removeValue

```ts
removeValue: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldRemoveValueFn>;
```

Defined in: [FieldApi/FieldApi.public.ts:453](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L453)

Removes the element at an existing index and shifts later elements to the left.

#### Inherited from

```ts
FieldArrayApi.removeValue
```

***

### replaceValue

```ts
replaceValue: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldReplaceValueFn<TryGetArrayElementType<TWrite>>>;
```

Defined in: [FieldApi/FieldApi.public.ts:448](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L448)

Replaces the element at an existing index and keeps its field in place.
By default, change validation also runs for that element and its subfields.

#### Inherited from

```ts
FieldArrayApi.replaceValue
```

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

```ts
FieldValueApi.reset
```

***

### store

```ts
readonly store: ReadonlyAtom<FieldState<TRead, TFieldError>>;
```

Defined in: [FieldApi/FieldApi.public.ts:313](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L313)

A read-only [TanStack Store](https://tanstack.com/store/latest/docs/overview)
containing the field's current value and metadata.

Use this store to subscribe to changes in the field's state.

#### Inherited from

```ts
FieldValueApi.store
```

***

### swapValues

```ts
swapValues: FieldArrayMethod<SupportsArrayMethods<TWrite>, FieldSwapValuesFn>;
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

```ts
FieldArrayApi.swapValues
```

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

```ts
FieldValueApi.value
```
