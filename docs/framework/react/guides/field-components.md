---
id: field-components
title: Field Components
---

Most forms reuse the same components. The [Splitting Forms guide](./splitting-forms) covers the basics of extracting boilerplate into separate components. For example, we can extract an `input` element that uses the field's value and methods:

```tsx file="TextInput.tsx" fixture=react
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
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
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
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

Field components remove the need to pass the `field` prop and filter which components are available for each field type. They support two matching modes:

### Strict field components

We want `TextInput` to accept only `string` fields. Strict matching rejects:

- Broader types like `string | null`, because our text input cannot handle `null`.
- Narrower types like `'a' | 'b'`. Our text input accepts any string, so it isn't suitable for dropdown fields limited to these values.

To pass the field to `TextInput` automatically, we'll use the `fieldComponent` helper.

```tsx file="TextInput.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
}

function TextInputComponent(props: TextInputProps) {
  return (
    <input
    // ... the boilerplate code from earlier
    />
  )
}

const { fieldComponent } = getFormHookHelpers()

// The field will be supplied through the `field` prop.
// Call `.strict()` first, then pass the component options to the returned function.
export const TextInput = fieldComponent.strict()({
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
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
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

// The field will be supplied through the `field` prop.
// Call `.strict()` first, then pass the component options to the returned function.
export const TextInput = fieldComponent.strict()({
  component: TextInputComponent,
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

And we're done! At the bottom of the page, you can see a larger snippet with some example components.

> [!IMPORTANT] Field components usage
> Components created with `fieldComponent` access the field through React context provided by `createFormHook`. Rendering them outside that context throws an error.

### Loose field components

Let's say we have a `FieldInfo` component that renders any field's errors.
We want `FieldInfo` to accept `any` field, but it doesn't use the field's value. Loose mode is ideal for this because:

- Broader types would be rejected. In this case, there is no broader type than `any`.
- Narrower types like `string` are allowed.

To pass the field to `FieldInfo` automatically, we'll use the `fieldComponent` helper.

```tsx file="FieldInfo.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReactFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  field: ReactFormField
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

// The field will be supplied through the `field` prop.
// Call `.loose()` first, then pass the component options to the returned function.
export const FieldInfo = fieldComponent.loose()({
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
import type { ReactFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  field: ReactFormField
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

// The field will be supplied through the `field` prop.
// Call `.loose()` first, then pass the component options to the returned function.
export const FieldInfo = fieldComponent.loose()({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

And we're done! At the bottom of the page, you can see a larger snippet with some example components.

> [!NOTE] Are loose fields dangerous?
> Strict mode is type safe because a component that accepts a string field can both **read** any string from `field.value` and **send** any string to `field.handleChange`.
>
> Loose mode makes reading safe, but **calling `field.handleChange` is dangerous**. Use loose mode sparingly.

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

Let's say we've created `TextInput`, `Label`, and `FieldInfo` field components. While having granular control is great, we'll often use the same pattern for text fields. We can group them into a preset `TextField` component.

The field context is also available to nested components. All three components can access it directly, so `TextField` doesn't need its own `field` prop:

<!-- ::start:tabs variant="files" -->

```tsx file="TextField.tsx" fixture=reactFormHookHelpers
import { TextInput } from './TextInput'
import { FieldInfo, FieldLabel } from './FieldParts'

interface TextFieldProps {
  label: string
}

function TextFieldComponent(props: TextFieldProps) {
  return (
    <div>
      <FieldLabel>{props.label}</FieldLabel>
      <TextInput />
      <FieldInfo />
    </div>
  )
}

// Specify `string` explicitly because there's no `field` prop
// to infer the expected type from.
export const TextField = fieldComponent.strict<string>()({
  component: TextFieldComponent,
})
```

```tsx file="TextInput.tsx" fixture=reactFormHookHelpers
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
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

export const TextInput = fieldComponent.strict()({
  component: TextInputComponent,
  replaceProperty: 'field',
})
```

```tsx file="FieldParts.tsx" fixture=reactFormHookHelpers
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export function FieldLabel(props: ComponentProps<'label'>) {
  return <label {...props} />
}

interface FieldInfoProps {
  field: ReactFormField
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

export const FieldInfo = fieldComponent.loose()({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

<!-- ::end:tabs -->

### Namespaced components

Let's assume we've created many components and presets. It's now hard to distinguish presets from individual components (`TextField` vs. `TextInput`).

To make them easier to organize and use, you can create nested objects within `fieldComponents`. Let's put `TextField` into a preset namespace:

```ts
import { createFormHook } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { TextField } from './TextField'

const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput, // <field.TextInput />

    presets: {
      // Filtering still applies to nested components.
      Text: TextField, // <field.presets.Text />
    },
  },
})
```

### Memoization and lazy loading

Field components support both `React.memo` and `React.lazy`. You can use `fieldComponent` before or after either wrapper:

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
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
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

const TextInput = fieldComponent.strict()({
  component: TextInputComponent,
  replaceProperty: 'field',
})

export default TextInput
```

<!-- ::end:tabs -->

## Preserve generic props

Replacing the `field` prop can cause components to lose their generic behavior. For example, let's say you have a select menu whose `options` property depends on the field's type:

```ts
import { getFormHookHelpers } from '@tanstack/react-form'
import type { ReactFormField } from '@tanstack/react-form'

interface Option<T extends string> {
  id: T
  label: string
}

interface SelectMenuProps<T extends string> {
  // If the field has the type 'a' | 'b', only those options are available.
  field: ReactFormField<T>
  options: NoInfer<Option<T>>[]
}

function SelectMenu<T extends string>(props: SelectMenuProps<T>) {
  // ...
  return null
}

const { fieldComponent } = getFormHookHelpers()

// The field value type is now always `string`.
const Failed = fieldComponent.loose()({
  component: SelectMenu,
  // A TypeScript limitation prevents preserving the generic type
  // when replacing this property.
  replaceProperty: 'field',
})

// Either import the component directly or keep the `field` property:
const Okay = fieldComponent.loose()({
  component: SelectMenu,
})
```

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
import { createFormHook } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { FieldInfo, FieldLabel } from './FieldParts'
import { TextField, SelectMenu } from './Presets'

export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextInput,
    Label: FieldLabel,
    Info: FieldInfo,
    presets: {
      Select: SelectMenu,
      Text: TextField,
    },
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
            <field.Label>First name</field.Label>
            <field.TextInput />
            <field.Info />
          </div>
        )}
      </form.Field>
      <form.Field name="lastName">
        {(field) => <field.presets.Text label="Last name" />}
      </form.Field>
      <form.Field name="language">
        {(field) => (
          <field.presets.Select
            field={field}
            options={[
              { id: 'en', label: 'English' },
              { id: 'de', label: 'Deutsch' },
              { id: 'fr', label: 'Français' },
            ]}
          />
        )}
      </form.Field>
    </>
  )
}
```

```tsx file="TextInput.tsx" fixture=reactFormHookHelpers
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

interface TextInputProps extends ComponentProps<'input'> {
  field: ReactFormField<string>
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

export const TextInput = fieldComponent.strict()({
  component: TextInputComponent,
  replaceProperty: 'field',
})
```

```tsx file="FieldParts.tsx" fixture=reactFormHookHelpers
import type { ReactFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

export function FieldLabel(props: ComponentProps<'label'>) {
  return <label {...props} />
}

interface FieldInfoProps {
  field: ReactFormField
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

export const FieldInfo = fieldComponent.loose()({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
```

```tsx file="Presets.tsx" fixture=reactFormHookHelpers
import type { ReactFormField } from '@tanstack/react-form'
import type { ChangeEvent } from 'react'
import { TextInput } from './TextInput'
import { FieldInfo, FieldLabel } from './FieldParts'

interface TextFieldProps {
  label: string
}

function TextFieldComponent(props: TextFieldProps) {
  return (
    <div>
      <FieldLabel>{props.label}</FieldLabel>
      <TextInput />
      <FieldInfo />
    </div>
  )
}

export const TextField = fieldComponent.strict<string>()({
  component: TextFieldComponent,
})

interface Option<T extends string> {
  id: T
  label: string
}

interface SelectMenuProps<T extends string> {
  field: ReactFormField<T>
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

// Keep the field prop to preserve the component's generic type.
export const SelectMenu = fieldComponent.loose()({
  component: SelectMenuComponent,
})
```

<!-- ::end:tabs -->
