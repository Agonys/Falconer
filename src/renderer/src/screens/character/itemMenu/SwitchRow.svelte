<script lang="ts">
  import Check from '@lucide/svelte/icons/check';

  interface Props {
    label: string;
    hint: string;
    isOn: boolean;
    isDisabled?: boolean;
    onSwitch: (isOn: boolean) => void;
  }

  let { label, hint, isOn, isDisabled = false, onSwitch }: Props = $props();
</script>

<!-- Not a checkbox input: that would tick itself before the game said so. -->
<button
  type="button"
  role="switch"
  aria-checked={isOn}
  class="group flex min-h-7 w-full items-center justify-between gap-2 text-left disabled:opacity-40"
  title={hint}
  disabled={isDisabled}
  onclick={() => onSwitch(!isOn)}
>
  {label}
  <span
    class={[
      'grid size-4 place-items-center rounded-sm border group-enabled:group-hover:border-focus',
      isOn ? 'border-focus bg-line' : 'border-line-strong',
    ]}
  >
    {#if isOn}<Check size={12} aria-hidden="true" />{/if}
  </span>
</button>
