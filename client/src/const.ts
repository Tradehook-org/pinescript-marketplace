export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Flag to indicate email/password auth is enabled
export const USE_EMAIL_AUTH = true;

// This function now returns a special URL that triggers the login dialog
// The actual redirect is handled by the LoginDialog component
export const getLoginUrl = () => {
  // Return a special hash URL that will be intercepted to show the login dialog
  return "#login";
};

// Legacy OAuth URL generator (kept for reference, not used when USE_EMAIL_AUTH is true)
export const getLegacyOAuthUrl = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  return url.toString();
};
