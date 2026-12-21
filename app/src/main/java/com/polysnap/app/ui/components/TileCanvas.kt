package com.polysnap.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.BuildModel
import com.polysnap.app.data.TileType
import com.polysnap.app.geometry.GeometryEngine
import com.polysnap.app.geometry.ProjectedTile
import com.polysnap.app.ui.theme.AppColors
import kotlin.math.max
import kotlin.math.min

/**
 * Pure vector 3D translucent magnetic tile renderer using Compose Canvas.
 * Projects exact modular 7.5 cm tile geometry, depth-sorts back-to-front,
 * and draws beveled frames, translucent glass centers, and cross-bracing ribs.
 */
@Composable
fun ModelCanvas(
    model: BuildModel,
    modifier: Modifier = Modifier,
    uptoStepIndex: Int = model.steps.lastIndex,
    highlightCurrentStep: Boolean = false,
    calloutLabel: String? = null,
    theta: Float = GeometryEngine.DEFAULT_THETA,
    phi: Float = GeometryEngine.DEFAULT_PHI,
    showShadow: Boolean = true,
    paddingFactor: Float = 1.14f,
    interactive: Boolean = false,
    onRotate: ((deltaTheta: Float, deltaPhi: Float) -> Unit)? = null
) {
    Box(
        modifier = modifier.then(
            if (interactive && onRotate != null) {
                Modifier.pointerInput(model.id) {
                    detectDragGestures { change, dragAmount ->
                        change.consume()
                        onRotate(dragAmount.x * 0.011f, dragAmount.y * 0.006f)
                    }
                }
            } else {
                Modifier
            }
        )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            if (size.width <= 0f || size.height <= 0f) return@Canvas
            val yOffset = if (calloutLabel != null) size.height * 0.05f else 0f
            val (tiles, scale) = GeometryEngine.projectModel(
                model = model,
                uptoStepIndex = uptoStepIndex,
                highlightCurrentStep = highlightCurrentStep,
                theta = theta,
                phi = phi,
                width = size.width,
                height = size.height,
                paddingFactor = paddingFactor,
                yOffsetPx = yOffset
            )
            if (tiles.isEmpty()) return@Canvas

            val carParts = GeometryEngine.projectCarBases(
                model = model,
                theta = theta,
                phi = phi,
                width = size.width,
                height = size.height,
                paddingFactor = paddingFactor,
                yOffsetPx = yOffset
            )

            val strokeW = max(1.2f, scale * 0.018f)

            // Soft ground shadow ellipse beneath lowest projected vertex
            if (showShadow) {
                val bounds = GeometryEngine.computeBounds(model)
                var maxY = 0f
                for (t in tiles) {
                    for (p in t.screenPts) {
                        if (p.y > maxY) maxY = p.y
                    }
                }
                for (cp in carParts) {
                    for (p in cp.screenPts) {
                        if (p.y > maxY) maxY = p.y
                    }
                }
                val rx = min(size.width * 0.44f, bounds.radius * scale * 0.86f)
                val ry = rx * 0.18f
                val cy = min(size.height - ry - 4f, maxY + ry * 0.35f)
                drawOval(
                    color = AppColors.InkDark.copy(alpha = 0.075f),
                    topLeft = Offset(size.width * 0.5f - rx, cy - ry),
                    size = Size(rx * 2f, ry * 2f)
                )
            }

            // Depth-merge 3D wheeled car base(s) and translucent magnetic tiles back-to-front
            var ci = 0
            var ti = 0
            while (ci < carParts.size || ti < tiles.size) {
                val drawCar = ci < carParts.size &&
                    (ti >= tiles.size || carParts[ci].avgDepth <= tiles[ti].avgDepth)
                if (drawCar) {
                    val part = carParts[ci++]
                    if (part.screenPts.size >= 3) {
                        val path = Path().apply {
                            moveTo(part.screenPts[0].x, part.screenPts[0].y)
                            for (i in 1 until part.screenPts.size) {
                                lineTo(part.screenPts[i].x, part.screenPts[i].y)
                            }
                            close()
                        }
                        drawPath(path = path, color = Color(part.fillArgb))
                        drawPath(
                            path = path,
                            color = Color(part.strokeArgb),
                            style = Stroke(width = strokeW * part.strokeScale, join = StrokeJoin.Round)
                        )
                    }
                } else {
                    drawMagneticTile(tiles[ti++], strokeW)
                }
            }

            // Golden highlight glow on newly placed pieces in step-by-step mode
            val newTiles = tiles.filter { it.isNewStep }
            for (tile in newTiles) {
                drawHighlightGlow(tile, strokeW)
            }

            // Subtle curved arrow from top callout pill to highest newly placed tile vertex
            if (calloutLabel != null && newTiles.isNotEmpty()) {
                var target = newTiles.first().screenPts.first()
                for (t in newTiles) {
                    for (p in t.screenPts) {
                        if (p.y < target.y) target = p
                    }
                }
                val startX = size.width * 0.54f
                val startY = 44.dp.toPx()
                val endX = target.x
                val endY = max(startY + 12f, target.y - 8f)
                val ctrlX = (startX + endX) * 0.5f - 18f
                val ctrlY = (startY + endY) * 0.5f

                val arrowPath = Path().apply {
                    moveTo(startX, startY)
                    quadraticTo(ctrlX, ctrlY, endX, endY)
                }
                drawPath(
                    path = arrowPath,
                    color = Color(0xFF6B7A90),
                    style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
                )
                drawCircle(
                    color = Color(0xFFFFC531),
                    radius = 4.dp.toPx(),
                    center = Offset(endX, endY)
                )
                drawCircle(
                    color = Color(0xFF6B7A90),
                    radius = 4.dp.toPx(),
                    center = Offset(endX, endY),
                    style = Stroke(width = 1.5.dp.toPx())
                )
            }
        }

        // Crisp Compose callout pill pinned at top so it never overlaps the build
        if (calloutLabel != null) {
            Surface(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = 8.dp),
                shape = RoundedCornerShape(999.dp),
                color = Color.White,
                shadowElevation = 4.dp
            ) {
                Text(
                    text = calloutLabel,
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AppColors.InkDark
                )
            }
        }
    }
}

private fun DrawScope.drawMagneticTile(tile: ProjectedTile, strokeW: Float) {
    val pts = tile.screenPts
    if (pts.size < 3) return

    val baseArgb = GeometryEngine.parseHexColor(tile.spec.colorHex)
    val k = tile.lightFactor

    var cx = 0f
    var cy = 0f
    for (p in pts) {
        cx += p.x
        cy += p.y
    }
    cx /= pts.size
    cy /= pts.size

    val inset = when (tile.spec.tileType) {
        TileType.KARE -> 0.78f
        TileType.UZUN -> 0.72f
        else -> 0.65f
    }
    val innerPts = pts.map { p ->
        Offset(cx + (p.x - cx) * inset, cy + (p.y - cy) * inset)
    }

    // 1. Translucent glass center
    val innerPath = Path().apply {
        moveTo(innerPts[0].x, innerPts[0].y)
        for (i in 1 until innerPts.size) lineTo(innerPts[i].x, innerPts[i].y)
        close()
    }
    drawPath(
        path = innerPath,
        color = Color(GeometryEngine.shadeArgb(baseArgb, k * 1.12f, alpha = 0.42f))
    )

    // 2. Subtle white cross-bracing ribs (just like physical riveted magnetic tiles)
    val centerOffset = Offset(cx, cy)
    for (ip in innerPts) {
        drawLine(
            color = Color.White.copy(alpha = 0.42f),
            start = ip,
            end = centerOffset,
            strokeWidth = strokeW * 0.8f
        )
    }

    // 3. Outer plastic frame (even-odd donut polygon)
    val framePath = Path().apply {
        fillType = PathFillType.EvenOdd
        moveTo(pts[0].x, pts[0].y)
        for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
        close()
        moveTo(innerPts[0].x, innerPts[0].y)
        for (i in 1 until innerPts.size) lineTo(innerPts[i].x, innerPts[i].y)
        close()
    }
    val rimColor = Color(GeometryEngine.shadeArgb(baseArgb, k * 0.96f, alpha = 0.93f))
    val borderColor = Color(GeometryEngine.shadeArgb(baseArgb, 0.62f, alpha = 1f))
    drawPath(path = framePath, color = rimColor)

    // 4. Crisp outer & inner edges
    val outerPath = Path().apply {
        moveTo(pts[0].x, pts[0].y)
        for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
        close()
    }
    drawPath(
        path = outerPath,
        color = borderColor,
        style = Stroke(width = strokeW, join = StrokeJoin.Round)
    )
    drawPath(
        path = innerPath,
        color = borderColor.copy(alpha = 0.35f),
        style = Stroke(width = strokeW * 0.7f, join = StrokeJoin.Round)
    )
}

private fun DrawScope.drawHighlightGlow(tile: ProjectedTile, strokeW: Float) {
    val pts = tile.screenPts
    if (pts.size < 3) return
    val path = Path().apply {
        moveTo(pts[0].x, pts[0].y)
        for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
        close()
    }
    // Soft outer halo
    drawPath(
        path = path,
        color = Color(0xFFFFD84D).copy(alpha = 0.25f)
    )
    drawPath(
        path = path,
        color = Color(0xFFFFC531).copy(alpha = 0.45f),
        style = Stroke(width = strokeW * 5.2f, join = StrokeJoin.Round)
    )
    drawPath(
        path = path,
        color = Color(0xFFFFB703),
        style = Stroke(width = strokeW * 2.2f, join = StrokeJoin.Round)
    )
}

/**
 * Crisp 2D vector icon for each of the 4 magnetic tile shapes.
 */
@Composable
fun TileShapeIcon(
    type: TileType,
    size: Dp = 44.dp,
    modifier: Modifier = Modifier
) {
    val base = type.accentHex.toInt()
    val fill = Color(GeometryEngine.shadeArgb(base, 1.15f, alpha = 0.78f))
    val stroke = Color(GeometryEngine.shadeArgb(base, 0.62f, alpha = 1f))

    Canvas(modifier = modifier.size(size)) {
        val s = this.size.minDimension
        val m = s * 0.14f
        val e = s - m
        val path = Path().apply {
            when (type) {
                TileType.KARE -> {
                    moveTo(m, m); lineTo(e, m); lineTo(e, e); lineTo(m, e); close()
                }
                TileType.ESKENAR -> {
                    moveTo(s * 0.5f, m); lineTo(e, e); lineTo(m, e); close()
                }
                TileType.DIK -> {
                    moveTo(m, m); lineTo(e, e); lineTo(m, e); close()
                }
                TileType.UZUN -> {
                    moveTo(s * 0.5f, m * 0.35f)
                    lineTo(s * 0.68f, e)
                    lineTo(s * 0.32f, e)
                    close()
                }
            }
        }
        drawPath(path = path, color = fill)
        drawPath(
            path = path,
            color = stroke,
            style = Stroke(width = 2.2.dp.toPx(), join = StrokeJoin.Round)
        )
    }
}
