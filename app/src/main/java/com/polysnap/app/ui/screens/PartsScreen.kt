package com.polysnap.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.data.BuildModel
import com.polysnap.app.data.TileInventory
import com.polysnap.app.data.TileSetPreset
import com.polysnap.app.data.TileType
import com.polysnap.app.ui.components.TileShapeIcon
import com.polysnap.app.ui.theme.AppColors

@Composable
fun PartsScreen(
    models: List<BuildModel>,
    lang: AppLanguage,
    selectedPreset: TileSetPreset,
    customInventory: TileInventory,
    onSelectPreset: (TileSetPreset) -> Unit,
    onUpdateCustom: (TileInventory) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
            .padding(top = 18.dp, bottom = 104.dp)
    ) {
        Text(
            text = if (lang == AppLanguage.TR) "Parçalarım" else "My Tiles",
            fontSize = 26.sp,
            fontWeight = FontWeight.ExtraBold,
            color = AppColors.InkDark
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = if (lang == AppLanguage.TR) {
                "Elindeki seti seç; hangi modellerin yapılabileceğini otomatik hesaplayalım."
            } else {
                "Pick your tile set to automatically check which builds fit your pieces."
            },
            fontSize = 14.sp,
            color = AppColors.InkMuted
        )

        Spacer(modifier = Modifier.height(16.dp))

        for (preset in TileSetPreset.standardPresets) {
            val isSelected = selectedPreset == preset
            val buildableCount = models.count { preset.inventory.fits(it.requiredInventory()) }
            PresetCard(
                title = preset.title(lang),
                subtitle = if (lang == AppLanguage.TR) "$buildableCount / ${models.size} model yapılabilir" else "$buildableCount / ${models.size} builds fit",
                inventory = preset.inventory,
                selected = isSelected,
                lang = lang,
                onClick = { onSelectPreset(preset) }
            )
            Spacer(modifier = Modifier.height(12.dp))
        }

        // Custom tile inventory card
        val isCustom = selectedPreset == TileSetPreset.CUSTOM
        val customBuildable = models.count { customInventory.fits(it.requiredInventory()) }
        Surface(
            onClick = { onSelectPreset(TileSetPreset.CUSTOM) },
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            shadowElevation = 4.dp,
            modifier = Modifier
                .fillMaxWidth()
                .border(
                    width = if (isCustom) 2.5.dp else 0.dp,
                    color = if (isCustom) AppColors.PrimaryBlue else Color.Transparent,
                    shape = RoundedCornerShape(20.dp)
                )
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = if (lang == AppLanguage.TR) "Özel Set (${customInventory.total} Parça)" else "Custom Set (${customInventory.total} pcs)",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = AppColors.InkDark
                        )
                        Text(
                            text = if (lang == AppLanguage.TR) "$customBuildable / ${models.size} model yapılabilir" else "$customBuildable / ${models.size} builds fit",
                            fontSize = 12.sp,
                            color = AppColors.InkMuted
                        )
                    }
                    if (isCustom) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(999.dp))
                                .background(AppColors.PrimaryBlue)
                                .padding(horizontal = 10.dp, vertical = 3.dp)
                        ) {
                            Text(
                                text = if (lang == AppLanguage.TR) "Seçili" else "Active",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }
                }

                if (isCustom) {
                    Spacer(modifier = Modifier.height(12.dp))
                    for (type in TileType.entries) {
                        val count = customInventory.countOf(type)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            TileShapeIcon(type = type, size = 32.dp)
                            Spacer(modifier = Modifier.width(10.dp))
                            Text(
                                text = type.label(lang),
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppColors.InkDark,
                                modifier = Modifier.weight(1f)
                            )
                            StepperCircle(onClick = {
                                onUpdateCustom(customInventory.withCount(type, count - 1))
                            }) {
                                Icon(Icons.Rounded.Remove, contentDescription = null, tint = AppColors.InkDark, modifier = Modifier.size(16.dp))
                            }
                            Text(
                                text = "$count",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = AppColors.InkDark,
                                modifier = Modifier.padding(horizontal = 12.dp)
                            )
                            StepperCircle(onClick = {
                                onUpdateCustom(customInventory.withCount(type, count + 1))
                            }) {
                                Icon(Icons.Rounded.Add, contentDescription = null, tint = AppColors.InkDark, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Tile physical dimensions card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            shadowElevation = 3.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = if (lang == AppLanguage.TR) "Standart Parça Ölçüleri (7,5 cm sistem)" else "Standard Tile Dimensions (7.5 cm system)",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AppColors.InkDark
                )
                Spacer(modifier = Modifier.height(10.dp))
                for (type in TileType.entries) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        TileShapeIcon(type = type, size = 32.dp)
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = type.label(lang),
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = AppColors.InkDark,
                            modifier = Modifier.weight(1f)
                        )
                        Text(
                            text = type.dimsText,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            color = AppColors.InkMuted
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun PresetCard(
    title: String,
    subtitle: String,
    inventory: TileInventory,
    selected: Boolean,
    lang: AppLanguage,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(20.dp),
        color = Color.White,
        shadowElevation = 4.dp,
        modifier = Modifier
            .fillMaxWidth()
            .border(
                width = if (selected) 2.5.dp else 0.dp,
                color = if (selected) AppColors.PrimaryBlue else Color.Transparent,
                shape = RoundedCornerShape(20.dp)
            )
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = title,
                        fontSize = 17.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = AppColors.InkDark
                    )
                    Text(
                        text = subtitle,
                        fontSize = 12.sp,
                        color = AppColors.InkMuted
                    )
                }
                if (selected) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(AppColors.PrimaryBlue)
                            .padding(horizontal = 10.dp, vertical = 3.dp)
                    ) {
                        Text(
                            text = if (lang == AppLanguage.TR) "Seçili" else "Active",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceAround
            ) {
                for (type in TileType.entries) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        TileShapeIcon(type = type, size = 34.dp)
                        Text(
                            text = "${inventory.countOf(type)}",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = AppColors.InkDark
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StepperCircle(onClick: () -> Unit, content: @Composable () -> Unit) {
    Box(
        modifier = Modifier
            .size(30.dp)
            .clip(CircleShape)
            .background(AppColors.BadgeBg)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        content()
    }
}
