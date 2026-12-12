package com.ritense.roadmap

import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.context.annotation.Import
import org.springframework.http.MediaType
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.put

@Import(TestcontainersConfiguration::class)
@SpringBootTest
@AutoConfigureMockMvc
class RoadmapControllerTests {

    @Autowired
    lateinit var mockMvc: MockMvc

    @Autowired
    lateinit var jdbc: JdbcClient

    @BeforeEach
    fun resetRoadmap() {
        jdbc.sql("UPDATE roadmap SET items = '[]', version = 0 WHERE id = 1").update()
    }

    private val oneItem = """
        [{
          "id": "r1", "title": "CI/CD pipeline", "color": "blue", "labels": ["Q1"],
          "subItems": [{ "id": "s1", "title": "Build on every commit", "size": 2, "enabled": true }]
        }]
    """

    private fun putRoadmap(version: Int, items: String) =
        mockMvc.put("/api/roadmap") {
            contentType = MediaType.APPLICATION_JSON
            content = """{ "version": $version, "items": $items }"""
        }

    @Test
    fun `starts empty at version 0`() {
        mockMvc.get("/api/roadmap").andExpect {
            status { isOk() }
            jsonPath("$.version") { value(0) }
            jsonPath("$.items.length()") { value(0) }
        }
    }

    @Test
    fun `saves the roadmap and bumps the version`() {
        putRoadmap(0, oneItem).andExpect {
            status { isOk() }
            jsonPath("$.version") { value(1) }
        }
        mockMvc.get("/api/roadmap").andExpect {
            jsonPath("$.version") { value(1) }
            jsonPath("$.items[0].title") { value("CI/CD pipeline") }
            jsonPath("$.items[0].labels[0]") { value("Q1") }
            jsonPath("$.items[0].subItems[0].size") { value(2) }
        }
    }

    @Test
    fun `rejects a save based on an outdated version`() {
        putRoadmap(0, oneItem).andExpect { status { isOk() } } // now at version 1
        putRoadmap(0, "[]").andExpect {
            status { isConflict() }
            jsonPath("$.currentVersion") { value(1) }
        }
        // The first save is still there
        mockMvc.get("/api/roadmap").andExpect { jsonPath("$.items.length()") { value(1) } }
    }

    @Test
    fun `rejects invalid data`() {
        val badSize = oneItem.replace("\"size\": 2", "\"size\": 7")
        putRoadmap(0, badSize).andExpect { status { isBadRequest() } }

        val noTitle = oneItem.replace("\"title\": \"CI/CD pipeline\", ", "")
        putRoadmap(0, noTitle).andExpect { status { isBadRequest() } }
    }

    @Test
    fun `labels are optional`() {
        val withoutLabels = oneItem.replace("\"labels\": [\"Q1\"],", "")
        putRoadmap(0, withoutLabels).andExpect {
            status { isOk() }
            jsonPath("$.items[0].labels.length()") { value(0) }
        }
    }
}
