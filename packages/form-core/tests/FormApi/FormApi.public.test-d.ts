import { describe, expectTypeOf, it } from 'vitest'
import { z } from 'zod'
import { formOptions } from '../../src'
import type {
  CreateSubmitErrorMapFn,
  CreatedSubmitErrorMap,
  GetFormErrorTypes,
  ParseWithSchema,
  ValidationFailureItem,
  ValidationIssue,
} from '../../src'

type FormData = { name: string; user: { age: number } }

describe('FormSubmitContext', () => {
  it('infers mutable submission error maps and restricts their field paths', () => {
    const options = formOptions({
      defaultValues: { name: '', user: { age: 0 } },
      onSubmit: ({ createErrorMap, parseWithSchema }) => {
        expectTypeOf(createErrorMap).toEqualTypeOf<
          CreateSubmitErrorMapFn<FormData>
        >()
        expectTypeOf(parseWithSchema).toEqualTypeOf<
          ParseWithSchema<FormData, CreatedSubmitErrorMap<FormData>>
        >()

        const errors = createErrorMap({ form: 'Submission failed' })

        expectTypeOf(errors.fields.name).toEqualTypeOf<
          Array<ValidationFailureItem> | undefined
        >()
        errors.addFormError('Please check the form')
        errors.addFieldError('name', 'Name is required')
        errors.addFieldError('user.age', { message: 'Age is required' })
        // @ts-expect-error Submission error methods require valid form field paths.
        errors.addFieldError('missing', 'Missing')
        errors.fields.name = ['Name is required']
        errors.fields['user.age'] = [{ message: 'Age is required' }]
        // @ts-expect-error Submission error maps require valid form field paths.
        errors.fields.missing = ['Missing']
        // @ts-expect-error Initial error maps require valid form field paths.
        createErrorMap({ fields: { missing: 'Missing' } })
        // @ts-expect-error Initial errors must be supplied as an error map.
        createErrorMap([{ message: 'Name is required', path: ['name'] }])

        return errors
      },
    })

    type SubmitReturn = ReturnType<NonNullable<typeof options.onSubmit>>
    expectTypeOf<
      GetFormErrorTypes<[], SubmitReturn>['selfError']
    >().toEqualTypeOf<ValidationIssue>()
    expectTypeOf<
      GetFormErrorTypes<[], SubmitReturn>['subfieldError']
    >().toEqualTypeOf<ValidationIssue>()
  })

  it('infers mutable schema submission errors', () => {
    const options = formOptions({
      defaultValues: { name: '', user: { age: 0 } },
      onSubmit: ({ parseWithSchema }) =>
        parseWithSchema(
          z.object({
            name: z.string().min(1),
            user: z.object({ age: z.number() }),
          }),
        ).errors,
    })

    type SubmitReturn = ReturnType<NonNullable<typeof options.onSubmit>>
    expectTypeOf<
      GetFormErrorTypes<[], SubmitReturn>['selfError']
    >().toEqualTypeOf<ValidationIssue>()
    expectTypeOf<
      GetFormErrorTypes<[], SubmitReturn>['subfieldError']
    >().toEqualTypeOf<ValidationIssue>()
  })
})
