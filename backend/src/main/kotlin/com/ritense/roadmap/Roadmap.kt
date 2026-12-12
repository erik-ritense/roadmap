package com.ritense.roadmap

import java.time.OffsetDateTime

/*
 * Same shape as the frontend's types.ts. Invalid input (e.g. size 7, a missing title)
 * fails while reading the JSON request, which Spring answers with 400 Bad Request.
 */

data class SubItem(
    val id: String,
    val title: String,
    val size: Int,
    val enabled: Boolean,
) {
    init {
        require(id.isNotBlank()) { "Sub-item id must not be blank" }
        require(title.isNotBlank()) { "Sub-item title must not be blank" }
        require(size in 1..5) { "Sub-item size must be 1 to 5, was $size" }
    }
}

data class RoadmapItem(
    val id: String,
    val title: String,
    val color: String,
    val labels: List<String> = emptyList(),
    val subItems: List<SubItem>,
) {
    init {
        require(id.isNotBlank()) { "Item id must not be blank" }
        require(title.isNotBlank()) { "Item title must not be blank" }
        require(color.isNotBlank()) { "Item color must not be blank" }
    }
}

/** The roadmap as returned by the API */
data class RoadmapResponse(
    val version: Int,
    val updatedAt: OffsetDateTime,
    val items: List<RoadmapItem>,
)

/** Body of PUT /api/roadmap: the full new roadmap plus the version it was based on */
data class UpdateRoadmapRequest(
    val version: Int,
    val items: List<RoadmapItem>,
)

/** Thrown when a save is based on an outdated version (someone else saved in between) */
class VersionConflictException(val currentVersion: Int) :
    RuntimeException("The roadmap was changed by someone else (current version is $currentVersion)")
