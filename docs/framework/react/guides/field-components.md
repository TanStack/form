---
id: field-components
title: Field Components
---

Most forms reuse the same components. The [Splitting Forms guide](./splitting-forms) covers the basics of extracting boilerplate into separate components. For example, we can extract an `input` element that uses the field's value and methods:

```tsx file="TextInput.tsx" fixture=react
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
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

Each time you render a form field, you need to import `TextInput` and pass the field to it:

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

interface TextInputProps extends ComponentProps<'input'> {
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

This approach works for most cases, but we still have to import the components and pass the field to them each time. Form Composition lets us register the components once and access them through the field.

## Adding field components

To set up Form Composition, use `createFormHook`:

```ts
import { createFormHook } from '@tanstack/react-form'

export const { useAppForm, appFormOptions, defineAppFieldGroup } =
  createFormHook({
    fieldComponents: {},
  })
```

The three functions returned by `createFormHook` replace the following:

| Normal             | Form hook variant     |
| ------------------ | --------------------- |
| `useForm`          | `useAppForm`          |
| `formOptions`      | `appFormOptions`      |
| `defineFieldGroup` | `defineAppFieldGroup` |

Form hooks can also help with [form components](./form-components) and [default options](./default-options), but this guide focuses on field components.

Use `fieldComponent.create` to tell TanStack Form which prop to supply when you render a component through a field. Set `replaceProperty` to the name of that prop. The prop's type determines which fields can use the component.

### Components that edit a field

`TextInput` reads a string and can write any string. Its `FormField<string>` prop rules out two kinds of fields.

- Broader types like `string | null`, because our text input cannot handle `null`.
- Narrower types like `'a' | 'b'`. Our text input accepts any string, so it isn't suitable for dropdown fields limited to these values.

Here the prop is named `field`, so we set `replaceProperty` to `'field'`.

```tsx file="TextInput.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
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
  replaceProperty: 'field',
})
```

We can then add the component to our `fieldComponents` object:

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

interface TextInputProps extends ComponentProps<'input'> {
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
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

> [!IMPORTANT] Rendering a field component
> Render `<field.TextInput />` inside the `form.Field` that supplied it. If you import `TextInput` directly, pass the field yourself with `<TextInput field={field} />`.

### Components that read a field

`FieldInfo` displays errors for any field. It only needs to read the field's metadata, so give it a `ReadonlyFormField` prop. This type doesn't expose `handleChange`.

If your component reads a specific value type, use `ReadonlyFormField<T>`. For example, a character counter that reads `field.value.length` can accept `ReadonlyFormField<string>`. It also works with a field whose value is `'a' | 'b'` because both values are strings.

```tsx file="FieldInfo.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReadonlyFormField } from '@tanstack/react-form'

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

const { fieldComponent } = getFormHookHelpers()

export const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

We can then add the component to our `fieldComponents` object as `Info`:

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook } from '@tanstack/react-form'
import { FieldInfo } from './FieldInfo'

export const { useAppForm } = createFormHook({
  fieldComponents: {
    Info: FieldInfo,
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
          <>
            {/* The field is passed automatically */}
            <field.Info />
          </>
        )}
      </form.Field>
      <form.Field name="age">{(field) => <field.Info />}</form.Field>
    </>
  )
}
```

```tsx file="FieldInfo.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReadonlyFormField } from '@tanstack/react-form'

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

const { fieldComponent } = getFormHookHelpers()

export const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

You can now render `<field.Info />` for both `firstName` and `age`.

## Additional features

We've covered the basics of creating a field component. There are a few more things you can do with field components:

### Components without a `field` prop

A field component doesn't have to accept a `field` prop. For example, a label might need UI styling without being bound to a field:

```tsx fixture=react
import { createFormHook } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

function FieldLabel(props: ComponentProps<'label'>) {
  return <label {...props} />
}

export const { useAppForm } = createFormHook({
  fieldComponents: {
    // The component doesn't accept a `field` prop,
    // so we don't need to wrap it with `fieldComponent`.
    Label: FieldLabel,
  },
})
```

### Nest components

We often render a label, a text input, and an error message together. Let's combine them into a `TextField` component.

Give `TextField` a `FormField<string>` prop and pass it to the imported `TextInput` and `FieldInfo` components. When you render `<field.TextField label="First name" />`, TanStack Form supplies the field and you supply the label.

<!-- ::start:tabs variant="files" -->

```tsx file="TextField.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { FieldInfo, FieldLabel } from './FieldParts'

interface TextFieldProps {
  field: FormField<string>
  label: string
}

function TextFieldComponent(props: TextFieldProps) {
  return (
    <div>
      <FieldLabel>
        {props.label}
        <TextInput field={props.field} />
      </FieldLabel>
      <FieldInfo field={props.field} />
    </div>
  )
}

const { fieldComponent } = getFormHookHelpers()

export const TextField = fieldComponent.create({
  component: TextFieldComponent,
  replaceProperty: 'field',
})
```

```tsx file="TextInput.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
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
  replaceProperty: 'field',
})
```

```tsx file="FieldParts.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReadonlyFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export function FieldLabel(props: ComponentProps<'label'>) {
  return <label {...props} />
}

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

const { fieldComponent } = getFormHookHelpers()

export const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

### Namespaced components

Use `fieldComponent.namespace` to group related components. For example, we can put `TextField` under `field.presets.Text`. The same field type checks apply inside a namespace.

```ts
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { TextField } from './TextField'

const { fieldComponent } = getFormHookHelpers()

const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput, // <field.TextInput />

    presets: fieldComponent.namespace({
      // Filtering still applies to nested components.
      Text: TextField, // <field.presets.Text />
    }),
  },
})
```

### Memoization and lazy loading

Field components support both `React.memo` and `React.lazy`. You can call `fieldComponent.create` before or after wrapping the component. Here we prepare `TextInput` before loading it with `lazy`.

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { lazy } from 'react'
import { createFormHook } from '@tanstack/react-form'

const TextInput = lazy(() => import('./TextInput'))

export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput,
  },
})
```

```tsx file="TextInput.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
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

const TextInput = fieldComponent.create({
  component: TextInputComponent,
  replaceProperty: 'field',
})

export default TextInput
```

<!-- ::end:tabs -->

## Preserve generic props

A select menu should only offer values the field accepts. For a field of type `'en' | 'de' | 'fr'`, TypeScript should reject an option with the ID `'es'`.

Use `fieldComponent.generic` when other props depend on the field's value type. Inside the class, `this['value']` is the value type of the field you're rendering. Pass it to the generic component with `this.input` and use `this.define` to keep that type for the remaining props.

```ts
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'

interface Option<T extends string> {
  id: T
  label: string
}

interface SelectMenuProps<T extends string> {
  field: FormField<T>
  // Infer T from the field alone, then check each option against it.
  options: NoInfer<Option<T>>[]
}

function SelectMenuComponent<T extends string>(props: SelectMenuProps<T>) {
  // ...
  return null
}

const { fieldComponent } = getFormHookHelpers()

class SelectMenuDefinition extends fieldComponent.generic({
  component: SelectMenuComponent,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

export const SelectMenu = SelectMenuDefinition.createComponent()
```

Register `SelectMenu` in `fieldComponents`. When you render `<field.SelectMenu options={options} />`, TypeScript checks the option IDs against the field's value type. See the [full example](#full-example) for a select menu inside a namespace.

## Optimize bundle size

Registering field components with `createFormHook` makes it easy to share them across forms, but it also bundles them together. Lazy loading can help, but you might prefer static imports.

To keep bundles small with static imports, use `createFormHook` for the essentials, such as basic inputs or wrappers. Register any other field components in the options for the forms that need them.

```tsx fixture=react
import { createFormHook } from '@tanstack/react-form'
import { TextField } from './TextField'

const { appFormOptions, useAppForm } = createFormHook({
  fieldComponents: {},
})

const sharedOpts = appFormOptions({
  defaultValues: { firstName: '' },
  fieldComponents: {
    TextField,
  },
})

function Example() {
  const form = useAppForm(sharedOpts)

  return (
    <form.Field name="firstName">
      {(field) => <field.TextField label="First name" />}
    </form.Field>
  )
}
```

## Full example

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { FieldInfo, FieldLabel } from './FieldParts'
import { TextField, SelectMenu } from './Presets'

const { fieldComponent } = getFormHookHelpers()

export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput,
    Label: FieldLabel,
    Info: FieldInfo,
    presets: fieldComponent.namespace({
      Select: SelectMenu,
      Text: TextField,
    }),
  },
})

type Language = 'en' | 'de' | 'fr'

function Example() {
  const form = useAppForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      language: 'en' as Language,
    },
  })

  return (
    <>
      <form.Field name="firstName">
        {(field) => (
          <div>
            <field.Label>
              First name
              <field.TextInput />
            </field.Label>
            <field.Info />
          </div>
        )}
      </form.Field>
      <form.Field name="lastName">
        {(field) => <field.presets.Text label="Last name" />}
      </form.Field>
      <form.Field name="language">
        {(field) => (
          <label>
            Language
            <field.presets.Select
              options={[
                { id: 'en', label: 'English' },
                { id: 'de', label: 'Deutsch' },
                { id: 'fr', label: 'Français' },
              ]}
            />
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

interface TextInputProps extends ComponentProps<'input'> {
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
  replaceProperty: 'field',
})
```

```tsx file="FieldParts.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReadonlyFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export function FieldLabel(props: ComponentProps<'label'>) {
  return <label {...props} />
}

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

const { fieldComponent } = getFormHookHelpers()

export const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

```tsx file="Presets.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'
import type { ChangeEvent } from 'react'
import { TextInput } from './TextInput'
import { FieldInfo, FieldLabel } from './FieldParts'

interface TextFieldProps {
  field: FormField<string>
  label: string
}

function TextFieldComponent(props: TextFieldProps) {
  return (
    <div>
      <FieldLabel>
        {props.label}
        <TextInput field={props.field} />
      </FieldLabel>
      <FieldInfo field={props.field} />
    </div>
  )
}

const { fieldComponent } = getFormHookHelpers()

export const TextField = fieldComponent.create({
  component: TextFieldComponent,
  replaceProperty: 'field',
})

interface Option<T extends string> {
  id: T
  label: string
}

interface SelectMenuProps<T extends string> {
  field: FormField<T>
  options: NoInfer<Option<T>>[]
}

function SelectMenuComponent<T extends string>(props: SelectMenuProps<T>) {
  const { field, options } = props

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const option = options.find((option) => option.id === event.target.value)
    if (option) {
      field.handleChange(option.id)
    }
  }

  return (
    <select
      name={field.name}
      value={field.value}
      onBlur={field.handleBlur}
      onChange={handleChange}
      aria-invalid={field.meta.isInvalid}
    >
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

class SelectMenuDefinition extends fieldComponent.generic({
  component: SelectMenuComponent,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

export const SelectMenu = SelectMenuDefinition.createComponent()
```

<!-- ::end:tabs -->
