<script lang="ts">
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';
  import { BUTTON, INPUT } from '@renderer/screens/guild/classes';
  import type { GuildRecruitment } from '@shared/views/Guild';
  import SwitchButton from './SwitchButton.svelte';

  interface Props {
    recruitment: GuildRecruitment;
    canEdit: boolean;
    onSave: (change: Partial<GuildRecruitment>) => void;
  }

  let { recruitment, canEdit, onSave }: Props = $props();

  const levelId = $props.id();

  /** The game's own limits. */
  const MAX_LEVEL = 2000;
  const NOTE_MAX_LENGTH = 200;
  const VOCATIONS = [
    { id: 'knight', label: 'Knight' },
    { id: 'paladin', label: 'Paladin' },
    { id: 'sorcerer', label: 'Sorcerer' },
    { id: 'druid', label: 'Druid' },
  ];

  /** What was changed and not saved; the rest follows the guild. */
  let draft = $state.raw<Partial<GuildRecruitment>>({});
  const rules = $derived({ ...recruitment, ...draft });
  const isChanged = $derived(Object.keys(draft).length > 0);
  const vocationText = $derived(
    VOCATIONS.filter(({ id }) => rules.vocations.includes(id))
      .map(({ label }) => label)
      .join(', ') || 'All vocations',
  );

  function toggleVocation(id: string): void {
    const vocations = VOCATIONS.map((vocation) => vocation.id).filter((candidate) =>
      candidate === id ? !rules.vocations.includes(id) : rules.vocations.includes(candidate),
    );
    draft = { ...draft, vocations };
  }

  function save(event: SubmitEvent): void {
    event.preventDefault();
    const minLevel = Math.max(1, Math.min(MAX_LEVEL, Math.floor(rules.minLevel || 1)));
    onSave({ minLevel, vocations: rules.vocations, note: rules.note.trim() });
    draft = {};
  }
</script>

<div class="flex flex-col gap-2 border-t border-line pt-2 text-xs">
  {#if canEdit}
    <div class="flex items-center justify-between gap-2">
      <p>
        Accept automatically
        <span class="block text-ink-muted">Whoever fits the rules joins at once.</span>
      </p>
      <SwitchButton
        label="Accept automatically"
        isOn={recruitment.isAutoAccepting}
        onToggle={() => onSave({ isAutoAccepting: !recruitment.isAutoAccepting })}
      />
    </div>
    <form class="flex flex-col gap-2" autocomplete="off" onsubmit={save}>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label class="flex items-center gap-2" for={levelId}>
          Minimum level
          <AmountInput
            id={levelId}
            min={1}
            max={MAX_LEVEL}
            class="w-20 {INPUT}"
            bind:value={
              () => String(rules.minLevel),
              (typed) => (draft = { ...draft, minLevel: Number(typed) || 1 })
            }
          />
        </label>
        <fieldset class="flex flex-wrap gap-x-3 gap-y-1" aria-label="Vocations, none for all">
          {#each VOCATIONS as { id, label } (id)}
            <label class="flex items-center gap-1.5">
              <input
                type="checkbox"
                class="accent-focus"
                checked={rules.vocations.includes(id)}
                onchange={() => toggleVocation(id)}
              />
              {label}
            </label>
          {/each}
        </fieldset>
      </div>
      <p class="text-ink-muted">Who may apply: level {rules.minLevel}+, {vocationText}.</p>
      <div class="flex gap-2">
        <input
          type="text"
          class="flex-1 {INPUT}"
          placeholder="A line for applicants"
          aria-label="A line for applicants"
          maxlength={NOTE_MAX_LENGTH}
          value={rules.note}
          oninput={(event) => {
            draft = { ...draft, note: event.currentTarget.value };
          }}
        />
        <button type="submit" class={BUTTON} disabled={!isChanged}>Save rules</button>
      </div>
    </form>
  {:else}
    <p>Level {recruitment.minLevel}+ · {vocationText}</p>
    {#if recruitment.isAutoAccepting}
      <p class="text-ink-muted">Whoever fits joins at once.</p>
    {/if}
    {#if recruitment.note}
      <p class="wrap-anywhere text-ink-muted">{recruitment.note}</p>
    {/if}
  {/if}
</div>
