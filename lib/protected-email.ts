/**
 * The contact address, stored encoded so it never appears as plain text in the
 * HTML, the JS bundle or the repo's components. It is only assembled in the
 * browser after the Turnstile check passes (see components/ui/EmailReveal).
 * To change the address, re-encode it: each number is charCode XOR 0x5a.
 */
const ENCODED = [50, 59, 40, 51, 107, 109, 104, 99, 26, 52, 55, 41, 47, 116, 63, 62, 47];

export function revealEmail(): string {
  return String.fromCharCode(...ENCODED.map((n) => n ^ 0x5a));
}
