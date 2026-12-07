package com.albahri.routineapp.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val TealPrimary = Color(0xFF0D9488)
private val PlumSecondary = Color(0xFF6B2D5C)

private val LightColors = lightColorScheme(
    primary = TealPrimary,
    onPrimary = Color.White,
    secondary = PlumSecondary,
    onSecondary = Color.White,
    background = Color(0xFFF7F8FA),
    onBackground = Color(0xFF181D24),
    surface = Color.White,
    onSurface = Color(0xFF181D24),
    surfaceVariant = Color(0xFFEEF0F3),
    onSurfaceVariant = Color(0xFF5B6472),
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF14B8A6),
    onPrimary = Color(0xFF0F1215),
    secondary = Color(0xFFC5B0F2),
    onSecondary = Color(0xFF171B20),
    background = Color(0xFF0F1215),
    onBackground = Color(0xFFF1F4F8),
    surface = Color(0xFF171B20),
    onSurface = Color(0xFFF1F4F8),
    surfaceVariant = Color(0xFF222831),
    onSurfaceVariant = Color(0xFF9BA4B2),
)

@Composable
fun YawmiTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content,
    )
}
