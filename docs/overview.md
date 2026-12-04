---
id: overview
title: Overview
---

TanStack Form is the ultimate solution for handling forms in web applications, providing a powerful and flexible approach to form management. Designed with first-class TypeScript support, headless UI components, and a framework-agnostic design, it streamlines form handling and ensures a seamless experience across various front-end frameworks.

## Motivation

Most web frameworks do not offer a comprehensive solution for form handling, leaving developers to create their own custom implementations or rely on less-capable libraries. This often results in a lack of consistency, poor performance, and increased development time. TanStack Form aims to address these challenges by providing an all-in-one solution for managing forms that is both powerful and easy to use.

With TanStack Form, developers can tackle common form-related challenges such as:

- Reactive data binding and state management
- Complex validation and error handling
- Accessibility and responsive design
- Internationalization and localization
- Cross-platform compatibility and custom styling

By providing a complete solution for these challenges, TanStack Form empowers developers to build robust and user-friendly forms with ease.

## Enough talk, show me some code already!

<!-- ::start:framework -->

# React

In the example below, you can see TanStack Form in action with the React framework adapter:

<!-- ::start:tabs variant="files" -->

```tsx fixture=react file="App.tsx"
import { useForm } from '@tanstack/react-form'
import { FieldInfo } from './FieldInfo'
import { TextInput } from './TextInput'

export default function App() {
  const form = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
    },
    onSubmit: async ({ value }) => {
      // Do something with the validated form values
      console.log(value)
    },
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        // Validate the form before calling onSubmit.
        void form.handleSubmit().catch(console.error)
      }}
    >
      {/* A type-safe field component*/}
      <form.Field
        name="firstName"
        validators={[
          {
            // Validate on change as well as on submit.
            triggers: ['change'],
            run: ({ value }) => {
              if (value.trim().length === 0) {
                return 'Enter your first name'
              }
              return undefined
            },
          },
        ]}
      >
        {(field) => (
          <div>
            {/* Use your own markup and UI libraries! */}
            <label htmlFor={field.name}>First name</label>
            <TextInput field={field} />
            <FieldInfo field={field} />
          </div>
        )}
      </form.Field>

      <form.Field name="lastName">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Last name</label>
            <TextInput field={field} />
            <FieldInfo field={field} />
          </div>
        )}
      </form.Field>

      {/* Re-render this button when the selected state changes. */}
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting]}
      >
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        )}
      </form.Subscribe>
      {/* Restore default values and clear validation and interaction state. */}
      <button
        type="reset"
        onClick={(event) => {
          event.preventDefault()
          form.reset()
        }}
      >
        Reset
      </button>
    </form>
  )
}
```

```tsx fixture=react file="TextInput.tsx"
import type { FieldWithValue } from '@tanstack/react-form'

export function TextInput({ field }: { field: FieldWithValue<string> }) {
  return (
    <input
      id={field.name}
      name={field.name}
      value={field.value}
      onChange={(event) => field.handleChange(event.target.value)}
      onBlur={field.handleBlur}
    />
  )
}
```

```tsx fixture=react file="FieldInfo.tsx"
import type { AnyFieldApi } from '@tanstack/react-form'

export function FieldInfo({ field }: { field: AnyFieldApi }) {
  if (field.meta.isValid) return null

  return (
    <p role="alert">{field.errors.map((error) => error.message).join(', ')}</p>
  )
}
```

<!-- ::end:tabs -->

# Preact

In the example below, you can see TanStack Form in action with the Preact framework adapter:

<!-- ::start:tabs variant="files" -->

```tsx fixture=preact file="App.tsx"
import { useForm } from '@tanstack/preact-form'
import { FieldInfo } from './FieldInfo'
import { TextInput } from './TextInput'

export default function App() {
  const form = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
    },
    onSubmit: async ({ value }) => {
      // Do something with the validated form values
      console.log(value)
    },
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        // Validate the form before calling onSubmit.
        void form.handleSubmit().catch(console.error)
      }}
    >
      {/* A type-safe field component*/}
      <form.Field
        name="firstName"
        validators={[
          {
            // Validate on change as well as on submit.
            triggers: ['change'],
            run: ({ value }) => {
              if (value.trim().length === 0) {
                return 'Enter your first name'
              }
              return undefined
            },
          },
        ]}
      >
        {(field) => (
          <div>
            {/* Use your own markup and UI libraries! */}
            <label htmlFor={field.name}>First name</label>
            <TextInput field={field} />
            <FieldInfo field={field} />
          </div>
        )}
      </form.Field>

      <form.Field name="lastName">
        {(field) => (
          <div>
            <label htmlFor={field.name}>Last name</label>
            <TextInput field={field} />
            <FieldInfo field={field} />
          </div>
        )}
      </form.Field>

      {/* Re-render this button when the selected state changes. */}
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting]}
      >
        {([canSubmit, isSubmitting]) => (
          <button type="submit" disabled={!canSubmit}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        )}
      </form.Subscribe>
      {/* Restore default values and clear validation and interaction state. */}
      <button
        type="reset"
        onClick={(event) => {
          event.preventDefault()
          form.reset()
        }}
      >
        Reset
      </button>
    </form>
  )
}
```

```tsx fixture=preact file="TextInput.tsx"
import type { FieldWithValue } from '@tanstack/preact-form'

// This file provides the UI. Use any UI library you prefer.
export function TextInput({ field }: { field: FieldWithValue<string> }) {
  return (
    <input
      id={field.name}
      name={field.name}
      value={field.value}
      onInput={(event) => field.handleChange(event.currentTarget.value)}
      onBlur={field.handleBlur}
    />
  )
}
```

```tsx fixture=preact file="FieldInfo.tsx"
import type { AnyFieldApi } from '@tanstack/preact-form'

// This file provides the UI. Use any UI library you prefer.
export function FieldInfo({ field }: { field: AnyFieldApi }) {
  if (field.meta.isValid) return null

  return (
    <p role="alert">{field.errors.map((error) => error.message).join(', ')}</p>
  )
}
```

<!-- ::end:tabs -->

# Vue

# Angular

# Solid

# Lit

# Svelte

<!-- ::end:framework -->

## Next steps

Use [Installation](./installation) to set up your framework package. The
[Form API](./reference/interfaces/FormApi) and
[Field API](./reference/interfaces/FieldApi) references describe the methods and
state available as you extend your form.
