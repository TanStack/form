import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { createValidator, useForm } from '../../../src'
import type { FieldErrorTarget, StandardSchemaV1Issue } from '../../../src'

type Issue<TSource extends string> = { message: string; source: TSource }

export function CallbackRoutingTypes({
  unionTarget,
  widenedOptions,
}: {
  unionTarget: 'field' | 'self'
  widenedOptions: { fieldErrorTarget?: FieldErrorTarget }
}) {
  const form = useForm({
    defaultValues: { details: { name: '' } },
    validators: [
      {
        fieldErrorTarget: 'self',
        run: () => ({
          fields: {
            'details.name': { message: '', source: 'form self' as const },
          },
        }),
      },
      {
        run: () => ({
          fields: {
            'details.name': { message: '', source: 'form field' as const },
          },
        }),
      },
    ],
    onSubmit: ({ createValidationError }) =>
      createValidationError({
        fields: {
          'details.name': { message: '', source: 'form submit' as const },
        },
      }),
  })
  expectTypeOf(form.state.errors).toEqualTypeOf<Array<Issue<'form self'>>>()

  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          run: () => ({
            form: { message: '', source: 'group' as const },
            fields: { name: { message: '', source: 'default' as const } },
          }),
        },
        {
          fieldErrorTarget: 'field',
          run: () => ({
            fields: { name: { message: '', source: 'field' as const } },
          }),
        },
        {
          fieldErrorTarget: 'self',
          run: ({ value, createOutput }) => {
            expectTypeOf(value).toEqualTypeOf<{ name: string }>()
            if (value.name) {
              return createOutput({
                fields: { name: { message: '', source: 'output' as const } },
              })
            }
            return {
              fields: { name: { message: '', source: 'self' as const } },
            }
          },
        },
        {
          fieldErrorTarget: 'field-and-self',
          run: () => ({
            fields: { name: { message: '', source: 'both' as const } },
          }),
        },
        {
          fieldErrorTarget: unionTarget,
          run: () => ({
            fields: { name: { message: '', source: 'union' as const } },
          }),
        },
        {
          ...widenedOptions,
          run: async () => ({
            fields: { name: { message: '', source: 'widened' as const } },
          }),
        },
        createValidator({ fieldErrorTarget: 'self' })(() => ({
          fields: { name: { message: '', source: 'created' as const } },
        })),
      ]}
      onSubmit={({ createValidationError }) =>
        createValidationError({
          form: { message: '', source: 'submit group' as const },
          fields: { name: { message: '', source: 'submit field' as const } },
        })
      }
    >
      {(group) => {
        expectTypeOf(group.state.errors).toEqualTypeOf<
          Array<
            | Issue<'group'>
            | Issue<'self'>
            | Issue<'both'>
            | Issue<'union'>
            | Issue<'widened'>
            | Issue<'submit group'>
            | Issue<'created'>
          >
        >()
        return (
          <group.Field
            name="name"
            validators={[
              { run: () => ({ message: '', source: 'own' as const }) },
            ]}
          >
            {(field) => {
              expectTypeOf(field.errors).toEqualTypeOf<
                Array<
                  | Issue<'own'>
                  | Issue<'default'>
                  | Issue<'field'>
                  | Issue<'both'>
                  | Issue<'union'>
                  | Issue<'widened'>
                  | Issue<'submit field'>
                  | Issue<'form field'>
                  | Issue<'form submit'>
                >
              >()
              return null
            }}
          </group.Field>
        )
      }}
    </form.FormGroup>
  )
}

export function SchemaRoutingTypes() {
  const schema = z.object({ name: z.string() })
  const form = useForm({
    defaultValues: { details: { name: '' } },
    validators: [
      { fieldErrorTarget: 'self', run: z.object({ details: schema }) },
    ],
  })
  expectTypeOf(form.state.errors).toEqualTypeOf<StandardSchemaV1Issue[]>()

  return (
    <form.FormGroup
      name="details"
      validators={[{ fieldErrorTarget: 'self', run: schema }]}
    >
      {(group) => {
        expectTypeOf(group.state.errors).toEqualTypeOf<
          StandardSchemaV1Issue[]
        >()
        return (
          <group.Field
            name="name"
            validators={[
              { run: () => ({ message: '', source: 'own' as const }) },
            ]}
          >
            {(field) => {
              expectTypeOf(field.errors).toEqualTypeOf<Array<Issue<'own'>>>()
              return null
            }}
          </group.Field>
        )
      }}
    </form.FormGroup>
  )
}

export function InvalidGroupTargets() {
  const form = useForm({ defaultValues: { details: { name: '' } } })
  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          // @ts-expect-error Direct schema validators constrain routing targets.
          fieldErrorTarget: 'invalid',
          run: z.object({ name: z.string() }),
        },
        {
          // @ts-expect-error Callback validators constrain routing targets.
          fieldErrorTarget: 'invalid',
          run: () => null,
        },
      ]}
    />
  )
}
