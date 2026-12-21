import { formOptions, useForm } from '@tanstack/react-form'
import { expectTypeOf, it } from 'vitest'
import { createNextActions, useFormSubmit } from '../../../src'

const options = formOptions({ defaultValues: { name: '' } })
const signup = createNextActions(options, {
  decode: (data) => ({ name: String(data.get('name')) }),
  getValuesToRestore: () => undefined,
  onSubmit: ({ value, createOutput, createValidationError }) => {
    if (!value.name)
      return createValidationError({ message: 'Required', code: 42 })
    return createOutput({ length: value.name.length })
  },
})

it('preserves submit values, success data and errors through useForm', () => {
  function SignupForm() {
    const submit = useFormSubmit(signup)
    expectTypeOf(submit.serverState).toEqualTypeOf<
      Awaited<ReturnType<typeof signup.submit>> | undefined
    >()
    expectTypeOf(submit.onSubmit).parameters.toEqualTypeOf<
      [{ value: { name: string } }]
    >()
    expectTypeOf(submit.onSubmit).returns.toEqualTypeOf<
      ReturnType<typeof signup.submit>
    >()
    if (submit.serverState?.success) {
      expectTypeOf(submit.serverState.data).toEqualTypeOf<{ length: number }>()
    }
    const form = useForm({ ...options, ...submit })
    expectTypeOf(form.state.errors).toEqualTypeOf<
      Array<{ message: string; code: number }>
    >()
    return <form action={submit.action} />
  }

  expectTypeOf(SignupForm).returns.toMatchTypeOf<React.ReactElement>()
})
