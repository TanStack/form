<script lang="ts">
  let { name, value = $bindable('') }: { name: string; value?: string } =
    $props()
</script>

<input aria-label="Named input" {name} bind:value />
