import { defineHandler } from '@core/messages/defineHandler';
import type { ExpeditionAssignment, GuildExpeditions } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toAssignment(value: unknown): ExpeditionAssignment | null {
  if (!isRecord(value)) return null;

  const { familyId, label, tier, quota, progress, milestonesPaid } = value;
  if (!isString(familyId) || !isString(label)) return null;
  if (!isFiniteNumber(tier) || !isFiniteNumber(quota)) return null;
  if (!isFiniteNumber(progress) || !isFiniteNumber(milestonesPaid)) return null;

  return { familyId, label, tier, quota, progress, milestonesPaid };
}

function toExpeditions(value: unknown): GuildExpeditions | null {
  if (!isRecord(value)) return null;

  const { endsAtMs, entries } = value;
  if (!isFiniteNumber(endsAtMs) || !Array.isArray(entries)) return null;

  return { endsAt: endsAtMs, assignments: entries.flatMap((entry) => toAssignment(entry) ?? []) };
}

/** `guild-info` comes unasked right after `welcome`; `guild: null` says there is none. */
export const guildInfo = defineHandler('guild-info', (message, state) => {
  const { guild } = message;
  if (guild === null) {
    state.guild = null;
    return;
  }
  if (!isRecord(guild)) return;

  state.guild = { expeditions: toExpeditions(guild.expeditions) };
});

/** `guild-expeditions`: the assignments' progress, as the guild kills. */
export const guildExpeditions = defineHandler('guild-expeditions', (message, state) => {
  const expeditions = toExpeditions(message.expeditions);
  if (!state.guild || !expeditions) return;

  state.guild = { expeditions };
});
