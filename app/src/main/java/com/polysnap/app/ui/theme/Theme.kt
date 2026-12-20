package com.polysnap.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object AppColors {
    val BgTop = Color(0xFFEAF3FB)
    val BgMid = Color(0xFFF6F8FC)
    val BgBottom = Color(0xFFFFF6EC)

    val CardSurface = Color(0xFFFFFFFF)
    val StageTop = Color(0xFFF7FAFD)
    val StageBottom = Color(0xFFEEF3F9)

    val InkDark = Color(0xFF1F2A44)
    val InkMuted = Color(0xFF5A6782)
    val InkSoft = Color(0xFF8592A8)
    val BorderLight = Color(0xFFD5DEEA)
    val BadgeBg = Color(0xFFEEF2F8)
    val BadgeText = Color(0xFF4A5875)

    val PrimaryBlue = Color(0xFF3E86D6)
    val PrimaryBlueDark = Color(0xFF2A66AA)

    val ActionYellow = Color(0xFFF7B733)
    val ActionYellowDark = Color(0xFFD9931A)

    val ActionGreen = Color(0xFF4CB86A)
    val ActionGreenDark = Color(0xFF34914F)

    val HeartRed = Color(0xFFEF5A6F)
    val StarGold = Color(0xFFF5B32E)
    val StarMuted = Color(0xFFD7DEE8)

    val PillEasyBg = Color(0xFFFFF3D6)
    val PillEasyText = Color(0xFF9A6A00)

    val FitOkBg = Color(0xFFE3F5E8)
    val FitOkText = Color(0xFF2E7D45)
    val FitNoBg = Color(0xFFFDECEC)
    val FitNoText = Color(0xFFB23B3B)
    val WarnBg = Color(0xFFFFF1E0)
    val WarnText = Color(0xFFB5651D)

    val ScreenGradient = Brush.verticalGradient(
        0.0f to BgTop,
        0.55f to BgMid,
        1.0f to BgBottom
    )
}

private val LightColors = lightColorScheme(
    primary = AppColors.PrimaryBlue,
    onPrimary = Color.White,
    secondary = AppColors.ActionYellow,
    onSecondary = Color.White,
    tertiary = AppColors.ActionGreen,
    background = AppColors.BgMid,
    onBackground = AppColors.InkDark,
    surface = AppColors.CardSurface,
    onSurface = AppColors.InkDark,
    outline = AppColors.BorderLight
)

private val AppTypography = Typography(
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.4).sp,
        color = AppColors.InkDark
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        color = AppColors.InkDark
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 17.sp,
        lineHeight = 22.sp,
        color = AppColors.InkDark
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        color = AppColors.InkDark
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = AppColors.InkMuted
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 12.sp,
        lineHeight = 16.sp
    )
)

@Composable
fun PolySnapTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = LightColors,
        typography = AppTypography,
        content = content
    )
}
