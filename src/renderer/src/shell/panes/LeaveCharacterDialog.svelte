<script lang="ts">
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import { leaveRequests } from '@renderer/stores/leaveRequests.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { onMount } from 'svelte';
  import { type LogoutChoice, listLogoutChoices } from './listLogoutChoices';

  interface Props {
    slotId: string;
    character: Character;
  }

  let { slotId, character }: Props = $props();

  const request = $derived(leaveRequests.of(slotId));
  const inGame = $derived(workspace.inGame[slotId] ?? null);
  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');

  const buttonClass = 'min-h-8 rounded-md border px-3 py-1';

  // A pane taken off screen takes its question with it.
  onMount(() => () => leaveRequests.close(slotId));

  function close(): void {
    leaveRequests.close(slotId);
  }

  function closeByKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') close();
  }

  function switchTo(name: string): void {
    close();
    ownConnections.switchCharacter(slotId, name);
  }

  function logOut({ keepHunting, keepTraining }: LogoutChoice): void {
    close();
    ownConnections.logOut(slotId, { keepHunting, keepTraining });
  }

  function takeFocus(node: HTMLElement): void {
    node.focus();
  }
</script>

{#if request}
  <div
    {@attach closeOnBackdropClick(close)}
    role="presentation"
    class="absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-2"
  >
    <div
      {@attach takeFocus}
      class="flex max-h-full w-96 max-w-full flex-col gap-2 overflow-auto rounded-lg border border-line-strong bg-surface p-3 text-xs outline-none"
      role="dialog"
      aria-labelledby="leave-title-{slotId}"
      tabindex="-1"
      onkeydown={closeByKey}
    >
      <h4 id="leave-title-{slotId}" class="text-sm font-semibold">
        {request.type === 'switch' ? `Enter with ${request.name}?` : `Log out ${character.name}?`}
      </h4>

      {#if request.type === 'switch'}
        <p>
          Only one character of an account can be in the game. {character.name} is logged off,
          which can send the whole party to town.
        </p>
        <button
          type="button"
          class="{buttonClass} border-loss font-semibold text-loss hover:bg-loss/10"
          onclick={() => switchTo(request.name)}
        >
          Log off {character.name} and enter with {request.name}
        </button>
      {:else}
        {#if inGame?.party}
          <p>{character.name} is in a party: logging out can send the whole party to town.</p>
        {/if}
        {#each listLogoutChoices(inGame) as logoutChoice (logoutChoice.label)}
          <div class="flex flex-col gap-0.5">
            <button
              type="button"
              class="{buttonClass} border-loss font-semibold text-loss hover:bg-loss/10 disabled:border-line disabled:text-ink-muted"
              disabled={!isInGame}
              onclick={() => logOut(logoutChoice)}
            >
              {logoutChoice.label}
            </button>
            <p class="text-ink-muted">{logoutChoice.hint}</p>
          </div>
        {/each}
      {/if}

      <button type="button" class="{buttonClass} border-line-strong hover:border-focus" onclick={close}>
        Cancel
      </button>
    </div>
  </div>
{/if}
