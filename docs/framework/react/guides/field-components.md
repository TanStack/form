---
id: field-components
title: Field Components
---

Most forms reuse the same components. The [Splitting Forms guide](./splitting-forms) covers the basics of extracting boilerplate into separate components. For example, we can extract an `input` element that uses the field's value and methods.

```tsx file="TextInput.tsx" fixture=react
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

export function TextInput(props: TextInputProps) {
  const { field, ...inputProps } = props

  return (
    <input
      type="text"
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      aria-invalid={field.meta.isInvalid}
      {...inputProps}
    />
  )
}
```

We import `TextInput` once per file. Each time we render it, we pass the field as a prop.

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { useForm } from '@tanstack/react-form'
import { TextInput } from './TextInput'

function Example() {
  const form = useForm({
    defaultValues: { firstName: '' },
  })

  return (
    <form.Field name="firstName">
      {(field) => (
        <label>
          First name
          <TextInput field={field} />
        </label>
      )}
    </form.Field>
  )
}
```

```tsx file="TextInput.tsx" fixture=react
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

export function TextInput(props: TextInputProps) {
  const { field, ...inputProps } = props

  return (
    <input
      type="text"
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      aria-invalid={field.meta.isInvalid}
      {...inputProps}
    />
  )
}
```

<!-- ::end:tabs -->

This approach works in most cases. But as we reuse more components, we have to import each one and pass it the field. Form composition lets us register the components once and access them through the field.

## Set up a form hook

We need a form hook to register our field components. Let's create one with `createFormHook`.

```ts
import { createFormHook } from '@tanstack/react-form'

export const { useAppForm, appFormOptions, defineAppFieldGroup } =
  createFormHook({
    fieldComponents: {},
  })
```

`createFormHook` returns three functions we can use in place of their standard counterparts.

| Standard function  | Form hook variant     |
| ------------------ | --------------------- |
| `useForm`          | `useAppForm`          |
| `formOptions`      | `appFormOptions`      |
| `defineFieldGroup` | `defineAppFieldGroup` |

Form hooks can also help with [form components](./form-components) and [default options](./default-options), but this guide focuses on field components.

**You can register regular React components directly in `fieldComponents`.** Since `Label` doesn't need access to the field, we can register it without turning it into a field component.

As we create field components throughout this guide, we'll register them in the same `fieldComponents` object. Here's how that will look once we've added `TextInput`.

```tsx fixture=react
import { createFormHook } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import type { ComponentProps } from 'react'

function Label(props: ComponentProps<'label'>) {
  return <label {...props} />
}

export const { useAppForm } = createFormHook({
  fieldComponents: {
    Label,
    TextInput,
  },
})
```

## Register editable fields

To turn our text input into a field component, we can use the `fieldComponent` helper returned by `getFormHookHelpers()`.

```tsx file="TextInput.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

function TextInputComponent(props: TextInputProps) {
  return (
    <input
    // ... the boilerplate code from earlier
    />
  )
}

const { fieldComponent } = getFormHookHelpers()

export const TextInput = fieldComponent.create({
  component: TextInputComponent,
  // TanStack Form passes the field through this prop automatically.
  replaceProperty: 'field',
})
```

Now we can register `TextInput` in `fieldComponents` and use it as `field.TextInput`.

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook } from '@tanstack/react-form'
import { TextInput } from './TextInput'

export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput,
  },
})

function Example() {
  const form = useAppForm({
    defaultValues: {
      firstName: '',
      age: 0,
    },
  })

  return (
    <>
      <form.Field name="firstName">
        {(field) => (
          <label>
            First name
            {/* The field is passed automatically */}
            <field.TextInput />
          </label>
        )}
      </form.Field>
      <form.Field name="age">
        {(field) => (
          <label>
            Age
            {/*
              The text input is not available for this field.
              Using it here causes a type error.

              <field.TextInput />
           */}
          </label>
        )}
      </form.Field>
    </>
  )
}
```

```tsx file="TextInput.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

function TextInputComponent(props: TextInputProps) {
  const { field, ...inputProps } = props

  return (
    <input
      type="text"
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      aria-invalid={field.meta.isInvalid}
      {...inputProps}
    />
  )
}

const { fieldComponent } = getFormHookHelpers()

export const TextInput = fieldComponent.create({
  component: TextInputComponent,
  // TanStack Form passes the field through this prop automatically.
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

TanStack Form uses the type of the `field` prop to determine which fields can use `TextInput`. Here's what that means for `FormField<string>`.

- Fields of type `string` are always safe.
- Broader types like `string | null` are **not valid** because our text input cannot handle `null`.
- Narrower types like `'a' | 'b'` are also **rejected** because `TextInput` could call `field.handleChange('unrelated value')`.

## Register read-only fields

A component that only reads the field's value can work with more field types. Let's see which fields can use a component that accepts `ReadonlyFormField<string>`.

- Fields of type `string` are always safe.
- Broader types like `string | null` are **not valid** because the component cannot handle `null`.
- Narrower types like `'a' | 'b'` are allowed because both values are strings.

Let's turn two components from the [Splitting Forms guide](./splitting-forms) into field components.

<!-- ::start:tabs variant="files" -->

```tsx file="FieldInfo.tsx" fixture=react
import { fieldComponent } from './Helpers'
import type { ReadonlyFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  // Accepts any field.
  field: ReadonlyFormField
}

function Component(props: FieldInfoProps) {
  return props.field.errors.map((error) => (
    <small key={error.message} role="alert">
      {error.message}
    </small>
  ))
}

export const FieldInfo = fieldComponent.create({
  component: Component,
  replaceProperty: 'field',
})
```

```tsx file="CharacterCounter.tsx" fixture=react
import { fieldComponent } from './Helpers'
import type { ReadonlyFormField } from '@tanstack/react-form'

interface CharacterCounterProps {
  // Accepts fields whose values are strings, including string literals.
  field: ReadonlyFormField<string>
}

function Component(props: CharacterCounterProps) {
  return <span>{props.field.value.length}</span>
}

export const CharacterCounter = fieldComponent.create({
  component: Component,
  replaceProperty: 'field',
})
```

```ts file="Helpers.ts"
import { getFormHookHelpers } from '@tanstack/react-form'

export const { fieldComponent } = getFormHookHelpers()
```

<!-- ::end:tabs -->

## Combining field components

Now that we have small components like `TextInput` and `FieldInfo`, we might want a preset like `TextField` that renders both for us. Even before we register these components with `createFormHook`, we can use them just as we always have by passing the field as a prop.

<!-- ::start:tabs variant="files" -->

```tsx file="TextField.tsx" fixture=react
import { fieldComponent } from './Helpers'
import type { FormField } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { FieldInfo } from './FieldInfo'

export interface TextFieldProps {
  field: FormField<string>
  label: string
}

function Component(props: TextFieldProps) {
  return (
    <div>
      <label>
        {props.label}
        <TextInput field={props.field} />
      </label>
      <FieldInfo field={props.field} />
    </div>
  )
}

export const TextField = fieldComponent.create({
  component: Component,
  replaceProperty: 'field',
})
```

```tsx file="TextInput.tsx" fixture=react
import { fieldComponent } from './Helpers'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

function Component(props: TextInputProps) {
  const { field, ...inputProps } = props

  return (
    <input
      type="text"
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      aria-invalid={field.meta.isInvalid}
      {...inputProps}
    />
  )
}

export const TextInput = fieldComponent.create({
  component: Component,
  replaceProperty: 'field',
})
```

```tsx file="FieldInfo.tsx" fixture=react
import { fieldComponent } from './Helpers'
import type { ReadonlyFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  field: ReadonlyFormField
}

function Component(props: FieldInfoProps) {
  const { field } = props
  const role = field.meta.isInvalid ? 'alert' : undefined
  const errors = field.errors.map((e) => e.message).join('\n')

  return (
    <small role={role} aria-live="polite">
      {errors}
    </small>
  )
}

export const FieldInfo = fieldComponent.create({
  component: Component,
  replaceProperty: 'field',
})
```

```ts file="Helpers.ts"
import { getFormHookHelpers } from '@tanstack/react-form'

export const { fieldComponent } = getFormHookHelpers()
```

<!-- ::end:tabs -->

## Group related components

As we add more components to `fieldComponents`, it gets harder to tell the small components apart from the presets.

```ts
import { createFormHook } from '@tanstack/react-form'
import { Label, TextInput } from './Controls'
import { TextField } from './TextField'

export const { useAppForm, appFormOptions, defineAppFieldGroup } =
  createFormHook({
    fieldComponents: {
      // Small components
      Label,
      TextInput,
      // Presets
      TextField,
    },
  })
```

The `formHook` helper lets us group all our presets under `presets` with `formHook.namespace()`.

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import { Label, TextInput } from './Controls'
import { TextField } from './TextField'

const { formHook } = getFormHookHelpers()

const { useAppForm } = createFormHook({
  fieldComponents: {
    // Small components
    Label,
    TextInput,
    // Presets
    presets: formHook.namespace({
      TextField,
    }),
  },
})

function Example() {
  const form = useAppForm({
    defaultValues: { firstName: '' },
  })

  return (
    <form.Field name="firstName">
      {(field) => <field.presets.TextField label="First name" />}
    </form.Field>
  )
}
```

```tsx file="Controls.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField, ReadonlyFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

const { fieldComponent } = getFormHookHelpers()

export function Label(props: ComponentProps<'label'>) {
  return <label {...props} />
}

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

function TextInputComponent(props: TextInputProps) {
  const { field, ...inputProps } = props

  return (
    <input
      type="text"
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      aria-invalid={field.meta.isInvalid}
      {...inputProps}
    />
  )
}

export const TextInput = fieldComponent.create({
  component: TextInputComponent,
  replaceProperty: 'field',
})

interface FieldInfoProps {
  field: ReadonlyFormField
}

function FieldInfoComponent(props: FieldInfoProps) {
  const { field } = props
  const role = field.meta.isInvalid ? 'alert' : undefined
  const errors = field.errors.map((e) => e.message).join('\n')

  return (
    <small role={role} aria-live="polite">
      {errors}
    </small>
  )
}

export const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

```tsx file="TextField.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import { FieldInfo, TextInput } from './Controls'
import type { FormField } from '@tanstack/react-form'

const { fieldComponent } = getFormHookHelpers()

export interface TextFieldProps {
  field: FormField<string>
  label: string
}

function TextFieldComponent(props: TextFieldProps) {
  return (
    <div>
      <label>
        {props.label}
        <TextInput field={props.field} />
      </label>
      <FieldInfo field={props.field} />
    </div>
  )
}

export const TextField = fieldComponent.create({
  component: TextFieldComponent,
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

## Using `React.memo` or `React.lazy`

TanStack Form supports both memoized and lazy field components. Lazy components follow [React's usual behavior](https://react.dev/reference/react/lazy).

> [!NOTE] Memoized field components
> If you memoize a component before calling `fieldComponent.create`, React also compares the `field` prop when deciding whether to re-render. We generally recommend memoizing _after_ you create the field component.
>
> ```tsx fixture=reactFormHookHelpers
> import type { FormField } from '@tanstack/react-form'
>
> function Component(props: { field: FormField<string> }) {
>   return null
> }
> const field = fieldComponent.create({
>   component: Component,
>   replaceProperty: 'field',
> })
>
> export const memoized = React.memo(field)
> ```

## Generic field components

Let's say our select component accepts a field and an array of options. We can make the component generic so TypeScript checks that each option has a valid value for the field.

```tsx fixture=react
import type { FormField } from '@tanstack/react-form'

interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  field: FormField<T>
  // Infer `T` from the field alone.
  options: NoInfer<SelectOption<T>>[]
}

function Select<T extends string>(props: SelectProps<T>) {
  // ...
  return null
}
```

**We can't use `fieldComponent.create` here.** TypeScript would lose the type parameter `T` and treat the field's value as `string`. To preserve `T`, we need to define the select component with `fieldComponent.generic`.

```tsx file="Select.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'

interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  field: FormField<T>
  // Infer `T` from the field alone.
  options: NoInfer<SelectOption<T>>[]
}

function SelectComponent<T extends string>(props: SelectProps<T>) {
  // ...
  return null
}

const { fieldComponent } = getFormHookHelpers()

class SelectFieldDefinition extends fieldComponent.generic({
  component: SelectComponent,
  replaceProperty: 'field',
}) {
  // Keep this line as written.
  // `this['value']` is the type argument to `this.input`.
  component = this.define(this.input<this['value']>)
}

export const Select = SelectFieldDefinition.createComponent()

// Export the definition's type if you emit declaration files.
export type { SelectFieldDefinition }
```

At runtime, the generic component works just like one created with `fieldComponent.create`. The extra type information lets TypeScript preserve the type parameter.

Once we register `Select`, TypeScript infers the allowed option values from the field's value type.

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook } from '@tanstack/react-form'
import { Select } from './Select'

const { useAppForm } = createFormHook({
  fieldComponents: {
    Select,
  },
})

function Example() {
  const form = useAppForm({
    defaultValues: { language: 'en' as 'en' | 'fr' | 'de' },
  })

  return (
    <form.Field name="language">
      {(field) => (
        <field.Select
          options={[
            { value: 'en', label: 'English' },
            { value: 'fr', label: 'French' },
          ]}
        />
      )}
    </form.Field>
  )
}
```

```tsx file="Select.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'

interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  field: FormField<T>
  // Infer `T` from the field alone.
  options: NoInfer<SelectOption<T>>[]
}

function SelectComponent<T extends string>(props: SelectProps<T>) {
  // ...
  return null
}

const { fieldComponent } = getFormHookHelpers()

class SelectFieldDefinition extends fieldComponent.generic({
  component: SelectComponent,
  replaceProperty: 'field',
}) {
  // Keep this line as written. `this['value']` is the type argument to `this.input`.
  component = this.define(this.input<this['value']>)
}

export const Select = SelectFieldDefinition.createComponent()

// Export the definition's type if you emit declaration files.
export type { SelectFieldDefinition }
```

<!-- ::end:tabs -->

### Field components with multiple generics

The definition above works when the field's value type is the component's only type parameter. What if we want `Select` to accept any kind of option object?

```ts
interface SelectProps<TValue extends string, TOption> {
  options: readonly TOption[]
  getValue: (option: TOption) => TValue
  getLabel: (option: TOption) => string
}

function Select<TValue extends string, TOption>(
  props: SelectProps<TValue, TOption>,
) {
  // ...
  return null
}
```

To preserve `TOption` while letting TypeScript infer `TValue` from the field, we need to make two changes.

1. Define two types for the props. The first contains the usual props. The second extends the first by adding the `field` prop.
2. Declare the generic function signature for `component` in the definition class.

Here's how those changes look in our select component.

```ts file="Select.ts"
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ReactNode } from 'react'

const { fieldComponent } = getFormHookHelpers()

// These are the props you pass to field.Select.
interface SelectProps<TValue extends string, TOption> {
  options: readonly TOption[]
  getValue: (option: TOption) => TValue
  getLabel: (option: TOption) => string
}

// The component also receives the field from TanStack Form.
interface SelectWithFieldProps<
  TValue extends string,
  TOption,
  // Use `NoInfer` so TypeScript infers `TValue` from the field alone.
> extends SelectProps<NoInfer<TValue>, TOption> {
  field: FormField<TValue>
}

function SelectComponent<TValue extends string, TOption>(
  props: SelectWithFieldProps<TValue, TOption>,
) {
  // ...
  return null
}

class SelectDefinition extends fieldComponent.generic({
  component: SelectComponent,
  replaceProperty: 'field',
}) {
  // Declare the signature directly, without `this.input` or `this.define`.
  // Use the props without the field and pass `this['value']` for `TValue`.
  // This keeps `TOption` generic.
  declare component: <TOption>(
    props: SelectProps<this['value'], TOption>,
  ) => ReactNode
}

export const Select = SelectDefinition.createComponent()

// Export the definition's type if you emit declaration files.
export type { SelectDefinition }
```

Our select component should now work with TanStack Form while keeping both type parameters.

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook } from '@tanstack/react-form'
import { Select } from './Select'

const { useAppForm } = createFormHook({
  fieldComponents: {
    Select,
  },
})

function Example() {
  const form = useAppForm({
    defaultValues: { language: 'en' as 'en' | 'fr' | 'de' },
  })

  return (
    <form.Field name="language">
      {(field) => (
        <field.Select
          options={
            [
              { code: 'en', name: 'English' },
              { code: 'fr', name: 'French' },
            ] as const
          }
          getValue={(option) => option.code}
          getLabel={(option) => option.name}
        />
      )}
    </form.Field>
  )
}
```

```ts file="Select.ts"
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ReactNode } from 'react'

const { fieldComponent } = getFormHookHelpers()

// These are the props you pass to field.Select.
interface SelectProps<TValue extends string, TOption> {
  options: readonly TOption[]
  getValue: (option: TOption) => TValue
  getLabel: (option: TOption) => string
}

// The component also receives the field from TanStack Form.
interface SelectWithFieldProps<
  TValue extends string,
  TOption,
  // Use `NoInfer` so TypeScript infers `TValue` from the field alone.
> extends SelectProps<NoInfer<TValue>, TOption> {
  field: FormField<TValue>
}

function SelectComponent<TValue extends string, TOption>(
  props: SelectWithFieldProps<TValue, TOption>,
) {
  // ...
  return null
}

class SelectDefinition extends fieldComponent.generic({
  component: SelectComponent,
  replaceProperty: 'field',
}) {
  // Declare the signature directly, without `this.input` or `this.define`.
  // Use the props without the field and pass `this['value']` for `TValue`.
  // This keeps `TOption` generic.
  declare component: <TOption>(
    props: SelectProps<this['value'], TOption>,
  ) => ReactNode
}

export const Select = SelectDefinition.createComponent()
```

<!-- ::end:tabs -->

## Extend `fieldComponents` per form

You might want to register a field component only on specific forms. Here are two common reasons.

- You're optimizing for bundle size, and `React.lazy` isn't a good fit for your project.
- Only a few forms need the component.

To register a field component for a single form, add `fieldComponents` to that form's options.

```ts
import { createFormHook } from '@tanstack/react-form'
import { DatePicker } from './DatePicker'
import type { TanStackForm } from '@tanstack/react-form'

const { appFormOptions } = createFormHook({ fieldComponents: {} })

const sharedOpts = appFormOptions({
  defaultValues: { eventDate: new Date() },
  fieldComponents: {
    DatePicker,
  },
})

export type SharedForm = TanStackForm<typeof sharedOpts>
```

## Full example

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import { FieldInfo, Label, TextField, TextInput } from './TextFields'
import { Select } from './Select'

const { formHook } = getFormHookHelpers()

const { useAppForm } = createFormHook({
  fieldComponents: {
    Label,
    TextInput,
    FieldInfo,
    Select,
    presets: formHook.namespace({ TextField }),
  },
})

function Example() {
  const form = useAppForm({
    defaultValues: {
      firstName: '',
      language: 'en' as 'en' | 'fr' | 'de',
    },
  })

  return (
    <>
      <form.Field name="firstName">
        {(field) => <field.presets.TextField label="First name" />}
      </form.Field>
      <form.Field name="language">
        {(field) => (
          <field.Label>
            Language
            <field.Select
              options={
                [
                  { code: 'en', name: 'English' },
                  { code: 'fr', name: 'French' },
                ] as const
              }
              getValue={(option) => option.code}
              getLabel={(option) => option.name}
            />
          </field.Label>
        )}
      </form.Field>
    </>
  )
}
```

```tsx file="TextFields.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField, ReadonlyFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

const { fieldComponent } = getFormHookHelpers()

export function Label(props: ComponentProps<'label'>) {
  return <label {...props} />
}

export interface TextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

function TextInputComponent(props: TextInputProps) {
  const { field, ...inputProps } = props

  return (
    <input
      type="text"
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={(event) => field.handleChange(event.target.value)}
      aria-invalid={field.meta.isInvalid}
      {...inputProps}
    />
  )
}

export const TextInput = fieldComponent.create({
  component: TextInputComponent,
  replaceProperty: 'field',
})

interface FieldInfoProps {
  field: ReadonlyFormField
}

function FieldInfoComponent(props: FieldInfoProps) {
  const { field } = props
  const role = field.meta.isInvalid ? 'alert' : undefined
  const errors = field.errors.map((e) => e.message).join('\n')

  return (
    <small role={role} aria-live="polite">
      {errors}
    </small>
  )
}

export const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})

export interface TextFieldProps {
  field: FormField<string>
  label: string
}

function TextFieldComponent(props: TextFieldProps) {
  return (
    <div>
      <label>
        {props.label}
        <TextInput field={props.field} />
      </label>
      <FieldInfo field={props.field} />
    </div>
  )
}

export const TextField = fieldComponent.create({
  component: TextFieldComponent,
  replaceProperty: 'field',
})
```

```ts file="Select.ts"
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ReactNode } from 'react'

const { fieldComponent } = getFormHookHelpers()

// These are the props you pass to field.Select.
interface SelectProps<TValue extends string, TOption> {
  options: readonly TOption[]
  getValue: (option: TOption) => TValue
  getLabel: (option: TOption) => string
}

// The component also receives the field from TanStack Form.
interface SelectWithFieldProps<
  TValue extends string,
  TOption,
  // Use `NoInfer` so TypeScript infers `TValue` from the field alone.
> extends SelectProps<NoInfer<TValue>, TOption> {
  field: FormField<TValue>
}

function SelectComponent<TValue extends string, TOption>(
  props: SelectWithFieldProps<TValue, TOption>,
) {
  // ...
  return null
}

class SelectDefinition extends fieldComponent.generic({
  component: SelectComponent,
  replaceProperty: 'field',
}) {
  // Declare the signature directly, without `this.input` or `this.define`.
  // Use the props without the field and pass `this['value']` for `TValue`.
  // This keeps `TOption` generic.
  declare component: <TOption>(
    props: SelectProps<this['value'], TOption>,
  ) => ReactNode
}

export const Select = SelectDefinition.createComponent()
```

<!-- ::end:tabs -->
