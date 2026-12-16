import { useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { decode } from 'decode-formdata'
import { TextField } from '../components/TextField'
import { submitSignup } from '../example/actions'
import { signupOptions } from '../example/form-options'
import type { SignupValues } from '../example/form-options'

export const Route = createFileRoute('/')({
  server: {
    handlers: {
      POST: async ({ request, next }) => {
        const data = await request.formData()
        const { username, password } = decode<SignupValues>(data)

        const serverState = await submitSignup({
          data: { value: { username, password }, native: true },
        })
        return next({ context: { serverState } })
      },
    },
  },
  loader: ({ serverContext }) => ({
    serverState: serverContext?.serverState,
  }),
  component: SignupForm,
})

function SignupForm() {
  const { serverState } = Route.useLoaderData()
  const submit = useServerFn(submitSignup)

  const form = useForm({
    ...signupOptions,
    serverState,
    onSubmit: ({ value }) => submit({ data: { value } }),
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
