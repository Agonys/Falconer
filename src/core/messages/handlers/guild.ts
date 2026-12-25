import type { GuildChatLine, GuildLogEntry } from '@core/guild/Guild';
import { readGuildDetails } from '@core/guild/readGuildDetails';
import { readGuildNotice } from '@core/guild/readGuildNotice';
import { readList } from '@core/guild/readList';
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

/** As many lines of chat as the game keeps. */
const CHAT_MAX_LINES = 500;

/** `guild-info` comes unasked right after `welcome`; `guild: null` says there is none. */
export const guildInfo = defineHandler('guild-info', (message, state) => {
  const { guild } = message;
  if (guild !== null && !isRecord(guild)) return false;

  const details = guild && readGuildDetails(guild);
  // Another guild's history and chat aren't this one's.
  if (!guild || (details && state.guild?.details && details.name !== state.guild.details.name)) {
    state.guildLog = null;
    state.guildChat = null;
  }
  state.isGuildKnown = true;
  state.guild = guild && { expeditions: toExpeditions(guild.expeditions), details };
  if (guild && !details) return false;
});

/** `guild-expeditions`: the assignments' progress, as the guild kills. */
export const guildExpeditions = defineHandler('guild-expeditions', (message, state) => {
  const expeditions = toExpeditions(message.expeditions);
  if (!expeditions) return false;
  if (!state.guild) return;

  state.guild = { ...state.guild, expeditions };
});

/** One member came or went. */
export const guildMemberStatus = defineHandler('guild-member-status', (message, state) => {
  const { name, online, level, lastSeenAt } = message;
  const details = state.guild?.details;
  if (!isString(name) || typeof online !== 'boolean') return false;
  if (!state.guild || !details) return;
  if (!details.members.some((member) => member.name === name)) return;

  const members = details.members.map((member) => {
    if (member.name !== name) return member;

    const seenAt = isFiniteNumber(lastSeenAt) ? lastSeenAt : member.lastSeenAt;

    return {
      ...member,
      isOnline: online,
      level: isFiniteNumber(level) ? level : member.level,
      lastSeenAt: online ? null : seenAt,
    };
  });
  state.guild = { ...state.guild, details: { ...details, members } };
});

function readLogEntry(value: unknown): GuildLogEntry | null {
  if (!isRecord(value)) return null;

  const { atMs, kind, actorName, subjectName, detail } = value;
  if (!isFiniteNumber(atMs) || !isString(kind) || !isString(actorName)) return null;

  return {
    at: atMs,
    kind,
    actor: actorName,
    subject: isString(subjectName) ? subjectName : '',
    detail: isString(detail) ? detail : '',
  };
}

export const guildLog = defineHandler('guild-log', (message, state) => {
  const entries = readList(message.entries, readLogEntry);
  if (!entries) return false;

  state.guildLog = entries;
});

function readChatLine(value: unknown): GuildChatLine | null {
  if (!isRecord(value)) return null;

  const { atMs, author, rankLevel, text } = value;
  if (!isFiniteNumber(atMs) || !isString(author)) return null;
  if (!isFiniteNumber(rankLevel) || !isString(text)) return null;

  return { at: atMs, author, rankLevel, text };
}

export const guildChatHistory = defineHandler('guild-chat-history', (message, state) => {
  const lines = readList(message.lines, readChatLine);
  if (!lines) return false;

  state.guildChat = lines;
});

/** A line said now. Before the history came it is left out: the history will have it. */
export const guildChatMessage = defineHandler('chat-message', (message, state) => {
  const { channel, author, text } = message;
  if (channel !== 'guild') return;
  if (!isString(author) || !isString(text)) return false;
  if (!state.guildChat) return;

  const member = state.guild?.details?.members.find(({ name }) => name === author);
  const line = { at: Date.now(), author, rankLevel: member?.rankLevel ?? 0, text };
  state.guildChat = [...state.guildChat, line].slice(-CHAT_MAX_LINES);
});

/** The server's line about a guild click: done, or why not. */
export const guildNotice = defineHandler('system-message', (message, state) => {
  const { text, template } = message;
  if (!isString(text)) return;

  const notice = readGuildNotice(text, isString(template) ? template : undefined);
  if (!notice) return;

  const count = (state.guildNotice?.count ?? 0) + 1;
  state.guildNotice = { text, isRefusal: notice.isRefusal, count };
});
