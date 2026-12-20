package com.polysnap.app.geometry

import com.polysnap.app.data.BuildModel
import com.polysnap.app.data.TileSpec
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

data class Vec3(val x: Float, val y: Float, val z: Float) {
    operator fun plus(o: Vec3) = Vec3(x + o.x, y + o.y, z + o.z)
    operator fun minus(o: Vec3) = Vec3(x - o.x, y - o.y, z - o.z)
    operator fun times(k: Float) = Vec3(x * k, y * k, z * k)

    fun dot(o: Vec3): Float = x * o.x + y * o.y + z * o.z

    fun cross(o: Vec3): Vec3 = Vec3(
        y * o.z - z * o.y,
        z * o.x - x * o.z,
        x * o.y - y * o.x
    )

    fun length(): Float = sqrt(x * x + y * y + z * z)

    fun normalized(): Vec3 {
        val len = length()
        return if (len > 1e-6f) this * (1f / len) else Vec3(0f, 1f, 0f)
    }
}

data class ProjectedPoint(val x: Float, val y: Float, val depth: Float)

data class ModelBounds(
    val center: Vec3,
    val radius: Float,
    val minY: Float
)

data class ProjectedTile(
    val spec: TileSpec,
    val worldPts: List<Vec3>,
    val screenPts: List<ProjectedPoint>,
    val avgDepth: Float,
    val lightFactor: Float,
    val isNewStep: Boolean
)

object GeometryEngine {
    val LIGHT_DIR: Vec3 = Vec3(0.35f, 1.0f, 0.55f).normalized()
    const val DEFAULT_THETA: Float = 0.62f
    const val DEFAULT_PHI: Float = 0.50f

    fun toVec3(coords: List<Double>): Vec3 =
        Vec3(coords[0].toFloat(), coords[1].toFloat(), coords[2].toFloat())

    fun computeBounds(model: BuildModel): ModelBounds {
        var minX = Float.POSITIVE_INFINITY
        var minY = Float.POSITIVE_INFINITY
        var minZ = Float.POSITIVE_INFINITY
        var maxX = Float.NEGATIVE_INFINITY
        var maxY = Float.NEGATIVE_INFINITY
        var maxZ = Float.NEGATIVE_INFINITY

        val allPts = mutableListOf<Vec3>()
        for (step in model.steps) {
            for (tile in step.tiles) {
                for (p in tile.pts) {
                    val v = toVec3(p)
                    allPts.add(v)
                    minX = min(minX, v.x)
                    minY = min(minY, v.y)
                    minZ = min(minZ, v.z)
                    maxX = max(maxX, v.x)
                    maxY = max(maxY, v.y)
                    maxZ = max(maxZ, v.z)
                }
            }
        }
        if (allPts.isEmpty()) return ModelBounds(Vec3(0f, 0f, 0f), 1f, 0f)

        val center = Vec3((minX + maxX) * 0.5f, (minY + maxY) * 0.5f, (minZ + maxZ) * 0.5f)
        var maxR = 0.5f
        for (v in allPts) {
            maxR = max(maxR, (v - center).length())
        }
        return ModelBounds(center = center, radius = maxR, minY = minY)
    }

    fun projectModel(
        model: BuildModel,
        uptoStepIndex: Int,
        highlightCurrentStep: Boolean,
        theta: Float,
        phi: Float,
        width: Float,
        height: Float,
        paddingFactor: Float = 1.12f,
        yOffsetPx: Float = 0f
    ): Pair<List<ProjectedTile>, Float> {
        val bounds = computeBounds(model)
        val scale = min(width, height) / (2f * bounds.radius * paddingFactor)
        val ct = cos(theta)
        val st = sin(theta)
        val cp = cos(phi)
        val sp = sin(phi)

        fun project(p: Vec3): ProjectedPoint {
            val q = p - bounds.center
            val x1 = q.x * ct - q.z * st
            val z1 = q.x * st + q.z * ct
            val sx = width * 0.5f + x1 * scale
            val sy = height * 0.5f + yOffsetPx + (-q.y * cp + z1 * sp) * scale
            val depth = z1 * cp + q.y * sp
            return ProjectedPoint(sx, sy, depth)
        }

        val lastIndex = uptoStepIndex.coerceIn(0, model.steps.lastIndex)
        val result = mutableListOf<ProjectedTile>()

        for (stepIdx in 0..lastIndex) {
            val step = model.steps[stepIdx]
            val isNew = highlightCurrentStep && stepIdx == lastIndex
            for (tile in step.tiles) {
                val world = tile.pts.map(::toVec3)
                val projected = world.map(::project)
                val avgDepth = projected.sumOf { it.depth.toDouble() }.toFloat() / projected.size
                val normal = if (world.size >= 3) {
                    (world[1] - world[0]).cross(world[2] - world[0]).normalized()
                } else {
                    Vec3(0f, 1f, 0f)
                }
                val light = 0.84f + 0.26f * abs(normal.dot(LIGHT_DIR))
                result.add(
                    ProjectedTile(
                        spec = tile,
                        worldPts = world,
                        screenPts = projected,
                        avgDepth = avgDepth,
                        lightFactor = light,
                        isNewStep = isNew
                    )
                )
            }
        }

        // Painter's algorithm: back-to-front by average depth
        result.sortBy { it.avgDepth }
        return result to scale
    }

    fun parseHexColor(hex: String): Int {
        val clean = hex.removePrefix("#")
        val rgb = clean.toLongOrNull(16) ?: 0x6FB1EA
        return (0xFF000000L or rgb).toInt()
    }

    fun shadeArgb(argb: Int, factor: Float, alpha: Float = 1f): Int {
        val r = (argb shr 16) and 0xFF
        val g = (argb shr 8) and 0xFF
        val b = argb and 0xFF
        fun adj(c: Int): Int {
            val v = if (factor > 1f) c + (255 - c) * (factor - 1f) else c * factor
            return v.toInt().coerceIn(0, 255)
        }
        val a = (alpha.coerceIn(0f, 1f) * 255f).toInt()
        return (a shl 24) or (adj(r) shl 16) or (adj(g) shl 8) or adj(b)
    }
}
