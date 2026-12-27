<script lang="ts">
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import HuntRoute from './HuntRoute.svelte';
  import RouteSpinner from './RouteSpinner.svelte';

  interface Props {
    characterId: string;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { characterId, slotId, hunts }: Props = $props();

  let paintedFor = $state<string | null>(null);

  // The page takes a fifth of a second to build (a table row for every monster of every hunt),
  // so the spinner is painted first: a frame, then a task after it. Again for another character.
  $effect(() => {
    const id = characterId;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => (paintedFor = id));
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  });
</script>

{#if paintedFor === characterId}
  <HuntRoute {characterId} {slotId} {hunts} />
{:else}
  <RouteSpinner />
{/if}
