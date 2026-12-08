import type { PreactFormField } from '@tanstack/preact-form'

export default function TextField({
  field,
  label,
}: {
  field: PreactFormField<string>
  label: string
}) {
  return (
    <div>
      <label>
        <div>{label}</div>
        <input
          value={field.value}
          onInput={(e) => field.handleChange(e.currentTarget.value)}
          onBlur={field.handleBlur}
        />
      </label>
      {field.errors.map((error) => (
        <div key={error.message} style={{ color: 'red' }}>
          {error.message}
        </div>
      ))}
    </div>
  )
}
