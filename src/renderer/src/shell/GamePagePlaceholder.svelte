<script lang="ts">
  import type { Character } from './types';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();
</script>

<div class="game-page">
  <strong>{character.name}'s game page</strong>
  <span>The real one is a native view here: nothing can be drawn over it.</span>
</div>

<style>
  .game-page {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 100%;
    min-width: 0;
    padding: 12px;
    border-radius: 4px;
    background: repeating-linear-gradient(
      135deg,
      #10233a 0 14px,
      #0d1d30 14px 28px
    );
    color: var(--mode-regular);
    text-align: center;
  }

  span {
    font-size: 12px;
    color: var(--ink-muted);
  }
</style>
