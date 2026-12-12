import Keycloak from 'keycloak-js'

/**
 * Login through Keycloak (authorization code flow with PKCE).
 * Defaults match docker-compose.yml; set VITE_KEYCLOAK_URL, VITE_KEYCLOAK_REALM and
 * VITE_KEYCLOAK_CLIENT_ID (e.g. in a .env file) for another environment.
 */
const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8180',
  realm: import.meta.env.VITE_KEYCLOAK_REALM ?? 'sandbox',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'roadmap-frontend',
})

/** Log in (redirecting to Keycloak if needed). Call once, before rendering the app. */
export async function initAuth(): Promise<void> {
  await keycloak.init({ onLoad: 'login-required', pkceMethod: 'S256' })
}

/** A valid access token, refreshed first if it expires within 30 seconds */
export async function getAccessToken(): Promise<string> {
  try {
    await keycloak.updateToken(30)
  } catch {
    // The Keycloak session has ended (e.g. logged out elsewhere): log in again
    await keycloak.login()
  }
  return keycloak.token!
}

/** Display name of the logged-in user */
export function currentUserName(): string {
  const token = keycloak.tokenParsed as { name?: string; preferred_username?: string } | undefined
  return token?.name ?? token?.preferred_username ?? 'unknown user'
}

export function logout(): void {
  void keycloak.logout({ redirectUri: window.location.origin })
}
