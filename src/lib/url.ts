/**
 * Only http(s) links may be stored or rendered. Anything else — `javascript:`,
 * `data:`, protocol-relative or malformed URLs — is refused, so a wish-list link
 * can never run script in another member's browser.
 */
const SAFE_HTTP_URL = /^https?:\/\//i;

export function isSafeHttpUrl(value: string | null | undefined): value is string {
  return typeof value === "string" && SAFE_HTTP_URL.test(value.trim());
}
