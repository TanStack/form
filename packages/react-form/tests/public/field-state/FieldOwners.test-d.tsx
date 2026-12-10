import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, useForm } from '../../../src'
import type {
  FormApi,
  FormGroupApi,
  HandleSubmitFn,
  ReactFormGroupApi,
  ScopedErrorTypes,
} from '../../../src'

type Values = {
  title: string
  count: number
  details: { name: string; age: number }
}
type Meta = { intent: 'save' | 'publish' }
type FormError = { message: string; source: 'form' }
type FormFieldError = { message: string; source: 'form-field' }
type GroupError = { message: string; source: 'group' }
type GroupFieldError = { message: string; source: 'group-field' }
type FieldError = { message: string; source: 'field' }
type Owner = FormApi<Values, ScopedErrorTypes<FormError, FormFieldError>, Meta>

type GroupErrorsOf<TGroup> =
  TGroup extends ReactFormGroupApi<any, infer TGroupError, any, any>
    ? TGroupError
    : never

export function FieldAndGroupOwners() {
  const form = useForm({
    defaultValues: {
      title: '',
      count: 0,
      details: { name: '', age: 0 },
    },
    onSubmitMeta: { intent: 'save' } as Meta,
    validators: [
      {
        run: () => ({
          form: { message: 'Invalid form', source: 'form' as const },
          fields: {
            'details.name': {
              message: 'Invalid name',
              source: 'form-field' as const,
            },
          },
        }),
      },
    ],
    onSubmit: () => {},
  })

  return (
    <>
      <form.Field name="title">
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<string>()
          expectTypeOf(field.form).toEqualTypeOf<Owner>()
          expectTypeOf(field.errors).toEqualTypeOf<Array<FormFieldError>>()
          expectTypeOf(
            field.form.getFieldValue('title'),
          ).toEqualTypeOf<string>()
          field.handleChange('Title')
          field.handleChange((value) => {
            expectTypeOf(value).toEqualTypeOf<string>()
            return value.trim()
          })
          // @ts-expect-error A string field rejects numeric values.
          field.handleChange(1)
          // @ts-expect-error An updater must return the field's value type.
          field.handleChange(() => 1)
          field.form.setFieldValue('count', 1)
          // @ts-expect-error The owning form retains each path's value type.
          field.form.setFieldValue('count', 'one')
          // @ts-expect-error The owning form rejects unknown paths.
          field.form.getFieldValue('missing')
          return null
        }}
      </form.Field>
      {/* @ts-expect-error Field creation rejects unknown form paths. */}
      <form.Field name="missing">{() => null}</form.Field>
      {/* @ts-expect-error Group creation rejects unknown form paths. */}
      <form.FormGroup name="missing">{() => null}</form.FormGroup>
      <form.FormGroup
        name="details"
        validators={[
          {
            run: ({ value }) => {
              expectTypeOf(value).toEqualTypeOf<Values['details']>()
              return {
                form: { message: 'Invalid group', source: 'group' as const },
                fields: {
                  name: {
                    message: 'Invalid name',
                    source: 'group-field' as const,
                  },
                },
              }
            },
          },
        ]}
        onSubmit={({ value, groupApi, formApi }) => {
          expectTypeOf(value).toEqualTypeOf<Values['details']>()
          expectTypeOf(groupApi.value).toEqualTypeOf<Values['details']>()
          expectTypeOf(groupApi.form).toEqualTypeOf<Owner>()
          expectTypeOf(groupApi.handleSubmit).toEqualTypeOf<
            HandleSubmitFn<Values['details'], Meta>
          >()
          expectTypeOf(formApi).toEqualTypeOf<Owner>()
        }}
      >
        {(group) => {
          expectTypeOf(group.value).toEqualTypeOf<Values['details']>()
          expectTypeOf(group.state.errors).toEqualTypeOf<Array<GroupError>>()
          expectTypeOf(group.form).toEqualTypeOf<Owner>()
          expectTypeOf<GroupErrorsOf<typeof group>>().toEqualTypeOf<
            ScopedErrorTypes<GroupError, GroupFieldError>
          >()
          expectTypeOf(group).toExtend<
            ReactFormGroupApi<
              Values['details'],
              ScopedErrorTypes<GroupError, GroupFieldError>,
              any,
              {}
            >
          >()
          const groupWithUnknownOwner: FormGroupApi<
            Values['details'],
            ScopedErrorTypes<GroupError, GroupFieldError>,
            unknown
          > = group
          groupWithUnknownOwner.handleSubmit({ intent: 'publish' })
          expectTypeOf(group.handleSubmit).toEqualTypeOf<
            HandleSubmitFn<Values['details'], Meta>
          >()

          return (
            <>
              <group.Field
                name="name"
                validators={[
                  {
                    watchFields: ['age'],
                    run: ({ value, fieldApi }) => {
                      expectTypeOf(value).toEqualTypeOf<string>()
                      expectTypeOf(fieldApi.value).toEqualTypeOf<string>()
                      return {
                        message: 'Invalid field',
                        source: 'field' as const,
                      }
                    },
                  },
                ]}
                listeners={[
                  {
                    triggers: ['change'],
                    run: ({ value, fieldApi }) => {
                      expectTypeOf(value).toEqualTypeOf<string>()
                      expectTypeOf(fieldApi.form).toEqualTypeOf<Owner>()
                      expectTypeOf(fieldApi.errors).toEqualTypeOf<
                        Array<FormFieldError | GroupFieldError | FieldError>
                      >()
                    },
                  },
                ]}
              >
                {(field) => {
                  expectTypeOf(field.value).toEqualTypeOf<string>()
                  expectTypeOf(field.form).toEqualTypeOf<Owner>()
                  expectTypeOf(field.errors).toEqualTypeOf<
                    Array<FormFieldError | GroupFieldError | FieldError>
                  >()
                  field.handleChange('Name')
                  // @ts-expect-error A group field retains its selected value type.
                  field.handleChange(1)
                  // @ts-expect-error The owner uses root form paths.
                  field.form.setFieldValue('name', 'Name')
                  return null
                }}
              </group.Field>
              <form.Field name="details.age">
                {(field) => {
                  expectTypeOf(field.value).toEqualTypeOf<number>()
                  field.handleChange(1)
                  // @ts-expect-error Full-path group subfields retain their value types.
                  field.handleChange('one')
                  return null
                }}
              </form.Field>
            </>
          )
        }}
      </form.FormGroup>
    </>
  )
}

export function GroupWithAnyOwner({
  group,
}: {
  group: ReactFormGroupApi<
    Values['details'],
    ScopedErrorTypes<GroupError, GroupFieldError>,
    any,
    {}
  >
}) {
  return (
    <group.Field
      name="name"
      listeners={[
        {
          triggers: ['change'],
          run: ({ value, fieldApi }) => {
            expectTypeOf(value).toEqualTypeOf<string>()
            expectTypeOf(fieldApi.errors).toEqualTypeOf<
              Array<GroupFieldError>
            >()
          },
        },
      ]}
    >
      {(field) => {
        expectTypeOf(field.value).toEqualTypeOf<string>()
        expectTypeOf(field.errors).toEqualTypeOf<Array<GroupFieldError>>()
        return null
      }}
    </group.Field>
  )
}

const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})

export function OwnersWithOnlyRoutedErrors() {
  const form = useAppForm({
    defaultValues: { details: { name: '' } },
    onSubmitMeta: { intent: 'save' } as Meta,
    validators: [
      {
        run: () => ({
          fields: {
            'details.name': {
              message: 'Invalid name',
              source: 'form-field' as const,
            },
          },
        }),
      },
    ],
    onSubmit: () => {},
  })

  type RoutedOwner = FormApi<
    { details: { name: string } },
    ScopedErrorTypes<never, FormFieldError>,
    Meta
  >

  return (
    <form.FormGroup name="details">
      {(group) => {
        expectTypeOf(group.form).toEqualTypeOf<RoutedOwner>()
        return (
          <group.Field name="name">
            {(field) => {
              expectTypeOf(field.form).toEqualTypeOf<RoutedOwner>()
              expectTypeOf(field.errors).toEqualTypeOf<Array<FormFieldError>>()
              return null
            }}
          </group.Field>
        )
      }}
    </form.FormGroup>
  )
}
