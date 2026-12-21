export const basePolicy = [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://www.google.com https://www.google.de https://www.googleadservices.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com",
      "font-src 'self'",
      "connect-src 'self' https://www.google.com https://www.google.de https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.googletagmanager.com https://pagead2.googlesyndication.com",
      "frame-src https://www.google.com https://www.google.de https://td.doubleclick.net",
      "media-src 'self'",
      "manifest-src 'self'",
      "worker-src 'self' blob:",
      "upgrade-insecure-requests",
    ];

export function contentSecurityPolicy(nonce?: string) {
  return basePolicy.map((directive) => {
    if (nonce && directive.startsWith("script-src ")) {
      return `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`;
    }
    return directive;
  }).join("; ");
}
