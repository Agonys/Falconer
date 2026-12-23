<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import { workspace } from '@renderer/stores/workspace.svelte';

  interface Props {
    characterId: string;
  }

  let { characterId }: Props = $props();

  const isOn = $derived(workspace.staticLayoutCharacterIds.includes(characterId));
  const Icon = $derived(isOn ? Lock : LockOpen);
</script>

<button
  type="button"
  class={[
    'ml-auto flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs hover:border-focus',
    isOn ? 'border-line-strong bg-line text-ink' : 'border-line text-ink-muted',
  ]}
  aria-pressed={isOn}
  title="Every window and value stays in its place"
  onclick={() => workspace.toggleStaticLayout(characterId)}
>
  <Icon size={14} aria-hidden="true" />Static layout
</button>
