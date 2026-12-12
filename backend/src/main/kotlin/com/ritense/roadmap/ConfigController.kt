package com.ritense.roadmap

import org.springframework.beans.factory.annotation.Value
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

/** Keycloak settings for the browser, in the shape keycloak-js expects */
data class KeycloakConfig(
    val url: String,
    val realm: String,
    val clientId: String,
)

data class FrontendConfig(
    val keycloak: KeycloakConfig,
)

/**
 * Settings the frontend needs before it can log in, so the same build works in every
 * environment. Public (no token needed): nothing secret in here.
 */
@RestController
class ConfigController(
    /** e.g. http://localhost:8180/realms/sandbox: the address the browser uses too */
    @Value("\${spring.security.oauth2.resourceserver.jwt.issuer-uri}") issuerUri: String,
    @Value("\${roadmap.keycloak.client-id}") clientId: String,
) {
    private val config: FrontendConfig = run {
        val (url, realm) = issuerUri.trimEnd('/').split("/realms/", limit = 2)
            .takeIf { it.size == 2 }
            ?: error("Issuer URI should look like https://host/realms/<realm>, was $issuerUri")
        FrontendConfig(KeycloakConfig(url = url, realm = realm, clientId = clientId))
    }

    @GetMapping("/api/config")
    fun get(): FrontendConfig = config
}
