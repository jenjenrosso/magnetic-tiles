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

data class ProjectedCarPart(
    val screenPts: List<ProjectedPoint>,
    val avgDepth: Float,
    val fillArgb: Int,
    val strokeArgb: Int,
    val strokeScale: Float = 1f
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

        if (model.id.startsWith("mc_")) {
            minY = min(minY, -0.48f)
            allPts.add(Vec3((minX + maxX) * 0.5f, -0.48f, (minZ + maxZ) * 0.5f))
        }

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

    /**
     * Projects 3D wheeled car bases (chassis slab + 4 rubber tires + silver hubcaps)
     * underneath Magly Magnetic Cars models (ids starting with "mc_").
     */
    fun projectCarBases(
        model: BuildModel,
        theta: Float,
        phi: Float,
        width: Float,
        height: Float,
        paddingFactor: Float = 1.12f,
        yOffsetPx: Float = 0f
    ): List<ProjectedCarPart> {
        if (!model.id.startsWith("mc_")) return emptyList()
        val baseTiles = model.steps.firstOrNull()?.tiles ?: return emptyList()
        if (baseTiles.size < 2) return emptyList()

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

        val parts = mutableListOf<ProjectedCarPart>()

        fun addPoly(worldPts: List<Vec3>, baseArgb: Int, strokeArgb: Int, strokeScale: Float = 1f, depthBias: Float = 0f) {
            val proj = worldPts.map(::project)
            val avgDepth = proj.sumOf { it.depth.toDouble() }.toFloat() / proj.size + depthBias
            val normal = if (worldPts.size >= 3) {
                (worldPts[1] - worldPts[0]).cross(worldPts[2] - worldPts[0]).normalized()
            } else {
                Vec3(0f, 1f, 0f)
            }
            val light = 0.78f + 0.28f * abs(normal.dot(LIGHT_DIR))
            parts.add(
                ProjectedCarPart(
                    screenPts = proj,
                    avgDepth = avgDepth,
                    fillArgb = shadeArgb(baseArgb, light, 1f),
                    strokeArgb = strokeArgb,
                    strokeScale = strokeScale
                )
            )
        }

        fun addWheel(cx: Float, cy: Float, cz: Float, rOuter: Float, rHub: Float, sideSign: Float) {
            val segs = 14
            val zInner = cz
            val zOuter = cz + sideSign * 0.11f
            val tireDark = 0xFF2B313B.toInt()
            val tireStroke = 0xFF1A1E24.toInt()
            val hubSilver = 0xFFE5ECF4.toInt()
            val hubStroke = 0xFF8A96A8.toInt()

            val innerRing = List(segs) { i ->
                val a = (2.0 * Math.PI * i / segs).toFloat()
                Vec3(cx + cos(a) * rOuter, cy + sin(a) * rOuter, zInner)
            }
            val outerRing = List(segs) { i ->
                val a = (2.0 * Math.PI * i / segs).toFloat()
                Vec3(cx + cos(a) * rOuter, cy + sin(a) * rOuter, zOuter)
            }
            val hubRing = List(segs) { i ->
                val a = (2.0 * Math.PI * i / segs).toFloat()
                Vec3(cx + cos(a) * rHub, cy + sin(a) * rHub, zOuter + sideSign * 0.01f)
            }

            // Tire tread quads around cylinder
            for (i in 0 until segs) {
                val nxt = (i + 1) % segs
                addPoly(
                    listOf(innerRing[i], innerRing[nxt], outerRing[nxt], outerRing[i]),
                    tireDark,
                    tireStroke,
                    0.5f
                )
            }
            // Inner & outer tire faces + bright silver hubcap
            addPoly(innerRing, tireDark, tireStroke, 0.9f)
            addPoly(outerRing, 0xFF343B47.toInt(), tireStroke, 1.0f, depthBias = 0.01f)
            addPoly(hubRing, hubSilver, hubStroke, 0.8f, depthBias = 0.02f)
        }

        // Group step 0 base tiles in pairs (each car is a 1x2 unit chassis)
        val numCars = baseTiles.size / 2
        for (k in 0 until numCars) {
            val pair = listOf(baseTiles[2 * k], baseTiles[2 * k + 1])
            var x0 = Float.POSITIVE_INFINITY
            var x1 = Float.NEGATIVE_INFINITY
            var z0 = Float.POSITIVE_INFINITY
            var z1 = Float.NEGATIVE_INFINITY
            for (t in pair) {
                for (p in t.pts) {
                    x0 = min(x0, p[0].toFloat())
                    x1 = max(x1, p[0].toFloat())
                    z0 = min(z0, p[2].toFloat())
                    z1 = max(z1, p[2].toFloat())
                }
            }

            val bodyArgb = parseHexColor(pair[0].colorHex)
            val bodyStroke = shadeArgb(bodyArgb, 0.58f, 1f)
            val bumperArgb = shadeArgb(bodyArgb, 0.78f, 1f)

            val bx0 = x0 - 0.10f
            val bx1 = x1 + 0.10f
            val bz0 = z0 - 0.02f
            val bz1 = z1 + 0.02f
            val yTop = -0.01f
            val yBot = -0.22f

            // Chassis 3D slab (6 faces)
            val p000 = Vec3(bx0, yBot, bz0)
            val p100 = Vec3(bx1, yBot, bz0)
            val p101 = Vec3(bx1, yBot, bz1)
            val p001 = Vec3(bx0, yBot, bz1)
            val p010 = Vec3(bx0, yTop, bz0)
            val p110 = Vec3(bx1, yTop, bz0)
            val p111 = Vec3(bx1, yTop, bz1)
            val p011 = Vec3(bx0, yTop, bz1)

            addPoly(listOf(p000, p100, p101, p001), bumperArgb, bodyStroke) // bottom
            addPoly(listOf(p000, p100, p110, p010), bodyArgb, bodyStroke)   // back side
            addPoly(listOf(p001, p101, p111, p011), bodyArgb, bodyStroke)   // front side
            addPoly(listOf(p000, p001, p011, p010), bumperArgb, bodyStroke) // left bumper
            addPoly(listOf(p100, p101, p111, p110), bumperArgb, bodyStroke) // right bumper
            addPoly(listOf(p010, p110, p111, p011), bodyArgb, bodyStroke)   // top deck

            // 4 wheels on left/right sides of the chassis
            val wheelY = -0.22f
            val wxFront = x0 + 0.42f
            val wxRear = x1 - 0.42f
            addWheel(wxFront, wheelY, bz0, 0.24f, 0.12f, -1f)
            addWheel(wxRear, wheelY, bz0, 0.24f, 0.12f, -1f)
            addWheel(wxFront, wheelY, bz1, 0.24f, 0.12f, 1f)
            addWheel(wxRear, wheelY, bz1, 0.24f, 0.12f, 1f)
        }

        parts.sortBy { it.avgDepth }
        return parts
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
