import { isSignInUrl } from '@main/views/isSignInUrl';
import { describe, expect, it } from 'vitest';

describe('isSignInUrl', () => {
  it("opens Google's sign-in inside the app", () => {
    expect(isSignInUrl('https://accounts.google.com/gsi/select?client_id=x&ux_mode=popup')).toBe(
      true,
    );
  });

  it.each([
    'http://accounts.google.com/gsi/select',
    'https://accounts.google.com.example.com/',
    'https://accounts.google.com@example.com/',
    'https://example.com/?next=https://accounts.google.com',
    'https://evil-accounts.google.com/',
    'https://google.com/',
    'https://accounts.google.com:8443/',
    'https://huntera.com.br/',
    'about:blank',
    'not a URL',
    '',
  ])('leaves %s to the browser', (url) => {
    expect(isSignInUrl(url)).toBe(false);
  });
});
