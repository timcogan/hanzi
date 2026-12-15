// HTML carries the policy even on static hosts without configurable headers.
// frame-ancestors is supported only as an HTTP response header.
export const policy = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "worker-src 'self'",
].join('; ')

export const commonHeaders = {
  'Referrer-Policy': 'no-referrer',
  'X-DNS-Prefetch-Control': 'off',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'microphone=(self), camera=(), geolocation=(), display-capture=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
}

export const productionHeaders = {
  ...commonHeaders,
  'Content-Security-Policy': policy + "; frame-ancestors 'none'",
}
