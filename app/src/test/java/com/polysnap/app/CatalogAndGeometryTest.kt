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

    @Test
    fun everyModelObeysPhysicalMagnetEdgeRules() {
        val catalog = ModelRepository.parseCatalog(loadAssetsJson())

        fun sub(a: List<Double>, b: List<Double>) = listOf(a[0] - b[0], a[1] - b[1], a[2] - b[2])
        fun add(a: List<Double>, b: List<Double>) = listOf(a[0] + b[0], a[1] + b[1], a[2] + b[2])
        fun mul(a: List<Double>, s: Double) = listOf(a[0] * s, a[1] * s, a[2] * s)
        fun dot(a: List<Double>, b: List<Double>) = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
        fun cross(a: List<Double>, b: List<Double>) = listOf(
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]
        )
        fun len(a: List<Double>) = sqrt(dot(a, a))
        fun dist(a: List<Double>, b: List<Double>) = len(sub(a, b))
        fun samePt(a: List<Double>, b: List<Double>, tol: Double = 0.06) = dist(a, b) <= tol
        fun sameEdge(
            a0: List<Double>,
            a1: List<Double>,
            b0: List<Double>,
            b1: List<Double>,
            tol: Double = 0.06
        ) = (samePt(a0, b0, tol) && samePt(a1, b1, tol)) || (samePt(a0, b1, tol) && samePt(a1, b0, tol))

        fun faceNormal(pts: List<List<Double>>): List<Double> {
            val c = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))
            val l = len(c)
            return if (l > 1e-8) mul(c, 1.0 / l) else listOf(0.0, 1.0, 0.0)
        }

        fun pointInFaceInterior(
            p: List<Double>,
            pts: List<List<Double>>,
            planeTol: Double = 0.05,
            edgeTol: Double = 0.06
        ): Boolean {
            val n = faceNormal(pts)
            if (abs(dot(sub(p, pts[0]), n)) > planeTol) return false
            for (i in pts.indices) {
                val a = pts[i]
                val b = pts[(i + 1) % pts.size]
                val ab = sub(b, a)
                val abLen = len(ab)
                if (abLen < 1e-6) return false
                if (dot(cross(ab, sub(p, a)), n) <= edgeTol * abLen) return false
            }
            return true
        }

        fun segmentPiercesFace(p0: List<Double>, p1: List<Double>, pts: List<List<Double>>): Boolean {
            val n = faceNormal(pts)
            val d0 = dot(sub(p0, pts[0]), n)
            val d1 = dot(sub(p1, pts[0]), n)
            if (!((d0 > 0.04 && d1 < -0.04) || (d0 < -0.04 && d1 > 0.04))) return false
            val t = d0 / (d0 - d1)
            val hit = add(p0, mul(sub(p1, p0), t))
            return pointInFaceInterior(hit, pts, planeTol = 0.05, edgeTol = 0.05)
        }

        for (model in catalog.models) {
            val tiles = model.steps.flatMap { it.tiles }
            var interiorHits = 0
            var pierceHits = 0

            for (i in tiles.indices) {
                val pi = tiles[i].pts
                for (j in tiles.indices) {
                    if (i == j) continue
                    val pj = tiles[j].pts
                    val nj = faceNormal(pj)
                    val sampleTs = if (abs(nj[1]) > 0.95) listOf(0.5) else listOf(0.25, 0.5, 0.75)
                    for (ei in pi.indices) {
                        val a = pi[ei]
                        val b = pi[(ei + 1) % pi.size]
                        for (ts in sampleTs) {
                            val pt = add(a, mul(sub(b, a), ts))
                            if (pointInFaceInterior(pt, pj)) {
                                interiorHits++
                                break
                            }
                        }
                        if (segmentPiercesFace(a, b, pj)) pierceHits++
                    }
                }
            }

            assertEquals("${model.id} has edge-to-face-interior violations", 0, interiorHits)
            assertEquals("${model.id} has face-piercing violations", 0, pierceHits)

            if (!model.is2D && model.id != "domino_parkuru" && tiles.size > 1) {
                var floating = 0
                for (i in tiles.indices) {
                    val pi = tiles[i].pts
                    var attached = false
                    outer@ for (j in tiles.indices) {
                        if (i == j) continue
                        val pj = tiles[j].pts
                        for (ei in pi.indices) {
                            val a0 = pi[ei]
                            val a1 = pi[(ei + 1) % pi.size]
                            for (ej in pj.indices) {
                                val b0 = pj[ej]
                                val b1 = pj[(ej + 1) % pj.size]
                                if (sameEdge(a0, a1, b0, b1)) {
                                    attached = true
                                    break@outer
                                }
                            }
                        }
                    }
                    if (!attached) floating++
                }
                assertEquals("${model.id} has floating/unattached 3D tiles", 0, floating)
            }
        }
    }
}
