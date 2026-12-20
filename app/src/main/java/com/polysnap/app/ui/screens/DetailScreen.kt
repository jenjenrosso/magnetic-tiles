package com.polysnap.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowLeft
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.data.BuildModel
import com.polysnap.app.data.TileSetPreset
import com.polysnap.app.data.TileType
import com.polysnap.app.geometry.GeometryEngine
import com.polysnap.app.ui.components.ChunkyButton
import com.polysnap.app.ui.components.DifficultyStars
import com.polysnap.app.ui.components.ModelCanvas
import com.polysnap.app.ui.components.PieceBadge
import com.polysnap.app.ui.components.SoftIconCardButton
import com.polysnap.app.ui.components.TileShapeIcon
import com.polysnap.app.ui.theme.AppColors

@Composable
fun DetailScreen(
    model: BuildModel,
    lang: AppLanguage,
    isFavorite: Boolean,
    onBack: () -> Unit,
    onToggleFavorite: () -> Unit,
    onStartBuild: () -> Unit
) {
    val required = remember(model) { model.requiredInventory() }
    var theta by remember(model.id) { mutableFloatStateOf(GeometryEngine.DEFAULT_THETA) }
    var phi by remember(model.id) { mutableFloatStateOf(GeometryEngine.DEFAULT_PHI) }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(top = 18.dp, bottom = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                SoftIconCardButton(onClick = onBack) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.KeyboardArrowLeft,
                        contentDescription = if (lang == AppLanguage.TR) "Geri" else "Back",
                        tint = AppColors.InkDark,
                        modifier = Modifier.size(28.dp)
                    )
                }
                Text(
                    text = model.title(lang),
                    fontSize = 23.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AppColors.InkDark
                )
                SoftIconCardButton(onClick = onToggleFavorite) {
                    Icon(
                        imageVector = if (isFavorite) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                        contentDescription = null,
                        tint = AppColors.HeartRed,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 112.dp)
            ) {
                // Big preview card (interactive rotate!)
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = Color.White,
                    shadowElevation = 5.dp,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(999.dp))
                                    .background(AppColors.PillEasyBg)
                                    .padding(horizontal = 12.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Text(
                                    text = model.levelLabel(lang),
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = AppColors.PillEasyText
                                )
                                DifficultyStars(level = model.level, fontSizeSp = 12f)
                            }
                            PieceBadge(
                                text = if (lang == AppLanguage.TR) "${model.totalPieces} Parça" else "${model.totalPieces} Pieces"
                            )
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        ModelCanvas(
                            model = model,
                            theta = theta,
                            phi = phi,
                            interactive = true,
                            onRotate = { dt, dp ->
                                theta += dt
                                phi = (phi + dp).coerceIn(0.15f, 1.15f)
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(246.dp)
                        )

                        Text(
                            text = if (lang == AppLanguage.TR) "↔ 360° döndürmek için kaydır" else "↔ Drag to rotate 360°",
                            fontSize = 12.sp,
                            color = AppColors.InkSoft,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                // Required pieces section
                Text(
                    text = if (lang == AppLanguage.TR) "Gerekli Parçalar" else "Required Pieces",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AppColors.InkDark
                )

                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    for (type in TileType.entries) {
                        val cnt = required.countOf(type)
                        if (cnt > 0) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = Color.White,
                                shadowElevation = 3.dp,
                                modifier = Modifier.width(102.dp)
                            ) {
                                Column(
                                    modifier = Modifier.padding(vertical = 12.dp, horizontal = 8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color(0xFFF4F7FB))
                                            .padding(6.dp)
                                    ) {
                                        TileShapeIcon(type = type, size = 44.dp)
                                    }
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = type.label(lang),
                                        fontSize = 11.sp,
                                        color = AppColors.InkMuted,
                                        textAlign = TextAlign.Center,
                                        maxLines = 1
                                    )
                                    Text(
                                        text = "x$cnt",
                                        fontSize = 19.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = AppColors.InkDark
                                    )
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Set compatibility pills (36 / 72 / 108 / 144 / 180)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    for (preset in TileSetPreset.standardPresets) {
                        val ok = preset.inventory.fits(required)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(999.dp))
                                .background(if (ok) AppColors.FitOkBg else AppColors.FitNoBg)
                                .padding(horizontal = 11.dp, vertical = 5.dp)
                        ) {
                            Text(
                                text = "${if (ok) "✓" else "✗"} ${preset.shortTitle(lang)} ${if (lang == AppLanguage.TR) "Parça" else "pcs"}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (ok) AppColors.FitOkText else AppColors.FitNoText
                            )
                        }
                    }
                }

                // Educational STEAM tip for parents & kids
                val tipText = model.tip(lang)
                if (tipText.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(16.dp))
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        shadowElevation = 2.dp,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            Text(text = "💡", fontSize = 20.sp)
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = if (lang == AppLanguage.TR) "STEAM İpucu" else "STEAM Tip",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = AppColors.InkDark
                                )
                                Spacer(modifier = Modifier.height(2.dp))
                                Text(
                                    text = tipText,
                                    fontSize = 13.sp,
                                    color = AppColors.InkMuted,
                                    lineHeight = 19.sp
                                )
                            }
                        }
                    }
                }
            }
        }

        // Floating yellow "Başla" CTA button matching mockup
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        0f to Color.Transparent,
                        0.45f to AppColors.BgBottom
                    )
                )
                .padding(horizontal = 20.dp, vertical = 18.dp)
        ) {
            ChunkyButton(
                onClick = onStartBuild,
                color = AppColors.ActionYellow,
                shadowColor = AppColors.ActionYellowDark,
                modifier = Modifier.fillMaxWidth(),
                height = 56.dp
            ) {
                Icon(
                    imageVector = Icons.Rounded.PlayArrow,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(28.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = if (lang == AppLanguage.TR) "Başla" else "Start",
                    fontSize = 21.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White
                )
            }
        }
    }
}
