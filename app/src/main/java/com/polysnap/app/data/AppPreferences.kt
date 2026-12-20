package com.polysnap.app.data

import android.content.Context
import android.content.SharedPreferences

/**
 * Local-only SharedPreferences store.
 * No personal information, no analytics, no network sync (Google Play Families compliant).
 */
class AppPreferences(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("polysnap_prefs", Context.MODE_PRIVATE)

    fun getSelectedPreset(): TileSetPreset =
        TileSetPreset.fromId(prefs.getString(KEY_PRESET, TileSetPreset.SET_72.id))

    fun setSelectedPreset(preset: TileSetPreset) {
        prefs.edit().putString(KEY_PRESET, preset.id).apply()
    }

    fun getCustomInventory(): TileInventory = TileInventory(
        kare = prefs.getInt(KEY_CUSTOM_KARE, 40),
        eskenar = prefs.getInt(KEY_CUSTOM_ESKENAR, 16),
        dik = prefs.getInt(KEY_CUSTOM_DIK, 8),
        uzun = prefs.getInt(KEY_CUSTOM_UZUN, 8)
    )

    fun setCustomInventory(inv: TileInventory) {
        prefs.edit()
            .putInt(KEY_CUSTOM_KARE, inv.kare)
            .putInt(KEY_CUSTOM_ESKENAR, inv.eskenar)
            .putInt(KEY_CUSTOM_DIK, inv.dik)
            .putInt(KEY_CUSTOM_UZUN, inv.uzun)
            .apply()
    }

    fun getActiveInventory(): TileInventory {
        val preset = getSelectedPreset()
        return if (preset == TileSetPreset.CUSTOM) getCustomInventory() else preset.inventory
    }

    fun getFavorites(): Set<String> =
        prefs.getStringSet(KEY_FAVORITES, emptySet())?.toSet() ?: emptySet()

    fun setFavorites(ids: Set<String>) {
        prefs.edit().putStringSet(KEY_FAVORITES, ids).apply()
    }

    fun getCompleted(): Set<String> =
        prefs.getStringSet(KEY_COMPLETED, emptySet())?.toSet() ?: emptySet()

    fun setCompleted(ids: Set<String>) {
        prefs.edit().putStringSet(KEY_COMPLETED, ids).apply()
    }

    fun getLanguage(): AppLanguage =
        AppLanguage.fromCode(prefs.getString(KEY_LANG, AppLanguage.TR.code))

    fun setLanguage(lang: AppLanguage) {
        prefs.edit().putString(KEY_LANG, lang.code).apply()
    }

    fun getOnlyFitting(): Boolean = prefs.getBoolean(KEY_ONLY_FITTING, false)

    fun setOnlyFitting(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_ONLY_FITTING, enabled).apply()
    }

    fun getHapticsEnabled(): Boolean = prefs.getBoolean(KEY_HAPTICS, true)

    fun setHapticsEnabled(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_HAPTICS, enabled).apply()
    }

    fun clearProgress() {
        prefs.edit()
            .remove(KEY_FAVORITES)
            .remove(KEY_COMPLETED)
            .apply()
    }

    companion object {
        private const val KEY_PRESET = "preset"
        private const val KEY_CUSTOM_KARE = "custom_kare"
        private const val KEY_CUSTOM_ESKENAR = "custom_eskenar"
        private const val KEY_CUSTOM_DIK = "custom_dik"
        private const val KEY_CUSTOM_UZUN = "custom_uzun"
        private const val KEY_FAVORITES = "favorites"
        private const val KEY_COMPLETED = "completed"
        private const val KEY_LANG = "lang"
        private const val KEY_ONLY_FITTING = "only_fitting"
        private const val KEY_HAPTICS = "haptics"
    }
}
