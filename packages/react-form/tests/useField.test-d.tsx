import { expectTypeOf, it } from 'vitest'
import { useForm } from '../src/index'

it('should type state.value properly', () => {
  function Comp() {
    const form = useForm({
      defaultValues: {
        firstName: 'test',
        age: 84,
      },
    } as const)

    return (
      <>
        <form.Field
          name="firstName"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<'test'>()
            return null
          }}
        />
        <form.Field
          name="age"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<84>()
            return null
          }}
        />
      </>
    )
  }
})

it('should type onChange properly', () => {
  function Comp() {
    const form = useForm({
      defaultValues: {
        firstName: 'test',
        age: 84,
      },
    } as const)

    return (
      <>
        <form.Field
          name="firstName"
          validators={{
            onChange: ({ value }) => {
              expectTypeOf(value).toEqualTypeOf<'test'>()
              return null
            },
          }}
          children={() => null}
        />
        <form.Field
          name="age"
          validators={{
            onChange: ({ value }) => {
              expectTypeOf(value).toEqualTypeOf<84>()
              return null
            },
          }}
          children={() => null}
        />
      </>
    )
  }
})

it('should type array subfields', () => {
  type FormDefinition = {
    nested: {
      people: {
        name: string
        age: number
      }[]
    }
  }

  function App() {
    const form = useForm({
      defaultValues: {
        nested: {
          people: [],
        },
      } as FormDefinition,
      onSubmit({ value }) {
        alert(JSON.stringify(value))
      },
    })

    return (
      <form.Field name="nested.people" mode="array">
        {(field) =>
          field.state.value.map((_, i) => (
            <form.Field key={i} name={`nested.people[${i}].name`}>
              {(subField) => (
                <input
                  value={subField.state.value}
                  onChange={(e) => subField.handleChange(e.target.value)}
                />
              )}
            </form.Field>
          ))
        }
      </form.Field>
    )
  }
})

it('should support recursive form data types in useForm, Field, and Subscribe', () => {
  type Expression =
    | { value: string }
    | { and: Expression[] }
    | { not: Expression }

  type FormValues = {
    title: string
    expression: Expression
  }

  function App() {
    const form = useForm({
      defaultValues: {
        title: '',
        expression: { value: '' },
      } as FormValues,
    })

    return (
      <>
        <form.Field
          name="title"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<string>()
            return null
          }}
        />
        <form.Field
          name="expression"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<Expression>()
            return null
          }}
        />
        <form.Field
          name="expression.value"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<string>()
            return null
          }}
        />
        <form.Field
          name="expression.and[0]"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<Expression>()
            return null
          }}
        />
        <form.Field
          name="expression.not.value"
          children={(field) => {
            expectTypeOf(field.state.value).toEqualTypeOf<unknown>()
            return null
          }}
        />
        <form.Subscribe
          selector={(state) => state.values.title}
          children={(title) => {
            expectTypeOf(title).toEqualTypeOf<string>()
            return null
          }}
        />
      </>
    )
  }
})
