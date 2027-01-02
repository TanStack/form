import { describe, expectTypeOf, it } from 'vitest'
import { z } from 'zod'
import { formOptions } from '../../src'
import type {
  BaseFormApi,
  BaseFormReader,
  CreateSubmitErrorMapFn,
  CreatedSubmitErrorMap,
  FormApi,
  FormGroupApi,
  FormGroupReader,
  FormGroupState,
  FormReader,
  FormState,
  FormattedValidationError,
  GetFormErrorTypes,
  ParseWithSchema,
  ScopedErrorTypes,
  ValidationFailureItem,
  ValidationIssue,
} from '../../src'

type FormData = { name: string; user: { age: number } }

type Errors = ScopedErrorTypes<{ message: string; code: number }>
type Meta = { draft: boolean }
declare const concrete: FormApi<FormData, Errors, Meta>

function asBaseForm<TData, TError extends ScopedErrorTypes, TMeta>(
  owner: FormApi<TData, TError, TMeta>,
): BaseFormApi {
  return owner
}

const form = asBaseForm(concrete)

describe('Reader assignability', () => {
  it('keeps path reads invariant when a union hides an extra property', () => {
    type Source = { kind: 'a'; extra: number }
    type Target = { kind: 'a' } | { kind: 'b'; extra: string }
    // The second branch would make getFieldValue('extra') look like a string.
    expectTypeOf<Source>().toExtend<Target>()
    expectTypeOf<FormReader<Source, ValidationIssue>>().not.toExtend<
      FormReader<Target, ValidationIssue>
    >()
    expectTypeOf<
      FormGroupReader<Source, BaseFormApi, ValidationIssue>
    >().not.toExtend<FormGroupReader<Target, BaseFormApi, ValidationIssue>>()
    expectTypeOf<FormGroupState<Source, Errors['selfError']>>().toExtend<
      FormGroupState<Target, ValidationIssue>
    >()
  })

  it('widens resolved errors without promising a code on fallback issues', () => {
    type Coded = Errors['selfError']
    type Fallback = FormApi<FormData, ScopedErrorTypes<never, never>>
    expectTypeOf<Fallback['state']['errors']>().toEqualTypeOf<
      Array<ValidationIssue>
    >()
    expectTypeOf<Fallback>().not.toExtend<FormApi<FormData, Errors>>()
    expectTypeOf<Fallback>().not.toExtend<FormReader<FormData, Coded>>()
    expectTypeOf<FormReader<FormData, ValidationIssue>>().not.toExtend<
      FormReader<FormData, Coded>
    >()
    expectTypeOf<FormReader<FormData, Coded>>().toExtend<
      FormReader<FormData, ValidationIssue>
    >()
    expectTypeOf(concrete).toExtend<FormReader<FormData, Coded>>()
  })

  it('widens a group reader’s errors and owner independently', () => {
    type Owner = FormReader<FormData, ValidationIssue>
    type Coded = FormGroupReader<FormData, Owner, Errors['selfError']>
    expectTypeOf<Coded>().toExtend<
      FormGroupReader<FormData, Owner, ValidationIssue>
    >()
    expectTypeOf<Coded>().toExtend<
      FormGroupReader<FormData, BaseFormReader, Errors['selfError']>
    >()
    expectTypeOf<
      FormGroupReader<FormData, Owner, ValidationIssue>
    >().not.toExtend<Coded>()
    expectTypeOf<
      FormGroupApi<FormData, ScopedErrorTypes<never>, Owner>
    >().not.toExtend<Coded>()
  })
})

describe('FormState', () => {
  it('allows wider reads while keeping the form invariant', () => {
    expectTypeOf(concrete.state).toExtend<FormState<unknown, Errors>>()
    expectTypeOf<FormState<unknown, Errors>>().not.toExtend<
      typeof concrete.state
    >()
    expectTypeOf(concrete).not.toExtend<FormApi<unknown, Errors, Meta>>()
  })

  it('prevents direct writes to concrete form snapshots', () => {
    // @ts-expect-error Use form methods to replace values
    concrete.state.values = concrete.defaultValues
    // @ts-expect-error Cannot replace the error array
    concrete.state.errors = []
    // @ts-expect-error Atom snapshots are readonly too
    concrete.store.get().isSubmitting = true
  })
})

describe('BaseFormApi', () => {
  it('accepts forms with custom errors and metadata without widening their types', () => {
    expectTypeOf(concrete).toExtend<BaseFormApi>()
    expectTypeOf(concrete.state.values).toEqualTypeOf<FormData>()
    expectTypeOf(concrete.defaultValues).toEqualTypeOf<FormData>()
    expectTypeOf(concrete.state.errors).toEqualTypeOf<
      Array<Errors['selfError']>
    >()
    concrete.reset(concrete.defaultValues)
    expectTypeOf(concrete.handleSubmit({ draft: true })).toEqualTypeOf<
      Promise<Array<FormattedValidationError<FormData>>>
    >()
    // @ts-expect-error Metadata must match the configured type
    concrete.handleSubmit({ draft: 1 })
  })

  it('exposes shallow readonly state directly and through the store', () => {
    expectTypeOf(form.state).toEqualTypeOf<
      FormState<unknown, ScopedErrorTypes>
    >()
    expectTypeOf(form.store.get()).toEqualTypeOf<
      FormState<unknown, ScopedErrorTypes>
    >()
    expectTypeOf(form.state.canSubmit).toBeBoolean()
    expectTypeOf(form.state.values).toBeUnknown()
    expectTypeOf(form.defaultValues).toBeUnknown()
    expectTypeOf(form.formId).toBeString()
    expectTypeOf(form.state.errors).toEqualTypeOf<Array<ValidationIssue>>()
    expectTypeOf(form.state.errors[0]?.message).toEqualTypeOf<
      string | undefined
    >()
    // @ts-expect-error Cannot replace state
    form.state = concrete.state
    // @ts-expect-error Cannot replace the store
    form.store = concrete.store
    // @ts-expect-error Cannot replace defaults
    form.defaultValues = {}
    // @ts-expect-error Cannot change the identifier
    form.formId = 'other'
    // @ts-expect-error Cannot replace values
    form.state.values = {}
    // @ts-expect-error Atom snapshots are readonly
    form.store.get().isSubmitting = true
  })

  it('restores defaults and submits with configured metadata', () => {
    form.reset()
    form.reset(undefined, { keepSubmission: true })
    // @ts-expect-error Cannot supply replacement values
    form.reset(concrete.defaultValues)
    // @ts-expect-error Cannot override submission metadata
    form.handleSubmit({ draft: true })

    type Result = Promise<Array<FormattedValidationError<unknown>>>
    expectTypeOf(form.handleSubmit()).toEqualTypeOf<Result>()
    form.handleSubmit(undefined)
    expectTypeOf(form.validate('change')).toEqualTypeOf<Result>()
    form.validate('blur')
    // @ts-expect-error Submission validation runs through handleSubmit
    form.validate('submit')
  })

  it('omits field and array operations', () => {
    // @ts-expect-error Cannot read by path
    form.getFieldValue('name')
    // @ts-expect-error Cannot write by path
    form.setFieldValue('name', 'Ada')
    // @ts-expect-error Cannot reset by path
    form.resetField('name')
    // @ts-expect-error Cannot update arrays
    form.pushFieldValue('items', 'Ada')
  })
})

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
