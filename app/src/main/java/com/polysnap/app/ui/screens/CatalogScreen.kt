package com.polysnap.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.R
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.data.BuildModel
import com.polysnap.app.data.ModelCategory
import com.polysnap.app.data.TileInventory
import com.polysnap.app.data.TileSetPreset
import com.polysnap.app.ui.components.DifficultyStars
import com.polysnap.app.ui.components.FilterChipPill
import com.polysnap.app.ui.components.ModelCanvas
import com.polysnap.app.ui.components.PieceBadge
import com.polysnap.app.ui.theme.AppColors

@Composable
fun CatalogScreen(
    models: List<BuildModel>,
    lang: AppLanguage,
    activePreset: TileSetPreset,
    activeInventory: TileInventory,
    onlyFitting: Boolean,
    favorites: Set<String>,
    completed: Set<String>,
    searchQuery: String,
    categoryFilter: ModelCategory,
    levelFilter: Int,
    onSearchChange: (String) -> Unit,
    onCategoryFilterChange: (ModelCategory) -> Unit,
    onLevelFilterChange: (Int) -> Unit,
    onOpenPartsTab: () -> Unit,
    onSelectModel: (BuildModel) -> Unit
) {
    var dimFilter by rememberSaveable { mutableStateOf(0) } // 0 = All, 1 = 3D, 2 = 2D
    var carAddonOnly by rememberSaveable { mutableStateOf(false) }

    val filtered = remember(models, searchQuery, categoryFilter, levelFilter, dimFilter, carAddonOnly, onlyFitting, activeInventory, favorites, lang) {
        val q = searchQuery.trim().lowercase()
        models.filter { m ->
            val matchesCat = categoryFilter == ModelCategory.ALL || m.category == categoryFilter.id
            val matchesLevel = when (levelFilter) {
                0 -> true
                4 -> m.id in favorites
                else -> m.level == levelFilter
            }
            val matchesDim = when (dimFilter) {
                1 -> !m.is2D
                2 -> m.is2D
                else -> true
            }
            val matchesCarAddon = !carAddonOnly || m.id.startsWith("mc_")
            val matchesQuery = q.isEmpty() ||
                m.nameTr.lowercase().contains(q) ||
                m.nameEn.lowercase().contains(q)
            val matchesSet = !onlyFitting || activeInventory.fits(m.requiredInventory())
            matchesCat && matchesLevel && matchesDim && matchesCarAddon && matchesQuery && matchesSet
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        // Header matching approved mockup with Fox mascot avatar
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(top = 16.dp, bottom = 8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = if (lang == AppLanguage.TR) "Haydi İnşa Edelim!" else "Let's Build!",
                        fontSize = 25.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = AppColors.InkDark,
                        letterSpacing = (-0.4).sp
                    )
                    Text(
                        text = if (lang == AppLanguage.TR) {
                            "Magny Ideas · ${filtered.size} tasarım · ${activePreset.title(lang)}"
                        } else {
                            "Magny Ideas · ${filtered.size} builds · ${activePreset.title(lang)}"
                        },
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = AppColors.InkMuted
                    )
                }
                Image(
                    painter = painterResource(id = R.drawable.polysnap_mascot),
                    contentDescription = "Magny Ideas",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .border(2.dp, Color.White, CircleShape)
                        .clickable(onClick = onOpenPartsTab)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Search Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White)
                    .border(1.5.dp, AppColors.BorderLight, RoundedCornerShape(16.dp))
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Rounded.Search,
                    contentDescription = null,
                    tint = AppColors.InkSoft,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Box(modifier = Modifier.weight(1f)) {
                    if (searchQuery.isEmpty()) {
                        Text(
                            text = if (lang == AppLanguage.TR) "${models.size} tasarım içinde ara..." else "Search ${models.size} builds...",
                            fontSize = 15.sp,
                            color = AppColors.InkSoft
                        )
                    }
                    BasicTextField(
                        value = searchQuery,
                        onValueChange = onSearchChange,
                        singleLine = true,
                        textStyle = TextStyle(
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Medium,
                            color = AppColors.InkDark
                        ),
                        cursorBrush = SolidColor(AppColors.PrimaryBlue),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                if (searchQuery.isNotEmpty()) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = null,
                        tint = AppColors.InkSoft,
                        modifier = Modifier
                            .size(18.dp)
                            .clickable { onSearchChange("") }
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Category chips row (clean, single scrollable strip)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(7.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                for (cat in ModelCategory.entries) {
                    FilterChipPill(
                        label = "${cat.emoji} ${cat.label(lang)}",
                        selected = categoryFilter == cat,
                        onClick = { onCategoryFilterChange(cat) }
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Difficulty + Favorites + Set quick badge
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(7.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                val labels = if (lang == AppLanguage.TR) {
                    listOf(0 to "Tümü", 1 to "Kolay", 2 to "Orta", 3 to "Zor", 4 to "♥ Favoriler")
                } else {
                    listOf(0 to "All", 1 to "Easy", 2 to "Medium", 3 to "Hard", 4 to "♥ Favorites")
                }
                for ((lvl, title) in labels) {
                    FilterChipPill(
                        label = title,
                        selected = levelFilter == lvl,
                        onClick = { onLevelFilterChange(lvl) }
                    )
                }
                FilterChipPill(
                    label = "3D",
                    selected = dimFilter == 1,
                    onClick = { dimFilter = if (dimFilter == 1) 0 else 1 }
                )
                FilterChipPill(
                    label = "2D",
                    selected = dimFilter == 2,
                    onClick = { dimFilter = if (dimFilter == 2) 0 else 2 }
                )
                FilterChipPill(
                    label = if (lang == AppLanguage.TR) "🚗 Araba Eklentisi" else "🚗 Car Add-on",
                    selected = carAddonOnly,
                    onClick = { carAddonOnly = !carAddonOnly }
                )
                PieceBadge(
                    text = "${activePreset.shortTitle(lang)} ${if (lang == AppLanguage.TR) "Parça" else "pcs"}",
                    modifier = Modifier.clickable(onClick = onOpenPartsTab)
                )
            }
        }

        // 2-column responsive model grid
        if (filtered.isEmpty()) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(text = "🧩", fontSize = 42.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = if (lang == AppLanguage.TR) "Uygun model bulunamadı" else "No matching builds",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppColors.InkSoft
                    )
                }
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = 160.dp),
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 104.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(filtered, key = { it.id }) { model ->
                    val fits = activeInventory.fits(model.requiredInventory())
                    val isDone = model.id in completed
                    val isFav = model.id in favorites
                    ModelCard(
                        model = model,
                        lang = lang,
                        fitsInSet = fits,
                        isCompleted = isDone,
                        isFavorite = isFav,
                        onClick = { onSelectModel(model) }
                    )
                }
            }
        }
    }
}

@Composable
private fun ModelCard(
    model: BuildModel,
    lang: AppLanguage,
    fitsInSet: Boolean,
    isCompleted: Boolean,
    isFavorite: Boolean,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        shadowElevation = 4.dp,
        modifier = Modifier
            .fillMaxWidth()
            .alpha(if (fitsInSet) 1f else 0.62f)
    ) {
        Box(modifier = Modifier.padding(12.dp)) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = model.title(lang),
                            fontSize = 15.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = AppColors.InkDark,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            DifficultyStars(level = model.level, fontSizeSp = 12f)
                            Text(
                                text = if (model.is2D) "2D" else "3D",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = if (model.is2D) AppColors.PrimaryBlue else AppColors.FitOkText
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(4.dp))
                    PieceBadge(
                        text = if (lang == AppLanguage.TR) "${model.totalPieces} Parça" else "${model.totalPieces} pcs"
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(116.dp)
                ) {
                    ModelCanvas(
                        model = model,
                        modifier = Modifier.fillMaxSize(),
                        paddingFactor = 1.12f
                    )
                    if (isCompleted) {
                        Icon(
                            imageVector = Icons.Rounded.CheckCircle,
                            contentDescription = null,
                            tint = AppColors.ActionGreen,
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .size(22.dp)
                        )
                    }
                    if (isFavorite) {
                        Icon(
                            imageVector = Icons.Rounded.Favorite,
                            contentDescription = null,
                            tint = AppColors.HeartRed,
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .size(18.dp)
                        )
                    }
                }

                if (!fitsInSet) {
                    Spacer(modifier = Modifier.height(4.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(AppColors.WarnBg)
                            .padding(vertical = 4.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = if (lang == AppLanguage.TR) "Daha büyük set gerekir" else "Needs larger set",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = AppColors.WarnText
                        )
                    }
                }
            }
        }
    }
}
