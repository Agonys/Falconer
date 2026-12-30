<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import { Logger } from '@renderer/utils/Logger';
  import type { ChangelogRelease } from '@shared/changelog/ChangelogRelease';
  import { onMount } from 'svelte';

  const SECTIONS = [
    { type: 'feat', title: 'Features', borderClass: 'border-gain' },
    { type: 'improve', title: 'Improvements', borderClass: 'border-mana/70' },
    { type: 'fix', title: 'Fixes', borderClass: 'border-gold/50' },
  ];

  interface Props {
    /** `unseen`: what came with the update; `all`: every version, from Settings. */
    shows: 'unseen' | 'all';
    onClose(): void;
  }

  let { shows, onClose }: Props = $props();

  const title = $derived(shows === 'unseen' ? "What's new" : 'Changelog');

  let dialog: HTMLDialogElement | undefined = $state();
  let releases = $state<ChangelogRelease[]>([]);

  onMount(() => {
    dialog?.showModal();
    window.falconer
      .invoke('overlay:changelog', null)
      .then((changelog) => {
        releases = changelog[shows];
      })
      .catch((error: unknown) => Logger.error('the changelog could not be loaded', error));
  });
</script>

<dialog
  bind:this={dialog}
  {@attach closeOnBackdropClick(onClose)}
  class="m-auto max-h-[min(620px,calc(100vh-128px))] w-[min(640px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface text-ink shadow-[0_16px_48px_rgb(0_0_0/60%)] backdrop:bg-black/60 open:flex"
  aria-label={title}
  oncancel={(event) => {
    event.preventDefault();
    onClose();
  }}
>
  <header class="flex items-center justify-between border-b border-line-strong py-2.5 pr-3 pl-4">
    <h2 class="text-[15px] font-semibold">{title}</h2>
    <button
      type="button"
      class="grid size-[26px] place-items-center rounded-md border border-line-strong bg-surface-raised text-ink-muted hover:border-focus hover:text-ink"
      title="Close (Esc)"
      aria-label="Close"
      onclick={onClose}
    >
      <X size={14} aria-hidden="true" />
    </button>
  </header>

  <div class="min-h-0 overflow-y-auto px-5 pb-5">
    {#each releases as release (release.version)}
      <section>
        <h3 class="mt-4 text-[14px] font-semibold">{release.version}</h3>
        {#each SECTIONS as section (section.type)}
          {@const changes = release.changes.filter((change) => change.type === section.type)}
          {#if changes.length > 0}
            <div class={['mt-2 border-l-2 pl-3', section.borderClass]}>
              <h4 class="text-xs font-semibold text-ink-muted">{section.title}</h4>
              <ul class="mt-1 flex list-disc flex-col gap-1 pl-5">
                {#each changes as change (change.text)}
                  <li>
                    {#if change.area}
                      <span class="text-ink-muted">[{change.area}]:</span>
                    {/if}
                    {change.text}
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        {/each}
      </section>
    {/each}
  </div>
</dialog>
