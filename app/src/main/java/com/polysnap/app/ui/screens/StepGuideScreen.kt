package com.polysnap.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowLeft
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.data.BuildModel
import com.polysnap.app.geometry.GeometryEngine
import com.polysnap.app.ui.components.ChunkyButton
import com.polysnap.app.ui.components.ModelCanvas
import com.polysnap.app.ui.components.SoftIconCardButton
import com.polysnap.app.ui.theme.AppColors

@Composable
fun StepGuideScreen(
    model: BuildModel,
    lang: AppLanguage,
    hapticsEnabled: Boolean,
    onBack: () -> Unit,
    onCompleted: (BuildModel) -> Unit,
    onFinishToCatalog: () -> Unit
) {
    var stepIndex by remember(model.id) { mutableIntStateOf(0) }
    var theta by remember(model.id) { mutableFloatStateOf(GeometryEngine.DEFAULT_THETA) }
    var phi by remember(model.id) { mutableFloatStateOf(GeometryEngine.DEFAULT_PHI) }
    var showCelebration by remember(model.id) { mutableStateOf(false) }

    val totalSteps = model.steps.size
    val currentStep = model.steps[stepIndex]
    val thumbListState = rememberLazyListState()
    val haptic = LocalHapticFeedback.current

    LaunchedEffect(stepIndex) {
        thumbListState.animateScrollToItem(index = stepIndex)
    }

    fun buzz() {
        if (hapticsEnabled) {
            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top bar: Back | "Adım X/N" | Reset angle
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(top = 18.dp),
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
                    text = if (lang == AppLanguage.TR) "Adım ${stepIndex + 1}/$totalSteps" else "Step ${stepIndex + 1}/$totalSteps",
                    fontSize = 23.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AppColors.InkDark
                )

                SoftIconCardButton(
                    onClick = {
                        theta = GeometryEngine.DEFAULT_THETA
                        phi = GeometryEngine.DEFAULT_PHI
                    }
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Refresh,
                        contentDescription = if (lang == AppLanguage.TR) "Açıyı sıfırla" else "Reset angle",
                        tint = AppColors.InkMuted,
                        modifier = Modifier.size(22.dp)
                    )
                }
            }

            // Segmented progress bar matching mockup
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(top = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                for (i in 0 until totalSteps) {
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(8.dp)
                            .clip(RoundedCornerShape(6.dp))
                            .background(if (i <= stepIndex) AppColors.PrimaryBlue else Color(0xFFDCE3EC))
                    )
                }
            }

            // Interactive 3D Stage
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(top = 14.dp)
                    .background(
                        Brush.verticalGradient(
                            0f to AppColors.StageTop,
                            1f to AppColors.StageBottom
                        )
                    )
            ) {
                ModelCanvas(
                    model = model,
                    uptoStepIndex = stepIndex,
                    highlightCurrentStep = true,
                    calloutLabel = currentStep.addedSummary(lang),
                    theta = theta,
                    phi = phi,
                    interactive = true,
                    onRotate = { dt, dp ->
                        theta += dt
                        phi = (phi + dp).coerceIn(0.15f, 1.15f)
                    },
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 12.dp, vertical = 10.dp)
                )

                Text(
                    text = if (lang == AppLanguage.TR) "↔ Döndürmek için kaydır" else "↔ Drag to rotate",
                    fontSize = 12.sp,
                    color = AppColors.InkSoft,
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(bottom = 8.dp)
                )
            }

            // Step instruction text
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 22.dp, vertical = 12.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = currentStep.instruction(lang),
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppColors.InkDark,
                    textAlign = TextAlign.Center,
                    lineHeight = 22.sp
                )
            }

            // Scrollable step thumbnail strip
            LazyRow(
                state = thumbListState,
                contentPadding = PaddingValues(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                itemsIndexed(model.steps) { idx, _ ->
                    val selected = idx == stepIndex
                    Box(
                        modifier = Modifier
                            .size(width = 62.dp, height = 56.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White)
                            .border(
                                width = if (selected) 2.5.dp else 1.5.dp,
                                color = if (selected) AppColors.PrimaryBlue else Color(0xFFE3E9F1),
                                shape = RoundedCornerShape(12.dp)
                            )
                            .clickable {
                                buzz()
                                stepIndex = idx
                            }
                            .padding(3.dp)
                    ) {
                        ModelCanvas(
                            model = model,
                            uptoStepIndex = idx,
                            showShadow = false,
                            paddingFactor = 1.05f,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                }
            }

            // Bottom chunky prev / dots / next buttons matching mockup
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                ChunkyButton(
                    onClick = {
                        if (stepIndex > 0) {
                            buzz()
                            stepIndex--
                        }
                    },
                    enabled = stepIndex > 0,
                    color = AppColors.PrimaryBlue,
                    shadowColor = AppColors.PrimaryBlueDark,
                    modifier = Modifier.width(116.dp),
                    height = 48.dp
                ) {
                    Text(
                        text = if (lang == AppLanguage.TR) "‹ Geri" else "‹ Prev",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                }

                // 3-dot indicator
                val dotIndex = ((stepIndex * 3) / totalSteps).coerceIn(0, 2)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (d in 0..2) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(if (d == dotIndex) AppColors.PrimaryBlue else Color(0xFFCBD5E1))
                        )
                    }
                }

                val isLast = stepIndex == totalSteps - 1
                ChunkyButton(
                    onClick = {
                        buzz()
                        if (!isLast) {
                            stepIndex++
                        } else {
                            onCompleted(model)
                            showCelebration = true
                        }
                    },
                    color = AppColors.ActionGreen,
                    shadowColor = AppColors.ActionGreenDark,
                    modifier = Modifier.width(116.dp),
                    height = 48.dp
                ) {
                    Text(
                        text = if (isLast) {
                            if (lang == AppLanguage.TR) "Bitti!" else "Done!"
                        } else {
                            if (lang == AppLanguage.TR) "İleri ›" else "Next ›"
                        },
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                }
            }
        }

        // Celebration overlay when finished
        if (showCelebration) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(AppColors.InkDark.copy(alpha = 0.42f))
                    .clickable(enabled = false) {},
                contentAlignment = Alignment.Center
            ) {
                Surface(
                    shape = RoundedCornerShape(26.dp),
                    color = Color.White,
                    shadowElevation = 12.dp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 32.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(26.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(text = "🎉", fontSize = 54.sp)
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = if (lang == AppLanguage.TR) "Harika İş!" else "Awesome Job!",
                            fontSize = 24.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = AppColors.InkDark
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (lang == AppLanguage.TR) {
                                "${model.title(lang)} modelini başarıyla tamamladın!"
                            } else {
                                "You finished building ${model.title(lang)}!"
                            },
                            fontSize = 15.sp,
                            color = AppColors.InkMuted,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(22.dp))
                        ChunkyButton(
                            onClick = {
                                showCelebration = false
                                onFinishToCatalog()
                            },
                            color = AppColors.ActionYellow,
                            shadowColor = AppColors.ActionYellowDark,
                            modifier = Modifier.fillMaxWidth(),
                            height = 50.dp
                        ) {
                            Text(
                                text = if (lang == AppLanguage.TR) "Yeni model seç" else "Pick another build",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White
                            )
                        }
                    }
                }
            }
        }
    }
}
