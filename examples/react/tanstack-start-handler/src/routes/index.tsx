import { useForm } from '@tanstack/react-form'
import { useFormSubmit } from '@tanstack/react-form-start'
import { createFileRoute } from '@tanstack/react-router'
import { TextField } from '../components/TextField'
import { submitSignup } from '../example/actions'
import { signupOptions } from '../example/form-options'

export const Route = createFileRoute('/')({
  server: {
    handlers: {
      POST: async ({ request, next }) => {
        const serverState = await submitSignup({
          data: await request.formData(),
        })

        return next({ context: { serverState } })
      },
    },
  },
  loader: ({ serverContext }) => serverContext?.serverState,
  component: SignupForm,
})

function SignupForm() {
  const serverState = Route.useLoaderData()

  const form = useForm({
    ...signupOptions,
    serverState,
    onSubmit: useFormSubmit(submitSignup),
  })

  return (
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit().catch(console.error)
      }}
    >
      <form.Field name="username">
        {(field) => (
          <TextField field={field} label="Username" autoComplete="username" />
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <TextField
            field={field}
            label="Password"
            type="password"
            autoComplete="new-password"
          />
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting…' : 'Sign up'}
          </button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Sign-up form accepted.</p>}
      </form.Subscribe>
    </form>
  )
}
