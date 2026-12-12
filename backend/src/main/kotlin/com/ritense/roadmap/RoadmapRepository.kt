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

    /** All roadmaps, oldest first */
    fun list(): List<RoadmapSummary> =
        jdbc.sql("SELECT id, name, updated_at FROM roadmap ORDER BY id")
            .query { rs, _ ->
                RoadmapSummary(
                    id = rs.getLong("id"),
                    name = rs.getString("name"),
                    updatedAt = rs.getObject("updated_at", OffsetDateTime::class.java),
                )
            }
            .list()

    fun find(id: Long): RoadmapResponse? =
        jdbc.sql("SELECT id, name, items::text AS items, version, updated_at FROM roadmap WHERE id = :id")
            .param("id", id)
            .query { rs, _ ->
                RoadmapResponse(
                    id = rs.getLong("id"),
                    name = rs.getString("name"),
                    version = rs.getInt("version"),
                    updatedAt = rs.getObject("updated_at", OffsetDateTime::class.java),
                    items = json.readValue(rs.getString("items")),
                )
            }
            .optional()
            .orElse(null)

    /** Create an empty roadmap and return its id */
    fun create(name: String): Long =
        jdbc.sql("INSERT INTO roadmap (name) VALUES (:name) RETURNING id")
            .param("name", name)
            .query(Long::class.java)
            .single()

    /** Returns false if the roadmap doesn't exist */
    fun rename(id: Long, name: String): Boolean =
        jdbc.sql("UPDATE roadmap SET name = :name WHERE id = :id")
            .param("id", id)
            .param("name", name)
            .update() == 1

    /** Returns false if the roadmap doesn't exist */
    fun delete(id: Long): Boolean =
        jdbc.sql("DELETE FROM roadmap WHERE id = :id")
            .param("id", id)
            .update() == 1

    /**
     * Save the roadmap's items, but only if it is still at [expectedVersion].
     * Returns false when someone else saved in between (or the roadmap doesn't exist).
     */
    fun update(id: Long, expectedVersion: Int, items: List<RoadmapItem>): Boolean {
        val rows = jdbc.sql(
            """
            UPDATE roadmap
               SET items = :items::jsonb, version = version + 1, updated_at = now()
             WHERE id = :id AND version = :version
            """.trimIndent(),
        )
            .param("id", id)
            .param("items", json.writeValueAsString(items))
            .param("version", expectedVersion)
            .update()
        return rows == 1
    }
}
