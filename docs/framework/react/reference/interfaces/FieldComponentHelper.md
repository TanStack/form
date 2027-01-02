---
id: FieldComponentHelper
title: FieldComponentHelper
---

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:245](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L245)

Helpers for preparing components to register in `createFormHook`'s
`fieldComponents`. Get them from `getFormHookHelpers().fieldComponent`.

Use `create()` to supply a field prop or `generic()` when other props depend
on the field value type. Register components that need no injection directly.

## Remarks

**Important:** Render a component accessed through a field below the
React field that supplied it. To render it elsewhere, use the prepared
component directly and pass the field prop yourself.

## Properties

### generic

```ts
generic: <TComponent, TKey>(__namedParameters) => GenericFieldComponentBase<TComponent, TKey>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:323](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L323)

Use this when a component's other props depend on the field's value type.
In the example below, a field of type `'en' | 'fr'` limits the button's
`value` prop to those two strings.

Set `replaceProperty` to the name of the required field prop.

For multiple type parameters, declare the props callers pass on a field
in a base interface. Extend it with the field prop for the standalone
component. Use the base interface in the definition so each JSX call
infers the remaining type parameters.

Creates a base class for a generic component whose required field
prop is named by `replaceProperty`. See [FieldComponentHelper.generic](#generic)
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

#### Examples

```tsx
interface SelectProps<TValue, Label> {
  options: ReadonlyArray<{ value: NoInfer<TValue>; label: Label }>
  renderLabel: (label: Label) => ReactNode
}

interface FormSelectProps<TValue, Label> extends SelectProps<TValue, Label> {
  field: FormField<TValue>
}

function FormSelect<TValue extends string, Label>(props: FormSelectProps<TValue, Label>) {
  const selected = props.options.find(option => option.value === props.field.value)
  return selected ? props.renderLabel(selected.label) : null
}

class SelectDefinition extends fieldComponent.generic({
  component: FormSelect,
  replaceProperty: 'field',
}) {
  declare component: <Label>(
    props: SelectProps<this['value'], Label>,
  ) => ReactNode
}
const Select = SelectDefinition.createComponent()
```

```tsx
// Tie the button's value to the field's value type.
function Choice<T extends string>(props: {
  source: FormField<T>
  value: T
}) {
  return (
    <button type="button" onClick={() => props.source.handleChange(props.value)}>
      {props.value}
    </button>
  )
}

// Register the component with the form.
const { fieldComponent } = getFormHookHelpers()
class ChoiceDefinition extends fieldComponent.generic({
  component: Choice,
  replaceProperty: 'source',
}) {
  component = this.define(this.input<this['value']>)
}

const { useAppForm } = createFormHook({
  fieldComponents: { Choice: ChoiceDefinition.createComponent() },
})
```

#### Remarks

For a component with only a field value parameter, use `this.define`.
You can reuse the class body from the example unchanged.

When exporting the created component, also export the definition as a type
so TypeScript can emit declarations for form hooks in other files.

#### Type Param

**TComponent**

Library-managed. Do not specify explicitly.

#### Type Param

**TKey**

Library-managed. Do not specify explicitly.

## Methods

### create()

```ts
create<TComponent, TKey>(options): NoInfer<FieldComponentRegistration<TComponent, TKey>>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:349](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L349)

Prepares a component for registration in `fieldComponents`. Choose a single
field prop by name, even when the prop is named `field`. Other props remain
the caller's responsibility.

Use `ReadonlyFormField` or `FormField` to specify what the component can
read and write. Use a field group if it requires other fields on the form.

#### Type Parameters

##### TComponent

`TComponent` *extends* `AnyFieldComponent` = (`props`) => `ReactNode`

Library-managed. Do not specify explicitly.

##### TKey

`TKey` *extends* `string` = `FieldKeys`\<`PropsOf`\<`TComponent`\>\>

Library-managed. Do not specify explicitly.

#### Parameters

##### options

###### component

`TComponent`

###### replaceProperty

`TKey` & \[`InvalidFieldBranch`\<`PropsOf`\<`TComponent`\>, `TKey`\>\] *extends* \[`never`\] ? `unknown` : `never`

#### Returns

`NoInfer`\<[`FieldComponentRegistration`](../type-aliases/FieldComponentRegistration.md)\<`TComponent`, `TKey`\>\>

#### Example

```tsx
function Length({ source }: { source: ReadonlyFormField<string> }) {
  return <output>{source.value.length}</output>
}

const { fieldComponent } = getFormHookHelpers()
const TextLength = fieldComponent.create({
  component: Length,
  replaceProperty: 'source',
})
```
