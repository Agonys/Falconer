/**
 * The server's lines (`system-message` templates, or the text of one that names nobody) when a
 * hunt that was asked for doesn't start. Read from the game's own translations; of these only
 * the leader's cancel is in the recordings.
 */
const HUNT_REFUSALS: ReadonlySet<string> = new Set([
  '{name} declined the team hunt. The hunt was cancelled.',
  '{name} is out of stamina. The team hunt was cancelled.',
  '{name} could not join from outside the city. The team hunt was cancelled.',
  '{name} is already leaving a hunt. The team hunt was cancelled.',
  '{name} already left the hunt. The change was cancelled.',
  '{name} is no longer on this hunt. The change was cancelled.',
  '{name} does not have the stamina for it.',
  'The party leader cancelled the team hunt.',
  'The team hunt was cancelled because a participant disconnected.',
  'The team hunt was cancelled because the party changed.',
  'The team hunt was cancelled because the party leader changed.',
  'The hunt change was cancelled.',
  'Nobody answered the hunt change. The party stays where it is.',
  'Only the party leader can start a hunt.',
  'Only the party leader can change the hunt.',
  'You need at least {minutes} minutes of stamina to start a hunt — it refills while you are not hunting.',
  'You could not find your way to the flame — the temple brought you back.',
  'This hunt is temporarily closed by the operators.',
  'This hunt is unavailable.',
]);

export function isHuntRefusal(text: string, template: string | undefined): boolean {
  return HUNT_REFUSALS.has(template ?? text);
}
