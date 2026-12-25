export type SocialProviderAvailability = {
  google: boolean;
  github: boolean;
};

/**
 * Server-only provider availability check.
 *
 * Only the resulting booleans are passed to client components. Client IDs and
 * secrets are never serialized into the browser bundle.
 */
export function getSocialProviderAvailability(): SocialProviderAvailability {
  return {
    google: Boolean(
      process.env.GOOGLE_CLIENT_ID?.trim() &&
        process.env.GOOGLE_CLIENT_SECRET?.trim(),
    ),
    github: Boolean(
      process.env.GITHUB_CLIENT_ID?.trim() &&
        process.env.GITHUB_CLIENT_SECRET?.trim(),
    ),
  };
}
