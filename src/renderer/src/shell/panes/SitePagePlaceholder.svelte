<script lang="ts">
  import { gameViewAreas } from '@renderer/stores/gameViewAreas.svelte';
  import type { Slot } from '@renderer/types/slot';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();
</script>

<!-- The site's page is a native view in main, placed over this area; this shows while it loads. -->
<div
  {@attach gameViewAreas.track(slot.id)}
  class="flex h-full flex-col items-center justify-center gap-1.5 rounded bg-stripes-site p-3 text-center text-ink-muted"
>
  {#if slot.isLoggedIn}
    <strong class="text-ink">The site's character list</strong>
    <span>
      For {slot.rememberedName ? `${slot.rememberedName}'s account` : 'this account'}: pick a
      character and Play. Log out there to use another account.
    </span>
  {:else}
    <strong class="text-ink">The site's login form</strong>
    <span>Sign in, then pick a character and Play.</span>
  {/if}
  <span class="text-xs">Loading…</span>
</div>
