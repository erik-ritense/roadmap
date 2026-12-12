package com.ritense.roadmap

import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/roadmap")
class RoadmapController(private val repository: RoadmapRepository) {

    @GetMapping
    fun get(): RoadmapResponse = repository.get()

    /** Replace the whole roadmap. Answers 409 Conflict if [UpdateRoadmapRequest.version] is outdated. */
    @PutMapping
    @Transactional
    fun update(@RequestBody request: UpdateRoadmapRequest): RoadmapResponse {
        if (!repository.update(request.version, request.items)) {
            throw VersionConflictException(repository.get().version)
        }
        return repository.get()
    }

    @ExceptionHandler
    fun handleConflict(e: VersionConflictException): ProblemDetail =
        ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.message).apply {
            title = "Version conflict"
            setProperty("currentVersion", e.currentVersion)
        }
}
