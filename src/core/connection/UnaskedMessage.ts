/**
 * Every message minimal mode sends without a click of the player, as AGENTS.md's "Rules" list
 * them (the Market's own reads go the way of a click). Adding one is the user's decision.
 */
export type UnaskedMessage =
  | { type: 'authenticate'; clientVersion: string; ticket: string }
  | { type: 'ping'; t: number }
  | { type: 'twitch-watching'; on: boolean }
  | { type: 'leave-hunt' };
