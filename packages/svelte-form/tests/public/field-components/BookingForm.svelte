<script lang="ts">
  import { createFormHook, getFormHookHelpers } from '../../../src/index.js'
  import DatePicker from './DatePicker.svelte'
  import ResetForm from './ResetForm.svelte'

  const { formComponent } = getFormHookHelpers()
  const { createAppForm, appFormOptions } = createFormHook({
    formComponents: {
      Reset: formComponent.create({
        component: ResetForm,
        replaceProperty: 'form',
      }),
    },
  })
  const options = appFormOptions({
    defaultValues: { startDate: '' },
    fieldComponents: { DatePicker },
    validators: [
      {
        triggers: ['mount'],
        run: () => ({ fields: { startDate: 'Choose a date' } }),
      },
    ],
  })
  const form = createAppForm(() => options)
  let controls: ReturnType<typeof form.Reset>
</script>

<form.Field name="startDate">
  {#snippet children(field)}
    <field.DatePicker {field} />
    {#each field.errors as error}
      <span>{error.message}</span>
    {/each}
  {/snippet}
</form.Field>
<form.Subscribe selector={(state) => state.values.startDate}>
  {#snippet children(date)}<output>{date}</output>{/snippet}
</form.Subscribe>
<form.Reset bind:this={controls} />
<button onclick={() => controls.reset()}>Reset</button>
