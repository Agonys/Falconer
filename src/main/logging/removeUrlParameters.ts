const URL_WITH_PARAMETERS = /\b((?:https?|wss?):\/\/[^\s'"?#]+)[?#][^\s'"]*/g;

/** URL parameters and fragments can hold login tokens: they never reach the log. */
export function removeUrlParameters(text: string): string {
  return text.replace(URL_WITH_PARAMETERS, '$1?…');
}
