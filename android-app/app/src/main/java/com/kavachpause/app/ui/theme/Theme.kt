package com.kavachpause.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Navy950 = Color(0xFF020617)
val Navy900 = Color(0xFF0F172A)
val Slate800 = Color(0xFF1E293B)
val Teal400 = Color(0xFF2DD4BF)
val Teal500 = Color(0xFF14B8A6)
val Cyan400 = Color(0xFF22D3EE)
val Rose500 = Color(0xFFF43F5E)
val Amber400 = Color(0xFFFBBF24)
val Emerald400 = Color(0xFF34D399)

private val KavachColorScheme = darkColorScheme(
    primary = Teal500,
    onPrimary = Navy950,
    secondary = Cyan400,
    onSecondary = Navy950,
    background = Navy950,
    onBackground = Color(0xFFF1F5F9),
    surface = Navy900,
    onSurface = Color(0xFFF1F5F9),
    surfaceVariant = Slate800,
    onSurfaceVariant = Color(0xFFCBD5E1),
    error = Rose500,
    onError = Color.White
)

@Composable
fun KavachPauseTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = KavachColorScheme,
        content = content
    )
}
