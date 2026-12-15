<script lang="ts" generics="Option extends { value: string; label: string }">
  import type { Snippet } from 'svelte'
  import type { SvelteFormField } from '../../src/index.js'

  const {
    field,
    options = [],
    groups = [],
    label,
  }: {
    field: SvelteFormField<string>
    options?: ReadonlyArray<Option>
    groups?: ReadonlyArray<{ heading: string; options: ReadonlyArray<Option> }>
    label?: Snippet<[Option]>
  } = $props()
</script>

<span data-testid="choice-field">{field.name}:{field.value}</span>
{#each [...options, ...groups.flatMap((group) => group.options)] as option (option.value)}
  <button type="button" onclick={() => field.handleChange(option.value)}>
    {#if label}{@render label(option)}{:else}{option.label}{/if}
  </button>
{/each}
