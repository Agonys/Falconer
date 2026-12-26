const SIGN_IN_ORIGIN = 'https://accounts.google.com';

/** Whether a pop-up is Google's sign-in, the only one that opens inside the app. */
export function isSignInUrl(url: string): boolean {
  return URL.parse(url)?.origin === SIGN_IN_ORIGIN;
}
