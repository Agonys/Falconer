import type { MonsterLook, SessionState } from '@core/session/SessionState';
import { speciesName } from '@core/session/speciesKey';
import type { ExpeditionMonster, GuildExpeditionsView } from '@shared/views/Expeditions';

/** As the game showed it here, else as the hunt catalog draws it. */
function findLook(state: SessionState, species: string): MonsterLook | undefined {
  const seen = state.monsterLooks[species];
  if (seen) return seen;

  for (const hunt of state.hunts ?? []) {
    const monster = hunt.monsters.find((candidate) => candidate.bestiaryId === species);
    if (monster) return monster;
  }

  return undefined;
}

function toMonster(state: SessionState, species: string): ExpeditionMonster {
  const look = findLook(state, species);
  if (!look) return { name: speciesName(species), look: null };

  const { name, outfitId, outfitColors } = look;

  return { name, look: { outfitId, colors: outfitColors } };
}

/** The guild's assignments with their monsters drawn; null without a guild. */
export function toSheetExpeditions(
  state: SessionState,
  families: Record<string, string[]>,
): GuildExpeditionsView | null {
  if (!state.guild) return null;

  const { endsAt = 0, assignments = [] } = state.guild.expeditions ?? {};

  return {
    endsAt,
    assignments: assignments.map((assignment) => ({
      ...assignment,
      monsters: (families[assignment.familyId] ?? []).map((species) => toMonster(state, species)),
    })),
  };
}
