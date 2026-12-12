import Keycloak from 'keycloak-js'

/** Settings from the backend (GET /api/config), so one build works in every environment */
interface FrontendConfig {
  keycloak: { url: string; realm: string; clientId: string }
}

let keycloak: Keycloak

/**
 * Log in through Keycloak (authorization code flow with PKCE), redirecting to it if needed.
 * Call once, before rendering the app.
 */
export async function initAuth(): Promise<void> {
  const response = await fetch('/api/config')
  if (!response.ok) throw new Error(`Loading the configuration failed (${response.status})`)
  const config: FrontendConfig = await response.json()
  keycloak = new Keycloak(config.keycloak)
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
