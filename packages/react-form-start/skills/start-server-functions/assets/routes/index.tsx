import { useForm } from '@tanstack/react-form'
import { useFormSubmit } from '@tanstack/react-form-start'
import { createFileRoute } from '@tanstack/react-router'
import { getSignupState, submitSignup } from '../example/actions'
import { options } from '../example/form-options'

export const Route = createFileRoute('/')({
  loader: () => getSignupState(),
  component: SignupForm,
})

function SignupForm() {
  const serverState = Route.useLoaderData()
  const form = useForm({
    ...options,
    serverState,
    onSubmit: useFormSubmit(submitSignup),
  })

  return (
    <form
      method="post"
      action={submitSignup.url}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit().catch(console.error)
      }}
    >
      <form.Field name="username">
        {(field) => (
          <label>
            Username
            <input
              name={field.name}
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
            />
            {field.errors.map((error) => (
              <span role="alert" key={error.message}>
                {error.message}
              </span>
            ))}
          </label>
        )}
      </form.Field>
      <button type="submit">Sign up</button>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Signed up</p>}
      </form.Subscribe>
    </form>
  )
}
