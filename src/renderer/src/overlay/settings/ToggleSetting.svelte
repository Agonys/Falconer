<script lang="ts">
  interface Props {
    title: string;
    description: string;
    isOn: boolean;
    onToggle(isOn: boolean): void;
  }

  let { title, description, isOn, onToggle }: Props = $props();
</script>

<div class="flex items-center justify-between gap-6 py-2.5">
  <div class="min-w-0">
    <div class="font-semibold">{title}</div>
    <p class="mt-0.5 text-ink-muted">{description}</p>
  </div>
  <button
    type="button"
    role="switch"
    aria-checked={isOn}
    aria-label={title}
    class={[
      'relative h-5 w-9 shrink-0 rounded-full border transition-colors',
      isOn ? 'border-focus bg-focus' : 'border-line-strong bg-surface-sunken',
    ]}
    onclick={() => onToggle(!isOn)}
  >
    <span
      class={[
        'absolute top-0.5 left-0.5 size-3.5 rounded-full bg-ink transition-transform',
        isOn && 'translate-x-4',
      ]}
    ></span>
  </button>
</div>
