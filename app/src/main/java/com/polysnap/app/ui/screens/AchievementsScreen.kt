package com.polysnap.app.ui.screens

import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.Achievements
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.data.BuildModel
import com.polysnap.app.ui.theme.AppColors

@Composable
fun AchievementsScreen(
    models: List<BuildModel>,
    completedIds: Set<String>,
    lang: AppLanguage
) {
    val unlockedCount = Achievements.all.count { it.progress(completedIds, models) >= it.target }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
            .padding(top = 18.dp, bottom = 104.dp)
    ) {
        Text(
            text = if (lang == AppLanguage.TR) "Başarılar" else "Achievements",
            fontSize = 26.sp,
            fontWeight = FontWeight.ExtraBold,
            color = AppColors.InkDark
        )
        Spacer(modifier = Modifier.height(14.dp))

        // Summary card
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            shadowElevation = 4.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.padding(18.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = if (lang == AppLanguage.TR) {
                            "${completedIds.size} / ${models.size} Model Tamamlandı"
                        } else {
                            "${completedIds.size} / ${models.size} Builds Completed"
                        },
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = AppColors.InkDark
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (lang == AppLanguage.TR) {
                            "$unlockedCount / ${Achievements.all.size} rozet kazanıldı"
                        } else {
                            "$unlockedCount / ${Achievements.all.size} badges earned"
                        },
                        fontSize = 13.sp,
                        color = AppColors.InkMuted
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    LinearProgressIndicator(
                        progress = { if (models.isEmpty()) 0f else completedIds.size.toFloat() / models.size },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(10.dp)
                            .clip(RoundedCornerShape(999.dp)),
                        color = AppColors.ActionGreen,
                        trackColor = AppColors.BadgeBg
                    )
                }
                Spacer(modifier = Modifier.width(14.dp))
                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(CircleShape)
                        .background(AppColors.PillEasyBg),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "🏆", fontSize = 28.sp)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        for (badge in Achievements.all) {
            val current = badge.progress(completedIds, models).coerceAtMost(badge.target)
            val unlocked = current >= badge.target
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                shadowElevation = 3.dp,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 10.dp)
                    .alpha(if (unlocked) 1f else 0.72f)
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(if (unlocked) AppColors.PillEasyBg else AppColors.BadgeBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = badge.emoji, fontSize = 26.sp)
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = badge.title(lang),
                                fontSize = 16.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = AppColors.InkDark
                            )
                            Text(
                                text = "$current/${badge.target}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (unlocked) AppColors.FitOkText else AppColors.InkSoft
                            )
                        }
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = badge.desc(lang),
                            fontSize = 13.sp,
                            color = AppColors.InkMuted
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        LinearProgressIndicator(
                            progress = { current.toFloat() / badge.target },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(6.dp)
                                .clip(RoundedCornerShape(999.dp)),
                            color = if (unlocked) AppColors.ActionYellow else AppColors.PrimaryBlue,
                            trackColor = AppColors.BadgeBg
                        )
                    }
                }
            }
        }
    }
}
