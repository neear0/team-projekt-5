<!-- Textové pole. Používaj vo vnútri Field, ktoré dodá id a aria atribúty. -->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  let { value = $bindable(), class: class_name = '', ...rest }: HTMLInputAttributes = $props();
</script>

<input class="ui-control {class_name}" bind:value {...rest} />
