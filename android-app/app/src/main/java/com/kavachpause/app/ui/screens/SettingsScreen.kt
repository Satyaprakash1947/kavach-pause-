package com.kavachpause.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.kavachpause.app.data.AppLanguage
import com.kavachpause.app.ui.KavachUiState
import com.kavachpause.app.ui.theme.Navy900
import com.kavachpause.app.ui.theme.Slate800
import com.kavachpause.app.ui.theme.Teal400

@Composable
fun SettingsScreen(
    state: KavachUiState,
    onSelectLanguage: (AppLanguage) -> Unit,
    onToggleLargeText: () -> Unit,
    onBackendUrlChange: (String) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = "Settings & Language",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold
        )

        Card(
            colors = CardDefaults.cardColors(containerColor = Navy900),
            border = BorderStroke(1.dp, Slate800),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Preferred Language", fontWeight = FontWeight.Bold, color = Teal400)
                AppLanguage.entries.chunked(2).forEach { pair ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        pair.forEach { lang ->
                            FilterChip(
                                selected = state.language == lang,
                                onClick = { onSelectLanguage(lang) },
                                label = { Text(lang.nativeLabel) },
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = Navy900),
            border = BorderStroke(1.dp, Slate800),
            shape = RoundedCornerShape(16.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Large Text Mode", fontWeight = FontWeight.Bold)
                    Text(
                        "Increases font sizes in Simple Mode for easier reading.",
                        style = MaterialTheme.typography.bodySmall
                    )
                }
                Switch(
                    checked = state.largeText,
                    onCheckedChange = { onToggleLargeText() }
                )
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = Navy900),
            border = BorderStroke(1.dp, Slate800),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("KavachPause Backend URL", fontWeight = FontWeight.Bold, color = Teal400)
                OutlinedTextField(
                    value = state.backendBaseUrl,
                    onValueChange = onBackendUrlChange,
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Text(
                    "Default 10.0.2.2:3001 connects to localhost:3001 from the Android Emulator. For a physical phone, enter your Render URL or LAN IP.",
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
    }
}
