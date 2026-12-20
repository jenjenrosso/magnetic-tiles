package com.polysnap.app

import com.polysnap.app.data.ModelCategory
import com.polysnap.app.data.ModelRepository
import com.polysnap.app.data.TileSetPreset
import com.polysnap.app.data.TileType
import com.polysnap.app.geometry.GeometryEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import kotlin.math.abs
import kotlin.math.sqrt

class CatalogAndGeometryTest {

    private fun loadAssetsJson(): String {
        val candidates = listOf(
            File("src/main/assets/models.json"),
            File("app/src/main/assets/models.json")
        )
        val file = candidates.firstOrNull { it.exists() }
            ?: error("models.json not found in ${File(".").absolutePath}")
        return file.readText()
    }

    @Test
    fun catalogParses200PlusModelsAcrossAllCategoriesAndSets() {
        val catalog = ModelRepository.parseCatalog(loadAssetsJson())
        assertTrue("Expected at least 200 models, got ${catalog.models.size}", catalog.models.size >= 200)

        val ids = catalog.models.map { it.id }.toSet()
        assertEquals("Model IDs must be unique", catalog.models.size, ids.size)

        // Every category except ALL must have models
        for (cat in ModelCategory.entries.filter { it != ModelCategory.ALL }) {
            val count = catalog.models.count { it.category == cat.id }
            assertTrue("Category ${cat.id} should have models, got $count", count >= 20)
        }

        val fits36 = catalog.models.count { TileSetPreset.SET_36.inventory.fits(it.requiredInventory()) }
        val fits72 = catalog.models.count { TileSetPreset.SET_72.inventory.fits(it.requiredInventory()) }
        val fits108 = catalog.models.count { TileSetPreset.SET_108.inventory.fits(it.requiredInventory()) }
        val fits144 = catalog.models.count { TileSetPreset.SET_144.inventory.fits(it.requiredInventory()) }
        val fits180 = catalog.models.count { TileSetPreset.SET_180.inventory.fits(it.requiredInventory()) }

        assertTrue("Expected >= 100 models for 36-piece set, got $fits36", fits36 >= 100)
        assertTrue("Expected >= 170 models for 72-piece set, got $fits72", fits72 >= 170)
        assertTrue("Expected >= 195 models for 108-piece set, got $fits108", fits108 >= 195)
        assertTrue("Expected >= 200 models for 144-piece set, got $fits144", fits144 >= 200)
        assertEquals("All models must fit 180-piece set", catalog.models.size, fits180)
    }

    @Test
    fun everyTileMatchesPhysicalModularGeometry() {
        val catalog = ModelRepository.parseCatalog(loadAssetsJson())
        val tallLeg = 14.0 / 7.5
        val expectedEdges = mapOf(
            TileType.KARE to listOf(1.0, 1.0, 1.0, 1.0),
            TileType.ESKENAR to listOf(1.0, 1.0, 1.0),
            TileType.DIK to listOf(1.0, 1.0, sqrt(2.0)),
            TileType.UZUN to listOf(1.0, tallLeg, tallLeg)
        )

        for (model in catalog.models) {
            assertTrue("${model.id} must have steps", model.steps.isNotEmpty())
            assertTrue("${model.id} TR title missing", model.nameTr.isNotBlank())
            assertTrue("${model.id} EN title missing", model.nameEn.isNotBlank())

            for ((stepIdx, step) in model.steps.withIndex()) {
                assertTrue("${model.id} step $stepIdx has no tiles", step.tiles.isNotEmpty())
                for (tile in step.tiles) {
                    val expected = expectedEdges.getValue(tile.tileType)
                    assertEquals(
                        "${model.id} vertex count mismatch for ${tile.type}",
                        expected.size,
                        tile.pts.size
                    )
                    val actual = tile.pts.indices.map { i ->
                        val a = tile.pts[i]
                        val b = tile.pts[(i + 1) % tile.pts.size]
                        sqrt(
                            (a[0] - b[0]) * (a[0] - b[0]) +
                                (a[1] - b[1]) * (a[1] - b[1]) +
                                (a[2] - b[2]) * (a[2] - b[2])
                        )
                    }.sorted()

                    for (i in actual.indices) {
                        assertTrue(
                            "${model.id} step $stepIdx (${tile.type}): edge ${actual[i]} != ${expected[i]}",
                            abs(actual[i] - expected[i]) < 0.035
                        )
                    }
                }
            }
        }
    }

    @Test
    fun geometryProjectionProducesFiniteDepthSortedCoordinates() {
        val catalog = ModelRepository.parseCatalog(loadAssetsJson())
        for (model in catalog.models) {
            val (projected, scale) = GeometryEngine.projectModel(
                model = model,
                uptoStepIndex = model.steps.lastIndex,
                highlightCurrentStep = true,
                theta = GeometryEngine.DEFAULT_THETA,
                phi = GeometryEngine.DEFAULT_PHI,
                width = 400f,
                height = 400f
            )
            assertEquals(model.totalPieces, projected.size)
            assertTrue("Scale must be positive for ${model.id}", scale > 0f)
            for (i in 1 until projected.size) {
                assertTrue(
                    "Projected tiles must be sorted back-to-front for ${model.id}",
                    projected[i - 1].avgDepth <= projected[i].avgDepth + 1e-4f
                )
            }
            for (tile in projected) {
                for (pt in tile.screenPts) {
                    assertTrue(pt.x.isFinite() && pt.y.isFinite() && pt.depth.isFinite())
                }
            }
        }
    }
}
