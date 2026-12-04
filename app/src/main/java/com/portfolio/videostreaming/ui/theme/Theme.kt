package com.portfolio.videostreaming.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/**
 * ============================================================================
 * Jetpack Compose Material 3 Theme Wrapper
 * ============================================================================
 * Enterprise Architecture Strategy: Dynamic Light & Dark Theme Schemes.
 * Binds custom Heritage Design Tokens to Material 3 ColorScheme slots.
 */
private val DarkColorScheme = darkColorScheme(
    primary = Amber500,
    onPrimary = Color.Black,
    background = HeritageBlack,
    onBackground = Parchment,
    surface = Stone900,
    onSurface = Parchment,
    surfaceVariant = Stone800,
    onSurfaceVariant = Stone400,
    outline = Stone800
)

private val LightColorScheme = lightColorScheme(
    primary = Amber500,
    onPrimary = Color.White,
    background = LightParchment,
    onBackground = DarkStone,
    surface = LightSurface,
    onSurface = DarkStone,
    surfaceVariant = LightSurfaceVariant,
    onSurfaceVariant = DarkStoneMuted,
    outline = LightOutline
)

@Composable
fun AlexandriaTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
