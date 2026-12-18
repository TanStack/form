import { formOptions, useForm } from '@tanstack/react-form'
import { createNextActions, useFormSubmit } from '../../../src'

const options = formOptions({ defaultValues: { name: '' } })
const signup = createNextActions(options, {
  decode: (data) => ({ name: String(data.get('name')).trim() }),
  getValuesToRestore: (value) => value,
  onSubmit: ({ value, createValidationError, reset }) => {
    if (value.name === 'admin') {
      return createValidationError({ fields: { name: 'Name taken' } })
    }
    return reset(undefined, { keepSubmitStatus: true })
  },
})

export function SignupForm() {
  const submit = useFormSubmit(signup)
  const form = useForm({ ...options, ...submit })
  return (
    <form action={submit.action}>
      <form.Field name="name">
        {(field) => (
          <>
            <input
              aria-label="Name"
              name={field.name}
              value={field.value}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            {field.errors.map((error) => (
              <p role="alert" key={error.message}>
                {error.message}
              </p>
            ))}
          </>
        )}
      </form.Field>
      <button type="submit">Submit action</button>
      <button type="button" onClick={() => form.handleSubmit()}>
        Submit values
      </button>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(success) => success && <p>Signed up</p>}
      </form.Subscribe>
    </form>
  )
}
