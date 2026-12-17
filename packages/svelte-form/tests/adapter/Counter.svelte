<script lang="ts">
  let { count = $bindable(0) }: { count?: number } = $props()
</script>

<button type="button" onclick={() => count++}>Increment</button>
