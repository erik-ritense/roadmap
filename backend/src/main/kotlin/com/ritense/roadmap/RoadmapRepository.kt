package com.ritense.roadmap

import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import tools.jackson.databind.json.JsonMapper
import tools.jackson.module.kotlin.readValue
import java.time.OffsetDateTime

@Repository
class RoadmapRepository(
    private val jdbc: JdbcClient,
    private val json: JsonMapper,
) {

    fun get(): RoadmapResponse =
        jdbc.sql("SELECT items::text AS items, version, updated_at FROM roadmap WHERE id = 1")
            .query { rs, _ ->
                RoadmapResponse(
                    version = rs.getInt("version"),
                    updatedAt = rs.getObject("updated_at", OffsetDateTime::class.java),
                    items = json.readValue(rs.getString("items")),
                )
            }
            .single()

    /**
     * Save the roadmap, but only if it is still at [expectedVersion].
     * Returns false when someone else saved in between.
     */
    fun update(expectedVersion: Int, items: List<RoadmapItem>): Boolean {
        val rows = jdbc.sql(
            """
            UPDATE roadmap
               SET items = :items::jsonb, version = version + 1, updated_at = now()
             WHERE id = 1 AND version = :version
            """.trimIndent(),
        )
            .param("items", json.writeValueAsString(items))
            .param("version", expectedVersion)
            .update()
        return rows == 1
    }
}
