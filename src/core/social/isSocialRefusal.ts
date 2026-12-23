/**
 * The server's lines (`system-message` templates) when a friends, ignore or invite click is
 * refused. Read from the game's own translations; of these only "no character named" is in the
 * recordings.
 */
const SOCIAL_REFUSALS: ReadonlySet<string> = new Set([
  'There is no character named "{name}".',
  'You cannot add yourself to your friends list.',
  '{name} is already on your friends list.',
  'Your friends list is full.',
  'The friends list is unavailable right now.',
  'You cannot ignore yourself.',
  '{name} is already on your ignore list.',
  'Your ignore list is full.',
  'The ignore list is unavailable right now.',
  '{name} is not online.',
  '{name} is not online right now.',
  '{name} is no longer online.',
  '{name} could not be reached.',
  'Only the party leader can invite.',
  'That invitation cannot be sent right now.',
]);

export function isSocialRefusal(text: string, template: string | undefined): boolean {
  return SOCIAL_REFUSALS.has(template ?? text);
}
