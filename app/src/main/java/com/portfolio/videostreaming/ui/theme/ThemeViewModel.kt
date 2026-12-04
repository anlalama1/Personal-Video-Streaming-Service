package com.portfolio.videostreaming.ui.theme

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import androidx.core.content.edit

/**
 * ============================================================================
 * Theme ViewModel & Preference Repository
 * ============================================================================
 * Enterprise Architecture Strategy: Persistent Theme State Machine.
 * Persists light/dark mode selection in Android SharedPreferences and exposes
 * a reactive StateFlow for Compose root theme re-rendering.
 */
class ThemeViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = application.getSharedPreferences("alexandria_theme_prefs", Context.MODE_PRIVATE)

    private val _isDarkTheme = MutableStateFlow(prefs.getBoolean("is_dark_theme", true))
    val isDarkTheme: StateFlow<Boolean> = _isDarkTheme.asStateFlow()

    fun setDarkTheme(isDark: Boolean) {
        _isDarkTheme.value = isDark
        prefs.edit { putBoolean("is_dark_theme", isDark) }
    }
}
