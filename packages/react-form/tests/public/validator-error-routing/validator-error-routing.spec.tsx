import React from 'react'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { FormErrorRouting } from './FormErrorRouting'
import { GroupErrorRouting } from './GroupErrorRouting'
import {
  FormSubmissionRouting,
  GroupSubmissionRouting,
} from './SubmissionRouting'

describe.each([
  { owner: 'form', Component: FormErrorRouting },
  { owner: 'group', Component: GroupErrorRouting },
])('$owner validator error routing', ({ owner, Component }) => {
  describe.each([
    { target: undefined, onField: true, onSelf: false },
    { target: 'field', onField: true, onSelf: false },
    { target: 'self', onField: false, onSelf: true },
    { target: 'field-and-self', onField: true, onSelf: true },
  ] as const)('target $target', ({ target, onField, onSelf }) => {
    it.each([
      'schema',
      'parsed',
      'mutable',
      'plain',
      'parseWithSchema',
      'parseWithSchemaAsync',
    ] as const)(
      'routes %s errors in both validation results and stored errors',
      async (source) => {
        const screen = await render(
          <Component target={target} source={source} />,
        )
        await screen.getByRole('button', { name: `Validate ${owner}` }).click()

        const nameErrors =
          source === 'schema' ||
          source === 'parsed' ||
          source === 'parseWithSchema' ||
          source === 'parseWithSchemaAsync'
            ? [
                { message: 'Name A', path: ['name'] },
                { message: 'Name B', path: ['name'] },
              ]
            : [{ message: 'Name A' }, { message: 'Name B' }]
        const emailErrors =
          source === 'schema' ||
          source === 'parsed' ||
          source === 'parseWithSchema' ||
          source === 'parseWithSchemaAsync'
            ? [{ message: 'Email A', path: ['email'] }]
            : [{ message: 'Email A' }]
        const formErrors = onSelf
          ? [{ message: 'Check details' }, ...nameErrors, ...emailErrors]
          : [{ message: 'Check details' }]

        await expect
          .element(screen.getByRole('status', { name: 'Validation result' }))
          .toHaveTextContent(
            JSON.stringify([
              {
                form: formErrors,
                fields: onField ? { name: nameErrors, email: emailErrors } : {},
              },
            ]),
          )
        await expect
          .element(screen.getByRole('status', { name: 'Owner errors' }))
          .toHaveTextContent(JSON.stringify(formErrors))
        await expect
          .element(screen.getByRole('status', { name: 'Name errors' }))
          .toHaveTextContent(JSON.stringify(onField ? nameErrors : []))
        await expect
          .element(screen.getByRole('status', { name: 'Email errors' }))
          .toHaveTextContent(JSON.stringify(onField ? emailErrors : []))
        if (owner === 'group') {
          await expect
            .element(screen.getByRole('status', { name: 'Form errors' }))
            .toHaveTextContent('[]')
        }
      },
    )

    it.each(['edited', 'editedSchema'] as const)(
      'routes the %s map while keeping the original mapping available for inspection',
      async (source) => {
        const screen = await render(
          <Component target={target} source={source} />,
        )
        await screen.getByRole('button', { name: `Validate ${owner}` }).click()

        await expect
          .element(screen.getByRole('status', { name: 'Parsed map' }))
          .toHaveTextContent(
            JSON.stringify({
              form: [{ message: 'Check details' }],
              fields: {
                name: [
                  { message: 'Name A', path: ['name'] },
                  { message: 'Name B', path: ['name'] },
                ],
                email: [{ message: 'Email A', path: ['email'] }],
              },
            }),
          )

        const formErrors = onSelf
          ? [
              { message: 'Check details' },
              { message: 'Added form error' },
              { message: 'Extra error' },
              { message: 'Replacement name' },
            ]
          : [{ message: 'Check details' }, { message: 'Added form error' }]
        const nameErrors = [{ message: 'Replacement name' }]
        await expect
          .element(screen.getByRole('status', { name: 'Validation result' }))
          .toHaveTextContent(
            JSON.stringify([
              {
                form: formErrors,
                fields: onField
                  ? {
                      extra: [{ message: 'Extra error' }],
                      name: nameErrors,
                    }
                  : {},
              },
            ]),
          )
        await expect
          .element(screen.getByRole('status', { name: 'Owner errors' }))
          .toHaveTextContent(JSON.stringify(formErrors))
        await expect
          .element(screen.getByRole('status', { name: 'Name errors' }))
          .toHaveTextContent(JSON.stringify(onField ? nameErrors : []))
        await expect
          .element(screen.getByRole('status', { name: 'Email errors' }))
          .toHaveTextContent('[]')
        await expect
          .element(screen.getByRole('status', { name: 'Extra errors' }))
          .toHaveTextContent(
            JSON.stringify(onField ? [{ message: 'Extra error' }] : []),
          )
      },
    )

    it('keeps ordinary issue paths as metadata on owner errors', async () => {
      const screen = await render(
        <Component target={target} source="ordinary" />,
      )
      await screen.getByRole('button', { name: `Validate ${owner}` }).click()

      const errors = [
        { message: 'Name A', path: ['name'] },
        { message: 'Check details' },
        { message: 'Email A', path: ['email'] },
        { message: 'Name B', path: ['name'] },
      ]
      await expect
        .element(screen.getByRole('status', { name: 'Validation result' }))
        .toHaveTextContent(JSON.stringify(errors))
      await expect
        .element(screen.getByRole('status', { name: 'Owner errors' }))
        .toHaveTextContent(JSON.stringify(errors))
      await expect
        .element(screen.getByRole('status', { name: 'Name errors' }))
        .toHaveTextContent('[]')
      await expect
        .element(screen.getByRole('status', { name: 'Email errors' }))
        .toHaveTextContent('[]')
    })
  })
})

describe.each([
  { owner: 'form', Component: FormSubmissionRouting },
  { owner: 'group', Component: GroupSubmissionRouting },
])('$owner submission routing', ({ Component }) => {
  it.each([false, true])(
    'keeps submission destinations fixed and preserves successful outputs (parsed: %s)',
    async (parsed) => {
      const screen = await render(<Component parsed={parsed} />)
      await screen.getByRole('button', { name: 'Submit' }).click()

      await expect
        .element(screen.getByRole('status', { name: 'Validator outputs' }))
        .toHaveTextContent('[{"fields":{"name":"Output data"}},null,"Alice"]')
      await expect
        .element(screen.getByRole('status', { name: 'Owner errors' }))
        .toHaveTextContent('[{"message":"Submission error"}]')
      await expect
        .element(screen.getByRole('status', { name: 'Name errors' }))
        .toHaveTextContent(
          JSON.stringify(
            parsed
              ? [{ message: 'Name required', path: ['name'] }]
              : [{ message: 'Name required' }],
          ),
        )
      await expect
        .element(screen.getByRole('status', { name: 'Name value' }))
        .toHaveTextContent('" Alice "')
    },
  )
})
