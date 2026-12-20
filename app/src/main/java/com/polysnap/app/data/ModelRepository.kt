package com.polysnap.app.data

import android.content.Context
import kotlinx.serialization.json.Json

object ModelRepository {
    private val json = Json {
        ignoreUnknownKeys = true
    }

    @Volatile
    private var cached: List<BuildModel>? = null

    fun parseCatalog(rawJson: String): CatalogFile =
        json.decodeFromString(CatalogFile.serializer(), rawJson)

    fun loadModels(context: Context): List<BuildModel> {
        cached?.let { return it }
        val raw = context.assets.open("models.json").bufferedReader().use { it.readText() }
        val models = parseCatalog(raw).models
        cached = models
        return models
    }
}
