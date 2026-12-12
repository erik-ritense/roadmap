package com.ritense.roadmap

import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import java.net.URI

@RestController
@RequestMapping("/api/roadmaps")
class RoadmapController(private val repository: RoadmapRepository) {

    @GetMapping
    fun list(): List<RoadmapSummary> = repository.list()

    /** Create a new, empty roadmap. Answers 201 Created with the new roadmap. */
    @PostMapping
    @Transactional
    fun create(@RequestBody request: CreateRoadmapRequest): ResponseEntity<RoadmapResponse> {
        val id = repository.create(request.name.trim())
        return ResponseEntity.created(URI.create("/api/roadmaps/$id")).body(get(id))
    }

    @GetMapping("/{id}")
    fun get(@PathVariable id: Long): RoadmapResponse =
        repository.find(id) ?: throw RoadmapNotFoundException(id)

    /** Replace the roadmap's items. Answers 409 Conflict if [UpdateRoadmapRequest.version] is outdated. */
    @PutMapping("/{id}")
    @Transactional
    fun update(@PathVariable id: Long, @RequestBody request: UpdateRoadmapRequest): RoadmapResponse {
        if (!repository.update(id, request.version, request.items)) {
            val current = get(id) // 404 if it doesn't exist
            throw VersionConflictException(current.version)
        }
        return get(id)
    }

    /** Rename. Doesn't touch the items or their version, so it never conflicts with edits. */
    @PatchMapping("/{id}")
    @Transactional
    fun rename(@PathVariable id: Long, @RequestBody request: RenameRoadmapRequest): RoadmapSummary {
        if (!repository.rename(id, request.name.trim())) throw RoadmapNotFoundException(id)
        return repository.list().first { it.id == id }
    }

    /** Delete for everyone. Answers 204 No Content. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: Long) {
        if (!repository.delete(id)) throw RoadmapNotFoundException(id)
    }

    @ExceptionHandler
    fun handleConflict(e: VersionConflictException): ProblemDetail =
        ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.message).apply {
            title = "Version conflict"
            setProperty("currentVersion", e.currentVersion)
        }

    @ExceptionHandler
    fun handleNotFound(e: RoadmapNotFoundException): ProblemDetail =
        ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.message).apply {
            title = "Roadmap not found"
        }
}
