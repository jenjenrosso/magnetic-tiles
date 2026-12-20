package com.polysnap.app.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Extension
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.polysnap.app.data.AppLanguage
import com.polysnap.app.data.AppPreferences
import com.polysnap.app.data.BuildModel
import com.polysnap.app.data.ModelRepository
import com.polysnap.app.data.TileSetPreset
import com.polysnap.app.ui.screens.AchievementsScreen
import com.polysnap.app.ui.screens.CatalogScreen
import com.polysnap.app.ui.screens.DetailScreen
import com.polysnap.app.ui.screens.PartsScreen
import com.polysnap.app.ui.screens.SettingsScreen
import com.polysnap.app.ui.screens.StepGuideScreen
import com.polysnap.app.ui.theme.AppColors

private enum class MainTab { CATALOG, PARTS, ACHIEVEMENTS, SETTINGS }
private sealed interface Route {
    data object Tabs : Route
    data class Detail(val model: BuildModel) : Route
    data class StepGuide(val model: BuildModel) : Route
}

@Composable
fun AppRoot() {
    val context = LocalContext.current
    val prefs = remember { AppPreferences(context) }
    val models = remember { ModelRepository.loadModels(context) }

    var activeTab by remember { mutableStateOf(MainTab.CATALOG) }
    var route by remember { mutableStateOf<Route>(Route.Tabs) }

    var lang by remember { mutableStateOf(prefs.getLanguage()) }
    var selectedPreset by remember { mutableStateOf(prefs.getSelectedPreset()) }
    var customInventory by remember { mutableStateOf(prefs.getCustomInventory()) }
    var favorites by remember { mutableStateOf(prefs.getFavorites()) }
    var completed by remember { mutableStateOf(prefs.getCompleted()) }
    var onlyFitting by remember { mutableStateOf(prefs.getOnlyFitting()) }
    var hapticsEnabled by remember { mutableStateOf(prefs.getHapticsEnabled()) }

    var searchQuery by remember { mutableStateOf("") }
    var categoryFilter by remember { mutableStateOf(com.polysnap.app.data.ModelCategory.ALL) }
    var levelFilter by remember { mutableIntStateOf(0) }

    val activeInventory = if (selectedPreset == TileSetPreset.CUSTOM) customInventory else selectedPreset.inventory

    BackHandler(enabled = route !is Route.Tabs || activeTab != MainTab.CATALOG) {
        when (val r = route) {
            is Route.StepGuide -> route = Route.Detail(r.model)
            is Route.Detail -> route = Route.Tabs
            Route.Tabs -> activeTab = MainTab.CATALOG
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(AppColors.ScreenGradient)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        when (val current = route) {
            is Route.Detail -> {
                DetailScreen(
                    model = current.model,
                    lang = lang,
                    isFavorite = current.model.id in favorites,
                    onBack = { route = Route.Tabs },
                    onToggleFavorite = {
                        val updated = if (current.model.id in favorites) {
                            favorites - current.model.id
                        } else {
                            favorites + current.model.id
                        }
                        favorites = updated
                        prefs.setFavorites(updated)
                    },
                    onStartBuild = { route = Route.StepGuide(current.model) }
                )
            }

            is Route.StepGuide -> {
                StepGuideScreen(
                    model = current.model,
                    lang = lang,
                    hapticsEnabled = hapticsEnabled,
                    onBack = { route = Route.Detail(current.model) },
                    onCompleted = { finished ->
                        val updated = completed + finished.id
                        completed = updated
                        prefs.setCompleted(updated)
                    },
                    onFinishToCatalog = {
                        route = Route.Tabs
                        activeTab = MainTab.CATALOG
                    }
                )
            }

            Route.Tabs -> {
                when (activeTab) {
                    MainTab.CATALOG -> CatalogScreen(
                        models = models,
                        lang = lang,
                        activePreset = selectedPreset,
                        activeInventory = activeInventory,
                        onlyFitting = onlyFitting,
                        favorites = favorites,
                        completed = completed,
                        searchQuery = searchQuery,
                        categoryFilter = categoryFilter,
                        levelFilter = levelFilter,
                        onSearchChange = { searchQuery = it },
                        onCategoryFilterChange = { categoryFilter = it },
                        onLevelFilterChange = { levelFilter = it },
                        onOpenPartsTab = { activeTab = MainTab.PARTS },
                        onSelectModel = { route = Route.Detail(it) }
                    )

                    MainTab.PARTS -> PartsScreen(
                        models = models,
                        lang = lang,
                        selectedPreset = selectedPreset,
                        customInventory = customInventory,
                        onSelectPreset = {
                            selectedPreset = it
                            prefs.setSelectedPreset(it)
                        },
                        onUpdateCustom = {
                            customInventory = it
                            prefs.setCustomInventory(it)
                        }
                    )

                    MainTab.ACHIEVEMENTS -> AchievementsScreen(
                        models = models,
                        completedIds = completed,
                        lang = lang
                    )

                    MainTab.SETTINGS -> SettingsScreen(
                        lang = lang,
                        onlyFitting = onlyFitting,
                        hapticsEnabled = hapticsEnabled,
                        onLanguageChange = {
                            lang = it
                            prefs.setLanguage(it)
                        },
                        onOnlyFittingChange = {
                            onlyFitting = it
                            prefs.setOnlyFitting(it)
                        },
                        onHapticsChange = {
                            hapticsEnabled = it
                            prefs.setHapticsEnabled(it)
                        },
                        onResetProgress = {
                            prefs.clearProgress()
                            favorites = emptySet()
                            completed = emptySet()
                        }
                    )
                }

                BottomNavBar(
                    activeTab = activeTab,
                    lang = lang,
                    onSelect = { activeTab = it },
                    modifier = Modifier.align(Alignment.BottomCenter)
                )
            }
        }
    }
}

@Composable
private fun BottomNavBar(
    activeTab: MainTab,
    lang: AppLanguage,
    onSelect: (MainTab) -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = Color.White,
        shadowElevation = 10.dp,
        shape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 6.dp, bottom = 10.dp),
            horizontalArrangement = Arrangement.SpaceAround,
            verticalAlignment = Alignment.CenterVertically
        ) {
            NavItem(
                label = if (lang == AppLanguage.TR) "Modeller" else "Builds",
                selected = activeTab == MainTab.CATALOG,
                selectedIcon = Icons.Rounded.Home,
                unselectedIcon = Icons.Outlined.Home,
                onClick = { onSelect(MainTab.CATALOG) }
            )
            NavItem(
                label = if (lang == AppLanguage.TR) "Parçalarım" else "My Tiles",
                selected = activeTab == MainTab.PARTS,
                selectedIcon = Icons.Rounded.Extension,
                unselectedIcon = Icons.Outlined.Extension,
                onClick = { onSelect(MainTab.PARTS) }
            )
            NavItem(
                label = if (lang == AppLanguage.TR) "Başarılar" else "Badges",
                selected = activeTab == MainTab.ACHIEVEMENTS,
                selectedIcon = Icons.Rounded.EmojiEvents,
                unselectedIcon = Icons.Outlined.EmojiEvents,
                onClick = { onSelect(MainTab.ACHIEVEMENTS) }
            )
            NavItem(
                label = if (lang == AppLanguage.TR) "Ayarlar" else "Settings",
                selected = activeTab == MainTab.SETTINGS,
                selectedIcon = Icons.Rounded.Settings,
                unselectedIcon = Icons.Outlined.Settings,
                onClick = { onSelect(MainTab.SETTINGS) }
            )
        }
    }
}

@Composable
private fun NavItem(
    label: String,
    selected: Boolean,
    selectedIcon: ImageVector,
    unselectedIcon: ImageVector,
    onClick: () -> Unit
) {
    val tint = if (selected) AppColors.PrimaryBlue else AppColors.InkSoft
    Column(
        modifier = Modifier
            .width(78.dp)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick
            ),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .width(42.dp)
                .height(3.5.dp)
                .clip(RoundedCornerShape(999.dp))
                .background(if (selected) AppColors.PrimaryBlue else Color.Transparent)
        )
        Spacer(modifier = Modifier.height(6.dp))
        Icon(
            imageVector = if (selected) selectedIcon else unselectedIcon,
            contentDescription = label,
            tint = tint,
            modifier = Modifier.size(24.dp)
        )
        Spacer(modifier = Modifier.height(2.dp))
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = tint,
            maxLines = 1
        )
    }
}
