package com.polysnap.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.ui.components.FilterChipPill
import com.polysnap.app.ui.theme.AppColors
import kotlin.random.Random

@Composable
fun SettingsScreen(
    lang: AppLanguage,
    onlyFitting: Boolean,
    hapticsEnabled: Boolean,
    onLanguageChange: (AppLanguage) -> Unit,
    onOnlyFittingChange: (Boolean) -> Unit,
    onHapticsChange: (Boolean) -> Unit,
    onResetProgress: () -> Unit
) {
    var showParentGate by remember { mutableStateOf(false) }
    var parentUnlocked by remember { mutableStateOf(false) }
    var factorA by remember { mutableIntStateOf(6) }
    var factorB by remember { mutableIntStateOf(7) }
    var answerInput by remember { mutableStateOf("") }
    var wrongAnswer by remember { mutableStateOf(false) }
    var resetDone by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
            .padding(top = 18.dp, bottom = 104.dp)
    ) {
        Text(
            text = if (lang == AppLanguage.TR) "Ayarlar" else "Settings",
            fontSize = 26.sp,
            fontWeight = FontWeight.ExtraBold,
            color = AppColors.InkDark
        )
        Spacer(modifier = Modifier.height(16.dp))

        // Language selector
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            shadowElevation = 3.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = if (lang == AppLanguage.TR) "Dil / Language" else "Language / Dil",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AppColors.InkDark
                )
                Spacer(modifier = Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    for (option in AppLanguage.entries) {
                        FilterChipPill(
                            label = option.label,
                            selected = lang == option,
                            onClick = { onLanguageChange(option) }
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Preferences
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            shadowElevation = 3.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                ToggleRow(
                    title = if (lang == AppLanguage.TR) "Sadece setime uygun modeller" else "Only show builds for my set",
                    subtitle = if (lang == AppLanguage.TR) {
                        "Parça sayısı yetmeyen modelleri katalogda gizler."
                    } else {
                        "Hide models that require more tiles than your selected set."
                    },
                    checked = onlyFitting,
                    onCheckedChange = onOnlyFittingChange
                )
                Spacer(modifier = Modifier.height(12.dp))
                ToggleRow(
                    title = if (lang == AppLanguage.TR) "Dokunma titreşimi" else "Haptic feedback",
                    subtitle = if (lang == AppLanguage.TR) {
                        "Adımlar arasında geçerken hafif titreşim verir."
                    } else {
                        "Gentle vibration when stepping through instructions."
                    },
                    checked = hapticsEnabled,
                    onCheckedChange = onHapticsChange
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Parent Area (Google Play Families Policy compliant Parental Gate)
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            shadowElevation = 3.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (lang == AppLanguage.TR) "🔒 Ebeveyn Alanı" else "🔒 Parents Area",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = AppColors.InkDark
                    )
                    if (!parentUnlocked) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(999.dp))
                                .background(AppColors.BadgeBg)
                                .clickable {
                                    factorA = Random.nextInt(4, 9)
                                    factorB = Random.nextInt(4, 9)
                                    answerInput = ""
                                    wrongAnswer = false
                                    showParentGate = true
                                }
                                .padding(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = if (lang == AppLanguage.TR) "Kilidi Aç" else "Unlock",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppColors.PrimaryBlue
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = if (lang == AppLanguage.TR) {
                        "Gizlilik bilgileri ve ilerleme sıfırlama ebeveyn kilidiyle korunur."
                    } else {
                        "Privacy details and progress reset are protected behind a parental gate."
                    },
                    fontSize = 13.sp,
                    color = AppColors.InkMuted
                )

                if (parentUnlocked) {
                    Spacer(modifier = Modifier.height(14.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(AppColors.FitOkBg)
                            .padding(12.dp)
                    ) {
                        Text(
                            text = if (lang == AppLanguage.TR) {
                                "✓ Magny Ideas — %100 Çevrimdışı ve Reklamsız\n• İnternet izni yok, hiçbir kişisel veri toplanmaz.\n• Reklam, takipçi SDK ve uygulama içi satın alma içermez.\n• 7,5 cm standart manyetik karo setleriyle (36, 72, 108, 144, 180 parça) uyumlu bağımsız 400+ tasarım rehberidir."
                            } else {
                                "✓ Magny Ideas — 100% Offline & Ad-Free\n• No internet permission and zero personal data collected.\n• No ads, no tracking SDKs, no in-app purchases.\n• Independent 400+ build guide compatible with standard 7.5 cm magnetic tile sets (36, 72, 108, 144, 180 pcs)."
                            },
                            fontSize = 12.sp,
                            color = AppColors.FitOkText,
                            lineHeight = 18.sp
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (resetDone) {
                                if (lang == AppLanguage.TR) "İlerleme sıfırlandı." else "Progress cleared."
                            } else {
                                if (lang == AppLanguage.TR) "Favori ve tamamlananları temizle" else "Clear favorites & progress"
                            },
                            fontSize = 13.sp,
                            color = AppColors.InkMuted,
                            modifier = Modifier.weight(1f)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(AppColors.FitNoBg)
                                .clickable {
                                    onResetProgress()
                                    resetDone = true
                                }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        ) {
                            Text(
                                text = if (lang == AppLanguage.TR) "Sıfırla" else "Reset",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppColors.FitNoText
                            )
                        }
                    }
                }
            }
        }
    }

    if (showParentGate) {
        AlertDialog(
            onDismissRequest = { showParentGate = false },
            title = {
                Text(
                    text = if (lang == AppLanguage.TR) "Ebeveyn Doğrulaması" else "Parental Gate",
                    fontWeight = FontWeight.ExtraBold
                )
            },
            text = {
                Column {
                    Text(
                        text = if (lang == AppLanguage.TR) {
                            "Devam etmek için işlemi çözün: $factorA × $factorB = ?"
                        } else {
                            "Solve to continue: $factorA × $factorB = ?"
                        }
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    OutlinedTextField(
                        value = answerInput,
                        onValueChange = {
                            answerInput = it.filter { ch -> ch.isDigit() }
                            wrongAnswer = false
                        },
                        singleLine = true,
                        isError = wrongAnswer,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        label = {
                            Text(if (lang == AppLanguage.TR) "Sonuç" else "Answer")
                        }
                    )
                    if (wrongAnswer) {
                        Text(
                            text = if (lang == AppLanguage.TR) "Yanlış sonuç, tekrar deneyin." else "Incorrect, try again.",
                            color = AppColors.FitNoText,
                            fontSize = 12.sp
                        )
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    if (answerInput.toIntOrNull() == factorA * factorB) {
                        parentUnlocked = true
                        showParentGate = false
                    } else {
                        wrongAnswer = true
                    }
                }) {
                    Text(if (lang == AppLanguage.TR) "Onayla" else "Verify")
                }
            },
            dismissButton = {
                TextButton(onClick = { showParentGate = false }) {
                    Text(if (lang == AppLanguage.TR) "Vazgeç" else "Cancel")
                }
            }
        )
    }
}

@Composable
private fun ToggleRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = AppColors.InkDark
            )
            Text(
                text = subtitle,
                fontSize = 12.sp,
                color = AppColors.InkMuted
            )
        }
        Spacer(modifier = Modifier.width(10.dp))
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(checkedTrackColor = AppColors.PrimaryBlue)
        )
    }
}
