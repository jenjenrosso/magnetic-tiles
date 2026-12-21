package com.polysnap.app.data

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

enum class AppLanguage(val code: String, val label: String) {
    TR("tr", "Türkçe"),
    EN("en", "English");

    companion object {
        fun fromCode(code: String?): AppLanguage =
            entries.firstOrNull { it.code.equals(code, ignoreCase = true) } ?: TR
    }
}

enum class ModelCategory(val id: String, val emoji: String, val labelTr: String, val labelEn: String) {
    ALL("all", "✨", "Tümü", "All"),
    MIMARI("mimari", "🏰", "Mimari", "Architecture"),
    ARAC("arac", "🚀", "Araç & Uzay", "Vehicles"),
    HAYVAN("hayvan", "🦕", "Hayvan & Doğa", "Animals"),
    GEOMETRI("geometri", "💎", "Geometri", "Geometry"),
    OYUN("oyun", "🎮", "Oyun & Eşya", "Play & Props"),
    EGITIM("egitim", "🔤", "Harf & Rakam", "ABC & 123");

    fun label(lang: AppLanguage): String = if (lang == AppLanguage.TR) labelTr else labelEn
}

enum class TileType(
    val id: String,
    val labelTr: String,
    val labelEn: String,
    val shortTr: String,
    val shortEn: String,
    val dimsText: String,
    val accentHex: Long
) {
    KARE("kare", "Kare", "Square", "Kare", "Square", "7,5 × 7,5 cm", 0xFFF28B8B),
    ESKENAR("eskenar", "Eşkenar Üçgen", "Equilateral", "Eşkenar", "Equilateral", "7 × 7 × 7 cm", 0xFF6FB1EA),
    DIK("dik", "Dik Üçgen", "Right Triangle", "Dik Üçgen", "Right Tri.", "7 × 7 × 9,5 cm", 0xFFF7A866),
    UZUN("uzun", "Uzun Üçgen", "Tall Triangle", "Uzun Üçgen", "Tall Tri.", "14 × 14 × 7,5 cm", 0xFF86D19A);

    fun label(lang: AppLanguage): String = if (lang == AppLanguage.TR) labelTr else labelEn
    fun shortLabel(lang: AppLanguage): String = if (lang == AppLanguage.TR) shortTr else shortEn

    companion object {
        fun fromId(id: String): TileType =
            entries.firstOrNull { it.id == id } ?: KARE
    }
}

data class TileInventory(
    val kare: Int = 0,
    val eskenar: Int = 0,
    val dik: Int = 0,
    val uzun: Int = 0
) {
    val total: Int get() = kare + eskenar + dik + uzun

    fun countOf(type: TileType): Int = when (type) {
        TileType.KARE -> kare
        TileType.ESKENAR -> eskenar
        TileType.DIK -> dik
        TileType.UZUN -> uzun
    }

    fun fits(required: TileInventory): Boolean =
        kare >= required.kare &&
            eskenar >= required.eskenar &&
            dik >= required.dik &&
            uzun >= required.uzun

    fun withCount(type: TileType, value: Int): TileInventory {
        val clamped = value.coerceIn(0, 300)
        return when (type) {
            TileType.KARE -> copy(kare = clamped)
            TileType.ESKENAR -> copy(eskenar = clamped)
            TileType.DIK -> copy(dik = clamped)
            TileType.UZUN -> copy(uzun = clamped)
        }
    }
}

enum class TileSetPreset(
    val id: String,
    val nameTr: String,
    val nameEn: String,
    val shortTr: String,
    val shortEn: String,
    val inventory: TileInventory
) {
    SET_36("s36", "36 Parça", "36 Pieces", "36", "36", TileInventory(kare = 20, eskenar = 8, dik = 4, uzun = 4)),
    SET_72("s72", "72 Parça", "72 Pieces", "72", "72", TileInventory(kare = 40, eskenar = 16, dik = 8, uzun = 8)),
    SET_108("s108", "36 + 72 Parça (108)", "36 + 72 Pieces (108)", "108", "108", TileInventory(kare = 60, eskenar = 24, dik = 12, uzun = 12)),
    SET_144("s144", "72 + 72 Parça (144)", "72 + 72 Pieces (144)", "144", "144", TileInventory(kare = 80, eskenar = 32, dik = 16, uzun = 16)),
    SET_180("s180", "2×72 + 36 Parça (180)", "2×72 + 36 Pieces (180)", "180", "180", TileInventory(kare = 100, eskenar = 40, dik = 20, uzun = 20)),
    CUSTOM("custom", "Özel Set", "Custom Set", "Özel", "Custom", TileInventory(kare = 40, eskenar = 16, dik = 8, uzun = 8));

    fun title(lang: AppLanguage): String = if (lang == AppLanguage.TR) nameTr else nameEn
    fun shortTitle(lang: AppLanguage): String = if (lang == AppLanguage.TR) shortTr else shortEn

    companion object {
        val standardPresets: List<TileSetPreset> = listOf(SET_36, SET_72, SET_108, SET_144, SET_180)
        fun fromId(id: String?): TileSetPreset =
            entries.firstOrNull { it.id == id } ?: SET_72
    }
}

@Serializable
data class CatalogFile(
    val version: Int = 2,
    val unitCm: Double = 7.5,
    val models: List<BuildModel>
)

@Serializable
data class BuildModel(
    val id: String,
    val nameTr: String,
    val nameEn: String,
    val category: String,
    val level: Int,
    val is2D: Boolean = false,
    val tipTr: String = "",
    val tipEn: String = "",
    val steps: List<BuildStep>
) {
    fun title(lang: AppLanguage): String = if (lang == AppLanguage.TR) nameTr else nameEn
    fun tip(lang: AppLanguage): String = if (lang == AppLanguage.TR) tipTr else tipEn

    fun requiredInventory(): TileInventory {
        var kare = 0
        var eskenar = 0
        var dik = 0
        var uzun = 0
        for (step in steps) {
            for (tile in step.tiles) {
                when (TileType.fromId(tile.type)) {
                    TileType.KARE -> kare++
                    TileType.ESKENAR -> eskenar++
                    TileType.DIK -> dik++
                    TileType.UZUN -> uzun++
                }
            }
        }
        return TileInventory(kare = kare, eskenar = eskenar, dik = dik, uzun = uzun)
    }

    val totalPieces: Int
        get() = steps.sumOf { it.tiles.size }

    fun levelLabel(lang: AppLanguage): String = when (level) {
        1 -> if (lang == AppLanguage.TR) "Kolay" else "Easy"
        2 -> if (lang == AppLanguage.TR) "Orta" else "Medium"
        else -> if (lang == AppLanguage.TR) "Zor" else "Hard"
    }
}

@Serializable
data class BuildStep(
    val tr: String,
    val en: String,
    val tiles: List<TileSpec>
) {
    fun instruction(lang: AppLanguage): String = if (lang == AppLanguage.TR) tr else en

    fun addedSummary(lang: AppLanguage): String {
        val counts = linkedMapOf<TileType, Int>()
        for (t in tiles) {
            val type = TileType.fromId(t.type)
            counts[type] = (counts[type] ?: 0) + 1
        }
        return counts.entries.joinToString(" · ") { (type, count) ->
            "+$count ${type.shortLabel(lang)}"
        }
    }
}

@Serializable
data class TileSpec(
    val type: String,
    val pts: List<List<Double>>,
    @SerialName("color")
    val colorHex: String
) {
    val tileType: TileType get() = TileType.fromId(type)
}

data class Achievement(
    val id: String,
    val emoji: String,
    val titleTr: String,
    val titleEn: String,
    val descTr: String,
    val descEn: String,
    val target: Int,
    val progress: (completedIds: Set<String>, allModels: List<BuildModel>) -> Int
) {
    fun title(lang: AppLanguage) = if (lang == AppLanguage.TR) titleTr else titleEn
    fun desc(lang: AppLanguage) = if (lang == AppLanguage.TR) descTr else descEn
}

object Achievements {
    val all: List<Achievement> = listOf(
        Achievement(
            id = "first_build",
            emoji = "🌟",
            titleTr = "İlk Yapı",
            titleEn = "First Build",
            descTr = "İlk Magny Ideas modelini tamamla.",
            descEn = "Complete your very first Magny Ideas build.",
            target = 1,
            progress = { ids, _ -> ids.size }
        ),
        Achievement(
            id = "five_builds",
            emoji = "🏗️",
            titleTr = "Genç Mimar",
            titleEn = "Junior Architect",
            descTr = "5 farklı model inşa et.",
            descEn = "Complete 5 different models.",
            target = 5,
            progress = { ids, _ -> ids.size }
        ),
        Achievement(
            id = "architecture_fan",
            emoji = "🏛️",
            titleTr = "Dünya Gezgini",
            titleEn = "World Architect",
            descTr = "5 mimari veya dünya anıtı kur.",
            descEn = "Build 5 landmarks or architecture models.",
            target = 5,
            progress = { ids, models -> models.count { it.category == "mimari" && it.id in ids } }
        ),
        Achievement(
            id = "geometry_fan",
            emoji = "💎",
            titleTr = "Geometri Kâşifi",
            titleEn = "Geometry Explorer",
            descTr = "5 çokyüzlü veya ileri geometri modeli tamamla.",
            descEn = "Complete 5 polyhedra or advanced geometry builds.",
            target = 5,
            progress = { ids, models -> models.count { it.category == "geometri" && it.id in ids } }
        ),
        Achievement(
            id = "vehicle_fan",
            emoji = "🚀",
            titleTr = "Uzay & Araç Mühendisi",
            titleEn = "Space & Vehicle Engineer",
            descTr = "5 araç veya uzay modeli tamamla.",
            descEn = "Complete 5 vehicle or space builds.",
            target = 5,
            progress = { ids, models -> models.count { it.category == "arac" && it.id in ids } }
        ),
        Achievement(
            id = "animal_fan",
            emoji = "🦕",
            titleTr = "Doğa & Dinozor Uzmanı",
            titleEn = "Dino & Nature Master",
            descTr = "5 hayvan veya dinozor modeli tamamla.",
            descEn = "Complete 5 animal or dinosaur builds.",
            target = 5,
            progress = { ids, models -> models.count { it.category == "hayvan" && it.id in ids } }
        ),
        Achievement(
            id = "hard_master",
            emoji = "🏰",
            titleTr = "Usta İnşaatçı",
            titleEn = "Master Builder",
            descTr = "10 zor seviye dev modeli tamamla.",
            descEn = "Complete 10 hard-level grand builds.",
            target = 10,
            progress = { ids, models -> models.count { it.level == 3 && it.id in ids } }
        ),
        Achievement(
            id = "grand_master",
            emoji = "👑",
            titleTr = "Magny Ideas Efsanesi",
            titleEn = "Magny Ideas Legend",
            descTr = "50 farklı model tamamlayarak tacı kazan!",
            descEn = "Complete 50 unique models to earn the crown!",
            target = 50,
            progress = { ids, _ -> ids.size }
        )
    )
}
