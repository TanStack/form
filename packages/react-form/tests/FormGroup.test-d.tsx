import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { useForm } from '../src'
import type {
  DeepKeys,
  FieldApi,
  FormGroupApi,
  ScopedErrorTypes,
  StandardSchemaV1Issue,
  SubmitResetFn,
  ValidationIssue,
} from '../src'

type FieldErrorOf<TField> =
  TField extends FieldApi<any, infer TFieldError, any> ? TFieldError : never

type FormGroupErrorTypesOf<TGroup> =
  TGroup extends FormGroupApi<any, infer TGroupErrorTypes, any>
    ? TGroupErrorTypes
    : never

function FormGroupTypes() {
  const form = useForm({
    defaultValues: {
      guestDetails: {
        name: '',
        emails: [''],
      },
      budget: 0,
    },
    validators: [
      {
        triggers: [],
        run: () => ({
          form: { message: '', fromForm: true as const },
          fields: {},
        }),
      },
    ],
    onSubmit: ({ reset, value }) => {
      expectTypeOf(reset).toEqualTypeOf<SubmitResetFn<typeof value>>()
      // @ts-expect-error Replacement values must be complete
      reset({ budget: 2 })
      return 'submitted' as const
    },
    onSubmitInvalid: ({ reset, value }) => {
      expectTypeOf(reset).toEqualTypeOf<SubmitResetFn<typeof value>>()
    },
  })

  return (
    <form.FormGroup
      name="guestDetails"
      validators={[
        {
          triggers: [],
          run: ({ value }) => {
            value.name
            value.emails
            // @ts-expect-error group validators receive the group value, not the root form value
            value.budget
            const invalidFields = {
              // @ts-expect-error group validator field paths are relative to the group value
              budget: { message: '' },
            } satisfies Partial<
              Record<DeepKeys<typeof value>, { message: string }>
            >
            void invalidFields
            return {
              fields: {
                name: { message: '', fromGroup: true as const },
              },
            }
          },
        },
      ]}
    >
      {(group) => {
        // @ts-expect-error Removed reset option
        form.reset(undefined, { updateDefaultValues: false })
        expectTypeOf(form.state.isSubmitted).toEqualTypeOf<boolean>()
        group.reset(undefined, {
          keepSubmission: true,
          keepSubmissionAttempts: true,
        })
        group.reset({ name: '', emails: [] }, { keepDefaultValues: true })
        // @ts-expect-error Options belong in the second argument
        group.reset({ keepSubmission: true })
        expectTypeOf(group.store.get().values.name).toEqualTypeOf<string>()
        group.state.values.name
        expectTypeOf(group.state.isTouched).toEqualTypeOf<boolean>()
        expectTypeOf(group.state.isDirty).toEqualTypeOf<boolean>()
        expectTypeOf(group.state.isPristine).toEqualTypeOf<boolean>()
        expectTypeOf(group.form.state.values.budget).toEqualTypeOf<number>()
        expectTypeOf<FormGroupErrorTypesOf<typeof group>>().toEqualTypeOf<
          ScopedErrorTypes<never, { message: string; fromGroup: true }>
        >()
        // @ts-expect-error group state values are scoped to guestDetails
        group.state.values.budget
        // @ts-expect-error isDefaultValue is exposed on form state and field meta, not group state
        group.state.isDefaultValue

        return (
          <>
            <group.Field name="name">
              {(field) => {
                expectTypeOf(field.store.get().value).toEqualTypeOf<string>()
                expectTypeOf(
                  field.form.state.values.budget,
                ).toEqualTypeOf<number>()
                expectTypeOf(field.errors).toEqualTypeOf<
                  Array<GroupValidationError>
                >()
                expectTypeOf<
                  FieldErrorOf<typeof field>
                >().toEqualTypeOf<GroupValidationError>()
                return null
              }}
            </group.Field>
            <group.Field
              name="name"
              listeners={[
                {
                  triggers: [],
                  run: ({ fieldApi }) => {
                    expectTypeOf(fieldApi.errors).toEqualTypeOf<
                      Array<GroupValidationError>
                    >()
                  },
                },
              ]}
            >
              {() => null}
            </group.Field>
            <group.ArrayField name="emails">{() => null}</group.ArrayField>

            {/* @ts-expect-error field names are scoped to the group value */}
            <group.Field name="budget">{() => null}</group.Field>

            {/* @ts-expect-error ArrayField only accepts array-valued group paths */}
            <group.ArrayField name="name">{() => null}</group.ArrayField>
          </>
        )
      }}
    </form.FormGroup>
  )
}

type GuestDetails = {
  name: string
  emails: Array<string>
}

type GroupValidationError = {
  message: string
  fromGroup: true
}

const guestDetailsSchema = z
  .object({
    name: z.string(),
    emails: z.array(z.string()),
  })
  .transform(({ name }) => ({ nameLength: name.length }))

function FormGroupSubmitTypes() {
  const form = useForm({
    defaultValues: {
      guestDetails: {
        name: '',
        emails: [''],
      },
    },
  })

  return (
    <form.FormGroup
      name="guestDetails"
      validators={[
        { run: guestDetailsSchema, triggers: [] },
        {
          run: guestDetailsSchema,
          skipOnSubmit: true,
          triggers: [],
        },
      ]}
      onSubmit={({ validatorOutputs, groupApi, reset }) => {
        expectTypeOf(reset).toEqualTypeOf<SubmitResetFn<GuestDetails>>()
        reset(groupApi.value)
        // @ts-expect-error Only ordinary resets accept keepSubmission
        reset(undefined, { keepSubmission: true })
        expectTypeOf(validatorOutputs['length']).toEqualTypeOf<2>()
        expectTypeOf(validatorOutputs[0]).toEqualTypeOf<{
          nameLength: number
        }>()
        expectTypeOf(validatorOutputs[1]).toEqualTypeOf<undefined>()
        expectTypeOf<FormGroupErrorTypesOf<typeof groupApi>>().toEqualTypeOf<
          ScopedErrorTypes<StandardSchemaV1Issue, StandardSchemaV1Issue>
        >()
      }}
      onSubmitInvalid={(context) => {
        expectTypeOf(context.reset).toEqualTypeOf<SubmitResetFn<GuestDetails>>()
        expectTypeOf(context.reason).toEqualTypeOf<'validation' | 'exception'>()
        expectTypeOf(context.source).toEqualTypeOf<'validators' | 'onSubmit'>()
        expectTypeOf(context.error).toEqualTypeOf<unknown>()
        expectTypeOf(context.preventThrow).toEqualTypeOf<() => void>()
        expectTypeOf(context.value).toEqualTypeOf<GuestDetails>()
        expectTypeOf(
          context.formApi.state.values.guestDetails,
        ).toEqualTypeOf<GuestDetails>()
        expectTypeOf<
          FormGroupErrorTypesOf<typeof context.groupApi>
        >().toEqualTypeOf<
          ScopedErrorTypes<StandardSchemaV1Issue, StandardSchemaV1Issue>
        >()
      }}
    >
      {(group) => {
        void group.validate('change')
        void group.validate('blur')
        return null
      }}
    </form.FormGroup>
  )
}

function FormGroupSubscribeTypes() {
  const form = useForm({
    defaultValues: {
      guestDetails: {
        name: '',
        emails: [''],
      },
      budget: 0,
    },
  })

  return (
    <form.FormGroup
      name="guestDetails"
      validators={[
        {
          triggers: [],
          run: () => ({
            form: {
              message: '',
              fromGroup: true as const,
            },
            fields: {},
          }),
        },
      ]}
    >
      {(group) => (
        <>
          <group.Subscribe
            selector={(state) => {
              expectTypeOf(state.values).toEqualTypeOf<GuestDetails>()
              // @ts-expect-error selector values are scoped to guestDetails
              state.values.budget
              return state.values
            }}
          >
            {(values) => {
              expectTypeOf(values).toEqualTypeOf<GuestDetails>()
              return null
            }}
          </group.Subscribe>

          <group.Subscribe
            selector={(state) => {
              expectTypeOf(state.errors).toEqualTypeOf<
                Array<GroupValidationError>
              >()
              return state.errors
            }}
            when={(errors) => {
              expectTypeOf(errors).toEqualTypeOf<Array<GroupValidationError>>()
              return errors.length > 0
            }}
          >
            {(errors) => {
              expectTypeOf(errors).toEqualTypeOf<Array<GroupValidationError>>()
              return null
            }}
          </group.Subscribe>

          <group.Subscribe selector={(state) => state.meta}>
            {(meta) => {
              expectTypeOf(meta).toBeUnknown()
              return null
            }}
          </group.Subscribe>

          <group.Subscribe
            selector={(state) => {
              expectTypeOf(state.isTouched).toEqualTypeOf<boolean>()
              expectTypeOf(state.isDirty).toEqualTypeOf<boolean>()
              expectTypeOf(state.isPristine).toEqualTypeOf<boolean>()
              expectTypeOf(state.isValid).toEqualTypeOf<boolean>()
              expectTypeOf(state.isInvalid).toEqualTypeOf<boolean>()
              expectTypeOf(state.canSubmit).toEqualTypeOf<boolean>()
              expectTypeOf(state.isSubmitting).toEqualTypeOf<boolean>()
              expectTypeOf(state.isSubmitted).toEqualTypeOf<boolean>()
              expectTypeOf(state.isSubmitSuccessful).toEqualTypeOf<boolean>()
              expectTypeOf(state.isValidating).toEqualTypeOf<boolean>()
              expectTypeOf(state.submissionAttempts).toEqualTypeOf<number>()

              return {
                isSubmitting: state.isSubmitting,
                submissionAttempts: state.submissionAttempts,
              }
            }}
          >
            {(status) => {
              expectTypeOf(status.isSubmitting).toEqualTypeOf<boolean>()
              expectTypeOf(status.submissionAttempts).toEqualTypeOf<number>()
              return null
            }}
          </group.Subscribe>
        </>
      )}
    </form.FormGroup>
  )
}

function FormGroupSubscribeWithoutGroupErrorsTypes() {
  const form = useForm({
    defaultValues: {
      guestDetails: {
        name: '',
      },
    },
  })

  return (
    <form.FormGroup
      name="guestDetails"
      validators={[
        {
          triggers: [],
          run: () => ({
            fields: {
              name: { message: '' },
            },
          }),
        },
      ]}
    >
      {(group) => (
        <group.Subscribe
          selector={(state) => {
            expectTypeOf(state.errors).toEqualTypeOf<Array<ValidationIssue>>()
            return state.errors
          }}
        >
          {(errors) => {
            expectTypeOf(errors).toEqualTypeOf<Array<ValidationIssue>>()
            return null
          }}
        </group.Subscribe>
      )}
    </form.FormGroup>
  )
}

function FormGroupWithoutValidatorsTypes() {
  const form = useForm({
    defaultValues: {
      guestDetails: {
        name: '',
      },
    },
    validators: [],
  })

  return (
    <form.FormGroup name="guestDetails">
      {(group) => {
        expectTypeOf<FormGroupErrorTypesOf<typeof group>>().toEqualTypeOf<
          ScopedErrorTypes<never, never>
        >()
        expectTypeOf(group.state.errors).toEqualTypeOf<Array<ValidationIssue>>()
        return null
      }}
    </form.FormGroup>
  )
}

function RootFieldTypes() {
  const form = useForm({
    defaultValues: {
      guestDetails: {
        name: '',
      },
    },
  })

  expectTypeOf(
    form.store.get().values.guestDetails.name,
  ).toEqualTypeOf<string>()

  return (
    <form.Field
      name="guestDetails.name"
      listeners={[
        {
          triggers: [],
          run: ({ fieldApi }) => {
            expectTypeOf(fieldApi.errors).toEqualTypeOf<
              Array<ValidationIssue>
            >()
          },
        },
      ]}
    >
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<Array<ValidationIssue>>()
        return null
      }}
    </form.Field>
  )
}

function RootSubscribeTypes() {
  const form = useForm({
    defaultValues: { name: '' },
  })

  return (
    <form.Subscribe
      selector={(state) => [state.values.name, state.submissionAttempts]}
    >
      {(selected) => {
        expectTypeOf(selected).toEqualTypeOf<readonly [string, number]>()
        return null
      }}
    </form.Subscribe>
  )
}

void FormGroupTypes
void FormGroupSubmitTypes
void FormGroupSubscribeTypes
void FormGroupSubscribeWithoutGroupErrorsTypes
void FormGroupWithoutValidatorsTypes
void RootFieldTypes
void RootSubscribeTypes
